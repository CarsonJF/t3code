import { AuthOrchestrationOperateScope, type ScopedThreadRef } from "@t3tools/contracts";
import { T, useGT } from "gt-react";
import { useState } from "react";

import { useEnvironmentScope } from "../../state/session";
import { threadEnvironment } from "../../state/threads";
import { useOrchestrationCommand } from "../../state/use-orchestration-command";
import { ProjectFilePicker } from "../files/ProjectFilePicker";
import { CommandDialog, CommandDialogPopup } from "../ui/command";
import { MenuItem } from "../ui/menu";
import { stackedThreadToast, toastManager } from "../ui/toast";

/**
 * Attaching, changing and detaching a thread's checklist, shared by the details card menu and the
 * Checklist tab. `enabled` is false where the thread has no workspace folder to pick from.
 */
export function useChecklistAttachment(threadRef: ScopedThreadRef, enabled: boolean) {
  const gt = useGT();
  const [pickerOpen, setPickerOpen] = useState(false);
  const canChange =
    useEnvironmentScope(threadRef.environmentId, AuthOrchestrationOperateScope) && enabled;
  const setChecklist = useOrchestrationCommand(threadEnvironment.setChecklist, {
    reportFailure: false,
  });
  const change = async (path: string | null) => {
    const result = await setChecklist({
      environmentId: threadRef.environmentId,
      input: { threadId: threadRef.threadId, checklistPath: path },
    });
    if (result._tag === "Failure") {
      toastManager.add(
        stackedThreadToast({
          type: "error",
          title:
            path === null ? gt`Could not detach the checklist` : gt`Could not attach the checklist`,
        }),
      );
    }
  };
  const picker = (
    <CommandDialog open={pickerOpen} onOpenChange={setPickerOpen}>
      <CommandDialogPopup
        aria-label={gt`Attach checklist`}
        onBackdropPointerDown={() => setPickerOpen(false)}
      >
        {pickerOpen ? (
          <ProjectFilePicker
            setOpen={setPickerOpen}
            pickLabel={gt`Attach checklist`}
            onPick={(path) => void change(path)}
          />
        ) : null}
      </CommandDialogPopup>
    </CommandDialog>
  );
  return {
    canChange,
    openPicker: () => setPickerOpen(true),
    detach: () => void change(null),
    picker,
  };
}

/** Attach or change, then detach when one is attached. */
export function ChecklistAttachmentMenuItems(props: {
  readonly attached: boolean;
  readonly onPick: () => void;
  readonly onDetach: () => void;
}) {
  return (
    <>
      <MenuItem onClick={props.onPick}>
        {props.attached ? <T>Change checklist…</T> : <T>Attach checklist…</T>}
      </MenuItem>
      {props.attached ? (
        <MenuItem onClick={props.onDetach}>
          <T>Detach checklist</T>
        </MenuItem>
      ) : null}
    </>
  );
}
