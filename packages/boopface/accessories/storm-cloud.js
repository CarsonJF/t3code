// Storm cloud: a heavy slate cloud, falling rain and a flickering gold bolt.
// The motion is declarative SMIL — one translate loop on the rain group, one
// opacity flicker on the bolt — carried in the catalog's `anim` fields and run
// by the SVG timeline itself. Under reduced motion the component pauses the
// timeline at the deterministic still frame: half a rain-cycle in, bolt lit.
// The whole cell sits right of centre so the face's antenna dot does not punch
// through the middle of the cloud.
const UNDERSIDE = '#2c3342';
const RAIN = '#9fd0ff';
const BOLT = '#f2c14e';

export default {
  id: 'cardinal.storm-cloud',
  label: 'Storm cloud',
  anchors: ['head-top'],
  anchorOffset: 16,
  category: 'effects',
  defaultColor: '#566178',
  draw({ element, color, root }) {
    // Cloud: overlapping lobes on a flat base.
    for (const [cx, cy, r] of [[60, -18, 22], [42, -8, 17], [78, -8, 17], [28, 0, 10], [92, 0, 10]]) {
      element('circle', { cx, cy, r, fill: color }, root);
    }
    element('rect', { x: 18, y: -6, width: 84, height: 17, rx: 8.5, fill: color }, root);
    element('path', {
      d: 'M 18 2 Q 60 8 102 2 L 102 10 Q 60 16 18 10 Z',
      fill: UNDERSIDE,
    }, root);
    element('ellipse', { cx: 46, cy: -28, rx: 16, ry: 6, fill: '#fff', opacity: '.12' }, root);

    // Rain, staggered so the 16-unit loop reads as continuous falling.
    const rain = element('g', {}, root);
    for (const [x, y, len, o] of [
      [26, 12, 12, '.5'], [38, 20, 18, '.75'], [50, 12, 10, '.55'], [62, 22, 16, '.7'],
      [74, 12, 12, '.5'], [86, 20, 20, '.75'], [96, 12, 11, '.55'],
    ]) {
      element('path', {
        d: `M ${x} ${y} L ${x - 4} ${y + len}`, fill: 'none',
        stroke: RAIN, 'stroke-opacity': o, 'stroke-width': 3.5, 'stroke-linecap': 'round',
      }, rain);
    }
    element('animateTransform', {
      attributeName: 'transform',
      type: 'translate',
      values: '0 0; 0 16',
      dur: '1.4s',
      repeatCount: 'indefinite',
    }, rain);

    // Bolt: a soft halo, a gold body and a hot core, with a slow flicker.
    const bolt = element('g', {}, root);
    element('path', {
      d: 'M 40 3 L 67 34 L 57 34 L 81 70 L 45 54 L 55 54 Z',
      fill: BOLT, opacity: '.28',
    }, bolt);
    element('path', {
      d: 'M 46 8 L 62 32 L 54 32 L 74 64 L 50 50 L 58 50 Z',
      fill: BOLT,
    }, bolt);
    element('path', {
      d: 'M 50 14 L 59 29 L 54 29 L 66 52 L 53 45 L 58 45 Z',
      fill: '#fff6d8', opacity: '.85',
    }, bolt);
    element('animate', {
      attributeName: 'opacity',
      values: '1;1;.15;1;1',
      keyTimes: '0;.72;.78;.84;1',
      dur: '3s',
      repeatCount: 'indefinite',
    }, bolt);
  },
};
