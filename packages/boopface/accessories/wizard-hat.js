// Wizard hat: a floppy brim and a crooked cone, with a gold band and a few
// four-point stars. Big shapes first so the triangle still reads at 24px.
const DEEP = '#241a3d';
const GOLD = '#f0c14b';

function star(x, y, r) {
  return `M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} `
    + `L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z`;
}

export default {
  id: 'cardinal.wizard-hat',
  label: 'Wizard hat',
  anchors: ['head-top'],
  anchorOffset: -12,
  defaultColor: '#4a3780',
  draw({ element, color, root }) {
    element('path', {
      d: 'M -84 6 Q -70 -10 -40 -6 Q -14 -14 8 -8 Q 42 -16 66 -6 Q 84 -8 84 6 Q 52 20 10 16 Q -34 20 -84 6 Z',
      fill: DEEP,
    }, root);
    element('path', {
      d: 'M -84 6 Q -52 16 -10 14 Q 34 18 84 6', fill: 'none',
      stroke: GOLD, 'stroke-width': 2.5, opacity: '.55',
    }, root);

    element('path', {
      d: 'M -30 4 C -27 -24 -16 -46 2 -58 C 16 -68 30 -66 38 -54 C 30 -58 22 -55 16 -48 C 28 -43 32 -30 34 -14 L 34 -2 C 16 4 -6 6 -30 4 Z',
      fill: color,
    }, root);
    // The cone's lower half sits in its own shade. The face's antenna dot
    // lands here too, and dark-on-dark keeps it from punching a hole.
    element('path', {
      d: 'M -30 4 C -27 -20 -23 -32 -19 -40 L 30 -40 C 29 -27 31 -15 34 -2 C 16 4 -6 6 -30 4 Z',
      fill: DEEP, opacity: '.92',
    }, root);
    // Shade the right side of the cone and the inside of the crook.
    element('path', {
      d: 'M 6 -55 C 18 -63 30 -61 37 -52 C 28 -55 19 -50 16 -44 C 26 -36 30 -24 32 -12 L 32 -3 C 20 1 12 2 4 3 C 14 -12 12 -34 6 -55 Z',
      fill: '#000', opacity: '.22',
    }, root);
    element('path', {
      d: 'M -28 -2 Q 2 -10 34 -2 L 33 3 Q 2 -4 -27 3 Z',
      fill: DEEP,
    }, root);
    element('path', {
      d: 'M -28 -2 Q 2 -10 34 -2', fill: 'none',
      stroke: GOLD, 'stroke-width': 3, 'stroke-linecap': 'round',
    }, root);
    element('path', {
      d: 'M -22 -12 C -20 -30 -12 -42 0 -50', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.16', 'stroke-width': 4, 'stroke-linecap': 'round',
    }, root);

    for (const [x, y, r, o] of [[-12, -26, 7, '.95'], [12, -34, 5, '.8'], [22, -16, 4, '.7'], [-4, -46, 3.5, '.65']]) {
      element('path', { d: star(x, y, r), fill: GOLD, opacity: o }, root);
    }
    element('circle', { cx: 34, cy: -14, r: 3, fill: GOLD }, root);
  },
};
