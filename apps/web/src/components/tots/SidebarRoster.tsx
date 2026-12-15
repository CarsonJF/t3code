import { companionChannelId, companionUnreadCount } from "@t3tools/client-runtime/companions";
import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import {
  resolveTotAnimation,
  totFaceInputFromShell,
  totFaceState,
  type EnvironmentTot,
} from "@t3tools/client-runtime/tots";
import { HOME_TOT_ID, type ScopedThreadRef, type TotFaceState } from "@t3tools/contracts";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { T, part, plural, useGT } from "gt-react";
import {
  BrainIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  FileTextIcon,
  PinIcon,
  PinOffIcon,
  PowerIcon,
  PowerOffIcon,
  RotateCcwIcon,
  SettingsIcon,
  Trash2Icon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import * as Schema from "effect/Schema";
import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { useLocalStorage } from "~/hooks/useLocalStorage";
import { useMediaQuery } from "~/hooks/useMediaQuery";
import { useShownThreadRouteTarget } from "~/hooks/useShownThreadRouteTarget";
import { useClientSettings } from "~/hooks/useSettings";
import { useQuietThreadShells, useThreadShell } from "~/state/entities";
import { useTots } from "~/state/tots";
import { observeResize } from "../../lib/observeResize";
import { cn } from "../../lib/utils";
import { requestConfirmDialog } from "../../confirmDialog";
import { useCompanions, type EnvironmentCompanion } from "../../state/companions";
import { buildThreadRouteParams } from "../../threadRoutes";
import { useUiStateStore } from "../../uiStateStore";
import { CompanionFace } from "../companions/CompanionFace";
import { useNeedsYou } from "../needsYou/useNeedsYou";
import { Menu, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuSeparator } from "../ui/menu";
import { useSidebar } from "../ui/sidebar";
import { toastManager } from "../ui/toast";
import { GroupChatsSidebarList } from "./GroupChatsSidebarList";
import {
  addRosterPin,
  companionDockWidth,
  companionRosterKey,
  layoutDock,
  normalizeRosterPins,
  removeRosterPin,
  resolveRosterHeroes,
  totNewsCount,
  type RosterHero,
} from "./sidebarRoster.logic";
import { TotAvatar } from "./TotAvatar";
import { moveTotOrder, orderTots, totOrderKey, withVisibleTotKeys } from "./totsSidebarOrder";
import { useAvatarLibrarySync } from "./useAvatarLibrarySync";
import { useHomeTotHostSync } from "./useHomeTotHost";
import { useTotActions } from "./useTotActions";
import "./sidebarRoster.css";

/** Hero, tiles and `+N` carry `data-roster-key`; handlers find them there instead of in refs. */
function rosterItem(root: HTMLElement | null, key: string): HTMLElement | null {
  return root?.querySelector<HTMLElement>(`[data-roster-key="${CSS.escape(key)}"]`) ?? null;
}

const PIN_KEY = "t3code:sidebar:roster-pin";
const MUTED_KEY = "t3code:sidebar:roster-muted";
const CHILDREN_EXPANDED_KEY = "t3code:sidebar:companion-children-expanded";
const StringList = Schema.Array(Schema.String);
const PinSchema = Schema.Union([StringList, Schema.NullOr(Schema.String)]);
const DRAG_TYPE = "application/x-t3-tot";
const HERO_DRAG_TYPE = "application/x-t3-tot-pin";
const OVERFLOW = "overflow";
const LONG_PRESS_MS = 500;

interface DockTot {
  readonly kind: "tot";
  readonly key: string;
  readonly entry: EnvironmentTot;
  readonly state: TotFaceState;
  readonly count: number;
  readonly muted: boolean;
}

interface DockCompanion {
  readonly kind: "companion";
  readonly key: string;
  readonly entry: EnvironmentCompanion;
  readonly count: number;
  readonly muted: boolean;
}

type DockItem = DockTot | DockCompanion;
type CaptionAlign = "start" | "center" | "end";

const itemName = (item: DockItem) =>
  item.kind === "tot" ? item.entry.tot.name : item.entry.companion.label;

const companionPath = (entry: EnvironmentCompanion) =>
  `/companions/${encodeURIComponent(entry.environmentId)}/${encodeURIComponent(entry.companion.id)}`;

/** `edge` is the roster's right edge when the menu opened; tile and hero menus open beside it. */
type RosterMenu = { readonly anchor: HTMLElement; readonly edge: number } & (
  | { readonly kind: "tile"; readonly key: string }
  | { readonly kind: "hero"; readonly key: string }
  | { readonly kind: "overflow" }
);

const shellKey = (environmentId: string, threadId: string) => `${environmentId}:${threadId}`;

/** A Tot's thread, or its settings while it is off. */
function useOpenTot() {
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  return (entry: EnvironmentTot) => {
    if (isMobile) setOpenMobile(false);
    if (entry.tot.threadId === null) {
      void navigate({ to: "/settings/tots" });
      return;
    }
    void navigate({
      to: "/$environmentId/$threadId",
      params: buildThreadRouteParams(scopeThreadRef(entry.environmentId, entry.tot.threadId)),
    });
  };
}

function useOpenCompanion() {
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  return (entry: EnvironmentCompanion, channel: string) => {
    if (isMobile) setOpenMobile(false);
    void navigate({
      to: "/companions/$environmentId/$companionId",
      params: { environmentId: entry.environmentId, companionId: entry.companion.id },
      search: { channel },
    });
  };
}

/** Toasts a Tot's reply, request or failure while the user is elsewhere; renders nothing. */
const TotToasts = memo(function TotToasts(props: {
  readonly entry: EnvironmentTot;
  readonly active: boolean;
}) {
  const { environmentId, tot } = props.entry;
  const navigate = useNavigate();
  const ref = tot.threadId === null ? null : scopeThreadRef(environmentId, tot.threadId);
  const shell = useThreadShell(ref);
  const state = totFaceState(totFaceInputFromShell(tot, shell));
  const toastsOn = useClientSettings((settings) => settings.totToasts);
  const previous = useRef(state);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- raises a toast when a Tot's state changes outside React
  useEffect(() => {
    const before = previous.current;
    previous.current = state;
    if (!toastsOn || props.active || before === state) return;
    if (state !== "success" && state !== "needs-you" && state !== "failure") return;
    const id = toastManager.add({
      type: state === "failure" ? "error" : "info",
      title:
        state === "success"
          ? `${tot.name} replied`
          : state === "needs-you"
            ? `${tot.name} needs you`
            : `${tot.name} hit a problem`,
      ...(ref === null
        ? {}
        : {
            actionProps: {
              children: "Open",
              onClick: () => {
                toastManager.close(id);
                void navigate({
                  to: "/$environmentId/$threadId",
                  params: buildThreadRouteParams(ref),
                });
              },
            },
          }),
    });
  }, [state, toastsOn, props.active, tot.name, ref, navigate]);
  return null;
});

function CountBadge(props: { readonly count: number }) {
  if (props.count <= 0) return null;
  return (
    <span
      aria-hidden
      data-testid="roster-badge"
      className="pointer-events-none absolute -right-0.75 -bottom-0.75 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-(--roster-badge) px-0.75 font-mono font-semibold text-(--roster-badge-ink) text-4xs tabular-nums leading-none ring-2 ring-(--roster-bg)"
    >
      {props.count > 99 ? "99+" : props.count}
    </span>
  );
}

const focusRing =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-(--roster-accent)";

/** The pinned Tots and companions roster that replaces the Tots and External Companions lists. */
export const SidebarRoster = memo(function SidebarRoster() {
  const gt = useGT();
  const tots = useTots();
  useAvatarLibrarySync(
    tots.map((entry) => entry.environmentId),
    tots.map((entry) => JSON.stringify(entry.tot.avatar)).join(),
  );
  useHomeTotHostSync();
  const companions = useCompanions();
  const shells = useQuietThreadShells();
  const inbox = useNeedsYou();
  const location = useLocation();
  const shown = useShownThreadRouteTarget().shownTarget;
  const shownThread: ScopedThreadRef | null = shown?.kind === "server" ? shown.threadRef : null;
  const totOrder = useUiStateStore((state) => state.totOrder);
  const setTotOrder = useUiStateStore((state) => state.setTotOrder);
  const [rawPins, setRawPins] = useLocalStorage<
    ReadonlyArray<string> | string | null,
    ReadonlyArray<string> | string | null
  >(PIN_KEY, null, PinSchema);
  const [mutedKeys, setMutedKeys] = useLocalStorage(
    MUTED_KEY,
    [] as ReadonlyArray<string>,
    StringList,
  );
  const [openChildren, setOpenChildren] = useLocalStorage(
    CHILDREN_EXPANDED_KEY,
    [] as ReadonlyArray<string>,
    StringList,
  );
  const animate = useClientSettings((settings) => settings.animateTotAvatars);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const animation = resolveTotAnimation("sidebar-row", animate, reducedMotion);
  const openTot = useOpenTot();
  const openCompanion = useOpenCompanion();

  const [menu, setMenu] = useState<RosterMenu | null>(null);
  const [focusKey, setFocusKey] = useState<string>("");
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [shelfWidth, setShelfWidth] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const tileLefts = useRef(new Map<string, number>());

  const shellByKey = new Map(
    shells.map((shell) => [shellKey(shell.environmentId, shell.id), shell]),
  );
  const needsYouByKey = new Map<string, number>();
  for (const machine of inbox.machines) {
    for (const section of machine.sections) {
      const key =
        section.companionId !== null
          ? `companion:${machine.environmentId}:${section.companionId}`
          : section.totId !== null
            ? `${machine.environmentId}:${section.totId}`
            : null;
      if (key !== null)
        needsYouByKey.set(key, (needsYouByKey.get(key) ?? 0) + section.items.length);
    }
  }
  const muted = new Set(mutedKeys);
  const ordered = orderTots(tots, totOrder);
  const dockTots: ReadonlyArray<DockTot> = ordered.map((entry) => {
    const key = totOrderKey(entry);
    const shell =
      entry.tot.threadId === null
        ? null
        : (shellByKey.get(shellKey(entry.environmentId, entry.tot.threadId)) ?? null);
    const state = totFaceState(totFaceInputFromShell(entry.tot, shell));
    const isMuted = muted.has(key);
    return {
      kind: "tot",
      key,
      entry,
      state,
      muted: isMuted,
      count: isMuted ? 0 : totNewsCount(state, needsYouByKey.get(key) ?? 0),
    };
  });
  const allCompanions: ReadonlyArray<DockCompanion> = companions.map((entry) => {
    const key = companionRosterKey(entry);
    const isMuted = muted.has(key);
    return {
      kind: "companion",
      key,
      entry,
      muted: isMuted,
      count: isMuted
        ? 0
        : companionUnreadCount(entry.companion.manifest) + (needsYouByKey.get(key) ?? 0),
    };
  });
  const heroes = resolveRosterHeroes(normalizeRosterPins(rawPins), ordered, companions);
  const heroKeyList = heroes.map((hero) => hero.key);
  const heroKeys = new Set(heroKeyList);
  const allItems: ReadonlyArray<DockItem> = [...dockTots, ...allCompanions];
  const heroCountByKey = new Map(
    heroes.map((hero) => [hero.key, allItems.find((tile) => tile.key === hero.key)?.count ?? 0]),
  );
  const dockCompanions = allCompanions.filter((tile) => !heroKeys.has(tile.key));
  const dock = layoutDock(
    dockTots.filter((tile) => !heroKeys.has(tile.key)),
    shelfWidth === null
      ? Number.POSITIVE_INFINITY
      : Math.max(0, shelfWidth - companionDockWidth(dockCompanions.length)),
  );
  const withNews =
    dock.notified.length +
    dockCompanions.filter((tile) => tile.count > 0).length +
    heroes.filter((hero) => (heroCountByKey.get(hero.key) ?? 0) > 0).length;
  const visible = [...dock.notified, ...dock.quiet];
  const navKeys = [
    ...heroKeyList,
    ...visible.map((tile) => tile.key),
    ...(dock.hidden.length > 0 ? [OVERFLOW] : []),
    ...dockCompanions.map((tile) => tile.key),
  ];
  const rovingKey = navKeys.includes(focusKey) ? focusKey : (navKeys[0] ?? "");
  const selectedKey =
    shownThread !== null
      ? (visible.find(
          (tile) =>
            tile.entry.environmentId === shownThread.environmentId &&
            tile.entry.tot.threadId === shownThread.threadId,
        )?.key ?? null)
      : (dockCompanions.find((tile) => location.pathname === companionPath(tile.entry))?.key ??
        null);
  const selectedHeroKey =
    shownThread !== null
      ? (heroes.find(
          (hero) =>
            hero.kind === "tot" &&
            hero.entry.environmentId === shownThread.environmentId &&
            hero.entry.tot.threadId === shownThread.threadId,
        )?.key ?? null)
      : (heroes.find(
          (hero) => hero.kind === "companion" && location.pathname === companionPath(hero.entry),
        )?.key ?? null);
  const menuTileKey = menu?.kind === "tile" ? menu.key : null;
  const captionKey = hoverKey ?? menuTileKey ?? focusedKey ?? selectedKey;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- measures the shelf, which the resizable sidebar sizes
  useLayoutEffect(() => {
    const shelf = shelfRef.current;
    if (shelf === null) return;
    const measure = () => {
      const style = getComputedStyle(shelf);
      const inner =
        shelf.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setShelfWidth(Math.max(0, Math.floor(inner)));
    };
    measure();
    return observeResize(shelf, measure);
  }, [heroes.length === 0]);

  const orderSignature = [...visible, ...dockCompanions].map((tile) => tile.key).join("|");
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- slides reordered tiles from their old place once (FLIP)
  useLayoutEffect(() => {
    const previous = tileLefts.current;
    const next = new Map<string, number>();
    for (const key of orderSignature.split("|")) {
      const element = rosterItem(rootRef.current, key);
      if (element === null) continue;
      const left = element.getBoundingClientRect().left;
      next.set(key, left);
      const before = previous.get(key);
      if (reducedMotion || before === undefined || before === left) continue;
      element.animate([{ translate: `${before - left}px 0` }, { translate: "0 0" }], {
        duration: 150,
        easing: "ease",
      });
    }
    tileLefts.current = next;
  }, [orderSignature, reducedMotion]);

  if (heroes.length === 0) return <GroupChatsSidebarList shownThread={shownThread} />;

  const toggleMute = (key: string) =>
    setMutedKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  const focusItem = (key: string) => {
    setFocusKey(key);
    rosterItem(rootRef.current, key)?.focus();
  };
  const openMenuFor = (key: string) => {
    const anchor = rosterItem(rootRef.current, key);
    if (anchor === null) return;
    const edge = rootRef.current?.getBoundingClientRect().right ?? 0;
    if (key === OVERFLOW) setMenu({ kind: "overflow", anchor, edge });
    else if (heroKeys.has(key)) setMenu({ kind: "hero", key, anchor, edge });
    else setMenu({ kind: "tile", key, anchor, edge });
  };
  const handleKeyDown = (event: ReactKeyboardEvent) => {
    const index = navKeys.indexOf(rovingKey);
    if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
      event.preventDefault();
      openMenuFor(rovingKey);
      return;
    }
    const target =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? navKeys[Math.min(index + 1, navKeys.length - 1)]
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? navKeys[Math.max(index - 1, 0)]
          : event.key === "Home"
            ? navKeys[0]
            : event.key === "End"
              ? navKeys.at(-1)
              : undefined;
    if (target === undefined) return;
    event.preventDefault();
    focusItem(target);
  };
  const reorder = (draggedKey: string, targetKey: string, edge: "before" | "after") => {
    const current = withVisibleTotKeys(totOrder, ordered.map(totOrderKey));
    const next = moveTotOrder(current, draggedKey, targetKey, edge);
    if (next !== current) setTotOrder(next);
  };
  const reorderPinned = (draggedKey: string, targetKey: string, edge: "before" | "after") => {
    const next = moveTotOrder(heroKeyList, draggedKey, targetKey, edge);
    if (next !== heroKeyList) setRawPins(next);
  };

  const noteText =
    withNews === 0
      ? gt`All quiet`
      : gt`${plural({ count: withNews }, { one: part`${{ count: withNews }} with news`, other: part`${{ count: withNews }} with news` })}`;
  const heroNameOf = (hero: RosterHero) =>
    hero.kind === "tot" ? hero.entry.tot.name : hero.entry.companion.label;
  const heroLabelOf = (hero: RosterHero) => {
    const name = heroNameOf(hero);
    if (heroes.length === 1) {
      return gt`${{ name }}, pinned, ${{ note: noteText }}`;
    }
    const count = heroCountByKey.get(hero.key) ?? 0;
    const parts = [gt`${{ name }}, pinned`];
    if (count > 0) {
      parts.push(
        gt`${plural({ count }, { one: part`${{ count }} notification`, other: part`${{ count }} notifications` })}`,
      );
    }
    if (muted.has(hero.key)) parts.push(gt`muted`);
    return parts.join(", ");
  };
  const companionHeroes = heroes.flatMap((hero) =>
    hero.kind === "companion" && (hero.entry.companion.manifest?.children ?? []).length > 0
      ? [hero.entry]
      : [],
  );
  const search = location.search as { readonly channel?: unknown };
  const activeChannelFor = (companionHero: EnvironmentCompanion) =>
    location.pathname === companionPath(companionHero)
      ? typeof search.channel === "string"
        ? search.channel
        : "main"
      : null;

  const rowKeys = [...visible, ...dockCompanions].map((tile) => tile.key);
  const captionAt = (key: string): CaptionAlign | null =>
    key !== captionKey
      ? null
      : key === rowKeys[0]
        ? "start"
        : key === rowKeys.at(-1)
          ? "end"
          : "center";
  const openItem = (tile: DockItem) =>
    tile.kind === "tot" ? openTot(tile.entry) : openCompanion(tile.entry, "main");
  const tileLabel = (tile: DockItem) => {
    const parts = [itemName(tile)];
    if (tile.count > 0) {
      parts.push(
        gt`${plural({ count: tile.count }, { one: part`${{ count: tile.count }} notification`, other: part`${{ count: tile.count }} notifications` })}`,
      );
    }
    if (tile.key === selectedKey) parts.push(gt`selected`);
    if (tile.kind === "tot" && tile.state === "sleep") parts.push(gt`off`);
    if (tile.kind === "companion" && tile.entry.companion.connection !== "connected") {
      parts.push(gt`offline`);
    }
    if (tile.muted) parts.push(gt`muted`);
    return parts.join(", ");
  };
  const hiddenNames = dock.hidden.map((tile) => tile.entry.tot.name).join(", ");
  const overflowLabel = gt`${{ count: dock.hidden.length }} more: ${{ names: hiddenNames }}`;
  const menuHero =
    menu?.kind === "hero" ? (heroes.find((hero) => hero.key === menu.key) ?? null) : null;
  const menuTile =
    menuTileKey === null
      ? null
      : [...dockTots, ...dockCompanions].find((tile) => tile.key === menuTileKey);
  const menuMuteKey = menu?.kind === "hero" ? (menuHero?.key ?? null) : (menuTile?.key ?? null);
  const menuTot =
    menu?.kind === "hero"
      ? menuHero?.kind === "tot"
        ? menuHero.entry
        : null
      : menuTile?.kind === "tot"
        ? menuTile.entry
        : null;
  const pinItem =
    menuTile !== null && menuTile !== undefined ? (
      <MenuItem onClick={() => setRawPins(addRosterPin(heroKeyList, menuTile.key))}>
        <PinIcon />
        <T>Pin to top</T>
      </MenuItem>
    ) : menuHero !== null && heroes.length > 1 ? (
      <MenuItem onClick={() => setRawPins(removeRosterPin(heroKeyList, menuHero.key))}>
        <PinOffIcon />
        <T>Unpin</T>
      </MenuItem>
    ) : null;
  const muteItem =
    menuMuteKey === null ? null : (
      <MenuItem onClick={() => toggleMute(menuMuteKey)}>
        {muted.has(menuMuteKey) ? <Volume2Icon /> : <VolumeXIcon />}
        {muted.has(menuMuteKey) ? <T>Unmute notifications</T> : <T>Mute notifications</T>}
      </MenuItem>
    );
  const pinCandidates = companions.filter((entry) => !heroKeys.has(companionRosterKey(entry)));
  const menuAnchor =
    menu === null
      ? null
      : menu.kind === "overflow"
        ? menu.anchor
        : {
            getBoundingClientRect: () => {
              const target = menu.anchor.getBoundingClientRect();
              return new DOMRect(menu.edge, target.top - 4, 0, target.height);
            },
          };

  return (
    <div className="mt-1 mb-1">
      <div
        ref={rootRef}
        data-sidebar-roster=""
        data-testid="sidebar-roster"
        role="group"
        aria-label={gt`Tots`}
        onKeyDown={handleKeyDown}
        className="flex flex-col items-center gap-3 border-(--roster-line) border-b px-1 pt-3 pb-3 text-(--roster-ink)"
      >
        {Array.from(dockTots, (tile) => (
          <TotToasts
            key={tile.key}
            entry={tile.entry}
            active={tile.key === selectedKey || tile.key === selectedHeroKey}
          />
        ))}
        <div className="flex w-full flex-col items-center">
          <div
            data-testid="roster-heroes"
            className={cn(
              "flex w-full justify-center",
              heroes.length > 1
                ? "flex-wrap items-start gap-x-3 gap-y-2.5 px-1"
                : "flex-col items-center",
            )}
          >
            {heroes.map((hero, index) => {
              const name = heroNameOf(hero);
              const count = heroCountByKey.get(hero.key) ?? 0;
              const selected = hero.key === selectedHeroKey;
              const heroId =
                hero.kind === "tot" ? hero.entry.tot.id : `companion-${hero.entry.companion.id}`;
              return (
                <button
                  key={hero.key}
                  type="button"
                  data-roster-key={hero.key}
                  data-roster-hero={heroId}
                  data-testid={index === 0 ? "roster-hero" : `roster-hero-${heroId}`}
                  aria-label={heroLabelOf(hero)}
                  aria-current={selected ? "page" : undefined}
                  tabIndex={rovingKey === hero.key ? 0 : -1}
                  draggable={heroes.length > 1}
                  onFocus={() => setFocusKey(hero.key)}
                  onClick={() =>
                    hero.kind === "tot" ? openTot(hero.entry) : openCompanion(hero.entry, "main")
                  }
                  onContextMenu={(event) => {
                    event.preventDefault();
                    openMenuFor(hero.key);
                  }}
                  onPointerEnter={() => setHoverKey(hero.key)}
                  onPointerLeave={() => setHoverKey(null)}
                  onDragStart={(event) => {
                    if (heroes.length <= 1) return;
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData(HERO_DRAG_TYPE, hero.key);
                  }}
                  onDragOver={(event) => {
                    if (heroes.length <= 1 || !event.dataTransfer.types.includes(HERO_DRAG_TYPE)) {
                      return;
                    }
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                  }}
                  onDrop={(event) => {
                    const draggedKey = event.dataTransfer.getData(HERO_DRAG_TYPE);
                    if (heroes.length <= 1 || draggedKey === "") return;
                    event.preventDefault();
                    const rect = event.currentTarget.getBoundingClientRect();
                    const edge = event.clientX < rect.left + rect.width / 2 ? "before" : "after";
                    reorderPinned(draggedKey, hero.key, edge);
                  }}
                  className={cn(
                    "relative flex max-w-full cursor-pointer flex-col items-center rounded-lg px-2",
                    heroes.length > 1 && "w-18 px-1",
                    focusRing,
                  )}
                >
                  <span className="relative size-11">
                    {hero.kind === "tot" ? (
                      <TotAvatar
                        avatar={hero.entry.tot.avatar}
                        state={dockTots.find((tile) => tile.key === hero.key)?.state ?? "idle"}
                        animation={animation}
                        size={44}
                        hovered={hoverKey === hero.key}
                      />
                    ) : (
                      <CompanionFace
                        avatar={hero.entry.companion.manifest?.avatar}
                        seed={hero.entry.companion.id}
                        state={hero.entry.companion.avatarStates.main}
                        online={hero.entry.companion.connection === "connected"}
                        size={44}
                        hovered={hoverKey === hero.key}
                      />
                    )}
                    <CountBadge count={count} />
                  </span>
                  <span
                    data-roster-hero-name=""
                    className={cn(
                      "mt-2 max-w-full truncate leading-4",
                      heroes.length > 1 && "text-xs",
                    )}
                  >
                    {name}
                  </span>
                  {selected && heroes.length > 1 ? (
                    <span
                      aria-hidden
                      data-testid="roster-hero-selected"
                      className="mt-1 h-0.5 w-4 rounded-full bg-(--roster-accent)"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
          <span
            data-testid="roster-note"
            className="mt-1.5 text-(--roster-muted) text-2xs leading-3"
          >
            {noteText}
          </span>
          {companionHeroes.map((companionHero) => {
            const children = companionHero.companion.manifest?.children ?? [];
            const childrenKey = `${companionHero.environmentId}:${companionHero.companion.id}`;
            const childrenOpen = openChildren.includes(childrenKey);
            const activeChannel = activeChannelFor(companionHero);
            return (
              <div key={childrenKey} className="mt-2 flex w-full flex-col items-center">
                <button
                  type="button"
                  aria-expanded={childrenOpen}
                  data-testid="roster-children-toggle"
                  onClick={() =>
                    setOpenChildren((current) =>
                      current.includes(childrenKey)
                        ? current.filter((item) => item !== childrenKey)
                        : [...current, childrenKey],
                    )
                  }
                  className={cn(
                    "flex h-6 cursor-pointer items-center gap-1 rounded-lg px-2 text-(--roster-muted) text-2xs leading-3 hover:bg-(--roster-fill-strong) hover:text-(--roster-ink)",
                    focusRing,
                  )}
                >
                  <ChevronRightIcon
                    aria-hidden
                    className={cn("size-3 shrink-0", childrenOpen && "rotate-90")}
                  />
                  <span>
                    {companionHero.companion.manifest?.childrenLabel ?? (
                      <T context="a companion's sub-agents">Children</T>
                    )}
                  </span>
                  <span className="tabular-nums">{children.length}</span>
                </button>
                {childrenOpen ? (
                  <ul
                    aria-label={companionHero.companion.manifest?.childrenLabel ?? gt`Children`}
                    data-testid="roster-children"
                    className="mt-1 flex w-full flex-col gap-px rounded-xl bg-(--roster-fill) p-1 inset-ring inset-ring-(--roster-line)"
                  >
                    {children.map((child) => {
                      const channel = companionChannelId(child.id);
                      const active = activeChannel === channel;
                      return (
                        <li key={child.id}>
                          <button
                            type="button"
                            data-testid={`roster-child-${child.id}`}
                            data-roster-row=""
                            aria-current={active ? "page" : undefined}
                            aria-label={
                              child.unreadCount > 0
                                ? gt`${{ name: child.name }}, ${plural({ count: child.unreadCount }, { one: part`${{ count: child.unreadCount }} unread`, other: part`${{ count: child.unreadCount }} unread` })}`
                                : child.name
                            }
                            onClick={() => openCompanion(companionHero, channel)}
                            className={cn(
                              "flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left leading-4 hover:bg-(--roster-fill-strong)",
                              active && "bg-(--roster-fill-strong)",
                              focusRing,
                            )}
                          >
                            <span className="relative size-4 shrink-0">
                              <CompanionFace
                                avatar={child.avatar ?? companionHero.companion.manifest?.avatar}
                                seed={`${companionHero.companion.id}:${child.id}`}
                                state={companionHero.companion.avatarStates[child.id]}
                                online={companionHero.companion.connection === "connected"}
                                size={16}
                              />
                            </span>
                            <span className="min-w-0 flex-1 truncate">{child.name}</span>
                            {child.unreadCount > 0 ? (
                              <span
                                aria-hidden
                                className="flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-(--roster-badge) px-0.75 font-mono font-semibold text-(--roster-badge-ink) text-4xs tabular-nums leading-none"
                              >
                                {child.unreadCount > 99 ? "99+" : child.unreadCount}
                              </span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
        <div
          ref={shelfRef}
          data-testid="roster-shelf"
          hidden={visible.length === 0 && dock.hidden.length === 0 && dockCompanions.length === 0}
          onDragEnd={() => setHoverKey(null)}
          onPointerLeave={() =>
            setHoverKey((current) => (current !== null && heroKeys.has(current) ? current : null))
          }
          className="flex w-full flex-wrap items-start justify-center gap-2 rounded-xl bg-(--roster-fill) px-2 pt-3 pb-5 inset-ring inset-ring-(--roster-line)"
        >
          {visible.map((tile, index) => (
            <Fragment key={tile.key}>
              {index === dock.notified.length && dock.notified.length > 0 ? (
                <DockRule testId="roster-news-rule" />
              ) : null}
              <DockTile
                tile={tile}
                label={tileLabel(tile)}
                selected={tile.key === selectedKey}
                caption={captionAt(tile.key)}
                lifted={tile.key === menuTileKey}
                hovered={tile.key === hoverKey}
                animation={animation}
                tabIndex={rovingKey === tile.key ? 0 : -1}
                onFocus={() => {
                  setFocusKey(tile.key);
                  setFocusedKey(tile.key);
                }}
                onBlur={() => setFocusedKey((current) => (current === tile.key ? null : current))}
                onHover={() => setHoverKey(tile.key)}
                onOpen={() => openItem(tile)}
                onMenu={() => openMenuFor(tile.key)}
                onReorder={reorder}
              />
            </Fragment>
          ))}
          {dock.hidden.length > 0 ? (
            <>
              {dock.notified.length > 0 && dock.quiet.length === 0 ? (
                <DockRule testId="roster-news-rule" />
              ) : null}
              <button
                type="button"
                data-roster-key={OVERFLOW}
                data-testid="roster-overflow"
                aria-label={overflowLabel}
                aria-haspopup="menu"
                aria-expanded={menu?.kind === "overflow"}
                tabIndex={rovingKey === OVERFLOW ? 0 : -1}
                onFocus={() => setFocusKey(OVERFLOW)}
                onClick={() => openMenuFor(OVERFLOW)}
                className={cn(
                  "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-(--roster-fill-strong) font-medium font-mono text-(--roster-muted) text-2xs leading-3 hover:text-(--roster-ink)",
                  focusRing,
                )}
              >
                +{dock.hidden.length}
              </button>
            </>
          ) : null}
          {dockCompanions.length > 0 && (visible.length > 0 || dock.hidden.length > 0) ? (
            <DockRule testId="roster-companion-rule" />
          ) : null}
          {dockCompanions.map((tile) => (
            <DockTile
              key={tile.key}
              tile={tile}
              label={tileLabel(tile)}
              selected={tile.key === selectedKey}
              caption={captionAt(tile.key)}
              lifted={tile.key === menuTileKey}
              hovered={tile.key === hoverKey}
              animation={animation}
              tabIndex={rovingKey === tile.key ? 0 : -1}
              onFocus={() => {
                setFocusKey(tile.key);
                setFocusedKey(tile.key);
              }}
              onBlur={() => setFocusedKey((current) => (current === tile.key ? null : current))}
              onHover={() => setHoverKey(tile.key)}
              onOpen={() => openItem(tile)}
              onMenu={() => openMenuFor(tile.key)}
              onReorder={reorder}
            />
          ))}
        </div>
      </div>
      <GroupChatsSidebarList shownThread={shownThread} />
      <Menu
        open={menu !== null}
        onOpenChange={(open) => {
          if (!open) setMenu(null);
        }}
      >
        {menuAnchor === null ? null : (
          <MenuPopup
            anchor={menuAnchor}
            side={menu?.kind === "overflow" ? "bottom" : "right"}
            align={menu?.kind === "overflow" ? "end" : "start"}
            sideOffset={menu?.kind === "overflow" ? 8 : 16}
            className="w-47"
            data-testid="roster-menu"
          >
            {menu?.kind === "overflow" ? (
              dock.hidden.map((tile) => (
                <MenuItem key={tile.key} onClick={() => openTot(tile.entry)}>
                  <span className="relative size-4 shrink-0">
                    <TotAvatar
                      avatar={tile.entry.tot.avatar}
                      state={tile.state}
                      animation="still"
                      size={16}
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{tile.entry.tot.name}</span>
                </MenuItem>
              ))
            ) : (
              <>
                {menuTot === null ? (
                  <>
                    {pinItem}
                    {muteItem}
                    <MenuSeparator />
                    <MenuItem
                      onClick={() => {
                        if (menu?.kind === "hero" && menuHero?.kind === "companion") {
                          openCompanion(menuHero.entry, "main");
                        } else if (menuTile !== null && menuTile !== undefined) {
                          openItem(menuTile);
                        }
                      }}
                    >
                      <ExternalLinkIcon />
                      <T context="verb, opens a Tot">Open</T>
                    </MenuItem>
                  </>
                ) : (
                  <TotMenuItems entry={menuTot} onOpen={() => openTot(menuTot)}>
                    {pinItem}
                    {muteItem}
                  </TotMenuItems>
                )}
                {menu?.kind === "hero" && pinCandidates.length > 0 ? (
                  <>
                    <MenuSeparator />
                    <MenuGroup>
                      <MenuGroupLabel>
                        <T>Pin a companion</T>
                      </MenuGroupLabel>
                      {pinCandidates.map((entry) => (
                        <MenuItem
                          key={companionRosterKey(entry)}
                          onClick={() =>
                            setRawPins(addRosterPin(heroKeyList, companionRosterKey(entry)))
                          }
                        >
                          <span className="relative size-4 shrink-0">
                            <CompanionFace
                              avatar={entry.companion.manifest?.avatar}
                              seed={entry.companion.id}
                              state={entry.companion.avatarStates.main}
                              online={entry.companion.connection === "connected"}
                              size={16}
                            />
                          </span>
                          <span className="min-w-0 flex-1 truncate">{entry.companion.label}</span>
                        </MenuItem>
                      ))}
                    </MenuGroup>
                  </>
                ) : null}
              </>
            )}
          </MenuPopup>
        )}
      </Menu>
    </div>
  );
});

/** A Tot's roster menu; `children` are the roster's own items (pin, mute) after Open. */
function TotMenuItems(props: {
  readonly entry: EnvironmentTot;
  readonly onOpen: () => void;
  readonly children: ReactNode;
}) {
  const gt = useGT();
  const { tot, environmentId } = props.entry;
  const actions = useTotActions(environmentId, tot);
  const { isMobile, setOpenMobile } = useSidebar();
  const leave = () => {
    if (isMobile) setOpenMobile(false);
  };
  const running = tot.threadId !== null;
  const deletable = tot.id !== HOME_TOT_ID;
  const startFresh = async () => {
    const message = gt`Start ${{ name: tot.name }} fresh? Its thread is settled; memory is kept.`;
    const confirmed = (await requestConfirmDialog(message)) ?? window.confirm(message);
    if (!confirmed) return;
    leave();
    await actions.startFresh();
  };
  return (
    <>
      {running ? (
        <MenuItem onClick={props.onOpen}>
          <ExternalLinkIcon />
          <T context="verb, opens a Tot">Open</T>
        </MenuItem>
      ) : (
        <MenuItem
          disabled={actions.pending}
          onClick={() => {
            leave();
            void actions.turnOn();
          }}
        >
          <PowerIcon />
          <T>Turn on</T>
        </MenuItem>
      )}
      {props.children}
      <MenuSeparator />
      <MenuItem
        onClick={() => {
          leave();
          actions.edit();
        }}
      >
        <SettingsIcon />
        <T context="noun, a Tot's settings">Settings</T>
      </MenuItem>
      <MenuItem onClick={actions.openMemory}>
        <BrainIcon />
        <T context="noun, a Tot's memory">Memory</T>
      </MenuItem>
      {actions.hasInstructionsFile ? (
        <MenuItem onClick={() => void actions.editInstructions()}>
          <FileTextIcon />
          <T context="noun, a Tot's AGENTS.md">Instructions</T>
        </MenuItem>
      ) : null}
      {running || deletable ? <MenuSeparator /> : null}
      {running ? (
        <>
          <MenuItem disabled={actions.pending} onClick={() => void startFresh()}>
            <RotateCcwIcon />
            <T>Start fresh</T>
          </MenuItem>
          <MenuItem disabled={actions.pending} onClick={() => void actions.turnOff()}>
            <PowerOffIcon />
            <T>Turn off</T>
          </MenuItem>
        </>
      ) : null}
      {deletable ? (
        <MenuItem
          variant="destructive"
          disabled={actions.pending}
          onClick={() => void actions.remove()}
        >
          <Trash2Icon />
          <T context="verb, deletes a Tot">Delete</T>
        </MenuItem>
      ) : null}
    </>
  );
}

function DockRule(props: { readonly testId: string }) {
  return (
    <span aria-hidden data-testid={props.testId} className="flex h-8 w-2 shrink-0 justify-center">
      <span className="my-2 w-px bg-(--roster-line-strong)" />
    </span>
  );
}

function DockTile(props: {
  readonly tile: DockItem;
  readonly label: string;
  readonly selected: boolean;
  /** The edge tiles' captions hang inward so long names stay inside the sidebar. */
  readonly caption: CaptionAlign | null;
  readonly lifted: boolean;
  readonly hovered: boolean;
  readonly animation: ReturnType<typeof resolveTotAnimation>;
  readonly tabIndex: number;
  readonly onFocus: () => void;
  readonly onBlur: () => void;
  readonly onHover: () => void;
  readonly onOpen: () => void;
  readonly onMenu: () => void;
  readonly onReorder: (draggedKey: string, targetKey: string, edge: "before" | "after") => void;
}) {
  const { tile } = props;
  const longPress = useRef<{ timer: number; fired: boolean } | null>(null);
  const cancelLongPress = () => {
    if (longPress.current !== null) window.clearTimeout(longPress.current.timer);
  };
  const edgeOf = (event: { clientX: number; currentTarget: HTMLElement }) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX < rect.left + rect.width / 2 ? "before" : "after";
  };
  const dimmed = tile.kind === "tot" && tile.state === "sleep" && tile.count === 0;
  const draggable = tile.kind === "tot";
  return (
    <button
      type="button"
      data-testid={
        tile.kind === "tot"
          ? `roster-tile-${tile.entry.tot.id}`
          : `roster-tile-companion-${tile.entry.companion.id}`
      }
      data-roster-key={tile.key}
      aria-label={props.label}
      aria-current={props.selected ? "page" : undefined}
      aria-haspopup="menu"
      tabIndex={props.tabIndex}
      draggable={draggable}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onPointerEnter={props.onHover}
      onPointerLeave={cancelLongPress}
      onPointerDown={(event: ReactPointerEvent) => {
        if (event.pointerType !== "touch") return;
        const state = { fired: false, timer: 0 };
        state.timer = window.setTimeout(() => {
          state.fired = true;
          props.onMenu();
        }, LONG_PRESS_MS);
        longPress.current = state;
      }}
      onPointerUp={cancelLongPress}
      onPointerCancel={cancelLongPress}
      onClick={() => {
        if (longPress.current?.fired === true) {
          longPress.current = null;
          return;
        }
        props.onOpen();
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        cancelLongPress();
        props.onMenu();
      }}
      onDragStart={(event) => {
        if (!draggable) return;
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData(DRAG_TYPE, tile.key);
      }}
      onDragOver={(event) => {
        if (!draggable || !event.dataTransfer.types.includes(DRAG_TYPE)) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
      }}
      onDrop={(event) => {
        const draggedKey = event.dataTransfer.getData(DRAG_TYPE);
        if (!draggable || draggedKey === "") return;
        event.preventDefault();
        props.onReorder(draggedKey, tile.key, edgeOf(event));
      }}
      className={cn(
        "group/tile relative size-8 shrink-0 cursor-pointer rounded-lg hover:-translate-y-1 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out",
        props.lifted && "-translate-y-1 ring ring-(--roster-line-strong)",
        focusRing,
      )}
    >
      <span className={cn("block size-8", dimmed && "opacity-42")}>
        {tile.kind === "tot" ? (
          <TotAvatar
            avatar={tile.entry.tot.avatar}
            state={tile.state}
            animation={props.animation}
            size={32}
            hovered={props.hovered}
          />
        ) : (
          <CompanionFace
            avatar={tile.entry.companion.manifest?.avatar}
            seed={tile.entry.companion.id}
            state={tile.entry.companion.avatarStates.main}
            online={tile.entry.companion.connection === "connected"}
            size={32}
            hovered={props.hovered}
          />
        )}
      </span>
      <CountBadge count={tile.count} />
      {props.selected ? (
        <span
          aria-hidden
          data-testid="roster-selected"
          className="pointer-events-none absolute top-9 left-1/2 h-0.5 w-4 -translate-x-1/2 rounded-full bg-(--roster-accent)"
        />
      ) : null}
      {props.caption !== null ? (
        <span
          aria-hidden
          data-testid="roster-caption"
          className={cn(
            "pointer-events-none absolute top-10 max-w-24 truncate whitespace-nowrap font-medium text-2xs leading-3",
            props.caption === "start" && "left-0",
            props.caption === "center" && "left-1/2 -translate-x-1/2",
            props.caption === "end" && "right-0",
          )}
        >
          {itemName(tile)}
        </span>
      ) : null}
    </button>
  );
}
