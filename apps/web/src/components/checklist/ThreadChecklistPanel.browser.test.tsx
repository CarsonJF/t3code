import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { useSyncExternalStore } from "react";
import { expect, it, vi } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";

import { act, render } from "../../../test/render";
import { ThreadChecklistPanel } from "./ThreadChecklistPanel";

const state = vi.hoisted(() => ({
  file: "",
  listeners: new Set<() => void>(),
  releaseWrites: null as (() => void) | null,
  writesHeld: Promise.resolve(),
  writes: [] as string[],
}));

const CHECKLIST_QUERY = { checklist: true };
const notify = () => state.listeners.forEach((listener) => listener());

vi.mock(import("@t3tools/client-runtime/state/runtime"), async (original) => ({
  ...(await original()),
  executeAtomQuery: (async () => ({
    _tag: "Success",
    value: { contents: state.file, truncated: false, readOnly: false, exists: true },
  })) as never,
  runAtomCommand: (async (
    _registry: unknown,
    _command: unknown,
    request: { input: { contents: string } },
  ) => {
    await state.writesHeld;
    state.file = request.input.contents;
    state.writes.push(request.input.contents);
    return { _tag: "Success", value: undefined };
  }) as never,
}));
vi.mock(import("./useThreadChecklist"), async (original) => ({
  ...(await original()),
  useThreadChecklistTarget: () => ({ path: "BUGS.md", cwd: "/work" }),
  checklistFileQuery: (() => CHECKLIST_QUERY) as never,
}));
vi.mock(import("../../state/query"), async (original) => ({
  ...(await original()),
  useEnvironmentQuery: ((atom: unknown) => {
    const file = useSyncExternalStore(
      (listener) => {
        state.listeners.add(listener);
        return () => state.listeners.delete(listener);
      },
      () => state.file,
    );
    return {
      data: atom === CHECKLIST_QUERY ? { contents: file, exists: true } : null,
      error: null,
      refresh: notify,
    };
  }) as never,
}));
vi.mock(import("../../state/session"), async (original) => ({
  ...(await original()),
  useEnvironmentScope: () => true,
}));
vi.mock(import("../../browser/useOpenLink"), () => ({
  useOpenLink: () => async () => undefined,
}));
vi.mock(import("./ChecklistAttachment"), async (original) => ({
  ...(await original()),
  useChecklistAttachment: (() => ({
    canChange: false,
    openPicker: () => undefined,
    detach: () => undefined,
    picker: null,
  })) as never,
}));

const threadRef = scopeThreadRef(EnvironmentId.make("local"), ThreadId.make("video-01"));

it("keeps the add input focused and lands every item typed while a write is in flight", async () => {
  state.file = "# Bugs\r\n\r\n## Open\r\n\r\n- [ ] first\r\n";
  state.writes = [];
  state.writesHeld = new Promise((resolve) => (state.releaseWrites = resolve));
  await using screen = await render(<ThreadChecklistPanel threadRef={threadRef} visible={false} />);

  const input = screen.getByRole("textbox", { name: "Add a checklist item" });
  await userEvent.click(input);
  await userEvent.keyboard("a{Enter}");
  await expect.element(input).toHaveValue("");
  expect(document.activeElement).toBe(input.element());

  await userEvent.keyboard("b{Enter}c{Enter}");
  await expect.element(input).toHaveValue("");
  expect(document.activeElement).toBe(input.element());

  await act(() => state.releaseWrites?.());
  await expect.element(screen.getByText("c", { exact: true })).toBeInTheDocument();
  expect(state.writes).toHaveLength(3);
  expect(state.file).toBe(
    "# Bugs\r\n\r\n## Open\r\n\r\n- [ ] first\r\n- [ ] a\r\n- [ ] b\r\n- [ ] c\r\n",
  );

  await userEvent.keyboard("{Enter}");
  expect(state.writes).toHaveLength(3);

  await userEvent.keyboard("d");
  await userEvent.click(screen.getByRole("button", { name: "Add" }));
  await expect.element(screen.getByText("d", { exact: true })).toBeInTheDocument();
  expect(document.activeElement).toBe(input.element());
});
