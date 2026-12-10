import {
  boopface_extension_host_default
} from "./chunk-XLN26LN2.js";
import {
  maskEyelids
} from "./chunk-WY2KPRA6.js";
import "./chunk-ZA47FP7C.js";

// src/boopface-skin-patterns.js
var rng = (seed) => {
  let state = seed % 2147483647 || 1;
  return () => (state = state * 16807 % 2147483647) / 2147483647;
};
var n = (value) => Number(value.toFixed(2));
var pick = (random, list) => list[Math.floor(random() * list.length) % list.length];
function wrap(size, x, y, r, draw) {
  let out = "";
  for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
    if (x + dx + r < 0 || x + dx - r > size || y + dy + r < 0 || y + dy - r > size) continue;
    out += draw(x + dx, y + dy);
  }
  return out;
}
function rotate([x, y, z], [yaw, pitch, roll]) {
  let c = Math.cos(yaw), s = Math.sin(yaw);
  [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(pitch);
  s = Math.sin(pitch);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(roll);
  s = Math.sin(roll);
  [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}
var PATTERNS = {
  tartan({ colors: [a, b, c], size = 56 }) {
    const bands = [[0, 18, a, 0.55], [26, 3, b, 0.8], [38, 2, c, 0.8], [44, 6, a, 0.35]];
    let body = "";
    for (const [x, w, color, o] of bands) {
      body += `<rect x="${x}" width="${w}" height="${size}" fill="${color}" opacity="${o}"/><rect y="${x}" width="${size}" height="${w}" fill="${color}" opacity="${o}"/>`;
    }
    return { size: [size, size], body };
  },
  dots({ colors: [c], r = 5, size = 26, opacity = 1 }) {
    const q = size / 4;
    return { size: [size, size], body: `<circle cx="${q}" cy="${q}" r="${r}" fill="${c}" opacity="${opacity}"/><circle cx="${q * 3}" cy="${q * 3}" r="${r}" fill="${c}" opacity="${opacity}"/>` };
  },
  terrazzo({ colors, count = 44, size = 120, seed = 5 }) {
    const random = rng(seed);
    let body = "";
    for (let i = 0; i < count; i++) {
      const x = random() * size, y = random() * size, k = 2.5 + random() * 6, sides = 3 + Math.floor(random() * 3), color = pick(random, colors), turn = random() * Math.PI;
      let d = "";
      for (let j = 0; j < sides; j++) {
        const a = turn + j / sides * Math.PI * 2, rr = k * (0.6 + random() * 0.5);
        d += `${j ? "L" : "M"}${n(Math.cos(a) * rr)} ${n(Math.sin(a) * rr)}`;
      }
      body += wrap(size, x, y, k, (px, py) => `<path d="${d}Z" fill="${color}" transform="translate(${n(px)} ${n(py)})"/>`);
    }
    return { size: [size, size], body };
  },
  marble({ colors: [a, b], seed = 21 }) {
    const random = rng(seed);
    let body = "";
    for (let i = 0; i < 7; i++) {
      const color = i % 3 === 2 ? b : a;
      let x = -20, y = random() * 240, d = `M${n(x)} ${n(y)}`;
      while (x < 260) {
        const nx = x + 30 + random() * 40, ny = y + (random() - 0.5) * 70;
        d += `Q${n(x + 15 + random() * 20)} ${n(y + (random() - 0.5) * 60)} ${n(nx)} ${n(ny)}`;
        x = nx;
        y = ny;
      }
      body += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(0.6 + random() * 1.8)}" opacity="${n(0.35 + random() * 0.35)}"/>`;
      body += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(5 + random() * 6)}" opacity=".07"/>`;
    }
    return { size: [240, 240], body };
  },
  pixel({ colors, cell = 10, size = 80, seed = 31, opacity = 0.9 }) {
    const random = rng(seed);
    let body = "";
    for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
      if (random() < 0.45) continue;
      body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${pick(random, colors)}" opacity="${opacity}"/>`;
    }
    return { size: [size, size], body };
  },
  confetti({ colors, count = 38, size = 120, seed = 37 }) {
    const random = rng(seed);
    let body = "";
    for (let i = 0; i < count; i++) {
      const x = random() * size, y = random() * size, color = pick(random, colors), turn = random() * 180, strip = random() < 0.5;
      body += wrap(size, x, y, 6, (px, py) => strip ? `<rect x="${n(px - 1.6)}" y="${n(py - 4)}" width="3.2" height="8" rx="1" fill="${color}" transform="rotate(${n(turn)} ${n(px)} ${n(py)})"/>` : `<circle cx="${n(px)}" cy="${n(py)}" r="2.2" fill="${color}"/>`);
    }
    return { size: [size, size], body };
  },
  halftone({ colors: [c], step = 12, opacity = 0.7 }) {
    let body = "";
    for (let y = 6; y < 240; y += step) for (let x = 6 + y / step % 2 * step / 2; x < 240; x += step) {
      body += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.6 + 4.4 * (y / 240))}" fill="${c}" opacity="${opacity}"/>`;
    }
    return { size: [240, 240], body };
  },
  scatter({ colors, shapes, count = 12, size = 120, k = [6, 10], seed = 47 }) {
    const random = rng(seed);
    let body = "";
    for (let i = 0; i < count; i++) {
      const x = random() * size, y = random() * size, r = k[0] + random() * (k[1] - k[0]), turn = (random() - 0.5) * 70;
      const shape = pick(random, shapes), color = colors[i % colors.length], accent = colors[(i + 1) % colors.length];
      const art = SHAPES[shape](r, color, accent);
      body += wrap(size, x, y, r * 1.3, (px, py) => `<g transform="translate(${n(px)} ${n(py)}) rotate(${n(turn)})">${art}</g>`);
    }
    return { size: [size, size], body };
  },
  grooves({ colors: [line, shadow], radius = 138, angles = [0.5, -0.45, 0.2] }) {
    let body = "";
    for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
      for (const lat of [-0.42, 0, 0.42]) {
        const pts = [];
        for (let k = 0; k <= 72; k++) {
          const a = k / 72 * Math.PI * 2, r = Math.cos(lat), h = Math.sin(lat);
          const p = axis[0] ? [h, r * Math.cos(a), r * Math.sin(a)] : axis[1] ? [r * Math.cos(a), h, r * Math.sin(a)] : [r * Math.cos(a), r * Math.sin(a), h];
          pts.push(rotate(p, angles));
        }
        let d = "";
        pts.forEach(([x, y, z], i) => {
          d += `${i && z > 0 && pts[i - 1][2] > 0 ? "L" : "M"}${n(120 + x * radius)} ${n(120 + y * radius)}`;
        });
        body += `<path d="${d}" fill="none" stroke="${shadow}" stroke-width="3" opacity=".6" transform="translate(.8 1)"/><path d="${d}" fill="none" stroke="${line}" stroke-width="1.6"/>`;
      }
    }
    return { size: [240, 240], body };
  },
  // Balls: each is drawn once across the whole head instead of repeating.
  basketball({ colors: [seam, grain] }) {
    return {
      size: [240, 240],
      defs: (tex) => `<pattern id="${tex}" patternUnits="userSpaceOnUse" width="6" height="6"><circle cx="3" cy="3" r=".9" fill="${grain}" opacity=".32"/></pattern>`,
      body: (tex) => `<rect width="240" height="240" fill="url(#${tex})"/><path d="M120 0V240M0 120H240M52 18Q100 120 52 222M188 18Q140 120 188 222" fill="none" stroke="#ffd2a6" stroke-width="2.4" stroke-linecap="round" opacity=".55" transform="translate(1.2 1.6)"/><path d="M120 0V240M0 120H240M52 18Q100 120 52 222M188 18Q140 120 188 222" fill="none" stroke="${seam}" stroke-width="3.4" stroke-linecap="round"/>`
    };
  },
  tennis({ colors: [seam, fuzz] }) {
    return {
      size: [240, 240],
      defs: (tex) => `<pattern id="${tex}" patternUnits="userSpaceOnUse" width="7" height="7"><circle cx="1.5" cy="2" r=".7" fill="${fuzz}" opacity=".35"/><circle cx="5" cy="5.5" r=".6" fill="#ffffff" opacity=".3"/></pattern>`,
      body: (tex) => `<rect width="240" height="240" fill="url(#${tex})"/><path d="M14 62C92 34 92 206 14 178M226 62C148 34 148 206 226 178" fill="none" stroke="#f7ffd0" stroke-width="6.5" stroke-linecap="round" opacity=".45" transform="translate(1 1.6)"/><path d="M14 62C92 34 92 206 14 178M226 62C148 34 148 206 226 178" fill="none" stroke="#4a6000" stroke-width="6.5" stroke-linecap="round" opacity=".38" transform="translate(-1 -1.6)"/><path d="M14 62C92 34 92 206 14 178M226 62C148 34 148 206 226 178" fill="none" stroke="${seam}" stroke-width="5" stroke-linecap="round"/>`
    };
  },
  baseball({ colors: [seam, stitch] }) {
    const arc = (x0, cx) => {
      let stitches = "";
      for (let t = 0.06; t < 0.96; t += 0.055) {
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x0, y = (1 - t) ** 2 * 26 + 2 * (1 - t) * t * 120 + t * t * 214;
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x0 - cx), dy = 2 * (1 - t) * 94 + 2 * t * 94, len = Math.hypot(dx, dy);
        const nx = -dy / len * 5, ny = dx / len * 5, tx = dx / len * 2.2, ty = dy / len * 2.2;
        stitches += `M${n(x - nx - tx)} ${n(y - ny - ty)}L${n(x)} ${n(y)}L${n(x + nx - tx)} ${n(y + ny - ty)}`;
      }
      return `<path d="M${x0} 26Q${cx} 120 ${x0} 214" fill="none" stroke="${seam}" stroke-width="1.3"/><path d="${stitches}" fill="none" stroke="${stitch}" stroke-width="2" stroke-linecap="round"/>`;
    };
    return { size: [240, 240], body: arc(44, 104) + arc(196, 136) };
  },
  cricket({ colors: [seam, stitch] }) {
    const y = (x, lift) => 84 - Math.sin(x / 240 * Math.PI) * 26 + lift;
    const curve = (lift) => {
      let d = "";
      for (let x = -4; x <= 244; x += 8) d += `${x < 0 ? "M" : "L"}${x} ${n(y(x, lift))}`;
      return d;
    };
    let rows = "";
    for (const lift of [-11, -7, -3, 3, 7, 11]) {
      for (let x = 2; x < 240; x += 6) rows += `M${x} ${n(y(x, lift))}l2.6 -1.2`;
    }
    return { size: [240, 240], body: `<path d="${curve(0)}" fill="none" stroke="${seam}" stroke-width="15" stroke-linecap="round" opacity=".55"/><path d="${curve(0)}" fill="none" stroke="${seam}" stroke-width="2"/><path d="${rows}" fill="none" stroke="${stitch}" stroke-width="1.5" stroke-linecap="round"/>` };
  },
  golf({ colors: [shade, shine], r = 5.6 }) {
    const w = 15, h = w * Math.sqrt(3);
    const dimple = (x, y) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${shade}" opacity=".55"/><circle cx="${n(x + 0.9)}" cy="${n(y + 1)}" r="${n(r * 0.55)}" fill="${shine}" opacity=".8"/>`;
    return { size: [w, n(h)], body: dimple(0, 0) + dimple(w, 0) + dimple(w / 2, h / 2) + dimple(0, h) + dimple(w, h) };
  },
  football({ colors: [lace, grain, seam] }) {
    let stitches = "";
    for (let x = 90; x <= 150; x += 10) stitches += `M${x} 44V60`;
    return {
      size: [240, 240],
      defs: (tex) => `<pattern id="${tex}" patternUnits="userSpaceOnUse" width="5" height="5"><circle cx="2.5" cy="2.5" r=".8" fill="${grain}" opacity=".35"/></pattern>`,
      body: (tex) => `<rect width="240" height="240" fill="url(#${tex})"/><path d="M-10 40Q120 62 250 40M-10 210Q120 188 250 210" fill="none" stroke="${seam}" stroke-width="1.4" opacity=".7"/><g transform="translate(1 1.6)" opacity=".35"><path d="M84 52H156" stroke="#1a0800" stroke-width="2"/><path d="${stitches}" stroke="#1a0800" stroke-width="3.6" stroke-linecap="round"/></g><path d="M84 52H156" stroke="${lace}" stroke-width="2"/><path d="${stitches}" stroke="${lace}" stroke-width="3.4" stroke-linecap="round"/><path d="M34 20Q46 120 34 220M46 20Q58 120 46 220M206 20Q194 120 206 220M194 20Q182 120 194 220" fill="none" stroke="${lace}" stroke-width="5"/>`
    };
  }
};
var SHAPES = {
  leaf: (k, c, accent) => `<path d="M0 ${n(-k)}Q${n(0.65 * k)} 0 0 ${n(k)}Q${n(-0.65 * k)} 0 0 ${n(-k)}Z" fill="${c}"/><path d="M0 ${n(-0.8 * k)}V${n(0.9 * k)}" stroke="${accent}" stroke-width="${n(0.08 * k)}"/>`,
  blossom: (k, c, accent) => `${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="${n(-0.5 * k)}" rx="${n(0.3 * k)}" ry="${n(0.45 * k)}" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="${n(0.2 * k)}" fill="${accent}"/>`
};
var tiles = /* @__PURE__ */ new Map();
function patternMarkup(id, spec) {
  const make = PATTERNS[spec.kind];
  if (!make) return "";
  const key = JSON.stringify(spec);
  if (!tiles.has(key)) tiles.set(key, make(spec));
  const { size: [w, h], transform, body, defs } = tiles.get(key);
  const tex = `${id}-texture`;
  const inner = typeof body === "function" ? body(tex) : body;
  return `${defs ? defs(tex) : ""}<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}"${transform ? ` patternTransform="${transform}"` : ""}>${inner}</pattern>`;
}

