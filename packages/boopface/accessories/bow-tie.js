// Bow tie: two soft wings and a chunky knot under the chin. The dark contour
// keeps it readable on dark faces, and the highlight gives it a silk fold.
const DARK = '#12241d';

export default {
  id: 'cardinal.bow-tie',
  label: 'Bow tie',
  anchors: ['head-top'],
  anchorOffset: -6,
  defaultColor: '#2f6b52',
  draw({ element, color, root }) {
    for (const side of [-1, 1]) {
      element('path', {
        d: side < 0
          ? 'M -6 196 C -20 183 -40 175 -56 177 C -61 189 -61 203 -56 215 C -40 217 -20 209 -6 196 Z'
          : 'M 6 196 C 20 183 40 175 56 177 C 61 189 61 203 56 215 C 40 217 20 209 6 196 Z',
        fill: color, stroke: DARK, 'stroke-width': 3, 'stroke-linejoin': 'round',
      }, root);
      element('path', {
        d: side < 0
          ? 'M -12 196 L -48 184 M -12 196 L -48 208'
          : 'M 12 196 L 48 184 M 12 196 L 48 208',
        fill: 'none', stroke: DARK, 'stroke-width': 2, opacity: '.28', 'stroke-linecap': 'round',
      }, root);
      element('path', {
        d: side < 0
          ? 'M -18 188 C -30 184 -42 182 -50 183'
          : 'M 18 188 C 30 184 42 182 50 183',
        fill: 'none', stroke: '#fff', 'stroke-opacity': '.2', 'stroke-width': 3, 'stroke-linecap': 'round',
      }, root);
    }
    element('rect', {
      x: -11, y: 187, width: 22, height: 18, rx: 6,
      fill: color, stroke: DARK, 'stroke-width': 3,
    }, root);
    element('path', {
      d: 'M -3 189 L -3 203', fill: 'none', stroke: DARK, 'stroke-width': 2.5, opacity: '.35',
    }, root);
    element('path', {
      d: 'M -5 190 Q 0 188 5 190', fill: 'none', stroke: '#fff', 'stroke-opacity': '.35', 'stroke-width': 2.5,
      'stroke-linecap': 'round',
    }, root);
  },
};
