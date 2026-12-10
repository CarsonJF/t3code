// The lite build: the same avatar without skins, accessories or the public
// extension host. setSkin() keeps its type so a page can switch builds, but it
// only logs that skins need the full build. The accessories methods and
// registerAvatarExtension/unregisterAvatarExtension are not present at runtime
// in this build; import "boopface" when you need them.
import type { BoopFace as FullBoopFace } from './index.js';

/** The element type returned by the lite build: no accessories methods. */
export type BoopFaceLite = Omit<FullBoopFace, 'setAccessories' | 'getAccessories' | 'accessories'>;

export declare const BoopFace: {
  new (): BoopFaceLite;
  readonly prototype: BoopFaceLite;
};
/** @deprecated Renamed to BoopFace in 0.8; the old names go away in 1.0. */
export { BoopFace as AgentRobotAvatar };
export declare const VERSION: string;
export default BoopFace;

// Action, state, event and skin types stay available so a page can share code
// between the full and lite builds.
export type * from './index.js';
