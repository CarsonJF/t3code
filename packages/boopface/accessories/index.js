// Accessory manifest. Importing this file registers the built-ins, which is
// what the full build does. Packs can import registerAccessory themselves and
// register as many definitions as they like; ids are namespaced.
//
// One module per item. A module default-exports the definition:
//   { id, label, anchors, defaultColor, draw(ctx) }
// and this file is the only place that registers it. `npm run accessory:new`
// inserts new lines at the two generated markers below.

import topHat from './top-hat.js';
import glasses from './glasses.js';
import halo from './halo.js';

import { registerAccessory } from './registry.js';

// #region generated imports (npm run accessory:new)
import accessoryJesterHat from './jester-hat.js';
import accessoryWizardHat from './wizard-hat.js';
import accessoryCrown from './crown.js';
import accessoryCatEars from './cat-ears.js';
import accessoryRoundGlasses from './round-glasses.js';
import accessorySunglasses from './sunglasses.js';
import accessoryBowTie from './bow-tie.js';
import accessoryStormCloud from './storm-cloud.js';
import accessoryRubberDuck from './rubber-duck.js';
import accessoryTurtleShell from './turtle-shell.js';
// #endregion

registerAccessory(topHat);
registerAccessory(glasses);
registerAccessory(halo);

// #region generated registrations (npm run accessory:new)
registerAccessory(accessoryJesterHat);
registerAccessory(accessoryWizardHat);
registerAccessory(accessoryCrown);
registerAccessory(accessoryCatEars);
registerAccessory(accessoryRoundGlasses);
registerAccessory(accessorySunglasses);
registerAccessory(accessoryBowTie);
registerAccessory(accessoryStormCloud);
registerAccessory(accessoryRubberDuck);
registerAccessory(accessoryTurtleShell);
// #endregion

export {
  ACCESSORY_ANCHORS,
  accessoryId,
  accessoryKind,
  getAccessory,
  listAccessories,
  registerAccessory,
  resolveAccessory,
  unregisterAccessory,
} from './registry.js';
