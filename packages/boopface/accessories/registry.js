// The accessory registry. Definitions are plain data plus one draw function, so
// the same source feeds the Web Component, the catalog export and future hosts
// (T3 mobile, Discord PNG, a native UE port).
//
// Ids are namespaced: "<pack>.<slug>", lower case, such as cardinal.top-hat or
// boop.glasses. A pack owns its namespace, so two packs may both ship a "crown"
// without colliding. The bare slug keeps the old 0.9 API working while it is
// unambiguous; an ambiguous bare slug is rejected with both ids in the message.

export const ACCESSORY_ANCHORS = Object.freeze(['head-top', 'eyes']);

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*\.[a-z0-9][a-z0-9-]*$/;
const ALIASES = Object.freeze({
  hat: 'top-hat',
  tophat: 'top-hat',
  spectacles: 'glasses',
  aureole: 'halo',
});
const registry = new Map();
const byKind = new Map();

const fail = message => {
  throw new Error(message);
};

/** The bare slug of a namespaced id: cardinal.top-hat -> top-hat. */
export function accessoryKind(id) {
  const text = String(id ?? '').trim().toLowerCase();
  const dot = text.lastIndexOf('.');
  return dot === -1 ? text : text.slice(dot + 1);
}

function normalizeAlias(value) {
  const raw = String(value ?? '').trim().toLowerCase().replace(/[\s_]+/g, '-');
  return ALIASES[raw] || raw;
}

function unknown(value) {
  const known = listAccessories().map(accessory => accessory.id);
  const hint = known.length ? ` Use ${known.join(', ')} or a bare kind.` : '';
  return new Error(`Unknown BoopFace accessory: ${value}.${hint}`);
}

function validate(definition) {
  if (!definition || typeof definition !== 'object') {
    fail('A BoopFace accessory needs an object definition.');
  }
  const id = String(definition.id ?? '').trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    fail(`BoopFace accessory id must be namespaced, such as cardinal.top-hat (got "${definition.id}").`);
  }
  const label = String(definition.label ?? '').trim() || accessoryKind(id);
  const anchors = [...new Set((definition.anchors ?? []).map(anchor => String(anchor).trim().toLowerCase()))];
  if (!anchors.length || anchors.some(anchor => !ACCESSORY_ANCHORS.includes(anchor))) {
    fail(`BoopFace accessory "${id}" needs anchors from ${ACCESSORY_ANCHORS.join(', ')}.`);
  }
  const defaultColor = String(definition.defaultColor ?? '').trim();
  if (!defaultColor) {
    fail(`BoopFace accessory "${id}" needs a defaultColor.`);
  }
  if (typeof definition.draw !== 'function') {
    fail(`BoopFace accessory "${id}" needs a draw(ctx) function.`);
  }
  const anchorOffset = Number(definition.anchorOffset ?? 0);
  if (!Number.isFinite(anchorOffset)) {
    fail(`BoopFace accessory "${id}" has a non-numeric anchorOffset.`);
  }
  // Optional. Only the "effects" category may run animators with an indefinite
  // repeat; the catalog build enforces that when it flattens animators.
  const category = definition.category == null
    ? null
    : (String(definition.category).trim().toLowerCase() || null);
  return Object.freeze({
    id,
    label,
    anchors: Object.freeze(anchors),
    anchorOffset,
    defaultColor,
    category,
    draw: definition.draw,
  });
}

/**
 * Registers one accessory. Built-ins are registered when accessories/index.js
 * loads. A duplicate id is rejected before the registry changes. The returned
 * function unregisters that exact id, which is what tests and hot reload use.
 */
export function registerAccessory(definition) {
  const accessory = validate(definition);
  if (registry.has(accessory.id)) {
    fail(`BoopFace accessory already registered: ${accessory.id}`);
  }
  const kind = accessoryKind(accessory.id);
  registry.set(accessory.id, accessory);
  const ids = byKind.get(kind) ?? [];
  ids.push(accessory.id);
  byKind.set(kind, ids);
  return () => unregisterAccessory(accessory.id);
}

/** Removes an accessory by id, namespaced id or definition. Returns true when removed. */
export function unregisterAccessory(value) {
  const id = typeof value === 'object' && value
    ? String(value.id ?? '').trim().toLowerCase()
    : String(value ?? '').trim().toLowerCase();
  const accessory = registry.get(id);
  if (!accessory) return false;
  registry.delete(id);
  const kind = accessoryKind(id);
  const ids = (byKind.get(kind) ?? []).filter(candidate => candidate !== id);
  if (ids.length) byKind.set(kind, ids);
  else byKind.delete(kind);
  return true;
}

/**
 * Looks up an accessory by namespaced id or bare kind without throwing.
 * Returns null when it does not exist or a bare kind is ambiguous.
 */
export function getAccessory(value) {
  try {
    return resolveAccessory(value);
  } catch {
    return null;
  }
}

/** Looks up an accessory by namespaced id or bare kind. Throws when unknown. */
export function resolveAccessory(value) {
  const raw = normalizeAlias(value);
  if (!raw) throw unknown(value);
  if (raw.includes('.')) {
    const exact = registry.get(raw);
    if (!exact) throw unknown(value);
    return exact;
  }
  const ids = byKind.get(raw);
  if (!ids?.length) throw unknown(value);
  if (ids.length > 1) {
    fail(`BoopFace accessory "${raw}" is ambiguous; use ${ids.join(' or ')}.`);
  }
  const accessory = registry.get(ids[0]);
  if (!accessory) throw unknown(value);
  return accessory;
}

/** Every registered accessory, in registration order (built-ins first). */
export function listAccessories() {
  return [...registry.values()];
}

/** The canonical namespaced id for a bare kind, or null when it is ambiguous. */
export function accessoryId(value) {
  try {
    return resolveAccessory(value).id;
  } catch {
    return null;
  }
}
