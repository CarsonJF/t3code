import { ProgressBoardPath, ProgressBoardTitle } from "@t3tools/contracts";
import { T, useGT } from "gt-react";
import * as Schema from "effect/Schema";
import { useState } from "react";

import {
  usePrimarySettings,
  usePrimarySettingsAvailable,
  useUpdatePrimarySettings,
} from "../../hooks/useSettings";
import { useProjects } from "../../state/entities";
import { useEnvironmentIdentities } from "../../state/environments";
import { useProgressBoard } from "../sidebar/useProgressBoard";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "../ui/select";
import { SettingsRow } from "./settingsLayout";
import { useSearchableSetting } from "./settingsSearch";

const isPath = Schema.is(ProgressBoardPath);
const isTitle = Schema.is(ProgressBoardTitle);
const projectKey = (environmentId: string, projectId: string) => `${environmentId}\n${projectId}`;

/** Which project's progress JSON the sidebar pins above Needs you. */
export function ProgressBoardSettingsRow() {
  const gt = useGT();
  const searchableSetting = useSearchableSetting();
  const board = usePrimarySettings((settings) => settings.progressBoard);
  const updateSettings = useUpdatePrimarySettings();
  const available = usePrimarySettingsAvailable();
  const shown = useProgressBoard();
  const projects = useProjects().filter((project) => project.isScratch !== true);
  const identities = useEnvironmentIdentities();
  const savedKey = board ? projectKey(board.environmentId, board.projectId) : null;
  const [draft, setDraft] = useState({
    key: savedKey,
    path: board?.path ?? "",
    title: board?.title ?? "",
  });
  const manyMachines = new Set(projects.map((project) => project.environmentId)).size > 1;
  const labelOf = (environmentId: string, projectId: string) => {
    const project = projects.find(
      (entry) => entry.environmentId === environmentId && entry.id === projectId,
    );
    if (!project) return gt`Unknown project`;
    if (!manyMachines) return project.title;
    const machine = identities.find((entry) => entry.environmentId === environmentId)?.label;
    return machine ? `${project.title} · ${machine}` : project.title;
  };
  const selected = draft.key
    ? projects.find((project) => projectKey(project.environmentId, project.id) === draft.key)
    : undefined;
  const path = draft.path.trim();
  const title = draft.title.trim();
  const valid = selected !== undefined && isPath(path) && (title === "" || isTitle(title));
  const changed =
    draft.key !== savedKey || path !== (board?.path ?? "") || title !== (board?.title ?? "");
  const hidden = board?.hidden === true;
  // A greyed-out button alone reads as the board being refused, so say what is missing.
  const started = draft.key !== null || path !== "" || title !== "";
  const problem = !started
    ? null
    : !selected
      ? gt`Choose a project to show the board.`
      : path === ""
        ? gt`Enter the board file, such as progress.json.`
        : !isPath(path)
          ? gt`Use a path inside the project's folder, such as progress.json.`
          : title !== "" && !isTitle(title)
            ? gt`Use a shorter title.`
            : null;
  const save = () => {
    if (!selected || !valid) return;
    updateSettings({
      progressBoard: {
        environmentId: selected.environmentId,
        projectId: selected.id,
        path,
        ...(title === "" ? {} : { title }),
      },
    });
  };
  const remove = () => {
    updateSettings({ progressBoard: null });
    setDraft({ key: null, path: "", title: "" });
  };
  return (
    <SettingsRow
      {...searchableSetting("progress-board")}
      description={gt`Pin a project's progress file to the top of the sidebar, so every video's progress shows in every thread. The file is a JSON list of {id, title, percent, stage, threadId}.`}
    >
      {shown.board && shown.sharedFrom !== null ? (
        <div className="mt-3 flex items-center justify-between gap-2" data-testid="progress-shared">
          <p className="min-w-0 text-muted-foreground text-xs">
            {gt`Using the board set on ${{ machine: shown.sharedFrom }}: ${{ path: shown.board.path }}. Saving one below replaces it on this machine only.`}
          </p>
          <Button size="sm" variant="outline" onClick={() => shown.setHidden(!shown.hidden)}>
            {shown.hidden ? <T>Show board</T> : <T>Hide board</T>}
          </Button>
        </div>
      ) : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Select
          value={draft.key ?? ""}
          onValueChange={(value) =>
            setDraft((current) => ({ ...current, key: value === "" ? null : value }))
          }
          disabled={!available}
        >
          <SelectTrigger size="sm" className="w-full min-w-0" aria-label={gt`Board project`}>
            <SelectValue>
              {draft.key && selected
                ? labelOf(selected.environmentId, selected.id)
                : gt`Choose a project`}
            </SelectValue>
          </SelectTrigger>
          <SelectPopup align="start" alignItemWithTrigger={false}>
            {projects.map((project) => (
              <SelectItem
                key={projectKey(project.environmentId, project.id)}
                value={projectKey(project.environmentId, project.id)}
              >
                {labelOf(project.environmentId, project.id)}
              </SelectItem>
            ))}
          </SelectPopup>
        </Select>
        <Input
          size="sm"
          value={draft.path}
          disabled={!available}
          placeholder={gt`progress.json`}
          aria-label={gt`Board file, relative to the project`}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setDraft((current) => ({ ...current, path: value }));
          }}
        />
        <Input
          size="sm"
          value={draft.title}
          disabled={!available}
          placeholder={gt`Progress`}
          aria-label={gt`Board title`}
          onChange={(event) => {
            const value = event.currentTarget.value;
            setDraft((current) => ({ ...current, title: value }));
          }}
        />
        <div className="flex items-center justify-end gap-2">
          {problem ? (
            <p role="status" className="mr-auto min-w-0 text-warning text-xs">
              {problem}
            </p>
          ) : null}
          {board ? (
            <Button size="sm" variant="ghost-muted" disabled={!available} onClick={remove}>
              <T>Remove board</T>
            </Button>
          ) : null}
          <Button size="sm" disabled={!available || !valid || !(changed || hidden)} onClick={save}>
            {board && !hidden ? <T>Save board</T> : <T>Show board</T>}
          </Button>
        </div>
      </div>
    </SettingsRow>
  );
}
