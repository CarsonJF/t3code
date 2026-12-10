import {
  boopface_extension_host_default,
  hasAvatarAction,
  registerAvatarExtension,
  unregisterAvatarExtension
} from "./chunks/chunk-XLN26LN2.js";
import "./chunks/chunk-ZA47FP7C.js";

// src/boopface-actions.js
if (!boopface_extension_host_default) {
  throw new Error("BoopFace core failed to load.");
}
var proto = boopface_extension_host_default.prototype;
var baseUpdateLook = proto._updateLook;
var baseOnPointerMove = proto._onPointerMove;
var clamp01 = (value) => Math.max(0, Math.min(1, value));
var lerp = (a, b, t) => a + (b - a) * t;
var outQuint = (t) => 1 - Math.pow(1 - t, 5);
var smooth = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
var WARNING_TIMING = Object.freeze({
  W1: 480,
  W2: 400,
  W4: 600,
  W5: 200,
  W5P: 300,
  W6: 200,
  W6P: 500,
  W7: 100,
  W8: 800,
  W9: 227
});
function buildWarningPhases() {
  let cursor = 0;
  const phases = {};
  for (const key of ["W2", "W4", "W5", "W5P", "W6", "W6P", "W7", "W8", "W9"]) {
    phases[`${key.toLowerCase()}Start`] = cursor;
    cursor += WARNING_TIMING[key];
    phases[`${key.toLowerCase()}End`] = cursor;
  }
  phases.duration = cursor;
  return Object.freeze(phases);
}
var WARNING_PHASES = buildWarningPhases();
function segment(t, a, b, from, to) {
  if (t <= a) return from;
  if (t >= b) return to;
  return lerp(from, to, smooth((t - a) / (b - a)));
}
function errorEyeSweep(t) {
  if (t < 0.16) return segment(t, 0, 0.16, 0, -1);
  if (t < 0.4) return segment(t, 0.16, 0.4, -1, 1);
  if (t < 0.64) return segment(t, 0.4, 0.64, 1, -0.88);
  if (t < 0.84) return segment(t, 0.64, 0.84, -0.88, 0.58);
  return segment(t, 0.84, 1, 0.58, 0);
}
function dispatchActionState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", { detail: { state } }));
}
function centerHeadTransform(instance) {
  if (!instance._headMotion) return;
  instance._headMotion.style.transformBox = "view-box";
  instance._headMotion.style.transformOrigin = "120px 120px";
}
function cancelCustomMotion(instance) {
  instance._systemErrorShake = null;
  instance._warningFx = null;
  instance._look.x = 0;
  instance._look.y = 0;
}
function interruptRunningAction(instance) {
  ++instance._transitionToken;
  instance._inputWanted = false;
  instance._boredRoutine = null;
  instance._boredLookSpeed = null;
  instance._eyeNod = null;
  instance._eyeBob = null;
  instance._angryEyeDrop = null;
  instance._surpriseShake = null;
  cancelCustomMotion(instance);
  if (instance._headMotion?.getAnimations) {
    instance._headMotion.getAnimations().forEach((animation) => animation.cancel());
  }
  if (instance._headMotion) instance._headMotion.style.transform = "";
}
function playBuiltInAction(action) {
  if (action === "idle") return this.reset();
  if (action === "input" && (this._inputWanted || this._state === "input")) return this;
  if (action === "wake" && !this._sleeping && this._state !== "sleep") return this;
  if (action === "sleep" && this._sleeping) return this;
  interruptRunningAction(this);
  if (action === "warning") return this.warning();
  if (action === "system-error" || action === "connection-error") return this.error();
  if (action === "blocked" || action === "policy-blocked") return this.angry();
  return this[action]();
}
var BUILT_IN_ACTIONS = [
  "idle",
  "bored",
  "input",
  "send",
  "success",
  "warning",
  "error",
  "system-error",
  "connection-error",
  "angry",
  "blocked",
  "policy-blocked",
  "surprise",
  "sleep",
  "wake"
];
var actionHandlers = Object.fromEntries(BUILT_IN_ACTIONS.map((action) => [
  action,
  function() {
    return playBuiltInAction.call(this, action);
  }
]));
proto.setPointerFollow = function(enabled = true) {
  this._pointerFollowEnabled = enabled !== false;
  if (!this._pointerFollowEnabled) {
    this._pointer.active = false;
    this._pointer.influence = 0;
    this._pointer.lastMove = 0;
    this._headCenteringUntil = performance.now() + 320;
  }
  return this;
};
proto._onPointerMove = function(event) {
  if (this._pointerFollowEnabled === false) return;
  return baseOnPointerMove.call(this, event);
};
proto._returnToIdle = async function(duration = 320, ease = outQuint) {
  const token = this._transitionToken;
  this.setState("idle", { duration, ease, keepGazeLock: true });
  this._headCenteringUntil = Math.max(this._headCenteringUntil || 0, performance.now() + duration);
  await this._wait(duration);
  if (token === this._transitionToken && this._state === "idle") this._releaseExpressionLock();
};
proto.send = async function() {
  this.noteActivity();
  this._inputWanted = false;
  if (!await this._prepareExpression({ normalizePose: true, duration: 180, pause: 320 })) return;
  const token = this._transitionToken;
  this._eyeNod = { start: performance.now(), duration: 760 };
  this._animateHead([
    { transform: "translateY(0px)" },
    { transform: "translateY(5px)", offset: 0.52 },
    { transform: "translateY(0px)" }
  ], 920);
  await this._wait(860);
  if (token !== this._transitionToken) return;
  this._eyeNod = null;
  this._releaseExpressionLock();
};
proto.wake = async function() {
  if (!this._sleeping && this._state !== "sleep") return;
  this._resumeFrames?.();
  const token = ++this._transitionToken;
  this._expressionLock = true;
  this._sleeping = false;
  this._animateHead([
    { transform: "translateY(4px) scale(1)" },
    { transform: "translateY(-2px) scale(1.015)", offset: 0.55 },
    { transform: "translateY(0) scale(1)" }
  ], 500);
  this.setState("sleepy", { duration: 240, keepGazeLock: true });
  await this._wait(260);
  if (token !== this._transitionToken) return;
  this.setState("surprise", { duration: 120, keepGazeLock: true });
  await this._wait(190);
  if (token !== this._transitionToken) return;
  await this._returnToIdle(300);
  if (token !== this._transitionToken) return;
  this._lastActivity = performance.now();
};
proto.error = async function() {
  this.noteActivity();
  this._inputWanted = false;
  cancelCustomMotion(this);
  if (!await this._prepareExpression({ normalizePose: true, duration: 180, pause: 240 })) return;
  const token = this._transitionToken;
  const eyeDuration = 980;
  const headDuration = 1380;
  this._systemErrorShake = { start: performance.now(), duration: eyeDuration };
  dispatchActionState(this, "refuse");
  centerHeadTransform(this);
  if (this._headMotion?.animate) {
    const animationToken = this._transitionToken;
    const anim = this._headMotion.animate([
      { transform: "translateX(0px)", offset: 0, easing: "cubic-bezier(.38,0,.28,1)" },
      { transform: "translateX(-4px)", offset: 0.34, easing: "cubic-bezier(.35,0,.22,1)" },
      { transform: "translateX(4px)", offset: 0.72, easing: "cubic-bezier(.35,0,.22,1)" },
      { transform: "translateX(0px)", offset: 1 }
    ], { duration: headDuration, easing: "linear", fill: "forwards" });
    anim.onfinish = () => {
      if (animationToken === this._transitionToken) this._headMotion.style.transform = "translateX(0px)";
    };
  }
  await this._wait(headDuration + 40);
  if (token !== this._transitionToken) return;
  this._systemErrorShake = null;
  this._look.x = 0;
  this._look.y = 0;
  this._releaseExpressionLock();
  dispatchActionState(this, "idle");
};
proto.warning = async function() {
  this.noteActivity();
  this._inputWanted = false;
  cancelCustomMotion(this);
  if (!await this._prepareExpression({ normalizePose: true, duration: 200, pause: WARNING_TIMING.W1 - 200 })) return;
  const token = this._transitionToken;
  const duration = WARNING_PHASES.duration;
  this._warningFx = { start: performance.now(), duration };
  dispatchActionState(this, "wary");
  centerHeadTransform(this);
  if (this._headMotion?.animate) {
    const animationToken = this._transitionToken;
    const anim = this._headMotion.animate([
      { transform: "translateY(0px)", offset: 0 },
      { transform: "translateY(0px)", offset: WARNING_PHASES.w5Start / duration, easing: "cubic-bezier(.38,0,.25,1)" },
      { transform: "translateY(5px)", offset: WARNING_PHASES.w5End / duration, easing: "cubic-bezier(.35,0,.22,1)" },
      { transform: "translateY(5px)", offset: WARNING_PHASES.w5pEnd / duration, easing: "cubic-bezier(.35,0,.22,1)" },
      { transform: "translateY(-4px)", offset: WARNING_PHASES.w6End / duration },
      { transform: "translateY(-4px)", offset: WARNING_PHASES.w6pEnd / duration, easing: "cubic-bezier(.35,0,.22,1)" },
      { transform: "translateY(0px)", offset: WARNING_PHASES.w7End / duration },
      { transform: "translateY(0px)", offset: 1 }
    ], { duration, easing: "linear", fill: "forwards" });
    anim.onfinish = () => {
      if (animationToken === this._transitionToken) this._headMotion.style.transform = "translateY(0px)";
    };
  }
  await this._wait(duration + 40);
  if (token !== this._transitionToken) return;
  this._warningFx = null;
  this._look.x = 0;
  this._look.y = 0;
  this._releaseExpressionLock();
  dispatchActionState(this, "idle");
};
proto._startBoredRoutine = function(now) {
  this._boredRoutine = {
    index: 0,
    nextAt: now,
    steps: [
      { x: -18, y: -16, hold: 1400, lookSpeed: 0.5 },
      { x: 18, y: -16, hold: 1400, lookSpeed: 0.5 },
      { x: 0, y: 0, hold: 320, lookSpeed: 0.5 }
    ]
  };
};
proto._updateLook = function(now, dt) {
  baseUpdateLook.call(this, now, dt);
  if (this._systemErrorShake) {
    const t = clamp01((now - this._systemErrorShake.start) / this._systemErrorShake.duration);
    this._look.x = errorEyeSweep(t) * 30;
    this._look.y = 0;
    if (t >= 1) this._systemErrorShake = null;
  }
};
function drawWarning(now) {
  const fx = this._warningFx;
  if (!fx) return;
  const elapsed = Math.max(0, Math.min(fx.duration, now - fx.start));
  let proximity = elapsed < WARNING_PHASES.w2End ? smooth(elapsed / WARNING_TIMING.W2) : 1;
  let lids = elapsed < WARNING_PHASES.w2End ? smooth(elapsed / WARNING_TIMING.W2) : 1;
  const release = elapsed > WARNING_PHASES.w8End ? 1 - smooth((elapsed - WARNING_PHASES.w8End) / WARNING_TIMING.W9) : 1;
  proximity *= release;
  lids *= release;
  let lidShift = 0;
  const lightPress = 4.2;
  const w4PressEnd = Math.min(WARNING_PHASES.w4Start + 120, WARNING_PHASES.w4End);
  if (elapsed >= WARNING_PHASES.w4Start && elapsed < WARNING_PHASES.w4End) {
    lidShift = elapsed < w4PressEnd ? segment(elapsed, WARNING_PHASES.w4Start, w4PressEnd, 0, lightPress) : lightPress;
  } else if (elapsed >= WARNING_PHASES.w5Start && elapsed < WARNING_PHASES.w5End) {
    lidShift = segment(elapsed, WARNING_PHASES.w5Start, WARNING_PHASES.w5End, lightPress, 20.5);
  } else if (elapsed >= WARNING_PHASES.w5pStart && elapsed < WARNING_PHASES.w5pEnd) {
    lidShift = 20.5;
  } else if (elapsed >= WARNING_PHASES.w6Start && elapsed < WARNING_PHASES.w6End) {
    lidShift = segment(elapsed, WARNING_PHASES.w6Start, WARNING_PHASES.w6End, 20.5, -6.5);
  } else if (elapsed >= WARNING_PHASES.w6pStart && elapsed < WARNING_PHASES.w6pEnd) {
    lidShift = -6.5;
  } else if (elapsed >= WARNING_PHASES.w7Start && elapsed < WARNING_PHASES.w7End) {
    lidShift = segment(elapsed, WARNING_PHASES.w7Start, WARNING_PHASES.w7End, -6.5, lightPress);
  } else if (elapsed >= WARNING_PHASES.w8Start && elapsed < WARNING_PHASES.w8End) {
    lidShift = lightPress;
  }
  let farLowOffset = 0;
  if (elapsed >= WARNING_PHASES.w5Start && elapsed < WARNING_PHASES.w5End) {
    farLowOffset = segment(elapsed, WARNING_PHASES.w5Start, WARNING_PHASES.w5End, 0, 2.4);
  } else if (elapsed >= WARNING_PHASES.w5pStart && elapsed < WARNING_PHASES.w5pEnd) {
    farLowOffset = 2.4;
  } else if (elapsed >= WARNING_PHASES.w6Start && elapsed < WARNING_PHASES.w6End) {
    farLowOffset = segment(elapsed, WARNING_PHASES.w6Start, WARNING_PHASES.w6End, 2.4, 0);
  }
  let farDeepLidDrop = 0;
  if (elapsed >= WARNING_PHASES.w5Start && elapsed < WARNING_PHASES.w5End) {
    farDeepLidDrop = segment(elapsed, WARNING_PHASES.w5Start, WARNING_PHASES.w5End, 0, 3.5);
  } else if (elapsed >= WARNING_PHASES.w5pStart && elapsed < WARNING_PHASES.w5pEnd) {
    farDeepLidDrop = 3.5;
  } else if (elapsed >= WARNING_PHASES.w6Start && elapsed < WARNING_PHASES.w6End) {
    farDeepLidDrop = segment(elapsed, WARNING_PHASES.w6Start, WARNING_PHASES.w6End, 3.5, 0);
  }
  const nearSX = lerp(1, 1.37, proximity);
  const nearSY = lerp(1, 1.4, proximity);
  const farSX = lerp(1, 0.68, proximity);
  const farSY = lerp(1, 0.99, proximity);
  const nearTilt = lerp(0, -6.5, proximity);
  const farTilt = lerp(0, 7.5, proximity);
  const nearX = lerp(86, 102, proximity);
  const farX = lerp(154, 174.5, proximity);
  const nearY = lerp(126, 125.5, proximity);
  const farY = lerp(126, 133.5, proximity) + farLowOffset;
  this._leftEye.setAttribute(
    "transform",
    `translate(${nearX.toFixed(2)} ${nearY.toFixed(2)}) rotate(${nearTilt.toFixed(2)}) scale(${nearSX.toFixed(3)} ${nearSY.toFixed(3)})`
  );
  this._rightEye.setAttribute(
    "transform",
    `translate(${farX.toFixed(2)} ${farY.toFixed(2)}) rotate(${farTilt.toFixed(2)}) scale(${farSX.toFixed(3)} ${farSY.toFixed(3)})`
  );
  const nearTopY = lerp(-36, -8, lids) + lidShift;
  const farTopY = lerp(-36, -10, lids) + lidShift * 0.95 + farDeepLidDrop;
  const nearTopRot = lerp(0, 25, lids);
  const farTopRot = lerp(0, -17, lids);
  this._leftTop.setAttribute("y", (nearTopY - 90).toFixed(2));
  this._leftTop.setAttribute("height", "90");
  this._leftTop.setAttribute("transform", `rotate(${nearTopRot.toFixed(2)} 0 ${nearTopY.toFixed(2)})`);
  this._rightTop.setAttribute("y", (farTopY - 90).toFixed(2));
  this._rightTop.setAttribute("height", "90");
  this._rightTop.setAttribute("transform", `rotate(${farTopRot.toFixed(2)} 0 ${farTopY.toFixed(2)})`);
  const nearBottomY = lerp(36, 35.3, lids);
  const farBottomY = lerp(36, 35.6, lids);
  this._leftBottom.setAttribute("y", nearBottomY.toFixed(2));
  this._leftBottom.setAttribute("height", "90");
  this._leftBottom.setAttribute("transform", `rotate(0 0 ${nearBottomY.toFixed(2)})`);
  this._rightBottom.setAttribute("y", farBottomY.toFixed(2));
  this._rightBottom.setAttribute("height", "90");
  this._rightBottom.setAttribute("transform", `rotate(0 0 ${farBottomY.toFixed(2)})`);
}
registerAvatarExtension({
  name: "actions",
  actions: actionHandlers,
  reset() {
    interruptRunningAction(this);
  },
  draw: drawWarning
});

// src/boopface-geometry.js
var DEFAULT_HEAD_HEIGHT_SCALE = 0.9;
var clamp = (value, min, max) => Math.max(min, Math.min(max, value));
var smooth01 = (value) => {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
};
function flattenHeadPoints(points, heightScale = DEFAULT_HEAD_HEIGHT_SCALE) {
  if (!points?.length) return [];
  const source = points.map((point) => ({ x: point.x, y: point.y }));
  const minY = Math.min(...source.map((point) => point.y));
  const maxY = Math.max(...source.map((point) => point.y));
  const height = maxY - minY;
  if (!(height > 0)) return source;
  const scale = clamp(Number(heightScale), 0.1, 1);
  const centerY = (minY + maxY) / 2;
  const inset = height * (1 - scale) / 2;
  const upperLockY = minY + height * 0.4;
  const lowerLockY = maxY - height * 0.4;
  return source.map((point) => {
    let shiftY = 0;
    if (point.y <= upperLockY) {
      shiftY = inset;
    } else if (point.y < centerY) {
      const t = (centerY - point.y) / Math.max(1e-3, centerY - upperLockY);
      shiftY = inset * smooth01(t);
    } else if (point.y >= lowerLockY) {
      shiftY = -inset;
    } else if (point.y > centerY) {
      const t = (point.y - centerY) / Math.max(1e-3, lowerLockY - centerY);
      shiftY = -inset * smooth01(t);
    }
    return { x: point.x, y: point.y + shiftY };
  });
}

