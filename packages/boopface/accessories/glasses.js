// The original BoopFace glasses, fixed to the eye coordinates (86 and 154 at
// y=126) so the lenses stay on the eyes whatever the head outline does. Only
// the temples reach for the live head edge.
export default {
  id: 'cardinal.glasses',
  label: 'Glasses',
  anchors: ['eyes'],
  defaultColor: '#262b33',
  draw({ element, color, root, box, clamp }) {
    root.setAttribute('fill', 'none');
    root.setAttribute('stroke', color);
    root.setAttribute('stroke-linecap', 'round');

    element('rect', {
      x: 54, y: 94, width: 64, height: 64, rx: 20,
      fill: color, 'fill-opacity': '.12', 'stroke-width': 6,
    }, root);
    element('rect', {
      x: 122, y: 94, width: 64, height: 64, rx: 20,
      fill: color, 'fill-opacity': '.12', 'stroke-width': 6,
    }, root);
    element('path', { d: 'M 118 116 Q 120 110 122 116', 'stroke-width': 5 }, root);

    const leftEnd = clamp(box.x + 14, 4, 50);
    const rightEnd = clamp(box.x + box.width - 14, 190, 236);
    element('path', {
      d: `M 52 112 L ${leftEnd.toFixed(2)} 106`,
      'stroke-width': 5,
      'data-temple': 'left',
    }, root);
    element('path', {
      d: `M 188 112 L ${rightEnd.toFixed(2)} 106`,
      'stroke-width': 5,
      'data-temple': 'right',
    }, root);

    element('path', { d: 'M 65 107 L 77 101', stroke: '#fff', 'stroke-opacity': '.34', 'stroke-width': 3 }, root);
    element('path', { d: 'M 133 107 L 145 101', stroke: '#fff', 'stroke-opacity': '.34', 'stroke-width': 3 }, root);
  },
};
