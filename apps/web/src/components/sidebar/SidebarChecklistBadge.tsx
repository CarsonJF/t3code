import type { EnvironmentId } from "@t3tools/contracts";
import { useGT } from "gt-react";
import { ListChecksIcon } from "lucide-react";

import { useChecklistCounts } from "../checklist/useThreadChecklist";

/** "N open · M verify" for a thread with a checklist; it shares the panel's read. */
export function SidebarChecklistBadge(props: {
  readonly environmentId: EnvironmentId;
  readonly cwd: string;
  readonly path: string;
}) {
  const gt = useGT();
  const counts = useChecklistCounts(props.environmentId, props.cwd, props.path);
  if (counts === null) return null;
  const label = gt`${{ open: counts.open }} open · ${{ verify: counts.verify }} verify`;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-secondary-label text-xs tabular-nums">
      <ListChecksIcon aria-hidden className="size-3" />
      {label}
    </span>
  );
}
