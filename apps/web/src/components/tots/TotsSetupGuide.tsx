import { recommendHomeHost } from "@t3tools/client-runtime/tots";
import { DEFAULT_HOME_TOT, type EnvironmentId } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { T, useGT, Var } from "gt-react";
import { CompassIcon } from "lucide-react";
import { useState } from "react";

import { useHomeHostCandidates, useHomeTotHost, useTotsGuideCompleted } from "~/state/tots";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { WizardFooter, WizardHeader, WizardPanel, WizardPopup, WizardSteps } from "../ui/wizard";
import { HomeHostPicker } from "./HomeHostPicker";
import { TotAvatar } from "./TotAvatar";
import { openTotEditor } from "./totEditorStore";
import { useHomeTotHostActions } from "./useHomeTotHost";

/** The Setup guide button, and the guide itself on a user's first visit to the Tots page. */
export function TotsSetupGuideEntry(props: { readonly environmentId: EnvironmentId }) {
  const gt = useGT();
  const completed = useTotsGuideCompleted();
  const actions = useHomeTotHostActions();
  // Null until the user opens or closes it here; until then it shows while not yet done.
  const [open, setOpen] = useState<boolean | null>(null);
  const close = () => {
    setOpen(false);
    if (completed !== true) void actions.completeGuide();
  };
  return (
    <>
      <Button size="xs" variant="outline" onClick={() => setOpen(true)}>
        <CompassIcon />
        {gt`Setup guide`}
      </Button>
      <TotsSetupGuide
        open={open ?? completed === false}
        environmentId={props.environmentId}
        onClose={close}
      />
    </>
  );
}

/** The Tots walkthrough: shown once per user, reopened from the Tots page. */
function TotsSetupGuide(props: {
  readonly open: boolean;
  readonly environmentId: EnvironmentId;
  readonly onClose: () => void;
}) {
  return (
    <Dialog
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <WizardPopup size="wide">
        {props.open ? (
          <TotsSetupGuideSteps environmentId={props.environmentId} onClose={props.onClose} />
        ) : null}
      </WizardPopup>
    </Dialog>
  );
}

