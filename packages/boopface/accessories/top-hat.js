// The original BoopFace top hat, unchanged shape for pixel parity with 0.9.0.
// The anchoring transform is applied by renderAccessory from anchors/anchorOffset.
export default {
  id: 'cardinal.top-hat',
  label: 'Top hat',
  anchors: ['head-top'],
  anchorOffset: 1,
  defaultColor: '#191b20',
  draw({ element, color, root }) {
    element('ellipse', { cx: 0, cy: 0, rx: 62, ry: 11, fill: color }, root);
    element('path', { d: 'M -34 1 L -29 -58 Q 0 -66 29 -58 L 34 1 Z', fill: color }, root);
    element('path', { d: 'M -30 -15 L 30 -15 L 31 -5 L -31 -5 Z', fill: '#fff', 'fill-opacity': '.13' }, root);
    element('ellipse', { cx: -11, cy: -55, rx: 9, ry: 3, fill: '#fff', 'fill-opacity': '.12' }, root);
  },
};
