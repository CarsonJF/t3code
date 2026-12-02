import { expect, it } from "@effect/vitest";
import {
  type CompanionMessage,
  type CompanionSender,
  EnvironmentId,
  type ExternalCompanionSendInput,
  ProviderInstanceId,
  type RunRestriction,
  ThreadId,
  type Tot,
  TotId,
} from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import * as Stream from "effect/Stream";

import * as ExternalCompanions from "../../../companions/ExternalCompanions.ts";
import { DEMO_MANIFEST, message } from "../../../companions/mockCompanion.testkit.ts";
import * as ThreadManagement from "../../../orchestration-v2/ThreadManagementService.ts";
import * as Settings from "../../../serverSettings.ts";
import * as TotService from "../../../tots/TotService.ts";
import * as McpInvocationContext from "../../McpInvocationContext.ts";
import * as McpToolAccess from "../../McpToolAccess.ts";
import { liveThreadShell } from "../../McpToolAccess.testkit.ts";
import * as CompanionHandlers from "./handlers.ts";
import { CompanionThemeToolkit } from "./tools.ts";

const environmentId = EnvironmentId.make("environment:companion-chat");
const totThread = ThreadId.make("tot:t3bot:1");
const plainThread = ThreadId.make("thread:plain");

type Caller =
  | { readonly thread: ThreadId; readonly restriction?: RunRestriction }
  | { readonly client: "read-only" | "companion" };

const HISTORY: ReadonlyArray<CompanionMessage> = [
  message("m1", "user", "Check the build", { sourceSurface: "discord" }),
  message("m2", "assistant", "On it.", {
    toolCalls: [{ id: "t1", name: "ci.logs", status: "done", summary: "3 of 4 passed" }],
    linkedThreads: [{ threadId: "thread-retry", title: "Retry macOS" }],
    needsYou: [{ id: "n1", kind: "approval", prompt: "Publish?", status: "pending" }],
  }),
];

const callers = Effect.gen(function* () {
  const toolkit = yield* CompanionThemeToolkit;
  return {
    list: () =>
      toolkit.handle("t3_companion_list", {}).pipe(
        Stream.unwrap,
        Stream.runCollect,
        Effect.map((parts) => parts.at(-1)?.result),
      ),
    history: (params: Parameters<typeof toolkit.handle<"t3_companion_history">>[1]) =>
      toolkit.handle("t3_companion_history", params).pipe(
        Stream.unwrap,
        Stream.runCollect,
        Effect.map((parts) => parts.at(-1)?.result),
      ),
    send: (params: Parameters<typeof toolkit.handle<"t3_companion_send">>[1]) =>
      toolkit.handle("t3_companion_send", params).pipe(
        Stream.unwrap,
        Stream.runCollect,
        Effect.map((parts) => parts.at(-1)?.result),
      ),
  };
});
type Callers = Effect.Success<typeof callers>;

const run = <A, E, R>(body: (tools: Callers) => Effect.Effect<A, E, R>, caller: Caller) => {
  const sent: Array<{ input: ExternalCompanionSendInput; sender: CompanionSender | undefined }> =
    [];
  const threadId = "thread" in caller ? caller.thread : undefined;
  const restriction = "thread" in caller ? caller.restriction : undefined;
  const dependencies = Layer.mergeAll(
    Settings.ServerSettingsService.layerTest({}),
    Layer.succeed(McpInvocationContext.McpInvocationContext, {
      environmentId,
      requestNamespace: "provider:companion-chat",
      thread:
        threadId === undefined
          ? undefined
          : {
              threadId,
              providerSessionId: "provider:companion-chat",
              providerInstanceId: ProviderInstanceId.make("codex"),
            },
      client:
        "client" in caller
          ? {
              sessionId: "session:client",
              label: "Yui",
              access: caller.client === "read-only" ? "read-only" : "full-access",
              ...(caller.client === "companion" ? { companionId: "yui" } : {}),
            }
          : undefined,
      capabilities: new Set(["orchestration" as const]),
      issuedAt: 0,
    }),
    Layer.mock(ThreadManagement.ThreadManagementService)({
      getThreadShell: (id) =>
        Effect.succeed({
          ...liveThreadShell(id),
          title: id === plainThread ? "Fix the build" : id,
        }),
      getProjectThreadRecords: () =>
        Effect.succeed({
          runs: [{ id: "run:mcp-test", ...(restriction === undefined ? {} : { restriction }) }],
        } as never),
    }),
    Layer.mock(TotService.TotService)({
      totForThread: (id) =>
        Effect.succeed(
          id === totThread
            ? Option.some({ id: TotId.make("t3bot"), name: "T3Bot" } as Tot)
            : Option.none(),
        ),
    }),
    Layer.mock(ExternalCompanions.ExternalCompanions)({
      state: Stream.make({
        companions: [
          {
            id: "yui",
            label: "Yui",
            connection: "connected",
            error: null,
            manifest: DEMO_MANIFEST,
            avatarStates: {},
            grant: null,
          },
        ],
      }),
      needsYouItems: Effect.succeed([
        { companion: { companionId: "yui" } },
        { companion: { companionId: "other" } },
      ] as never),
      history: () => Effect.succeed({ messages: HISTORY, nextCursor: "m0" }),
      send: (input, sender) =>
        Effect.sync(() => {
          sent.push({ input, sender });
          return { messageId: `m-${input.clientMessageId}` };
        }),
    }),
  );
  return Effect.gen(function* () {
    const result = yield* body(yield* callers);
    return { result, sent };
  }).pipe(
    Effect.provide(
      McpToolAccess.HandlersLayer.layer(CompanionHandlers.layer).pipe(
        Layer.provideMerge(dependencies),
      ),
    ),
  );
};

