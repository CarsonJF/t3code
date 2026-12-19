import { Link, useLocation } from "@tanstack/react-router";
import { T } from "gt-react";
import { BotIcon } from "lucide-react";

import { useSidebar } from "../components/ui/sidebar";
import { cn } from "../lib/utils";
import { SidebarProgressBoard } from "./SidebarProgressBoard";

/** The Tots app entry and the progress board, above the thread list. */
export function SidebarCustomTop() {
  const { isMobile, setOpenMobile } = useSidebar();
  const onTots = useLocation({ select: (location) => location.pathname === "/tots" });
  return (
    <>
      <Link
        to="/tots"
        onClick={() => {
          if (isMobile) setOpenMobile(false);
        }}
        className={cn(
          "mx-0.5 flex h-7 items-center gap-2 rounded-md px-2 text-sidebar-foreground text-xs hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70",
          onTots && "bg-accent",
        )}
      >
        <BotIcon aria-hidden className="size-3.5 text-sidebar-muted-foreground" />
        <T>Tots</T>
      </Link>
      <SidebarProgressBoard />
    </>
  );
}
