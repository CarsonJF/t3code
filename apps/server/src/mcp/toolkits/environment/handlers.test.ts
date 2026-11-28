import * as NodeCrypto from "@effect/platform-node/NodeCrypto";
import { expect, it } from "@effect/vitest";
import {
  CALM_HOST_PRESSURE,
  DEFAULT_SERVER_SETTINGS,
  EnvironmentId,
  ProjectId,
  ProviderInstanceId,
  SecretRef,
  type ServerSettingsPatch,
  ThreadId,
  type OrchestrationV2ThreadShell,
  type Project,
  type ServerSettings,
} from "@t3tools/contracts";
import { applyServerSettingsPatch } from "@t3tools/shared/serverSettings";
import * as Deferred from "effect/Deferred";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Layer from "effect/Layer";
import * as Ref from "effect/Ref";
import * as Stream from "effect/Stream";

import * as Environment from "../../../environment/ServerEnvironment.ts";
import * as HostResources from "../../../resourceTelemetry/HostResources.ts";
import * as ThreadCommandExecutor from "../../../orchestration-v2/ThreadCommandExecutor.ts";
import * as ThreadManagement from "../../../orchestration-v2/ThreadManagementService.ts";
import * as Projects from "../../../project/ProjectService.ts";
import * as SecretRequests from "../../../secrets/SecretRequests.ts";
import * as Settings from "../../../serverSettings.ts";
import * as McpInvocationContext from "../../McpInvocationContext.ts";
import * as McpToolAccess from "../../McpToolAccess.ts";
import { liveThreadShell, liveThreadsLayer } from "../../McpToolAccess.testkit.ts";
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

const layerEnvironment = (overrides: {
  readonly getThreadShell: ThreadManagement.ThreadManagementService["Service"]["getThreadShell"];
  readonly updateSettings?: Settings.ServerSettingsService["Service"]["updateSettings"];
  readonly updateProjectMcpServer?: Settings.ServerSettingsService["Service"]["updateProjectMcpServer"];
  readonly consumeSecret?: SecretRequests.SecretRequests["Service"]["consume"];
  readonly settings?: typeof DEFAULT_SERVER_SETTINGS;
}) =>
  Layer.mergeAll(
    ThreadCommandExecutor.layer,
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
    Layer.mock(ThreadManagement.ThreadManagementService)({
      getThreadShell: overrides.getThreadShell,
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
    Layer.mock(Settings.ServerSettingsService)({
      getSettings: Effect.succeed(overrides.settings ?? DEFAULT_SERVER_SETTINGS),
      ...(overrides.updateSettings === undefined
        ? {}
        : { updateSettings: overrides.updateSettings }),
      ...(overrides.updateProjectMcpServer === undefined
        ? {}
        : { updateProjectMcpServer: overrides.updateProjectMcpServer }),
    }),
    Layer.mock(Projects.ProjectService)({
      getById: (id) =>
        id === projectId
          ? Effect.succeedSome({ id: projectId } as unknown as Project)
          : Effect.succeedNone,
    }),
    Layer.mock(SecretRequests.SecretRequests)(
      overrides.consumeSecret === undefined ? {} : { consume: overrides.consumeSecret },
    ),
    Layer.mock(HostResources.HostResources)({
      read: Effect.succeed({
        sampledAt: 0,
        cpuUtilization: 0.934,
        cpuCount: 16,
        availableMemoryBytes: 3.26e9,
        totalMemoryBytes: 64e9,
        diskFreeBytes: 812e9,
        diskTotalBytes: 2e12,
      }),
      readPressure: Effect.succeed({ ...CALM_HOST_PRESSURE, memory: "severe", cpu: "elevated" }),
    }),
  );

it.effect("refuses a preferences update when the caller's turn ends while it waits", () =>
  Effect.gen(function* () {
    const caller = yield* Ref.make<OrchestrationV2ThreadShell>(liveThreadShell(threadId));
    const updates = yield* Ref.make(0);
    const checked = yield* Deferred.make<void>();
    const layerDependencies = layerEnvironment({
      getThreadShell: () =>
        Ref.get(caller).pipe(Effect.tap(() => Deferred.succeed(checked, undefined))),
      updateSettings: () =>
        Ref.update(updates, (count) => count + 1).pipe(Effect.as(DEFAULT_SERVER_SETTINGS)),
    });
    yield* Effect.gen(function* () {
      const toolkit = yield* EnvironmentToolkit;
      const executor = yield* ThreadCommandExecutor.ThreadCommandExecutor;
      const held = yield* Deferred.make<void>();
      const release = yield* Deferred.make<void>();
      const holder = yield* executor
        .withLock(
          threadId,
          Deferred.succeed(held, undefined).pipe(Effect.andThen(Deferred.await(release))),
        )
        .pipe(Effect.forkChild);
      yield* Deferred.await(held);
      const update = yield* toolkit
        .handle("t3_environment_preferences_update", { newWorktreesStartFromOrigin: true })
        .pipe(Stream.unwrap, Stream.runCollect, Effect.forkChild);
      yield* Deferred.await(checked);
      yield* Ref.update(caller, (shell) => ({ ...shell, activeRunId: null }));
      yield* Deferred.succeed(release, undefined);
      yield* Fiber.join(holder);
      const result = yield* Fiber.join(update);
      expect(result.at(-1)?.result).toMatchObject({ code: "parent_not_active" });
      expect(yield* Ref.get(updates)).toBe(0);
    }).pipe(
      Effect.provide(
        McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
          Layer.provideMerge(layerDependencies),
        ),
      ),
    );
  }),
);

it.effect("t3_environment_read tells agents how loaded the machine is", () =>
  Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const result = yield* toolkit
      .handle("t3_environment_read", {})
      .pipe(Stream.unwrap, Stream.runCollect);
    expect(result.at(-1)?.result).toMatchObject({
      machine: {
        pressure: { memory: "severe", cpu: "elevated", io: "none", disk: "none" },
        cpuCount: 16,
        cpuUsedPercent: 93,
        memoryAvailableGb: 3.3,
        memoryTotalGb: 64,
        diskFreeGb: 812,
      },
    });
  }).pipe(
    Effect.provide(
      McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
        Layer.provideMerge(
          layerEnvironment({ getThreadShell: () => Effect.succeed(liveThreadShell(threadId)) }),
        ),
      ),
    ),
  ),
);

