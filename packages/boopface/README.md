# boopface (vendored)

[BoopFace](https://github.com/CX-ArtLab/boopface) by CX ArtLab, MIT licensed (see [LICENSE](LICENSE)). It draws a Tot's face when the Tot's avatar style is BoopFace.

- This is the published build (`npm pack` contents, minus the README and changelog) of `boopface@0.9.3-cardinal.1`: upstream BoopFace 0.8.0 plus a data-driven accessory registry (`accessories/`, `catalog.json`), animated accessory effects and a public extension host. Accessory ids keep their `cardinal.` namespace because saved Tot faces store them.
- The build is vendored so the repo installs without access to any private repository. To update it, build the new version, replace these files, and bump `version` here.

## Character design and visual identity

From upstream: the BoopFace character, including its robot appearance and visual identity, is an original design by CX ArtLab. The MIT License applies to the software and source code. It allows the avatar to be used, modified, and distributed as part of applications, but it does not transfer ownership of the BoopFace name, character identity, or visual identity, or grant the right to present them as another party's original character or standalone brand.
