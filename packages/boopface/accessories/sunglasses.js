// Sunglasses: wide dark lenses with a light rim, a bright top bar and a hard
// white glint. The accent is the bar and temples; the rim keeps the lenses
// legible at 24px where the dark glass would otherwise merge with the face.
const GLASS = '#171b24';
const EDGE = '#05060a';
const RIM = '#596173';

export default {
  id: 'cardinal.sunglasses',
  label: 'Sunglasses',
  anchors: ['eyes'],
  defaultColor: '#c0392b',
  draw({ element, color, root, box, clamp }) {
    for (const x of [56, 124]) {
      element('rect', {
        x: x - 3, y: 101, width: 66, height: 54, rx: 20,
        fill: RIM, opacity: '.85',
      }, root);
      element('rect', {
        x, y: 104, width: 60, height: 48, rx: 17,
        fill: EDGE,
      }, root);
      element('rect', {
        x: x + 2.5, y: 106.5, width: 55, height: 43, rx: 15,
        fill: GLASS,
      }, root);
      element('rect', {
        x: x + 5, y: 109, width: 50, height: 9, rx: 4.5,
        fill: '#fff', opacity: '.07',
      }, root);
      element('path', {
        d: `M ${x + 12} 132 L ${x + 30} 116`, fill: 'none',
        stroke: '#fff', 'stroke-opacity': '.55', 'stroke-width': 4, 'stroke-linecap': 'round',
      }, root);
      element('circle', { cx: x + 44, cy: 138, r: 2.4, fill: '#fff', opacity: '.35' }, root);
    }

    element('path', {
      d: 'M 112 122 Q 120 115 128 122', fill: 'none',
      stroke: EDGE, 'stroke-width': 10, 'stroke-linecap': 'round',
    }, root);
    element('path', {
      d: 'M 112 122 Q 120 115 128 122', fill: 'none',
      stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round',
    }, root);

    // The bar dips in the middle and sits proud of the lenses.
    element('path', {
      d: 'M 48 99 Q 120 93 192 99 L 190 108 Q 120 103 50 108 Z',
      fill: color,
    }, root);
    element('path', {
      d: 'M 48 99 Q 120 93 192 99', fill: 'none',
      stroke: '#fff', 'stroke-opacity': '.22', 'stroke-width': 2,
    }, root);

    const leftEnd = clamp(box.x + 10, 2, 50);
    const rightEnd = clamp(box.x + box.width - 10, 190, 238);
    for (const [fromX, toX] of [[54, leftEnd], [186, rightEnd]]) {
      element('path', {
        d: `M ${fromX} 111 L ${toX.toFixed(2)} 105`, fill: 'none',
        stroke: EDGE, 'stroke-width': 8, 'stroke-linecap': 'round',
      }, root);
      element('path', {
        d: `M ${fromX} 111 L ${toX.toFixed(2)} 105`, fill: 'none',
        stroke: color, 'stroke-width': 4.5, 'stroke-linecap': 'round',
      }, root);
    }
  },
};
