import * as NodeServices from "@effect/platform-node/NodeServices";
import { it as effectIt } from "@effect/vitest";
import * as HostProcess from "@t3tools/shared/HostProcess";
import { CommandAvailability, WindowsShellEnvironment } from "@t3tools/shared/shell";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
// oxlint-disable-next-line effecttsgo/node-builtin-import -- Observe the existing synchronous shell probe without launching the user's login shell.
import * as NodeChildProcess from "node:child_process";
import { assert, vi } from "vite-plus/test";

import { fixPath, refreshWindowsPath, resolveBaseDir } from "./os-jank.ts";

vi.mock("node:child_process", { spy: true });

effectIt.effect("hydrates PATH when the desktop handoff is absent", () =>
  Effect.acquireUseRelease(
    Effect.sync(() =>
      vi
        .spyOn(NodeChildProcess, "execFileSync")
        .mockReturnValue("__T3CODE_ENV_PATH_START__\n/opt/tools/bin\n__T3CODE_ENV_PATH_END__\n"),
    ),
    (probe) =>
      Effect.gen(function* () {
        const env: NodeJS.ProcessEnv = { SHELL: "/bin/bash", PATH: "/usr/bin" };

        yield* fixPath().pipe(
          Effect.provideService(HostProcess.Platform, "linux"),
          Effect.provideService(HostProcess.Environment, env),
          Effect.provide(NodeServices.layer),
        );

        assert.equal(probe.mock.calls.length, 1);
        assert.equal(env.PATH, "/opt/tools/bin:/usr/bin");
      }),
    (probe) => Effect.sync(() => probe.mockRestore()),
  ),
);

// The inherited PATH already holds the absolute fallback dirs, so each case only
// depends on whether the fixture HOME has ~/.local/bin, not on this host.
effectIt.effect("falls back to existing CLI dirs when probes return no PATH", () =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const cases = [
      {
        localBin: true,
        inherited: (home: string) =>
          `${home}/.nvm/bin:/usr/local/bin:/usr/bin:/opt/homebrew/bin:/usr/bin`,
        probe: "",
        expected: (home: string) =>
          `${home}/.nvm/bin:/usr/local/bin:/usr/bin:/opt/homebrew/bin:${home}/.local/bin`,
      },
      {
        localBin: false,
        inherited: () => "/usr/local/bin:/opt/homebrew/bin:/usr/bin",
        probe: "",
        expected: () => "/usr/local/bin:/opt/homebrew/bin:/usr/bin",
      },
      {
        localBin: true,
        inherited: () => "/usr/bin",
        probe: "__T3CODE_ENV_PATH_START__\n/opt/tools/bin\n__T3CODE_ENV_PATH_END__\n",
        expected: () => "/opt/tools/bin:/usr/bin",
      },
    ];

    for (const testCase of cases) {
      const home = yield* fileSystem.makeTempDirectoryScoped();
      if (testCase.localBin) {
        yield* fileSystem.makeDirectory(`${home}/.local/bin`, { recursive: true });
      }
      const env: NodeJS.ProcessEnv = {
        HOME: home,
        SHELL: "/bin/zsh",
        PATH: testCase.inherited(home),
      };

      yield* Effect.acquireUseRelease(
        Effect.sync(() =>
          vi.spyOn(NodeChildProcess, "execFileSync").mockReturnValue(testCase.probe),
        ),
        () =>
          fixPath().pipe(
            Effect.provideService(HostProcess.Platform, "darwin"),
            Effect.provideService(HostProcess.Environment, env),
          ),
        (probe) => Effect.sync(() => probe.mockRestore()),
      );

      assert.equal(env.PATH, testCase.expected(home));
    }
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
);

