/**
 * A night sky on the body's surface (T3 addition, not upstream): the Nightly sidebar header's
 * diagonal violet-to-navy sky, blue-violet glow, cloud bands and stars, in linear sRGB from its
 * --stage-night-* tokens. One front hit per ray over glass's baked distance field gives the normal
 * for shading and rim light; the painter draws the live eyes on top.
 */
export const vertexShader = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.));
out vec2 vNdc;
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0., 1.);
  vNdc = POS[gl_VertexID];
}`;
export const fragmentShader = `#version 300 es
precision highp float;

in vec2 vNdc;
out vec4 result;

uniform highp sampler3D volumeField; // R16F SDF, positive inside, z >= 0 mirrored (glass/renderer.ts)
uniform vec3 boxMin;
uniform vec3 boxSpan;
uniform vec2 voxelStep;
uniform vec3 pivot;
uniform float radius;
uniform vec2 bodyHalf;
uniform float pixelSize;
uniform mat3 view;
uniform float time;
uniform bool supersample;

const vec3 SKY_TOP = vec3(0.0319, 0.0075, 0.1046);
const vec3 SKY_MID = vec3(0.0075, 0.0070, 0.0561);
const vec3 SKY_BOTTOM = vec3(0.0021, 0.0075, 0.0284);
const vec3 HIGHLIGHT = vec3(0.0762, 0.3712, 1.0);
const vec3 SECONDARY = vec3(0.1413, 0.1590, 0.8228);
const vec3 TERTIARY = vec3(0.3916, 0.1046, 0.8228);
const vec3 LINE = vec3(0.7758, 0.8228, 1.0);
const vec3 GLOW_HI = vec3(0.0823, 0.1301, 0.6867);
const vec3 GLOW_SEC = vec3(0.0212, 0.0296, 0.1779);
const vec3 SPARKLE = vec3(0.5776, 0.6795, 1.0);

float mapSDF(vec3 p) {
  vec3 q = vec3(p.x, p.y, abs(p.z));
  vec3 cl = clamp(q, boxMin, boxMin + boxSpan);
  float outDist = length(q - cl);
  vec3 texSize = vec3(textureSize(volumeField, 0));
  vec3 uvw = ((cl - boxMin) / boxSpan * (texSize - 1.0) + 0.5) / texSize;
  float inside = texture(volumeField, uvw).r;
  return outDist > 0.0001 ? max(-inside, 0.0) + outDist : -inside;
}

vec3 calcNormal(vec3 p) {
  float hx = voxelStep.x * 0.9;
  float hz = voxelStep.y * 0.9;
  vec3 g = vec3(
    (mapSDF(p + vec3(hx, 0., 0.)) - mapSDF(p - vec3(hx, 0., 0.))) / hx,
    (mapSDF(p + vec3(0., hx, 0.)) - mapSDF(p - vec3(0., hx, 0.))) / hx,
    (mapSDF(p + vec3(0., 0., hz)) - mapSDF(p - vec3(0., 0., hz))) / hz
  );
  float len = length(g);
  return len > 1e-5 ? g / len : vec3(0., 0., 1.);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1., 0.)), u.x),
             mix(hash12(i + vec2(0., 1.)), hash12(i + vec2(1., 1.)), u.x), u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return sum;
}

// One star per cell at most, kept off the cell's edges so only its own cell needs testing.
vec3 stars(vec2 q) {
  float cell = max(6.5, pixelSize * 5.0);
  vec2 id = floor(q / cell);
  vec2 f = fract(q / cell);
  float h = hash12(id);
  if (h > 0.6) return vec3(0.);
  vec2 at = 0.2 + 0.6 * hash22(id + 7.0);
  float d = length((f - at) * cell);
  float r = max(mix(0.28, 0.55, hash12(id + 3.0)), pixelSize * 0.55);
  float shine = mix(0.45, 0.85, hash12(id + 11.0));
  float twinkle = 0.55 + 0.45 * sin(time * (0.6 + 1.4 * h) + h * 41.0);
  float disc = 1.0 - smoothstep(r - pixelSize * 0.5, r + pixelSize * 0.5, d);
  float halo = exp(-d * d / (r * r * 4.0)) * 0.15;
  return LINE * 1.4 * shine * twinkle * max(disc, halo);
}

// The header's four-point sparkles: rarer, larger, slower.
vec3 sparkles(vec2 q) {
  float cell = max(24.0, pixelSize * 14.0);
  vec2 id = floor(q / cell);
  vec2 f = fract(q / cell);
  float h = hash12(id + 19.0);
  if (h > 0.5) return vec3(0.);
  vec2 d = abs((f - 0.3 - 0.4 * hash22(id + 23.0)) * cell);
  float arm = max(1.8, pixelSize * 2.6);
  float width = max(0.22, pixelSize * 0.45);
  float cross = max(
    (1.0 - smoothstep(0.0, arm, d.x)) * (1.0 - smoothstep(width * 0.5, width * 1.5, d.y)),
    (1.0 - smoothstep(0.0, arm, d.y)) * (1.0 - smoothstep(width * 0.5, width * 1.5, d.x))
  );
  float core = exp(-dot(d, d) / max(0.5, pixelSize * pixelSize));
  float twinkle = 0.55 + 0.45 * sin(time * (0.35 + 0.5 * h) + h * 57.0);
  return SPARKLE * (cross * 0.85 + core * 0.6) * twinkle;
}

