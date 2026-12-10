// Crown: five gold points, a heavy band, three jewels and an inner shadow so
// it sits on the head. The points are cut deep so the zigzag survives 24px.
const GOLD_DARK = '#a8791f';
const SHADE = '#7f5a16';
const RUBY = '#b5304c';
const CREAM = '#fff4cf';

export default {
  id: 'cardinal.crown',
  label: 'Crown',
  anchors: ['head-top'],
  anchorOffset: -8,
  defaultColor: '#e8b44a',
  draw({ element, color, root }) {
    element('path', {
      d: 'M -48 -6 L -44 -34 L -33 -16 L -22 -46 L -11 -22 L 0 -52 L 11 -22 L 22 -46 L 33 -16 L 44 -34 L 48 -6 Z',
      fill: color,
    }, root);
    // Right-side shade and inner edges.
    element('path', {
      d: 'M 0 -52 L 11 -22 L 22 -46 L 33 -16 L 44 -34 L 48 -6 L 0 -2 Z',
      fill: GOLD_DARK, opacity: '.55',
    }, root);
    element('path', {
      d: 'M -44 -34 L -33 -16 L -22 -46', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.2', 'stroke-width': 2.5, 'stroke-linejoin': 'round',
    }, root);
    element('path', {
      d: 'M -48 -6 Q 0 4 48 -6 L 46 10 Q 0 20 -46 10 Z',
      fill: color,
    }, root);
    element('path', {
      d: 'M 0 0 Q 24 2 46 -6 L 46 10 Q 0 20 0 6 Z',
      fill: GOLD_DARK, opacity: '.5',
    }, root);
    element('path', {
      d: 'M -46 10 Q 0 20 46 10', fill: 'none',
      stroke: SHADE, 'stroke-width': 3, opacity: '.85',
    }, root);
    element('path', {
      d: 'M -46 4 Q 0 14 46 4', fill: 'none',
      stroke: CREAM, 'stroke-width': 1.6, opacity: '.35',
    }, root);
    // Onyx over the crown's heart. It also gives the face's antenna dot a
    // dark place to land instead of punching a hole in the gold.
    element('circle', { cx: 0, cy: -16, r: 18.5, fill: SHADE }, root);
    element('circle', { cx: 0, cy: -16, r: 15.5, fill: '#141018' }, root);
    element('circle', { cx: -5, cy: -21, r: 3.4, fill: '#fff', opacity: '.18' }, root);
    // Jewels, with a little setting and a glint.
    for (const [x, y, r, fill] of [[-32, 5, 5, RUBY], [0, 6, 6.5, CREAM], [32, 5, 5, RUBY]]) {
      element('circle', { cx: x, cy: y, r: r + 1.6, fill: SHADE }, root);
      if (fill === CREAM) {
        element('path', {
          d: `M ${x} ${y - r} L ${x + r * 0.7} ${y} L ${x} ${y + r} L ${x - r * 0.7} ${y} Z`,
          fill: fill,
        }, root);
      } else {
        element('circle', { cx: x, cy: y, r, fill }, root);
      }
      element('circle', { cx: x - r * 0.35, cy: y - r * 0.35, r: r * 0.26, fill: '#fff', opacity: '.75' }, root);
    }
    // Contact shadow under the band.
    element('path', {
      d: 'M -46 12 Q 0 22 46 12 Q 0 30 -46 12 Z',
      fill: '#000', opacity: '.22',
    }, root);
  },
};
