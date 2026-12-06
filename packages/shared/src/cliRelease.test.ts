import { describe, expect, it } from "vite-plus/test";

import { compareSemverVersions } from "./semver.ts";
import {
  cliArchiveTarCommand,
  cliReleaseAssetUrl,
  cliReleaseChannelOf,
  cliReleaseDownloadBaseUrl,
  newestCliReleaseVersion,
  parseChecksums,
} from "./cliRelease.ts";

describe("cliRelease", () => {
  it("parses sha256sum output including binary-mode markers", () => {
    const checksums = parseChecksums(
      [
        `${"a".repeat(64)}  t3-1.2.3-linux-x64.tar.gz`,
        `${"B".repeat(64)} *t3-1.2.3-win32-x64.zip`,
        "not a checksum line",
        "",
      ].join("\n"),
    );
    expect(checksums.get("t3-1.2.3-linux-x64.tar.gz")).toBe("a".repeat(64));
    expect(checksums.get("t3-1.2.3-win32-x64.zip")).toBe("b".repeat(64));
    expect(checksums.size).toBe(2);
  });

  it("extracts with the System32 bsdtar on Windows and plain tar elsewhere", () => {
    expect(cliArchiveTarCommand("linux", {})).toBe("tar");
    expect(cliArchiveTarCommand("win32", { SystemRoot: "D:\\Win" })).toBe(
      "D:\\Win\\System32\\tar.exe",
    );
    expect(cliArchiveTarCommand("win32", {})).toBe("C:\\Windows\\System32\\tar.exe");
  });

  it("picks the newest non-draft release on the requested channel", () => {
    const releases = [
      { tag_name: "v1.2.4-preview.20260912.9", draft: true },
      { tag_name: "v1.2.4-preview.20260912.8" },
      { tag_name: "v1.2.4-nightly.20260912.7" },
      { tag_name: "desktop-preview" },
      { tag_name: "v1.2.3" },
      { tag_name: "v1.2.3-nightly.20260911.2" },
    ];
    expect(newestCliReleaseVersion(releases, "preview")).toBe("1.2.4-preview.20260912.8");
    expect(newestCliReleaseVersion(releases, "preview", { includeDrafts: true })).toBe(
      "1.2.4-preview.20260912.9",
    );
    expect(newestCliReleaseVersion(releases, "nightly")).toBe("1.2.4-nightly.20260912.7");
    expect(newestCliReleaseVersion(releases, "stable")).toBe("1.2.3");
    expect(newestCliReleaseVersion([{ tag_name: "v1.2.3" }], "preview")).toBeUndefined();
  });

  it("reads fork releases through the -custom tag suffix", () => {
    const releases = [
      { tag_name: "v1.2.4-nightly.20260913.1-custom" },
      { tag_name: "v1.2.4-nightly.20260912.7-custom" },
      { tag_name: "v1.2.3-custom" },
    ];
    expect(newestCliReleaseVersion(releases, "nightly")).toBe("1.2.4-nightly.20260913.1");
    expect(newestCliReleaseVersion(releases, "stable")).toBe("1.2.3");
  });

  it("keeps the fork's per-merge .N rebuilds on nightly, between the upstream nightlies", () => {
    const ordered = [
      "0.1.15-nightly.20261206.5825",
      "0.1.15-nightly.20261206.5825.1",
      "0.1.15-nightly.20261206.5825.10",
      "0.1.15-nightly.20261206.5826",
      "0.1.15-nightly.20261207.5830",
    ];
    for (const [index, version] of ordered.entries()) {
      expect(cliReleaseChannelOf(version)).toBe("nightly");
      if (index > 0) expect(compareSemverVersions(ordered[index - 1]!, version)).toBe(-1);
    }
    const releases = [
      { tag_name: "v0.1.15-nightly.20261206.5825.1-custom" },
      { tag_name: "v0.1.15-nightly.20261206.5825-custom" },
    ];
    expect(newestCliReleaseVersion(releases, "nightly")).toBe("0.1.15-nightly.20261206.5825.1");
  });

  it("downloads CLI archives from the fork's -custom tag, not from a mirror's plain layout", () => {
    const version = "1.2.4-nightly.20260913.1";
    expect(cliReleaseDownloadBaseUrl(version)).toBe(
      `https://github.com/CarsonJF/t3code/releases/download/v${version}-custom`,
    );
    expect(cliReleaseAssetUrl(version, "t3-1.2.4-nightly.20260913.1-linux-x64.tar.gz")).toBe(
      `https://github.com/CarsonJF/t3code/releases/download/v${version}-custom/t3-1.2.4-nightly.20260913.1-linux-x64.tar.gz`,
    );
    expect(cliReleaseDownloadBaseUrl(version, "https://mirror.example/t3")).toBe(
      `https://mirror.example/t3/v${version}`,
    );
  });
});