// src/boopface-antenna.js
var SVG_NS = "http://www.w3.org/2000/svg";
var ANTENNA_DEFAULTS = Object.freeze({
  x: 120,
  y: 12,
  radius: 15,
  stiffness: 180,
  damping: 5.6
});
var runtimeWindow = typeof window !== "undefined" ? window : null;
var antennaConfig = runtimeWindow?.BoopFaceAntennaConfig && typeof runtimeWindow.BoopFaceAntennaConfig === "object" ? runtimeWindow.BoopFaceAntennaConfig : {};
for (const [key, value] of Object.entries(ANTENNA_DEFAULTS)) {
  if (!Number.isFinite(Number(antennaConfig[key]))) antennaConfig[key] = value;
}
if (runtimeWindow) {
  runtimeWindow.BoopFaceAntennaConfig = antennaConfig;
  runtimeWindow.BoopFaceAntennaDefaults = ANTENNA_DEFAULTS;
}
function configNumber(key, fallback, min, max) {
  const value = Number(antennaConfig[key]);
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}
function antennaHome() {
  return {
    x: configNumber("x", ANTENNA_DEFAULTS.x, 60, 180),
    y: configNumber("y", ANTENNA_DEFAULTS.y, -40, 60)
  };
}
function flattenHead(instance) {
  if (instance._headFlattenedR32 || !instance._headShape || !instance._baseHeadPoints?.length) return;
  const flattened = flattenHeadPoints(instance._baseHeadPoints, DEFAULT_HEAD_HEIGHT_SCALE);
  const path = typeof instance._pointsToPath === "function" ? instance._pointsToPath(flattened) : `M ${flattened.map((point, index) => `${index ? "L " : ""}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(" ")} Z`;
  instance._baseHeadPoints = flattened;
  instance._baseHeadPathD = path;
  instance._headShape.setAttribute("d", path);
  instance._headFlattenedR32 = true;
}
function ensureAntenna(instance, now) {
  flattenHead(instance);
  if (instance._antennaDot?.isConnected && instance._antennaSpring) return true;
  const svg = instance.shadowRoot?.querySelector("svg");
  if (!svg || !instance._headMotion) return false;
  const home = antennaHome();
  let dot = instance.shadowRoot.getElementById("antennaDot");
  if (!dot) {
    dot = document.createElementNS(SVG_NS, "circle");
    dot.id = "antennaDot";
    dot.setAttribute("cx", String(home.x));
    dot.setAttribute("cy", String(home.y));
    dot.setAttribute("r", String(configNumber("radius", ANTENNA_DEFAULTS.radius, 2, 40)));
    dot.setAttribute("fill", instance._head?.getAttribute("fill") || "#08090b");
    dot.setAttribute("aria-hidden", "true");
    dot.style.pointerEvents = "auto";
    svg.appendChild(dot);
  }
  instance._antennaDot = dot;
  instance._antennaSpring = {
    x: home.x,
    y: home.y,
    vx: 0,
    vy: 0,
    last: now,
    initialized: false
  };
  return true;
}
function antennaTarget(instance) {
  const svg = instance.shadowRoot?.querySelector("svg");
  const headMatrix = instance._headMotion?.getScreenCTM?.();
  const svgMatrix = svg?.getScreenCTM?.();
  const home = antennaHome();
  if (!svg || !headMatrix || !svgMatrix || typeof DOMPoint === "undefined") return home;
  try {
    const screenPoint = new DOMPoint(home.x, home.y).matrixTransform(headMatrix);
    const localPoint = screenPoint.matrixTransform(svgMatrix.inverse());
    return { x: localPoint.x, y: localPoint.y };
  } catch (_) {
    return home;
  }
}
function updateAntenna(instance, now) {
  if (!ensureAntenna(instance, now)) return;
  const spring = instance._antennaSpring;
  const dot = instance._antennaDot;
  const target = antennaTarget(instance);
  if (instance._isReducedMotion?.()) {
    spring.x = target.x;
    spring.y = target.y;
    spring.vx = 0;
    spring.vy = 0;
    spring.last = now;
    spring.initialized = true;
  } else {
    if (!spring.initialized) {
      spring.x = target.x;
      spring.y = target.y;
      spring.last = now;
      spring.initialized = true;
    }
    const dt = Math.max(1e-3, Math.min(0.05, (now - spring.last) / 1e3 || 0.033));
    spring.last = now;
    const stiffness = configNumber("stiffness", ANTENNA_DEFAULTS.stiffness, 5, 300);
    const damping = configNumber("damping", ANTENNA_DEFAULTS.damping, 0.5, 40);
    const ax = (target.x - spring.x) * stiffness - spring.vx * damping;
    const ay = (target.y - spring.y) * stiffness - spring.vy * damping;
    spring.vx += ax * dt;
    spring.vy += ay * dt;
    spring.x += spring.vx * dt;
    spring.y += spring.vy * dt;
  }
  dot.setAttribute("cx", spring.x.toFixed(2));
  dot.setAttribute("cy", spring.y.toFixed(2));
  dot.setAttribute("r", configNumber("radius", ANTENNA_DEFAULTS.radius, 2, 40).toFixed(2));
  dot.setAttribute("fill", instance._head?.getAttribute("fill") || "#08090b");
}
function drawAntenna(now) {
  updateAntenna(this, now);
}
registerAvatarExtension({
  name: "antenna",
  draw: drawAntenna
});

// src/boopface-wrap.js
var WRAP_CYCLE = 2400;
var RADIUS = 85;
var EYE_ANGLE = Math.asin(34 / RADIUS);
var HALF_WIDTH = 27 / Math.cos(EYE_ANGLE);
var FRAMES = [
  [0, 0, null],
  [834, -Math.PI / 2 + EYE_ANGLE, [0.6123122262631361, 0, 0.8763337613684284, 0.3403039133642485]],
  [996, -Math.PI / 2 - EYE_ANGLE, null],
  [1260, -3 * Math.PI / 2 + EYE_ANGLE, null],
  [1390, -3 * Math.PI / 2 - EYE_ANGLE, null],
  [2400, -2 * Math.PI, [0.16771539711108435, 0.7245980352977247, 0.32366613843706765, 1]]
];
function progress(t, curve) {
  if (!curve || t <= 0 || t >= 1) return t;
  const b = (s, a, z) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * z + s * s * s;
  let lo = 0, hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (b(mid, curve[0], curve[2]) < t) lo = mid;
    else hi = mid;
  }
  return b((lo + hi) / 2, curve[1], curve[3]);
}
function wrapEyeHeight(width) {
  const side = Math.max(0, Math.min(1, 1 - width / 54));
  return 58 - 18 * side * side * (3 - 2 * side);
}
function wrapEyeX(x, width) {
  const side = Math.max(0, Math.min(1, 1 - width / 54));
  return x + Math.sign(x - 120) * 9 * side ** 3;
}
function sampleWrapPose(elapsed) {
  const time = Math.max(0, Math.min(WRAP_CYCLE, elapsed));
  const index = Math.max(1, FRAMES.findIndex((frame) => frame[0] >= time));
  const a = FRAMES[index - 1], b = FRAMES[index], t = progress((time - a[0]) / (b[0] - a[0]), b[2]);
  const angle = a[1] + (b[1] - a[1]) * t;
  const pose = {};
  for (const [side, offset] of [["left", -EYE_ANGLE], ["right", EYE_ANGLE]]) {
    const eyeAngle = angle + offset;
    const front = Math.cos(eyeAngle);
    pose[side + "Y"] = 126;
    pose[side + "Width"] = front > 1e-10 ? 2 * HALF_WIDTH * front : 0;
    pose[side + "X"] = wrapEyeX(120 + RADIUS * Math.sin(eyeAngle), pose[side + "Width"]);
    pose[side + "Height"] = wrapEyeHeight(pose[side + "Width"]);
    pose[side + "Opacity"] = 1;
  }
  return pose;
}
function drawWrapWaiting(instance, elapsed) {
  const pose = sampleWrapPose(elapsed);
  for (const side of ["left", "right"]) {
    instance["_" + side + "Eye"].setAttribute("transform", `translate(${pose[side + "X"]} 126)`);
    const eye = instance["_" + side + "Base"];
    eye.setAttribute("rx", pose[side + "Width"] / 2);
    eye.setAttribute("ry", pose[side + "Height"] / 2);
    eye.setAttribute("opacity", "1");
    instance["_" + side + "InputBase"].setAttribute("opacity", "0");
  }
}

// src/boopface-waiting.js
var WAITING_CYCLE = 3200;
var WAVE_WAITING_CYCLE = 1100;
var WAVE_WAITING_REPEATS = 3;
var proto2 = boopface_extension_host_default.prototype;
var clamp012 = (value) => Math.max(0, Math.min(1, value));
var smooth2 = (value) => {
  const t = clamp012(value);
  return t * t * (3 - 2 * t);
};
var waitingDuration = (variant) => variant === "wave" ? WAVE_WAITING_CYCLE * WAVE_WAITING_REPEATS : variant === "wrap" ? WRAP_CYCLE : WAITING_CYCLE;
function dispatchWaitingState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", {
    detail: { state }
  }));
}
function readEyeY(eye) {
  const raw = eye?.getAttribute("transform") || "";
  const match = raw.match(/translate\(\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*\)/);
  return match ? Number(match[2]) : 126;
}
function setEyeOrbitTransform(eye, x, scaleX, scaleY) {
  if (!eye) return;
  const y = readEyeY(eye);
  eye.setAttribute(
    "transform",
    `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scaleX.toFixed(4)} ${scaleY.toFixed(4)})`
  );
}
async function enterWaiting(instance, continuous, source, options = {}) {
  const requested = options?.variant ?? "default";
  const variant = requested === "spin" ? "default" : requested;
  if (variant !== "default" && variant !== "wrap" && variant !== "wave") throw new TypeError(`Unknown waiting variant: ${requested}`);
  instance.noteActivity();
  instance._inputWanted = false;
  instance.reset();
  instance._waitingRequested = true;
  if (!await instance._prepareExpression({ normalizePose: true, duration: 120, pause: 0 })) return null;
  if (!instance._waitingRequested) return null;
  const token = instance._transitionToken;
  instance._expressionLock = true;
  instance._look.x = 0;
  instance._look.y = 0;
  instance._waitingFx = {
    start: performance.now(),
    duration: waitingDuration(variant),
    variant,
    continuous: continuous === true,
    source
  };
  dispatchWaitingState(instance, "waiting");
  return token;
}
proto2.waiting = async function(options = {}) {
  const token = await enterWaiting(this, false, "play", options);
  if (token == null) return;
  await this._wait(waitingDuration(options?.variant));
  if (token !== this._transitionToken || !this._waitingRequested) return;
  this._waitingRequested = false;
  this._waitingFx = null;
  this._releaseExpressionLock();
  dispatchWaitingState(this, "idle");
};
proto2.startWaiting = async function(options = {}) {
  await enterWaiting(this, true, "runtime", options);
  return this;
};
proto2.stopWaiting = function() {
  return this.reset();
};
function drawWaiting(now) {
  const fx = this._waitingFx;
  if (!fx) return;
  const elapsed = Math.max(0, now - fx.start);
  const phaseMs = fx.continuous ? elapsed % fx.duration : Math.min(fx.duration, elapsed);
  const t = clamp012(phaseMs / fx.duration);
  if (fx.variant === "wrap") {
    drawWrapWaiting(this, phaseMs);
    return;
  }
  if (fx.variant === "wave") {
    let amplitude = 10 * smooth2(elapsed / 140);
    if (!fx.continuous) amplitude *= smooth2((fx.duration - phaseMs) / 140);
    const angle2 = elapsed % WAVE_WAITING_CYCLE / WAVE_WAITING_CYCLE * Math.PI * 2;
    for (const [side, x, offset] of [["left", 86, 0], ["right", 154, 0.7]]) {
      this[`_${side}Base`].setAttribute("cx", "0");
      this[`_${side}Base`].setAttribute("cy", "0");
      this[`_${side}Base`].setAttribute("rx", "27");
      this[`_${side}Base`].setAttribute("ry", "29");
      this[`_${side}Eye`].setAttribute(
        "transform",
        `translate(${x} ${(126 + Math.sin(angle2 + offset) * amplitude).toFixed(2)})`
      );
    }
    return;
  }
  const angle = t * Math.PI * 4;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const leftX = 120 - 34 * cosA;
  const rightX = 120 + 34 * cosA;
  const foreshorten = 0.72 + 0.28 * Math.abs(cosA);
  const leftDepth = 1 + 0.08 * sinA;
  const rightDepth = 1 - 0.08 * sinA;
  setEyeOrbitTransform(this._leftEye, leftX, foreshorten * leftDepth, leftDepth);
  setEyeOrbitTransform(this._rightEye, rightX, foreshorten * rightDepth, rightDepth);
}
registerAvatarExtension({
  name: "waiting",
  actions: {
    waiting() {
      return this.waiting();
    },
    wait() {
      return this.waiting();
    },
    "waiting-wrap"() {
      return this.waiting({ variant: "wrap" });
    },
    "waiting-wave"() {
      return this.waiting({ variant: "wave" });
    }
  },
  beforePlay(action) {
    if (action === "waiting" || action === "wait" || action === "waiting-wrap" || action === "waiting-wave") return;
    this._waitingRequested = false;
    this._waitingFx = null;
  },
  reset() {
    this._waitingRequested = false;
    this._waitingFx = null;
  },
  draw: drawWaiting
});

// src/boopface-inspect.js
var proto3 = boopface_extension_host_default.prototype;
var clamp013 = (value) => Math.max(0, Math.min(1, value));
var lerp2 = (a, b, t) => a + (b - a) * t;
var smooth3 = (t) => {
  t = clamp013(t);
  return t * t * (3 - 2 * t);
};
var INSPECT_DEFAULTS = Object.freeze({
  aperture: 16,
  scanOffset: 16,
  prepPause: 120,
  close: 220,
  holdClosed: 880,
  down1: 400,
  holdDown1: 560,
  up1: 160,
  holdUp1: 580,
  center1: 140,
  holdCenter: 760,
  down2: 140,
  holdDown2: 620,
  up2: 180,
  holdUp2: 620,
  center2: 100,
  holdAfter: 940,
  open: 260
});
var INSPECT_BOUNDS = Object.freeze({
  aperture: [6, 40],
  scanOffset: [0, 24],
  prepPause: [0, 2400],
  close: [40, 2400],
  holdClosed: [0, 2400],
  down1: [40, 2400],
  holdDown1: [0, 2400],
  up1: [40, 2400],
  holdUp1: [0, 2400],
  center1: [40, 2400],
  holdCenter: [0, 2400],
  down2: [40, 2400],
  holdDown2: [0, 2400],
  up2: [40, 2400],
  holdUp2: [0, 2400],
  center2: [40, 2400],
  holdAfter: [0, 2400],
  open: [40, 2400]
});
var runtimeWindow2 = typeof window !== "undefined" ? window : null;
var inspectConfig = runtimeWindow2?.BoopFaceInspectConfig && typeof runtimeWindow2.BoopFaceInspectConfig === "object" ? runtimeWindow2.BoopFaceInspectConfig : {};
function normalizeConfigValue(key, value) {
  const fallback = INSPECT_DEFAULTS[key];
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  const [min, max] = INSPECT_BOUNDS[key];
  return Math.max(min, Math.min(max, numeric));
}
for (const key of Object.keys(INSPECT_DEFAULTS)) {
  inspectConfig[key] = normalizeConfigValue(key, inspectConfig[key]);
}
if (runtimeWindow2) {
  runtimeWindow2.BoopFaceInspectConfig = inspectConfig;
  runtimeWindow2.BoopFaceInspectDefaults = INSPECT_DEFAULTS;
}
function currentInspectConfig() {
  const config = {};
  for (const key of Object.keys(INSPECT_DEFAULTS)) {
    config[key] = normalizeConfigValue(key, inspectConfig[key]);
  }
  return config;
}
function dispatchInspectState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", {
    detail: { state }
  }));
}
function makeTimeline(config) {
  let cursor = 0;
  const phases = {};
  const add = (key) => {
    phases[`${key}Start`] = cursor;
    cursor += config[key];
    phases[`${key}End`] = cursor;
  };
  for (const key of [
    "close",
    "holdClosed",
    "down1",
    "holdDown1",
    "up1",
    "holdUp1",
    "center1",
    "holdCenter",
    "down2",
    "holdDown2",
    "up2",
    "holdUp2",
    "center2",
    "holdAfter",
    "open"
  ]) add(key);
  phases.duration = cursor;
  return phases;
}
function move(elapsed, start, end, from, to) {
  if (elapsed <= start) return from;
  if (elapsed >= end) return to;
  const span = Math.max(1, end - start);
  return lerp2(from, to, smooth3((elapsed - start) / span));
}
function verticalShift(elapsed, phases, offset) {
  if (elapsed < phases.down1Start) return 0;
  if (elapsed < phases.down1End) return move(elapsed, phases.down1Start, phases.down1End, 0, offset);
  if (elapsed < phases.holdDown1End) return offset;
  if (elapsed < phases.up1End) return move(elapsed, phases.up1Start, phases.up1End, offset, -offset);
  if (elapsed < phases.holdUp1End) return -offset;
  if (elapsed < phases.center1End) return move(elapsed, phases.center1Start, phases.center1End, -offset, 0);
  if (elapsed < phases.holdCenterEnd) return 0;
  if (elapsed < phases.down2End) return move(elapsed, phases.down2Start, phases.down2End, 0, offset);
  if (elapsed < phases.holdDown2End) return offset;
  if (elapsed < phases.up2End) return move(elapsed, phases.up2Start, phases.up2End, offset, 0);
  return 0;
}
function animateInspectHead(instance, phases) {
  if (!instance._headMotion?.animate) return;
  const token = instance._transitionToken;
  const start = phases.down1Start;
  const end = phases.center1End;
  const duration = Math.max(1, end - start);
  const offset = (time) => Math.max(0, Math.min(1, (time - start) / duration));
  instance._headMotion.style.transformBox = "view-box";
  instance._headMotion.style.transformOrigin = "120px 120px";
  const anim = instance._headMotion.animate([
    { transform: "translateY(0px)", offset: 0, easing: "cubic-bezier(.38,0,.25,1)" },
    { transform: "translateY(5px)", offset: offset(phases.down1End) },
    { transform: "translateY(5px)", offset: offset(phases.holdDown1End), easing: "cubic-bezier(.35,0,.22,1)" },
    { transform: "translateY(-4px)", offset: offset(phases.up1End) },
    { transform: "translateY(-4px)", offset: offset(phases.holdUp1End), easing: "cubic-bezier(.35,0,.22,1)" },
    { transform: "translateY(0px)", offset: 1 }
  ], {
    duration,
    delay: start,
    easing: "linear",
    fill: "forwards"
  });
  anim.onfinish = () => {
    if (token === instance._transitionToken) instance._headMotion.style.transform = "translateY(0px)";
  };
}
proto3.inspect = async function() {
  this.noteActivity();
  this._inputWanted = false;
  const config = currentInspectConfig();
  this.reset();
  if (!await this._prepareExpression({ normalizePose: true, duration: 160, pause: config.prepPause })) return;
  const token = this._transitionToken;
  this._expressionLock = true;
  this._look.x = 0;
  this._look.y = 0;
  const phases = makeTimeline(config);
  this._inspectFx = { start: performance.now(), duration: phases.duration, config, phases };
  dispatchInspectState(this, "inspect");
  animateInspectHead(this, phases);
  await this._wait(phases.duration + 30);
  if (token !== this._transitionToken) return;
  this._inspectFx = null;
  this._look.x = 0;
  this._look.y = 0;
  this._releaseExpressionLock();
  dispatchInspectState(this, "idle");
};
function drawInspect(now) {
  const fx = this._inspectFx;
  if (!fx) return;
  const config = fx.config || currentInspectConfig();
  const phases = fx.phases || makeTimeline(config);
  const elapsed = Math.max(0, Math.min(phases.duration, now - fx.start));
  let lidBlend = 1;
  if (elapsed < phases.closeEnd) {
    lidBlend = smooth3(elapsed / Math.max(1, config.close));
  } else if (elapsed >= phases.openStart) {
    lidBlend = 1 - smooth3((elapsed - phases.openStart) / Math.max(1, config.open));
  }
  const yShift = verticalShift(elapsed, phases, config.scanOffset);
  this._leftEye.setAttribute("transform", `translate(86 ${(126 + yShift).toFixed(2)}) scale(1 1)`);
  this._rightEye.setAttribute("transform", `translate(154 ${(126 + yShift).toFixed(2)}) scale(1 1)`);
  const apertureHalf = config.aperture / 2;
  const topEdge = lerp2(-36, -apertureHalf, lidBlend);
  const bottomEdge = lerp2(36, apertureHalf, lidBlend);
  for (const top of [this._leftTop, this._rightTop]) {
    top.setAttribute("y", (topEdge - 90).toFixed(2));
    top.setAttribute("height", "90");
    top.setAttribute("transform", `rotate(0 0 ${topEdge.toFixed(2)})`);
  }
  for (const bottom of [this._leftBottom, this._rightBottom]) {
    bottom.setAttribute("y", bottomEdge.toFixed(2));
    bottom.setAttribute("height", "90");
    bottom.setAttribute("transform", `rotate(0 0 ${bottomEdge.toFixed(2)})`);
  }
}
registerAvatarExtension({
  name: "inspect",
  actions: {
    inspect() {
      return this.inspect();
    },
    verify() {
      return this.inspect();
    },
    review() {
      return this.inspect();
    }
  },
  beforePlay(action) {
    if (action === "inspect" || action === "verify" || action === "review") return;
    this._inspectFx = null;
  },
  reset() {
    this._inspectFx = null;
  },
  draw: drawInspect
});

// src/boopface-failure.js
var proto4 = boopface_extension_host_default.prototype;
var FAILURE_HEAD_DROP = 5.5;
var FAILURE_EYE_DROP = 4.8;
function dispatchFailureState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", {
    detail: { state }
  }));
}
function animateFailureHead(instance, frames, duration) {
  if (!instance._headMotion?.animate) return null;
  const token = instance._transitionToken;
  instance._headMotion.style.transformBox = "view-box";
  instance._headMotion.style.transformOrigin = "120px 120px";
  const anim = instance._headMotion.animate(frames, {
    duration,
    easing: "cubic-bezier(.32,0,.24,1)",
    fill: "forwards"
  });
  anim.onfinish = () => {
    if (token === instance._transitionToken) {
      instance._headMotion.style.transform = frames[frames.length - 1].transform || "";
    }
  };
  return anim;
}
function smooth012(t) {
  t = Math.max(0, Math.min(1, t));
  return t * t * (3 - 2 * t);
}
function failureEyeDrop(fx, now) {
  const elapsed = Math.max(0, now - fx.start);
  if (elapsed < fx.headDown) {
    return FAILURE_EYE_DROP * smooth012(elapsed / Math.max(1, fx.headDown));
  }
  if (elapsed < fx.headDown + fx.hold) return FAILURE_EYE_DROP;
  const recoverElapsed = elapsed - fx.headDown - fx.hold;
  if (recoverElapsed < fx.recover) {
    return FAILURE_EYE_DROP * (1 - smooth012(recoverElapsed / Math.max(1, fx.recover)));
  }
  return 0;
}
function addEyeDrop(eye, amount) {
  if (!eye || Math.abs(amount) < 1e-3) return;
  const current = eye.getAttribute("transform") || "";
  eye.setAttribute("transform", `${current} translate(0 ${amount.toFixed(2)})`);
}
proto4.failure = async function() {
  this.noteActivity();
  this._inputWanted = false;
  this._failureFx = null;
  this.reset();
  if (!await this._prepareExpression({ normalizePose: true, duration: 180, pause: 260 })) return;
  const token = this._transitionToken;
  const eyeIn = 320;
  this.setState("sad", { duration: eyeIn, keepGazeLock: true });
  dispatchFailureState(this, "failure");
  await this._wait(eyeIn);
  if (token !== this._transitionToken || this._state !== "sad") return;
  const headDown = 720;
  const loweredHold = 720;
  const recover = 520;
  this._failureFx = {
    start: performance.now(),
    headDown,
    hold: loweredHold,
    recover
  };
  animateFailureHead(this, [
    { transform: "translateY(0px)" },
    { transform: `translateY(${FAILURE_HEAD_DROP}px)` }
  ], headDown);
  await this._wait(headDown);
  if (token !== this._transitionToken) return;
  await this._wait(loweredHold);
  if (token !== this._transitionToken) return;
  animateFailureHead(this, [
    { transform: `translateY(${FAILURE_HEAD_DROP}px)` },
    { transform: "translateY(0px)" }
  ], recover);
  if (this._state === "sad") await this._returnToIdle(recover);
  if (token !== this._transitionToken) return;
  this._failureFx = null;
};
function drawFailure(now) {
  const fx = this._failureFx;
  if (!fx) return;
  const drop = failureEyeDrop(fx, now);
  addEyeDrop(this._leftEye, drop);
  addEyeDrop(this._rightEye, drop);
}
registerAvatarExtension({
  name: "failure",
  actions: {
    failure() {
      return this.failure();
    },
    failed() {
      return this.failure();
    },
    fail() {
      return this.failure();
    }
  },
  beforePlay(action) {
    if (action === "failure" || action === "failed" || action === "fail") return;
    this._failureFx = null;
  },
  reset() {
    this._failureFx = null;
  },
  draw: drawFailure
});

// src/boopface-love.js
var proto5 = boopface_extension_host_default.prototype;
var clamp014 = (value) => Math.max(0, Math.min(1, value));
var lerp3 = (a, b, t) => a + (b - a) * t;
var smooth4 = (t) => {
  t = clamp014(t);
  return t * t * (3 - 2 * t);
};
var LOVE_DEFAULTS = Object.freeze({
  rx: 28,
  ry: 43,
  tilt: 42,
  cross: 13,
  centerY: 126,
  pulse: 0.155,
  prep: 120,
  morphIn: 240,
  beat: 760,
  beats: 3,
  morphOut: 360,
  swayAngle: 0,
  swayLift: 2
});
var LOVE_BOUNDS = Object.freeze({
  rx: [10, 50],
  ry: [20, 70],
  tilt: [0, 60],
  cross: [-10, 20],
  centerY: [90, 150],
  pulse: [0, 0.3],
  prep: [0, 1200],
  morphIn: [40, 1500],
  beat: [200, 2e3],
  beats: [1, 60],
  morphOut: [40, 1500],
  swayAngle: [0, 8],
  swayLift: [0, 8]
});
var runtimeWindow3 = typeof window !== "undefined" ? window : null;
var loveConfig = runtimeWindow3?.BoopFaceLoveConfig && typeof runtimeWindow3.BoopFaceLoveConfig === "object" ? runtimeWindow3.BoopFaceLoveConfig : {};
function normalizeConfigValue2(key, value) {
  const fallback = LOVE_DEFAULTS[key];
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  const [min, max] = LOVE_BOUNDS[key];
  return Math.max(min, Math.min(max, numeric));
}
if (runtimeWindow3) {
  runtimeWindow3.BoopFaceLoveConfig = loveConfig;
  runtimeWindow3.BoopFaceLoveDefaults = LOVE_DEFAULTS;
  runtimeWindow3.BoopFaceLoveBounds = LOVE_BOUNDS;
}
function currentLoveConfig() {
  const config = {};
  for (const key of Object.keys(LOVE_DEFAULTS)) config[key] = normalizeConfigValue2(key, loveConfig[key]);
  config.beats = Math.round(config.beats);
  return config;
}
function loveDuration(config) {
  return config.morphIn + config.beat * config.beats + config.morphOut;
}
function reducedMotion(instance) {
  const requested = String(instance.getAttribute("motion") || "auto").trim().toLowerCase();
  if (requested === "reduce") return true;
  if (requested === "full") return false;
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function dispatchLoveState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", { detail: { state } }));
}
function animateLoveHead(instance, config, duration, elapsed = 0) {
  if (!instance._headMotion?.animate) return;
  const token = instance._transitionToken;
  const { swayAngle, swayLift } = config;
  instance._headMotion.style.transformBox = "view-box";
  instance._headMotion.style.transformOrigin = "120px 120px";
  const anim = instance._headMotion.animate([
    { transform: "translateY(0px) rotate(0deg)", offset: 0, easing: "cubic-bezier(.38,0,.25,1)" },
    { transform: `translateY(${-swayLift}px) rotate(${-swayAngle}deg)`, offset: 0.3, easing: "cubic-bezier(.35,0,.22,1)" },
    { transform: `translateY(${-swayLift / 2}px) rotate(${swayAngle}deg)`, offset: 0.68, easing: "cubic-bezier(.35,0,.22,1)" },
    { transform: "translateY(0px) rotate(0deg)", offset: 1 }
  ], { duration, delay: -elapsed, easing: "linear", fill: "forwards" });
  anim.onfinish = () => {
    if (token === instance._transitionToken) instance._headMotion.style.transform = "translateY(0px)";
  };
}
proto5.love = async function() {
  this.noteActivity();
  this._inputWanted = false;
  const config = currentLoveConfig();
  this.reset();
  if (!await this._prepareExpression({ normalizePose: true, duration: 160, pause: config.prep })) return;
  const token = this._transitionToken;
  this._expressionLock = true;
  this._look.x = 0;
  this._look.y = 0;
  const duration = loveDuration(config);
  this._loveFx = { start: performance.now(), duration, timing: config, headStarted: false };
  dispatchLoveState(this, "love");
  if (!reducedMotion(this)) {
    this._loveFx.headStarted = true;
    animateLoveHead(this, config, duration);
  }
  await this._wait(duration + 30);
  if (token !== this._transitionToken) return;
  this._loveFx = null;
  this._look.x = 0;
  this._look.y = 0;
  this._releaseExpressionLock();
  dispatchLoveState(this, "idle");
};
function drawLove(now) {
  const fx = this._loveFx;
  if (!fx) return;
  const timing = fx.timing;
  const shape = currentLoveConfig();
  const elapsed = Math.max(0, Math.min(fx.duration, now - fx.start));
  const holdEnd = timing.morphIn + timing.beat * timing.beats;
  const reduced = reducedMotion(this);
  if (!reduced && !fx.headStarted) {
    fx.headStarted = true;
    animateLoveHead(this, timing, fx.duration, elapsed);
  }
  let morph = 1;
  if (reduced) morph = 1;
  else if (elapsed < timing.morphIn) morph = smooth4(elapsed / timing.morphIn);
  else if (elapsed > holdEnd) morph = 1 - smooth4((elapsed - holdEnd) / timing.morphOut);
  let pulse = 0;
  if (!reduced && elapsed >= timing.morphIn && elapsed <= holdEnd) {
    const phase = (elapsed - timing.morphIn) % timing.beat / timing.beat;
    const swell = (centre, width) => Math.max(0, 1 - Math.abs(phase - centre) / width);
    pulse = Math.max(smooth4(swell(0.12, 0.12)), 0.6 * smooth4(swell(0.36, 0.12)));
  }
  const scale = 1 + shape.pulse * pulse;
  const tiltRad = shape.tilt * Math.PI / 180;
  const baseY = shape.centerY + (shape.ry - 3) * Math.cos(tiltRad);
  const beat = `translate(120 ${shape.centerY}) scale(${scale.toFixed(3)}) translate(-120 -${shape.centerY})`;
  const eyes = [
    [this._leftEye, this._leftBase, this._leftTop, this._leftBottom, 86, -1],
    [this._rightEye, this._rightBase, this._rightTop, this._rightBottom, 154, 1]
  ];
  for (const [eye, base, top, bottom, restX, side] of eyes) {
    const x = lerp3(restX, 120 - side * shape.cross, morph);
    const y = lerp3(126, baseY, morph);
    const tilt = side * shape.tilt * morph;
    eye.setAttribute("transform", `${beat} translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt.toFixed(2)})`);
    base.setAttribute("cx", "0");
    base.setAttribute("cy", lerp3(0, -(shape.ry - 3), morph).toFixed(2));
    base.setAttribute("rx", lerp3(27, shape.rx, morph).toFixed(2));
    base.setAttribute("ry", lerp3(29, shape.ry, morph).toFixed(2));
    base.setAttribute("opacity", "1");
    const topY = lerp3(-36, -150, morph);
    const bottomY = lerp3(36, 150, morph);
    top.setAttribute("y", (topY - 90).toFixed(2));
    top.setAttribute("height", "90");
    top.setAttribute("transform", `rotate(0 0 ${topY.toFixed(2)})`);
    bottom.setAttribute("y", bottomY.toFixed(2));
    bottom.setAttribute("height", "90");
    bottom.setAttribute("transform", `rotate(0 0 ${bottomY.toFixed(2)})`);
  }
}
registerAvatarExtension({
  name: "love",
  actions: {
    love() {
      return this.love();
    }
  },
  beforePlay(action) {
    if (action === "love") return;
    this._loveFx = null;
  },
  reset() {
    this._loveFx = null;
  },
  draw: drawLove
});

// src/boopface-random.js
var proto6 = boopface_extension_host_default.prototype;
var clamp015 = (value) => Math.max(0, Math.min(1, value));
var smooth5 = (t) => {
  t = clamp015(t);
  return t * t * (3 - 2 * t);
};
var RANDOM_DEFAULTS = Object.freeze({
  radius: 50,
  gap: 0,
  squeeze: 12.5,
  speed: 0.6,
  ramp: 220,
  spin: 1e3,
  stagger: 420,
  slowDist: 40,
  overshoot: 8,
  bouncePeriod: 200,
  damping: 0.3,
  prep: 120
});
var RANDOM_BOUNDS = Object.freeze({
  radius: [50, 100],
  gap: [0, 200],
  squeeze: [0, 30],
  speed: [0.15, 1.6],
  ramp: [40, 800],
  spin: [100, 4e3],
  stagger: [0, 1500],
  slowDist: [40, 400],
  overshoot: [0, 40],
  bouncePeriod: [120, 800],
  damping: [0.1, 0.9],
  prep: [0, 1200]
});
var runtimeWindow4 = typeof window !== "undefined" ? window : null;
var randomConfig = runtimeWindow4?.BoopFaceRandomConfig && typeof runtimeWindow4.BoopFaceRandomConfig === "object" ? runtimeWindow4.BoopFaceRandomConfig : {};
function normalizeConfigValue3(key, value) {
  const fallback = RANDOM_DEFAULTS[key];
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  const [min, max] = RANDOM_BOUNDS[key];
  return Math.max(min, Math.min(max, numeric));
}
if (runtimeWindow4) {
  runtimeWindow4.BoopFaceRandomConfig = randomConfig;
  runtimeWindow4.BoopFaceRandomDefaults = RANDOM_DEFAULTS;
  runtimeWindow4.BoopFaceRandomBounds = RANDOM_BOUNDS;
}
function currentRandomConfig() {
  const config = {};
  for (const key of Object.keys(RANDOM_DEFAULTS)) config[key] = normalizeConfigValue3(key, randomConfig[key]);
  return config;
}
function planReel(config, slowAt) {
  const { speed: v, ramp, period: P, slowDist: L, overshoot: O, bouncePeriod, damping: zeta } = config;
  const spinPos = (t) => t < ramp ? v * t * t / (2 * ramp) : v * (t - ramp / 2);
  const rampEnd = v * ramp / 2;
  let n = Math.max(1, Math.round((spinPos(slowAt) + L - O) / P));
  while (n * P + O - L < rampEnd) n += 1;
  const target = n * P;
  const pStop = target + O - L;
  const tStop = pStop / v + ramp / 2;
  const D = 2 * L / v;
  const wd = 2 * Math.PI / bouncePeriod;
  const w = wd / Math.sqrt(1 - zeta * zeta);
  const decay = zeta * w;
  const bounceLength = O > 0.1 ? Math.log(O / 0.1) / decay : 0;
  const tLand = tStop + D;
  const tEnd = tLand + bounceLength;
  const position = (t) => {
    if (t < tStop) return spinPos(t);
    if (t < tLand) {
      const u = (t - tStop) / D;
      const h10 = u * u * u - 2 * u * u + u;
      const h01 = -2 * u * u * u + 3 * u * u;
      return pStop + L * (2 * h10 + h01);
    }
    if (t >= tEnd) return target;
    const tau = t - tLand;
    return target + O * Math.exp(-decay * tau) * (Math.cos(wd * tau) + decay / wd * Math.sin(wd * tau));
  };
  return { position, tEnd, tStop, tLand, period: P };
}
function reducedMotion2(instance) {
  const requested = String(instance.getAttribute("motion") || "auto").trim().toLowerCase();
  if (requested === "reduce") return true;
  if (requested === "full") return false;
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function dispatchRandomState(instance, state) {
  instance.dispatchEvent(new CustomEvent("face-state", { detail: { state } }));
}
function buildRandomFx(config, start, extra = {}) {
  const period = Math.PI * config.radius + config.gap;
  const reel = { ...config, period };
  const plans = [planReel(reel, config.spin), planReel(reel, config.spin + config.stagger)];
  return {
    start,
    duration: Math.max(plans[0].tEnd, plans[1].tEnd),
    plans,
    period,
    radius: config.radius,
    squeeze: config.squeeze,
    ...extra
  };
}
proto6._previewRandom = function(elapsed) {
  if (elapsed === null) {
    if (this._randomFx?.preview) {
      this._randomFx = null;
      this._releaseExpressionLock();
      dispatchRandomState(this, "idle");
    }
    return 0;
  }
  if (!this._randomFx?.preview) {
    this.reset();
    this._expressionLock = true;
    this._look.x = 0;
    this._look.y = 0;
    dispatchRandomState(this, "random");
  }
  this._randomFx = buildRandomFx(currentRandomConfig(), 0, { preview: true, frozenAt: elapsed });
  this._resumeFrames?.();
  return this._randomFx.duration;
};
proto6.random = async function() {
  this.noteActivity();
  this._inputWanted = false;
  const config = currentRandomConfig();
  this.reset();
  if (!await this._prepareExpression({ normalizePose: true, duration: 160, pause: config.prep })) return;
  const token = this._transitionToken;
  this._expressionLock = true;
  this._look.x = 0;
  this._look.y = 0;
  this._randomFx = buildRandomFx(config, performance.now());
  const duration = this._randomFx.duration;
  dispatchRandomState(this, "random");
  await this._wait(duration + 30);
  if (token !== this._transitionToken) return;
  this._randomFx = null;
  this._look.x = 0;
  this._look.y = 0;
  this._releaseExpressionLock();
  dispatchRandomState(this, "idle");
};
function drawRandom(now) {
  const fx = this._randomFx;
  if (!fx) return;
  const elapsed = fx.frozenAt ?? Math.max(0, now - fx.start);
  const reduced = fx.preview ? false : reducedMotion2(this);
  const { period: P, radius: R2, squeeze } = fx;
  const half = Math.PI * R2 / 2;
  fx.plans.forEach((plan, index) => {
    if (elapsed >= plan.tEnd) return;
    const base = index === 0 ? this._leftBase : this._rightBase;
    const top = index === 0 ? this._leftTop : this._rightTop;
    const bottom = index === 0 ? this._leftBottom : this._rightBottom;
    const position = reduced ? P * 0.3 : plan.position(elapsed);
    let offset = (position % P + P) % P;
    if (offset > P / 2) offset -= P;
    const angle = Math.abs(offset) < half ? offset / R2 : Math.sign(offset) * Math.PI / 2;
    const front = Math.abs(offset) < half ? Math.cos(angle) : 0;
    const side = 1 - front;
    const width = 54 - squeeze * smooth5(side);
    const y = R2 * Math.sin(angle) + Math.sign(angle) * 6 * side ** 3;
    base.setAttribute("cx", "0");
    base.setAttribute("cy", y.toFixed(2));
    base.setAttribute("rx", (width / 2).toFixed(2));
    base.setAttribute("ry", (29 * front).toFixed(2));
    base.setAttribute("opacity", "1");
    top.setAttribute("y", "-240");
    top.setAttribute("height", "90");
    top.setAttribute("transform", "rotate(0 0 -150)");
    bottom.setAttribute("y", "150");
    bottom.setAttribute("height", "90");
    bottom.setAttribute("transform", "rotate(0 0 150)");
  });
}
registerAvatarExtension({
  name: "random",
  actions: {
    random() {
      return this.random();
    },
    slot() {
      return this.random();
    }
  },
  beforePlay(action) {
    if (action === "random" || action === "slot") return;
    this._randomFx = null;
  },
  reset() {
    this._randomFx = null;
  },
  draw: drawRandom
});

// src/boopface-version.js
var VERSION = "0.9.3-cardinal.1";

// src/boopface-head-roundness.js
var proto7 = boopface_extension_host_default.prototype;
var DEFAULT_ROUNDNESS = 50;
function clamp2(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function ensureDefaultGeometry(instance) {
  if (!instance?._headShape || !instance._baseHeadPoints?.length) return false;
  if (instance._headRoundnessDefaultPoints?.length) return true;
  let points = instance._baseHeadPoints.map((point) => ({ x: point.x, y: point.y }));
  if (!instance._headFlattenedR32) {
    points = flattenHeadPoints(points);
    instance._headFlattenedR32 = true;
    instance._baseHeadPoints = points.map((point) => ({ ...point }));
    instance._baseHeadPathD = instance._pointsToPath(points);
    instance._headShape.setAttribute("d", instance._baseHeadPathD);
  }
  instance._headRoundnessDefaultPoints = instance._baseHeadPoints.map((point) => ({ x: point.x, y: point.y }));
  instance._headRoundness = DEFAULT_ROUNDNESS;
  return true;
}
function superellipsePoint(angle, cx, cy, halfW, halfH, exponent) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const xTerm = Math.pow(Math.abs(cos) / Math.max(1e-3, halfW), exponent);
  const yTerm = Math.pow(Math.abs(sin) / Math.max(1e-3, halfH), exponent);
  const denom = Math.pow(xTerm + yTerm, 1 / exponent);
  const radius = denom > 0 ? 1 / denom : 0;
  return { x: cx + cos * radius, y: cy + sin * radius };
}
function targetShape(points, exponent) {
  const minX = Math.min(...points.map((point) => point.x));
  const maxX = Math.max(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  const maxY = Math.max(...points.map((point) => point.y));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const halfW = (maxX - minX) / 2;
  const halfH = (maxY - minY) / 2;
  return points.map((point) => {
    const angle = Math.atan2(point.y - cy, point.x - cx);
    return superellipsePoint(angle, cx, cy, halfW, halfH, exponent);
  });
}
function mixPoints(from, to, amount) {
  const t = clamp2(amount, 0, 1);
  return from.map((point, index) => ({
    x: point.x + (to[index].x - point.x) * t,
    y: point.y + (to[index].y - point.y) * t
  }));
}
proto7.setHeadRoundness = function(value = DEFAULT_ROUNDNESS) {
  if (!ensureDefaultGeometry(this)) return this;
  const roundness = clamp2(Number(value) || 0, 0, 100);
  const baseline = this._headRoundnessDefaultPoints;
  let points = baseline.map((point) => ({ ...point }));
  if (roundness < DEFAULT_ROUNDNESS) {
    const squarer = targetShape(baseline, 10);
    points = mixPoints(baseline, squarer, (DEFAULT_ROUNDNESS - roundness) / DEFAULT_ROUNDNESS);
  } else if (roundness > DEFAULT_ROUNDNESS) {
    const rounder = targetShape(baseline, 2.2);
    points = mixPoints(baseline, rounder, (roundness - DEFAULT_ROUNDNESS) / DEFAULT_ROUNDNESS);
  }
  this._headRoundness = roundness;
  this._baseHeadPoints = points;
  this._baseHeadPathD = this._pointsToPath(points);
  if (this._dragJelly?.active || this._dragJelly?.returning) this._applyHeadDeform?.();
  else this._headShape.setAttribute("d", this._baseHeadPathD);
  this.dispatchEvent(new CustomEvent("head-roundness-change", {
    detail: { value: roundness, version: VERSION }
  }));
  return this;
};
proto7.getHeadRoundness = function() {
  return Number.isFinite(this._headRoundness) ? this._headRoundness : DEFAULT_ROUNDNESS;
};
if (typeof window !== "undefined") {
  window.BoopFaceVersion = VERSION;
  window.BoopFaceHeadRoundnessDefault = DEFAULT_ROUNDNESS;
}

// src/boopface-gestures.js
var proto8 = boopface_extension_host_default.prototype;
var clamp3 = (v, a, b) => Math.max(a, Math.min(b, v));
var disabled = (face, key) => face.getAttribute(key) === "false";
var emit = (face, state) => face.dispatchEvent(new CustomEvent("face-state", { detail: { state } }));
var ANTENNA_GAZE_REACH = 0.6;
var gazeTarget = (box, event) => {
  const x = (event.clientX - box.left - box.width / 2) * 0.42, y = (event.clientY - box.top - box.height / 2) * 0.38;
  const k = Math.min(1, ANTENNA_GAZE_REACH / (Math.hypot(x / 48, y / 34) || 1));
  return { x: x * k, y: y * k };
};
var SQUEEZE_HOLD_SECONDS = 0.14;
function restore(face) {
  face._headMotion.style.transform = "";
  face._headMotion.removeAttribute("transform");
  face._dragMotion.style.transform = "";
  face._dragMotion.style.transformOrigin = "";
  face._headShape.setAttribute("d", face._baseHeadPathD);
  face._antennaDot?.removeAttribute("transform");
  if (face._antennaSpring) face._antennaSpring.initialized = false;
  face._releaseExpressionLock();
}
proto8._cancelGesture = function(silent = false) {
  const fx = this._gestureFx;
  if (!fx) return;
  this._gestureFx = null;
  try {
    if (fx.pointerId != null && this.hasPointerCapture(fx.pointerId)) this.releasePointerCapture(fx.pointerId);
  } catch (_) {
  }
  if (!fx.committed) return;
  restore(this);
  this._endGestureAction?.("cancel", false, silent);
};
function commit(face, s, look = null) {
  if (s.committed || face._gestureFx !== s) return false;
  face._gestureFx = null;
  face.reset();
  face._gestureFx = s;
  s.committed = true;
  face.noteActivity(false);
  face._expressionLock = true;
  if (look) {
    face._look.x = look.x;
    face._look.y = look.y;
  }
  face._beginGestureAction?.(s.kind);
  emit(face, s.kind);
  face._resumeFrames();
  return true;
}
proto8.setPressSqueeze = function(enabled = true) {
  this.setAttribute("press-squeeze", String(Boolean(enabled)));
  if (!enabled && this._gestureFx?.kind === "squeeze") this._cancelGesture();
  return this;
};
var warnedAntennaFlash = false;
proto8.setAntennaFlash = function() {
  if (!warnedAntennaFlash) {
    warnedAntennaFlash = true;
    console.warn("boopface: setAntennaFlash() was removed in 0.6 and does nothing. It will be deleted in 1.0.");
  }
  return this;
};
proto8.setAntennaDrag = function(enabled = true) {
  this.setAttribute("antenna-drag", String(Boolean(enabled)));
  if (!enabled && this._gestureFx?.kind === "antenna-drag") this._cancelGesture();
  return this;
};
proto8._startGesture = function(event) {
  if (event.button !== 0 || event.isPrimary === false || this._gestureFx?.held) return false;
  const box = this.getBoundingClientRect(), dot = this._antennaDot;
  const x = (event.clientX - box.left) / box.width - 0.5, y = (event.clientY - box.top) / box.height - 0.5;
  const r = dot?.getBoundingClientRect(), radius = r ? Math.max(10, Math.max(r.width, r.height) / 2 + 3) : 0;
  const onAntenna = r && Number(dot.getAttribute("opacity") ?? 1) > 0.01 && Math.hypot(event.clientX - r.left - r.width / 2, event.clientY - r.top - r.height / 2) <= radius;
  const kind = onAntenna && !disabled(this, "antenna-drag") ? "antenna-drag" : !onAntenna && event.pointerType !== "touch" && !disabled(this, "press-squeeze") && x * x + y * y <= 0.32 * 0.32 ? "squeeze" : null;
  if (!kind) return false;
  event.preventDefault();
  const home = { x: Number(dot?.getAttribute("cx") ?? 120), y: Number(dot?.getAttribute("cy") ?? 12) };
  const gaze = kind === "antenna-drag" ? gazeTarget(box, event) : null;
  const currentLook = gaze ? { ...this._look } : null;
  this._gestureFx = {
    kind,
    held: true,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    pointerType: event.pointerType,
    size: Math.max(1, box.width),
    threshold: clamp3(box.width * 0.4, 24, 46),
    home,
    start: performance.now(),
    last: performance.now(),
    age: 0,
    releaseAge: 0,
    maxDist: 0,
    react: false,
    committed: false,
    gazeX: gaze?.x ?? 0,
    gazeY: gaze?.y ?? 0,
    q: 0,
    v: 0,
    pressure: 0,
    apex: 0,
    releaseDepth: 1,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    hx: 0,
    hy: 0,
    hvx: 0,
    hvy: 0,
    tx: 0,
    ty: 0
  };
  try {
    this.setPointerCapture(event.pointerId);
  } catch (_) {
  }
  if (kind === "antenna-drag") commit(this, this._gestureFx, currentLook);
  this._resumeFrames();
  return true;
};
proto8._moveGesture = function(event) {
  const s = this._gestureFx;
  if (!s?.held || s.pointerId !== event.pointerId) return;
  if (s.kind === "antenna-drag") {
    const gaze = gazeTarget(this.getBoundingClientRect(), event);
    s.gazeX = gaze.x;
    s.gazeY = gaze.y;
  }
  const dx = event.clientX - s.startX, dy = event.clientY - s.startY, dist = Math.hypot(dx, dy);
  s.maxDist = Math.max(s.maxDist, dist);
  if (s.kind === "squeeze" && dist > 4) {
    this._cancelGesture(true);
    this._startHeadDragFromGesture?.(event, s);
    return;
  }
  if (dist > 2.5) this._suppressClick = true;
  const gain = dist > s.threshold * 0.6 ? 0.24 : 0.19, scale = 240 / s.size;
  s.tx = clamp3(dx * scale * gain, -25, 25);
  s.ty = clamp3(dy * scale * gain, -25, 25);
  this._runtimeVisualDirty = true;
  this._resumeFrames();
};
proto8._endGesture = function(event) {
  const s = this._gestureFx;
  if (!s?.held || s.pointerId !== event.pointerId) return;
  if (event.type === "pointercancel") {
    this._cancelGesture();
    return;
  }
  if (!s.committed) {
    this._cancelGesture(true);
    return;
  }
  s.held = false;
  s.releaseAge = 0;
  s.react = s.kind === "antenna-drag" && s.maxDist > 2.5;
  s.releaseDepth = Math.min(1, Math.abs(s.q));
  const id = s.pointerId;
  s.pointerId = null;
  try {
    if (this.hasPointerCapture(id)) this.releasePointerCapture(id);
  } catch (_) {
  }
  if (s.kind === "squeeze" && s.age > 0.15) this._suppressClick = true;
  this._runtimeVisualDirty = true;
  this._resumeFrames();
};
function finish(face, s) {
  face._gestureFx = null;
  restore(face);
  emit(face, "idle");
  face._endGestureAction?.("end", s.react);
}
function drawSqueeze(face, s, dt, reduced) {
  if (reduced) {
    s.q = s.held ? 1 : 0;
    s.v = 0;
  } else {
    const omega = 6 / 0.57, k = s.held ? omega * omega : 190, d = s.held ? 2 * omega : 9, oldV = s.v;
    for (let remaining = dt; remaining > 0; ) {
      const h = Math.min(1 / 240, remaining);
      remaining -= h;
      s.v += ((s.held ? 1 : 0) - s.q) * k * h - s.v * d * h;
      s.q += s.v * h;
    }
    if (!s.held && !s.apex && oldV < 0 && s.v >= 0 && s.q < 0) s.apex = s.age;
  }
  const pressure = s.held ? clamp3((s.q - 0.94) / 0.06, 0, 1) : s.pressure * Math.exp(-s.releaseAge * 20);
  if (s.held) s.pressure = pressure;
  const phase = s.age * 2 * Math.PI, jitter = reduced ? 0 : 2 * pressure;
  const ripple = s.apex ? 0.012 * Math.exp(-(s.age - s.apex) * 12) * Math.sin((s.age - s.apex) * 72) * s.releaseDepth : 0;
  const jelly = jitter * 5e-3 * Math.sin(phase * 11) + ripple, scale = 1 - 0.29 * s.q;
  face._headFollow.setAttribute("transform", "");
  face._headMotion.style.transform = `translate(${jitter * (0.7 * Math.sin(phase * 13) + 0.3 * Math.sin(phase * 19))}px,${jitter * 0.45 * Math.sin(phase * 17)}px) scale(${scale + jelly},${scale - jelly})`;
  for (const [side, home, delta] of [["left", 86, 24], ["right", 154, -24]]) {
    face["_" + side + "Eye"].setAttribute("transform", `translate(${home + delta * s.q} 126)`);
    const eye = face["_" + side + "Base"];
    eye.setAttribute("rx", Math.max(0, 54 - 31 * s.q) / 2);
    eye.setAttribute("ry", Math.max(0.1, 58 - 20 * s.q) / 2);
    eye.setAttribute("opacity", "1");
    face["_" + side + "InputBase"].setAttribute("opacity", "0");
    face["_" + side + "Top"].setAttribute("y", "-126");
    face["_" + side + "Top"].setAttribute("height", "90");
    face["_" + side + "Bottom"].setAttribute("y", "36");
  }
  if (face._antennaDot) {
    face._antennaDot.setAttribute("cx", s.home.x + jitter * 0.6 * Math.sin(phase * 11 - 0.5));
    face._antennaDot.setAttribute("cy", s.home.y + (1 - scale + jelly) * 78 - s.v * 0.5);
  }
  return !s.held && (reduced || s.releaseAge > 0.35 && Math.abs(s.q) < 15e-4 && Math.abs(s.v) < 0.018);
}
function drawAntennaDrag(face, s, dt, reduced) {
  const settle = clamp3((s.releaseAge - 0.45) / 0.35, 0, 1);
  if (reduced) {
    s.x = s.held ? s.tx : 0;
    s.y = s.held ? s.ty : 0;
    s.hx = s.x * 0.45;
    s.hy = s.y * 0.45;
  } else for (let remaining = dt; remaining > 0; ) {
    const h = Math.min(1 / 240, remaining);
    remaining -= h;
    if (s.held) {
      const b = 1 - Math.exp(-45 * h);
      s.x += (s.tx - s.x) * b;
      s.y += (s.ty - s.y) * b;
      s.vx = s.vy = 0;
    } else {
      const d2 = 10 + 14 * settle;
      s.vx += (-460 * s.x - d2 * s.vx) * h;
      s.vy += (-460 * s.y - d2 * s.vy) * h;
      s.x += s.vx * h;
      s.y += s.vy * h;
    }
    const k = s.held ? 118 : 330, d = s.held ? 7.1 : 10 + 12 * settle;
    s.hvx += (k * ((s.held ? s.x * 0.45 : 0) - s.hx) - d * s.hvx) * h;
    s.hvy += (k * ((s.held ? s.y * 0.45 : 0) - s.hy) - d * s.hvy) * h;
    s.hx += s.hvx * h;
    s.hy += s.hvy * h;
  }
  const pullX = clamp3(s.hx, -25, 25), pullY = clamp3(s.hy, -25, 25), radius = (50 + Math.hypot(pullX, pullY) * 0.8) * 0.92;
  const points = face._baseHeadPoints.map((p) => {
    const w = Math.exp(-((p.x - s.home.x) ** 2 + (p.y - clamp3(s.home.y, 20, 220)) ** 2) / (2 * radius * radius));
    return { x: p.x + pullX * w, y: p.y + pullY * w };
  });
  face._headShape.setAttribute("d", face._pointsToPath(points));
  face._headFollow.setAttribute("transform", "");
  face._headMotion.style.transform = `translate(${s.hx * 0.12}px,${s.hy * 0.12}px) rotate(${s.hx * 0.08}deg)`;
  const dot = face._antennaDot;
  if (dot) {
    const x = s.home.x + s.x, y = s.home.y + s.y, stretch = clamp3(s.vy * 4e-4, -0.06, 0.06);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    dot.setAttribute("transform", `translate(${x} ${y}) scale(${1 + stretch} ${1 - stretch}) translate(${-x} ${-y})`);
  }
  return !s.held && (reduced || Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.hx), Math.abs(s.hy)) < 0.025 && Math.max(Math.abs(s.vx), Math.abs(s.vy), Math.abs(s.hvx), Math.abs(s.hvy)) < 0.06);
}
registerAvatarExtension({ name: "gestures", reset() {
  this._cancelGesture(this._runtimeResetNotify === false);
}, draw(now) {
  const s = this._gestureFx;
  if (!s) return;
  const dt = Math.min(0.034, Math.max(0, (now - s.last) / 1e3));
  s.last = now;
  s.age += dt;
  if (!s.held) s.releaseAge += dt;
  if (s.kind === "squeeze" && !s.committed) {
    if (s.age < SQUEEZE_HOLD_SECONDS) return;
    if (!commit(this, s)) return;
  }
  const done = s.kind === "squeeze" ? drawSqueeze(this, s, dt, this._isReducedMotion?.()) : drawAntennaDrag(this, s, dt, this._isReducedMotion?.());
  if (done) finish(this, s);
} });

// src/skins/catalog.js
var SKIN_SERIES = [
  { "number": 1, "id": "glaze", "zh": "\u5F69\u8272\u73BB\u7483", "en": "Glaze", "skins": ["101", "102", "103", "104", "105", "106"] },
  { "number": 2, "id": "ice", "zh": "\u6DE1\u5F69\u73BB\u7483", "en": "Ice glass", "skins": ["201", "202", "203", "204", "205", "206"] },
  { "number": 3, "id": "gummy", "zh": "\u8F6F\u7CD6", "en": "Gummy", "skins": ["301", "302", "303", "304", "305", "306", "307", "308", "309", "310", "311", "312"] },
  { "number": 4, "id": "candy", "zh": "\u7CD6\u679C\u73BB\u7483", "en": "Candy glass", "skins": ["401", "402", "403", "404", "405", "406"] },
  { "number": 5, "id": "acrylic", "zh": "\u4E9A\u514B\u529B", "en": "Acrylic", "skins": ["501", "502", "503", "504", "505", "506", "507", "508", "509", "510", "511", "512"] },
  { "number": 6, "id": "jelly", "zh": "\u679C\u51BB", "en": "Jelly", "skins": ["601", "602", "603", "604", "605", "606", "607", "608", "609", "610", "611", "612"] },
  { "number": 7, "id": "gradient", "zh": "\u6E10\u53D8", "en": "Gradient", "skins": ["701", "702", "703", "704", "705", "706", "707", "708", "709", "710", "711", "712"] },
  { "number": 8, "id": "frosted", "zh": "\u78E8\u7802\u73BB\u7483\u7CFB\u5217", "en": "Frosted glass", "skins": ["801", "802", "803", "804", "805", "806"] },
  { "number": 9, "id": "metal", "zh": "\u78E8\u7802\u91D1\u5C5E", "en": "Metal", "skins": ["901", "902", "903", "904", "905", "906", "907", "908", "909", "910", "911", "912", "913", "914", "915", "916", "917", "918", "919", "920", "921", "922", "923", "924", "925", "926", "927", "928", "929", "930"] },
  { "number": 10, "id": "gem", "zh": "\u5B9D\u77F3\u4E0E\u9676\u74F7", "en": "Gems and ceramics", "skins": ["1001", "1002", "1003", "1004", "1005", "1006", "1007", "1008", "1009", "1010", "1011", "1012"] },
  { "number": 11, "id": "wood", "zh": "\u6728\u7CFB\u5217", "en": "Wood", "skins": ["1101", "1102", "1103", "1104", "1105", "1106"] },
  { "number": 12, "id": "ball", "zh": "\u7403\u7C7B", "en": "Balls", "skins": ["1201", "1202", "1203", "1204", "1205", "1206", "1207", "1208", "1209", "1210"] },
  { "number": 13, "id": "gloss", "zh": "\u900F\u660E\u4E0E\u6D41\u5149", "en": "Clear and shimmer", "skins": ["1301", "1302", "1303", "1304", "1305"] },
  { "number": 14, "id": "fabric", "zh": "\u7EC7\u7269\u4E0E\u76AE\u9769", "en": "Fabric and leather", "skins": ["1401", "1402", "1403", "1404", "1405", "1406", "1407", "1408", "1409", "1410", "1411", "1412"] },
  { "number": 15, "id": "food", "zh": "\u751C\u70B9\u4E0E\u6C34\u679C", "en": "Sweets and fruit", "skins": ["1501", "1502", "1503", "1504", "1505", "1506", "1507", "1508", "1509", "1510", "1511", "1512"] },
  { "number": 16, "id": "nature", "zh": "\u81EA\u7136", "en": "Nature", "skins": ["1601", "1602", "1603", "1604", "1605", "1606", "1607", "1608", "1609", "1610", "1611", "1612"] },
  { "number": 17, "id": "pattern", "zh": "\u56FE\u6848\u4E0E\u79D1\u6280", "en": "Patterns and tech", "skins": ["1701", "1702", "1703", "1704", "1705", "1706", "1707", "1708", "1709", "1710", "1711", "1712", "1713", "1714", "1715", "1716", "1717"] }
];
var SKIN_CATALOG = {
  "101": { "series": "glaze", "zh": "\u66DC\u77F3\u9ED1", "en": "Glaze \xB7 Black", "base": ["#39434f", "#39434f", "#101923", "#090d14"], "material": "blackglaze" },
  "102": { "series": "glaze", "zh": "\u6E56\u84DD", "en": "Glaze \xB7 Blue", "base": ["#58b7eb", "#2c98e2", "#2674da", "#2939bf"], "material": "blueglaze" },
  "103": { "series": "glaze", "zh": "\u7FE1\u7FE0\u7EFF", "en": "Glaze \xB7 Jade", "base": ["#40c49b", "#40c49b", "#12856c", "#086953"], "material": "jadeglaze" },
  "104": { "series": "glaze", "zh": "\u8393\u679C\u7C89", "en": "Glaze \xB7 Berry", "base": ["#ec77ac", "#ec77ac", "#c13b7b", "#9e285f"], "material": "berryglaze" },
  "105": { "series": "glaze", "zh": "\u7425\u73C0\u6A59", "en": "Glaze \xB7 Amber", "base": ["#f4b053", "#f4b053", "#db762b", "#ae531b"], "material": "amberglaze" },
  "106": { "series": "glaze", "zh": "\u9E22\u5C3E\u7D2B", "en": "Glaze \xB7 Iris", "base": ["#aa83ef", "#aa83ef", "#7846cf", "#5831a8"], "material": "irisglaze" },
  "201": { "series": "ice", "zh": "\u51B0\u900F\u84DD", "en": "Ice glass \xB7 Blue", "base": ["#d5e4f5", "#bfd2e9", "#a9c2de", "#8ba9cb"], "material": "iceglaze" },
  "202": { "series": "ice", "zh": "\u51B0\u900F\u8584\u8377\u7EFF", "en": "Ice glass \xB7 Mint", "base": ["#d7f0e5", "#d7f0e5", "#b3d8c9", "#8bbcae"], "material": "mintice" },
  "203": { "series": "ice", "zh": "\u51B0\u900F\u6A31\u82B1\u7C89", "en": "Ice glass \xB7 Blush", "base": ["#f5dfe9", "#f5dfe9", "#e2bed0", "#c093ab"], "material": "blushice" },
  "204": { "series": "ice", "zh": "\u51B0\u900F\u9999\u69DF\u91D1", "en": "Ice glass \xB7 Champagne", "base": ["#f4e9d2", "#f4e9d2", "#e0cda8", "#c2ac81"], "material": "champagneice" },
  "205": { "series": "ice", "zh": "\u51B0\u900F\u85B0\u8863\u7D2B", "en": "Ice glass \xB7 Lavender", "base": ["#e8e1f6", "#e8e1f6", "#cec1e8", "#a89ac9"], "material": "lavenderice" },
  "206": { "series": "ice", "zh": "\u51B0\u900F\u971C\u767D", "en": "Ice glass \xB7 White", "base": ["#f6fbff", "#f6fbff", "#dce8ef", "#c0cdd6"], "material": "whiteice" },
  "301": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u84DD", "en": "Gummy \xB7 Blue", "base": ["#90b9fe", "#619bff", "#4287ff", "#5295ff"], "native": "glow-blue" },
  "302": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7EA2", "en": "Gummy \xB7 Red", "base": ["#fe9590", "#ff6961", "#ff4c42", "#ff5752"], "native": "glow-red" },
  "303": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u5AE9\u7EFF", "en": "Gummy \xB7 Lime", "base": ["#b9ff94", "#92ec55", "#72d232", "#57c200"], "native": "custom-1793262923292" },
  "304": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7D2B", "en": "Gummy \xB7 Purple", "base": ["#ca90fe", "#b561ff", "#a742ff", "#ab52ff"], "native": "glow-purple" },
  "305": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7C89", "en": "Gummy \xB7 Pink", "base": ["#fe90c8", "#ff61b0", "#ff42a0", "#ff52ac"], "native": "glow-pink" },
  "306": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u6A59", "en": "Gummy \xB7 Orange", "base": ["#febb89", "#ffa159", "#ff8f39", "#ff9449"], "native": "glow-orange" },
  "307": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u6DE1\u84DD", "en": "Gummy \xB7 Light Blue", "base": ["#90d4fe", "#80d9ff", "#4dc9ff", "#38a9ff"], "native": "custom-1793262553386" },
  "308": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7070", "en": "Gummy \xB7 Gray", "base": ["#b9cad4", "#9bb8c5", "#8198a2", "#8a959e"], "native": "custom-1793262790531" },
  "309": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7C89\u7EA2", "en": "Gummy \xB7 Rose", "base": ["#ff94fb", "#ff1f1f", "#fe5881", "#c20000"], "native": "custom-1793263007260" },
  "310": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u84DD\u7EFF", "en": "Gummy \xB7 Teal", "base": ["#47c8ff", "#27ecbb", "#30cfb4", "#0f4bff"], "native": "custom-1793263221394" },
  "311": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u9EC4", "en": "Gummy \xB7 Yellow", "base": ["#ffe014", "#ffd642", "#ffbd2e", "#ffd35c"], "native": "custom-1793263313834" },
  "312": { "series": "gummy", "zh": "\u8F6F\u7CD6 \xB7 \u7EFF", "en": "Gummy \xB7 Green", "base": ["#90d89e", "#61c876", "#42bd5b", "#52c267"], "native": "glow-green" },
  "401": { "series": "candy", "zh": "\u7CD6\u679C\u84DD", "en": "Candy glass \xB7 Blue", "base": ["#2e7bff", "#337aff", "#0056f5", "#023bca"], "native": "gem-blue" },
  "402": { "series": "candy", "zh": "\u7CD6\u679C\u7EA2", "en": "Candy glass \xB7 Red", "base": ["#ff312e", "#ff3a33", "#f50700", "#ca1502"], "native": "gem-red" },
  "403": { "series": "candy", "zh": "\u7CD6\u679C\u7EFF", "en": "Candy glass \xB7 Green", "base": ["#14ce29", "#15d42e", "#0f9620", "#0d7621"], "native": "gem-green" },
  "404": { "series": "candy", "zh": "\u7CD6\u679C\u7D2B", "en": "Candy glass \xB7 Purple", "base": ["#992eff", "#a033ff", "#8200f5", "#7902ca"], "native": "gem-purple" },
  "405": { "series": "candy", "zh": "\u7CD6\u679C\u7C89\u7EA2", "en": "Candy glass \xB7 Pink", "base": ["#ff2e94", "#ff3392", "#f50073", "#ca0253"], "native": "gem-pink" },
  "406": { "series": "candy", "zh": "\u7CD6\u679C\u6A59", "en": "Candy glass \xB7 Orange", "base": ["#ff7f25", "#ff862a", "#eb6500", "#c16102"], "native": "gem-orange" },
  "501": { "series": "acrylic", "zh": "\u4EAE\u5149\u84DD", "en": "Acrylic \xB7 Gloss Blue", "base": ["#5a9dff", "#2f7cf6", "#286fea", "#1c5ed8"], "native": "gleam-blue" },
  "502": { "series": "acrylic", "zh": "\u4EAE\u5149\u7EA2", "en": "Acrylic \xB7 Gloss Red", "base": ["#ff5c5a", "#f6362f", "#ea3328", "#d8291c"], "native": "gleam-red" },
  "503": { "series": "acrylic", "zh": "\u4EAE\u5149\u7EFF", "en": "Acrylic \xB7 Gloss Green", "base": ["#2cea41", "#1bbf31", "#20a434", "#1e8630"], "native": "gleam-green" },
  "504": { "series": "acrylic", "zh": "\u4EAE\u5149\u9EC4", "en": "Acrylic \xB7 Gloss Yellow", "base": ["#ffe35a", "#f6d82f", "#ead128", "#d8c31c"], "native": "gleam-yellow" },
  "505": { "series": "acrylic", "zh": "\u4EAE\u5149\u7D2B", "en": "Acrylic \xB7 Gloss Purple", "base": ["#af5aff", "#992ff6", "#9428ea", "#871cd8"], "native": "gleam-purple" },
  "506": { "series": "acrylic", "zh": "\u4EAE\u5149\u7C89", "en": "Acrylic \xB7 Gloss Pink", "base": ["#ff5ab0", "#f62f92", "#ea2885", "#d81c73"], "native": "gleam-pink" },
  "507": { "series": "acrylic", "zh": "\u6E05\u900F\u84DD", "en": "Acrylic \xB7 Clear Blue", "base": ["#75acff", "#428eff", "#337aff", "#001442"], "native": "clear-blue" },
  "508": { "series": "acrylic", "zh": "\u6E05\u900F\u7EA2", "en": "Acrylic \xB7 Clear Red", "base": ["#ff7a75", "#ff4842", "#ff4533", "#420900"], "native": "clear-red" },
  "509": { "series": "acrylic", "zh": "\u6E05\u900F\u7EFF", "en": "Acrylic \xB7 Clear Green", "base": ["#48ed5f", "#16e332", "#15d439", "#010d04"], "native": "clear-green" },
  "510": { "series": "acrylic", "zh": "\u6E05\u900F\u7D2B", "en": "Acrylic \xB7 Clear Purple", "base": ["#bf75ff", "#a742ff", "#ab33ff", "#2a0042"], "native": "clear-purple" },
  "511": { "series": "acrylic", "zh": "\u6E05\u900F\u7C89\u7EA2", "en": "Acrylic \xB7 Clear Pink", "base": ["#ff75b5", "#ff429a", "#ff3387", "#420018"], "native": "clear-pink" },
  "512": { "series": "acrylic", "zh": "\u6E05\u900F\u6A59", "en": "Acrylic \xB7 Clear Orange", "base": ["#ffad6d", "#ff8f39", "#ff922a", "#3c2000"], "native": "clear-orange" },
  "601": { "series": "jelly", "zh": "\u679C\u51BB\u84DD", "en": "Jelly \xB7 Blue", "base": ["#3cabec", "#2a67d0", "#1e3cb4", "#12228a"], "native": "slab-blue" },
  "602": { "series": "jelly", "zh": "\u679C\u51BB\u7EA2", "en": "Jelly \xB7 Red", "base": ["#ec3c64", "#d0302a", "#b43c1e", "#8a3212"], "native": "slab-red" },
  "603": { "series": "jelly", "zh": "\u679C\u51BB\u7EFF", "en": "Jelly \xB7 Green", "base": ["#a6ec3c", "#62d02a", "#38b41e", "#1e8a12"], "native": "slab-green" },
  "604": { "series": "jelly", "zh": "\u679C\u51BB\u7D2B", "en": "Jelly \xB7 Purple", "base": ["#6b3cec", "#832ad0", "#871eb4", "#6e128a"], "native": "slab-purple" },
  "605": { "series": "jelly", "zh": "\u679C\u51BB\u7C89", "en": "Jelly \xB7 Pink", "base": ["#ec3cc3", "#d02a7d", "#b41e50", "#8a1232"], "native": "slab-pink" },
  "606": { "series": "jelly", "zh": "\u679C\u51BB\u6A59", "en": "Jelly \xB7 Orange", "base": ["#f1856f", "#de9259", "#dc962e", "#b68218"], "native": "slab-orange" },
  "607": { "series": "jelly", "zh": "\u6E10\u53D8\u975B", "en": "Jelly \xB7 Prism Indigo", "base": ["#3f81f0", "#4034c9", "#bb30e8", "#ff1f8b"], "native": "prism-indigo" },
  "608": { "series": "jelly", "zh": "\u6E10\u53D8\u7EA2", "en": "Jelly \xB7 Prism Red", "base": ["#f03f8a", "#c93934", "#e8b230", "#97ff1f"], "native": "prism-red" },
  "609": { "series": "jelly", "zh": "\u6E10\u53D8\u9752\u67E0", "en": "Jelly \xB7 Prism Lime", "base": ["#cfe537", "#6ab237", "#29dc57", "#18eff3"], "native": "prism-lime" },
  "610": { "series": "jelly", "zh": "\u6E10\u53D8\u73AB\u7EA2", "en": "Jelly \xB7 Prism Rose", "base": ["#f03fbc", "#c93459", "#e87e30", "#d6ff1f"], "native": "prism-rose" },
  "611": { "series": "jelly", "zh": "\u6E10\u53D8\u5929\u84DD", "en": "Jelly \xB7 Prism Sky", "base": ["#3ff0da", "#3497c9", "#3130e8", "#cb1fff"], "native": "prism-sky" },
  "612": { "series": "jelly", "zh": "\u6E10\u53D8\u7D2B", "en": "Jelly \xB7 Prism Purple", "base": ["#9a3ff0", "#c534c9", "#e83071", "#ff7a1f"], "native": "prism-purple" },
  "701": { "series": "gradient", "zh": "\u6D77\u6D0B", "en": "Gradient \xB7 Ocean", "base": ["#7ff0e4", "#3cc3e0", "#2b7fd4", "#3b3fb0"], "native": "ocean" },
  "702": { "series": "gradient", "zh": "\u68EE\u6797", "en": "Gradient \xB7 Forest", "base": ["#d9f99d", "#7bd389", "#2f9e7a", "#1e5f6b"], "native": "forest" },
  "703": { "series": "gradient", "zh": "\u6E10\u53D8 \xB7 \u9EC4", "en": "Gradient \xB7 Yellow", "base": ["#f0bf7f", "#e0c73c", "#b6d42b", "#65b03b"], "native": "gradient-yellow" },
  "704": { "series": "gradient", "zh": "\u6E10\u53D8 \xB7 \u7D2B", "en": "Gradient \xB7 Purple", "base": ["#a29aeb", "#c592f1", "#eb95cf", "#e7c49b"], "native": "gradient-purple" },
  "705": { "series": "gradient", "zh": "\u7CD6\u679C", "en": "Gradient \xB7 Candy", "base": ["#fbd651", "#fe4d9d", "#a724ff", "#3da1ff"], "native": "candy" },
  "706": { "series": "gradient", "zh": "\u6D41\u5149", "en": "Gradient \xB7 Aurora", "base": ["#9aebea", "#92c9f1", "#a795eb", "#e79bc7"], "native": "aurora" },
  "707": { "series": "gradient", "zh": "\u73CD\u73E0", "en": "Gradient \xB7 Pearl", "base": ["#ffffff", "#eaf2ff", "#f4e9ff", "#e2f6ee"], "native": "pearl" },
  "708": { "series": "gradient", "zh": "\u6A31\u82B1", "en": "Gradient \xB7 Sakura", "base": ["#ffffff", "#fdeaf0", "#f3c7d4", "#d697ab"], "native": "sakura" },
  "709": { "series": "gradient", "zh": "\u85B0\u8863\u8349", "en": "Gradient \xB7 Lavender", "base": ["#ffffff", "#ece6ff", "#cbbcf2", "#9c88d6"], "native": "lavender" },
  "710": { "series": "gradient", "zh": "\u67E0\u6AAC", "en": "Gradient \xB7 Lemon", "base": ["#fffef0", "#fff2a8", "#f5d757", "#c9a21d"], "native": "lemon" },
  "711": { "series": "gradient", "zh": "\u5929\u7A7A", "en": "Gradient \xB7 Sky", "base": ["#ffffff", "#dff1ff", "#a9d6f7", "#5ea4d8"], "native": "sky" },
  "712": { "series": "gradient", "zh": "\u8584\u8377", "en": "Gradient \xB7 Mint", "base": ["#f5fffb", "#cdf3e5", "#93dcc3", "#52ad90"], "native": "mint" },
  "801": { "series": "frosted", "zh": "\u96FE\u767D\u900F\u94F6", "en": "Frosted glass \xB7 Mist", "base": ["#ffffff", "#eff5f7", "#d8e4ea", "#b3c5d0"], "material": "clearwhite" },
  "802": { "series": "frosted", "zh": "\u900F\u5149\u6DB2\u6001\u94F6", "en": "Frosted glass \xB7 Silver", "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "material": "clearsilver" },
  "803": { "series": "frosted", "zh": "\u539A\u5E95\u900F\u94F6", "en": "Frosted glass \xB7 Weighted", "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "material": "clearweighted" },
  "804": { "series": "frosted", "zh": "\u786C\u5149\u900F\u94F6", "en": "Frosted glass \xB7 Hard Light", "base": ["#fcfaf6", "#d3dbdf", "#98a6ae", "#66767f"], "material": "clearhard" },
  "805": { "series": "frosted", "zh": "\u70DF\u7070\u900F\u94F6", "en": "Frosted glass \xB7 Smoke", "base": ["#dce5e9", "#abbac3", "#778e9d", "#485f70"], "material": "clearsmoke" },
  "806": { "series": "frosted", "zh": "\u58A8\u7070\u900F\u94F6", "en": "Frosted glass \xB7 Ink", "base": ["#bacbd6", "#7e97a8", "#4b687e", "#2a4257"], "material": "clearink" },
  "901": { "series": "metal", "zh": "\u6DB2\u6001\u91D1", "en": "Metal \xB7 Liquid Gold", "base": ["#fcfbf6", "#f0e4c5", "#dcc37d", "#c69f35"], "material": "golddrop" },
  "902": { "series": "metal", "zh": "\u949B\u91D1", "en": "Metal \xB7 Titanium Gold", "base": ["#f6e1b8", "#d4a446", "#a57009", "#704a00"], "material": "deepmetalgold" },
  "903": { "series": "metal", "zh": "\u6DF1\u73AB\u7470\u91D1", "en": "Metal \xB7 Deep Rose Gold", "base": ["#fcdcd9", "#e19991", "#b3645b", "#833f38"], "material": "deepmetalrose" },
  "904": { "series": "metal", "zh": "\u6DF1\u94DC", "en": "Metal \xB7 Deep Copper", "base": ["#f0ded4", "#d29c7e", "#ac663d", "#734428"], "material": "copperdeep" },
  "905": { "series": "metal", "zh": "\u7EA2\u94DC", "en": "Metal \xB7 Red Copper", "base": ["#ffddc9", "#ec9969", "#c0652f", "#8d4012"], "material": "deepmetalcopper" },
  "906": { "series": "metal", "zh": "\u661F\u5B87\u6A59", "en": "Metal \xB7 Cosmic Orange", "base": ["#ffdecc", "#ff9962", "#e3611c", "#ae3d01"], "material": "iphonecosmicorange" },
  "907": { "series": "metal", "zh": "\u9752\u94DC", "en": "Metal \xB7 Bronze", "base": ["#e8e5bc", "#b5ac51", "#827a14", "#585100"], "material": "deepmetalbronze" },
  "908": { "series": "metal", "zh": "\u9ED1\u949B", "en": "Metal \xB7 Black Titanium", "base": ["#dbe4ee", "#97aac2", "#627791", "#3d4f66"], "material": "deepmetaltitanium" },
  "909": { "series": "metal", "zh": "\u94C2\u91D1\u767D", "en": "Metal \xB7 Platinum White", "base": ["#eff0f2", "#cacdd2", "#a5aab0", "#848990"], "material": "deepmetalplatinum" },
  "910": { "series": "metal", "zh": "\u6D45\u9999\u69DF", "en": "Metal \xB7 Champagne", "base": ["#f1eadc", "#cebb97", "#a78f61", "#816a3c"], "material": "deepmetalchampagne" },
  "911": { "series": "metal", "zh": "\u51B0\u84DD\u949B", "en": "Metal \xB7 Ice Blue", "base": ["#d4ecf8", "#86bfdc", "#4d92b6", "#2a6b8d"], "material": "deepmetaliceblue" },
  "912": { "series": "metal", "zh": "\u7FA4\u9752", "en": "Metal \xB7 Ultramarine", "base": ["#dae0ff", "#8ea0ff", "#576bd6", "#34459c"], "material": "iphoneultramarine" },
  "913": { "series": "metal", "zh": "\u7D2B\u949B", "en": "Metal \xB7 Violet", "base": ["#efd8ff", "#ce88ff", "#9e4fd5", "#6c2e98"], "material": "deepmetalviolet" },
  "914": { "series": "metal", "zh": "\u52C3\u826E\u7B2C\u9152\u7EA2", "en": "Metal \xB7 Burgundy", "base": ["#fbbfd3", "#be5f7e", "#702b42", "#38131f"], "material": "iphoneburgundy" },
  "915": { "series": "metal", "zh": "\u6DF1\u9752", "en": "Metal \xB7 Teal", "base": ["#cdeae9", "#76bab7", "#3d8986", "#1d605e"], "material": "iphoneteal" },
  "916": { "series": "metal", "zh": "\u6DF1\u58A8\u7EFF", "en": "Metal \xB7 Forest", "base": ["#bad4ca", "#588272", "#26453a", "#10221b"], "material": "deepmetalforest" },
  "917": { "series": "metal", "zh": "\u539F\u8272\u949B", "en": "Metal \xB7 Natural Titanium", "base": ["#eceae7", "#c1bcb4", "#969085", "#716b60"], "material": "iphonenatural" },
  "918": { "series": "metal", "zh": "\u6697\u7D2B", "en": "Metal \xB7 Deep Purple", "base": ["#d7ccdc", "#86748f", "#4a3c50", "#251d28"], "material": "iphonedeepurple" },
  "919": { "series": "metal", "zh": "\u6D45\u7C89", "en": "Metal \xB7 Pink", "base": ["#f8eff1", "#e5ccd1", "#cda8b0", "#b28890"], "material": "iphonepink" },
  "920": { "series": "metal", "zh": "\u9F20\u5C3E\u8349\u7EFF", "en": "Metal \xB7 Sage", "base": ["#e8ece4", "#b8c2ac", "#8b987b", "#667357"], "material": "iphonesage" },
  "921": { "series": "metal", "zh": "\u85B0\u8863\u8349\u7D2B", "en": "Metal \xB7 Lavender", "base": ["#eeebf6", "#c8bfdb", "#a095ba", "#7d7198"], "material": "iphonelavender" },
  "922": { "series": "metal", "zh": "\u94C2\u91D1\u94F6", "en": "Metal \xB7 Platinum", "base": ["#bcc0c4", "#7e868e", "#5b6269", "#44494e"], "material": "satinplatinum" },
  "923": { "series": "metal", "zh": "\u73AB\u7470\u91D1", "en": "Metal \xB7 Rose Gold", "base": ["#d5aca1", "#ac604d", "#774235", "#512d24"], "material": "satinrose" },
  "924": { "series": "metal", "zh": "\u6696\u7EA2\u94DC", "en": "Metal \xB7 Warm Copper", "base": ["#dba483", "#a65c30", "#6a3a1f", "#412413"], "material": "satinredcopper" },
  "925": { "series": "metal", "zh": "\u6696\u9752\u94DC", "en": "Metal \xB7 Warm Bronze", "base": ["#c6b680", "#7f6f39", "#4d4322", "#2d2714"], "material": "satinbronze" },
  "926": { "series": "metal", "zh": "\u67AA\u7070\u949B", "en": "Metal \xB7 Gunmetal", "base": ["#7a8a9b", "#353e46", "#1a1e22", "#0c0e10"], "material": "satingunmetal" },
  "927": { "series": "metal", "zh": "\u4EAE\u94F6", "en": "Metal \xB7 Bright Silver", "base": ["#ffffff", "#f0f3f3", "#d5dee2", "#a5b5bf"], "material": "silverbright" },
  "928": { "series": "metal", "zh": "\u6DB2\u6001\u94F6", "en": "Metal \xB7 Liquid Silver", "base": ["#fcfaf6", "#d5dde0", "#a3afb6", "#71818a"], "material": "silverdrop" },
  "929": { "series": "metal", "zh": "\u6DF1\u94F6", "en": "Metal \xB7 Deep Silver", "base": ["#dce4e8", "#9baab4", "#657784", "#3d505e"], "material": "silverdeep" },
  "930": { "series": "metal", "zh": "\u77F3\u58A8\u94F6", "en": "Metal \xB7 Graphite", "base": ["#aabac5", "#647987", "#3b505f", "#213440"], "material": "silvergraphite" },
  "1001": { "series": "gem", "zh": "\u9ED1\u66DC\u77F3", "en": "Gems \xB7 Obsidian", "base": ["#7b8796", "#313a47", "#101722", "#05080e"], "native": "obsidian" },
  "1002": { "series": "gem", "zh": "\u5348\u591C\u84DD", "en": "Gems \xB7 Midnight", "base": ["#7f98d4", "#2c4381", "#111e4a", "#060b22"], "native": "midnight" },
  "1003": { "series": "gem", "zh": "\u58A8\u7389", "en": "Gems \xB7 Jade", "base": ["#7fb5a3", "#2f6d5b", "#123e33", "#06201a"], "native": "jade" },
  "1004": { "series": "gem", "zh": "\u7425\u73C0", "en": "Gems \xB7 Amber", "base": ["#ffe2a6", "#f2a73c", "#c46812", "#6b3005"], "native": "amber" },
  "1005": { "series": "gem", "zh": "\u7EA2\u5B9D\u77F3", "en": "Gems \xB7 Ruby", "base": ["#ff8a9a", "#d0243f", "#7a0d22", "#3a0410"], "native": "ruby" },
  "1006": { "series": "gem", "zh": "\u84DD\u5B9D\u77F3", "en": "Gems \xB7 Sapphire", "base": ["#8fc0ff", "#2a6fd6", "#103f8c", "#071d44"], "native": "sapphire" },
  "1007": { "series": "gem", "zh": "\u7956\u6BCD\u7EFF", "en": "Gems \xB7 Emerald", "base": ["#8ff0c0", "#1fae74", "#0b6a45", "#033321"], "native": "emerald" },
  "1008": { "series": "gem", "zh": "\u66DC\u77F3\u91C9", "en": "Gems \xB7 Obsidian", "base": ["#7b8796", "#313a47", "#101722", "#05080e"], "material": "obsidian" },
  "1009": { "series": "gem", "zh": "\u767D\u74F7", "en": "Gems \xB7 Porcelain", "base": ["#ffffff", "#f5f4ec", "#d9dad3", "#a3aaab"], "material": "porcelain" },
  "1010": { "series": "gem", "zh": "\u78E8\u7802\u9676\u571F", "en": "Gems \xB7 Clay", "base": ["#e6b59a", "#d9997d", "#c58065", "#ad674e"], "material": "clay" },
  "1011": { "series": "gem", "zh": "\u5F69\u8272\u6C34\u78E8\u77F3", "en": "Gems \xB7 Terrazzo", "base": ["#fff9ed", "#f1e7d7", "#e1d3c1", "#cab9a8"], "material": "terrazzo" },
  "1012": { "series": "gem", "zh": "\u9752\u82B1\u5C0F\u74F7", "en": "Gems \xB7 Blue Floral", "base": ["#fffaf0", "#eee5d3", "#d5c5aa", "#b5a58b"], "material": "ceramicblue" },
  "1101": { "series": "wood", "zh": "\u6D45\u67AB\u6728", "en": "Wood \xB7 Maple", "base": ["#f7e8ca", "#e4c999", "#c9a575", "#a87d50"], "material": "woodmaple" },
  "1102": { "series": "wood", "zh": "\u6696\u6A61\u6728", "en": "Wood \xB7 Oak", "base": ["#efd3a0", "#cea065", "#ad7844", "#82532e"], "material": "woodoak" },
  "1103": { "series": "wood", "zh": "\u6DF1\u80E1\u6843\u6728", "en": "Wood \xB7 Walnut", "base": ["#b58d67", "#865b3c", "#5e3b28", "#38251c"], "material": "woodwalnut" },
  "1104": { "series": "wood", "zh": "\u7EA2\u6728", "en": "Wood \xB7 Rosewood", "base": ["#cf9376", "#a65d42", "#773d2c", "#48251e"], "material": "woodrose" },
  "1105": { "series": "wood", "zh": "\u9ED1\u6A80\u6728", "en": "Wood \xB7 Ebony", "base": ["#696052", "#42382d", "#2a221c", "#171411"], "material": "woodebony" },
  "1106": { "series": "wood", "zh": "\u8F6F\u6728\u79EF\u6728", "en": "Wood \xB7 Cork", "base": ["#e8cb99", "#cfad76", "#b99159", "#9c7646"], "material": "cork" },
  "1201": { "series": "ball", "zh": "\u8DB3\u7403 \xB7 \u6C9F\u69FD", "en": "Balls \xB7 Soccer", "base": ["#4a4d55", "#24262b", "#131417", "#060607"], "native": "soccer-grooves" },
  "1202": { "series": "ball", "zh": "\u6A58\u5B50\u7BEE\u7403", "en": "Balls \xB7 Orange Basketball", "base": ["#ffbd63", "#ed8836", "#d26320", "#93421c"], "material": "basketball" },
  "1203": { "series": "ball", "zh": "\u7BEE\u7403", "en": "Balls \xB7 Basketball", "base": ["#ffb066", "#f07a1e", "#c95a0e", "#7a3305"], "native": "basketball" },
  "1204": { "series": "ball", "zh": "\u6A44\u6984\u7403", "en": "Balls \xB7 Football", "base": ["#c07a4a", "#8f4a22", "#6a3112", "#3a1606"], "native": "football" },
  "1205": { "series": "ball", "zh": "\u7F51\u7403", "en": "Balls \xB7 Tennis", "base": ["#f4ff8a", "#d7f43a", "#aacb10", "#66800a"], "native": "tennis" },
  "1206": { "series": "ball", "zh": "\u68D2\u7403", "en": "Balls \xB7 Baseball", "base": ["#fffdf7", "#f6f1e6", "#e2d9c7", "#b5a98f"], "native": "baseball" },
  "1207": { "series": "ball", "zh": "\u7ECF\u5178\u68D2\u7403", "en": "Balls \xB7 Classic Baseball", "base": ["#fffdf4", "#f3eee0", "#e2dccb", "#bfb7a4"], "material": "baseball" },
  "1208": { "series": "ball", "zh": "\u5792\u7403", "en": "Balls \xB7 Softball", "base": ["#fbff9a", "#eef55a", "#cfd61f", "#8a8f0a"], "native": "softball" },
  "1209": { "series": "ball", "zh": "\u677F\u7403", "en": "Balls \xB7 Cricket", "base": ["#e05a4f", "#b52a22", "#851812", "#470806"], "native": "cricket" },
  "1210": { "series": "ball", "zh": "\u9AD8\u5C14\u592B", "en": "Balls \xB7 Golf", "base": ["#ffffff", "#f6f6f4", "#e2e2de", "#acaca6"], "native": "golf" },
  "1301": { "series": "gloss", "zh": "\u6D41\u5149\u5F69\u8272", "en": "Clear \xB7 Aurora", "base": ["#9aebea", "#92c9f1", "#a795eb", "#e79bc7"], "material": "aurora" },
  "1302": { "series": "gloss", "zh": "\u8D1D\u58F3\u73CD\u73E0", "en": "Clear \xB7 Nacre", "base": ["#fff8eb", "#ecd8e6", "#c6ddd8", "#b5afcf"], "material": "pearl" },
  "1303": { "series": "gloss", "zh": "\u956D\u5C04\u7CD6\u7EB8", "en": "Clear \xB7 Hologram", "base": ["#88e9df", "#c5b6f5", "#f6b8d0", "#f5ebad", "#9adce0"], "material": "hologram" },
  "1304": { "series": "gloss", "zh": "\u51B0\u5DDD\u6C34\u6676", "en": "Clear \xB7 Glacier", "base": ["#f0ffff", "#b6e9f2", "#71b9d4", "#437baf"], "material": "ice" },
  "1305": { "series": "gloss", "zh": "\u5F69\u8679\u6CE1\u6CE1", "en": "Clear \xB7 Bubble", "base": ["#f9eafa", "#bfe6ed", "#ded1f0", "#bad9e6"], "material": "soap" },
  "1401": { "series": "fabric", "zh": "\u590D\u53E4\u725B\u4ED4", "en": "Fabric \xB7 Denim", "base": ["#558aaf", "#18517c", "#003f66", "#07233b"], "material": "denim" },
  "1402": { "series": "fabric", "zh": "\u7126\u7CD6\u76AE\u9769", "en": "Fabric \xB7 Leather", "base": ["#c79665", "#ab784c", "#8f5d38", "#6a432b"], "material": "leather" },
  "1403": { "series": "fabric", "zh": "\u8393\u679C\u6BDB\u8863", "en": "Fabric \xB7 Knit", "base": ["#d5a4b6", "#b5809b", "#925d7c", "#70465f"], "material": "knit" },
  "1404": { "series": "fabric", "zh": "\u5348\u591C\u857E\u4E1D", "en": "Fabric \xB7 Lace", "base": ["#4d526f", "#353a57", "#252b46", "#1c2138"], "material": "lace" },
  "1405": { "series": "fabric", "zh": "\u82CF\u683C\u5170\u683C\u7EB9", "en": "Fabric \xB7 Tartan", "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "material": "tartan" },
  "1406": { "series": "fabric", "zh": "\u83F1\u683C\u80CC\u5FC3", "en": "Fabric \xB7 Argyle", "base": ["#e4d6ef", "#bcabd5", "#9a88bc", "#776397"], "material": "argyle" },
  "1407": { "series": "fabric", "zh": "\u975B\u84DD\u523A\u5B50\u7EE3", "en": "Fabric \xB7 Sashiko", "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "material": "sashiko" },
  "1408": { "series": "fabric", "zh": "\u62FC\u5E03\u5C0F\u88AB", "en": "Fabric \xB7 Patchwork", "base": ["#ffe7db", "#f3bfb9", "#df969f", "#bd738c"], "material": "quilt" },
  "1409": { "series": "fabric", "zh": "\u706F\u82AF\u7ED2\u8863", "en": "Fabric \xB7 Corduroy", "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "material": "corduroy" },
  "1410": { "series": "fabric", "zh": "\u4E9A\u9EBB\u5E03\u888B", "en": "Fabric \xB7 Linen", "base": ["#fffaf0", "#eee5d3", "#d5c5aa", "#b5a58b"], "material": "linen" },
  "1411": { "series": "fabric", "zh": "\u82CF\u683C\u5170\u683C", "en": "Fabric \xB7 Plaid", "base": ["#d04848", "#a82d30", "#7d1c20", "#4a0e12"], "native": "tartan" },
  "1412": { "series": "fabric", "zh": "\u7AF9\u7F16\u5C0F\u7BEE", "en": "Fabric \xB7 Bamboo", "base": ["#e7d49b", "#ceb574", "#b79b5b", "#937a40"], "material": "bamboo" },
  "1501": { "series": "food", "zh": "\u7CD6\u679C\u6761\u7EB9", "en": "Sweets \xB7 Candy Stripe", "base": ["#ffd5df", "#f4a2bf", "#e782a7", "#c85d89"], "material": "candy" },
  "1502": { "series": "food", "zh": "\u5976\u725B\u8F6F\u7CD6", "en": "Sweets \xB7 Milk Candy", "base": ["#fffdf5", "#f4f0e6", "#deded5", "#bfc8c6"], "material": "cow" },
  "1503": { "series": "food", "zh": "\u897F\u74DC\u6C7D\u6C34", "en": "Sweets \xB7 Watermelon", "base": ["#ffaca3", "#ea5353", "#ec4141", "#fe2a2a"], "material": "watermelon" },
  "1504": { "series": "food", "zh": "\u8349\u8393\u5976\u51BB", "en": "Sweets \xB7 Strawberry", "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "material": "strawberry" },
  "1505": { "series": "food", "zh": "\u5947\u5F02\u679C\u5207\u7247", "en": "Sweets \xB7 Kiwi", "base": ["#e2efb0", "#bdd574", "#94b94e", "#627f35"], "material": "kiwi" },
  "1506": { "series": "food", "zh": "\u67E0\u6AAC\u5207\u7247", "en": "Sweets \xB7 Lemon", "base": ["#fff3ac", "#f6d657", "#eab62c", "#c58c22"], "material": "lemon" },
  "1507": { "series": "food", "zh": "\u6A58\u76AE\u8F6F\u7CD6", "en": "Sweets \xB7 Orange Peel", "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "material": "orangepeel" },
  "1508": { "series": "food", "zh": "\u706B\u9F99\u679C\u70B9\u70B9", "en": "Sweets \xB7 Dragon Fruit", "base": ["#fffefa", "#f6f4ec", "#e6e4df", "#c4cccb"], "material": "dragonfruit" },
  "1509": { "series": "food", "zh": "\u5DE7\u514B\u529B\u65B9\u7816", "en": "Sweets \xB7 Chocolate", "base": ["#b38a69", "#8a6046", "#6a4334", "#493027"], "material": "chocolate" },
  "1510": { "series": "food", "zh": "\u8702\u683C\u534E\u592B", "en": "Sweets \xB7 Waffle", "base": ["#ffd5a0", "#f5b267", "#de8941", "#b5672d"], "material": "waffle" },
  "1511": { "series": "food", "zh": "\u66F2\u5947\u788E\u788E", "en": "Sweets \xB7 Cookie", "base": ["#fff2a4", "#efcf61", "#d9a438", "#b97b25"], "material": "cookie" },
  "1512": { "series": "food", "zh": "\u7CD6\u9488\u751C\u751C\u5708", "en": "Sweets \xB7 Sprinkles", "base": ["#ffbcc7", "#ef899e", "#d86383", "#b34364"], "material": "donut" },
  "1601": { "series": "nature", "zh": "\u5927\u7406\u77F3", "en": "Nature \xB7 Marble", "base": ["#ffffff", "#f6f6f4", "#e6e6e2", "#bcbcb6"], "native": "marble" },
  "1602": { "series": "nature", "zh": "\u9ED1\u91D1\u5927\u7406\u77F3", "en": "Nature \xB7 Black Marble", "base": ["#4a4a4f", "#25252a", "#141417", "#050506"], "native": "black-marble" },
  "1603": { "series": "nature", "zh": "\u6811\u53F6", "en": "Nature \xB7 Leaves", "base": ["#f0fbe6", "#cfeeb2", "#97d37b", "#4f9a45"], "native": "leaves" },
  "1604": { "series": "nature", "zh": "\u6A31\u74E3", "en": "Nature \xB7 Blossoms", "base": ["#fffafd", "#ffeaf2", "#ffd0e0", "#f0a3c0"], "native": "blossoms" },
  "1605": { "series": "nature", "zh": "\u4ED9\u4EBA\u638C\u7403", "en": "Nature \xB7 Cactus", "base": ["#d4e6a0", "#a9c568", "#7f9d47", "#597538"], "material": "cactus" },
  "1606": { "series": "nature", "zh": "\u53E3\u888B\u661F\u7A7A", "en": "Nature \xB7 Galaxy", "base": ["#6545ad", "#45277f", "#193b70", "#101b3a"], "material": "galaxy" },
  "1607": { "series": "nature", "zh": "\u9752\u82BD\u7ED2\u7ED2", "en": "Nature \xB7 Sprout", "base": ["#d1ef9b", "#96c953", "#6ba737", "#3e6e29"], "material": "matcharib" },
  "1608": { "series": "nature", "zh": "\u4E91\u6735\u68C9\u82B1", "en": "Nature \xB7 Clouds", "base": ["#b5e0f2", "#86bfe0", "#5f9bc9", "#3e73a4"], "material": "cloud" },
  "1609": { "series": "nature", "zh": "\u9752\u6D77\u6CE2\u7EB9", "en": "Nature \xB7 Waves", "base": ["#5b7fa5", "#3f648e", "#2b4c77", "#20395d"], "material": "wave" },
  "1610": { "series": "nature", "zh": "\u96E8\u7A97\u6C34\u6EF4", "en": "Nature \xB7 Raindrops", "base": ["#dbd9d0", "#b9bbb4", "#919a97", "#6b7b7c"], "material": "raindrop" },
  "1611": { "series": "nature", "zh": "\u96EA\u82B1\u6BDB\u6BEF", "en": "Nature \xB7 Snowflakes", "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "material": "snowflake" },
  "1612": { "series": "nature", "zh": "\u9713\u8679", "en": "Nature \xB7 Neon", "base": ["#5b3df5", "#2a1673", "#120a3a", "#06041a"], "native": "neon" },
  "1701": { "series": "pattern", "zh": "\u5976\u6CB9\u6CE2\u70B9", "en": "Patterns \xB7 Cream Dots", "base": ["#af9beb", "#8c72d9", "#7860c4", "#5a469e"], "material": "polka" },
  "1702": { "series": "pattern", "zh": "\u78B3\u7EA4\u7EF4", "en": "Patterns \xB7 Carbon", "base": ["#4a5557", "#2c3639", "#1b2428", "#10191e"], "material": "carbon" },
  "1703": { "series": "pattern", "zh": "\u5DE5\u7A0B\u84DD\u56FE", "en": "Patterns \xB7 Blueprint", "base": ["#6a9ed4", "#477ebc", "#2d609f", "#244a85"], "material": "blueprint" },
  "1704": { "series": "pattern", "zh": "\u6298\u7EB8\u5C71\u8C37", "en": "Patterns \xB7 Origami", "base": ["#f5e5d3", "#e6c7b0", "#b9c7c1", "#a0a8bb"], "material": "origami" },
  "1705": { "series": "pattern", "zh": "\u7535\u8DEF\u7CBE\u7075", "en": "Patterns \xB7 Circuit", "base": ["#3c6c61", "#235347", "#163b34", "#102b29"], "material": "circuit" },
  "1706": { "series": "pattern", "zh": "\u68EE\u6797\u8FF7\u5F69", "en": "Patterns \xB7 Camo", "base": ["#b0b594", "#8e9e75", "#71835e", "#4c6247"], "material": "camo" },
  "1707": { "series": "pattern", "zh": "\u7B49\u9AD8\u7EBF\u5730\u56FE", "en": "Patterns \xB7 Topo", "base": ["#7dbbb6", "#519a98", "#347b80", "#235d68"], "material": "topo" },
  "1708": { "series": "pattern", "zh": "\u91D1\u7EBF\u6247\u5F71", "en": "Patterns \xB7 Art Deco", "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "material": "artdeco" },
  "1709": { "series": "pattern", "zh": "\u5B5F\u83F2\u65AF\u6D3E\u5BF9", "en": "Patterns \xB7 Memphis", "base": ["#e4d6ef", "#bcabd5", "#9a88bc", "#776397"], "material": "memphis" },
  "1710": { "series": "pattern", "zh": "\u5F69\u8272\u4EBA\u5B57\u7EB9", "en": "Patterns \xB7 Chevron", "base": ["#f3e8cd", "#e4d5b3", "#c8b48f", "#9e8e70"], "material": "chevron" },
  "1711": { "series": "pattern", "zh": "\u516D\u89D2\u88C5\u7532", "en": "Patterns \xB7 Hex Armor", "base": ["#dbd9d0", "#b9bbb4", "#919a97", "#6b7b7c"], "material": "hexbolt" },
  "1712": { "series": "pattern", "zh": "\u94C6\u9489\u673A\u7532", "en": "Patterns \xB7 Rivets", "base": ["#546b8b", "#394f71", "#273b5b", "#1a2a43"], "material": "rivet" },
  "1713": { "series": "pattern", "zh": "\u6CE2\u70B9", "en": "Patterns \xB7 Polka", "base": ["#ff9db2", "#ff5d84", "#e03a64", "#9b1c3e"], "native": "polka" },
  "1714": { "series": "pattern", "zh": "\u5F69\u7EB8", "en": "Patterns \xB7 Confetti", "base": ["#ffffff", "#fbfaf7", "#efece6", "#c9c4bb"], "native": "confetti" },
  "1715": { "series": "pattern", "zh": "\u7F51\u70B9", "en": "Patterns \xB7 Halftone", "base": ["#ffe6ee", "#ffb3c7", "#ff7aa0", "#d6406c"], "native": "halftone" },
  "1716": { "series": "pattern", "zh": "\u6C34\u78E8\u77F3", "en": "Patterns \xB7 Terrazzo", "base": ["#ffffff", "#fbfaf7", "#efece6", "#c9c4bb"], "native": "terrazzo" },
  "1717": { "series": "pattern", "zh": "\u50CF\u7D20", "en": "Patterns \xB7 Pixel", "base": ["#3a3a4a", "#24242f", "#16161d", "#0a0a10"], "native": "pixel" }
};

// src/boopface-skins.js
var painters = {};
var loading = {};
function loadPainter(kind) {
  loading[kind] ?? (loading[kind] = Promise.all([
    import("./chunks/paints-YAR55REJ.js"),
    kind === "native" ? import("./chunks/native-KVRNSHOX.js") : import("./chunks/material-library-56DAPZKH.js"),
    import("./chunks/eyelids-J2GU3T3R.js")
  ]).then(([paints, painter, eyelids]) => {
    painters.paints = paints.SKIN_PAINTS;
    painters.maskEyelids = eyelids.maskEyelids;
    painters[kind] = painter;
  }));
  return loading[kind];
}
function loadSkins() {
  return Promise.all([loadPainter("native"), loadPainter("material")]).then(() => void 0);
}
var proto9 = boopface_extension_host_default.prototype;
var baseApplyColor = proto9._applyColor;
var SKIN_NAMES = Object.freeze(SKIN_SERIES.flatMap((series) => series.skins));
var SKINS = Object.freeze(Object.fromEntries(Object.entries(SKIN_CATALOG).map(([id, skin]) => [
  id,
  Object.freeze({ series: skin.series, title: skin.zh, titleEn: skin.en, base: Object.freeze([...skin.base]) })
])));
var SERIES = Object.freeze(SKIN_SERIES.map((series) => Object.freeze({
  id: series.id,
  number: series.number,
  title: series.zh,
  titleEn: series.en,
  skins: Object.freeze([...series.skins])
})));
var REST_LIGHT = Object.freeze({ x: -0.5, y: -0.5 });
var clamp4 = (value, min, max) => Math.max(min, Math.min(max, value));
function normalizeSkin(value) {
  const text = String(value ?? "").trim().toLowerCase();
  if (!text || text === "none") return null;
  const name = /^\d+$/.test(text) ? String(Number(text)) : text;
  return Object.hasOwn(SKIN_CATALOG, name) ? name : void 0;
}
function findPainted(root, record) {
  let node = record.id ? root.getElementById(record.id) : root.querySelector(record.selector);
  for (const index of record.path || []) node = node?.children[index];
  return node;
}
function paintAdjustments(instance, name) {
  const records = painters.paints[name]?.paint || [];
  const root = instance.shadowRoot;
  const undo = instance._skinUndo ?? (instance._skinUndo = []);
  for (const record of records) {
    const node = findPainted(root, record);
    if (!node) continue;
    for (const [attribute, value] of Object.entries(record.attributes)) {
      undo.push(() => {
        if (old === null) node.removeAttribute(attribute);
        else node.setAttribute(attribute, old);
      });
      const old = node.getAttribute(attribute);
      node.setAttribute(attribute, value);
    }
  }
  for (const [property, value] of Object.entries(painters.paints[name]?.properties || {})) {
    const old = instance.style.getPropertyValue(property);
    undo.push(() => old ? instance.style.setProperty(property, old) : instance.style.removeProperty(property));
    instance.style.setProperty(property, value);
  }
}
function undoAdjustments(instance) {
  const undo = instance._skinUndo;
  while (undo?.length) undo.pop()();
}
function adjustNative(instance, skin, name) {
  const { lightNative } = painters.native;
  const { x, y } = skin.light;
  lightNative(instance, REST_LIGHT.x, REST_LIGHT.y);
  const resting = Object.entries(skin.nodes).map(([key, node]) => {
    const attribute = key.slice(key.lastIndexOf(".") + 1);
    return { key, node, attribute, value: parseFloat(node.getAttribute(attribute)) };
  });
  paintAdjustments(instance, name);
  for (const { key, node, attribute, value } of resting) {
    const adjusted = parseFloat(node.getAttribute(attribute));
    if (Number.isFinite(adjusted) && Number.isFinite(value) && adjusted !== value) skin.offsets[key] = adjusted - value;
  }
  skin.shown = {};
  lightNative(instance, x, y);
}
function adjustMaterial(instance, material, name) {
  const records = painters.paints[name]?.paint || [];
  const root = instance.shadowRoot;
  const key = SKIN_CATALOG[name].material;
  const offsets = [];
  for (const lightKey of material.lightKeys || []) {
    const [suffix, attribute] = lightKey.split(":");
    const record = records.find((r) => r.id === `material-${key}-${suffix}` && !r.path?.length);
    const node = record && findPainted(root, record);
    const value = record?.attributes[attribute];
    if (node && value != null) offsets.push({ node, attribute, delta: parseFloat(value) - parseFloat(node.getAttribute(attribute)) });
  }
  paintAdjustments(instance, name);
  const light = material.light.bind(material);
  material.light = (x, y) => {
    light(x, y);
    for (const { node, attribute, delta } of offsets) node.setAttribute(attribute, parseFloat(node.getAttribute(attribute)) + delta);
  };
}
function render(instance) {
  const name = instance._skinName ?? null;
  if (instance._skinShown === name || !instance._head) return;
  const entry = name ? SKIN_CATALOG[name] : null;
  const kind = entry ? entry.native ? "native" : "material" : null;
  if (kind && !painters[kind]) {
    if (instance._skinPending !== name) {
      instance._skinPending = name;
      loadPainter(kind).then(() => {
        instance._skinPending = void 0;
        if ((instance._skinName ?? null) === name) render(instance);
      });
    }
    return;
  }
  const { showNative } = painters.native || {};
  undoAdjustments(instance);
  instance._material?.dispose();
  instance._material = null;
  if (!entry?.native) showNative?.(instance, null);
  instance._skinShown = name;
  if (!entry) {
    baseApplyColor.call(instance, instance.getAttribute("color"));
    return;
  }
  if (entry.native) {
    if (!instance._skinLoveEnd) {
      instance._skinLoveEnd = (event) => {
        if (event.detail?.state !== "love") painters.native?.separateNativeEyes(instance);
      };
      instance.addEventListener("face-state", instance._skinLoveEnd);
    }
    const skin = showNative(instance, entry.native);
    if (skin) {
      const light = instance._skinLight;
      if (light) {
        skin.light.x = light.x;
        skin.light.y = light.y;
      }
      adjustNative(instance, skin, name);
    }
  } else {
    painters.maskEyelids(instance);
    const material = painters.material.applyMaterial(instance, entry.material);
    adjustMaterial(instance, material, name);
    instance._material = material;
    instance._materialLight = null;
  }
}
function updateLight(instance) {
  const name = instance._skinShown;
  if (!name) return;
  const pointer = instance._pointer;
  const reduced = instance._isReducedMotion?.();
  const follows = instance._pointerFollowEnabled !== false && !reduced && pointer?.active && pointer.lastMove > 0;
  const pull = follows ? Math.pow(clamp4(pointer.influence || 0, 0, 1), 0.7) : 0;
  const fixed = instance._skinFixedLight;
  const tx = fixed ? fixed.x : REST_LIGHT.x + (clamp4(pointer?.x / 48, -1, 1) - REST_LIGHT.x) * pull;
  const ty = fixed ? fixed.y : REST_LIGHT.y + (clamp4(pointer?.y / 34, -1, 1) - REST_LIGHT.y) * pull;
  const light = instance._skinLight ?? (instance._skinLight = { ...REST_LIGHT });
  if (reduced) {
    light.x = tx;
    light.y = ty;
  } else {
    light.x += ((Number.isFinite(tx) ? tx : REST_LIGHT.x) - light.x) * 0.18;
    light.y += ((Number.isFinite(ty) ? ty : REST_LIGHT.y) - light.y) * 0.18;
  }
  if (SKIN_CATALOG[name].native) {
    painters.native.joinNativeEyes(instance);
    painters.native.lightNative(instance, light.x, light.y);
  } else if (instance._material) {
    const last = instance._materialLight;
    if (last && Math.abs(last.x - light.x) < 5e-4 && Math.abs(last.y - light.y) < 5e-4) return;
    instance._materialLight = { x: light.x, y: light.y };
    instance._material.light(light.x, light.y);
  }
}
proto9._applySkinAttribute = function() {
  const value = this.getAttribute("skin");
  this._skinAttributeApplied = value;
  if (normalizeSkin(value) === void 0) {
    console.warn(`boopface: unknown skin "${value}". Use a skin number such as ${SKIN_NAMES[0]}, or none.`);
    this.setSkin(null);
  } else {
    this.setSkin(value);
  }
};
proto9.setSkin = function(value = null) {
  const name = normalizeSkin(value);
  if (name === void 0) throw new Error(`Unknown BoopFace skin: ${value}`);
  this._skinName = name;
  render(this);
  this._resumeFrames?.();
  return this;
};
proto9.getSkin = function() {
  return this._skinName ?? null;
};
proto9._applyColor = function(value) {
  baseApplyColor.call(this, value);
  const entry = this._skinShown ? SKIN_CATALOG[this._skinShown] : null;
  if (!entry || !this._head) return;
  this._head.setAttribute("fill", entry.native ? "url(#skin-base)" : `url(#material-${entry.material}-base)`);
};
registerAvatarExtension({
  name: "skins",
  draw() {
    if ((this._skinName ?? null) !== (this._skinShown ?? null)) render(this);
    updateLight(this);
  }
});

