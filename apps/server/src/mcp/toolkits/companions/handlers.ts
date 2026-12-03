import {
  type CompanionSender,
  type ExternalCompanionConfig,
  type ExternalCompanionError,
  OrchestratorMcpFailure,
  type TotThemePatch,
} from "@t3tools/contracts";
import { companionThemeSelector, mergeTheme, totThemeProblem } from "@t3tools/shared/totTheme";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";

import * as ExternalCompanions from "../../../companions/ExternalCompanions.ts";
import * as ThreadManagement from "../../../orchestration-v2/ThreadManagementService.ts";
import * as Settings from "../../../serverSettings.ts";
import * as McpInvocationContext from "../../McpInvocationContext.ts";
import * as McpToolAccess from "../../McpToolAccess.ts";
import { unavailable } from "../../threadAccess.ts";
import { readTotCaller } from "../../totCaller.ts";
import { CompanionThemeToolkit } from "./tools.ts";

/** Sizes and a summary only, as for a Tot: the stored CSS and effect are never echoed. */
const themeResult = (companion: ExternalCompanionConfig) => {
  const cssLength = companion.theme?.css?.length ?? 0;
  const effectLength = companion.theme?.effect?.length ?? 0;
  return {
    companionId: companion.id,
    selector: companionThemeSelector(companion.id),
    cssLength,
    effectLength,
    summary: [
      cssLength === 0 ? "No CSS" : `${cssLength} characters of CSS`,
      effectLength === 0 ? "no effect" : `an effect of ${effectLength} characters`,
    ].join(", "),
  };
};

const noCompanion = (companionId: string) =>
  new OrchestratorMcpFailure({
    code: "invalid_request",
    message: `There is no companion "${companionId}" in Settings → External Companions.`,
  });

/** Optional on a server, as in ws.ts: only the full server runs companion connections. */
const companions = Effect.serviceOption(ExternalCompanions.ExternalCompanions).pipe(
  Effect.flatMap(
    Option.match({
      onNone: () =>
        Effect.fail(
          new OrchestratorMcpFailure({
            code: "orchestration_error",
            message: "This server has no External Companions.",
          }),
        ),
      onSome: Effect.succeed,
    }),
  ),
);

/** The service's own words are T3's, never the companion's response text. */
const companionFailure = (error: ExternalCompanionError) =>
  new OrchestratorMcpFailure({ code: "invalid_request", message: error.message });

/** Who is posting: the calling Tot, else the calling thread, else the client's label. */
const senderOfCaller = Effect.gen(function* () {
  const scope = yield* McpInvocationContext.McpInvocationContext;
  const tot = yield* readTotCaller();
  const threadId = scope.thread?.threadId;
  if (Option.isSome(tot)) {
    return {
      kind: "tot",
      name: tot.value.name,
      totId: tot.value.totId,
      ...(threadId === undefined ? {} : { threadId }),
    } satisfies CompanionSender;
  }
  if (threadId === undefined) {
    return {
      kind: "agent",
      name: scope.client?.label.slice(0, 120) || "Agent",
    } satisfies CompanionSender;
  }
  const shell = yield* (yield* ThreadManagement.ThreadManagementService)
    .getThreadShell(threadId)
    .pipe(Effect.orElseSucceed(() => null));
  return {
    kind: "agent",
    name: shell?.title.trim().slice(0, 120) || "Agent thread",
    threadId,
  } satisfies CompanionSender;
});

const refuseCompanionCaller = McpInvocationContext.McpInvocationContext.pipe(
  Effect.flatMap((scope) =>
    scope.client?.companionId === undefined
      ? Effect.void
      : Effect.fail(
          new OrchestratorMcpFailure({
            code: "capability_denied",
            message: "A companion cannot post to companions through T3.",
          }),
        ),
  ),
);

