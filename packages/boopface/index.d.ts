export type BoopFaceAction =
  | 'idle'
  | 'bored'
  | 'waiting'
  | 'waiting-spin'
  | 'waiting-wrap'
  | 'waiting-wave'
  | 'input'
  | 'affirm'
  | 'success'
  | 'failure'
  | 'wary'
  | 'inspect'
  | 'angry'
  | 'refuse'
  | 'surprise'
  | 'love'
  | 'random'
  | 'sleep'
  | 'wake'
  | BoopFaceDeprecatedAction;

/**
 * Older names that still play the same action but log a one-time deprecation
 * notice. They are removed in 1.0.
 */
export type BoopFaceDeprecatedAction =
  | 'wait'
  | 'send'
  | 'failed'
  | 'fail'
  | 'warning'
  | 'verify'
  | 'review'
  | 'blocked'
  | 'policy-blocked'
  | 'error'
  | 'system-error'
  | 'connection-error'
  | 'slot';

/**
 * Skin numbers for the `skin` attribute and `setSkin()`: the series number
 * followed by two digits, so `305` is the fifth skin of series 3. A number is
 * permanent; titles may be reworded, numbers never change and are never reused.
 */
export type BoopFaceSkin =
  | '101' | '102' | '103' | '104' | '105' | '106' | '201' | '202' | '203' | '204' | '205' | '206'
  | '301' | '302' | '303' | '304' | '305' | '306' | '307' | '308' | '309' | '310' | '311' | '312'
  | '401' | '402' | '403' | '404' | '405' | '406' | '501' | '502' | '503' | '504' | '505' | '506'
  | '507' | '508' | '509' | '510' | '511' | '512' | '601' | '602' | '603' | '604' | '605' | '606'
  | '607' | '608' | '609' | '610' | '611' | '612' | '701' | '702' | '703' | '704' | '705' | '706'
  | '707' | '708' | '709' | '710' | '711' | '712' | '801' | '802' | '803' | '804' | '805' | '806'
  | '901' | '902' | '903' | '904' | '905' | '906' | '907' | '908' | '909' | '910' | '911' | '912'
  | '913' | '914' | '915' | '916' | '917' | '918' | '919' | '920' | '921' | '922' | '923' | '924'
  | '925' | '926' | '927' | '928' | '929' | '930' | '1001' | '1002' | '1003' | '1004' | '1005' | '1006'
  | '1007' | '1008' | '1009' | '1010' | '1011' | '1012' | '1101' | '1102' | '1103' | '1104' | '1105' | '1106'
  | '1201' | '1202' | '1203' | '1204' | '1205' | '1206' | '1207' | '1208' | '1209' | '1210' | '1301' | '1302'
  | '1303' | '1304' | '1305' | '1401' | '1402' | '1403' | '1404' | '1405' | '1406' | '1407' | '1408' | '1409'
  | '1410' | '1411' | '1412' | '1501' | '1502' | '1503' | '1504' | '1505' | '1506' | '1507' | '1508' | '1509'
  | '1510' | '1511' | '1512' | '1601' | '1602' | '1603' | '1604' | '1605' | '1606' | '1607' | '1608' | '1609'
  | '1610' | '1611' | '1612' | '1701' | '1702' | '1703' | '1704' | '1705' | '1706' | '1707' | '1708' | '1709'
  | '1710' | '1711' | '1712' | '1713' | '1714' | '1715' | '1716' | '1717';

/** Display information for one skin. */
export interface BoopFaceSkinInfo {
  /** The series id, such as `'glaze'` or `'metal'`. */
  readonly series: string;
  /** Chinese title. */
  readonly title: string;
  /** English title. */
  readonly titleEn: string;
  /** Representative colors, light to dark. */
  readonly base: readonly string[];
}

/** A group of related skins, in gallery order. */
export interface BoopFaceSkinSeries {
  readonly id: string;
  /** The first digits of every skin number in the series. */
  readonly number: number;
  readonly title: string;
  readonly titleEn: string;
  readonly skins: readonly BoopFaceSkin[];
}