// src/boopface-runtime.js
var proto10 = boopface_extension_host_default.prototype;
var basePlay = proto10.play;
var baseNoteActivity = proto10.noteActivity;
var baseSleep = proto10.sleep;
var baseWake = proto10.wake;
var baseResetToIdle = proto10._resetToIdle;
var baseStartMorph = proto10._startMorph;
var baseAnimateHead = proto10._animateHead;
var baseUpdateBlink = proto10._updateBlink;
var baseUpdateLook2 = proto10._updateLook;
var baseUpdateHeadFollow = proto10._updateHeadFollow;
var baseUpdateDragJelly = proto10._updateDragJelly;
var baseOnPointerMove2 = proto10._onPointerMove;
var baseOnDragMove = proto10._onDragMove;
var baseOnDragStart = proto10._onDragStart;
var baseOnDragEnd = proto10._onDragEnd;
var baseResumeFrames = proto10._resumeFrames;
var baseCanPauseFrames = proto10._canPauseFrames;
var baseInput = proto10.input;
var baseStartWaiting = proto10.startWaiting;
var baseStopWaiting = proto10.stopWaiting;
var baseDraw = proto10._draw;
var ACTION_ALIASES = Object.freeze({
  idle: "idle",
  bored: "bored",
  waiting: "waiting",
  "waiting-spin": "waiting",
  wait: "waiting",
  "waiting-wrap": "waiting",
  "waiting-wave": "waiting",
  input: "input",
  affirm: "affirm",
  send: "affirm",
  success: "success",
  failure: "failure",
  failed: "failure",
  fail: "failure",
  wary: "wary",
  warning: "wary",
  inspect: "inspect",
  verify: "inspect",
  review: "inspect",
  angry: "angry",
  blocked: "angry",
  "policy-blocked": "angry",
  refuse: "refuse",
  error: "refuse",
  "system-error": "refuse",
  "connection-error": "refuse",
  surprise: "surprise",
  love: "love",
  random: "random",
  slot: "random",
  sleep: "sleep",
  wake: "wake"
});
var DEPRECATED_ACTIONS = Object.freeze({
  wait: "waiting-spin",
  send: "affirm",
  failed: "failure",
  fail: "failure",
  warning: "wary",
  verify: "inspect",
  review: "inspect",
  blocked: "angry",
  "policy-blocked": "angry",
  error: "refuse",
  "system-error": "refuse",
  "connection-error": "refuse",
  slot: "random"
});
var ACTION_IMPLEMENTATIONS = Object.freeze({
  "waiting-spin": "waiting",
  affirm: "send",
  wary: "warning",
  refuse: "error"
});
var warnedDeprecations = /* @__PURE__ */ new Set();
function warnDeprecatedAction(raw) {
  const replacement = DEPRECATED_ACTIONS[raw];
  if (!replacement || warnedDeprecations.has(raw)) return;
  warnedDeprecations.add(raw);
  console.warn(`boopface: action "${raw}" is deprecated, use "${replacement}". Old names stop working in 1.0.`);
}
function normalizeAction(name) {
  const raw = String(name || "").trim().toLowerCase();
  const canonical = Object.hasOwn(ACTION_ALIASES, raw) ? ACTION_ALIASES[raw] : null;
  if (canonical) warnDeprecatedAction(raw);
  return { raw, canonical, implementation: ACTION_IMPLEMENTATIONS[raw] ?? raw };
}
function wakePolicy(instance) {
  const value = String(instance.getAttribute("wake-on") || "activity").trim().toLowerCase();
  return value === "manual" || value === "interaction" ? value : "activity";
}
function requestedMotion(instance) {
  const value = String(instance.getAttribute("motion") || "auto").trim().toLowerCase();
  return value === "reduce" || value === "full" ? value : "auto";
}
function reducedMotion3(instance) {
  const requested = requestedMotion(instance);
  if (requested === "reduce") return true;
  if (requested === "full") return false;
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  return instance._runtimeMotionQuery?.matches === true;
}
function emitActionState(instance, record, phase, silent = false) {
  if (!record || phase !== "start" && record.terminal) return;
  if (phase !== "start") record.terminal = true;
  if (silent) return;
  instance.dispatchEvent(new CustomEvent("action-state", {
    detail: { action: record.action, phase, source: record.source },
    bubbles: true,
    composed: true
  }));
}
function cancelActiveAction(instance, { silent = false } = {}) {
  const record = instance._activeActionState;
  if (!record || record.terminal) return;
  if (instance._activeActionState === record) instance._activeActionState = null;
  emitActionState(instance, record, "cancel", silent);
}
function beginAction(instance, action, source, continuous = false) {
  clearAutoSleep(instance);
  cancelActiveAction(instance);
  const record = {
    id: (instance._actionStateSequence || 0) + 1,
    action,
    source,
    continuous,
    terminal: false
  };
  instance._actionStateSequence = record.id;
  instance._activeActionState = record;
  emitActionState(instance, record, "start");
  return record;
}
function finishAction(instance, record, phase = "end") {
  if (!record || record.terminal) return;
  if (instance._activeActionState !== record) return;
  instance._activeActionState = null;
  emitActionState(instance, record, phase);
  scheduleAutoSleep(instance);
}
function trackFiniteAction(instance, record, result) {
  if (record.continuous) return;
  if (result && typeof result.then === "function") {
    Promise.resolve(result).then(
      () => finishAction(instance, record, "end"),
      () => finishAction(instance, record, "cancel")
    );
  } else {
    finishAction(instance, record, "end");
  }
}
function applySize(instance) {
  instance._syncSizeAttribute();
  instance._runtimeSizeApplied = instance.hasAttribute("size");
}
function hasVisibleLayout(instance) {
  if (!instance.isConnected) return false;
  const rects = instance.getClientRects?.();
  if (!rects || rects.length === 0) return false;
  const rect = instance.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}
