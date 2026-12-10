import BoopFace from '../boopface-extension-host.js';
import '../boopface-actions.js';
import '../boopface-antenna.js';
import '../boopface-waiting.js';
import '../boopface-inspect.js';
import '../boopface-failure.js';
import '../boopface-love.js';
import '../boopface-random.js';
import '../boopface-head-roundness.js';
import '../boopface-gestures.js';
import { SKIN_NAMES, SKINS, SKIN_SERIES, loadSkins } from '../boopface-skins.js';
import '../boopface-runtime.js';
import {
  ACCESSORY_DEFAULT_COLORS,
  ACCESSORY_IDS,
  ACCESSORY_KINDS,
  listAccessories,
  registerAccessory,
  unregisterAccessory as unregisterAccessoryDefinition,
} from '../boopface-accessories.js';
import { registerAvatarExtension, unregisterAvatarExtension } from '../boopface-extension-host.js';
import { VERSION } from '../boopface-version.js';
// Elements already present in markup can upgrade while the core module is
// loading, before runtime extensions finish installing their prototype hooks.
// Initialize those existing instances once the full public entry is ready so
// runtime policies (including touch-action) are applied synchronously.
if (typeof document !== 'undefined') {
  document.querySelectorAll('boop-face, agent-robot-avatar').forEach(avatar => avatar._resumeFrames?.());
}

if (typeof window !== 'undefined') {
  window.BoopFaceVersion = window.AgentRobotAvatarVersion = VERSION;
}

export {
  ACCESSORY_DEFAULT_COLORS,
  ACCESSORY_IDS,
  ACCESSORY_KINDS,
  BoopFace,
  BoopFace as AgentRobotAvatar,
  SKIN_NAMES,
  SKINS,
  SKIN_SERIES,
  VERSION,
  listAccessories,
  loadSkins,
  registerAccessory,
  registerAvatarExtension,
  unregisterAccessoryDefinition as unregisterAccessory,
  unregisterAvatarExtension,
};
// AgentRobotAvatar: the 0.7 name, kept until 1.0.
export default BoopFace;
