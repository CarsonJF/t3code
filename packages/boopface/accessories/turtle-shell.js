// Turtle shell: the accessories layer sits in front of the face, so the shell
// is a rim around the head rather than a layer behind it. Scutes on the band,
// plus a pair of flippers and a tail, make the read at 24px.
const DARK = '#2f4a22';
const PLATE = '#e0d3a0';
const CX = 0;
const CY = 94;
const R = 103;

export default {
  id: 'cardinal.turtle-shell',
  label: 'Turtle shell',
  anchors: ['head-top'],
  anchorOffset: -6,
  defaultColor: '#5b7f3c',
  draw({ element, color, root }) {
    // Flippers and tail sit outside the rim.
    for (const side of [-1, 1]) {
      element('path', {
        d: side < 0
          ? 'M -101 158 Q -124 166 -127 188 Q -109 187 -95 176 Z'
          : 'M 101 158 Q 124 166 127 188 Q 109 187 95 176 Z',
        fill: color, stroke: DARK, 'stroke-width': 3, 'stroke-linejoin': 'round',
      }, root);
    }
    element('path', {
      d: 'M 0 204 Q -3 220 -11 231 Q 0 228 11 231 Q 3 220 0 204 Z',
      fill: color, stroke: DARK, 'stroke-width': 3, 'stroke-linejoin': 'round',
    }, root);

    // The shell band, edged in dark and lit on the upper left.
    element('ellipse', {
      cx: CX, cy: CY, rx: R, ry: R, fill: 'none', stroke: DARK, 'stroke-width': 32,
    }, root);
    element('ellipse', {
      cx: CX, cy: CY, rx: R, ry: R, fill: 'none', stroke: color, 'stroke-width': 26,
    }, root);
    element('ellipse', {
      cx: CX, cy: CY, rx: R - 6, ry: R - 6, fill: 'none', stroke: '#fff',
      'stroke-opacity': '.12', 'stroke-width': 6,
    }, root);

    // Six scute plates on the band, each a facet turned to the centre.
    for (let index = 0; index < 6; index += 1) {
      const angle = (-90 + index * 60) * Math.PI / 180;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const tx = -uy;
      const ty = ux;
      const px = (radial, tangent) => `${(CX + ux * (R + radial) + tx * tangent).toFixed(2)} `
        + `${(CY + uy * (R + radial) + ty * tangent).toFixed(2)}`;
      element('polygon', {
        points: [
          px(9, 0), px(2, 13), px(-9, 0), px(2, -13),
        ].join(' '),
        fill: PLATE, opacity: '.82',
      }, root);
      element('circle', {
        cx: (CX + ux * (R + 2)).toFixed(2), cy: (CY + uy * (R + 2)).toFixed(2), r: 2.6,
        fill: DARK, opacity: '.55',
      }, root);
    }

    // A soft inner shadow so the rim does not cut into the face hard.
    element('ellipse', {
      cx: CX, cy: CY, rx: 91, ry: 91, fill: 'none', stroke: DARK, 'stroke-opacity': '.25', 'stroke-width': 5,
    }, root);
  },
};