function cancelHeadAnimations(instance) {
  const animations = instance._headMotion?.getAnimations?.() || [];
  for (const animation of animations) animation.cancel();
  if (instance._headMotion) instance._headMotion.style.transform = "";
}
function cancelContinuousMotion(instance) {
  cancelHeadAnimations(instance);
  instance._blinkAnim = null;
  instance._blink = 1;
  instance._boredRoutine = null;
  instance._boredLookSpeed = null;
  if (instance._wanderTarget) instance._wanderTarget.x = instance._wanderTarget.y = 0;
  if (instance._wander) instance._wander.x = instance._wander.y = 0;
  if (instance._look) instance._look.x = instance._look.y = 0;
}
function dragAtRest(drag) {
  if (!drag || drag.active || drag.returning || drag.pendingReaction) return false;
  return Math.abs(drag.x) < 1e-4 && Math.abs(drag.y) < 1e-4 && Math.abs(drag.vx) < 1e-4 && Math.abs(drag.vy) < 1e-4 && Math.abs(drag.stretch) < 1e-4 && Math.abs(drag.shear) < 1e-4 && Math.abs(drag.pullX) < 1e-4 && Math.abs(drag.pullY) < 1e-4;
}
function clearIdleDragVisuals(instance) {
  if (!dragAtRest(instance._dragJelly)) return;
  if (instance._dragMotion) {
    instance._dragMotion.style.transform = "";
    instance._dragMotion.style.transformOrigin = "";
  }
  if (instance._headShape && instance._baseHeadPathD) {
    instance._headShape.setAttribute("d", instance._baseHeadPathD);
  }
}
function clearAutoSleep(instance) {
  if (!instance._runtimeAutoSleepTimer) return;
  clearTimeout(instance._runtimeAutoSleepTimer);
  instance._runtimeAutoSleepTimer = 0;
}
function autoSleepBlocked(instance) {
  const record = instance._activeActionState;
  return Boolean(
    !instance.isConnected || instance._runtimeDisconnecting || instance._sleeping || record && !record.terminal && record.source !== "interaction" || instance._waitingRequested || instance._waitingFx || instance._inputWanted || instance._state === "input" || instance._expressionLock || instance._gestureFx
  );
}
function scheduleAutoSleep(instance) {
  clearAutoSleep(instance);
  const delayMs = Number(instance._autoSleepMs);
  if (!Number.isFinite(delayMs) || delayMs <= 0 || autoSleepBlocked(instance)) return;
  const remaining = Math.max(0, instance._lastActivity + delayMs - performance.now());
  instance._runtimeAutoSleepTimer = setTimeout(() => {
    instance._runtimeAutoSleepTimer = 0;
    if (autoSleepBlocked(instance)) return;
    const currentDelay = Number(instance._autoSleepMs);
    if (!Number.isFinite(currentDelay) || currentDelay <= 0) return;
    const nextRemaining = instance._lastActivity + currentDelay - performance.now();
    if (nextRemaining > 1) {
      scheduleAutoSleep(instance);
      return;
    }
    const previousSource = instance._runtimeActionSource;
    instance._runtimeActionSource = "automatic";
    try {
      instance.sleep();
    } finally {
      instance._runtimeActionSource = previousSource;
    }
  }, remaining);
}
function requestVisualCommit(instance) {
  if (!instance.isConnected || instance._runtimeDisconnecting) return;
  instance._runtimeVisualDirty = true;
  instance._resumeFrames?.();
}
function smilStillSeconds(svg) {
  const first = svg.querySelector("animate, animateTransform");
  if (!first) return 0;
  const match = /^\s*([\d.]+)(ms|s)?\s*$/i.exec(String(first.getAttribute("dur") || ""));
  if (!match) return 0;
  const value = Number(match[1]);
  const seconds = match[2] && match[2].toLowerCase() === "ms" ? value / 1e3 : value;
  return Number.isFinite(seconds) && seconds > 0 ? seconds / 2 : 0;
}
function syncSvgAnimations(instance) {
  const svg = instance.shadowRoot?.querySelector?.("svg");
  if (!svg || typeof svg.pauseAnimations !== "function") return;
  const reduced = instance._runtimeLastReducedMotion === true;
  try {
    if (reduced) {
      svg.pauseAnimations();
      svg.setCurrentTime(smilStillSeconds(svg));
    } else {
      svg.unpauseAnimations();
    }
  } catch (_) {
  }
}
function syncMotionPreference(instance) {
  const reduced = reducedMotion3(instance);
  if (instance._runtimeLastReducedMotion === reduced) return reduced;
  instance._runtimeLastReducedMotion = reduced;
  instance._runtimeVisualDirty = true;
  syncSvgAnimations(instance);
  instance.dispatchEvent(new CustomEvent("motion-preference-change", {
    detail: { reduced },
    composed: true
  }));
  if (reduced) cancelContinuousMotion(instance);
  return reduced;
}
function clearDragGeometry(instance, { preserveClick = false, releaseCapture = true } = {}) {
  const drag = instance._dragJelly;
  if (!drag) return;
  const pointerId = drag.pointerId;
  const suppressClick = preserveClick && drag.moved;
  drag.active = false;
  drag.returning = false;
  drag.snapped = false;
  drag.pointerId = null;
  drag.pendingReaction = null;
  drag.targetX = drag.targetY = drag.x = drag.y = drag.vx = drag.vy = 0;
  drag.targetStretch = drag.stretch = drag.stretchVel = 0;
  drag.targetShear = drag.shear = drag.shearVel = 0;
  drag.targetPullX = drag.targetPullY = drag.pullX = drag.pullY = drag.pullVX = drag.pullVY = 0;
  drag.angle = 0;
  drag.maxDist = 0;
  drag.ux = drag.uy = 0;
  drag.anchorX = drag.anchorY = 50;
  instance._pendingDragEvent = null;
  if (releaseCapture && pointerId != null) {
    try {
      instance.releasePointerCapture(pointerId);
    } catch (_) {
    }
  }
  if (instance._dragMotion) {
    instance._dragMotion.style.transform = "";
    instance._dragMotion.style.transformOrigin = "";
  }
  if (instance._headShape && instance._baseHeadPathD) {
    instance._headShape.setAttribute("d", instance._baseHeadPathD);
  }
  instance._suppressClick = suppressClick;
}
function programActionOwnsExpression(instance) {
  const record = instance._activeActionState;
  if (record && !record.terminal && record.source !== "interaction") return true;
  return Boolean(
    instance._waitingRequested || instance._waitingFx || instance._inputWanted || instance._inspectFx || instance._loveFx || instance._randomFx || instance._failureFx || instance._warningFx || instance._systemErrorShake || instance._sleeping || instance._expressionLock && instance._state !== "idle"
  );
}
function startDragReaction(instance, reaction) {
  if (!reaction || programActionOwnsExpression(instance)) return;
  const result = reaction === "angry" ? instance.angry({ fromDrag: true }) : instance.success({ fromDrag: true });
  const record = beginAction(instance, "reaction", "interaction", false);
  trackFiniteAction(instance, record, result);
}
function finishDragReturn(instance, reaction) {
  clearDragGeometry(instance, { preserveClick: true, releaseCapture: false });
  startDragReaction(instance, reaction);
}
function applyDragTransform(instance) {
  const drag = instance._dragJelly;
  if (!drag) return;
  instance._applyHeadDeform?.();
  if (!instance._dragMotion) return;
  const sx = 1 + drag.stretch;
  const sy = 1 - drag.stretch * 0.3;
  const shearDeg = drag.shear * 180 / Math.PI;
  instance._dragMotion.style.transformOrigin = `${drag.anchorX.toFixed(2)}% ${drag.anchorY.toFixed(2)}%`;
  instance._dragMotion.style.transform = `translate(${drag.x.toFixed(2)}px, ${drag.y.toFixed(2)}px) rotate(${drag.angle.toFixed(4)}rad) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) skewY(${shearDeg.toFixed(3)}deg) rotate(${(-drag.angle).toFixed(4)}rad)`;
}
function flushPointerWork(instance) {
  const pointer = instance._pendingPointerEvent;
  instance._pendingPointerEvent = null;
  if (pointer) {
    baseOnPointerMove2.call(instance, pointer);
    instance._runtimePointerFlushCount = (instance._runtimePointerFlushCount || 0) + 1;
  }
  const drag = instance._pendingDragEvent;
  instance._pendingDragEvent = null;
  if (drag && instance._dragJelly?.active && drag.pointerId === instance._dragJelly.pointerId) {
    baseOnDragMove.call(instance, drag);
    instance._runtimeDragFlushCount = (instance._runtimeDragFlushCount || 0) + 1;
  }
}
function setRuntimeVisible(instance, visible) {
  const next = visible === true;
  if (instance._runtimeVisible === next) return;
  instance._runtimeVisible = next;
  if (!next) {
    instance._cancelGesture?.();
    if (instance._raf) cancelAnimationFrame(instance._raf);
    instance._raf = 0;
    instance._framePaused = true;
    instance._pendingPointerEvent = null;
    if (instance._dragJelly?.active || instance._dragJelly?.returning) {
      clearDragGeometry(instance, { preserveClick: true });
    }
    cancelHeadAnimations(instance);
    if (instance._antennaSpring) {
      instance._antennaSpring.vx = 0;
      instance._antennaSpring.vy = 0;
      instance._antennaSpring.initialized = false;
    }
    return;
  }
  instance._resumeFrames?.();
}
function handleMotionChange(instance) {
  const reduced = syncMotionPreference(instance);
  if (reduced) {
    cancelContinuousMotion(instance);
    instance._pose = { ...instance._toPose };
    instance._fromPose = { ...instance._toPose };
    instance._morphDuration = 0;
    if (instance._dragJelly?.returning) finishDragReturn(instance, instance._dragJelly.pendingReaction);
  }
  requestVisualCommit(instance);
  scheduleAutoSleep(instance);
}
function ensureRuntime(instance) {
  if (instance._runtimePolicyReady || !instance.isConnected || instance._runtimeDisconnecting) return;
  instance._runtimePolicyReady = true;
  if (!instance.style.touchAction) instance.style.touchAction = "pinch-zoom";
  applySize(instance);
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = () => handleMotionChange(instance);
    instance._runtimeMotionQuery = query;
    instance._runtimeMotionListener = listener;
    if (query.addEventListener) query.addEventListener("change", listener);
    else query.addListener?.(listener);
  }
  if (typeof MutationObserver !== "undefined") {
    instance._runtimeAttributeObserver = new MutationObserver((records) => {
      let motionChanged = false;
      let autoSleepChanged = false;
      for (const record of records) {
        if (record.attributeName === "size") applySize(instance);
        if (record.attributeName === "motion") motionChanged = true;
        if (record.attributeName === "auto-sleep") autoSleepChanged = true;
        if (record.attributeName === "skin") instance._applySkinAttribute?.();
      }
      if (motionChanged) handleMotionChange(instance);
      if (autoSleepChanged) scheduleAutoSleep(instance);
    });
    instance._runtimeAttributeObserver.observe(instance, {
      attributes: true,
      attributeFilter: ["size", "motion", "wake-on", "auto-sleep", "skin"]
    });
  }
  if (instance.hasAttribute("skin") && instance.getAttribute("skin") !== instance._skinAttributeApplied) instance._applySkinAttribute?.();
  if (typeof IntersectionObserver !== "undefined") {
    instance._runtimeIntersectionObserver = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      instance._runtimeIntersecting = entry.isIntersecting;
      setRuntimeVisible(instance, entry.isIntersecting && hasVisibleLayout(instance));
    });
    instance._runtimeIntersectionObserver.observe(instance);
  }
  if (typeof ResizeObserver !== "undefined") {
    instance._runtimeResizeObserver = new ResizeObserver(() => {
      const inView = instance._runtimeIntersecting !== false;
      setRuntimeVisible(instance, inView && hasVisibleLayout(instance));
    });
    instance._runtimeResizeObserver.observe(instance);
  }
  instance._runtimeVisible = hasVisibleLayout(instance);
  instance._runtimeLostCapture = (event) => {
    if (instance._gestureFx?.held && event.pointerId === instance._gestureFx.pointerId) {
      instance._cancelGesture?.();
    }
    if (instance._dragJelly?.active && event.pointerId === instance._dragJelly.pointerId) {
      clearDragGeometry(instance, { preserveClick: false, releaseCapture: false });
    }
  };
  instance.addEventListener("lostpointercapture", instance._runtimeLostCapture);
  if (!instance._runtimeLoopWrapped && typeof instance._loop === "function") {
    const loop = instance._loop;
    instance._loop = (ts) => {
      flushPointerWork(instance);
      return loop(ts);
    };
    instance._runtimeLoopWrapped = true;
  }
  scheduleAutoSleep(instance);
}
function teardownRuntime(instance) {
  clearAutoSleep(instance);
  cancelContinuousMotion(instance);
  instance._runtimeIntersectionObserver?.disconnect();
  instance._runtimeResizeObserver?.disconnect();
  instance._runtimeAttributeObserver?.disconnect();
  if (instance._runtimeMotionQuery && instance._runtimeMotionListener) {
    if (instance._runtimeMotionQuery.removeEventListener) {
      instance._runtimeMotionQuery.removeEventListener("change", instance._runtimeMotionListener);
    } else {
      instance._runtimeMotionQuery.removeListener?.(instance._runtimeMotionListener);
    }
  }
  if (instance._runtimeLostCapture) {
    instance.removeEventListener("lostpointercapture", instance._runtimeLostCapture);
  }
  instance._runtimeIntersectionObserver = null;
  instance._runtimeResizeObserver = null;
  instance._runtimeAttributeObserver = null;
  instance._runtimeMotionQuery = null;
  instance._runtimeMotionListener = null;
  instance._runtimeLostCapture = null;
  instance._runtimePolicyReady = false;
  instance._runtimeVisible = false;
  instance._runtimeLastReducedMotion = void 0;
  instance._runtimeVisualDirty = false;
  instance._pendingPointerEvent = null;
  instance._pendingDragEvent = null;
}
function eventTargetsAvatar(event, instance) {
  const path = event?.composedPath?.();
  if (Array.isArray(path)) return path.includes(instance);
  return event?.target === instance || instance.contains?.(event?.target);
}
proto10._isReducedMotion = function() {
  return reducedMotion3(this);
};
proto10._syncSvgAnimations = function() {
  syncSvgAnimations(this);
};
proto10.noteActivity = function(wake = true) {
  ensureRuntime(this);
  const shouldWake = wake !== false && (this._sleeping || this._state === "sleep");
  const result = baseNoteActivity.call(this, false);
  scheduleAutoSleep(this);
  if (shouldWake) this.wake();
  return result;
};
proto10._noteEnvironmentActivity = function(event) {
  ensureRuntime(this);
  const shouldConsiderWake = this._sleeping || this._state === "sleep";
  const result = baseNoteActivity.call(this, false);
  scheduleAutoSleep(this);
  if (!shouldConsiderWake) return result;
  const policy = wakePolicy(this);
  const shouldWake = policy === "activity" || policy === "interaction" && eventTargetsAvatar(event, this);
  if (!shouldWake) return result;
  const previousSource = this._runtimeActionSource;
  this._runtimeActionSource = "automatic";
  try {
    return this.wake();
  } finally {
    this._runtimeActionSource = previousSource;
  }
};
proto10._resetToIdle = function(notify = true) {
  const previous = this._runtimeResetNotify;
  this._runtimeResetNotify = notify;
  try {
    return baseResetToIdle.call(this, notify);
  } finally {
    this._runtimeResetNotify = previous;
    scheduleAutoSleep(this);
  }
};
proto10._startMorph = function(target, duration, ease) {
  const reduced = reducedMotion3(this);
  const result = baseStartMorph.call(this, target, reduced ? 0 : duration, ease);
  if (reduced) requestVisualCommit(this);
  return result;
};
proto10._animateHead = function(frames, duration) {
  if (reducedMotion3(this)) {
    cancelHeadAnimations(this);
    return void 0;
  }
  return baseAnimateHead.call(this, frames, duration);
};
proto10._updateBlink = function(now) {
  if (!reducedMotion3(this)) return baseUpdateBlink.call(this, now);
  this._blinkAnim = null;
  this._blink = 1;
};
proto10._updateLook = function(now, dt) {
  if (!reducedMotion3(this)) return baseUpdateLook2.call(this, now, dt);
  this._boredRoutine = null;
  this._boredLookSpeed = null;
  this._wanderTarget.x = this._wanderTarget.y = 0;
  this._wander.x = this._wander.y = 0;
  this._look.x = this._look.y = 0;
};
proto10._updateHeadFollow = function(now, dt) {
  if (!reducedMotion3(this)) return baseUpdateHeadFollow.call(this, now, dt);
  this._headFollowPose.x = this._headFollowPose.y = this._headFollowPose.rot = 0;
  this._headFollowVel.x = this._headFollowVel.y = this._headFollowVel.rot = 0;
  if (this._headFollow) this._headFollow.setAttribute("transform", "");
};
proto10._updateDragJelly = function(dt) {
  const drag = this._dragJelly;
  if (!reducedMotion3(this)) {
    const result = baseUpdateDragJelly.call(this, dt);
    clearIdleDragVisuals(this);
    return result;
  }
  if (!drag) return;
  if (drag.active) {
    drag.x = drag.targetX;
    drag.y = drag.targetY;
    drag.stretch = drag.targetStretch;
    drag.shear = drag.targetShear;
    drag.pullX = drag.targetPullX;
    drag.pullY = drag.targetPullY;
    applyDragTransform(this);
  } else if (drag.returning) {
    finishDragReturn(this, drag.pendingReaction);
  }
  clearIdleDragVisuals(this);
};
proto10._onPointerMove = function(event) {
  ensureRuntime(this);
  if (this._runtimeVisible === false) return;
  if (this._pointerFollowEnabled === false) return;
  this._pendingPointerEvent = {
    clientX: event.clientX,
    clientY: event.clientY
  };
  if (this._sleeping && this._framePaused) return;
  this._resumeFrames?.();
};
proto10._onDragMove = function(event) {
  ensureRuntime(this);
  if (this._gestureFx) {
    this._moveGesture(event);
    return;
  }
  if (!this._dragJelly?.active || event.pointerId !== this._dragJelly.pointerId) return;
  this._pendingDragEvent = {
    clientX: event.clientX,
    clientY: event.clientY,
    pointerId: event.pointerId
  };
  this._resumeFrames?.();
};
proto10._onDragStart = function(event) {
  ensureRuntime(this);
  if (this._dragJelly?.active) return;
  if (event.pointerType === "touch" && event.isPrimary === false) return;
  if (this._gestureFx?.held) return;
  if (this._startGesture?.(event)) return;
  return baseOnDragStart.call(this, event);
};
proto10._startHeadDragFromGesture = function(event, start) {
  baseOnDragStart.call(this, {
    button: 0,
    clientX: start.startX,
    clientY: start.startY,
    pointerId: event.pointerId,
    pointerType: start.pointerType
  });
  baseOnDragMove.call(this, event);
};
proto10._beginGestureAction = function(kind) {
  beginAction(this, kind, "interaction", true);
};
proto10._endGestureAction = function(phase, react = false, silent = false) {
  const record = this._activeActionState;
  if (record && (record.action === "squeeze" || record.action === "antenna-drag")) {
    if (silent) cancelActiveAction(this, { silent: true });
    else finishAction(this, record, phase);
  }
  if (react) startDragReaction(this, "angry");
};
proto10._onDragEnd = function(event) {
  if (this._gestureFx) {
    this._endGesture(event);
    return;
  }
  const drag = this._dragJelly;
  if (!drag?.active || event.pointerId !== drag.pointerId) return;
  flushPointerWork(this);
  if (event.type === "pointercancel") {
    clearDragGeometry(this, { preserveClick: false });
    return;
  }
  baseOnDragEnd.call(this, event);
  if (reducedMotion3(this) && drag.returning) finishDragReturn(this, drag.pendingReaction);
};
proto10._finishDragReturn = function(reaction) {
  finishDragReturn(this, reaction);
};
proto10._resumeFrames = function() {
  if (!this.isConnected || this._runtimeDisconnecting) return;
  ensureRuntime(this);
  if (this._runtimeVisible === false) return;
  if (syncMotionPreference(this)) this._runtimeVisualDirty = true;
  return baseResumeFrames.call(this);
};
proto10._draw = function(now) {
  syncMotionPreference(this);
  const result = baseDraw.call(this, now);
  this._runtimeVisualDirty = false;
  return result;
};
proto10._canPauseFrames = function(now) {
  if (this._runtimeVisible === false) return true;
  const reduced = syncMotionPreference(this);
  if (!reduced) return baseCanPauseFrames.call(this, now);
  if (this._pendingPointerEvent || this._pendingDragEvent || this._runtimeVisualDirty) return false;
  return true;
};
function playNoOp(instance, canonical) {
  if (canonical === "wake") return !instance._sleeping && instance._state !== "sleep";
  if (canonical === "sleep") return instance._sleeping === true;
  if (canonical === "input") return instance._inputWanted || instance._state === "input";
  return false;
}
function leaveSleepForAction(instance) {
  if (!instance._sleeping && instance._state !== "sleep") return;
  instance._sleeping = false;
  instance.setState("idle", { duration: reducedMotion3(instance) ? 0 : 120 });
}
function prepareReplacement(instance, canonical) {
  instance._cancelGesture?.();
  clearAutoSleep(instance);
  cancelActiveAction(instance);
  clearDragGeometry(instance, { preserveClick: true });
  instance._cancelPendingWaits?.();
  if (canonical !== "sleep" && canonical !== "wake" && canonical !== "idle") {
    leaveSleepForAction(instance);
  }
}
proto10.play = function(name) {
  ensureRuntime(this);
  const { canonical, implementation } = normalizeAction(name);
  if (!canonical) {
    const action = String(name || "").trim().toLowerCase();
    if (!hasAvatarAction(action)) throw new Error(`Unknown BoopFace action: ${name}`);
    this._runtimeInPlay = true;
    try {
      return basePlay.call(this, action);
    } finally {
      this._runtimeInPlay = false;
    }
  }
  if (playNoOp(this, canonical)) return this;
  if (canonical === "idle") return basePlay.call(this, implementation);
  prepareReplacement(this, canonical);
  let result;
  this._runtimeInPlay = true;
  try {
    result = basePlay.call(this, implementation);
  } finally {
    this._runtimeInPlay = false;
  }
  const record = beginAction(this, canonical, "api", canonical === "input");
  trackFiniteAction(this, record, result);
  if (reducedMotion3(this)) queueMicrotask(() => cancelHeadAnimations(this));
  return result;
};
proto10.input = function(active = true) {
  if (this._runtimeInPlay) return baseInput.call(this, active);
  ensureRuntime(this);
  if (active) {
    if (this._inputWanted || this._state === "input") return this;
    prepareReplacement(this, "input");
    const result2 = baseInput.call(this, true);
    beginAction(this, "input", "api", true);
    return result2;
  }
  const record = this._activeActionState?.action === "input" ? this._activeActionState : null;
  const result = baseInput.call(this, false);
  if (record) finishAction(this, record, "end");
  return result;
};
proto10.startWaiting = async function(options = {}) {
  ensureRuntime(this);
  clearAutoSleep(this);
  const result = await baseStartWaiting.call(this, options);
  if (this._waitingRequested && this._waitingFx) beginAction(this, "waiting", "api", true);
  return result;
};
proto10.stopWaiting = function() {
  ensureRuntime(this);
  const record = this._activeActionState?.action === "waiting" ? this._activeActionState : null;
  this._runtimeEndingWaiting = Boolean(record);
  let result;
  try {
    result = baseStopWaiting.call(this);
  } finally {
    this._runtimeEndingWaiting = false;
  }
  if (record) finishAction(this, record, "end");
  return result;
};
proto10.sleep = function() {
  if (this._runtimeInPlay) return baseSleep.call(this);
  ensureRuntime(this);
  if (this._sleeping) return this;
  prepareReplacement(this, "sleep");
  const source = this._runtimeActionSource || "api";
  const result = baseSleep.call(this);
  const record = beginAction(this, "sleep", source, false);
  trackFiniteAction(this, record, result);
  return result;
};
proto10.wake = function() {
  if (this._runtimeInPlay) return baseWake.call(this);
  ensureRuntime(this);
  if (!this._sleeping && this._state !== "sleep") return this;
  prepareReplacement(this, "wake");
  const source = this._runtimeActionSource || "api";
  const result = baseWake.call(this);
  const record = beginAction(this, "wake", source, false);
  trackFiniteAction(this, record, result);
  return result;
};
proto10._autoSleep = function() {
};
proto10._scheduleAutoSleep = function() {
  scheduleAutoSleep(this);
};
proto10._teardownRuntime = function() {
  teardownRuntime(this);
};
function setMask(top, bottom, topY, bottomY, topAngle = 0, bottomAngle = 0) {
  if (top) {
    top.setAttribute("y", (topY - 90).toFixed(2));
    top.setAttribute("height", "90");
    top.setAttribute("transform", `rotate(${topAngle.toFixed(2)} 0 ${topY.toFixed(2)})`);
  }
  if (bottom) {
    bottom.setAttribute("y", bottomY.toFixed(2));
    bottom.setAttribute("height", "90");
    bottom.setAttribute("transform", `rotate(${bottomAngle.toFixed(2)} 0 ${bottomY.toFixed(2)})`);
  }
}
function setEye(eye, x, y = 126, sx = 1, sy = 1) {
  if (eye) eye.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
}
function drawReducedState(instance) {
  if (!reducedMotion3(instance)) return;
  if (instance._state === "input") {
    instance._leftInputBase?.setAttribute("opacity", "1");
    instance._rightInputBase?.setAttribute("opacity", "1");
  }
  if (instance._antennaDot) instance._antennaDot.style.opacity = "1";
  if (instance._waitingFx) {
    setEye(instance._leftEye, 100, 126, 0.92, 1);
    setEye(instance._rightEye, 140, 126, 0.92, 1);
    return;
  }
  if (instance._inspectFx) {
    setEye(instance._leftEye, 86);
    setEye(instance._rightEye, 154);
    setMask(instance._leftTop, instance._leftBottom, -8, 8);
    setMask(instance._rightTop, instance._rightBottom, -8, 8);
    return;
  }
  if (instance._warningFx) {
    setEye(instance._leftEye, 100, 126, 1.16, 1.1);
    setEye(instance._rightEye, 172, 132, 0.84, 0.96);
    setMask(instance._leftTop, instance._leftBottom, -18, 35, 8, 0);
    setMask(instance._rightTop, instance._rightBottom, -20, 36, -7, 0);
    return;
  }
  if (instance._systemErrorShake) {
    setMask(instance._leftTop, instance._leftBottom, -5, 36, -15, 0);
    setMask(instance._rightTop, instance._rightBottom, -5, 36, 15, 0);
  }
}
for (const property of ["_waitingFx", "_inspectFx", "_loveFx", "_randomFx", "_failureFx", "_warningFx", "_systemErrorShake"]) {
  const slot = Symbol(property);
  Object.defineProperty(proto10, property, {
    configurable: true,
    get() {
      return this[slot];
    },
    set(value) {
      this[slot] = value;
      this._runtimeVisualDirty = true;
      if (this.isConnected && !this._runtimeDisconnecting && syncMotionPreference(this)) {
        requestVisualCommit(this);
        queueMicrotask(() => {
          if (this.isConnected && !this._runtimeDisconnecting && syncMotionPreference(this)) {
            cancelContinuousMotion(this);
          }
        });
      }
    }
  });
}
registerAvatarExtension({
  name: "runtime-policy",
  reset() {
    const silent = this._runtimeResetNotify === false;
    if (!this._runtimeEndingWaiting) cancelActiveAction(this, { silent });
    clearDragGeometry(this, { preserveClick: !silent });
    this._pendingPointerEvent = null;
  },
  draw() {
    ensureRuntime(this);
    drawReducedState(this);
  }
});

