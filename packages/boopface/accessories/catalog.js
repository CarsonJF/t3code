// Builds catalog.json from the registered definitions. Nothing here touches the
// DOM: a tiny recording element shim lets a definition draw once at the default
// 240-unit head box, then flattens groups, transforms and paint inheritance into
// standalone shapes for hosts that cannot run the Web Component.
//
// The exact colour passed to draw() is written as the "@color" token so a native
// port can recolour a whole accessory without knowing which shapes use it.

import { listAccessories } from './index.js';
import { DEFAULT_HEAD_BOX, EYE_COORDS, renderAccessory } from './render.js';

export const CATALOG_SCHEMA = 1;
export const CATALOG_VIEW_BOX = 240;
export const CATALOG_COLOR_TOKEN = '@color';

const PAINT_ATTRIBUTES = Object.freeze([
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-opacity',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'opacity',
  'clip-rule',
]);
const GEOMETRY_KEYS = new Set([
  'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height',
  'x1', 'y1', 'x2', 'y2', 'points', 'd',
]);
const PATH_ARGS = Object.freeze({ M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 });
const IDENTITY = Object.freeze({ tx: 0, ty: 0, s: 1 });

// Animator vocabulary. Catalog consumers get flat shapes, so only motions that
// survive flattening are allowed: opacity fades on a shape, and translate on a
// group (applied per shape, which is visually identical). Everything else —
// rotate, scale, geometry morphs, <set>, <style> — is rejected at build time.
const ANIMATOR_ELEMENTS = Object.freeze(['animate', 'animateTransform']);
const ANIMATOR_ATTRIBUTES = Object.freeze([
  'attributeName', 'type', 'values', 'from', 'to', 'by',
  'dur', 'repeatCount', 'keyTimes', 'calcMode', 'additive',
]);
const ANIMATABLE_PAINT = new Set(['opacity', 'fill-opacity', 'stroke-opacity']);
const MAX_ANIMATORS_PER_SHAPE = 2;
const MAX_ANIMATORS_PER_ACCESSORY = 6;
const MIN_ANIMATOR_SECONDS = 0.4;
const fail = message => {
  throw new Error(message);
};

function animatorDurationSeconds(text) {
  const match = /^\s*([\d.]+)(ms|s)?\s*$/i.exec(String(text ?? ''));
  if (!match) return NaN;
  const value = Number(match[1]);
  return match[2] && match[2].toLowerCase() === 'ms' ? value / 1000 : value;
}

function animatorRecord(node, accessory, budget) {
  if (!ANIMATOR_ELEMENTS.includes(node.tagName)) {
    fail(`Accessory "${accessory.id}" uses unsupported SVG element <${node.tagName}>. Effects animate with <animate> and <animateTransform> only.`);
  }
  const record = {};
  for (const key of ANIMATOR_ATTRIBUTES) {
    const value = node.attributes[key];
    if (value != null) record[key] = String(value);
  }
  const seconds = animatorDurationSeconds(record.dur);
  if (!Number.isFinite(seconds) || seconds < MIN_ANIMATOR_SECONDS) {
    fail(`Accessory "${accessory.id}" has an animator under ${MIN_ANIMATOR_SECONDS}s. Keep decorative motion at ${MIN_ANIMATOR_SECONDS}s or slower.`);
  }
  if (node.tagName === 'animate') {
    if (!ANIMATABLE_PAINT.has(record.attributeName)) {
      fail(`Accessory "${accessory.id}" animates "${record.attributeName}", but only opacity attributes survive the flat catalog.`);
    }
  } else if (record.type !== 'translate') {
    fail(`Accessory "${accessory.id}" uses animateTransform type="${record.type}". Only type="translate" is equivalent when a group is flattened.`);
  }
  if (record.repeatCount === 'indefinite' && accessory.category !== 'effects') {
    fail(`Accessory "${accessory.id}" is not category "effects", so its animators may not repeat indefinitely.`);
  }
  budget.count += 1;
  if (budget.count > MAX_ANIMATORS_PER_ACCESSORY) {
    fail(`Accessory "${accessory.id}" exceeds ${MAX_ANIMATORS_PER_ACCESSORY} animators.`);
  }
  return record;
}

function attachAnimators(shape, animators, accessory) {
  if (!animators.length) return;
  const merged = [...(shape.anim ?? []), ...animators];
  if (merged.length > MAX_ANIMATORS_PER_SHAPE) {
    fail(`Accessory "${accessory.id}" puts more than ${MAX_ANIMATORS_PER_SHAPE} animators on one shape.`);
  }
  shape.anim = merged;
}

