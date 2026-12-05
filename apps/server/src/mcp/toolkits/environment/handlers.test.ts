import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import { expect, it } from "@effect/vitest";
import {
  DEFAULT_SERVER_SETTINGS,
  EnvironmentId,
  EventId,
  MessageId,
  ProjectId,
  ProviderInstanceId,
  RunId,
  SecretRef,
  ThreadId,
  type OrchestrationV2DomainEvent,
  type Project,
  type ServerSettings,
} from "@t3tools/contracts";
import * as McpProviderSessions from "@t3tools/provider-core/server/McpProviderSessions";
import { applyServerSettingsPatch } from "@t3tools/shared/serverSettings";
import * as DateTime from "effect/DateTime";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Ref from "effect/Ref";
import * as Stream from "effect/Stream";

import * as McpToolkitSupport from "../../../../testkit/McpToolkitSupport.ts";
import * as Environment from "../../../environment/ServerEnvironment.ts";
import * as McpSignIn from "../../../mcpApps/McpSignIn.ts";
import * as EventSink from "../../../orchestration-v2/EventSink.ts";
import * as ProjectStore from "../../../orchestration-v2/ProjectStore.ts";
import * as ThreadCommandExecutor from "../../../orchestration-v2/ThreadCommandExecutor.ts";
import * as Projects from "../../../project/ProjectService.ts";
import * as HostResources from "../../../resourceTelemetry/HostResources.ts";
import * as SecretRequests from "../../../secrets/SecretRequests.ts";
import * as Settings from "../../../serverSettings.ts";
import * as McpInvocationContext from "../../McpInvocationContext.ts";
import * as McpSignInNotices from "../../McpSignInNotices.ts";
import * as McpToolAccess from "../../McpToolAccess.ts";
import {
  idleThreadProjection,
  liveThreadShell,
  liveThreadsLayer,
} from "../../McpToolAccess.testkit.ts";
import * as EnvironmentHandlers from "./handlers.ts";
import {
  appendThreadGroupHistory,
  EMPTY_THREAD_GROUP_HISTORY,
  type ThreadGroupHistory,
} from "../../../threadGroupHistory.ts";
import { EnvironmentToolkit } from "./tools.ts";

const environmentId = EnvironmentId.make("environment:preferences");
const threadId = ThreadId.make("thread:preferences");
const projectId = ProjectId.make("project:preferences");
const runId = RunId.make("run:preferences");

const seedState = Layer.effectDiscard(
  Effect.gen(function* () {
    const projectStore = yield* ProjectStore.ProjectStoreV2;
    yield* projectStore.apply({
      sequence: 1,
      eventId: EventId.make("seed:project:preferences"),
      aggregateKind: "project",
      aggregateId: projectId,
      occurredAt: "2026-10-18T00:00:00.000Z",
      commandId: null,
      causationEventId: null,
      correlationId: null,
      metadata: {},
      type: "project.created",
      payload: {
        projectId,
        title: "Preferences",
        workspaceRoot: "/workspace/preferences",
        defaultModelSelection: null,
        scripts: [],
        createdAt: "2026-10-18T00:00:00.000Z",
        updatedAt: "2026-10-18T00:00:00.000Z",
      },
    });
    const eventSink = yield* EventSink.EventSinkV2;
    const shell = { ...liveThreadShell(threadId), projectId };
    const events: ReadonlyArray<OrchestrationV2DomainEvent> = [
      {
        id: EventId.make("seed:thread:preferences"),
        type: "thread.created",
        threadId,
        occurredAt: DateTime.makeUnsafe(0),
        payload: idleThreadProjection(shell).thread,
      },
      {
        id: EventId.make("seed:run:preferences"),
        type: "run.created",
        threadId,
        runId,
        occurredAt: DateTime.makeUnsafe(0),
        payload: {
          id: runId,
          threadId,
          ordinal: 1,
          providerInstanceId: ProviderInstanceId.make("codex"),
          modelSelection: { instanceId: ProviderInstanceId.make("codex"), model: "gpt-5" },
          providerThreadId: null,
          userMessageId: MessageId.make("msg:preferences:1"),
          rootNodeId: null,
          activeAttemptId: null,
          status: "running",
          requestedAt: DateTime.makeUnsafe(0),
          startedAt: null,
          completedAt: null,
          checkpointId: null,
          contextHandoffId: null,
        },
      },
    ];
    yield* eventSink.write({ events });
  }),
);

