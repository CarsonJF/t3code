import type { EnvironmentId } from "@t3tools/contracts";
import { useGT } from "gt-react";
import { ListChecksIcon } from "lucide-react";

import { parseChecklist } from "../../lib/threadChecklist";
import { projectEnvironment } from "../../state/projects";
import { useEnvironmentQueryData } from "../../state/query";

/** "N open · M verify" for a thread with a checklist; it shares the details card's read. */
export function SidebarChecklistBadge(props: {
  readonly environmentId: EnvironmentId;
  readonly cwd: string;
  readonly path: string;
}) {
  const gt = useGT();
  const read = useEnvironmentQueryData(
    projectEnvironment.readFile({
      environmentId: props.environmentId,
      input: { cwd: props.cwd, relativePath: props.path, allowMissing: true },
    }),
  );
  if (read === null || read.exists === false) return null;
  const { items } = parseChecklist(read.contents);
  const label = gt`${{ open: items.open.length }} open · ${{ verify: items.verify.length }} verify`;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-secondary-label text-xs tabular-nums">
      <ListChecksIcon aria-hidden className="size-3" />
      {label}
    </span>
  );
}
