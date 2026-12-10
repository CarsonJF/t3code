// Jester hat: a motley cap split down the middle, with a domed crown, three
// floppy points, gold trim and bells. The dome is what makes it a cap instead
// of a crown, and the split reads as motley at any size.
const INK = '#221327';
const GOLD = '#f0c14b';
const GOLD_DARK = '#9a7422';

export default {
  id: 'cardinal.jester-hat',
  label: 'Jester hat',
  anchors: ['head-top'],
  anchorOffset: -14,
  defaultColor: '#8c2f4f',
  draw({ element, color, root }) {
    // Shadow under the brim.
    element('path', {
      d: 'M -50 8 Q 0 18 50 8 Q 0 30 -50 8 Z',
      fill: '#000', opacity: '.3',
    }, root);

    // Left and right points.
    element('path', {
      d: 'M -42 -16 C -56 -28 -68 -34 -86 -32 C -80 -24 -72 -16 -62 -10 C -56 -7 -50 -6 -44 -6 Z',
      fill: color,
    }, root);
    element('path', {
      d: 'M 42 -16 C 56 -28 68 -34 86 -32 C 80 -24 72 -16 62 -10 C 56 -7 50 -6 44 -6 Z',
      fill: INK,
    }, root);
    // Centre point, all ink: the antenna dot lands inside it.
    element('path', {
      d: 'M -14 -26 C -16 -38 -10 -48 -2 -56 C 6 -48 12 -38 14 -26 L -2 -22 Z',
      fill: INK,
    }, root);

    // Domed crown. The split sits left of centre so the dot's landing zone is
    // ink, and the wine carries the left lobe and point.
    element('path', {
      d: 'M -50 6 Q -54 -12 -36 -20 Q -28 -24 -16 -26 L -16 4 Q -34 11 -50 6 Z',
      fill: color,
    }, root);
    element('path', {
      d: 'M -16 -26 Q 0 -27 18 -22 Q 40 -13 50 6 Q 26 12 0 4 Q -8 7 -16 4 Z',
      fill: INK,
    }, root);
    element('path', {
      d: 'M -50 6 Q 0 1 50 6', fill: 'none',
      stroke: GOLD, 'stroke-width': 4, 'stroke-linecap': 'round',
    }, root);
    element('path', {
      d: 'M -18 -21 C -10 -25 -4 -26 0 -26', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.16', 'stroke-width': 3, 'stroke-linecap': 'round',
    }, root);
    element('path', {
      d: 'M -38 -16 C -42 -6 -46 0 -50 3', fill: 'none',
      stroke: GOLD_DARK, 'stroke-width': 2, opacity: '.6',
    }, root);

    // Bells.
    for (const [x, y, r] of [[-86, -32, 7], [0, -59, 7.6], [86, -32, 7]]) {
      element('circle', { cx: x, cy: y, r: r + 1.6, fill: INK }, root);
      element('circle', { cx: x, cy: y, r, fill: GOLD }, root);
      element('circle', { cx: x - r * 0.34, cy: y - r * 0.34, r: r * 0.3, fill: '#fff', opacity: '.55' }, root);
      element('circle', { cx: x, cy: y + r * 0.44, r: r * 0.22, fill: GOLD_DARK }, root);
    }
  },
};
