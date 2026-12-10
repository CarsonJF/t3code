import BoopFace, { registerAvatarExtension } from './boopface-extension-host.js';
import {
  accessoryKind,
  listAccessories,
  registerAccessory,
  resolveAccessory,
  unregisterAccessory,
} from '../accessories/index.js';
import {
  DEFAULT_HEAD_BOX,
  renderAccessory,
} from '../accessories/render.js';

// Accessories are drawn inside #headMotion, after the eyes and outside
// #headClip, so they follow every head movement and can stick out past the
// silhouette. The registry owns what an accessory looks like; this module only
// supplies the live head box, the eyes' coordinates and the resolved colour.
const proto = BoopFace.prototype;

function headBox(instance) {
  try {
    const box = instance._headShape?.getBBox();
    if (box && box.width > 0 && box.height > 0) {
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }
  } catch (_) {}
  return DEFAULT_HEAD_BOX;
}

function sameBox(first, second) {
  return !!first && !!second
    && first.x === second.x
    && first.y === second.y
    && first.width === second.width
    && first.height === second.height;
}

function normalizeAccessories(list) {
  if (list == null) return [];
  if (!Array.isArray(list)) {
    throw new TypeError('BoopFace accessories need an array such as [{ kind: "top-hat" }].');
  }
  const byId = new Map();
  for (const value of list) {
    const entry = typeof value === 'string' ? { kind: value } : value;
    if (!entry || typeof entry !== 'object') {
      throw new TypeError('Each BoopFace accessory needs a kind such as "top-hat".');
    }
    const requested = entry.kind ?? entry.id;
    const definition = resolveAccessory(requested);
    const color = entry.color == null || entry.color === ''
      ? definition.defaultColor
      : String(entry.color).trim() || definition.defaultColor;
    // A repeated accessory keeps its first position and the last color.
    byId.set(definition.id, {
      id: definition.id,
      kind: accessoryKind(definition.id),
      label: definition.label,
      color,
    });
  }
  return [...byId.values()];
}

function parseAccessoriesAttribute(text) {
  const value = String(text ?? '').trim();
  if (!value || value.toLowerCase() === 'none') return [];
  try {
    if (value.startsWith('[')) return normalizeAccessories(JSON.parse(value));
    const entries = value.split(/[,\s]+/).filter(Boolean).map(token => {
      const colon = token.indexOf(':');
      return colon < 0
        ? { kind: token }
        : { kind: token.slice(0, colon), color: token.slice(colon + 1) };
    });
    return normalizeAccessories(entries);
  } catch (error) {
    console.warn(`boopface: ${error.message}`);
    return [];
  }
}

function ensureLayer(instance) {
  if (!instance._headMotion) return null;
  let layer = instance.shadowRoot?.getElementById('headAccessories');
  if (!layer) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    node.setAttribute('id', 'headAccessories');
    node.setAttribute('pointer-events', 'none');
    node.setAttribute('aria-hidden', 'true');
    // After the eye group and outside #headClip: accessories sit on top of the
    // face, but the eyes stay in their clip.
    instance._headMotion.appendChild(node);
    layer = node;
  }
  instance._headAccessories = layer;
  return layer;
}

function applyAccessories(instance, accessories) {
  instance._accessories = accessories;
  const layer = ensureLayer(instance);
  if (!layer) return;
  const box = headBox(instance);
  layer.replaceChildren();
  for (const accessory of accessories) {
    const definition = resolveAccessory(accessory.id);
    const { root } = renderAccessory(definition, { color: accessory.color, box });
    // The bare kind stays on data-accessory for the original anchoring tests
    // and CSS; the namespaced id is the unambiguous name.
    root.setAttribute('data-accessory', accessory.kind);
    root.setAttribute('data-accessory-id', accessory.id);
    root.setAttribute('data-anchor', definition.anchors[0]);
    layer.appendChild(root);
  }
  instance._accessoryBox = { ...box };
  // A re-render rebuilds the SMIL elements; while the timeline is paused the
  // fresh animators would freeze at whatever time was live. Re-derive the
  // deterministic still frame from the new elements instead.
  if (instance._runtimeLastReducedMotion === true) instance._syncSvgAnimations?.();
}

proto._initAccessories = function() {
  ensureLayer(this);
  if (!this._accessoriesReady) {
    this._accessoriesReady = true;
    this._accessories = [];
    this._applyAccessoriesAttribute();
  }
  return this;
};

proto._applyAccessoriesAttribute = function() {
  applyAccessories(this, parseAccessoriesAttribute(this.getAttribute('accessories')));
};

proto._layoutAccessories = function() {
  const layer = ensureLayer(this);
  if (!layer) return;
  const box = headBox(this);
  // getBBox() is cheap but rebuilding the accessory DOM every animation frame
  // is not. Only re-draw when the outline actually changed; a colour or set
  // change goes through applyAccessories() directly.
  if (sameBox(this._accessoryBox, box)) return;
  applyAccessories(this, this._accessories || []);
};

proto.setAccessories = function(accessories = []) {
  applyAccessories(this, normalizeAccessories(accessories));
  this._resumeFrames?.();
  return this;
};

proto.getAccessories = function() {
  return (this._accessories || []).map(accessory => ({ ...accessory }));
};

Object.defineProperty(proto, 'accessories', {
  configurable: true,
  get() { return this.getAccessories(); },
  set(value) { this.setAccessories(value); },
});

const baseRenderShell = proto._renderShell;
proto._renderShell = function() {
  baseRenderShell.call(this);
  this._initAccessories();
};

const baseSetHeadRoundness = proto.setHeadRoundness;
if (baseSetHeadRoundness) {
  proto.setHeadRoundness = function(value) {
    const result = baseSetHeadRoundness.call(this, value);
    this._layoutAccessories?.();
    return result;
  };
}

registerAvatarExtension({
  name: 'accessories',
  draw() {
    if (this._accessories?.length) this._layoutAccessories();
  },
});

// Elements already in markup upgrade while the core module loads, before this
// module patches the prototype. Retrofitting them here means an accessory
// attribute is visible on the first frame, not after a later change.
if (typeof document !== 'undefined') {
  document.querySelectorAll('boop-face, agent-robot-avatar').forEach(avatar => {
    avatar._initAccessories?.();
  });
}

const ACCESSORY_DEFAULT_COLORS = Object.freeze(Object.fromEntries(
  listAccessories().map(accessory => [accessoryKind(accessory.id), accessory.defaultColor]),
));
const ACCESSORY_KINDS = Object.freeze(Object.keys(ACCESSORY_DEFAULT_COLORS));
const ACCESSORY_IDS = Object.freeze(listAccessories().map(accessory => accessory.id));

export {
  ACCESSORY_DEFAULT_COLORS,
  ACCESSORY_IDS,
  ACCESSORY_KINDS,
  BoopFace,
  listAccessories,
  registerAccessory,
  unregisterAccessory,
};
export default BoopFace;