const layerEnvironment = (
  overrides: {
    readonly consumeSecret?: SecretRequests.SecretRequests["Service"]["consume"];
    readonly settings?: Partial<ServerSettings>;
  } = {},
) => {
  const layerBase = McpToolkitSupport.makeMcpTestBaseLayer({
    prefix: "t3-mcp-environment-",
    name: "mcp-environment",
    environmentDescriptor: {
      environmentId,
      label: "Test",
      platform: { os: "linux", arch: "x64" },
      serverVersion: "0.0.0",
      capabilities: { repositoryIdentity: false },
    },
    ...(overrides.settings === undefined ? {} : { settings: overrides.settings }),
  });
  const layerSupport = seedState.pipe(Layer.provideMerge(layerBase));
  const layerSecrets =
    overrides.consumeSecret === undefined
      ? layerSupport
      : Layer.effect(
          SecretRequests.SecretRequests,
          Effect.map(SecretRequests.SecretRequests, (real) =>
            SecretRequests.SecretRequests.of({
              ...real,
              consume: overrides.consumeSecret!,
            }),
          ),
        ).pipe(Layer.provideMerge(layerSupport));
  const layerSignIn = Layer.merge(
    layerSecrets,
    Layer.fresh(McpSignIn.layer).pipe(
      Layer.provide(McpSignInNotices.layer),
      Layer.provide(McpProviderSessions.layer),
      Layer.provide(layerSecrets),
    ),
  );

  return McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        layerSignIn,
        Layer.succeed(McpInvocationContext.McpInvocationContext, {
          environmentId,
          requestNamespace: "provider:preferences",
          thread: {
            threadId,
            providerSessionId: "provider:preferences",
            providerInstanceId: ProviderInstanceId.make("codex"),
          },
          client: undefined,
          capabilities: new Set(["orchestration" as const]),
          issuedAt: 0,
        }),
        Layer.succeed(
          HostResources.HostResources,
          HostResources.HostResources.of({
            read: Effect.die("unused"),
            pressure: Stream.empty,
            readPressure: Effect.die("unused"),
          }),
        ),
      ),
    ),
  );
};

it.effect("t3_mcp_server_update saves a secretRef as a secret and never shows it back", () => {
  const ref = SecretRef.make("secret-ref:linear");
  const clientRef = SecretRef.make("secret-ref:linear-client");
  return Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const settings = yield* Settings.ServerSettingsService;
    const result = yield* toolkit
      .handle("t3_mcp_server_update", {
        name: "linear",
        server: {
          url: "https://mcp.linear.app/mcp",
          headers: {
            Authorization: { secretRef: ref, prefix: "Bearer " },
            "X-Team": "${LINEAR_TEAM}",
          },
          oauth: { clientId: "lin-client", clientSecret: { secretRef: clientRef } },
        },
      })
      .pipe(Stream.unwrap, Stream.runCollect);

    expect(result.at(-1)?.result).toEqual({
      servers: {
        linear: {
          enabled: true,
          url: "https://mcp.linear.app/mcp",
          headers: { Authorization: { stored: true }, "X-Team": "${LINEAR_TEAM}" },
          oauth: { clientId: "lin-client", clientSecret: { stored: true } },
        },
      },
    });
    const saved = yield* settings.getSettings;
    expect(saved.mcpServers).toEqual({
      linear: {
        enabled: true,
        transport: {
          type: "http",
          url: "https://mcp.linear.app/mcp",
          headers: [
            { name: "Authorization", value: "Bearer lin-secret", sensitive: true },
            { name: "X-Team", value: "${LINEAR_TEAM}", sensitive: false },
          ],
          oauth: {
            clientId: "lin-client",
            clientSecret: { value: "client-secret", sensitive: true },
          },
        },
      },
    });
  }).pipe(
    Effect.provide(
      layerEnvironment({
        consumeSecret: (input) =>
          input.ref === ref
            ? Effect.succeed("lin-secret")
            : input.ref === clientRef
              ? Effect.succeed("client-secret")
              : Effect.die("unexpected secretRef"),
      }),
    ),
  );
});

