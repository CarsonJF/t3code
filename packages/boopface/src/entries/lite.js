// The smallest build: every expression and gesture, without skins. The skin
// attribute and setSkin() only explain where skins live, so a page written for
// the full build keeps working with the plain avatar.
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
import '../boopface-runtime.js';
import { VERSION } from '../boopface-version.js';

const proto = BoopFace.prototype;
let warned = false;
function explain() {
  if (warned) return;
  warned = true;
  console.warn('boopface: skins are not part of the lite build; import "boopface" instead of "boop-face/lite" to use them.');
}
if (!proto.setSkin) {
  proto._applySkinAttribute = function() { if (this.getAttribute('skin')) explain(); };
  proto.setSkin = function(value = null) {
    if (value !== null && value !== 'none') explain();
    return this;
  };
  proto.getSkin = () => null;
}

// Elements already present in markup can upgrade while the core module is
// loading, before runtime extensions finish installing their prototype hooks.
if (typeof document !== 'undefined') {
  document.querySelectorAll('boop-face, agent-robot-avatar').forEach(avatar => avatar._resumeFrames?.());
}

if (typeof window !== 'undefined') {
  window.BoopFaceVersion = window.AgentRobotAvatarVersion = VERSION;
}

export { BoopFace, BoopFace as AgentRobotAvatar, VERSION };
// AgentRobotAvatar: the 0.7 name, kept until 1.0.
export default BoopFace;