function recordElement(name, attributes = {}) {
  const node = {
    tagName: name,
    attributes: { ...attributes },
    children: [],
    setAttribute(attribute, value) {
      this.attributes[attribute] = String(value);
    },
    getAttribute(attribute) {
      return this.attributes[attribute] ?? null;
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
  };
  return node;
}

function number(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function round(value) {
  const result = Number(value.toFixed(3));
  return Object.is(result, -0) ? 0 : result;
}

function format(value) {
  const result = round(value);
  return Object.is(result, -0) ? '0' : String(result);
}

function parseTransform(text) {
  if (!text) return { ...IDENTITY };
  const match = /^\s*translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)\s*\)\s*scale\(\s*(-?[\d.]+)\s*\)\s*$/.exec(text);
  if (!match) return null;
  return { tx: Number(match[1]), ty: Number(match[2]), s: Number(match[3]) };
}

function compose(parent, child) {
  return {
    tx: parent.tx + parent.s * child.tx,
    ty: parent.ty + parent.s * child.ty,
    s: parent.s * child.s,
  };
}

function paintAttributes(attributes) {
  const result = {};
  for (const key of PAINT_ATTRIBUTES) {
    if (attributes[key] != null) result[key] = String(attributes[key]);
  }
  return result;
}

function mapColor(value, color) {
  return value === color ? CATALOG_COLOR_TOKEN : value;
}

function transformPath(d, transform, accessoryId) {
  const tokens = String(d).match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  if (!tokens.length) return '';
  let index = 0;
  let command = null;
  let current = { x: 0, y: 0 };
  let start = { x: 0, y: 0 };
  const out = [];
  const point = (x, y, relative) => ({
    x: transform.tx + transform.s * (relative ? current.x + x : x),
    y: transform.ty + transform.s * (relative ? current.y + y : y),
  });

  while (index < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[index])) {
      command = tokens[index++];
    }
    if (!command) fail(`Accessory "${accessoryId}" has a malformed path.`);
    const upper = command.toUpperCase();
    if (upper === 'Z') {
      out.push('Z');
      current = { ...start };
      command = null;
      continue;
    }
    const argc = PATH_ARGS[upper];
    if (argc == null) {
      fail(`Accessory "${accessoryId}" uses unsupported path command "${upper}". Flatten arcs and other advanced commands in the design tool first.`);
    }
    if (index + argc > tokens.length) fail(`Accessory "${accessoryId}" has a truncated path.`);
    const relative = command !== upper;
    const numbers = tokens.slice(index, index + argc).map(Number);
    index += argc;

    if (upper === 'M' || upper === 'L') {
      const next = point(numbers[0], numbers[1], relative);
      out.push(`${upper} ${format(next.x)} ${format(next.y)}`);
      current = next;
      if (upper === 'M') {
        start = { ...next };
        command = relative ? 'l' : 'L';
      }
    } else if (upper === 'H' || upper === 'V') {
      const raw = numbers[0];
      const next = upper === 'H'
        ? point(raw, current.y, relative)
        : point(current.x, raw, relative);
      out.push(`L ${format(next.x)} ${format(next.y)}`);
      current = next;
    } else if (upper === 'C') {
      const p1 = point(numbers[0], numbers[1], relative);
      const p2 = point(numbers[2], numbers[3], relative);
      const p3 = point(numbers[4], numbers[5], relative);
      out.push(`C ${format(p1.x)} ${format(p1.y)} ${format(p2.x)} ${format(p2.y)} ${format(p3.x)} ${format(p3.y)}`);
      current = p3;
    } else if (upper === 'S') {
      const p2 = point(numbers[0], numbers[1], relative);
      const p3 = point(numbers[2], numbers[3], relative);
      out.push(`S ${format(p2.x)} ${format(p2.y)} ${format(p3.x)} ${format(p3.y)}`);
      current = p3;
    } else if (upper === 'Q') {
      const p1 = point(numbers[0], numbers[1], relative);
      const p2 = point(numbers[2], numbers[3], relative);
      out.push(`Q ${format(p1.x)} ${format(p1.y)} ${format(p2.x)} ${format(p2.y)}`);
      current = p2;
    } else if (upper === 'T') {
      const next = point(numbers[0], numbers[1], relative);
      out.push(`T ${format(next.x)} ${format(next.y)}`);
      current = next;
    }
  }
  return out.join(' ');
}

function transformPoints(text, transform) {
  const numbers = String(text).match(/-?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  const result = [];
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    result.push(
      format(transform.tx + transform.s * Number(numbers[index])),
      format(transform.ty + transform.s * Number(numbers[index + 1])),
    );
  }
  return result.join(' ');
}

