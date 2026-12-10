import { assert, it as effectIt } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { OrchestrationProjectShell } from "./orchestrationProject.ts";

import { SettingsThreadGroup } from "./threadGroups.ts";
import {
  PROJECT_IMAGE_ICON_MAX_LENGTH,
  ProjectFaviconPath,
  ReceivedProjectIcon,
  StoredProjectIcon,
} from "./project.ts";

const decodeFaviconPath = Schema.decodeUnknownEffect(ProjectFaviconPath);

effectIt.effect("project favicon paths accept only supported image files", () =>
  Effect.gen(function* () {
    assert.strictEqual(yield* decodeFaviconPath("brand/icon.svg"), "brand/icon.svg");
    assert.strictEqual(
      yield* decodeFaviconPath("Resources/AppIcon.icns"),
      "Resources/AppIcon.icns",
    );
    assert.strictEqual((yield* Effect.exit(decodeFaviconPath(".env")))._tag, "Failure");
  }),
);

effectIt.effect("project favicon paths keep edge whitespace in file names", () =>
  Effect.gen(function* () {
    assert.strictEqual(yield* decodeFaviconPath(" logo.png"), " logo.png");
    assert.strictEqual((yield* Effect.exit(decodeFaviconPath("   ")))._tag, "Failure");
    const shell = yield* decodeProjectShell({
      id: "project-1",
      title: "Project",
      workspaceRoot: "/tmp/project",
      defaultModelSelection: null,
      scripts: [],
      faviconPath: " logo.png",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    assert.strictEqual(shell.faviconPath, " logo.png");
  }),
);
const decodeStoredIcon = Schema.decodeUnknownEffect(StoredProjectIcon);
const decodeReceivedIcon = Schema.decodeUnknownEffect(ReceivedProjectIcon);
const decodeThreadGroup = Schema.decodeUnknownEffect(SettingsThreadGroup);
const decodeProjectShell = Schema.decodeUnknownEffect(OrchestrationProjectShell);

effectIt.effect("image icons accept only small raster data URLs", () =>
  Effect.gen(function* () {
    const image = { kind: "image", dataUrl: "data:image/webp;base64,UklGRg==" } as const;
    assert.deepEqual(yield* decodeStoredIcon(image), image);
    assert.deepEqual(yield* decodeReceivedIcon(image), image);
    for (const dataUrl of [
      "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
      "https://example.com/a.png",
      `data:image/png;base64,${"A".repeat(PROJECT_IMAGE_ICON_MAX_LENGTH)}`,
    ]) {
      const exit = yield* Effect.exit(decodeStoredIcon({ kind: "image", dataUrl }));
      assert.strictEqual(exit._tag, "Failure");
    }
  }),
);

effectIt.effect("a group keeps loading when its icon kind is unknown", () =>
  Effect.gen(function* () {
    const group = yield* decodeThreadGroup({
      id: "group-1",
      name: "Videos",
      icon: { kind: "sticker", id: "a" },
    });
    assert.isNull(group.icon);
  }),
);

effectIt.effect("an icon kind from a newer server shows the default icon", () =>
  Effect.gen(function* () {
    assert.isNull(yield* decodeReceivedIcon({ kind: "sticker", url: "https://example.com/a.png" }));
    const shell = yield* decodeProjectShell({
      id: "project-1",
      title: "Project",
      workspaceRoot: "/tmp/project",
      defaultModelSelection: null,
      scripts: [],
      projectIcon: { kind: "sticker", url: "https://example.com/a.png" },
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    assert.isNull(shell.projectIcon);
    const broken = yield* Effect.exit(decodeReceivedIcon({ kind: "emoji" }));
    assert.strictEqual(broken._tag, "Failure");
  }),
);
