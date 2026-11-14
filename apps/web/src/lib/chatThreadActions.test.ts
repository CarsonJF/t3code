import { scopeProjectRef } from "@t3tools/client-runtime/environment";
import { EnvironmentId, ProjectId } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { resolveThreadActionProjectRef } from "./chatThreadActions";

describe("resolveThreadActionProjectRef", () => {
  it("starts new work from a Tot's thread in the default project, not the Tot's", () => {
    const environmentId = EnvironmentId.make("local");
    const defaultProjectRef = scopeProjectRef(environmentId, ProjectId.make("project:work"));
    const context = (id: string) => ({
      activeDraftThread: null,
      activeThread: { id, environmentId, projectId: ProjectId.make("project:home") },
      defaultProjectRef,
      handleNewThread: async () => {},
    });
    expect(resolveThreadActionProjectRef(context("tot:home:now"))).toEqual(defaultProjectRef);
    expect(resolveThreadActionProjectRef(context("thread:ordinary"))).toEqual(
      scopeProjectRef(environmentId, ProjectId.make("project:home")),
    );
  });
});
