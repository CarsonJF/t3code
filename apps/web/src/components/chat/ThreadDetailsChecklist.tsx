import { AuthFilesystemWriteScope, type ScopedThreadRef } from "@t3tools/contracts";
import {
  executeAtomQuery,
  runAtomCommand,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import { thrownErrorMessage } from "@t3tools/client-runtime/errors";
import { useGT, useMessages } from "gt-react";
import { CheckIcon, ChevronDownIcon, ExternalLinkIcon, XIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useOpenLink } from "../../browser/useOpenLink";
import {
  applyChecklistChange,
  parseChecklist,
  type ChecklistChange,
  type ChecklistItem,
} from "../../lib/threadChecklist";
import { cn } from "../../lib/utils";
import { useRightPanelStore } from "../../rightPanelStore";
import { appAtomRegistry } from "../../rpc/atomRegistry";
import { projectEnvironment } from "../../state/projects";
import { useEnvironmentQuery } from "../../state/query";
import { useEnvironmentScope } from "../../state/session";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { stackedThreadToast, toastManager } from "../ui/toast";
import { ThreadDetailsSection } from "./ThreadDetailsSection";

const POLL_INTERVAL_MS = 5_000;

/** Item text can repeat, so a key counts earlier copies of the same text. */
function keyed(items: ReadonlyArray<ChecklistItem>) {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const copy = seen.get(item.text) ?? 0;
    seen.set(item.text, copy + 1);
    return { item, key: `${copy}:${item.text}` };
  });
}

function folderOf(path: string) {
  const parts = path.split(/[/\\]/);
  return parts.slice(0, -1).join("/");
}