// s is the hit in view space shifted a little along the normal, so the sky has some depth.
vec3 sky(vec2 s) {
  vec2 uv = s / max(bodyHalf, vec2(1.0));
  vec2 q = s;

  // Diagonal: violet top right, indigo, navy bottom left.
  float g = clamp(0.5 - 0.42 * uv.y + 0.22 * uv.x, 0.0, 1.0);
  vec3 col = g < 0.5 ? mix(SKY_BOTTOM, SKY_MID, g * 2.0) : mix(SKY_MID, SKY_TOP, g * 2.0 - 1.0);

  vec2 fromGlow = (uv - vec2(0.45, -0.55)) / vec2(1.25, 0.95);
  float r = length(fromGlow);
  col = mix(col, GLOW_HI, 0.26 * (1.0 - smoothstep(0.0, 0.6, r)));
  col = mix(col, GLOW_SEC, 0.16 * smoothstep(0.3, 0.6, r) * (1.0 - smoothstep(0.6, 1.1, r)));

  // A faint nebula wisp across the middle, drifting slowly.
  vec2 drift = vec2(time * 0.018, time * -0.006);
  float wisp = fbm(uv * 2.2 + drift + vec2(fbm(uv * 1.4 - drift), 0.0));
  float band = exp(-pow((uv.y + 0.4 * uv.x + 0.05) / 0.42, 2.0));
  vec3 nebula = mix(mix(HIGHLIGHT, SECONDARY, smoothstep(0.3, 0.55, wisp)), TERTIARY, smoothstep(0.55, 0.8, wisp));
  col = mix(col, nebula * 0.5, 0.45 * band * smoothstep(0.4, 0.75, wisp));

  col += stars(q) * (1.0 - 0.6 * band);
  col += sparkles(q + vec2(5.0, 9.0));

  // The header's soft cloud bank along the bottom, blue to indigo to violet.
  float x = uv.x + time * 0.03;
  float top = 0.3 + 0.30 * (fbm(vec2(x * 1.7, 2.3)) - 0.5) + 0.10 * sin(x * 2.6);
  float cloud = smoothstep(top - 0.06, top + 0.45, uv.y);
  cloud *= 0.6 + 0.4 * fbm(uv * 3.2 + vec2(time * 0.045, 0.0));
  float t = clamp(uv.x * 0.5 + 0.5, 0.0, 1.0);
  vec3 cloudCol = t < 0.52 ? mix(HIGHLIGHT, SECONDARY, t / 0.52) : mix(SECONDARY, TERTIARY, (t - 0.52) / 0.48);
  col = mix(col, cloudCol * 0.8, 0.5 * cloud);
  return col;
}

vec4 traceRay(vec2 screenXY, mat3 invView) {
  vec3 rd = invView * vec3(0., 0., -1.);
  vec3 ro = pivot + invView * vec3(screenXY, radius * 1.25);
  vec3 oc = ro - pivot;
  float b = dot(oc, rd);
  float disc = b * b - (dot(oc, oc) - radius * radius);
  if (disc < 0.0) return vec4(0.);
  float t = max(0.0, -b - sqrt(disc));
  float tMax = -b + sqrt(disc);
  float tPrev = t;
  bool hit = false;
  for (int i = 0; i < 80; i++) {
    float d = mapSDF(ro + rd * t);
    if (d <= 0.0) { hit = true; break; }
    tPrev = t;
    t += max(d * 0.8, 0.06);
    if (t > tMax) break;
  }
  if (!hit) return vec4(0.);
  float lo = tPrev, hi = t;
  for (int i = 0; i < 5; i++) {
    float mid = 0.5 * (lo + hi);
    if (mapSDF(ro + rd * mid) <= 0.0) hi = mid; else lo = mid;
  }
  vec3 p = ro + rd * hi;
  vec3 n = normalize(view * calcNormal(p));

  vec3 col = sky((view * (p - pivot)).xy - n.xy * 2.5);
  vec3 light = normalize(vec3(-0.5, -0.7, 0.55));
  float diffuse = max(dot(n, light), 0.0);
  col *= 0.6 + 0.45 * diffuse;
  float rim = pow(1.0 - clamp(n.z, 0.0, 1.0), 3.0);
  col += GLOW_HI * rim * 0.22;
  float spec = pow(max(dot(n, normalize(light + vec3(0., 0., 1.))), 0.0), 90.0);
  col += LINE * spec * 0.07;

  col = col / (1.0 + max(col.r, max(col.g, col.b)) * 0.25);
  return vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}

void main() {
  vec2 screenXY = vec2(vNdc.x, -vNdc.y) * radius;
  mat3 invView = transpose(view);
  // Supersample the silhouette only: elsewhere one ray is exact.
  float edge = abs(mapSDF(pivot + invView * vec3(screenXY, 0.0)));
  if (supersample && edge < max(3.5, pixelSize * 3.5)) {
    result = 0.25 * (
      traceRay(screenXY + vec2(0.375, 0.125) * pixelSize, invView) +
      traceRay(screenXY + vec2(-0.125, 0.375) * pixelSize, invView) +
      traceRay(screenXY + vec2(-0.375, -0.125) * pixelSize, invView) +
      traceRay(screenXY + vec2(0.125, -0.375) * pixelSize, invView)
    );
  } else {
    result = traceRay(screenXY, invView);
  }
}`;