// accessories/top-hat.js
var top_hat_default = {
  id: "cardinal.top-hat",
  label: "Top hat",
  anchors: ["head-top"],
  anchorOffset: 1,
  defaultColor: "#191b20",
  draw({ element, color, root }) {
    element("ellipse", { cx: 0, cy: 0, rx: 62, ry: 11, fill: color }, root);
    element("path", { d: "M -34 1 L -29 -58 Q 0 -66 29 -58 L 34 1 Z", fill: color }, root);
    element("path", { d: "M -30 -15 L 30 -15 L 31 -5 L -31 -5 Z", fill: "#fff", "fill-opacity": ".13" }, root);
    element("ellipse", { cx: -11, cy: -55, rx: 9, ry: 3, fill: "#fff", "fill-opacity": ".12" }, root);
  }
};

// accessories/glasses.js
var glasses_default = {
  id: "cardinal.glasses",
  label: "Glasses",
  anchors: ["eyes"],
  defaultColor: "#262b33",
  draw({ element, color, root, box, clamp: clamp6 }) {
    root.setAttribute("fill", "none");
    root.setAttribute("stroke", color);
    root.setAttribute("stroke-linecap", "round");
    element("rect", {
      x: 54,
      y: 94,
      width: 64,
      height: 64,
      rx: 20,
      fill: color,
      "fill-opacity": ".12",
      "stroke-width": 6
    }, root);
    element("rect", {
      x: 122,
      y: 94,
      width: 64,
      height: 64,
      rx: 20,
      fill: color,
      "fill-opacity": ".12",
      "stroke-width": 6
    }, root);
    element("path", { d: "M 118 116 Q 120 110 122 116", "stroke-width": 5 }, root);
    const leftEnd = clamp6(box.x + 14, 4, 50);
    const rightEnd = clamp6(box.x + box.width - 14, 190, 236);
    element("path", {
      d: `M 52 112 L ${leftEnd.toFixed(2)} 106`,
      "stroke-width": 5,
      "data-temple": "left"
    }, root);
    element("path", {
      d: `M 188 112 L ${rightEnd.toFixed(2)} 106`,
      "stroke-width": 5,
      "data-temple": "right"
    }, root);
    element("path", { d: "M 65 107 L 77 101", stroke: "#fff", "stroke-opacity": ".34", "stroke-width": 3 }, root);
    element("path", { d: "M 133 107 L 145 101", stroke: "#fff", "stroke-opacity": ".34", "stroke-width": 3 }, root);
  }
};