/** Every skin number, in gallery order. */
export declare const SKIN_NAMES: readonly BoopFaceSkin[];
/** Titles and colors for every skin, by number. */
export declare const SKINS: Readonly<Record<BoopFaceSkin, BoopFaceSkinInfo>>;
/** The skin series, in gallery order. */
export declare const SKIN_SERIES: readonly BoopFaceSkinSeries[];
/**
 * Skin painters download the first time a skin is used, so the first skin shows
 * a moment after it is set. Await this to load them in advance.
 */
export declare function loadSkins(): Promise<void>;

/** The accessories that ship with the full build. */
export type BoopFaceAccessoryKind = 'top-hat' | 'glasses' | 'halo';
/** A namespaced accessory id, such as `cardinal.top-hat` or a future pack id. */
export type BoopFaceAccessoryId = string;
/** Where an accessory is attached. `head-top` follows the live head box; `eyes` uses the eye coordinates. */
export type BoopFaceAccessoryAnchor = 'head-top' | 'eyes';

/**
 * One accessory to wear. `kind` accepts a bare kind (`top-hat`) or a namespaced
 * id (`cardinal.top-hat`); `id` is accepted as an alias for `kind`. `color` is
 * any CSS color; when it is left out the accessory uses its own default color.
 */
export interface BoopFaceAccessory {
  /** Namespaced id. `kind` is accepted too, for the 0.9 API. */
  id?: string;
  kind: BoopFaceAccessoryKind | (string & {});
  color?: string;
}

/** One accessory as returned by getAccessories(), with every field resolved. */
export interface BoopFaceWornAccessory {
  id: string;
  kind: string;
  label: string;
  color: string;
}

export interface BoopFaceAccessoryBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The context a definition's draw(ctx) receives. */
export interface BoopFaceAccessoryContext {
  id: string;
  label: string;
  /** The resolved colour for this render. Use it, or the @color catalog token, for recolourable shapes. */
  color: string;
  /** The live head bounding box in the 240-unit viewBox. */
  box: BoopFaceAccessoryBox;
  /** Alias of box. */
  head: BoopFaceAccessoryBox;
  /** The eye coordinates in the 240-unit viewBox. */
  eye: {
    left: { x: number; y: number };
    right: { x: number; y: number };
    y: number;
  };
  /** The head scale derived from box.width / 200, clamped to 0.5–1.75. */
  scale: number;
  anchors: readonly BoopFaceAccessoryAnchor[];
  /** The <g> the component will attach to the accessory layer. */
  root: SVGElement;
  /** Creates one SVG element and appends it to parent (root by default). */
  element(name: string, attributes?: Record<string, string | number>, parent?: Element | null): SVGElement;
  /** clamp(value, min, max), handy for edge-relative placement. */
  clamp(value: number, min: number, max: number): number;
}

/**
 * One registry entry. `npm run accessory:new` writes a module with this shape;
 * accessories/index.js registers it. Ids are namespaced, so packs cannot collide.
 */
export interface BoopFaceAccessoryDefinition {
  id: BoopFaceAccessoryId;
  label: string;
  anchors: readonly BoopFaceAccessoryAnchor[];
  /** Distance above the head box for head-top, in head-scale units. Default 0. */
  anchorOffset?: number;
  defaultColor: string;
  /**
   * Optional. Only definitions with category 'effects' may declare animators
   * with an indefinite repeat; the catalog build enforces the animator rules.
   */
  category?: string;
  draw(ctx: BoopFaceAccessoryContext): void;
}

/**
 * Registers an accessory for the full build and returns a disposer. Duplicate
 * ids are rejected before the registry changes. The lite build does not export
 * this function.
 */
export declare function registerAccessory(definition: BoopFaceAccessoryDefinition): () => boolean;
/** Removes an accessory by id or namespaced id. Returns false when it was not found. */
export declare function unregisterAccessory(id: string): boolean;
/** Every registered accessory, built-ins first. */
export declare function listAccessories(): BoopFaceAccessoryDefinition[];
/** The namespaced ids of the built-in accessories. */
export declare const ACCESSORY_IDS: readonly BoopFaceAccessoryId[];
/** The bare kinds of the built-in accessories. */
export declare const ACCESSORY_KINDS: readonly BoopFaceAccessoryKind[];
/** The default colour of each built-in accessory, keyed by bare kind. */
export declare const ACCESSORY_DEFAULT_COLORS: Readonly<Record<string, string>>;