// Each file is [path, when it was last written]. ~/.c3 is from the builds that were briefly a
// separate "C3 Code" app.
effectIt.effect("opens ~/.t3, or ~/.c3 when only it has state or it was used more recently", () =>
  Effect.gen(function* () {
    const fileSystem = yield* FileSystem.FileSystem;
    const cases: ReadonlyArray<{
      readonly name: string;
      readonly files: ReadonlyArray<readonly [string, number]>;
      readonly raw?: string;
      readonly expected: string;
    }> = [
      { name: "nothing", files: [], expected: ".t3" },
      { name: "never on C3", files: [[".t3/userdata/statev2.sqlite", 1]], expected: ".t3" },
      {
        name: "only an official V1 home",
        files: [[".t3/userdata/state.sqlite", 1]],
        expected: ".t3",
      },
      {
        name: "C3 adopted ~/.t3 and left an empty ~/.c3",
        files: [
          [".t3/userdata/statev2.sqlite", 1],
          [".c3/userdata/desktop-settings.json", 9],
        ],
        expected: ".t3",
      },
      {
        name: "fresh C3 install",
        files: [[".c3/userdata/statev2.sqlite", 1]],
        expected: ".c3",
      },
      {
        name: "C3 data beside a ~/.t3 without state",
        files: [
          [".c3/userdata/settings.json", 1],
          [".t3/userdata/desktop-settings.json", 9],
        ],
        expected: ".c3",
      },
      {
        name: "~/.t3 cloned into ~/.c3 and used there",
        files: [
          [".t3/userdata/statev2.sqlite", 1],
          [".c3/userdata/statev2.sqlite", 2],
        ],
        expected: ".c3",
      },
      {
        name: "~/.t3 used since C3",
        files: [
          [".c3/userdata/statev2.sqlite", 1],
          [".t3/userdata/statev2.sqlite", 2],
        ],
        expected: ".t3",
      },
      {
        name: "recent C3 writes still in the write-ahead log",
        files: [
          [".c3/userdata/statev2.sqlite", 1],
          [".c3/userdata/statev2.sqlite-wal", 3],
          [".t3/userdata/statev2.sqlite", 2],
        ],
        expected: ".c3",
      },
      {
        name: "a database outranks newer settings in ~/.t3",
        files: [
          [".c3/userdata/statev2.sqlite", 1],
          [".t3/userdata/settings.json", 9],
        ],
        expected: ".c3",
      },
      {
        name: "a database outranks newer settings in ~/.c3",
        files: [
          [".t3/userdata/statev2.sqlite", 1],
          [".c3/userdata/settings.json", 9],
        ],
        expected: ".t3",
      },
      {
        name: "equally recent",
        files: [
          [".c3/userdata/statev2.sqlite", 1],
          [".t3/userdata/statev2.sqlite", 1],
        ],
        expected: ".t3",
      },
      {
        name: "T3CODE_HOME",
        files: [[".c3/userdata/statev2.sqlite", 1]],
        raw: "explicit",
        expected: "explicit",
      },
    ];

    for (const testCase of cases) {
      const home = yield* fileSystem.makeTempDirectoryScoped();
      for (const [file, day] of testCase.files) {
        const path = `${home}/${file}`;
        yield* fileSystem.makeDirectory(path.slice(0, path.lastIndexOf("/")), { recursive: true });
        yield* fileSystem.writeFileString(path, "");
        yield* fileSystem.utimes(path, day * 86_400, day * 86_400);
      }
      const baseDir = yield* resolveBaseDir(
        testCase.raw === undefined ? undefined : `${home}/${testCase.raw}`,
      ).pipe(Effect.provideService(HostProcess.HomeDirectory, home));

      assert.equal(baseDir, `${home}/${testCase.expected}`, testCase.name);
    }
  }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)),
);

const timedOut = (file: string) =>
  Object.assign(new Error(`spawnSync ${file} ETIMEDOUT`), { code: "ETIMEDOUT" });

effectIt.effect("waits longer for a login shell that times out at startup", () =>
  Effect.acquireUseRelease(
    Effect.sync(() =>
      vi.spyOn(NodeChildProcess, "execFileSync").mockImplementation((file, _args, options) => {
        // This profile takes 8 seconds while the machine is under load.
        if ((options?.timeout ?? 0) < 8_000) throw timedOut(String(file));
        return "__T3CODE_ENV_PATH_START__\n/opt/tools/bin\n__T3CODE_ENV_PATH_END__\n";
      }),
    ),
    () =>
      Effect.gen(function* () {
        const env: NodeJS.ProcessEnv = { SHELL: "/bin/zsh", PATH: "/usr/bin" };

        yield* fixPath().pipe(
          Effect.provideService(HostProcess.Platform, "linux"),
          Effect.provideService(HostProcess.Environment, env),
          Effect.provide(NodeServices.layer),
        );

        assert.equal(env.PATH, "/opt/tools/bin:/usr/bin");
      }),
    (probe) => Effect.sync(() => probe.mockRestore()),
  ),
);

effectIt.effect("replaces a Path-spelled Windows PATH instead of adding a second key", () =>
  Effect.gen(function* () {
    const env: NodeJS.ProcessEnv = { Path: "C:\\Windows" };

    yield* fixPath().pipe(
      Effect.provideService(HostProcess.Platform, "win32"),
      Effect.provideService(HostProcess.Environment, env),
      Effect.provideService(WindowsShellEnvironment, () => Effect.succeed({ PATH: "C:\\Tools" })),
      Effect.provideService(CommandAvailability, () => Effect.succeed(true)),
      Effect.provide(NodeServices.layer),
    );

    assert.deepEqual(env, { PATH: "C:\\Tools;C:\\Windows" });
  }),
);

effectIt.effect("adds a directory an installer wrote to the registry after launch", () =>
  Effect.gen(function* () {
    const env: NodeJS.ProcessEnv = { Path: "C:\\Tools;C:\\Windows" };
    const installed = "C:\\Users\\me\\AppData\\Local\\cursor-agent";

    yield* refreshWindowsPath().pipe(
      Effect.provideService(HostProcess.Platform, "win32"),
      Effect.provideService(HostProcess.Environment, env),
      Effect.provideService(WindowsShellEnvironment, () =>
        Effect.succeed({ PATH: `C:\\Windows;${installed}` }),
      ),
    );

    assert.deepEqual(env, { PATH: `C:\\Tools;C:\\Windows;${installed}` });
  }),
);