function TotsSetupGuideSteps(props: {
  readonly environmentId: EnvironmentId;
  readonly onClose: () => void;
}) {
  const gt = useGT();
  const navigate = useNavigate();
  const host = useHomeTotHost();
  const candidates = useHomeHostCandidates();
  const actions = useHomeTotHostActions();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<EnvironmentId | null>(null);
  const [saving, setSaving] = useState(false);
  const online = candidates.filter((candidate) => candidate.online);
  const choosing = online.length > 1;
  const chosen = picked ?? host?.environmentId ?? recommendHomeHost(candidates);
  const homeMachine =
    candidates.find((candidate) => candidate.environmentId === (host?.environmentId ?? chosen))
      ?.label ??
    host?.label ??
    gt`this machine`;
  const steps = [gt`Tots`, gt`Machine`, gt`First Tot`, gt`Talking`, gt`Extras`];
  const last = steps.length - 1;

  const next = async () => {
    if (step === 1 && choosing && chosen !== null && chosen !== host?.environmentId) {
      const label = candidates.find((candidate) => candidate.environmentId === chosen)?.label;
      setSaving(true);
      const saved = await actions.chooseHomeHost(chosen, label ?? chosen);
      setSaving(false);
      if (!saved) return;
    }
    setStep(step + 1);
  };

  return (
    <>
      <WizardHeader
        title={gt`Set up your own bot`}
        description={gt`A few steps, about a minute. Skip any time; Setup guide brings this back.`}
      >
        <WizardSteps
          steps={steps}
          currentStep={step}
          onStepChange={setStep}
          isStepDisabled={(requested) => saving || requested > step}
        />
      </WizardHeader>

      <WizardPanel>
        {step === 0 ? (
          <section className="flex items-start gap-4 text-sm">
            <TotAvatar avatar={DEFAULT_HOME_TOT.avatar} state="idle" animation="still" size={56} />
            <div className="space-y-2">
              <h3 className="font-medium">
                <T>What a Tot is</T>
              </h3>
              <p className="text-muted-foreground">
                <T>
                  A Tot is an agent that stays. It has a name, a face and a personality, owns the
                  projects you give it, and keeps a memory between conversations.
                </T>
              </p>
              <p className="text-muted-foreground">
                <T>
                  When it starts work in other threads, it watches them and hears back when they
                  finish, stall or need you. Home is the Tot every setup starts with.
                </T>
              </p>
            </div>
          </section>
        ) : null}

        {step === 1 ? (
          <section className="space-y-3 text-sm">
            <h3 className="font-medium">
              <T>Which machine should be always on for Home?</T>
            </h3>
            {choosing ? (
              <>
                <p className="text-muted-foreground">
                  <T>
                    Home runs on one machine and reaches the others through linked environments.
                    Pick one that stays on, such as a server.
                  </T>
                </p>
                <HomeHostPicker candidates={candidates} value={chosen} onChange={setPicked} />
                <p className="text-muted-foreground text-xs">
                  <T>
                    Home turns off on the other machines. Their threads and memory stay where they
                    are, and you can move Home later from the Tots page.
                  </T>
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">
                <T>
                  Home lives on <Var>{homeMachine}</Var>. Connect another machine later and you can
                  choose which one stays on.
                </T>
              </p>
            )}
          </section>
        ) : null}

        {step === 2 ? (
          <section className="space-y-3 text-sm">
            <h3 className="font-medium">
              <T>Create your first Tot</T>
            </h3>
            <ul className="text-muted-foreground list-disc space-y-1 pl-5">
              <li>
                <T>A name, and the projects or sidebar groups it owns.</T>
              </li>
              <li>
                <T>A personality and instructions: how it talks and what it looks after.</T>
              </li>
              <li>
                <T>A face: pick a color, shape and accessories, or ask it to design one.</T>
              </li>
            </ul>
            <Button
              variant="outline"
              onClick={() =>
                openTotEditor({
                  mode: "create",
                  environmentId: host?.environmentId ?? props.environmentId,
                })
              }
            >
              <T>Create a Tot</T>
            </Button>
          </section>
        ) : null}

        {step === 3 ? (
          <section className="space-y-2 text-sm">
            <h3 className="font-medium">
              <T>How to talk to it</T>
            </h3>
            <p className="text-muted-foreground">
              <T>
                Each Tot has one thread. Open it from the top of the sidebar and write to it like
                any other thread.
              </T>
            </p>
            <p className="text-muted-foreground">
              <T>
                Watch reports are short notes T3 Code posts in that thread when work it started
                finishes, stalls or needs you. The Tot reads them and decides what to do next.
              </T>
            </p>
          </section>
        ) : null}

        {step === 4 ? (
          <section className="space-y-3 text-sm">
            <h3 className="font-medium">
              <T>Optional: wake it on a schedule</T>
            </h3>
            <p className="text-muted-foreground">
              <T>
                Scheduled tasks wake a Tot on a timer, such as a nightly check. A webhook lets
                another service wake it. Both live in Scheduled tasks, and a Tot's settings list its
                own.
              </T>
            </p>
            <Button
              variant="outline"
              onClick={() => {
                props.onClose();
                void navigate({ to: "/settings/scheduled-tasks" });
              }}
            >
              <T>Open Scheduled tasks</T>
            </Button>
          </section>
        ) : null}
      </WizardPanel>

      <WizardFooter
        leading={
          step < last ? (
            <Button variant="ghost" disabled={saving} onClick={props.onClose}>
              <T>Skip</T>
            </Button>
          ) : undefined
        }
      >
        {step > 0 ? (
          <Button variant="outline" disabled={saving} onClick={() => setStep(step - 1)}>
            <T>Back</T>
          </Button>
        ) : null}
        {step < last ? (
          <Button disabled={saving || (step === 1 && choosing && chosen === null)} onClick={next}>
            {saving ? gt`Saving…` : gt`Continue`}
          </Button>
        ) : (
          <Button onClick={props.onClose}>
            <T>Done</T>
          </Button>
        )}
      </WizardFooter>
    </>
  );
}
