// Round glasses: slim brass rings on the eyes with a dark contour so they read
// on light skins, plus a lens glint and temples that reach the live head edge.
const DARK = '#15130f';

export default {
  id: 'cardinal.round-glasses',
  label: 'Round glasses',
  anchors: ['eyes'],
  defaultColor: '#e0c98a',
  draw({ element, color, root, box, clamp }) {
    const lenses = [[86, 126], [154, 126]];
    for (const [x, y] of lenses) {
      element('circle', { cx: x, cy: y, r: 28, fill: color, 'fill-opacity': '.12' }, root);
      element('circle', { cx: x, cy: y, r: 28, fill: 'none', stroke: DARK, 'stroke-width': 10 }, root);
      element('circle', { cx: x, cy: y, r: 28, fill: 'none', stroke: color, 'stroke-width': 6 }, root);
      element('path', {
        d: `M ${x - 19} ${y + 14} Q ${x - 4} ${y + 26} ${x + 15} ${y + 20}`,
        fill: 'none', stroke: DARK, 'stroke-width': 3, opacity: '.35', 'stroke-linecap': 'round',
      }, root);
      element('path', {
        d: `M ${x - 17} ${y - 13} Q ${x - 10} ${y - 22} ${x + 1} ${y - 25}`,
        fill: 'none', stroke: '#fff', 'stroke-opacity': '.55', 'stroke-width': 3, 'stroke-linecap': 'round',
      }, root);
    }

    element('path', {
      d: 'M 114 121 Q 120 114 126 121', fill: 'none',
      stroke: DARK, 'stroke-width': 9, 'stroke-linecap': 'round',
    }, root);
    element('path', {
      d: 'M 114 121 Q 120 114 126 121', fill: 'none',
      stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round',
    }, root);

    const leftEnd = clamp(box.x + 12, 4, 52);
    const rightEnd = clamp(box.x + box.width - 12, 188, 236);
    for (const [fromX, toX] of [[58, leftEnd], [182, rightEnd]]) {
      element('path', {
        d: `M ${fromX} 118 L ${toX.toFixed(2)} 111`, fill: 'none',
        stroke: DARK, 'stroke-width': 8, 'stroke-linecap': 'round',
      }, root);
      element('path', {
        d: `M ${fromX} 118 L ${toX.toFixed(2)} 111`, fill: 'none',
        stroke: color, 'stroke-width': 4.5, 'stroke-linecap': 'round',
      }, root);
      element('circle', { cx: toX, cy: 111, r: 4, fill: color, stroke: DARK, 'stroke-width': 2 }, root);
    }
  },
};
