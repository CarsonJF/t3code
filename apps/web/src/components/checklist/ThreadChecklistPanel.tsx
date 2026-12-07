import { AuthFilesystemWriteScope, type ScopedThreadRef } from "@t3tools/contracts";
import {
  executeAtomQuery,
  runAtomCommand,
  squashAtomCommandFailure,
} from "@t3tools/client-runtime/state/runtime";
import { thrownErrorMessage } from "@t3tools/client-runtime/errors";
import { T, useGT, useMessages } from "gt-react";
import {
  CheckIcon,
  ChevronDownIcon,
  ExternalLinkIcon,
  ListChecksIcon,
  MoreHorizontalIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { useOpenLink } from "../../browser/useOpenLink";
import { usePollWhileVisible } from "../../hooks/usePollWhileVisible";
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
import { Menu, MenuPopup, MenuTrigger } from "../ui/menu";
import { stackedThreadToast, toastManager } from "../ui/toast";
import { ChecklistAttachmentMenuItems, useChecklistAttachment } from "./ChecklistAttachment";
import { checklistFileQuery, useThreadChecklistTarget } from "./useThreadChecklist";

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
  return path.split(/[/\\]/).slice(0, -1).join("/");
}

/** The Checklist tab: the thread's attached checklist file, each change written straight back. */
export function ThreadChecklistPanel(props: {
  readonly threadRef: ScopedThreadRef;
  readonly visible: boolean;
}) {
  const { path, cwd } = useThreadChecklistTarget(props.threadRef);
  const attachment = useChecklistAttachment(props.threadRef, cwd !== null);
  return (
    <div data-checklist-panel className="flex min-h-0 flex-1 flex-col">
      {path !== null && cwd !== null ? (
        <ChecklistFile
          key={`${cwd}\n${path}`}
          threadRef={props.threadRef}
          cwd={cwd}
          path={path}
          visible={props.visible}
          attachment={attachment}
        />
      ) : (
        <ChecklistEmpty
          title={<T>No checklist on this thread</T>}
          description={
            <T>
              Attach a Markdown file such as BUGS.md to tick items off, add new ones and verify
              fixes here.
            </T>
          }
          action={
            attachment.canChange ? (
              <Button variant="outline" onClick={attachment.openPicker}>
                <PlusIcon />
                <T>Attach checklist…</T>
              </Button>
            ) : null
          }
        />
      )}
      {attachment.picker}
    </div>
  );
}

function ChecklistEmpty(props: {
  readonly title: ReactNode;
  readonly description: ReactNode;
  readonly action?: ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-8 text-center">
      <ListChecksIcon aria-hidden className="size-6 text-muted-foreground" />
      <div className="flex flex-col gap-1">
        <p className="font-medium text-foreground text-sm">{props.title}</p>
        <p className="text-muted-foreground text-sm">{props.description}</p>
      </div>
      {props.action}
    </div>
  );
}