function flattenShape(node, transform, inherited, accessory, color, out, budget) {
  const attributes = node.attributes;
  const local = parseTransform(attributes.transform);
  if (local === null) {
    fail(`Accessory "${accessory.id}" uses an unsupported transform "${attributes.transform}". Use translate/scale only.`);
  }
  const world = compose(transform, local);
  const paint = paintAttributes(attributes);
  const inheritedPaint = { ...inherited, ...paint };
  const shape = {};
  const set = (key, value) => {
    shape[key] = round(value);
  };

  if (node.tagName === 'g') {
    // Animators declared on a group apply to every shape the group flattens
    // into; translate per shape reads the same as translate on the group.
    const animators = [];
    for (const child of node.children) {
      if (ANIMATOR_ELEMENTS.includes(child.tagName)) animators.push(animatorRecord(child, accessory, budget));
    }
    const start = out.length;
    for (const child of node.children) {
      if (ANIMATOR_ELEMENTS.includes(child.tagName)) continue;
      flattenShape(child, world, inheritedPaint, accessory, color, out, budget);
    }
    if (animators.length) {
      for (let index = start; index < out.length; index += 1) attachAnimators(out[index], animators, accessory);
    }
    return;
  }

  if (node.tagName === 'ellipse' || node.tagName === 'circle') {
    shape.type = node.tagName;
    set('cx', world.tx + world.s * number(attributes.cx));
    set('cy', world.ty + world.s * number(attributes.cy));
    if (node.tagName === 'circle') set('r', world.s * number(attributes.r));
    else {
      set('rx', world.s * number(attributes.rx));
      set('ry', world.s * number(attributes.ry));
    }
  } else if (node.tagName === 'rect') {
    shape.type = 'rect';
    set('x', world.tx + world.s * number(attributes.x));
    set('y', world.ty + world.s * number(attributes.y));
    set('width', world.s * number(attributes.width));
    set('height', world.s * number(attributes.height));
    for (const key of ['rx', 'ry']) {
      if (attributes[key] != null) set(key, world.s * number(attributes[key]));
    }
  } else if (node.tagName === 'line') {
    shape.type = 'line';
    set('x1', world.tx + world.s * number(attributes.x1));
    set('y1', world.ty + world.s * number(attributes.y1));
    set('x2', world.tx + world.s * number(attributes.x2));
    set('y2', world.ty + world.s * number(attributes.y2));
  } else if (node.tagName === 'polyline' || node.tagName === 'polygon') {
    shape.type = node.tagName;
    shape.points = transformPoints(attributes.points ?? '', world);
  } else if (node.tagName === 'path') {
    shape.type = 'path';
    shape.d = transformPath(attributes.d ?? '', world, accessory.id);
  } else {
    fail(`Accessory "${accessory.id}" uses unsupported SVG element <${node.tagName}>.`);
  }

  // Animators can also sit directly on a shape and target that shape alone.
  const direct = [];
  for (const child of node.children ?? []) {
    if (ANIMATOR_ELEMENTS.includes(child.tagName)) direct.push(animatorRecord(child, accessory, budget));
  }

  for (const key of PAINT_ATTRIBUTES) {
    if (inheritedPaint[key] == null) continue;
    let value = inheritedPaint[key];
    if (key === 'stroke-width') value = format(world.s * number(value, 1));
    else value = mapColor(String(value), color);
    if (GEOMETRY_KEYS.has(key)) continue;
    shape[key] = value;
  }
  attachAnimators(shape, direct, accessory);
  out.push(shape);
}

export function catalogEntry(accessory) {
  const { root } = renderAccessory(accessory, {
    color: accessory.defaultColor,
    box: DEFAULT_HEAD_BOX,
    createElement: recordElement,
  });
  const rootTransform = parseTransform(root.getAttribute('transform'));
  if (rootTransform === null) {
    fail(`Accessory "${accessory.id}" produced an unsupported anchor transform.`);
  }
  const shapes = [];
  const inherited = paintAttributes(root.attributes);
  const budget = { count: 0 };
  for (const child of root.children) {
    if (ANIMATOR_ELEMENTS.includes(child.tagName)) {
      fail(`Accessory "${accessory.id}" declared an animator directly on the anchor; put it on a group or a shape.`);
    }
    flattenShape(child, rootTransform, inherited, accessory, accessory.defaultColor, shapes, budget);
  }
  const entry = {
    id: accessory.id,
    label: accessory.label,
    anchors: [...accessory.anchors],
    anchorOffset: accessory.anchorOffset,
    defaultColor: accessory.defaultColor,
    shapes,
  };
  if (accessory.category) entry.category = accessory.category;
  return entry;
}

export function buildCatalog() {
  return {
    schema: CATALOG_SCHEMA,
    viewBox: CATALOG_VIEW_BOX,
    colorToken: CATALOG_COLOR_TOKEN,
    head: { ...DEFAULT_HEAD_BOX },
    eye: {
      left: EYE_COORDS.left.x,
      right: EYE_COORDS.right.x,
      y: EYE_COORDS.y,
    },
    accessories: listAccessories().map(catalogEntry),
  };
}

export function serializeCatalog(catalog = buildCatalog()) {
  return `${JSON.stringify(catalog, null, 2)}\n`;
}
