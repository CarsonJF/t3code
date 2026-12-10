// Rubber duck: a bath toy parked on the crown. Three shapes do the work — body,
// head and beak — so it survives being 24 pixels wide. It sits right of the
// antenna dot so the two do not fight.
const BEAK = '#e07a2a';
const DARK = '#2b1a0e';

export default {
  id: 'cardinal.rubber-duck',
  label: 'Rubber duck',
  anchors: ['head-top'],
  anchorOffset: -10,
  defaultColor: '#f2c94c',
  draw({ element, color, root }) {
    element('ellipse', { cx: 44, cy: 10, rx: 24, ry: 5, fill: '#000', opacity: '.22' }, root);
    // Tail, body, head.
    element('path', {
      d: 'M 28 -12 L 16 -26 Q 24 -24 32 -16 Z',
      fill: color,
    }, root);
    element('ellipse', { cx: 44, cy: -3, rx: 27, ry: 18, fill: color }, root);
    element('circle', { cx: 61, cy: -27, r: 14, fill: color }, root);
    element('path', {
      d: 'M 72 -30 L 89 -26 L 72 -20 Z',
      fill: BEAK,
    }, root);
    element('path', {
      d: 'M 74 -25 L 86 -25', fill: 'none', stroke: DARK, 'stroke-width': 1.6, opacity: '.5',
    }, root);
    element('circle', { cx: 65, cy: -31, r: 2.6, fill: DARK }, root);
    element('circle', { cx: 64.3, cy: -31.7, r: 0.9, fill: '#fff', opacity: '.85' }, root);
    // Wing and highlights.
    element('path', {
      d: 'M 32 -8 Q 41 -15 51 -9 Q 42 -3 34 1 Z',
      fill: DARK, opacity: '.12',
    }, root);
    element('ellipse', { cx: 56, cy: -32, rx: 6, ry: 3.4, fill: '#fff', opacity: '.3' }, root);
    element('ellipse', { cx: 34, cy: -11, rx: 8, ry: 3, fill: '#fff', opacity: '.18' }, root);
  },
};
