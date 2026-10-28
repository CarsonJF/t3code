import type { ProjectColor } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import { AsyncResult, Atom } from "effect/reactivity";
import { Component, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Platform, View } from "react-native";
import Svg, { parse, Rect, SvgAst, Text, type JsxAST } from "react-native-svg";
import { inlineStyles } from "react-native-svg/css";
import { useResolveClassNames } from "uniwind";

import {
  countGlyphs,
  customProjectColorValues,
  projectIconColorClassNames,
  type ProjectIconGlyph,
} from "../lib/projectIcon";

const TILE_SIZE = 48;

type TileSource =
  | ProjectIconGlyph
  | { readonly kind: "svg"; readonly uri: string; readonly scheme: FaviconColorScheme };
type TileContent = ProjectIconGlyph | { readonly kind: "svg"; readonly ast: JsxAST };

interface PendingTile {
  readonly key: number;
  readonly content: TileContent;
  readonly finish: (base64?: string) => void;
}

let nextTileKey = 0;
let pendingTiles: ReadonlyArray<PendingTile> = [];
const listeners = new Set<() => void>();

export function projectGlyphKey(glyph: ProjectIconGlyph): string {
  return JSON.stringify(
    glyph.kind === "emoji" ? ["emoji", glyph.emoji] : ["monogram", glyph.text, glyph.color],
  );
}

function decodeGlyphKey(key: string): ProjectIconGlyph {
  const [kind, text, color] = JSON.parse(key) as [string, string, ProjectColor];
  return kind === "emoji" ? { kind: "emoji", emoji: text } : { kind: "monogram", text, color };
}

function rasterize(key: string): Promise<string> {
  const existing = tiles.get(key);
  if (existing) return existing.promise;
  let resolve!: (uri: string) => void;
  let reject!: () => void;
  const promise = new Promise<string>((done, fail) => {
    resolve = done;
    reject = fail;
  });
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

class ProjectIconRasterizeError extends Schema.TaggedError<ProjectIconRasterizeError>()(
  "ProjectIconRasterizeError",
  { cause: Schema.Defect() },
) {}

const SVG_DATA_URL_PREFIX = "data:image/svg+xml;base64,";

function svgTile(uri: string, scheme: FaviconColorScheme): TileContent {
  const xml = Result.getOrThrow(Base64.decodeString(uri.slice(SVG_DATA_URL_PREFIX.length)));
  const ast = parse(resolveSvgColorScheme(xml, scheme), inlineStyles);
  if (!ast) throw new Error("SVG has no root element");
  // The tile overrides width and height. Keep the drawing's coordinate system when it has no viewBox.
  if (!ast.props.viewBox) {
    const { style } = ast.props;
    const size = resolveSvgImageSize(
      typeof style === "object" ? { ...style, ...ast.props } : ast.props,
    );
    if (size) ast.props.viewBox = `0 0 ${size.width} ${size.height}`;
  }
  return { kind: "svg", ast };
}

// Keep a bitmap across short scrolls, without retaining every project's SVG and PNG for the session.
const tileImageAtom = Atom.family((source: TileSource) =>
  Atom.make(
    Effect.try({
      try: () => (source.kind === "svg" ? svgTile(source.uri, source.scheme) : source),
      catch: (cause) => new ProjectIconRasterizeError({ cause }),
    }).pipe(Effect.flatMap(rasterize)),
  ).pipe(Atom.setIdleTTL(60_000), Atom.withLabel("mobile-project-chip-image")),
);

export function readProjectChipImage(
  read: <A>(atom: Atom.Atom<A>) => A,
  icon: ProjectChipIcon,
  scheme: FaviconColorScheme,
): string | null {
  if (icon.kind === "favicon" && !icon.uri.startsWith(SVG_DATA_URL_PREFIX)) return icon.uri;
  const image = tileImageAtom(
    icon.kind === "favicon" ? { kind: "svg", uri: icon.uri, scheme } : icon,
  );
  return AsyncResult.getOrElse(read(image), () => null);
}

export function ProjectChipIconRasterizer() {
  const pending = useSyncExternalStore(subscribe, () => pendingTiles);
  return pending.map((tile) => (
    <TileErrorBoundary key={tile.key} onError={tile.finish}>
      <GlyphCapture tile={tile} />
    </TileErrorBoundary>
  ));
}

// react-native-svg throws while rendering some malformed attributes in a favicon (a numeric
// `viewBox` or `points`). Fail that tile instead of the screen that shows the chip.
class TileErrorBoundary extends Component<
  { readonly children: ReactNode; readonly onError: () => void },
  { readonly failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch() {
    this.props.onError();
  }

  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

function captureTile(svg: Svg, tile: PendingTile) {
  try {
    svg.toDataURL(
      tile.finish,
      Platform.OS === "ios" ? { width: TILE_SIZE, height: TILE_SIZE } : undefined,
    );
  } catch {
    tile.finish();
  }
}

function GlyphCapture(props: { readonly tile: PendingTile }) {
  const started = useRef(false);
  const capture = (svg: Svg | null) => {
    if (!svg || started.current) return;
    started.current = true;
    requestAnimationFrame(() => captureTile(svg, props.tile));
  };
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: -TILE_SIZE * 4, top: 0, opacity: 0 }}
    >
      {props.tile.content.kind === "svg" ? (
        <SvgAst
          ast={props.tile.content.ast}
          override={{ ref: capture, width: TILE_SIZE, height: TILE_SIZE }}
        />
      ) : (
        <Svg ref={capture} width={TILE_SIZE} height={TILE_SIZE}>
          <GlyphTile glyph={props.tile.content} />
        </Svg>
      )}
    </View>
  );
}

function MonogramTile(props: { readonly text: string; readonly color: ProjectColor }) {
  const classNames = projectIconColorClassNames(props.color);
  const background = useResolveClassNames(classNames.background);
  const foreground = useResolveClassNames(`font-mono ${classNames.text}`);
  const custom = customProjectColorValues(props.color);
  const fontSize = TILE_SIZE * (countGlyphs(props.text) === 1 ? 0.6 : 0.515625);
  return (
    <>
      <Rect
        width={TILE_SIZE}
        height={TILE_SIZE}
        rx={TILE_SIZE * 0.25}
        fill={String(custom?.background.backgroundColor ?? background.backgroundColor)}
      />
      <Text
        x={TILE_SIZE / 2}
        y={TILE_SIZE / 2 + fontSize * 0.36}
        textAnchor="middle"
        fill={String(custom?.text.color ?? foreground.color)}
        fontFamily={typeof foreground.fontFamily === "string" ? foreground.fontFamily : undefined}
        fontWeight="700"
        fontSize={fontSize}
      >
        {props.text}
      </Text>
    </>
  );
}