it("keeps agent feedback out of the preferences agents read and write", () => {
  expect(
    EnvironmentHandlers.preferences({
      ...DEFAULT_SERVER_SETTINGS,
      agentFeedback: { mode: "auto" },
    }),
  ).not.toHaveProperty("agentFeedback");
  expect(
    Object.keys(EnvironmentToolkit.tools.t3_environment_preferences_update.parametersSchema.fields),
  ).not.toContain("agentFeedback");
});

it.effect("t3_mcp_server_update saves a secretRef as a secret and never shows it back", () => {
  const ref = SecretRef.make("secret-ref:linear");
  const clientRef = SecretRef.make("secret-ref:linear-client");
  let saved: ServerSettingsPatch | undefined;
  return Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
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

    expect(saved?.mcpServers?.linear?.transport).toEqual({
      type: "http",
      url: "https://mcp.linear.app/mcp",
      headers: [
        { name: "Authorization", value: "Bearer lin-secret", sensitive: true },
        { name: "X-Team", value: "${LINEAR_TEAM}", sensitive: false },
      ],
      oauth: { clientId: "lin-client", clientSecret: { value: "client-secret", sensitive: true } },
    });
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
  }).pipe(
    Effect.provide(
      McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
        Layer.provideMerge(
          layerEnvironment({
            getThreadShell: () => Effect.succeed(liveThreadShell(threadId)),
            consumeSecret: (input) =>
              input.ref === ref
                ? Effect.succeed("lin-secret")
                : input.ref === clientRef
                  ? Effect.succeed("client-secret")
                  : Effect.die("unexpected secretRef"),
            updateSettings: (patch) =>
              Effect.sync(() => {
                saved = patch;
                return {
                  ...DEFAULT_SERVER_SETTINGS,
                  mcpServers: { linear: patch.mcpServers!.linear! },
                };
              }),
          }),
        ),
      ),
    ),
  );
});

it.effect("t3_mcp_server_update refuses to keep a secret across a change of transport", () =>
  Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const result = yield* toolkit
      .handle("t3_mcp_server_update", {
        name: "linear",
        server: { command: "linear-mcp", env: { Authorization: { stored: true } } },
      })
      .pipe(Stream.unwrap, Stream.runCollect);
    expect(result.at(-1)?.result).toMatchObject({ code: "invalid_request" });
  }).pipe(
    Effect.provide(
      McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
        Layer.provideMerge(
          layerEnvironment({
            getThreadShell: () => Effect.succeed(liveThreadShell(threadId)),
            settings: {
              ...DEFAULT_SERVER_SETTINGS,
              mcpServers: {
                linear: {
                  enabled: true,
                  transport: {
                    type: "http",
                    url: "https://mcp.linear.app/mcp",
                    headers: [
                      { name: "Authorization", value: "Bearer lin-secret", sensitive: true },
                    ],
                  },
                },
              },
            },
            updateSettings: () => Effect.die("must not save"),
          }),
        ),
      ),
    ),
  ),
);

it.effect("t3_mcp_server_update with projectId switches the environment's server there", () => {
  const linear = {
    enabled: true,
    transport: {
      type: "http" as const,
      url: "https://mcp.linear.app/mcp",
      headers: [{ name: "Authorization", value: "Bearer lin-secret", sensitive: true }],
    },
  };
  let saved: unknown;
  return Effect.gen(function* () {
    const toolkit = yield* EnvironmentToolkit;
    const result = yield* toolkit
      .handle("t3_mcp_server_update", { projectId, name: "docs", server: { enabled: false } })
      .pipe(Stream.unwrap, Stream.runCollect);

    expect(saved).toEqual([projectId, "docs", { enabled: false }]);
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
      McpToolAccess.HandlersLayer.layer(EnvironmentHandlers.layer).pipe(
        Layer.provideMerge(
          layerEnvironment({
            getThreadShell: () => Effect.succeed(liveThreadShell(threadId)),
            settings: {
              ...DEFAULT_SERVER_SETTINGS,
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
            updateProjectMcpServer: (id, name, server) =>
              Effect.sync(() => {
                saved = [id, name, server];
                return {
                  ...DEFAULT_SERVER_SETTINGS,
                  projectSettingsOverrides: {
                    [id]: { mcpServers: { linear, [name]: server! } },
                  },
                };
              }),
          }),
        ),
      ),
    ),
  );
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