// accessories/halo.js
var halo_default = {
  id: "cardinal.halo",
  label: "Halo",
  anchors: ["head-top"],
  anchorOffset: 24,
  defaultColor: "#f4c84b",
  draw({ element, color, root }) {
    element("ellipse", {
      cx: 0,
      cy: 0,
      rx: 56,
      ry: 14,
      fill: "none",
      stroke: color,
      "stroke-width": 20,
      opacity: ".16"
    }, root);
    element("ellipse", {
      cx: 0,
      cy: 0,
      rx: 56,
      ry: 14,
      fill: "none",
      stroke: color,
      "stroke-width": 8
    }, root);
  }
};

// accessories/registry.js
var ACCESSORY_ANCHORS = Object.freeze(["head-top", "eyes"]);
var ID_PATTERN = /^[a-z0-9][a-z0-9-]*\.[a-z0-9][a-z0-9-]*$/;
var ALIASES = Object.freeze({
  hat: "top-hat",
  tophat: "top-hat",
  spectacles: "glasses",
  aureole: "halo"
});
var registry = /* @__PURE__ */ new Map();
var byKind = /* @__PURE__ */ new Map();
var fail = (message) => {
  throw new Error(message);
};
function accessoryKind(id) {
  const text = String(id ?? "").trim().toLowerCase();
  const dot = text.lastIndexOf(".");
  return dot === -1 ? text : text.slice(dot + 1);
}
function normalizeAlias(value) {
  const raw = String(value ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
  return ALIASES[raw] || raw;
}
function unknown(value) {
  const known = listAccessories().map((accessory) => accessory.id);
  const hint = known.length ? ` Use ${known.join(", ")} or a bare kind.` : "";
  return new Error(`Unknown BoopFace accessory: ${value}.${hint}`);
}
function validate(definition) {
  if (!definition || typeof definition !== "object") {
    fail("A BoopFace accessory needs an object definition.");
  }
  const id = String(definition.id ?? "").trim().toLowerCase();
  if (!ID_PATTERN.test(id)) {
    fail(`BoopFace accessory id must be namespaced, such as cardinal.top-hat (got "${definition.id}").`);
  }
  const label = String(definition.label ?? "").trim() || accessoryKind(id);
  const anchors = [...new Set((definition.anchors ?? []).map((anchor) => String(anchor).trim().toLowerCase()))];
  if (!anchors.length || anchors.some((anchor) => !ACCESSORY_ANCHORS.includes(anchor))) {
    fail(`BoopFace accessory "${id}" needs anchors from ${ACCESSORY_ANCHORS.join(", ")}.`);
  }
  const defaultColor = String(definition.defaultColor ?? "").trim();
  if (!defaultColor) {
    fail(`BoopFace accessory "${id}" needs a defaultColor.`);
  }
  if (typeof definition.draw !== "function") {
    fail(`BoopFace accessory "${id}" needs a draw(ctx) function.`);
  }
  const anchorOffset = Number(definition.anchorOffset ?? 0);
  if (!Number.isFinite(anchorOffset)) {
    fail(`BoopFace accessory "${id}" has a non-numeric anchorOffset.`);
  }
  const category = definition.category == null ? null : String(definition.category).trim().toLowerCase() || null;
  return Object.freeze({
    id,
    label,
    anchors: Object.freeze(anchors),
    anchorOffset,
    defaultColor,
    category,
    draw: definition.draw
  });
}
function registerAccessory(definition) {
  const accessory = validate(definition);
  if (registry.has(accessory.id)) {
    fail(`BoopFace accessory already registered: ${accessory.id}`);
  }
  const kind = accessoryKind(accessory.id);
  registry.set(accessory.id, accessory);
  const ids = byKind.get(kind) ?? [];
  ids.push(accessory.id);
  byKind.set(kind, ids);
  return () => unregisterAccessory(accessory.id);
}
function unregisterAccessory(value) {
  const id = typeof value === "object" && value ? String(value.id ?? "").trim().toLowerCase() : String(value ?? "").trim().toLowerCase();
  const accessory = registry.get(id);
  if (!accessory) return false;
  registry.delete(id);
  const kind = accessoryKind(id);
  const ids = (byKind.get(kind) ?? []).filter((candidate) => candidate !== id);
  if (ids.length) byKind.set(kind, ids);
  else byKind.delete(kind);
  return true;
}
function resolveAccessory(value) {
  const raw = normalizeAlias(value);
  if (!raw) throw unknown(value);
  if (raw.includes(".")) {
    const exact = registry.get(raw);
    if (!exact) throw unknown(value);
    return exact;
  }
  const ids = byKind.get(raw);
  if (!ids?.length) throw unknown(value);
  if (ids.length > 1) {
    fail(`BoopFace accessory "${raw}" is ambiguous; use ${ids.join(" or ")}.`);
  }
  const accessory = registry.get(ids[0]);
  if (!accessory) throw unknown(value);
  return accessory;
}
function listAccessories() {
  return [...registry.values()];
}

// accessories/jester-hat.js
var INK = "#221327";
var GOLD = "#f0c14b";
var GOLD_DARK = "#9a7422";
var jester_hat_default = {
  id: "cardinal.jester-hat",
  label: "Jester hat",
  anchors: ["head-top"],
  anchorOffset: -14,
  defaultColor: "#8c2f4f",
  draw({ element, color, root }) {
    element("path", {
      d: "M -50 8 Q 0 18 50 8 Q 0 30 -50 8 Z",
      fill: "#000",
      opacity: ".3"
    }, root);
    element("path", {
      d: "M -42 -16 C -56 -28 -68 -34 -86 -32 C -80 -24 -72 -16 -62 -10 C -56 -7 -50 -6 -44 -6 Z",
      fill: color
    }, root);
    element("path", {
      d: "M 42 -16 C 56 -28 68 -34 86 -32 C 80 -24 72 -16 62 -10 C 56 -7 50 -6 44 -6 Z",
      fill: INK
    }, root);
    element("path", {
      d: "M -14 -26 C -16 -38 -10 -48 -2 -56 C 6 -48 12 -38 14 -26 L -2 -22 Z",
      fill: INK
    }, root);
    element("path", {
      d: "M -50 6 Q -54 -12 -36 -20 Q -28 -24 -16 -26 L -16 4 Q -34 11 -50 6 Z",
      fill: color
    }, root);
    element("path", {
      d: "M -16 -26 Q 0 -27 18 -22 Q 40 -13 50 6 Q 26 12 0 4 Q -8 7 -16 4 Z",
      fill: INK
    }, root);
    element("path", {
      d: "M -50 6 Q 0 1 50 6",
      fill: "none",
      stroke: GOLD,
      "stroke-width": 4,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M -18 -21 C -10 -25 -4 -26 0 -26",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".16",
      "stroke-width": 3,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M -38 -16 C -42 -6 -46 0 -50 3",
      fill: "none",
      stroke: GOLD_DARK,
      "stroke-width": 2,
      opacity: ".6"
    }, root);
    for (const [x, y, r] of [[-86, -32, 7], [0, -59, 7.6], [86, -32, 7]]) {
      element("circle", { cx: x, cy: y, r: r + 1.6, fill: INK }, root);
      element("circle", { cx: x, cy: y, r, fill: GOLD }, root);
      element("circle", { cx: x - r * 0.34, cy: y - r * 0.34, r: r * 0.3, fill: "#fff", opacity: ".55" }, root);
      element("circle", { cx: x, cy: y + r * 0.44, r: r * 0.22, fill: GOLD_DARK }, root);
    }
  }
};

// accessories/wizard-hat.js
var DEEP = "#241a3d";
var GOLD2 = "#f0c14b";
function star(x, y, r) {
  return `M ${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z`;
}
var wizard_hat_default = {
  id: "cardinal.wizard-hat",
  label: "Wizard hat",
  anchors: ["head-top"],
  anchorOffset: -12,
  defaultColor: "#4a3780",
  draw({ element, color, root }) {
    element("path", {
      d: "M -84 6 Q -70 -10 -40 -6 Q -14 -14 8 -8 Q 42 -16 66 -6 Q 84 -8 84 6 Q 52 20 10 16 Q -34 20 -84 6 Z",
      fill: DEEP
    }, root);
    element("path", {
      d: "M -84 6 Q -52 16 -10 14 Q 34 18 84 6",
      fill: "none",
      stroke: GOLD2,
      "stroke-width": 2.5,
      opacity: ".55"
    }, root);
    element("path", {
      d: "M -30 4 C -27 -24 -16 -46 2 -58 C 16 -68 30 -66 38 -54 C 30 -58 22 -55 16 -48 C 28 -43 32 -30 34 -14 L 34 -2 C 16 4 -6 6 -30 4 Z",
      fill: color
    }, root);
    element("path", {
      d: "M -30 4 C -27 -20 -23 -32 -19 -40 L 30 -40 C 29 -27 31 -15 34 -2 C 16 4 -6 6 -30 4 Z",
      fill: DEEP,
      opacity: ".92"
    }, root);
    element("path", {
      d: "M 6 -55 C 18 -63 30 -61 37 -52 C 28 -55 19 -50 16 -44 C 26 -36 30 -24 32 -12 L 32 -3 C 20 1 12 2 4 3 C 14 -12 12 -34 6 -55 Z",
      fill: "#000",
      opacity: ".22"
    }, root);
    element("path", {
      d: "M -28 -2 Q 2 -10 34 -2 L 33 3 Q 2 -4 -27 3 Z",
      fill: DEEP
    }, root);
    element("path", {
      d: "M -28 -2 Q 2 -10 34 -2",
      fill: "none",
      stroke: GOLD2,
      "stroke-width": 3,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M -22 -12 C -20 -30 -12 -42 0 -50",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".16",
      "stroke-width": 4,
      "stroke-linecap": "round"
    }, root);
    for (const [x, y, r, o] of [[-12, -26, 7, ".95"], [12, -34, 5, ".8"], [22, -16, 4, ".7"], [-4, -46, 3.5, ".65"]]) {
      element("path", { d: star(x, y, r), fill: GOLD2, opacity: o }, root);
    }
    element("circle", { cx: 34, cy: -14, r: 3, fill: GOLD2 }, root);
  }
};

// accessories/crown.js
var GOLD_DARK2 = "#a8791f";
var SHADE = "#7f5a16";
var RUBY = "#b5304c";
var CREAM = "#fff4cf";
var crown_default = {
  id: "cardinal.crown",
  label: "Crown",
  anchors: ["head-top"],
  anchorOffset: -8,
  defaultColor: "#e8b44a",
  draw({ element, color, root }) {
    element("path", {
      d: "M -48 -6 L -44 -34 L -33 -16 L -22 -46 L -11 -22 L 0 -52 L 11 -22 L 22 -46 L 33 -16 L 44 -34 L 48 -6 Z",
      fill: color
    }, root);
    element("path", {
      d: "M 0 -52 L 11 -22 L 22 -46 L 33 -16 L 44 -34 L 48 -6 L 0 -2 Z",
      fill: GOLD_DARK2,
      opacity: ".55"
    }, root);
    element("path", {
      d: "M -44 -34 L -33 -16 L -22 -46",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".2",
      "stroke-width": 2.5,
      "stroke-linejoin": "round"
    }, root);
    element("path", {
      d: "M -48 -6 Q 0 4 48 -6 L 46 10 Q 0 20 -46 10 Z",
      fill: color
    }, root);
    element("path", {
      d: "M 0 0 Q 24 2 46 -6 L 46 10 Q 0 20 0 6 Z",
      fill: GOLD_DARK2,
      opacity: ".5"
    }, root);
    element("path", {
      d: "M -46 10 Q 0 20 46 10",
      fill: "none",
      stroke: SHADE,
      "stroke-width": 3,
      opacity: ".85"
    }, root);
    element("path", {
      d: "M -46 4 Q 0 14 46 4",
      fill: "none",
      stroke: CREAM,
      "stroke-width": 1.6,
      opacity: ".35"
    }, root);
    element("circle", { cx: 0, cy: -16, r: 18.5, fill: SHADE }, root);
    element("circle", { cx: 0, cy: -16, r: 15.5, fill: "#141018" }, root);
    element("circle", { cx: -5, cy: -21, r: 3.4, fill: "#fff", opacity: ".18" }, root);
    for (const [x, y, r, fill] of [[-32, 5, 5, RUBY], [0, 6, 6.5, CREAM], [32, 5, 5, RUBY]]) {
      element("circle", { cx: x, cy: y, r: r + 1.6, fill: SHADE }, root);
      if (fill === CREAM) {
        element("path", {
          d: `M ${x} ${y - r} L ${x + r * 0.7} ${y} L ${x} ${y + r} L ${x - r * 0.7} ${y} Z`,
          fill
        }, root);
      } else {
        element("circle", { cx: x, cy: y, r, fill }, root);
      }
      element("circle", { cx: x - r * 0.35, cy: y - r * 0.35, r: r * 0.26, fill: "#fff", opacity: ".75" }, root);
    }
    element("path", {
      d: "M -46 12 Q 0 22 46 12 Q 0 30 -46 12 Z",
      fill: "#000",
      opacity: ".22"
    }, root);
  }
};

// accessories/cat-ears.js
var PINK = "#e98a9f";
var DARK = "#2a1d17";
var cat_ears_default = {
  id: "cardinal.cat-ears",
  label: "Cat ears",
  anchors: ["head-top"],
  anchorOffset: -10,
  defaultColor: "#6a5347",
  draw({ element, color, root }) {
    element("path", {
      d: "M -72 30 Q -80 -2 -84 -44 Q -62 -28 -30 4 Q -50 20 -72 30 Z",
      fill: color,
      stroke: DARK,
      "stroke-width": 2.5,
      "stroke-linejoin": "round"
    }, root);
    element("path", {
      d: "M -66 22 Q -72 2 -76 -32 Q -58 -19 -36 7 Q -52 17 -66 22 Z",
      fill: PINK,
      opacity: ".9"
    }, root);
    element("path", {
      d: "M -72 26 Q -77 0 -80 -32",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".18",
      "stroke-width": 3,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M 72 30 Q 80 -2 84 -44 Q 62 -28 30 4 Q 50 20 72 30 Z",
      fill: color,
      stroke: DARK,
      "stroke-width": 2.5,
      "stroke-linejoin": "round"
    }, root);
    element("path", {
      d: "M 66 22 Q 72 2 76 -32 Q 58 -19 36 7 Q 52 17 66 22 Z",
      fill: PINK,
      opacity: ".9"
    }, root);
    element("path", {
      d: "M 72 26 Q 77 0 80 -32",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".18",
      "stroke-width": 3,
      "stroke-linecap": "round"
    }, root);
    for (const side of [-1, 1]) {
      element("path", {
        d: side < 0 ? "M -44 14 L -52 6 M -38 16 L -44 10" : "M 44 14 L 52 6 M 38 16 L 44 10",
        fill: "none",
        stroke: DARK,
        "stroke-width": 2.5,
        "stroke-linecap": "round",
        opacity: ".6"
      }, root);
    }
  }
};

// accessories/round-glasses.js
var DARK2 = "#15130f";
var round_glasses_default = {
  id: "cardinal.round-glasses",
  label: "Round glasses",
  anchors: ["eyes"],
  defaultColor: "#e0c98a",
  draw({ element, color, root, box, clamp: clamp6 }) {
    const lenses = [[86, 126], [154, 126]];
    for (const [x, y] of lenses) {
      element("circle", { cx: x, cy: y, r: 28, fill: color, "fill-opacity": ".12" }, root);
      element("circle", { cx: x, cy: y, r: 28, fill: "none", stroke: DARK2, "stroke-width": 10 }, root);
      element("circle", { cx: x, cy: y, r: 28, fill: "none", stroke: color, "stroke-width": 6 }, root);
      element("path", {
        d: `M ${x - 19} ${y + 14} Q ${x - 4} ${y + 26} ${x + 15} ${y + 20}`,
        fill: "none",
        stroke: DARK2,
        "stroke-width": 3,
        opacity: ".35",
        "stroke-linecap": "round"
      }, root);
      element("path", {
        d: `M ${x - 17} ${y - 13} Q ${x - 10} ${y - 22} ${x + 1} ${y - 25}`,
        fill: "none",
        stroke: "#fff",
        "stroke-opacity": ".55",
        "stroke-width": 3,
        "stroke-linecap": "round"
      }, root);
    }
    element("path", {
      d: "M 114 121 Q 120 114 126 121",
      fill: "none",
      stroke: DARK2,
      "stroke-width": 9,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M 114 121 Q 120 114 126 121",
      fill: "none",
      stroke: color,
      "stroke-width": 5,
      "stroke-linecap": "round"
    }, root);
    const leftEnd = clamp6(box.x + 12, 4, 52);
    const rightEnd = clamp6(box.x + box.width - 12, 188, 236);
    for (const [fromX, toX] of [[58, leftEnd], [182, rightEnd]]) {
      element("path", {
        d: `M ${fromX} 118 L ${toX.toFixed(2)} 111`,
        fill: "none",
        stroke: DARK2,
        "stroke-width": 8,
        "stroke-linecap": "round"
      }, root);
      element("path", {
        d: `M ${fromX} 118 L ${toX.toFixed(2)} 111`,
        fill: "none",
        stroke: color,
        "stroke-width": 4.5,
        "stroke-linecap": "round"
      }, root);
      element("circle", { cx: toX, cy: 111, r: 4, fill: color, stroke: DARK2, "stroke-width": 2 }, root);
    }
  }
};

// accessories/sunglasses.js
var GLASS = "#171b24";
var EDGE = "#05060a";
var RIM = "#596173";
var sunglasses_default = {
  id: "cardinal.sunglasses",
  label: "Sunglasses",
  anchors: ["eyes"],
  defaultColor: "#c0392b",
  draw({ element, color, root, box, clamp: clamp6 }) {
    for (const x of [56, 124]) {
      element("rect", {
        x: x - 3,
        y: 101,
        width: 66,
        height: 54,
        rx: 20,
        fill: RIM,
        opacity: ".85"
      }, root);
      element("rect", {
        x,
        y: 104,
        width: 60,
        height: 48,
        rx: 17,
        fill: EDGE
      }, root);
      element("rect", {
        x: x + 2.5,
        y: 106.5,
        width: 55,
        height: 43,
        rx: 15,
        fill: GLASS
      }, root);
      element("rect", {
        x: x + 5,
        y: 109,
        width: 50,
        height: 9,
        rx: 4.5,
        fill: "#fff",
        opacity: ".07"
      }, root);
      element("path", {
        d: `M ${x + 12} 132 L ${x + 30} 116`,
        fill: "none",
        stroke: "#fff",
        "stroke-opacity": ".55",
        "stroke-width": 4,
        "stroke-linecap": "round"
      }, root);
      element("circle", { cx: x + 44, cy: 138, r: 2.4, fill: "#fff", opacity: ".35" }, root);
    }
    element("path", {
      d: "M 112 122 Q 120 115 128 122",
      fill: "none",
      stroke: EDGE,
      "stroke-width": 10,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M 112 122 Q 120 115 128 122",
      fill: "none",
      stroke: color,
      "stroke-width": 5,
      "stroke-linecap": "round"
    }, root);
    element("path", {
      d: "M 48 99 Q 120 93 192 99 L 190 108 Q 120 103 50 108 Z",
      fill: color
    }, root);
    element("path", {
      d: "M 48 99 Q 120 93 192 99",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".22",
      "stroke-width": 2
    }, root);
    const leftEnd = clamp6(box.x + 10, 2, 50);
    const rightEnd = clamp6(box.x + box.width - 10, 190, 238);
    for (const [fromX, toX] of [[54, leftEnd], [186, rightEnd]]) {
      element("path", {
        d: `M ${fromX} 111 L ${toX.toFixed(2)} 105`,
        fill: "none",
        stroke: EDGE,
        "stroke-width": 8,
        "stroke-linecap": "round"
      }, root);
      element("path", {
        d: `M ${fromX} 111 L ${toX.toFixed(2)} 105`,
        fill: "none",
        stroke: color,
        "stroke-width": 4.5,
        "stroke-linecap": "round"
      }, root);
    }
  }
};

// accessories/bow-tie.js
var DARK3 = "#12241d";
var bow_tie_default = {
  id: "cardinal.bow-tie",
  label: "Bow tie",
  anchors: ["head-top"],
  anchorOffset: -6,
  defaultColor: "#2f6b52",
  draw({ element, color, root }) {
    for (const side of [-1, 1]) {
      element("path", {
        d: side < 0 ? "M -6 196 C -20 183 -40 175 -56 177 C -61 189 -61 203 -56 215 C -40 217 -20 209 -6 196 Z" : "M 6 196 C 20 183 40 175 56 177 C 61 189 61 203 56 215 C 40 217 20 209 6 196 Z",
        fill: color,
        stroke: DARK3,
        "stroke-width": 3,
        "stroke-linejoin": "round"
      }, root);
      element("path", {
        d: side < 0 ? "M -12 196 L -48 184 M -12 196 L -48 208" : "M 12 196 L 48 184 M 12 196 L 48 208",
        fill: "none",
        stroke: DARK3,
        "stroke-width": 2,
        opacity: ".28",
        "stroke-linecap": "round"
      }, root);
      element("path", {
        d: side < 0 ? "M -18 188 C -30 184 -42 182 -50 183" : "M 18 188 C 30 184 42 182 50 183",
        fill: "none",
        stroke: "#fff",
        "stroke-opacity": ".2",
        "stroke-width": 3,
        "stroke-linecap": "round"
      }, root);
    }
    element("rect", {
      x: -11,
      y: 187,
      width: 22,
      height: 18,
      rx: 6,
      fill: color,
      stroke: DARK3,
      "stroke-width": 3
    }, root);
    element("path", {
      d: "M -3 189 L -3 203",
      fill: "none",
      stroke: DARK3,
      "stroke-width": 2.5,
      opacity: ".35"
    }, root);
    element("path", {
      d: "M -5 190 Q 0 188 5 190",
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".35",
      "stroke-width": 2.5,
      "stroke-linecap": "round"
    }, root);
  }
};

// accessories/storm-cloud.js
var UNDERSIDE = "#2c3342";
var RAIN = "#9fd0ff";
var BOLT = "#f2c14e";
var storm_cloud_default = {
  id: "cardinal.storm-cloud",
  label: "Storm cloud",
  anchors: ["head-top"],
  anchorOffset: 16,
  category: "effects",
  defaultColor: "#566178",
  draw({ element, color, root }) {
    for (const [cx, cy, r] of [[60, -18, 22], [42, -8, 17], [78, -8, 17], [28, 0, 10], [92, 0, 10]]) {
      element("circle", { cx, cy, r, fill: color }, root);
    }
    element("rect", { x: 18, y: -6, width: 84, height: 17, rx: 8.5, fill: color }, root);
    element("path", {
      d: "M 18 2 Q 60 8 102 2 L 102 10 Q 60 16 18 10 Z",
      fill: UNDERSIDE
    }, root);
    element("ellipse", { cx: 46, cy: -28, rx: 16, ry: 6, fill: "#fff", opacity: ".12" }, root);
    const rain = element("g", {}, root);
    for (const [x, y, len, o] of [
      [26, 12, 12, ".5"],
      [38, 20, 18, ".75"],
      [50, 12, 10, ".55"],
      [62, 22, 16, ".7"],
      [74, 12, 12, ".5"],
      [86, 20, 20, ".75"],
      [96, 12, 11, ".55"]
    ]) {
      element("path", {
        d: `M ${x} ${y} L ${x - 4} ${y + len}`,
        fill: "none",
        stroke: RAIN,
        "stroke-opacity": o,
        "stroke-width": 3.5,
        "stroke-linecap": "round"
      }, rain);
    }
    element("animateTransform", {
      attributeName: "transform",
      type: "translate",
      values: "0 0; 0 16",
      dur: "1.4s",
      repeatCount: "indefinite"
    }, rain);
    const bolt = element("g", {}, root);
    element("path", {
      d: "M 40 3 L 67 34 L 57 34 L 81 70 L 45 54 L 55 54 Z",
      fill: BOLT,
      opacity: ".28"
    }, bolt);
    element("path", {
      d: "M 46 8 L 62 32 L 54 32 L 74 64 L 50 50 L 58 50 Z",
      fill: BOLT
    }, bolt);
    element("path", {
      d: "M 50 14 L 59 29 L 54 29 L 66 52 L 53 45 L 58 45 Z",
      fill: "#fff6d8",
      opacity: ".85"
    }, bolt);
    element("animate", {
      attributeName: "opacity",
      values: "1;1;.15;1;1",
      keyTimes: "0;.72;.78;.84;1",
      dur: "3s",
      repeatCount: "indefinite"
    }, bolt);
  }
};

// accessories/rubber-duck.js
var BEAK = "#e07a2a";
var DARK4 = "#2b1a0e";
var rubber_duck_default = {
  id: "cardinal.rubber-duck",
  label: "Rubber duck",
  anchors: ["head-top"],
  anchorOffset: -10,
  defaultColor: "#f2c94c",
  draw({ element, color, root }) {
    element("ellipse", { cx: 44, cy: 10, rx: 24, ry: 5, fill: "#000", opacity: ".22" }, root);
    element("path", {
      d: "M 28 -12 L 16 -26 Q 24 -24 32 -16 Z",
      fill: color
    }, root);
    element("ellipse", { cx: 44, cy: -3, rx: 27, ry: 18, fill: color }, root);
    element("circle", { cx: 61, cy: -27, r: 14, fill: color }, root);
    element("path", {
      d: "M 72 -30 L 89 -26 L 72 -20 Z",
      fill: BEAK
    }, root);
    element("path", {
      d: "M 74 -25 L 86 -25",
      fill: "none",
      stroke: DARK4,
      "stroke-width": 1.6,
      opacity: ".5"
    }, root);
    element("circle", { cx: 65, cy: -31, r: 2.6, fill: DARK4 }, root);
    element("circle", { cx: 64.3, cy: -31.7, r: 0.9, fill: "#fff", opacity: ".85" }, root);
    element("path", {
      d: "M 32 -8 Q 41 -15 51 -9 Q 42 -3 34 1 Z",
      fill: DARK4,
      opacity: ".12"
    }, root);
    element("ellipse", { cx: 56, cy: -32, rx: 6, ry: 3.4, fill: "#fff", opacity: ".3" }, root);
    element("ellipse", { cx: 34, cy: -11, rx: 8, ry: 3, fill: "#fff", opacity: ".18" }, root);
  }
};

// accessories/turtle-shell.js
var DARK5 = "#2f4a22";
var PLATE = "#e0d3a0";
var CX = 0;
var CY = 94;
var R = 103;
var turtle_shell_default = {
  id: "cardinal.turtle-shell",
  label: "Turtle shell",
  anchors: ["head-top"],
  anchorOffset: -6,
  defaultColor: "#5b7f3c",
  draw({ element, color, root }) {
    for (const side of [-1, 1]) {
      element("path", {
        d: side < 0 ? "M -101 158 Q -124 166 -127 188 Q -109 187 -95 176 Z" : "M 101 158 Q 124 166 127 188 Q 109 187 95 176 Z",
        fill: color,
        stroke: DARK5,
        "stroke-width": 3,
        "stroke-linejoin": "round"
      }, root);
    }
    element("path", {
      d: "M 0 204 Q -3 220 -11 231 Q 0 228 11 231 Q 3 220 0 204 Z",
      fill: color,
      stroke: DARK5,
      "stroke-width": 3,
      "stroke-linejoin": "round"
    }, root);
    element("ellipse", {
      cx: CX,
      cy: CY,
      rx: R,
      ry: R,
      fill: "none",
      stroke: DARK5,
      "stroke-width": 32
    }, root);
    element("ellipse", {
      cx: CX,
      cy: CY,
      rx: R,
      ry: R,
      fill: "none",
      stroke: color,
      "stroke-width": 26
    }, root);
    element("ellipse", {
      cx: CX,
      cy: CY,
      rx: R - 6,
      ry: R - 6,
      fill: "none",
      stroke: "#fff",
      "stroke-opacity": ".12",
      "stroke-width": 6
    }, root);
    for (let index = 0; index < 6; index += 1) {
      const angle = (-90 + index * 60) * Math.PI / 180;
      const ux = Math.cos(angle);
      const uy = Math.sin(angle);
      const tx = -uy;
      const ty = ux;
      const px = (radial, tangent) => `${(CX + ux * (R + radial) + tx * tangent).toFixed(2)} ${(CY + uy * (R + radial) + ty * tangent).toFixed(2)}`;
      element("polygon", {
        points: [
          px(9, 0),
          px(2, 13),
          px(-9, 0),
          px(2, -13)
        ].join(" "),
        fill: PLATE,
        opacity: ".82"
      }, root);
      element("circle", {
        cx: (CX + ux * (R + 2)).toFixed(2),
        cy: (CY + uy * (R + 2)).toFixed(2),
        r: 2.6,
        fill: DARK5,
        opacity: ".55"
      }, root);
    }
    element("ellipse", {
      cx: CX,
      cy: CY,
      rx: 91,
      ry: 91,
      fill: "none",
      stroke: DARK5,
      "stroke-opacity": ".25",
      "stroke-width": 5
    }, root);
  }
};

// accessories/index.js
registerAccessory(top_hat_default);
registerAccessory(glasses_default);
registerAccessory(halo_default);
registerAccessory(jester_hat_default);
registerAccessory(wizard_hat_default);
registerAccessory(crown_default);
registerAccessory(cat_ears_default);
registerAccessory(round_glasses_default);
registerAccessory(sunglasses_default);
registerAccessory(bow_tie_default);
registerAccessory(storm_cloud_default);
registerAccessory(rubber_duck_default);
registerAccessory(turtle_shell_default);

// accessories/render.js
var SVG_NS2 = "http://www.w3.org/2000/svg";
var DEFAULT_HEAD_BOX = Object.freeze({ x: 20, y: 20, width: 200, height: 200 });
var EYE_COORDS = Object.freeze({
  left: Object.freeze({ x: 86, y: 126 }),
  right: Object.freeze({ x: 154, y: 126 }),
  y: 126
});
var DEFAULT_HEAD_SCALE = Object.freeze({ min: 0.5, max: 1.75 });
var clamp5 = (value, min, max) => Math.max(min, Math.min(max, value));
function headScale(box = DEFAULT_HEAD_BOX) {
  return clamp5(box.width / DEFAULT_HEAD_BOX.width, DEFAULT_HEAD_SCALE.min, DEFAULT_HEAD_SCALE.max);
}
function anchorPlacement(accessory, box = DEFAULT_HEAD_BOX) {
  const anchor = accessory.anchors[0];
  if (anchor !== "head-top") return null;
  const scale = headScale(box);
  return {
    x: box.x + box.width / 2,
    y: box.y - (accessory.anchorOffset || 0) * scale,
    scale
  };
}
function transformAttribute(placement) {
  return `translate(${placement.x.toFixed(2)} ${placement.y.toFixed(2)}) scale(${placement.scale.toFixed(4)})`;
}
function createDomElement(name, attributes = {}) {
  const node = document.createElementNS(SVG_NS2, name);
  for (const [attribute, value] of Object.entries(attributes)) {
    if (value != null) node.setAttribute(attribute, value);
  }
  return node;
}
function renderAccessory(accessory, {
  color = accessory.defaultColor,
  box = DEFAULT_HEAD_BOX,
  createElement = createDomElement
} = {}) {
  box = {
    x: Number(box.x),
    y: Number(box.y),
    width: Number(box.width),
    height: Number(box.height)
  };
  const root = createElement("g");
  const placement = anchorPlacement(accessory, box);
  if (placement) root.setAttribute("transform", transformAttribute(placement));
  const element = (name, attributes = {}, parent = root) => {
    const node = createElement(name, attributes);
    if (parent) parent.appendChild(node);
    return node;
  };
  const ctx = {
    id: accessory.id,
    label: accessory.label,
    color,
    box: { ...box },
    head: { ...box },
    eye: EYE_COORDS,
    scale: headScale(box),
    anchors: accessory.anchors,
    clamp: clamp5,
    root,
    element
  };
  accessory.draw(ctx);
  return { root, placement, scale: ctx.scale, ctx };
}

// src/boopface-accessories.js
var proto11 = boopface_extension_host_default.prototype;
function headBox(instance) {
  try {
    const box = instance._headShape?.getBBox();
    if (box && box.width > 0 && box.height > 0) {
      return { x: box.x, y: box.y, width: box.width, height: box.height };
    }
  } catch (_) {
  }
  return DEFAULT_HEAD_BOX;
}
function sameBox(first, second) {
  return !!first && !!second && first.x === second.x && first.y === second.y && first.width === second.width && first.height === second.height;
}
function normalizeAccessories(list) {
  if (list == null) return [];
  if (!Array.isArray(list)) {
    throw new TypeError('BoopFace accessories need an array such as [{ kind: "top-hat" }].');
  }
  const byId = /* @__PURE__ */ new Map();
  for (const value of list) {
    const entry = typeof value === "string" ? { kind: value } : value;
    if (!entry || typeof entry !== "object") {
      throw new TypeError('Each BoopFace accessory needs a kind such as "top-hat".');
    }
    const requested = entry.kind ?? entry.id;
    const definition = resolveAccessory(requested);
    const color = entry.color == null || entry.color === "" ? definition.defaultColor : String(entry.color).trim() || definition.defaultColor;
    byId.set(definition.id, {
      id: definition.id,
      kind: accessoryKind(definition.id),
      label: definition.label,
      color
    });
  }
  return [...byId.values()];
}
function parseAccessoriesAttribute(text) {
  const value = String(text ?? "").trim();
  if (!value || value.toLowerCase() === "none") return [];
  try {
    if (value.startsWith("[")) return normalizeAccessories(JSON.parse(value));
    const entries = value.split(/[,\s]+/).filter(Boolean).map((token) => {
      const colon = token.indexOf(":");
      return colon < 0 ? { kind: token } : { kind: token.slice(0, colon), color: token.slice(colon + 1) };
    });
    return normalizeAccessories(entries);
  } catch (error) {
    console.warn(`boopface: ${error.message}`);
    return [];
  }
}
function ensureLayer(instance) {
  if (!instance._headMotion) return null;
  let layer = instance.shadowRoot?.getElementById("headAccessories");
  if (!layer) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "g");
    node.setAttribute("id", "headAccessories");
    node.setAttribute("pointer-events", "none");
    node.setAttribute("aria-hidden", "true");
    instance._headMotion.appendChild(node);
    layer = node;
  }
  instance._headAccessories = layer;
  return layer;
}
function applyAccessories(instance, accessories) {
  instance._accessories = accessories;
  const layer = ensureLayer(instance);
  if (!layer) return;
  const box = headBox(instance);
  layer.replaceChildren();
  for (const accessory of accessories) {
    const definition = resolveAccessory(accessory.id);
    const { root } = renderAccessory(definition, { color: accessory.color, box });
    root.setAttribute("data-accessory", accessory.kind);
    root.setAttribute("data-accessory-id", accessory.id);
    root.setAttribute("data-anchor", definition.anchors[0]);
    layer.appendChild(root);
  }
  instance._accessoryBox = { ...box };
  if (instance._runtimeLastReducedMotion === true) instance._syncSvgAnimations?.();
}
proto11._initAccessories = function() {
  ensureLayer(this);
  if (!this._accessoriesReady) {
    this._accessoriesReady = true;
    this._accessories = [];
    this._applyAccessoriesAttribute();
  }
  return this;
};
proto11._applyAccessoriesAttribute = function() {
  applyAccessories(this, parseAccessoriesAttribute(this.getAttribute("accessories")));
};
proto11._layoutAccessories = function() {
  const layer = ensureLayer(this);
  if (!layer) return;
  const box = headBox(this);
  if (sameBox(this._accessoryBox, box)) return;
  applyAccessories(this, this._accessories || []);
};
proto11.setAccessories = function(accessories = []) {
  applyAccessories(this, normalizeAccessories(accessories));
  this._resumeFrames?.();
  return this;
};
proto11.getAccessories = function() {
  return (this._accessories || []).map((accessory) => ({ ...accessory }));
};
Object.defineProperty(proto11, "accessories", {
  configurable: true,
  get() {
    return this.getAccessories();
  },
  set(value) {
    this.setAccessories(value);
  }
});
var baseRenderShell = proto11._renderShell;
proto11._renderShell = function() {
  baseRenderShell.call(this);
  this._initAccessories();
};
var baseSetHeadRoundness = proto11.setHeadRoundness;
if (baseSetHeadRoundness) {
  proto11.setHeadRoundness = function(value) {
    const result = baseSetHeadRoundness.call(this, value);
    this._layoutAccessories?.();
    return result;
  };
}
registerAvatarExtension({
  name: "accessories",
  draw() {
    if (this._accessories?.length) this._layoutAccessories();
  }
});
if (typeof document !== "undefined") {
  document.querySelectorAll("boop-face, agent-robot-avatar").forEach((avatar) => {
    avatar._initAccessories?.();
  });
}
var ACCESSORY_DEFAULT_COLORS = Object.freeze(Object.fromEntries(
  listAccessories().map((accessory) => [accessoryKind(accessory.id), accessory.defaultColor])
));
var ACCESSORY_KINDS = Object.freeze(Object.keys(ACCESSORY_DEFAULT_COLORS));
var ACCESSORY_IDS = Object.freeze(listAccessories().map((accessory) => accessory.id));

// src/entries/full.js
if (typeof document !== "undefined") {
  document.querySelectorAll("boop-face, agent-robot-avatar").forEach((avatar) => avatar._resumeFrames?.());
}
if (typeof window !== "undefined") {
  window.BoopFaceVersion = window.AgentRobotAvatarVersion = VERSION;
}
var full_default = boopface_extension_host_default;
export {
  ACCESSORY_DEFAULT_COLORS,
  ACCESSORY_IDS,
  ACCESSORY_KINDS,
  boopface_extension_host_default as AgentRobotAvatar,
  boopface_extension_host_default as BoopFace,
  SKINS,
  SKIN_NAMES,
  SERIES as SKIN_SERIES,
  VERSION,
  full_default as default,
  listAccessories,
  loadSkins,
  registerAccessory,
  registerAvatarExtension,
  unregisterAccessory,
  unregisterAvatarExtension
};