/** The context shared by the beforePlay and afterPlay hooks of one play() call. */
export interface BoopFaceExtensionContext {
  /** Set when an action handler threw, just before afterPlay hooks run. */
  error?: unknown;
}

export type BoopFaceActionHandler = (this: BoopFace, action: string) => unknown;
export type BoopFaceBeforePlayHook = (
  this: BoopFace,
  action: string,
  context: BoopFaceExtensionContext,
) => void;
export type BoopFaceAfterPlayHook = (
  this: BoopFace,
  action: string,
  result: unknown,
  context: BoopFaceExtensionContext,
) => void;
export type BoopFaceResetHook = (this: BoopFace) => void;
export type BoopFaceDrawHook = (this: BoopFace, now: number) => void;

/**
 * An effect or an action added to every avatar on the page.
 *
 * Hooks run on every instance with `this` set to that avatar. Action names are
 * checked against the built-in actions and other extensions, and a duplicate
 * name or action rejects the whole registration.
 */
export interface BoopFaceExtension {
  /** Unique name, used by unregisterAvatarExtension(). */
  name: string;
  /** Extra play() actions. Each action name must be unused. */
  actions?: Readonly<Record<string, BoopFaceActionHandler>>;
  /** Runs before the built-in action or an extension action. */
  beforePlay?: BoopFaceBeforePlayHook;
  /** Runs after the action finishes or throws; receives its result. */
  afterPlay?: BoopFaceAfterPlayHook;
  /** Runs from reset() and disconnect, so the effect can drop its state. */
  reset?: BoopFaceResetHook;
  /** Runs once per animation frame, after the avatar has drawn itself. */
  draw?: BoopFaceDrawHook;
}

export type BoopFaceState =
  | 'idle'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'sleepy'
  | 'input'
  | 'sleep'
  | 'surprise'
  | 'love'
  | 'random'
  | 'waiting'
  | 'wary'
  | 'refuse'
  | 'inspect'
  | 'failure'
  | 'squeeze'
  | 'antenna-drag';

export type BoopFaceCanonicalAction =
  | 'idle'
  | 'bored'
  | 'waiting'
  | 'input'
  | 'affirm'
  | 'success'
  | 'failure'
  | 'wary'
  | 'inspect'
  | 'angry'
  | 'refuse'
  | 'surprise'
  | 'love'
  | 'random'
  | 'sleep'
  | 'wake'
  | 'reaction'
  | 'squeeze'
  | 'antenna-drag';

export type BoopFaceActionPhase = 'start' | 'end' | 'cancel';
export type BoopFaceActionSource = 'api' | 'interaction' | 'automatic';
export type BoopFaceWakeOn = 'activity' | 'interaction' | 'manual';
export type BoopFaceMotion = 'auto' | 'reduce' | 'full';
export interface BoopFaceWaitingOptions {
  variant?: 'default' | 'spin' | 'wrap' | 'wave';
}

export interface BoopFaceActionStateDetail {
  action: BoopFaceCanonicalAction;
  phase: BoopFaceActionPhase;
  source: BoopFaceActionSource;
}

export interface BoopFaceEventMap extends HTMLElementEventMap {
  'face-state': CustomEvent<{ state: BoopFaceState }>;
  'action-state': CustomEvent<BoopFaceActionStateDetail>;
  'head-roundness-change': CustomEvent<{ value: number; version: string }>;
}