/** The thread's checklist file: Fixed, please verify, then Open, then Done, each change written straight back. */
export function ThreadDetailsChecklist(props: {
  readonly threadRef: ScopedThreadRef;
  readonly cwd: string;
  readonly path: string;
}) {
  const gt = useGT();
  const m = useMessages();
  const { environmentId } = props.threadRef;
  const target = { cwd: props.cwd, relativePath: props.path };
  const query = useEnvironmentQuery(
    projectEnvironment.readFile({ environmentId, input: { ...target, allowMissing: true } }),
  );
  const canWrite = useEnvironmentScope(environmentId, AuthFilesystemWriteScope);
  const openLink = useOpenLink(props.threadRef);
  const [doneOpen, setDoneOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const refresh = query.refresh;

  // The file is edited by hand and by agents, so it is read again on focus and every few seconds
  // while this card shows; a hidden tab pauses the timer.
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- polls a file another process edits, paused while the tab is hidden
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(timer);
      timer =
        document.visibilityState === "visible" ? setInterval(refresh, POLL_INTERVAL_MS) : undefined;
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") refresh();
      sync();
    };
    sync();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  const folder = folderOf(props.path);
  const folderName = folder.split("/").at(-1) || props.path;
  const docFallback = folder === "" ? "DOC.md" : `${folder}/DOC.md`;
  const data = query.data;
  const checklist = data && data.exists !== false ? parseChecklist(data.contents) : null;
  const docQuery = useEnvironmentQuery(
    checklist && checklist.docUrl === null
      ? projectEnvironment.readFile({
          environmentId,
          input: { cwd: props.cwd, relativePath: docFallback, allowMissing: true },
        })
      : null,
  );
  const hasDocFallback = docQuery.data !== null && docQuery.data.exists !== false;

  const fail = (title: string, description?: string | null) =>
    toastManager.add(
      stackedThreadToast({ type: "error", title, ...(description ? { description } : {}) }),
    );

  const applyNow = async (change: ChecklistChange) => {
    // Each change starts from the file as it is now, so a hand edit in between is never lost.
    const read = await executeAtomQuery(
      appAtomRegistry,
      projectEnvironment.readFile({ environmentId, input: target }),
      { label: "Read checklist", reportFailure: false, refresh: true },
    );
    if (read._tag === "Failure") {
      fail(gt`Could not read the checklist`, thrownErrorMessage(squashAtomCommandFailure(read), m));
      return false;
    }
    if (read.value.truncated || read.value.readOnly) {
      fail(gt`This checklist cannot be changed here`);
      return false;
    }
    const next = applyChecklistChange(read.value.contents, change);
    if (next === null) {
      setNotice(gt`The file changed, so the list was refreshed.`);
      refresh();
      return false;
    }
    const written = await runAtomCommand(
      appAtomRegistry,
      projectEnvironment.writeFile,
      { environmentId, input: { ...target, contents: next } },
      { label: "Update checklist", reportFailure: false },
    );
    refresh();
    if (written._tag === "Failure") {
      fail(
        gt`Could not save the checklist`,
        thrownErrorMessage(squashAtomCommandFailure(written), m),
      );
      return false;
    }
    return true;
  };

  const apply = (change: ChecklistChange) => {
    if (busy || !canWrite) return Promise.resolve(false);
    setBusy(true);
    setNotice(null);
    return applyNow(change).finally(() => setBusy(false));
  };

  const openDoc = () => {
    if (checklist?.docUrl) {
      void openLink(checklist.docUrl).catch((cause: unknown) =>
        fail(gt`Unable to open in browser`, thrownErrorMessage(cause, m)),
      );
      return;
    }
    useRightPanelStore.getState().openFile(props.threadRef, docFallback);
  };

  const counts = checklist
    ? gt`${{ open: checklist.items.open.length }} open · ${{ verify: checklist.items.verify.length }} verify`
    : null;
  const disabled = busy || !canWrite;

  return (
    <ThreadDetailsSection
      headingId="thread-details-checklist-heading"
      title={folderName}
      data-thread-details-checklist
      actions={
        <>
          {counts ? (
            <span className="text-2xs font-medium text-muted-foreground tabular-nums">
              {counts}
            </span>
          ) : null}
          {checklist && (checklist.docUrl !== null || hasDocFallback) ? (
            <Button
              variant="ghost-muted"
              size="micro"
              onClick={openDoc}
              title={checklist.docUrl ?? docFallback}
            >
              <ExternalLinkIcon aria-hidden />
              {gt({ context: "button, opens the video's script document" })`Open doc`}
            </Button>
          ) : null}
        </>
      }
    >
      <div>
        {query.error && !data ? (
          <p className="px-2.5 py-1 text-xs text-destructive-foreground">{query.error}</p>
        ) : data?.exists === false ? (
          <p className="px-2.5 py-1 text-xs text-muted-foreground">
            {gt`${{ path: props.path }} was not found in this workspace.`}
          </p>
        ) : checklist ? (
          <div
            data-thread-details-checklist-list
            className="flex max-h-96 flex-col gap-1 overflow-y-auto text-xs"
          >
            {notice ? (
              <p role="status" className="px-2.5 py-0.5 text-2xs text-muted-foreground">
                {notice}
              </p>
            ) : null}
            {checklist.items.verify.length > 0 ? (
              <ChecklistGroup title={gt`Fixed, please verify`}>
                {keyed(checklist.items.verify).map(({ item, key }) => (
                  <li key={key} className="flex min-w-0 items-start gap-1.5 px-2.5 py-0.5">
                    <ItemText item={item} className="flex-1 py-0.5" />
                    <Button
                      variant="ghost-muted"
                      size="icon-micro"
                      disabled={disabled}
                      aria-label={gt`Verified: ${{ item: item.text }}`}
                      title={gt`Works, move to Done`}
                      onClick={() =>
                        void apply({ kind: "move", from: "verify", to: "done", text: item.text })
                      }
                    >
                      <CheckIcon />
                    </Button>
                    <Button
                      variant="ghost-destructive"
                      size="icon-micro"
                      disabled={disabled}
                      aria-label={gt`Still broken: ${{ item: item.text }}`}
                      title={gt`Still broken, move back to Open`}
                      onClick={() =>
                        void apply({ kind: "move", from: "verify", to: "open", text: item.text })
                      }
                    >
                      <XIcon />
                    </Button>
                  </li>
                ))}
              </ChecklistGroup>
            ) : null}
            <ChecklistGroup title={gt({ context: "checklist section of unfinished items" })`Open`}>
              {keyed(checklist.items.open).map(({ item, key }) => (
                <CheckRow
                  key={key}
                  item={item}
                  checked={false}
                  disabled={disabled}
                  onChange={() =>
                    void apply({ kind: "move", from: "open", to: "done", text: item.text })
                  }
                />
              ))}
              {canWrite ? (
                <li className="px-2 pt-0.5">
                  <Input
                    size="compact"
                    value={draft}
                    disabled={busy}
                    placeholder={gt`Add an item…`}
                    aria-label={gt`Add a checklist item`}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                      event.preventDefault();
                      const text = draft;
                      if (text.trim() === "") return;
                      void apply({ kind: "add", text }).then((added) => {
                        if (added) setDraft((current) => (current === text ? "" : current));
                      });
                    }}
                  />
                </li>
              ) : null}
            </ChecklistGroup>
            {checklist.items.done.length > 0 ? (
              <div>
                <button
                  type="button"
                  aria-expanded={doneOpen}
                  onClick={() => setDoneOpen((open) => !open)}
                  className="flex h-6 items-center gap-1 rounded-md px-2.5 text-2xs font-medium text-muted-foreground hover:text-foreground"
                >
                  <ChevronDownIcon
                    aria-hidden
                    className={cn(
                      "size-3 shrink-0 transition-transform",
                      !doneOpen && "-rotate-90",
                    )}
                  />
                  {gt`Done (${{ count: checklist.items.done.length }})`}
                </button>
                {doneOpen ? (
                  <ul className="flex flex-col">
                    {keyed(checklist.items.done).map(({ item, key }) => (
                      <CheckRow
                        key={key}
                        item={item}
                        checked
                        disabled={disabled}
                        onChange={() =>
                          void apply({ kind: "move", from: "done", to: "open", text: item.text })
                        }
                      />
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </ThreadDetailsSection>
  );
}

function ChecklistGroup(props: { readonly title: string; readonly children: ReactNode }) {
  return (
    <div>
      <h4 className="flex h-6 items-center px-2.5 text-2xs font-medium text-muted-foreground">
        {props.title}
      </h4>
      <ul className="flex flex-col">{props.children}</ul>
    </div>
  );
}

function CheckRow(props: {
  readonly item: ChecklistItem;
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly onChange: () => void;
}) {
  return (
    <li>
      <label className="flex min-w-0 cursor-pointer items-start gap-2 rounded-md px-2.5 py-1 hover:bg-black/[0.035] has-disabled:cursor-default dark:hover:bg-white/[0.08]">
        <Checkbox
          className="mt-px"
          checked={props.checked}
          disabled={props.disabled}
          onCheckedChange={props.onChange}
        />
        <ItemText
          item={props.item}
          className={cn("flex-1", props.checked && "text-muted-foreground/60 line-through")}
        />
      </label>
    </li>
  );
}

function ItemText(props: { readonly item: ChecklistItem; readonly className?: string }) {
  return (
    <span className={cn("min-w-0 wrap-anywhere text-foreground/85", props.className)}>
      {props.item.text}
      {props.item.continuation.length > 0 ? (
        <span className="block whitespace-pre-wrap text-muted-foreground">
          {props.item.continuation.map((line) => line.trim()).join("\n")}
        </span>
      ) : null}
    </span>
  );
}
