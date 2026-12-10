// The original BoopFace halo, unchanged shape for pixel parity with 0.9.0.
export default {
  id: 'cardinal.halo',
  label: 'Halo',
  anchors: ['head-top'],
  anchorOffset: 24,
  defaultColor: '#f4c84b',
  draw({ element, color, root }) {
    element('ellipse', {
      cx: 0, cy: 0, rx: 56, ry: 14,
      fill: 'none', stroke: color, 'stroke-width': 20, opacity: '.16',
    }, root);
    element('ellipse', {
      cx: 0, cy: 0, rx: 56, ry: 14,
      fill: 'none', stroke: color, 'stroke-width': 8,
    }, root);
  },
};