export declare class BoopFace extends HTMLElement {
  play(action: BoopFaceAction): this | Promise<void>;
  reset(): this;
  sleep(): this | Promise<void>;
  wake(): this | Promise<void>;
  input(active?: boolean): this | Promise<void>;
  startWaiting(options?: BoopFaceWaitingOptions): Promise<this>;
  stopWaiting(): this;
  setPointerFollow(enabled?: boolean): this;
  /** @deprecated Removed in 0.6; does nothing and logs a one-time notice. Deleted in 1.0. */
  setAntennaFlash(enabled?: boolean): this;
  setPressSqueeze(enabled?: boolean): this;
  setAntennaDrag(enabled?: boolean): this;
  setHeadRoundness(value?: number): this;
  getHeadRoundness(): number;
  /**
   * Dresses the head in a numbered skin with light that follows the pointer.
   * Same as the `skin` attribute; `null` or `'none'` returns to the flat color.
   * Throws for an unknown number.
   */
  setSkin(skin?: BoopFaceSkin | number | 'none' | null): this;
  getSkin(): BoopFaceSkin | null;
  /**
   * Replaces the accessories worn by the avatar. `null`, `[]` or no argument
   * removes them all. Entries may be a bare kind (`top-hat`) or a namespaced id
   * (`cardinal.top-hat`), as a string or `{ kind }`. The `<boop-face
   * accessories="...">` attribute accepts both too. Only the full build draws
   * accessories.
   */
  setAccessories(accessories?: readonly (BoopFaceAccessory | BoopFaceAccessoryKind | string)[] | null): this;
  /** The accessories currently worn, with ids, labels and resolved colors. */
  getAccessories(): BoopFaceWornAccessory[];
  /** Property form of getAccessories() and setAccessories(). */
  accessories: BoopFaceWornAccessory[];
  noteActivity(wake?: boolean): void;

  addEventListener<K extends keyof BoopFaceEventMap>(
    type: K,
    listener: (this: BoopFace, event: BoopFaceEventMap[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;

  removeEventListener<K extends keyof BoopFaceEventMap>(
    type: K,
    listener: (this: BoopFace, event: BoopFaceEventMap[K]) => unknown,
    options?: boolean | EventListenerOptions,
  ): void;
}

export declare const VERSION: string;

/**
 * Adds an effect or action extension and returns a disposer.
 * The lite build does not export this function.
 */
export declare function registerAvatarExtension(extension: BoopFaceExtension): () => void;
/**
 * Removes a registered extension by name. Returns false when it was not found.
 * The lite build does not export this function.
 */
export declare function unregisterAvatarExtension(name: string): boolean;

export default BoopFace;

/** @deprecated Renamed to BoopFace in 0.8; the old names go away in 1.0. */
export { BoopFace as AgentRobotAvatar };
/** @deprecated Use BoopFaceAction. */
export type AgentRobotAvatarAction = BoopFaceAction;
/** @deprecated Use BoopFaceActionPhase. */
export type AgentRobotAvatarActionPhase = BoopFaceActionPhase;
/** @deprecated Use BoopFaceActionSource. */
export type AgentRobotAvatarActionSource = BoopFaceActionSource;
/** @deprecated Use BoopFaceActionStateDetail. */
export type AgentRobotAvatarActionStateDetail = BoopFaceActionStateDetail;
/** @deprecated Use BoopFaceCanonicalAction. */
export type AgentRobotAvatarCanonicalAction = BoopFaceCanonicalAction;
/** @deprecated Use BoopFaceDeprecatedAction. */
export type AgentRobotAvatarDeprecatedAction = BoopFaceDeprecatedAction;
/** @deprecated Use BoopFaceEventMap. */
export type AgentRobotAvatarEventMap = BoopFaceEventMap;
/** @deprecated Use BoopFaceMotion. */
export type AgentRobotAvatarMotion = BoopFaceMotion;
/** @deprecated Use BoopFaceSkin. */
export type AgentRobotAvatarSkin = BoopFaceSkin;
/** @deprecated Use BoopFaceSkinInfo. */
export type AgentRobotAvatarSkinInfo = BoopFaceSkinInfo;
/** @deprecated Use BoopFaceSkinSeries. */
export type AgentRobotAvatarSkinSeries = BoopFaceSkinSeries;
/** @deprecated Use BoopFaceState. */
export type AgentRobotAvatarState = BoopFaceState;
/** @deprecated Use BoopFaceWaitingOptions. */
export type AgentRobotAvatarWaitingOptions = BoopFaceWaitingOptions;
/** @deprecated Use BoopFaceWakeOn. */
export type AgentRobotAvatarWakeOn = BoopFaceWakeOn;

declare global {
  interface HTMLElementTagNameMap {
    'boop-face': BoopFace;
    /** @deprecated Use <boop-face>. */
    'agent-robot-avatar': BoopFace;
  }
}

