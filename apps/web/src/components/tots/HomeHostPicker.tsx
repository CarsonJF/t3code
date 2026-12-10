import { recommendHomeHost, type HomeHostCandidate } from "@t3tools/client-runtime/tots";
import type { EnvironmentId } from "@t3tools/contracts";
import { useGT } from "gt-react";

import { cn } from "~/lib/utils";
import { Badge } from "../ui/badge";
import { Radio, RadioGroup } from "../ui/radio-group";

/** Connected machines, with the one to keep Home on marked; offline machines cannot be picked. */
export function HomeHostPicker(props: {
  readonly candidates: ReadonlyArray<HomeHostCandidate>;
  readonly value: EnvironmentId | null;
  readonly onChange: (environmentId: EnvironmentId) => void;
}) {
  const gt = useGT();
  const recommended = recommendHomeHost(props.candidates);
  return (
    <RadioGroup
      aria-label={gt`Which machine should be always on for Home?`}
      value={props.value ?? ""}
      onValueChange={(value) => {
        const picked = props.candidates.find((candidate) => candidate.environmentId === value);
        if (picked?.online) props.onChange(picked.environmentId);
      }}
    >
      {props.candidates.map((candidate) => (
        <label
          key={candidate.environmentId}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 ring-1 ring-black/5 dark:ring-white/5",
            candidate.online ? "cursor-pointer hover:bg-accent/50" : "opacity-64",
            props.value === candidate.environmentId && "bg-accent/60 ring-primary/30",
          )}
        >
          <Radio value={candidate.environmentId} disabled={!candidate.online} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="flex items-center gap-2 text-sm font-medium">
              <span className="truncate">{candidate.label}</span>
              {candidate.environmentId === recommended ? (
                <Badge variant="secondary" size="sm">
                  {gt`Recommended`}
                </Badge>
              ) : null}
            </span>
            <span className="text-muted-foreground text-xs">
              {[
                candidate.online ? gt`Online` : gt`Offline`,
                candidate.alwaysOn === true ? gt`Stays on all day` : null,
                candidate.machine === "server" ? gt`Server` : null,
                candidate.homeOn ? gt`Home is on here now` : null,
              ]
                .filter((part) => part !== null)
                .join(" · ")}
            </span>
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}
