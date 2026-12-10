import BoopFace from './boopface-core.js';

const proto = BoopFace.prototype;
const basePlay = proto.play;
const baseReset = proto.reset;
const baseDraw = proto._draw;
const extensions = new Map();
const actionHandlers = new Map();
const beforePlayHooks = [];
const afterPlayHooks = [];
const resetHooks = [];
const drawHooks = [];

function removeHook(hooks, name) {
  const index = hooks.findIndex(hook => hook.name === name);
  if (index !== -1) hooks.splice(index, 1);
}

function hasAvatarAction(name) {
  return actionHandlers.has(String(name ?? '').trim().toLowerCase());
}

/**
 * Adds an effect or an action to every avatar on the page.
 *
 * Hooks run with `this` set to the avatar. Returning the disposer and calling it
 * removes the extension again, which is useful for hot reload and for demo
 * pages that switch effects.
 */
function registerAvatarExtension(extension = {}) {
  const {
    name,
    actions = {},
    beforePlay,
    afterPlay,
    reset,
    draw,
  } = extension;

  if (!name || typeof name !== 'string') {
    throw new Error('BoopFace extension needs a name.');
  }
  if (extensions.has(name)) {
    throw new Error(`BoopFace extension already registered: ${name}`);
  }

  // Check every action before changing anything, so a rejected registration
  // never leaves half of an extension behind.
  const actionEntries = Object.entries(actions);
  for (const [action, handler] of actionEntries) {
    if (actionHandlers.has(action)) {
      throw new Error(`BoopFace action already registered: ${action}`);
    }
    if (typeof handler !== 'function') {
      throw new TypeError(`BoopFace action "${action}" needs a function.`);
    }
  }

  const registration = {
    name,
    actions: actionEntries,
    beforePlay,
    afterPlay,
    reset,
    draw,
  };
  extensions.set(name, registration);

  for (const [action, handler] of actionEntries) {
    actionHandlers.set(action, { name, handler });
  }
  if (beforePlay) beforePlayHooks.push({ name, hook: beforePlay });
  if (afterPlay) afterPlayHooks.push({ name, hook: afterPlay });
  if (reset) resetHooks.push({ name, hook: reset });
  if (draw) drawHooks.push({ name, hook: draw });

  return () => unregisterAvatarExtension(name);
}

/** Removes an extension by name. Returns false when no such extension exists. */
function unregisterAvatarExtension(name) {
  const registration = extensions.get(name);
  if (!registration) return false;
  extensions.delete(name);

  for (const [action, handler] of registration.actions) {
    const current = actionHandlers.get(action);
    if (current?.name === name && current.handler === handler) actionHandlers.delete(action);
  }
  removeHook(beforePlayHooks, name);
  removeHook(afterPlayHooks, name);
  removeHook(resetHooks, name);
  removeHook(drawHooks, name);
  return true;
}

proto.play = function(name) {
  this._resumeFrames?.();
  const action = String(name || '').trim().toLowerCase();
  const context = {};

  for (const { hook } of beforePlayHooks) hook.call(this, action, context);

  let result;
  try {
    const handler = actionHandlers.get(action)?.handler;
    result = handler ? handler.call(this, action) : basePlay.call(this, action);
  } catch (error) {
    context.error = error;
    for (const { hook } of afterPlayHooks) hook.call(this, action, undefined, context);
    throw error;
  }

  for (const { hook } of afterPlayHooks) hook.call(this, action, result, context);
  return result;
};

// Called dynamically by core reset and disconnect; custom-element lifecycle
// callbacks themselves were already registered before extensions loaded.
proto._resetExtensionEffects = function() {
  for (const { hook } of resetHooks) hook.call(this);
};

proto.reset = function() {
  this._resumeFrames?.();
  return baseReset.call(this);
};

proto._draw = function(now) {
  baseDraw.call(this, now);
  for (const { hook } of drawHooks) hook.call(this, now);
};

export { BoopFace, registerAvatarExtension, unregisterAvatarExtension, hasAvatarAction };
export default BoopFace;