// src/skins/native.js
var NS = "http://www.w3.org/2000/svg";
var baseApplyColor = boopface_extension_host_default.prototype._applyColor;
var SKINS = { "glow-blue": { "base": ["#90b9fe", "#619bff", "#4287ff", "#5295ff"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#90b9fe", "#619bff", "#5295ff"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#70acff", "antennaDark": "#9fc7fe" } }, "glow-red": { "base": ["#fe9590", "#ff6961", "#ff4c42", "#ff5752"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#fe9590", "#ff6961", "#ff5752"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#ff7070", "antennaDark": "#fe9f9f" } }, "custom-1793262923292": { "base": ["#b9ff94", "#92ec55", "#72d232", "#57c200"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#b9ff94", "#92ec55", "#57c200"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#b4ff42", "antennaDark": "#b5e44e", "antennaHighlight": 1, "antennaHighlightSize": 0.47 } }, "glow-purple": { "base": ["#ca90fe", "#b561ff", "#a742ff", "#ab52ff"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ca90fe", "#b561ff", "#ab52ff"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#b570ff", "antennaDark": "#cd9ffe" } }, "glow-pink": { "base": ["#fe90c8", "#ff61b0", "#ff42a0", "#ff52ac"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#fe90c8", "#ff61b0", "#ff52ac"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#ff70bf", "antennaDark": "#fe9fd3" } }, "glow-orange": { "base": ["#febb89", "#ffa159", "#ff8f39", "#ff9449"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#febb89", "#ffa159", "#ff9449"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#ffa268", "antennaDark": "#febf98" } }, "custom-1793262553386": { "base": ["#90d4fe", "#80d9ff", "#4dc9ff", "#38a9ff"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#90d4fe", "#80d9ff", "#38a9ff"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#94d6ff", "antennaDark": "#7adeff", "antennaHighlight": 1, "antennaHighlightSize": 0.47 } }, "custom-1793262790531": { "base": ["#b9cad4", "#9bb8c5", "#8198a2", "#8a959e"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#b9cad4", "#9bb8c5", "#8a959e"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#aec3d0", "antennaDark": "#a1b0b5", "antennaHighlight": 1, "antennaHighlightSize": 0.47 } }, "custom-1793263007260": { "base": ["#ff94fb", "#ff1f1f", "#fe5881", "#c20000"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff94fb", "#ff1f1f", "#c20000"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#fe9a9a", "antennaDark": "#ffadca", "antennaHighlight": 1, "antennaHighlightSize": 0.47 } }, "custom-1793263221394": { "base": ["#47c8ff", "#27ecbb", "#30cfb4", "#0f4bff"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#47c8ff", "#27ecbb", "#0f4bff"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#42d9ff", "antennaDark": "#c2f3ff", "antennaHighlight": 1, "antennaHighlightSize": 0.62 } }, "custom-1793263313834": { "base": ["#ffe014", "#ffd642", "#ffbd2e", "#ffd35c"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ffe014", "#ffd642", "#ffd35c"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaMid": "#ffe042", "antennaDark": "#fffac2", "antennaHighlight": 1, "antennaHighlightSize": 0.62 } }, "glow-green": { "base": ["#90d89e", "#61c876", "#42bd5b", "#52c267"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#90d89e", "#61c876", "#52c267"], "fixedTune": { "depth": 0.6, "faceGlow": 0.8, "faceX": 0.43, "faceY": 0.05, "faceSize": 0.69, "bandWidth": 46, "bandLight": 0.41, "bandOpacity": 0.77, "bandMiddle": 1, "lineOpacity": 0, "glintWidth": 3.2, "glintLower": 0.85, "eyeTint": 0.42, "shadowBlur": 4, "shadowOpacity": 0.89, "shadowDarkness": 0.3, "gradient": "radial", "centerX": 0.32, "centerY": 0.08, "radius": 0.81, "stopMid": 0.333, "stopEdge": 0.667, "bandBlur": 12, "glintInset": 0.955, "glintBlur": 2.7, "glintAngle": 94, "glintDash": 0, "upperEnd": 0, "topGloss": 1, "topReach": 0.25, "topBlur": 6.5, "eyeLitPart": 0.25, "antennaHighlight": 1, "antennaHighlightSize": 0.36, "antennaMid": "#70cd7e", "antennaDark": "#9fdda8" } }, "gem-blue": { "base": ["#2e7bff", "#337aff", "#0056f5", "#023bca"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#2e7bff", "#337aff", "#023bca"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#2e7bff", "#337aff", "#0056f5", "#023bca"] } }, "gem-red": { "base": ["#ff312e", "#ff3a33", "#f50700", "#ca1502"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff312e", "#ff3a33", "#ca1502"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#ff312e", "#ff3a33", "#f50700", "#ca1502"] } }, "gem-green": { "base": ["#14ce29", "#15d42e", "#0f9620", "#0d7621"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#14ce29", "#15d42e", "#0d7621"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#14ce29", "#15d42e", "#0f9620", "#0d7621"] } }, "gem-purple": { "base": ["#992eff", "#a033ff", "#8200f5", "#7902ca"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#992eff", "#a033ff", "#7902ca"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#992eff", "#a033ff", "#8200f5", "#7902ca"] } }, "gem-pink": { "base": ["#ff2e94", "#ff3392", "#f50073", "#ca0253"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff2e94", "#ff3392", "#ca0253"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#ff2e94", "#ff3392", "#f50073", "#ca0253"] } }, "gem-orange": { "base": ["#ff7f25", "#ff862a", "#eb6500", "#c16102"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff7f25", "#ff862a", "#c16102"], "fixedTune": { "faceGlow": 0.67, "bandWidth": 20, "lineOpacity": 0.41, "glintUpper": 1, "glintLower": 0.43, "eyeTint": 0.2, "shadowOpacity": 0.8, "shadowDarkness": 0.34, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "shadowAngle": 117, "antennaHighlight": 1, "antennaHighlightSize": 0.5, "antennaRimOpacity": 1, "eyeHighlight": 1, "eyeHighlightSize": 26.5, "eyeHighlightSoft": 0.98, "eyeHighlightX": -1, "eyeHighlightY": -9, "eyeHighlightFollow": 11.5, "eyeSpark": 0, "colors": ["#ff7f25", "#ff862a", "#eb6500", "#c16102"] } }, "gleam-blue": { "base": ["#5a9dff", "#2f7cf6", "#286fea", "#1c5ed8"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#5a9dff", "#2f7cf6", "#1c5ed8"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "gleam-red": { "base": ["#ff5c5a", "#f6362f", "#ea3328", "#d8291c"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff5c5a", "#f6362f", "#d8291c"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "gleam-green": { "base": ["#2cea41", "#1bbf31", "#20a434", "#1e8630"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#2cea41", "#1bbf31", "#1e8630"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "gleam-yellow": { "base": ["#ffe35a", "#f6d82f", "#ead128", "#d8c31c"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ffe35a", "#f6d82f", "#d8c31c"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "gleam-purple": { "base": ["#af5aff", "#992ff6", "#9428ea", "#871cd8"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#af5aff", "#992ff6", "#871cd8"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "gleam-pink": { "base": ["#ff5ab0", "#f62f92", "#ea2885", "#d81c73"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff5ab0", "#f62f92", "#d81c73"], "fixedTune": { "depth": 0.12, "faceGlow": 0, "bandWidth": 26, "bandLight": 0.4, "bandOpacity": 0.6, "bandMiddle": 0.24, "lineOpacity": 1, "glintWidth": 3.6, "glintLower": 0.85, "eyeTint": 0.6, "shadowDistance": 8, "shadowBlur": 6, "gradient": "radial", "centerX": 0.5, "centerY": -0.28, "radius": 0.92, "stopMid": 0.84, "stopEdge": 0.85, "bandBlur": 1.1, "lineInset": 0.87, "lineWidth": 1.9, "lineAngle": 218, "glintInset": 0.95, "glintBlur": 0.5, "glintAngle": 44, "glintDash": 0, "upperEnd": 0.2, "lowerStart": 0.73, "topGloss": 0.75, "topReach": 0.58, "topBlur": 12, "eyeLitPart": 0.38 } }, "clear-blue": { "base": ["#75acff", "#428eff", "#337aff", "#001442"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#75acff", "#428eff", "#001442"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "eyeLitPart": 0.38 } }, "clear-red": { "base": ["#ff7a75", "#ff4842", "#ff4533", "#420900"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff7a75", "#ff4842", "#420900"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "eyeLitPart": 0.38 } }, "clear-green": { "base": ["#48ed5f", "#16e332", "#15d439", "#010d04"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#48ed5f", "#16e332", "#010d04"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "shadowOpacity": 0.8, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "glintMiddle": 0, "rimOpacity": 0, "topGloss": 0, "sideThickness": 0, "eyeLitPart": 0.38, "shadowSpread": 0, "colors": ["#48ed5f", "#16e332", "#15d439", "#010d04"] } }, "clear-purple": { "base": ["#bf75ff", "#a742ff", "#ab33ff", "#2a0042"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#bf75ff", "#a742ff", "#2a0042"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "eyeLitPart": 0.38 } }, "clear-pink": { "base": ["#ff75b5", "#ff429a", "#ff3387", "#420018"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ff75b5", "#ff429a", "#420018"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "eyeLitPart": 0.38 } }, "clear-orange": { "base": ["#ffad6d", "#ff8f39", "#ff922a", "#3c2000"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ffad6d", "#ff8f39", "#3c2000"], "fixedTune": { "depth": 0.4, "faceGlow": 0.8, "faceX": 0.24, "faceY": 0.01, "faceSize": 0.94, "bandWidth": 18, "bandOpacity": 0.64, "bandMiddle": 0, "lineOpacity": 0.81, "glintWidth": 3.2, "glintUpper": 0.95, "glintLower": 0.85, "eyeTint": 0.38, "shadowDistance": 5, "shadowBlur": 1.9, "gradient": "radial", "centerX": 0.32, "centerY": 0.17, "radius": 0.95, "stopMid": 0.333, "stopEdge": 0.67, "depthStart": 0.66, "bandBlur": 2.6, "lineInset": 0.865, "lineWidth": 8, "lineBlur": 4.4, "lineAngle": 243, "glintInset": 0.955, "glintBlur": 2.6, "glintAngle": 89, "glintDash": 0, "eyeLitPart": 0.38 } }, "slab-blue": { "base": ["#3cabec", "#2a67d0", "#1e3cb4", "#12228a"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#3cabec", "#2a67d0", "#12228a"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#5ccbff", "sideLineColor": "#cceeff" } }, "slab-red": { "base": ["#ec3c64", "#d0302a", "#b43c1e", "#8a3212"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ec3c64", "#d0302a", "#8a3212"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#ff5c8a", "sideLineColor": "#ffccda" } }, "slab-green": { "base": ["#a6ec3c", "#62d02a", "#38b41e", "#1e8a12"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#a6ec3c", "#62d02a", "#1e8a12"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#c6ff5c", "sideLineColor": "#edffcc" } }, "slab-purple": { "base": ["#6b3cec", "#832ad0", "#871eb4", "#6e128a"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#6b3cec", "#832ad0", "#6e128a"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#805cff", "sideLineColor": "#d7ccff" } }, "slab-pink": { "base": ["#ec3cc3", "#d02a7d", "#b41e50", "#8a1232"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#ec3cc3", "#d02a7d", "#8a1232"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#ff5ce1", "sideLineColor": "#ffccf5" } }, "slab-orange": { "base": ["#f1856f", "#de9259", "#dc962e", "#b68218"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#f1856f", "#de9259", "#b68218"], "fixedTune": { "depth": 0.79, "faceGlow": 0.18, "faceX": 0.24, "faceY": 0, "faceSize": 0.83, "bandWidth": 66, "bandOpacity": 0.42, "bandMiddle": 0.46, "lineOpacity": 1, "glintWidth": 10.5, "glintLower": 0.46, "eyeTint": 0.32, "shadowDistance": 5.5, "shadowBlur": 0, "shadowOpacity": 0.78, "angle": 45, "stopMid": 0.51, "stopEdge": 1, "depthStart": 0.29, "bandBlur": 9.8, "lineInset": 0.98, "lineWidth": 5.5, "lineAngle": 22, "lineOffsetX": -2.1, "lineOffsetY": 0.4, "line1Pos": 0.28, "line1Opacity": 0.82, "line2Pos": 0.44, "line2Opacity": 0.69, "line3Pos": 0.7, "line3Opacity": 0.6, "line4Pos": 0.44, "line4Opacity": 0.47, "line5Pos": 0.32, "line5Opacity": 0.71, "glintInset": 0.8, "glintAngle": 87, "glintDash": 0, "upperEnd": 0.24, "topGloss": 0.78, "topReach": 0.5, "topBlur": 5.2, "sideThickness": 16.5, "sideOpacity": 0.69, "sideLine": 1, "sideLineWidth": 3.2, "sideLineScaleX": 0.94, "sideLineScaleY": 1.045, "sideLineX": 0.5, "sideLineY": -4.5, "sideLineFrom": 0.72, "sideLineFade": 0.13, "eyeLitPart": 0.3, "sideColor": "#ff9c8e", "sideLineColor": "#fff2f1" } }, "prism-indigo": { "base": ["#3f81f0", "#4034c9", "#bb30e8", "#ff1f8b"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#3f81f0", "#4034c9", "#ff1f8b"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#3f81f0", "#4034c9", "#bb30e8", "#ff1f8b"], "shadowColor": "#341a9e", "antennaMid": "#748cd8", "antennaDark": "#fba7f2", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "prism-red": { "base": ["#f03f8a", "#c93934", "#e8b230", "#97ff1f"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#f03f8a", "#c93934", "#97ff1f"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#f03f8a", "#c93934", "#e8b230", "#97ff1f"], "shadowColor": "#9e2d1a", "antennaMid": "#d87491", "antennaDark": "#f6fba7", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "prism-lime": { "base": ["#cfe537", "#6ab237", "#29dc57", "#18eff3"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#cfe537", "#6ab237", "#18eff3"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#cfe537", "#6ab237", "#29dc57", "#18eff3"], "shadowColor": "#3e891d", "antennaMid": "#b5cf6c", "antennaDark": "#9ff6d4", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "prism-rose": { "base": ["#f03fbc", "#c93459", "#e87e30", "#d6ff1f"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#f03fbc", "#c93459", "#d6ff1f"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#f03fbc", "#c93459", "#e87e30", "#d6ff1f"], "shadowColor": "#9e1a2c", "antennaMid": "#d874ad", "antennaDark": "#fbe8a7", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "prism-sky": { "base": ["#3ff0da", "#3497c9", "#3130e8", "#cb1fff"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#3ff0da", "#3497c9", "#cb1fff"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#3ff0da", "#3497c9", "#3130e8", "#cb1fff"], "shadowColor": "#1a639e", "antennaMid": "#74d7d8", "antennaDark": "#c5a7fb", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "prism-purple": { "base": ["#9a3ff0", "#c534c9", "#e83071", "#ff7a1f"], "sheen": "slab", "acrylic": true, "faithful": true, "plain": true, "eye": "#ffffff", "rim": "#ffffff", "shine": 0, "shade": 0, "antenna": ["#9a3ff0", "#c534c9", "#ff7a1f"], "fixedTune": { "faceGlow": 0, "bandWidth": 0, "lineOpacity": 1, "glintUpper": 1, "glintLower": 0.61, "eyeTint": 0.44, "shadowDistance": 8, "shadowBlur": 0, "shadowOpacity": 1, "shadowDarkness": 0, "angle": 0, "depthStart": 0.54, "lineInset": 0.93, "lineWidth": 1.9, "lineAngle": 293, "lineOffsetY": -10, "line1Pos": 0.44, "line1Opacity": 1, "line2Pos": 0.28, "line3Pos": 1, "line4Opacity": 0.49, "line5Pos": 0.57, "glintInset": 0.8, "glintAngle": 90, "glintOffsetY": -4.4, "glintDash": 0, "upperEnd": 0.22, "lowerStart": 1, "glintMiddle": 0.29, "middleEnd": 0.43, "rimOpacity": 0, "topGloss": 0.81, "topReach": 0.54, "topBlur": 10.1, "sideThickness": 15, "sideTone": -0.24, "sideOpacity": 1, "sideLine": 1, "sideLineTone": 0.88, "sideLineWidth": 2.7, "sideLineScaleX": 0.925, "sideLineScaleY": 0.935, "sideLineFrom": 0.77, "sideLineFade": 0.28, "eyeLitPart": 0.25, "shadowSpread": 0.1, "antennaHighlight": 1, "antennaHighlightSize": 0.65, "antennaHighlightX": 0.25, "antennaHighlightY": 0.26, "eyeHighlight": 0.76, "eyeHighlightSize": 27, "eyeHighlightSoft": 0.98, "eyeHighlightX": -5, "eyeHighlightY": 5.5, "eyeHighlightFollow": 12.5, "eyeSpark": 0, "colors": ["#9a3ff0", "#c534c9", "#e83071", "#ff7a1f"], "shadowColor": "#9e1a93", "antennaMid": "#b574d8", "antennaDark": "#fba7a7", "line2Color": "#ffffff", "line3Color": "#ffffff" } }, "ocean": { "base": ["#7ff0e4", "#3cc3e0", "#2b7fd4", "#3b3fb0"], "eye": "#132a4a", "rim": "#e8fffd", "shine": 0.8, "shade": 0.3, "antenna": ["#e8fffd", "#3cc3e0", "#3b3fb0"], "linear": true }, "forest": { "base": ["#d9f99d", "#7bd389", "#2f9e7a", "#1e5f6b"], "eye": "#12302a", "rim": "#f4ffe8", "shine": 0.75, "shade": 0.3, "antenna": ["#f4ffe8", "#7bd389", "#1e5f6b"], "linear": true }, "gradient-yellow": { "base": ["#f0bf7f", "#e0c73c", "#b6d42b", "#65b03b"], "eye": "#3c4a13", "rim": "#fff5e8", "shine": 0.8, "shade": 0.3, "antenna": ["#fff5e8", "#e0c73c", "#65b03b"], "linear": true }, "gradient-purple": { "base": ["#a29aeb", "#c592f1", "#eb95cf", "#e7c49b"], "eye": "#522d51", "rim": "#fff6f4", "shine": 0.82, "shade": 0.3, "antenna": ["#efedff", "#e99bec", "#a5567e"], "linear": true }, "candy": { "base": ["#fbd651", "#fe4d9d", "#a724ff", "#3da1ff"], "eye": "#310042", "rim": "#fff4fb", "shine": 0.85, "shade": 0.26, "antenna": ["#fff4fb", "#ff9cc8", "#7f6bd6"], "linear": true }, "aurora": { "base": ["#9aebea", "#92c9f1", "#a795eb", "#e79bc7"], "eye": "#2d3052", "rim": "#fff4fe", "shine": 0.82, "shade": 0.3, "antenna": ["#edffff", "#9ba7ec", "#7456a5"], "linear": true }, "pearl": { "base": ["#ffffff", "#eaf2ff", "#f4e9ff", "#e2f6ee"], "eye": "#3b3a4a", "rim": "#ffffff", "shine": 0.92, "shade": 0.16, "antenna": ["#ffffff", "#ece6fb", "#b9b4cf"], "linear": true }, "sakura": { "base": ["#ffffff", "#fdeaf0", "#f3c7d4", "#d697ab"], "eye": "#4b2f3b", "rim": "#ffffff", "shine": 0.9, "shade": 0.2, "antenna": ["#ffffff", "#f7d3de", "#cf8ea3"] }, "lavender": { "base": ["#ffffff", "#ece6ff", "#cbbcf2", "#9c88d6"], "eye": "#33294d", "rim": "#ffffff", "shine": 0.9, "shade": 0.2, "antenna": ["#ffffff", "#ddd3fb", "#9c88d6"] }, "lemon": { "base": ["#fffef0", "#fff2a8", "#f5d757", "#c9a21d"], "eye": "#3d3510", "rim": "#fffbe0", "shine": 0.9, "shade": 0.22, "antenna": ["#ffffff", "#fbe58a", "#c9a21d"] }, "sky": { "base": ["#ffffff", "#dff1ff", "#a9d6f7", "#5ea4d8"], "eye": "#1d3a52", "rim": "#ffffff", "shine": 0.9, "shade": 0.22, "antenna": ["#ffffff", "#c7e6fb", "#5ea4d8"] }, "mint": { "base": ["#f5fffb", "#cdf3e5", "#93dcc3", "#52ad90"], "eye": "#1f3f36", "rim": "#f2fffa", "shine": 0.85, "shade": 0.24, "antenna": ["#ffffff", "#b5ead6", "#4fa88b"] }, "obsidian": { "base": ["#7b8796", "#313a47", "#101722", "#05080e"], "eye": "#f0f7ff", "rim": "#c1d5f4", "shine": 0.57, "shade": 0.68, "antenna": ["#c3cfdf", "#384452", "#080e19"] }, "midnight": { "base": ["#7f98d4", "#2c4381", "#111e4a", "#060b22"], "eye": "#eaf2ff", "rim": "#a9c2ff", "shine": 0.55, "shade": 0.62, "antenna": ["#c9d7ff", "#33498a", "#070d26"] }, "jade": { "base": ["#7fb5a3", "#2f6d5b", "#123e33", "#06201a"], "eye": "#ecfff7", "rim": "#aee8d3", "shine": 0.5, "shade": 0.6, "antenna": ["#c8f0e2", "#2f6d5b", "#05201a"] }, "amber": { "base": ["#ffe2a6", "#f2a73c", "#c46812", "#6b3005"], "eye": "#fff7e8", "rim": "#ffdba0", "shine": 0.6, "shade": 0.5, "antenna": ["#fff0cc", "#e08c22", "#6b3005"] }, "ruby": { "base": ["#ff8a9a", "#d0243f", "#7a0d22", "#3a0410"], "eye": "#fff0f2", "rim": "#ffb3bf", "shine": 0.7, "shade": 0.6, "antenna": ["#ffd0d8", "#d0243f", "#3a0410"] }, "sapphire": { "base": ["#8fc0ff", "#2a6fd6", "#103f8c", "#071d44"], "eye": "#eef6ff", "rim": "#bcd8ff", "shine": 0.7, "shade": 0.6, "antenna": ["#d4e7ff", "#2a6fd6", "#071d44"] }, "emerald": { "base": ["#8ff0c0", "#1fae74", "#0b6a45", "#033321"], "eye": "#effff7", "rim": "#b8f7d9", "shine": 0.7, "shade": 0.55, "antenna": ["#d2fbe6", "#1fae74", "#033321"] }, "soccer-grooves": { "base": ["#4a4d55", "#24262b", "#131417", "#060607"], "ball": true, "eye": "#ffffff", "rim": "#e8eef8", "shine": 0.7, "shade": 0.5, "antenna": ["#4a4d55", "#24262b", "#060607"], "pattern": { "kind": "grooves", "colors": ["#c6ff2e", "#000000"] } }, "basketball": { "base": ["#ffb066", "#f07a1e", "#c95a0e", "#7a3305"], "ball": true, "eye": "#fff3e6", "ring": "#2a1408", "rim": "#ffffff", "shine": 0.55, "shade": 0.45, "antenna": ["#ffb066", "#f07a1e", "#7a3305"], "pattern": { "kind": "basketball", "colors": ["#2a1408", "#7a3305"] } }, "football": { "base": ["#c07a4a", "#8f4a22", "#6a3112", "#3a1606"], "ball": true, "eye": "#fff3e6", "ring": "#2a1004", "rim": "#e8eef8", "shine": 0.5, "shade": 0.5, "antenna": ["#c07a4a", "#8f4a22", "#3a1606"], "pattern": { "kind": "football", "colors": ["#ffffff", "#3a1606", "#2a1004"] } }, "tennis": { "base": ["#f4ff8a", "#d7f43a", "#aacb10", "#66800a"], "ball": true, "eye": "#2f3a08", "rim": "#ffffff", "shine": 0.6, "shade": 0.3, "antenna": ["#f4ff8a", "#d7f43a", "#66800a"], "pattern": { "kind": "tennis", "colors": ["#ffffff", "#6a8a00"] } }, "baseball": { "base": ["#fffdf7", "#f6f1e6", "#e2d9c7", "#b5a98f"], "ball": true, "eye": "#2a2a2e", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#fffdf7", "#f6f1e6", "#b5a98f"], "pattern": { "kind": "baseball", "colors": ["#c9a9a0", "#d6333a"] } }, "softball": { "base": ["#fbff9a", "#eef55a", "#cfd61f", "#8a8f0a"], "ball": true, "eye": "#3a3a10", "rim": "#ffffff", "shine": 0.75, "shade": 0.3, "antenna": ["#fbff9a", "#eef55a", "#8a8f0a"], "pattern": { "kind": "baseball", "colors": ["#b8a640", "#d6333a"] } }, "cricket": { "base": ["#e05a4f", "#b52a22", "#851812", "#470806"], "ball": true, "eye": "#fff3ee", "rim": "#e8eef8", "shine": 0.6, "shade": 0.5, "antenna": ["#e05a4f", "#b52a22", "#470806"], "pattern": { "kind": "cricket", "colors": ["#5a0c08", "#f6ead6"] } }, "golf": { "base": ["#ffffff", "#f6f6f4", "#e2e2de", "#acaca6"], "ball": true, "eye": "#2a2f36", "rim": "#ffffff", "shine": 0.95, "shade": 0.25, "antenna": ["#ffffff", "#f6f6f4", "#acaca6"], "pattern": { "kind": "golf", "colors": ["#c3c9d2", "#ffffff"] } }, "tartan": { "base": ["#d04848", "#a82d30", "#7d1c20", "#4a0e12"], "eye": "#fff6e8", "ring": "#2a0b0e", "rim": "#e8eef8", "shine": 0.5, "shade": 0.55, "antenna": ["#d04848", "#a82d30", "#4a0e12"], "pattern": { "kind": "tartan", "colors": ["#1b2a4a", "#f2d36b", "#0f3d2a"] } }, "marble": { "base": ["#ffffff", "#f6f6f4", "#e6e6e2", "#bcbcb6"], "eye": "#2a2a2e", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#ffffff", "#f6f6f4", "#bcbcb6"], "pattern": { "kind": "marble", "colors": ["#8d8d93", "#c7a76b"] } }, "black-marble": { "base": ["#4a4a4f", "#25252a", "#141417", "#050506"], "eye": "#f7f2e6", "rim": "#e8eef8", "shine": 0.5, "shade": 0.55, "antenna": ["#4a4a4f", "#25252a", "#050506"], "pattern": { "kind": "marble", "colors": ["#d9b46a", "#f2f2f2"], "seed": 33 } }, "leaves": { "base": ["#f0fbe6", "#cfeeb2", "#97d37b", "#4f9a45"], "eye": "#173a17", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#f0fbe6", "#cfeeb2", "#4f9a45"], "pattern": { "kind": "scatter", "shapes": ["leaf"], "colors": ["#3e8a3a", "#7cc46a"], "count": 18, "k": [6, 10] } }, "blossoms": { "base": ["#fffafd", "#ffeaf2", "#ffd0e0", "#f0a3c0"], "eye": "#4b2032", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#fffafd", "#ffeaf2", "#f0a3c0"], "pattern": { "kind": "scatter", "shapes": ["blossom"], "colors": ["#ff9fbf", "#ffe1ec"], "count": 12, "k": [6, 9] } }, "neon": { "base": ["#5b3df5", "#2a1673", "#120a3a", "#06041a"], "eye": "#7ff9ff", "rim": "#7ff9ff", "shine": 0.45, "shade": 0.6, "antenna": ["#c9fbff", "#5b3df5", "#06041a"] }, "polka": { "base": ["#ff9db2", "#ff5d84", "#e03a64", "#9b1c3e"], "eye": "#ffffff", "ring": "#7a1430", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#ff9db2", "#ff5d84", "#9b1c3e"], "pattern": { "kind": "dots", "colors": ["#ffffff"], "r": 6, "size": 30, "opacity": 0.9 } }, "confetti": { "base": ["#ffffff", "#fbfaf7", "#efece6", "#c9c4bb"], "eye": "#2a2a35", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#ffffff", "#fbfaf7", "#c9c4bb"], "pattern": { "kind": "confetti", "colors": ["#ff5d8a", "#3da9fc", "#ffd23f", "#2cb67d", "#7f5af0"] } }, "halftone": { "base": ["#ffe6ee", "#ffb3c7", "#ff7aa0", "#d6406c"], "eye": "#4a1428", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#ffe6ee", "#ffb3c7", "#d6406c"], "pattern": { "kind": "halftone", "colors": ["#ffffff"] } }, "terrazzo": { "base": ["#ffffff", "#fbfaf7", "#efece6", "#c9c4bb"], "eye": "#2d2a26", "rim": "#ffffff", "shine": 0.8, "shade": 0.28, "antenna": ["#ffffff", "#fbfaf7", "#c9c4bb"], "pattern": { "kind": "terrazzo", "colors": ["#e46a4f", "#2e7d6b", "#f2b33d", "#3d5aa8", "#9aa0a6"] } }, "pixel": { "base": ["#3a3a4a", "#24242f", "#16161d", "#0a0a10"], "eye": "#ffffff", "ring": "#16161a", "rim": "#e8eef8", "shine": 0.5, "shade": 0.55, "antenna": ["#3a3a4a", "#24242f", "#0a0a10"], "pattern": { "kind": "pixel", "colors": ["#7f5af0", "#2cb67d", "#ff8906", "#f25f4c", "#3da9fc"] } } };
var SHEENS = Object.freeze({
  gloss: { top: 0.78, reach: 0.36, bottom: 0.3 },
  slab: { top: 0.26, reach: 0.3, bottom: 0, slab: true }
});
var ACRYLIC_DEFAULTS = Object.freeze({
  colors: null,
  // [top, middle, edge, shadow] to override the skin's own colours
  vertical: false,
  // colour runs top to bottom instead of corner to corner
  depth: 0.8,
  // darkening toward the edge
  faceGlow: 0.67,
  // soft light on the face
  faceX: 0.25,
  faceY: 0.03,
  faceSize: 0.66,
  bandWidth: 20,
  // width of the bevel band along the edge
  bandLight: 0,
  // how much lighter the bevel is than the colour
  bandOpacity: 1,
  // bevel strength at the top and bottom
  bandMiddle: 0.98,
  // bevel strength along the sides
  edgeBlur: 0.6,
  // softness of the bevel and glints
  lineOpacity: 0.41,
  // inner bevel line
  glintWidth: 12,
  // white glint lines
  glintUpper: 1,
  // glint on the upper right
  glintLower: 0.21,
  // glint along the bottom
  eyeTint: 0.37,
  // colour picked up by the eyes' shaded side
  eyeSoftness: 0,
  // blur of the eyes seen through the acrylic
  shadowDistance: 6,
  shadowBlur: 0.6,
  shadowOpacity: 0.8,
  shadowDarkness: 0.25,
  // 0 = middle colour, 1 = the shadow colour
  // Finer controls, applied by applyAcrylicTuning() after the skin is painted.
  gradient: "linear",
  // 'auto' keeps the skin's own; 'radial' or 'linear'
  angle: 80,
  // linear direction in degrees, 90 = top to bottom
  centerX: 0.75,
  centerY: 0.46,
  radius: 1.11,
  stopMid: 0.71,
  stopEdge: 0.96,
  depthStart: 0.59,
  // where the edge darkening begins, 0..1 from the middle
  bandColor: "",
  // bevel colour; empty = a lighter version of the top colour
  bandBlur: 6.2,
  lineInset: 0.855,
  lineWidth: 4.4,
  lineBlur: 0,
  lineAngle: 250,
  lineOffsetX: 0,
  lineOffsetY: 0,
  // Five colour stops along the inner line; an empty colour is a light tint of
  // the skin, never a dark one.
  line1Pos: 0.64,
  line1Color: "#ffffff",
  line1Opacity: 0.29,
  line2Pos: 0.36,
  line2Color: "",
  line2Opacity: 0,
  line3Pos: 0.43,
  line3Color: "",
  line3Opacity: 0.67,
  line4Pos: 0.51,
  line4Color: "",
  line4Opacity: 0.95,
  line5Pos: 0.68,
  line5Color: "",
  line5Opacity: 0,
  lineFollow: false,
  // turn the line's bright end toward the light
  glintInset: 0.82,
  glintBlur: 0,
  glintColor: "#ffffff",
  glintAngle: 40,
  glintFollow: 0,
  glintOffsetX: 0,
  glintOffsetY: 0,
  glintDash: 30.5,
  glintGap: 14.5,
  upperStart: 0,
  upperEnd: 0.19,
  lowerStart: 0.81,
  lowerEnd: 1,
  glintMiddle: 0,
  middleStart: 1,
  middleEnd: 0.02,
  rimOpacity: 0,
  rimWidth: 0,
  rimColor: "#ffffff",
  topGloss: 0,
  topReach: 0.32,
  topBlur: 3.4,
  // sideTone: positive lightens the side wall, negative darkens it.
  sideThickness: 0,
  sideTone: 0.45,
  sideOpacity: 0.75,
  sideColor: "",
  // sideLineTone: 1 = white, 0 = the skin colour, -1 = the darkest tone.
  sideLine: 0.85,
  sideLineTone: 1,
  sideLineColor: "",
  sideLineWidth: 2.4,
  // The edge line is a copy of the head outline: scale and move it freely,
  // choose where along the edge it shows, and fade its ends.
  sideLineScaleX: 1,
  sideLineScaleY: 1,
  sideLineX: 0,
  sideLineY: 0,
  sideLineFrom: 0.7,
  sideLineTo: 1,
  sideLineFade: 0.12,
  sideLineSideFade: 0,
  sideLineBlur: 0,
  sideLineDash: 0,
  sideLineGap: 0,
  sideLineCap: "round",
  eyeColor: "#ffffff",
  eyeOpacity: 1,
  eyeLitPart: 0.34,
  eyeRimWidth: 0,
  eyeRimOpacity: 1,
  shadowColor: "",
  shadowSpread: 0.3,
  shadowFollow: true,
  shadowAngle: 135,
  // Antenna sphere.
  antennaLight: "",
  antennaMid: "",
  antennaDark: "",
  // empty = from the skin colours
  antennaHighlight: 0.9,
  antennaHighlightSize: 0.22,
  // white spot on the sphere
  antennaHighlightX: 0.3,
  antennaHighlightY: 0.25,
  antennaFollow: true,
  antennaOpacity: 1,
  antennaSize: 1,
  antennaRimColor: "#ffffff",
  antennaRimWidth: 0,
  antennaRimOpacity: 0.6,
  // Highlight on the eyes, in each eye's own units (the eye is about 54 wide).
  // Eyes stay plain unless a look adds its own highlight.
  eyeHighlight: 0,
  eyeHighlightSize: 7,
  eyeHighlightSoft: 0.75,
  eyeHighlightX: -9,
  eyeHighlightY: -10,
  eyeHighlightFollow: 6,
  eyeSpark: 0,
  eyeSparkSize: 3.5,
  eyeSparkX: 8,
  eyeSparkY: 9
});
function tunedAcrylic(look, own) {
  const tune = { ...ACRYLIC_DEFAULTS, ...own };
  const base = Array.isArray(tune.colors) && tune.colors.length === 4 ? tune.colors : look.base;
  return { ...look, base, antenna: [base[0], base[1], base[3]], linear: tune.vertical ? "vertical" : look.linear, shade: tune.depth, tune };
}
function applyAcrylicTuning(skin, look) {
  const t = look.tune, base = look.base, p = skin.sheenParts, defs = skin.defs;
  const white = "#ffffff";
  const replace = (id, tag, attrs, stops) => {
    defs.querySelector(`#${id}`)?.remove();
    return gradient(defs, tag, id, attrs, stops.sort((a, b) => a[0] - b[0]).map(([o, c, a]) => [Math.min(1, Math.max(0, o)), c, a]));
  };
  const softly = (node, id, std) => {
    defs.querySelector(`#${id}`)?.remove();
    if (!(std > 0)) {
      node.removeAttribute("filter");
      return;
    }
    defs.insertAdjacentHTML("beforeend", `<filter id="${id}" filterUnits="userSpaceOnUse" x="-30" y="-30" width="300" height="300"><feGaussianBlur stdDeviation="${std}"/></filter>`);
    node.setAttribute("filter", `url(#${id})`);
  };
  const show = (node, on) => {
    node.style.display = on ? "" : "none";
  };
  const inset = (k) => `translate(${120 * (1 - k)} ${120 * (1 - k)}) scale(${k}) ${skin.headTransform}`;
  if (t.gradient !== "auto") {
    const stops = [[0, base[0]], [t.stopMid, base[1]], [t.stopEdge, base[2]], [1, base[2]]];
    if (t.gradient === "linear") {
      const a = t.angle * Math.PI / 180, dx = Math.cos(a) / 2, dy = Math.sin(a) / 2;
      skin.parts.base = replace("skin-base", "linearGradient", { x1: 0.5 - dx, y1: 0.5 - dy, x2: 0.5 + dx, y2: 0.5 + dy }, stops);
    } else {
      skin.parts.base = replace("skin-base", "radialGradient", { cx: t.centerX, cy: t.centerY, r: t.radius }, stops);
    }
    skin.tunedBase = true;
  }
  skin.parts.volume = replace(
    "skin-volume",
    "radialGradient",
    { cx: ".43", cy: ".30", r: ".76" },
    [[0, base[3], 0], [t.depthStart, base[3], 0], [1, base[3], t.depth]]
  );
  show(skin.layers.children[1], t.depth > 0);
  show(p.face, t.faceGlow > 0);
  const [band, line, glint] = p.bevel.children;
  const bandColor = t.bandColor || mixHex(base[0], white, t.bandLight);
  const bandTop = t.bandColor || mixHex(base[0], white, Math.min(1, t.bandLight * 2));
  replace(
    "skin-sheen-band",
    "linearGradient",
    { x1: "0", y1: "0", x2: "0", y2: "1" },
    [[0, bandTop, t.bandOpacity * 1.2], [0.06, bandColor, t.bandOpacity], [0.5, bandColor, t.bandMiddle], [0.94, bandColor, t.bandOpacity], [1, bandTop, t.bandOpacity * 1.3]]
  );
  p.bevel.removeAttribute("filter");
  band.setAttribute("stroke-width", String(t.bandWidth));
  softly(band, "skin-band-blur", t.bandBlur);
  show(band, t.bandWidth > 0 && (t.bandOpacity > 0 || t.bandMiddle > 0));
  const axis = (degrees) => {
    const a = degrees * Math.PI / 180, k = Math.SQRT1_2;
    return { x1: 0.5 - Math.cos(a) * k, y1: 0.5 - Math.sin(a) * k, x2: 0.5 + Math.cos(a) * k, y2: 0.5 + Math.sin(a) * k };
  };
  const tint = mixHex(base[0], white, 0.5);
  skin.lineGradient = replace(
    "skin-sheen-line",
    "linearGradient",
    axis(t.lineAngle),
    [1, 2, 3, 4, 5].map((i) => [t[`line${i}Pos`], t[`line${i}Color`] || tint, t[`line${i}Opacity`]])
  );
  skin.lineFollow = t.lineFollow;
  line.style.display = t.lineOpacity > 0 ? "" : "none";
  line.setAttribute("transform", `translate(${t.lineOffsetX} ${t.lineOffsetY}) ${inset(t.lineInset)}`);
  line.setAttribute("stroke-width", String(t.lineWidth));
  line.setAttribute("opacity", String(t.lineOpacity));
  softly(line, "skin-line-blur", t.lineBlur);
  if (t.lineWidth <= 0 || [1, 2, 3, 4, 5].every((i) => !(t[`line${i}Opacity`] > 0))) show(line, false);
  const g = t.glintColor;
  const stretch = (start, end, bright) => bright > 0 && end > start ? [[start, g, 0], [Math.min(end, start + 0.06), g, bright], [Math.max(start + 0.06, end - 0.06), g, bright * 0.9], [end, g, 0]] : [];
  replace("skin-sheen-glint", "linearGradient", axis(t.glintAngle), [
    [0, g, 0],
    ...stretch(t.upperStart, t.upperEnd, t.glintUpper),
    ...stretch(t.middleStart, t.middleEnd, t.glintMiddle),
    ...stretch(t.lowerStart, t.lowerEnd, t.glintLower),
    [1, g, 0]
  ]);
  skin.glintTransform = `translate(${t.glintOffsetX} ${t.glintOffsetY}) ${inset(t.glintInset)}`;
  skin.glintFollow = t.glintFollow;
  glint.setAttribute("transform", skin.glintTransform);
  glint.setAttribute("stroke-width", String(t.glintWidth));
  softly(glint, "skin-glint-blur", t.glintBlur);
  show(glint, t.glintWidth > 0 && (t.glintUpper > 0 || t.glintMiddle > 0 || t.glintLower > 0));
  if (t.glintDash > 0) glint.setAttribute("stroke-dasharray", `${t.glintDash} ${t.glintGap}`);
  else glint.removeAttribute("stroke-dasharray");
  const rim = skin.layers.children[3];
  rim.style.display = t.rimOpacity > 0 ? "" : "none";
  rim.setAttribute("stroke", t.rimColor);
  rim.setAttribute("stroke-width", String(t.rimWidth));
  rim.setAttribute("opacity", String(t.rimOpacity));
  p.top.style.display = t.topGloss > 0 ? "" : "none";
  replace(
    "skin-sheen-top",
    "linearGradient",
    { x1: "0", y1: "0", x2: "0", y2: "1" },
    [[0, white, t.topGloss], [t.topReach * 0.5, white, t.topGloss * 0.45], [t.topReach, white, 0], [1, white, 0]]
  );
  softly(p.top, "skin-top-blur", t.topBlur);
  p.side.style.display = t.sideThickness > 0 ? "" : "none";
  const lifted = `translate(0 ${-t.sideThickness}) ${skin.headTransform}`;
  skin.sideMaskShape.setAttribute("transform", lifted);
  const sx = t.sideLineScaleX, sy = t.sideLineScaleY;
  skin.sideLine.setAttribute("transform", `translate(${t.sideLineX} ${t.sideLineY - t.sideThickness}) translate(${120 * (1 - sx)} ${120 * (1 - sy)}) scale(${sx} ${sy}) ${skin.headTransform}`);
  skin.sideLine.setAttribute("stroke-width", String(t.sideLineWidth / Math.sqrt(sx * sy)));
  skin.sideLine.setAttribute("stroke-linecap", t.sideLineCap);
  if (t.sideLineDash > 0) skin.sideLine.setAttribute("stroke-dasharray", `${t.sideLineDash} ${t.sideLineGap}`);
  else skin.sideLine.removeAttribute("stroke-dasharray");
  softly(skin.sideLine, "skin-sideline-blur", t.sideLineBlur);
  show(skin.sideLine, t.sideLine > 0 && t.sideLineWidth > 0);
  const black = "#000000";
  const tone = t.sideTone ?? t.sideLight ?? 0.45;
  const shade = (color, k) => tone >= 0 ? mixHex(color, white, tone * k) : mixHex(color, black, -tone * k);
  const wall = t.sideColor ? [t.sideColor, t.sideColor, t.sideColor] : [shade(base[0], 1), shade(base[2], 1), shade(base[3], 0.8)];
  replace(
    "skin-side-fill",
    "linearGradient",
    { x1: "0", y1: "0", x2: "1", y2: "0" },
    [[0, wall[0], t.sideOpacity], [0.5, wall[1], t.sideOpacity * 0.93], [1, wall[2], Math.min(1, t.sideOpacity * 1.07)]]
  );
  const lt = t.sideLineTone;
  const lineColor = t.sideLineColor || (lt >= 0 ? mixHex(base[1], white, lt) : mixHex(base[1], mixHex(base[3], black, 0.4), -lt));
  const from = Math.min(t.sideLineFrom, t.sideLineTo), to = Math.max(t.sideLineFrom, t.sideLineTo);
  const fade = Math.min(t.sideLineFade, (to - from) / 2);
  replace(
    "skin-side-line",
    "linearGradient",
    { x1: "0", y1: "0", x2: "0", y2: "1" },
    [[0, lineColor, 0], [from, lineColor, 0], [from + fade, lineColor, t.sideLine], [to - fade, lineColor, t.sideLine], [to, lineColor, 0], [1, lineColor, 0]]
  );
  defs.querySelector("#skin-sideline-mask")?.remove();
  defs.querySelector("#skin-sideline-mask-grad")?.remove();
  skin.sideLine.removeAttribute("mask");
  skin.parts.eyeGlass = replace(
    "skin-eye-glass",
    "linearGradient",
    { x1: "1", y1: "0", x2: "0", y2: "1" },
    [[0, t.eyeColor], [t.eyeLitPart, t.eyeColor], [1, mixHex(t.eyeColor, base[1], t.eyeTint)]]
  );
  skin.style.textContent += `
    #leftBase,#rightBase,#leftInputBase,#rightInputBase{fill-opacity:${t.eyeOpacity};${t.eyeRimWidth > 0 ? `stroke:rgba(255,255,255,${t.eyeRimOpacity});stroke-width:${t.eyeRimWidth}px;` : ""}}`;
  skin.eyePaint.opacity = t.eyeOpacity;
  skin.eyePaint.outline = t.eyeRimWidth > 0 ? { color: "#ffffff", width: t.eyeRimWidth, opacity: t.eyeRimOpacity } : null;
  defs.querySelector("#skin-eye-sink")?.remove();
  const shadowColor = t.shadowColor || mixHex(base[2], base[3], t.shadowDarkness);
  defs.insertAdjacentHTML("beforeend", `<filter id="skin-eye-sink" filterUnits="userSpaceOnUse" x="-90" y="-90" width="180" height="180"><feMorphology in="SourceAlpha" operator="dilate" radius="${t.shadowSpread}" result="m"/><feOffset id="skin-eye-sink-offset" in="m" dx="0" dy="0" result="o"/><feGaussianBlur in="o" stdDeviation="${t.shadowBlur}" result="b"/><feFlood flood-color="${shadowColor}" flood-opacity="${t.shadowOpacity}"/><feComposite in2="b" operator="in" result="s"/><feGaussianBlur in="SourceGraphic" stdDeviation="${t.eyeSoftness}" result="g"/><feMerge><feMergeNode in="s"/><feMergeNode in="g"/></feMerge></filter>`);
  skin.parts.eyeSink = defs.querySelector("#skin-eye-sink-offset");
  skin.fixedShadowAngle = t.shadowFollow ? null : t.shadowAngle;
  skin.shadowDistance = t.shadowDistance;
  const showHighlight = t.eyeHighlight > 0 || t.eyeSpark > 0;
  for (const layer of skin.eyeHighlights) layer.style.display = showHighlight ? "" : "none";
  if (showHighlight) {
    const highlight = replace(
      "skin-eye-hl",
      "radialGradient",
      { gradientUnits: "userSpaceOnUse", cx: t.eyeHighlightX, cy: t.eyeHighlightY, r: t.eyeHighlightSize },
      [[0, white, t.eyeHighlight], [t.eyeHighlightSoft, white, t.eyeHighlight], [1, white, 0]]
    );
    const spark = replace(
      "skin-eye-spark",
      "radialGradient",
      { gradientUnits: "userSpaceOnUse", cx: t.eyeSparkX, cy: t.eyeSparkY, r: t.eyeSparkSize },
      [[0, white, t.eyeSpark], [0.4, white, t.eyeSpark], [1, white, 0]]
    );
    skin.eyeHighlight = { highlight, spark, t };
  }
  const sphere = [t.antennaLight || base[0], t.antennaMid || base[1], t.antennaDark || base[3]];
  skin.parts.antenna = replace(
    "skin-antenna",
    "radialGradient",
    { cx: t.antennaHighlightX, cy: t.antennaHighlightY, r: ".85" },
    [[0, white, t.antennaHighlight], [t.antennaHighlightSize * 0.5, mixHex(sphere[0], white, t.antennaHighlight * 0.6), 1], [t.antennaHighlightSize, sphere[0], 1], [0.5, sphere[1], 1], [1, sphere[2], 1]]
  );
  skin.antennaFixed = !t.antennaFollow;
  skin.style.textContent += `
    #antennaDot{fill:url(#skin-antenna);fill-opacity:${t.antennaOpacity};${t.antennaRimWidth > 0 ? `stroke:${t.antennaRimColor};stroke-width:${t.antennaRimWidth}px;stroke-opacity:${t.antennaRimOpacity};` : "stroke:none;"}${t.antennaSize !== 1 ? `transform-box:fill-box;transform-origin:center;scale:${t.antennaSize};` : ""}}`;
}
function mixHex(a, b, t) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(channel(a, i) * (1 - t) + channel(b, i) * t).toString(16).padStart(2, "0")).join("");
}
function saturation(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(...c), min = Math.min(...c);
  return max === 0 ? 0 : (max - min) / max;
}
var REST_LIGHT = Object.freeze({ x: -0.5, y: -0.5 });
function svg(tag, attributes = {}, parent) {
  const element = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  parent?.append(element);
  return element;
}
function gradient(parent, tag, id, attributes, stops) {
  const element = svg(tag, { id, ...attributes }, parent);
  for (const [offset, color, opacity = 1] of stops) {
    svg("stop", { offset, "stop-color": color, "stop-opacity": opacity }, element);
  }
  return element;
}
function build(instance) {
  const root = instance.shadowRoot;
  const head = root?.getElementById("head");
  const drag = root?.getElementById("dragMotion");
  if (!head || !drag) return null;
  maskEyelids(instance);
  const defs = svg("g", { id: "skinDefs" });
  root.querySelector("defs").append(defs);
  const layers = svg("g", { "pointer-events": "none", "aria-hidden": "true" });
  const shape = { href: "#headShape", transform: head.getAttribute("transform") };
  const pattern = svg("use", { ...shape, fill: "url(#skin-pattern)", "pointer-events": "none" });
  head.after(pattern, layers);
  for (const paint of ["shine", "volume", "edge"]) svg("use", { ...shape, fill: `url(#skin-${paint})` }, layers);
  svg("use", { ...shape, fill: "none", stroke: "url(#skin-rim)", "stroke-width": 1.25 }, layers);
  const ball = svg("g", {}, layers);
  for (const paint of ["ball-shade", "ball-hot"]) svg("use", { ...shape, fill: `url(#skin-${paint})` }, ball);
  const sheen = svg("g", { "clip-path": "url(#headClip)" }, layers);
  const inset = (scale) => `translate(${120 * (1 - scale)} ${120 * (1 - scale)}) scale(${scale}) ${shape.transform}`;
  const glow = svg("use", { href: "#headShape", transform: shape.transform, fill: "url(#skin-sheen-glow)" }, sheen);
  const face = svg("use", { href: "#headShape", transform: shape.transform, fill: "url(#skin-sheen-face)" }, sheen);
  const bevel = svg("g", {}, sheen);
  svg("use", { href: "#headShape", transform: shape.transform, fill: "none", stroke: "url(#skin-sheen-band)", "stroke-width": 26 }, bevel);
  const bevelLine = svg("use", { href: "#headShape", transform: inset(0.865), fill: "none", stroke: "url(#skin-sheen-line)", "stroke-width": 1.6 }, bevel);
  svg("use", { href: "#headShape", transform: inset(0.955), fill: "none", stroke: "url(#skin-sheen-glint)", "stroke-width": 3.2, "stroke-linecap": "round" }, bevel);
  const lifted = `translate(0 -13) ${shape.transform}`;
  const sideMask = svg("mask", { id: "skin-side-mask", maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse", x: -20, y: -20, width: 280, height: 280 }, root.querySelector("defs"));
  svg("rect", { x: -20, y: -20, width: 280, height: 280, fill: "#fff" }, sideMask);
  const sideMaskShape = svg("use", { href: "#headShape", transform: lifted, fill: "#000" }, sideMask);
  const side = svg("g", {}, sheen);
  svg("use", { href: "#headShape", transform: shape.transform, fill: "url(#skin-side-fill)", mask: "url(#skin-side-mask)" }, side);
  const sideLine = svg("use", { href: "#headShape", transform: lifted, fill: "none", stroke: "url(#skin-side-line)", "stroke-width": 2.4 }, side);
  const moving = svg("g", {}, sheen);
  const sheenParts = {
    glow,
    face,
    bevel,
    bevelLine,
    side,
    moving,
    top: svg("use", { href: "#headShape", transform: inset(0.9), fill: "url(#skin-sheen-top)" }, moving),
    bottom: svg("use", { href: "#headShape", transform: inset(0.93), fill: "url(#skin-sheen-bottom)" }, moving)
  };
  const style = document.createElement("style");
  root.append(style);
  const eyeGroups = ["left", "right"].map((side2) => root.getElementById(`${side2}Eye`)).filter(Boolean);
  const eyeHighlights = ["left", "right"].map((side2) => {
    const paint = root.querySelector(`[mask="url(#skin-${side2}-lids)"]`);
    const mask = svg("mask", { id: `skin-${side2}-eye-shape`, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse", x: -90, y: -90, width: 180, height: 180, style: "mask-type:alpha" }, root.querySelector("defs"));
    svg("use", { href: `#${side2}Base` }, mask);
    const layer = svg("g", { mask: `url(#skin-${side2}-eye-shape)`, "pointer-events": "none" }, paint);
    svg("rect", { x: -90, y: -90, width: 180, height: 180, fill: "url(#skin-eye-hl)" }, layer);
    svg("rect", { x: -90, y: -90, width: 180, height: 180, fill: "url(#skin-eye-spark)" }, layer);
    layer.style.display = "none";
    return layer;
  });
  const pristine = [pattern, layers, sideMask, ...eyeHighlights].flatMap((node) => [node, ...node.querySelectorAll("*")]).map((node) => [node, [...node.attributes].map(({ name, value }) => [name, value])]);
  return { instance, defs, layers, pattern, ball, sheen, sheenParts, sideMaskShape, sideLine, headTransform: shape.transform, eyeGroups, eyeHighlights, style, pristine, name: null, parts: null, light: { ...REST_LIGHT }, shown: {}, nodes: {}, offsets: {} };
}
function restorePristine(skin) {
  for (const [node, attributes] of skin.pristine) {
    for (const name of node.getAttributeNames()) if (!attributes.some(([n2]) => n2 === name)) node.removeAttribute(name);
    for (const [name, value] of attributes) if (node.getAttribute(name) !== value) node.setAttribute(name, value);
  }
}
function paintSkin(skin, name) {
  const look = SKINS[name].faithful ? tunedAcrylic(SKINS[name], SKINS[name].fixedTune) : SKINS[name];
  const tune = look.tune;
  joinEyes(skin, false);
  restorePristine(skin);
  skin.defs.replaceChildren();
  const dark = look.ball || look.sheen ? look.base[3] : "#091126";
  const reflect = look.ball ? look.base[0] : look.rim;
  skin.parts = {
    base: gradient(
      skin.defs,
      look.linear ? "linearGradient" : "radialGradient",
      "skin-base",
      look.linear === "vertical" ? { x1: "0", y1: "0", x2: "0", y2: "1" } : look.linear ? { x1: ".05", y1: ".05", x2: ".85", y2: ".98" } : { cx: ".32", cy: ".17", r: ".95" },
      // Faithful acrylic keeps its colour clear right to the edge; the darkest
      // tone is only used for the eye shadow, so the bevel never turns muddy.
      (look.faithful ? [...look.base.slice(0, 3), look.base[2]] : look.base).map((color, index) => [index / 3, color])
    ),
    // A glossy skin narrows the shine into a small, bright specular spot; it is
    // still a fill of the head, so it bends and squashes with it.
    shine: look.spec ? gradient(
      skin.defs,
      "radialGradient",
      "skin-shine",
      { cx: ".30", cy: ".12", r: String(look.spec) },
      [[0, "#fff", 1], [0.22, "#fff", 0.9], [0.5, "#fff", 0.28], [0.78, "#fff", 0.05], [1, "#fff", 0]]
    ) : gradient(
      skin.defs,
      "radialGradient",
      "skin-shine",
      { cx: ".30", cy: ".12", r: ".70" },
      [[0, "#fff", look.shine], [0.23, "#fff", look.shine * 0.3], [0.65, "#fff", 0.035], [1, "#fff", 0]]
    ),
    volume: gradient(
      skin.defs,
      "radialGradient",
      "skin-volume",
      { cx: ".43", cy: ".30", r: ".76" },
      [[0, dark, 0], [0.58, dark, 0], [0.82, dark, look.shade * 0.27], [1, dark, look.shade]]
    ),
    rim: gradient(
      skin.defs,
      "linearGradient",
      "skin-rim",
      { x1: "0", y1: "0", x2: "1", y2: "1" },
      [[0, "#fff", 0.95], [0.28, look.rim, 0.6], [0.52, look.rim, 0.06], [0.82, look.rim, 0.13], [1, look.rim, 0.65]]
    ),
    edge: gradient(
      skin.defs,
      "radialGradient",
      "skin-edge",
      { cx: ".88", cy: ".83", r: ".5" },
      [[0, reflect, look.spec ? 0.7 : 0.5], [0.45, reflect, look.spec ? 0.24 : 0.16], [1, reflect, 0]]
    ),
    antenna: gradient(
      skin.defs,
      "radialGradient",
      "skin-antenna",
      { cx: ".28", cy: ".20", r: ".85" },
      [[0, look.antenna[0]], [0.43, look.antenna[1]], [1, look.antenna[2]]]
    )
  };
  if (look.ball) {
    gradient(
      skin.defs,
      "radialGradient",
      "skin-ball-shade",
      { cx: ".46", cy: ".4", r: ".74" },
      [[0, dark, 0], [0.55, dark, 0], [0.84, dark, 0.2], [1, dark, 0.5]]
    );
    skin.parts.hot = gradient(
      skin.defs,
      "radialGradient",
      "skin-ball-hot",
      { cx: ".32", cy: ".22", r: ".2" },
      [[0, "#ffffff", 0.62], [0.45, "#ffffff", 0.22], [1, "#ffffff", 0]]
    );
  }
  skin.ball.style.display = look.ball ? "" : "none";
  const [shineLayer, , edgeLayer, rimLayer] = skin.layers.children;
  for (const node of [shineLayer, edgeLayer, rimLayer]) node.style.display = look.plain ? "none" : "";
  if (look.plain && skin.parts.hot) skin.ball.lastElementChild.style.display = "none";
  else if (skin.ball.lastElementChild) skin.ball.lastElementChild.style.display = "";
  const sheen = look.sheen ? SHEENS[look.sheen] : null;
  if (sheen) {
    const tinted = saturation(look.base[1]) > 0.35;
    const light = tinted ? mixHex("#ffffff", look.base[0], 0.28) : "#ffffff";
    const topAlpha = look.wet ? 0.62 : look.bright ? 0.5 : sheen.top;
    const bounce = tinted ? mixHex("#ffffff", look.base[0], 0.5) : "#ffffff";
    gradient(
      skin.defs,
      "linearGradient",
      "skin-sheen-top",
      { x1: "0", y1: "0", x2: "0", y2: "1" },
      [[0, light, topAlpha], [sheen.reach * 0.6, light, topAlpha * 0.45], [sheen.reach * 0.93, light, topAlpha * 0.2], [sheen.reach, light, 0], [1, light, 0]]
    );
    gradient(
      skin.defs,
      "linearGradient",
      "skin-sheen-bottom",
      { x1: "0", y1: "0", x2: "0", y2: "1" },
      [[0, bounce, 0], [0.8, bounce, 0], [0.94, bounce, sheen.bottom * 0.6], [1, bounce, sheen.bottom]]
    );
    if (sheen.slab) {
      const edge = look.metal ? "#ffffff" : mixHex("#ffffff", look.base[0], 0.45);
      gradient(skin.defs, "linearGradient", "skin-sheen-band", { x1: "0", y1: "0", x2: "0", y2: "1" }, look.metal ? [[0, "#ffffff", 0.95], [0.07, "#ffffff", 0.7], [0.16, "#ffffff", 0.12], [0.5, "#ffffff", 0], [0.8, look.base[3], 0.2], [0.9, look.base[3], 0.75], [0.955, look.base[3], 0.5], [0.985, "#ffffff", 0.9], [1, "#ffffff", 0.95]] : [[0, edge, 0.55], [0.3, edge, 0.22], [0.7, edge, 0.16], [1, edge, 0.48]]);
      if (look.acrylic) {
        const lit = mixHex("#ffffff", look.base[0], 0.4);
        gradient(
          skin.defs,
          "linearGradient",
          "skin-sheen-band",
          { x1: "0", y1: "0", x2: "0", y2: "1" },
          look.faithful ? [[0, mixHex(look.base[0], "#ffffff", tune.bandLight * 2), tune.bandOpacity * 1.2], [0.06, mixHex(look.base[0], "#ffffff", tune.bandLight), tune.bandOpacity], [0.5, mixHex(look.base[0], "#ffffff", tune.bandLight * 0.8), tune.bandMiddle], [0.94, mixHex(look.base[0], "#ffffff", tune.bandLight), tune.bandOpacity], [1, mixHex(look.base[0], "#ffffff", tune.bandLight * 2), tune.bandOpacity * 1.3]] : look.wet ? [[0, mixHex(look.base[0], "#ffffff", 0.6), 0.75], [0.15, mixHex(look.base[0], "#ffffff", 0.45), 0.55], [0.5, mixHex(look.base[1], "#ffffff", 0.4), 0.45], [0.85, mixHex(look.base[2], "#ffffff", 0.45), 0.55], [1, mixHex(look.base[3], "#ffffff", 0.6), 0.8]] : look.bright ? [[0, "#ffffff", 0.75], [0.1, lit, 0.5], [0.3, lit, 0.22], [0.7, lit, 0.26], [0.9, "#ffffff", 0.75], [1, "#ffffff", 0.95]] : [[0, lit, 0.55], [0.12, lit, 0.25], [0.5, lit, 0.08], [0.8, lit, 0.16], [0.93, lit, 0.7], [1, lit, 0.9]]
        );
        if (look.faithful) {
          gradient(
            skin.defs,
            "radialGradient",
            "skin-sheen-face",
            { cx: String(tune.faceX), cy: String(tune.faceY), r: String(tune.faceSize) },
            [[0, "#ffffff", tune.faceGlow], [1, "#ffffff", 0]]
          );
        } else {
          gradient(
            skin.defs,
            "radialGradient",
            "skin-sheen-face",
            { cx: ".5", cy: ".48", r: ".6" },
            [[0, look.base[3], 0.14], [0.7, look.base[3], 0.05], [1, look.base[3], 0]]
          );
        }
        skin.parts.eyeGlass = gradient(
          skin.defs,
          "linearGradient",
          "skin-eye-glass",
          { x1: "1", y1: "0", x2: "0", y2: "1" },
          look.wet ? [[0, "#ffffff"], [0.3, mixHex("#ffffff", look.base[1], 0.1)], [0.75, mixHex("#ffffff", look.base[1], 0.32)], [1, mixHex("#ffffff", look.base[1], 0.5)]] : look.faithful ? [[0, "#ffffff"], [0.55, "#ffffff"], [1, mixHex("#ffffff", look.base[1], tune.eyeTint)]] : [[0, "#ffffff"], [0.38, "#ffffff"], [0.72, mixHex("#ffffff", look.base[1], 0.25)], [1, mixHex("#ffffff", look.base[1], 0.6)]]
        );
        skin.defs.insertAdjacentHTML("beforeend", `<filter id="skin-soft-edge" filterUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="280"><feGaussianBlur stdDeviation="${look.wet ? 6 : look.faithful ? tune.edgeBlur : look.bright ? 1.1 : 2.6}"/></filter>`);
        skin.defs.insertAdjacentHTML("beforeend", '<filter id="skin-soft-top" filterUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="280"><feGaussianBlur stdDeviation="4"/></filter>');
        skin.defs.insertAdjacentHTML("beforeend", `<filter id="skin-eye-sink" filterUnits="userSpaceOnUse" x="-90" y="-90" width="180" height="180"><feOffset id="skin-eye-sink-offset" in="SourceAlpha" dx="-6" dy="8" result="o"/><feGaussianBlur in="o" stdDeviation="${look.faithful ? tune.shadowBlur : look.wet ? 3 : 6}" result="b"/><feFlood flood-color="${look.faithful ? mixHex(look.base[2], look.base[3], tune.shadowDarkness) : look.base[3]}" flood-opacity="${look.faithful ? tune.shadowOpacity : look.wet ? 0.45 : 0.8}"/><feComposite in2="b" operator="in" result="s"/><feGaussianBlur in="SourceGraphic" stdDeviation="${look.faithful ? tune.eyeSoftness : 0}" result="g"/><feMerge><feMergeNode in="s"/><feMergeNode in="g"/></feMerge></filter>`);
        skin.parts.eyeSink = skin.defs.querySelector("#skin-eye-sink-offset");
      }
      gradient(
        skin.defs,
        "linearGradient",
        "skin-sheen-line",
        { x1: "0", y1: "0", x2: "0", y2: "1" },
        [[0, "#ffffff", 0.55], [0.5, look.faithful ? look.base[2] : look.base[3], 0.25], [1, look.faithful ? mixHex(look.base[0], "#ffffff", 0.5) : "#ffffff", 0.35]]
      );
      gradient(skin.defs, "linearGradient", "skin-sheen-glint", look.wet ? { x1: "0", y1: "0", x2: "1", y2: "1" } : look.faithful ? { x1: "1", y1: "0", x2: "0", y2: "1" } : { x1: "0", y1: "0", x2: "1", y2: "1" }, look.wet ? [[0, "#ffffff", 1], [0.3, "#ffffff", 0.95], [0.44, "#ffffff", 0.5], [0.52, "#ffffff", 0], [0.8, "#ffffff", 0], [0.9, "#ffffff", 0.7], [1, "#ffffff", 0.95]] : look.faithful ? [[0, "#ffffff", 0], [0.05, "#ffffff", tune.glintUpper], [0.3, "#ffffff", tune.glintUpper * 0.9], [0.4, "#ffffff", 0], [0.55, "#ffffff", 0], [0.65, "#ffffff", tune.glintLower], [0.85, "#ffffff", tune.glintLower * 0.85], [0.95, "#ffffff", 0], [1, "#ffffff", 0]] : [[0, "#ffffff", 0], [0.08, "#ffffff", 0.95], [0.3, "#ffffff", 0.9], [0.42, "#ffffff", 0], [0.6, "#ffffff", 0], [0.72, "#ffffff", 0.85], [0.82, "#ffffff", 0], [1, "#ffffff", 0]]);
    }
    const p = skin.sheenParts;
    p.bottom.style.display = sheen.bottom ? "" : "none";
    p.bevel.style.display = sheen.slab ? "" : "none";
    p.bevelLine.style.display = look.acrylic && !look.faithful ? "none" : "";
    p.top.style.display = look.faithful ? "none" : "";
    const [band] = p.bevel.children;
    band.removeAttribute("filter");
    band.setAttribute("stroke-width", String(look.faithful ? tune.bandWidth : 26));
    p.bevel.children[2].setAttribute("stroke-width", String(look.faithful ? tune.glintWidth : 3.2));
    p.bevelLine.setAttribute("opacity", String(look.faithful ? tune.lineOpacity : 1));
    p.top.removeAttribute("filter");
    if (look.acrylic) p.bevel.setAttribute("filter", "url(#skin-soft-edge)");
    else p.bevel.removeAttribute("filter");
    p.glow.style.display = sheen.slab && look.glow ? "" : "none";
    p.face.style.display = sheen.slab && (look.metal || look.acrylic && !look.bright) ? "" : "none";
    p.side.style.display = "none";
  }
  skin.sheen.style.display = sheen ? "" : "none";
  skin.shadowDistance = look.faithful ? tune.shadowDistance : 8;
  if (look.pattern) skin.defs.insertAdjacentHTML("beforeend", patternMarkup("skin-pattern", look.pattern));
  skin.pattern.style.display = look.pattern ? "" : "none";
  skin.shown = {};
  skin.nodes = {};
  skin.offsets = {};
  const ring = look.ring ? `stroke:${look.ring};stroke-width:3px;` : "";
  for (const group of skin.eyeGroups) {
    if (look.acrylic) group.setAttribute("filter", "url(#skin-eye-sink)");
    else group.removeAttribute("filter");
  }
  skin.tunedBase = false;
  skin.fixedShadowAngle = null;
  skin.glintFollow = 0;
  skin.lineFollow = false;
  skin.antennaFixed = false;
  skin.eyeHighlight = null;
  for (const layer of skin.eyeHighlights) layer.style.display = "none";
  skin.eyePaint = {
    gradient: look.acrylic,
    color: look.eye,
    opacity: look.wet ? 0.8 : 1,
    outline: look.ring ? { color: look.ring, width: 3, opacity: 1 } : look.wet ? { color: "#ffffff", width: 1.6, opacity: 0.95 } : null
  };
  skin.style.textContent = `
    #leftBase,#rightBase,#leftInputBase,#rightInputBase{fill:${look.acrylic ? "url(#skin-eye-glass)" : look.eye};${ring}${look.wet ? "fill-opacity:.8;stroke:rgba(255,255,255,.95);stroke-width:1.6px;" : ""}}
    #antennaDot{fill:url(#skin-antenna);${look.plain ? "" : `stroke:${look.rim};stroke-width:.7px`}}`;
  if (look.faithful) applyAcrylicTuning(skin, look);
}
function set(skin, node, key, attribute, value) {
  const id = `${key}.${attribute}`;
  skin.nodes[id] = node;
  const text = (value + (skin.offsets[id] || 0)).toFixed(3);
  if (skin.shown[id] === text) return;
  skin.shown[id] = text;
  node.setAttribute(attribute, text);
}
function applyLight(skin, x, y) {
  const { parts } = skin;
  const cx = 0.5 + x * 0.3;
  const cy = 0.3 + y * 0.17;
  if (!SKINS[skin.name].linear && !skin.tunedBase) {
    set(skin, parts.base, "base", "cx", cx);
    set(skin, parts.base, "base", "cy", cy);
  }
  set(skin, parts.shine, "shine", "cx", cx);
  set(skin, parts.shine, "shine", "cy", cy - 0.1);
  set(skin, parts.volume, "volume", "cx", 0.5 + x * 0.12);
  set(skin, parts.volume, "volume", "cy", 0.35 + y * 0.08);
  set(skin, parts.edge, "edge", "cx", 0.5 - x * 0.42);
  set(skin, parts.edge, "edge", "cy", 0.75 - y * 0.12);
  set(skin, parts.rim, "rim", "x1", 0.5 + x * 0.5);
  set(skin, parts.rim, "rim", "x2", 0.5 - x * 0.5);
  if (!skin.antennaFixed) {
    set(skin, parts.antenna, "antenna", "cx", cx);
    set(skin, parts.antenna, "antenna", "cy", Math.max(0.1, cy));
  }
  if (parts.eyeGlass) {
    const len = Math.hypot(x, y) || 1;
    const fixed = skin.fixedShadowAngle;
    const ux = fixed == null ? x / len : -Math.cos(fixed * Math.PI / 180);
    const uy = fixed == null ? y / len : -Math.sin(fixed * Math.PI / 180);
    set(skin, parts.eyeGlass, "eyeGlass", "x1", 0.5 + ux * 0.5);
    set(skin, parts.eyeGlass, "eyeGlass", "y1", 0.5 + uy * 0.5);
    set(skin, parts.eyeGlass, "eyeGlass", "x2", 0.5 - ux * 0.5);
    set(skin, parts.eyeGlass, "eyeGlass", "y2", 0.5 - uy * 0.5);
    if (parts.eyeSink) {
      set(skin, parts.eyeSink, "eyeSink", "dx", -ux * (skin.shadowDistance ?? 8));
      set(skin, parts.eyeSink, "eyeSink", "dy", -uy * (skin.shadowDistance ?? 8));
    }
  }
  if (skin.eyeHighlight) {
    const { highlight, spark, t } = skin.eyeHighlight;
    const dx = (x - REST_LIGHT.x) * t.eyeHighlightFollow, dy = (y - REST_LIGHT.y) * t.eyeHighlightFollow;
    set(skin, highlight, "eyeHl", "cx", t.eyeHighlightX + dx);
    set(skin, highlight, "eyeHl", "cy", t.eyeHighlightY + dy);
    set(skin, spark, "eyeSpark", "cx", t.eyeSparkX - dx);
    set(skin, spark, "eyeSpark", "cy", t.eyeSparkY - dy);
  }
  if (SKINS[skin.name].sheen) {
    const t = `translate(${((x - REST_LIGHT.x) * 7).toFixed(2)} ${((y - REST_LIGHT.y) * 4).toFixed(2)})`;
    if (skin.shown.sheen !== t) {
      skin.shown.sheen = t;
      skin.sheenParts.moving.setAttribute("transform", t);
    }
  }
  if (parts.hot) {
    set(skin, parts.hot, "hot", "cx", cx);
    set(skin, parts.hot, "hot", "cy", cy - 0.1);
  }
}
function showNative(instance, name) {
  if (!name && !instance._nativeSkin) return null;
  if (!instance._nativeSkin) instance._nativeSkin = build(instance);
  const skin = instance._nativeSkin;
  if (!skin || skin.name === name) return skin;
  skin.name = name;
  const head = instance._head;
  if (name) {
    paintSkin(skin, name);
    head.setAttribute("fill", "url(#skin-base)");
    skin.layers.style.display = "";
    applyLight(skin, skin.light.x, skin.light.y);
  } else {
    joinEyes(skin, false);
    skin.style.textContent = "";
    for (const group of skin.eyeGroups) group.removeAttribute("filter");
    for (const layer of skin.eyeHighlights) layer.style.display = "none";
    skin.eyeHighlight = null;
    skin.layers.style.display = "none";
    skin.pattern.style.display = "none";
    baseApplyColor.call(instance, instance.getAttribute("color"));
  }
  return skin;
}
function eyeBox(eye, parent) {
  const box = eye.getBBox();
  const m = parent.getCTM().inverse().multiply(eye.getCTM());
  const xs = [], ys = [];
  for (const [x, y] of [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]]) {
    xs.push(m.a * x + m.c * y + m.e);
    ys.push(m.b * x + m.d * y + m.f);
  }
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
function joinedSurface(skin) {
  if (skin.joined) return skin.joined;
  const root = skin.instance.shadowRoot;
  const defs = root.querySelector("defs");
  const parent = skin.eyeGroups[0].parentElement;
  const mask = svg("mask", { id: "skin-joined-eyes", maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse", x: 0, y: 0, width: 240, height: 240, style: "mask-type:alpha" }, defs);
  for (const side of ["left", "right"]) svg("use", { href: `#${side}Eye` }, mask);
  const outline = svg("filter", { id: "skin-joined-outline", x: "-20%", y: "-20%", width: "140%", height: "140%" }, defs);
  const dilate = svg("feMorphology", { in: "SourceAlpha", operator: "dilate", radius: 1, result: "grown" }, outline);
  const flood = svg("feFlood", {}, outline);
  svg("feComposite", { in2: "grown", operator: "in" }, outline);
  const gradientNode = svg("linearGradient", { id: "skin-eye-joined", gradientUnits: "userSpaceOnUse" }, defs);
  const group = svg("g", { "pointer-events": "none", "aria-hidden": "true", "clip-path": parent.getAttribute("clip-path") || "none" });
  parent.after(group);
  const ring = svg("g", { filter: "url(#skin-joined-outline)" }, group);
  for (const side of ["left", "right"]) svg("use", { href: `#${side}Eye` }, ring);
  const surface = svg("g", {}, group);
  const paint = svg("rect", { x: 0, y: 0, width: 240, height: 240, mask: "url(#skin-joined-eyes)" }, surface);
  group.style.display = "none";
  skin.joined = { parent, group, ring, surface, paint, gradient: gradientNode, dilate, flood, on: false, opacity: parent.style.opacity };
  return skin.joined;
}
function joinEyes(skin, on) {
  const joined = on ? joinedSurface(skin) : skin.joined;
  if (!joined || joined.on === on) return;
  joined.on = on;
  joined.parent.style.opacity = on ? "0" : joined.opacity;
  joined.group.style.display = on ? "" : "none";
  for (const group of skin.eyeGroups) {
    if (on) {
      skin.eyeFilter = group.getAttribute("filter");
      group.removeAttribute("filter");
    } else if (skin.eyeFilter) group.setAttribute("filter", skin.eyeFilter);
  }
  if (!on) {
    skin.eyeFilter = null;
    return;
  }
  const paint = skin.eyePaint || { color: "#ffffff", opacity: 1, outline: null };
  const root = skin.instance.shadowRoot;
  root.getElementById("skin-eye-sink-joined")?.remove();
  joined.offset = null;
  const source = skin.eyeFilter && root.getElementById("skin-eye-sink");
  if (source) {
    const copy = source.cloneNode(true);
    copy.id = "skin-eye-sink-joined";
    for (const [name, value] of [["x", 0], ["y", 0], ["width", 240], ["height", 240]]) copy.setAttribute(name, value);
    joined.offset = copy.querySelector("#skin-eye-sink-offset");
    joined.offset?.removeAttribute("id");
    source.after(copy);
    joined.surface.setAttribute("filter", "url(#skin-eye-sink-joined)");
  } else joined.surface.removeAttribute("filter");
  if (paint.gradient) {
    const source2 = skin.instance.shadowRoot.getElementById("skin-eye-glass");
    joined.gradient.replaceChildren(...[...source2?.children || []].map((stop) => stop.cloneNode()));
    joined.paint.setAttribute("fill", "url(#skin-eye-joined)");
  } else joined.paint.setAttribute("fill", paint.color);
  joined.paint.setAttribute("fill-opacity", String(paint.opacity));
  joined.ring.style.display = paint.outline ? "" : "none";
  if (paint.outline) {
    joined.dilate.setAttribute("radius", String(paint.outline.width / 2));
    joined.flood.setAttribute("flood-color", paint.outline.color);
    joined.flood.setAttribute("flood-opacity", String(paint.outline.opacity));
  }
}
function separateNativeEyes(instance) {
  if (instance._nativeSkin) joinEyes(instance._nativeSkin, false);
}
function joinNativeEyes(instance) {
  const skin = instance._nativeSkin;
  if (!skin?.name) return;
  const [left, right] = skin.eyeGroups;
  if (!instance._loveFx || !left || !right) {
    joinEyes(skin, false);
    return;
  }
  const parent = left.parentElement;
  const a = eyeBox(left, parent), b = eyeBox(right, parent);
  const overlap = a.x1 > b.x0 && b.x1 > a.x0 && a.y1 > b.y0 && b.y1 > a.y0;
  joinEyes(skin, overlap);
  if (!overlap) return;
  const x0 = Math.min(a.x0, b.x0), y0 = Math.min(a.y0, b.y0), x1 = Math.max(a.x1, b.x1), y1 = Math.max(a.y1, b.y1);
  const offset = skin.joined.offset, live = skin.parts?.eyeSink;
  if (offset && live) for (const name of ["dx", "dy"]) offset.setAttribute(name, live.getAttribute(name));
  const g = skin.joined.gradient;
  g.setAttribute("x1", x1.toFixed(2));
  g.setAttribute("y1", y0.toFixed(2));
  g.setAttribute("x2", x0.toFixed(2));
  g.setAttribute("y2", y1.toFixed(2));
}
function lightNative(instance, x, y) {
  const skin = instance._nativeSkin;
  if (!skin?.name) return;
  skin.light.x = x;
  skin.light.y = y;
  applyLight(skin, x, y);
}
export {
  SKINS as NATIVE_SKINS,
  joinNativeEyes,
  lightNative,
  separateNativeEyes,
  showNative
};