function ChecklistFile(props: {
  readonly threadRef: ScopedThreadRef;
  readonly cwd: string;
  readonly path: string;
  readonly visible: boolean;
  readonly attachment: ReturnType<typeof useChecklistAttachment>;
}) {
  const gt = useGT();
  const m = useMessages();
  const { environmentId } = props.threadRef;
  const { attachment } = props;
  const target = { cwd: props.cwd, relativePath: props.path };
  const query = useEnvironmentQuery(checklistFileQuery(environmentId, props.cwd, props.path));
  const canWrite = useEnvironmentScope(environmentId, AuthFilesystemWriteScope);
  const openLink = useOpenLink(props.threadRef);
  const [doneOpen, setDoneOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const draftInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // Hand edits and agents change the file at any time, so it is read again while this tab shows.
  usePollWhileVisible(query.refresh, POLL_INTERVAL_MS, props.visible);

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
      query.refresh();
      return false;
    }
    const written = await runAtomCommand(
      appAtomRegistry,
      projectEnvironment.writeFile,
      { environmentId, input: { ...target, contents: next } },
      { label: "Update checklist", reportFailure: false },
    );
    query.refresh();
    if (written._tag === "Failure") {
      fail(
        gt`Could not save the checklist`,
        thrownErrorMessage(squashAtomCommandFailure(written), m),
      );
      return false;
    }
    return true;
  };

  // Changes run one at a time in the order made, so items added while a write is in flight land.
  const apply = (change: ChecklistChange) => {
    if (!canWrite) return Promise.resolve(false);
    setPending((count) => count + 1);
    setNotice(null);
    const run = queue.current
      .then(() => applyNow(change))
      .finally(() => setPending((count) => count - 1));
    queue.current = run.catch(() => undefined);
    return run;
  };

  const addDraft = () => {
    draftInput.current?.focus();
    const text = draft;
    if (text.trim() === "") return;
    setDraft("");
    void apply({ kind: "add", text }).then((added) => {
      if (!added) setDraft((current) => (current === "" ? text : current));
    });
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

  const busy = pending > 0;
  const disabled = busy || !canWrite;

  return (
    <>
      <header className="flex shrink-0 items-start gap-3 border-b px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate font-semibold text-foreground text-sm">{folderName}</h2>
          <p className="truncate text-muted-foreground text-xs">{props.path}</p>
          {checklist ? (
            <p
              data-checklist-counts
              className="mt-1 text-foreground/80 text-xs font-medium tabular-nums"
            >
              {gt`${{ open: checklist.items.open.length }} open · ${{ verify: checklist.items.verify.length }} verify`}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {checklist && (checklist.docUrl !== null || hasDocFallback) ? (
            <Button
              variant="outline"
              size="sm"
              onClick={openDoc}
              title={checklist.docUrl ?? docFallback}
            >
              <ExternalLinkIcon aria-hidden />
              {gt({ context: "button, opens the video's script document" })`Open doc`}
            </Button>
          ) : null}
          {attachment.canChange ? (
            <Menu>
              <MenuTrigger
                render={
                  <Button variant="ghost-muted" size="icon-sm" aria-label={gt`Checklist options`} />
                }
              >
                <MoreHorizontalIcon />
              </MenuTrigger>
              <MenuPopup align="end" side="bottom">
                <ChecklistAttachmentMenuItems
                  attached
                  onPick={attachment.openPicker}
                  onDetach={attachment.detach}
                />
              </MenuPopup>
            </Menu>
          ) : null}
        </div>
      </header>
      {query.error && !data ? (
        <ChecklistEmpty
          title={<T>Could not read the checklist</T>}
          description={query.error}
          action={
            <Button variant="outline" onClick={query.refresh}>
              <T>Try again</T>
            </Button>
          }
        />
      ) : data?.exists === false ? (
        <ChecklistEmpty
          title={<T>Checklist file not found</T>}
          description={gt`${{ path: props.path }} was not found in this workspace.`}
          action={
            attachment.canChange ? (
              <Button variant="outline" onClick={attachment.openPicker}>
                <T>Change checklist…</T>
              </Button>
            ) : null
          }
        />
      ) : checklist ? (
        <div
          data-checklist-panel-list
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 py-3 text-sm"
        >
          {notice ? (
            <p role="status" className="px-2 text-muted-foreground text-xs">
              {notice}
            </p>
          ) : null}
          {checklist.items.verify.length > 0 ? (
            <ChecklistGroup
              title={gt`Fixed, please verify`}
              count={checklist.items.verify.length}
              tone="verify"
            >
              {keyed(checklist.items.verify).map(({ item, key }) => (
                <li
                  key={key}
                  className="flex min-w-0 items-start gap-2 rounded-md px-2 py-1.5 hover:bg-accent/40"
                >
                  <ItemText item={item} className="flex-1 pt-1" />
                  <Button
                    variant="ghost-muted"
                    size="icon-sm"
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
                    size="icon-sm"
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
          <ChecklistGroup
            title={gt({ context: "checklist section of unfinished items" })`Open`}
            count={checklist.items.open.length}
          >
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
              <li className="flex items-center gap-2 px-2 pt-1.5">
                <Input
                  ref={draftInput}
                  value={draft}
                  placeholder={gt`Add an item…`}
                  aria-label={gt`Add a checklist item`}
                  onChange={(event) => setDraft(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    addDraft();
                  }}
                />
                <Button variant="outline" disabled={draft.trim() === ""} onClick={addDraft}>
                  <PlusIcon />
                  <T>Add</T>
                </Button>
              </li>
            ) : null}
          </ChecklistGroup>
          {checklist.items.done.length > 0 ? (
            <div>
              <button
                type="button"
                aria-expanded={doneOpen}
                onClick={() => setDoneOpen((open) => !open)}
                className="flex h-7 items-center gap-1.5 rounded-md px-2 font-medium text-muted-foreground text-xs hover:text-foreground"
              >
                <ChevronDownIcon
                  aria-hidden
                  className={cn(
                    "size-3.5 shrink-0 transition-transform",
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
    </>
  );
}

function ChecklistGroup(props: {
  readonly title: string;
  readonly count: number;
  readonly tone?: "verify";
  readonly children: ReactNode;
}) {
  return (
    <section>
      <h3
        className={cn(
          "flex h-7 items-center gap-1.5 px-2 font-medium text-xs",
          props.tone === "verify" ? "text-warning-foreground" : "text-muted-foreground",
        )}
      >
        {props.title}
        <span className="tabular-nums opacity-70">{props.count}</span>
      </h3>
      <ul className="flex flex-col">{props.children}</ul>
    </section>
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
      <label className="flex min-w-0 cursor-pointer items-start gap-2.5 rounded-md px-2 py-1.5 hover:bg-accent/40 has-disabled:cursor-default">
        <Checkbox
          className="mt-0.5"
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
    <span className={cn("min-w-0 wrap-anywhere text-foreground/90", props.className)}>
      {props.item.text}
      {props.item.continuation.length > 0 ? (
        <span className="block whitespace-pre-wrap text-muted-foreground text-xs">
          {props.item.continuation.map((line) => line.trim()).join("\n")}
        </span>
      ) : null}
    </span>
  );
}
