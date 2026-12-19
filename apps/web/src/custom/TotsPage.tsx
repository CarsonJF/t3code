import { T, useGT } from "gt-react";
import { ExternalLinkIcon, RotateCwIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "../components/ui/button";
import { SidebarInset } from "../components/ui/sidebar";
import { WorkspaceBreadcrumb, WorkspaceBreadcrumbItem } from "../components/WorkspaceBreadcrumb";
import { WorkspacePageHeader } from "../components/WorkspacePageHeader";
import { isElectron } from "../env";
import { readLocalApi } from "../localApi";
import { workspaceAreaProps } from "../lib/workspaceFocus";
import { TOTS_URL } from "./config";
import { saveTotsSidebarAccess, TOTS_ORIGIN } from "./totsRoster";

const EMBED_URL = `${TOTS_URL}?embed=1`;

/** The Tots app (roster, chats, group chats), served by Tots Core, inside the T3 window. */
export function TotsPage() {
  const gt = useGT();
  const [reloads, setReloads] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- the framed Tots app answers our hello with a read-only token for the sidebar's faces
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const frame = frameRef.current?.contentWindow;
      if (event.origin !== TOTS_ORIGIN || !frame || event.source !== frame) return;
      const data: unknown = event.data;
      if (typeof data !== "object" || data === null) return;
      const message = data as Record<string, unknown>;
      if (message.type === "tots:ready") {
        frame.postMessage({ type: "tots:hello" }, TOTS_ORIGIN);
      } else if (message.type === "tots:sidebar-token" && typeof message.token === "string") {
        saveTotsSidebarAccess(
          message.token,
          typeof message.roster === "string" ? message.roster : "/_tots/v1/roster",
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <SidebarInset
      {...workspaceAreaProps("tots", 1)}
      className="h-dvh min-h-0 overflow-hidden overscroll-y-none"
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
        <WorkspacePageHeader electron={isElectron} className="border-b">
          <WorkspaceBreadcrumb ariaLabel={gt`Tots breadcrumb`} className="flex-1">
            <WorkspaceBreadcrumbItem current>
              <h1 className="truncate">
                <T>Tots</T>
              </h1>
            </WorkspaceBreadcrumbItem>
          </WorkspaceBreadcrumb>
          <Button
            size="xs"
            variant="ghost"
            aria-label={gt`Reload Tots`}
            onClick={() => setReloads((count) => count + 1)}
          >
            <RotateCwIcon aria-hidden />
          </Button>
          <Button
            size="xs"
            variant="ghost"
            onClick={() => void readLocalApi()?.shell.openExternal(TOTS_URL)}
          >
            <ExternalLinkIcon aria-hidden />
            <T>Open in browser</T>
          </Button>
        </WorkspacePageHeader>
        {/* oxlint-disable-next-line react/iframe-missing-sandbox -- Tots needs scripts and its own origin (storage, the postMessage origin check); being cross-origin isolates it. */}
        <iframe
          key={reloads}
          ref={frameRef}
          title={gt`Tots`}
          src={EMBED_URL}
          className="min-h-0 w-full flex-1 border-0 bg-background"
          allow="clipboard-read; clipboard-write; microphone; notifications"
        />
      </div>
    </SidebarInset>
  );
}
