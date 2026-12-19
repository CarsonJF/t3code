import { createFileRoute } from "@tanstack/react-router";

import { TotsPage } from "../custom/TotsPage";

export const Route = createFileRoute("/_chat/tots")({
  component: TotsPage,
});