it.effect("t3_mcp_server_update refuses to keep a secret across a change of transport", () => {
  const existing = {
    enabled: true,
    transport: {
      type: "http" as const,
      url: "https://mcp.linear.app/mcp",
      headers: [{ name: "Authorization", value: "Bearer lin-secret", sensitive: true }],
    },
  };
  return Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const settings = yield* Settings.ServerSettingsService;
    const result = yield* toolkit
      .handle("t3_mcp_server_update", {
        name: "linear",
        server: { command: "linear-mcp", env: { Authorization: { stored: true } } },
      })
      .pipe(Stream.unwrap, Stream.runCollect);
    expect(result.at(-1)?.result).toMatchObject({ code: "invalid_request" });
    expect((yield* settings.getSettings).mcpServers.linear).toEqual(existing);
  }).pipe(
    Effect.provide(
      layerEnvironment({
        settings: {
          mcpServers: { linear: existing },
        },
      }),
    ),
  );
});

it.effect("t3_mcp_server_update with projectId switches the environment's server there", () => {
  const linear = {
    enabled: true,
    transport: {
      type: "http" as const,
      url: "https://mcp.linear.app/mcp",
      headers: [{ name: "Authorization", value: "Bearer lin-secret", sensitive: true }],
    },
  };
  return Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const settings = yield* Settings.ServerSettingsService;
    const result = yield* toolkit
      .handle("t3_mcp_server_update", { projectId, name: "docs", server: { enabled: false } })
      .pipe(Stream.unwrap, Stream.runCollect);

    const saved = yield* settings.getSettings;
    expect(saved.projectSettingsOverrides[projectId]?.mcpServers).toEqual({
      linear,
      docs: { enabled: false },
    });
    expect(result.at(-1)?.result).toEqual({
      servers: {
        linear: {
          enabled: true,
          url: "https://mcp.linear.app/mcp",
          headers: { Authorization: { stored: true } },
        },
        docs: { enabled: false },
      },
    });
  }).pipe(
    Effect.provide(
      layerEnvironment({
        settings: {
          mcpServers: {
            docs: {
              enabled: true,
              transport: { type: "stdio", command: "docs-mcp", args: [], env: [] },
            },
          },
          projectSettingsOverrides: {
            [projectId]: { defaultAutoPull: false, mcpServers: { linear } },
          },
        },
      }),
    ),
  );
});

it("preferences cuts writing-style instructions at a whole grapheme", () => {
  const view = (customInstructions: string) =>
    EnvironmentHandlers.preferences({
      ...DEFAULT_SERVER_SETTINGS,
      sourceControlWritingStyle: {
        ...DEFAULT_SERVER_SETTINGS.sourceControlWritingStyle,
        customInstructions,
      },
    }).sourceControlWritingStyle;

  expect(view(`${"a".repeat(3999)}🇺🇸`)).toMatchObject({
    customInstructions: "a".repeat(3999),
    truncated: true,
  });
  expect(view(`${"a".repeat(3999)}ကါ`)).toMatchObject({
    customInstructions: "a".repeat(3999),
    truncated: true,
  });
});

const groupsLayer = (
  settings: Ref.Ref<ServerSettings>,
  updates: Ref.Ref<number>,
  history: Ref.Ref<ThreadGroupHistory> = Ref.makeUnsafe(EMPTY_THREAD_GROUP_HISTORY),
) =>
  McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
    Layer.provideMerge(
      Layer.mergeAll(
        ThreadCommandExecutor.layer,
        NodeCrypto.layer,
        liveThreadsLayer,
        Layer.mock(McpSignIn.McpSignIn)({}),
        Layer.mock(HostResources.HostResources)({}),
        Layer.succeed(McpInvocationContext.McpInvocationContext, {
          environmentId,
          requestNamespace: "provider:groups",
          thread: {
            threadId,
            providerSessionId: "provider:groups",
            providerInstanceId: ProviderInstanceId.make("codex"),
          },
          client: undefined,
          capabilities: new Set(["orchestration" as const]),
          issuedAt: 0,
        }),
        Layer.mock(Environment.ServerEnvironment)({
          getDescriptor: Effect.succeed({
            environmentId,
            label: "Test",
            platform: { os: "linux", arch: "x64" },
            serverVersion: "0.0.0",
            capabilities: { repositoryIdentity: false },
          }),
        }),
        Layer.mock(Projects.ProjectService)({
          snapshot: Effect.succeed({
            projects: [{ id: projectId, deletedAt: null } as Project],
            updatedAt: "2026-01-01T00:00:00.000Z",
          }),
        }),
        Layer.mock(Settings.ServerSettingsService)({
          getSettings: Ref.get(settings),
          readThreadGroupHistory: Ref.get(history),
          updateSettings: (patch) =>
            Ref.update(updates, (count) => count + 1).pipe(
              Effect.andThen(Ref.get(settings)),
              Effect.flatMap((current) => {
                const next = applyServerSettingsPatch(current, patch);
                return Ref.update(history, (saved) =>
                  appendThreadGroupHistory(
                    saved,
                    current.threadGroups,
                    next.threadGroups,
                    "2026-11-24T00:00:00.000Z",
                  ),
                ).pipe(Effect.andThen(Ref.set(settings, next)), Effect.as(next));
              }),
            ),
        }),
      ),
    ),
  );
