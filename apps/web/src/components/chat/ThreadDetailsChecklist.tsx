import type { ScopedThreadRef } from "@t3tools/contracts";
import { useGT } from "gt-react";
import { ChevronRightIcon, ListChecksIcon } from "lucide-react";

import { useRightPanelStore } from "../../rightPanelStore";
import { useChecklistCounts } from "../checklist/useThreadChecklist";
import { SharedTooltipTrigger } from "../ui/shared-tooltip";
import { ThreadDetailsControl } from "./ThreadDetailsControl";
import { ThreadDetailsSection } from "./ThreadDetailsSection";
import {
  THREAD_DETAILS_PANEL_CHEVRON_CLASS,
  THREAD_DETAILS_PANEL_ICON_CLASS,
} from "./threadDetailsPanelStyles";

/** One line for the thread's checklist; the list itself is the right panel's Checklist tab. */
export function ThreadDetailsChecklist(props: {
  readonly threadRef: ScopedThreadRef;
  readonly cwd: string;
  readonly path: string;
}) {
  const gt = useGT();
  const counts = useChecklistCounts(props.threadRef.environmentId, props.cwd, props.path);
  const label = counts
    ? gt`Checklist · ${{ open: counts.open }} open · ${{ verify: counts.verify }} verify`
    : gt`Checklist`;
  return (
    <ThreadDetailsSection
      headingId="thread-details-checklist-heading"
      title={gt`Checklist`}
      showHeading={false}
      data-thread-details-checklist
    >
      <div>
        <SharedTooltipTrigger
          side="left"
          label={props.path}
          render={
            <ThreadDetailsControl
              onClick={() => useRightPanelStore.getState().open(props.threadRef, "checklist")}
            >
              <ListChecksIcon aria-hidden className={THREAD_DETAILS_PANEL_ICON_CLASS} />
              <span className="min-w-0 flex-1 truncate text-left tabular-nums">{label}</span>
              <ChevronRightIcon aria-hidden className={THREAD_DETAILS_PANEL_CHEVRON_CLASS} />
            </ThreadDetailsControl>
          }
        />
      </div>
    </ThreadDetailsSection>
  );
}
