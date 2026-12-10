// Cat ears: two curved triangles whose bases follow a round head, so they sit
// on squircle, gem and drop as well as a circle. The pink inner ear is the
// detail that reads even at 24px.
const PINK = '#e98a9f';
const DARK = '#2a1d17';

export default {
  id: 'cardinal.cat-ears',
  label: 'Cat ears',
  anchors: ['head-top'],
  anchorOffset: -10,
  defaultColor: '#6a5347',
  draw({ element, color, root }) {
    // Left ear.
    element('path', {
      d: 'M -72 30 Q -80 -2 -84 -44 Q -62 -28 -30 4 Q -50 20 -72 30 Z',
      fill: color, stroke: DARK, 'stroke-width': 2.5, 'stroke-linejoin': 'round',
    }, root);
    element('path', {
      d: 'M -66 22 Q -72 2 -76 -32 Q -58 -19 -36 7 Q -52 17 -66 22 Z',
      fill: PINK, opacity: '.9',
    }, root);
    element('path', {
      d: 'M -72 26 Q -77 0 -80 -32', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.18', 'stroke-width': 3, 'stroke-linecap': 'round',
    }, root);
    // Right ear.
    element('path', {
      d: 'M 72 30 Q 80 -2 84 -44 Q 62 -28 30 4 Q 50 20 72 30 Z',
      fill: color, stroke: DARK, 'stroke-width': 2.5, 'stroke-linejoin': 'round',
    }, root);
    element('path', {
      d: 'M 66 22 Q 72 2 76 -32 Q 58 -19 36 7 Q 52 17 66 22 Z',
      fill: PINK, opacity: '.9',
    }, root);
    element('path', {
      d: 'M 72 26 Q 77 0 80 -32', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.18', 'stroke-width': 3, 'stroke-linecap': 'round',
    }, root);
    // A little fur where each ear meets the crown.
    for (const side of [-1, 1]) {
      element('path', {
        d: side < 0
          ? 'M -44 14 L -52 6 M -38 16 L -44 10'
          : 'M 44 14 L 52 6 M 38 16 L 44 10',
        fill: 'none', stroke: DARK, 'stroke-width': 2.5, 'stroke-linecap': 'round', opacity: '.6',
      }, root);
    }
  },
};