it.effect("lists companions with their channels and needs-you count, and no token", () =>
  Effect.gen(function* () {
    const { result } = yield* run((tools) => tools.list(), { thread: plainThread });
    expect(result).toEqual({
      companions: [
        {
          companionId: "yui",
          name: "Yui",
          online: true,
          connection: "connected",
          channels: [
            { channel: "main", name: "Yui" },
            { channel: "child:scout", name: "Scout", unreadCount: 2 },
            { channel: "child:scribe", name: "Scribe", unreadCount: 0 },
          ],
          needsYouCount: 1,
        },
      ],
    });
  }),
);

it.effect("reads history as the web view gets it, tool calls by summary", () =>
  Effect.gen(function* () {
    const { result } = yield* run(
      (tools) => tools.history({ companionId: "yui", channel: "main", limit: 10 }),
      { thread: plainThread },
    );
    expect(result).toMatchObject({
      nextCursor: "m0",
      messages: [
        { id: "m1", role: "user", text: "Check the build", sourceSurface: "discord" },
        {
          id: "m2",
          toolCalls: [{ name: "ci.logs", status: "done", summary: "3 of 4 passed" }],
          linkedThreads: [{ threadId: "thread-retry" }],
          needsYou: [{ id: "n1", status: "pending" }],
        },
      ],
    });
    expect(JSON.stringify(result)).not.toContain('"t1"');
  }),
);

it.effect("sends as the calling Tot, and reuses a given clientMessageId on retry", () =>
  Effect.gen(function* () {
    const { result, sent } = yield* run(
      (tools) =>
        Effect.all([
          tools.send({ companionId: "yui", channel: "main", text: "Hi", clientMessageId: "c-1" }),
          tools.send({ companionId: "yui", channel: "main", text: "Hi", clientMessageId: "c-1" }),
          tools.send({ companionId: "yui", channel: "child:scout", text: "Look" }),
        ]),
      { thread: totThread },
    );
    expect(result[0]).toEqual({ messageId: "m-c-1", clientMessageId: "c-1" });
    expect(result[1]).toEqual(result[0]);
    expect(sent.map((entry) => entry.input.clientMessageId).slice(0, 2)).toEqual(["c-1", "c-1"]);
    expect(sent[2]?.input.clientMessageId).toMatch(/^[0-9a-f-]{36}$/);
    expect(sent[0]?.sender).toEqual({
      kind: "tot",
      name: "T3Bot",
      totId: "t3bot",
      threadId: totThread,
    });
  }),
);

it.effect("sends from a plain agent thread under its title", () =>
  Effect.gen(function* () {
    const { sent } = yield* run(
      (tools) => tools.send({ companionId: "yui", channel: "main", text: "Done" }),
      { thread: plainThread },
    );
    expect(sent[0]?.sender).toEqual({
      kind: "agent",
      name: "Fix the build",
      threadId: plainThread,
    });
  }),
);

it.effect.each([
  { label: "a read-only turn", caller: { thread: totThread, restriction: "read-only" } },
  { label: "an Ask turn", caller: { thread: totThread, restriction: "ask" } },
  { label: "a read-only client", caller: { client: "read-only" } },
  { label: "a companion", caller: { client: "companion" } },
] as const)("refuses a send from $label but lets it list and read", ({ caller }) =>
  Effect.gen(function* () {
    const { result, sent } = yield* run(
      (tools) =>
        Effect.all({
          list: tools.list(),
          history: tools.history({ companionId: "yui", channel: "main" }),
          send: tools.send({ companionId: "yui", channel: "main", text: "Hi" }),
        }),
      caller,
    );
    expect(result.send).toMatchObject({ code: "capability_denied" });
    expect(result.list).toHaveProperty("companions");
    expect(result.history).toHaveProperty("messages");
    expect(sent).toEqual([]);
  }),
);