export const layer = McpToolAccess.toLayer(CompanionThemeToolkit, {
  t3_companion_list: McpToolAccess.reads(() =>
    Effect.gen(function* () {
      const service = yield* companions;
      const state = yield* Stream.runHead(service.state);
      const waiting = yield* service.needsYouItems;
      const statuses = Option.isSome(state) ? state.value.companions : [];
      return {
        companions: statuses.map((status) => ({
          companionId: status.id,
          name: status.label,
          online: status.connection === "connected",
          connection: status.connection,
          channels: [
            { channel: "main", name: status.label },
            ...(status.manifest?.children ?? []).map((child) => ({
              channel: `child:${child.id}`,
              name: child.name,
              unreadCount: child.unreadCount,
            })),
          ],
          needsYouCount: waiting.filter((item) => item.companion?.companionId === status.id).length,
        })),
      };
    }),
  ),
  t3_companion_history: McpToolAccess.reads(({ companionId, channel, limit, before }) =>
    Effect.gen(function* () {
      const page = yield* (yield* companions)
        .history({
          companionId,
          channel,
          ...(limit === undefined ? {} : { limit }),
          ...(before === undefined ? {} : { before }),
        })
        .pipe(Effect.mapError(companionFailure));
      return {
        messages: page.messages.map((message) => ({
          id: message.id,
          role: message.role,
          createdAt: message.createdAt,
          ...(message.sourceSurface === undefined ? {} : { sourceSurface: message.sourceSurface }),
          ...(message.sender === undefined ? {} : { sender: message.sender }),
          text: message.text,
          toolCalls: message.toolCalls.map(({ name, status, summary }) => ({
            name,
            status,
            ...(summary === undefined ? {} : { summary }),
          })),
          linkedThreads: message.linkedThreads,
          needsYou: message.needsYou,
        })),
        nextCursor: page.nextCursor,
      };
    }),
  ),
  // Same gate as a theme change; a limited turn or read-only client is refused before this runs.
  t3_companion_send: McpToolAccess.writesEnvironment(({ companionId, channel, text, ...input }) =>
    Effect.gen(function* () {
      yield* refuseCompanionCaller;
      const service = yield* companions;
      const sender = yield* senderOfCaller;
      const clientMessageId =
        input.clientMessageId ?? (yield* Effect.sync(() => SecureRandom.uuidV4Unsafe()));
      const posted = yield* service
        .send({ companionId, channel, text, clientMessageId }, sender)
        .pipe(Effect.mapError(companionFailure));
      return { messageId: posted.messageId, clientMessageId };
    }),
  ),
  t3_companion_theme_read: McpToolAccess.reads(({ companionId }) =>
    Effect.gen(function* () {
      const settings = yield* (yield* Settings.ServerSettingsService).getSettings.pipe(
        Effect.mapError(() => unavailable()),
      );
      const companion = settings.externalCompanions.find((entry) => entry.id === companionId);
      if (companion === undefined) return yield* noCompanion(companionId);
      return themeResult(companion);
    }),
  ),
  t3_companion_theme_set: McpToolAccess.writesEnvironment(({ companionId, css, effect }) =>
    Effect.gen(function* () {
      const patch: TotThemePatch = {
        ...(css === undefined ? {} : { css }),
        ...(effect === undefined ? {} : { effect }),
      };
      const problem = totThemeProblem(patch);
      if (problem !== null)
        return yield* new OrchestratorMcpFailure({ code: "invalid_request", message: problem });
      const service = yield* Settings.ServerSettingsService;
      const current = yield* service.getSettings.pipe(Effect.mapError(() => unavailable()));
      if (!current.externalCompanions.some((entry) => entry.id === companionId))
        return yield* noCompanion(companionId);
      const next = yield* service
        .updateExternalCompanions((companions) =>
          companions.map((companion) => {
            if (companion.id !== companionId) return companion;
            const { theme: previous, ...rest } = companion;
            const theme = mergeTheme(previous, patch);
            return theme === undefined ? rest : { ...rest, theme };
          }),
        )
        .pipe(Effect.mapError(() => unavailable()));
      const updated = next.externalCompanions.find((entry) => entry.id === companionId);
      if (updated === undefined) return yield* noCompanion(companionId);
      return themeResult(updated);
    }),
  ),
});
