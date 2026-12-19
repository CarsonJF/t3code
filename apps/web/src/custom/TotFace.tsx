import { refreshTotsRoster, useTotForThread } from "./totsRoster";

/** A Tot's face before its thread's title in the sidebar; nothing for other threads. */
export function TotFace(props: { readonly threadId: string; readonly environmentId: string }) {
  const tot = useTotForThread(props.threadId, props.environmentId);
  if (tot === null) return null;
  return tot.face ? (
    <img
      src={tot.face}
      alt=""
      aria-hidden
      draggable={false}
      onError={refreshTotsRoster}
      className="size-4 shrink-0 rounded-full"
      data-tot-face={tot.entry.id}
    />
  ) : (
    <span
      aria-hidden
      className="flex size-4 shrink-0 items-center justify-center rounded-full font-semibold text-[9px] text-white"
      style={{ backgroundColor: tot.entry.accent ?? "var(--color-muted-foreground)" }}
      data-tot-face={tot.entry.id}
    >
      {tot.entry.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
