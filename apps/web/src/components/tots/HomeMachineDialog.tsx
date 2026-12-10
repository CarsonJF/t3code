import { recommendHomeHost } from "@t3tools/client-runtime/tots";
import type { EnvironmentId } from "@t3tools/contracts";
import { T, useGT } from "gt-react";
import { useState } from "react";

import { useHomeHostCandidates, useHomeTotHost } from "~/state/tots";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "../ui/dialog";
import { HomeHostPicker } from "./HomeHostPicker";

/** Picks Home's machine. The button names the move, and is off when nothing would change. */
export function HomeMachineDialog(props: {
  readonly open: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly onChoose: (environmentId: EnvironmentId, label: string) => Promise<boolean>;
}) {
  const gt = useGT();
  const host = useHomeTotHost();
  const candidates = useHomeHostCandidates();
  const [picked, setPicked] = useState<EnvironmentId | null>(null);
  const [saving, setSaving] = useState(false);
  const chosen = picked ?? host?.environmentId ?? recommendHomeHost(candidates);
  const label = candidates.find((candidate) => candidate.environmentId === chosen)?.label;
  const unchanged = host !== null && chosen === host.environmentId;
  const save = async () => {
    if (chosen === null || label === undefined) return;
    setSaving(true);
    const saved = await props.onChoose(chosen, label);
    setSaving(false);
    if (saved) props.onClose();
  };
  const action =
    label === undefined || unchanged
      ? gt`Keep Home here`
      : host === null
        ? gt`Keep Home on ${{ machine: label }}`
        : gt`Move Home to ${{ machine: label }}`;
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <DialogPopup className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{props.title}</DialogTitle>
          <DialogDescription>
            {gt`Home runs on one machine. Pick one that stays on, such as a server.`}
          </DialogDescription>
        </DialogHeader>
        <DialogPanel>
          <div className="flex flex-col gap-3">
            <HomeHostPicker candidates={candidates} value={chosen} onChange={setPicked} />
            <p className="text-muted-foreground text-xs">
              <T>
                Home turns off on the other machines and keeps its thread, memory, routines and
                webhooks there. Choose a machine again to turn Home back on there.
              </T>
            </p>
          </div>
        </DialogPanel>
        <DialogFooter>
          <Button variant="outline" onClick={props.onClose}>
            {gt`Cancel`}
          </Button>
          <Button disabled={saving || label === undefined || unchanged} onClick={() => void save()}>
            {saving ? gt`Saving…` : action}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
