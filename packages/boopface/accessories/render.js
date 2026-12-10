// Shared drawing context for accessory modules. A definition's draw(ctx) only
// touches the helpers in ctx, so the same code renders into a browser SVG, a
// recording shim for catalog.json, or any host that provides an element factory.

export const SVG_NS = 'http://www.w3.org/2000/svg';
export const DEFAULT_HEAD_BOX = Object.freeze({ x: 20, y: 20, width: 200, height: 200 });
export const EYE_COORDS = Object.freeze({
  left: Object.freeze({ x: 86, y: 126 }),
  right: Object.freeze({ x: 154, y: 126 }),
  y: 126,
});
export const DEFAULT_HEAD_SCALE = Object.freeze({ min: 0.5, max: 1.75 });

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function headScale(box = DEFAULT_HEAD_BOX) {
  return clamp(box.width / DEFAULT_HEAD_BOX.width, DEFAULT_HEAD_SCALE.min, DEFAULT_HEAD_SCALE.max);
}

export function anchorPlacement(accessory, box = DEFAULT_HEAD_BOX) {
  const anchor = accessory.anchors[0];
  if (anchor !== 'head-top') return null;
  const scale = headScale(box);
  return {
    x: box.x + box.width / 2,
    y: box.y - (accessory.anchorOffset || 0) * scale,
    scale,
  };
}

export function transformAttribute(placement) {
  return `translate(${placement.x.toFixed(2)} ${placement.y.toFixed(2)}) scale(${placement.scale.toFixed(4)})`;
}

export function createDomElement(name, attributes = {}) {
  const node = document.createElementNS(SVG_NS, name);
  for (const [attribute, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(attribute, value);
  }
  return node;
}

/**
 * Renders one accessory and returns its root <g>. The caller owns the root:
 * the component adds data attributes and the gallery may reuse it in a preview.
 */
export function renderAccessory(accessory, {
  color = accessory.defaultColor,
  box = DEFAULT_HEAD_BOX,
  createElement = createDomElement,
} = {}) {
  box = {
    x: Number(box.x),
    y: Number(box.y),
    width: Number(box.width),
    height: Number(box.height),
  };
  const root = createElement('g');
  const placement = anchorPlacement(accessory, box);
  if (placement) root.setAttribute('transform', transformAttribute(placement));

  const element = (name, attributes = {}, parent = root) => {
    const node = createElement(name, attributes);
    if (parent) parent.appendChild(node);
    return node;
  };

  const ctx = {
    id: accessory.id,
    label: accessory.label,
    color,
    box: { ...box },
    head: { ...box },
    eye: EYE_COORDS,
    scale: headScale(box),
    anchors: accessory.anchors,
    clamp,
    root,
    element,
  };

  accessory.draw(ctx);
  return { root, placement, scale: ctx.scale, ctx };
}