const callGroupsTool = <Name extends "t3_thread_groups_read" | "t3_thread_groups_update">(
  name: Name,
  params: Parameters<Effect.Success<typeof EnvironmentToolkit>["handle"]>[1],
) =>
  Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const results = yield* toolkit
      .handle(name, params as never)
      .pipe(Stream.unwrap, Stream.runCollect);
    return results.at(-1)?.result;
  });

it.effect("creates a group, then puts a project's new threads in it", () =>
  Effect.gen(function* () {
    const settings = yield* Ref.make(DEFAULT_SERVER_SETTINGS);
    const updates = yield* Ref.make(0);
    yield* Effect.gen(function* () {
      const created = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "createGroup", name: "Work", color: "blue" }],
      });
      expect(created).toMatchObject({ groups: [{ name: "Work", color: "blue" }], projects: [] });
      const groupId = (yield* Ref.get(settings)).threadGroups.groups[0]!.id;
      yield* callGroupsTool("t3_thread_groups_update", {
        ops: [
          { type: "setProjectGroup", projectIds: [projectId], groupId },
          { type: "updateGroup", groupId, name: "Client work" },
        ],
      });
      expect(yield* callGroupsTool("t3_thread_groups_read", {})).toEqual({
        groups: [{ id: groupId, name: "Client work", color: "blue" }],
        projects: [{ projectId, groupId }],
        deletedGroups: [],
      });
    }).pipe(Effect.provide(groupsLayer(settings, updates)));
  }),
);

it.effect("restores a deleted group from the backup with its id and projects", () =>
  Effect.gen(function* () {
    const settings = yield* Ref.make(DEFAULT_SERVER_SETTINGS);
    const updates = yield* Ref.make(0);
    yield* Effect.gen(function* () {
      yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "createGroup", name: "Games" }],
      });
      const groupId = (yield* Ref.get(settings)).threadGroups.groups[0]!.id;
      yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "setProjectGroup", projectIds: [projectId], groupId }],
      });
      const deleted = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "deleteGroup", groupId }],
      });
      expect(deleted).toEqual({
        groups: [],
        projects: [],
        deletedGroups: [{ id: groupId, name: "Games" }],
      });

      const restored = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "restoreGroup", groupId }],
      });
      expect(restored).toEqual({
        groups: [{ id: groupId, name: "Games" }],
        projects: [{ projectId, groupId }],
        deletedGroups: [],
      });
      const again = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "restoreGroup", groupId }],
      });
      expect(again).toMatchObject({ code: "invalid_request" });
    }).pipe(Effect.provide(groupsLayer(settings, updates)));
  }),
);

it.effect("rejects the whole update when an op names a missing group or project", () =>
  Effect.gen(function* () {
    const settings = yield* Ref.make(DEFAULT_SERVER_SETTINGS);
    const updates = yield* Ref.make(0);
    yield* Effect.gen(function* () {
      const missingGroup = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [
          { type: "createGroup", name: "Work" },
          { type: "setProjectGroup", projectIds: [projectId], groupId: "nope" },
        ],
      });
      expect(missingGroup).toMatchObject({ code: "invalid_request" });
      const missingProject = yield* callGroupsTool("t3_thread_groups_update", {
        ops: [{ type: "setProjectGroup", projectIds: [ProjectId.make("gone")], groupId: null }],
      });
      expect(missingProject).toMatchObject({ code: "invalid_request" });
      expect(yield* Ref.get(updates)).toBe(0);
    }).pipe(Effect.provide(groupsLayer(settings, updates)));
  }),
);
