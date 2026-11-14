import type { Tot, TotWatch } from "@t3tools/contracts";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";

import * as GroupChatService from "./GroupChatService.ts";
import * as TotService from "./TotService.ts";

/** Tot services for tests whose callers are never Tots. */
export const notTotLayer = Layer.merge(
  Layer.mock(TotService.TotService)({
    list: Effect.succeed([]),
    totForThread: () => Effect.succeedNone,
  }),
  Layer.mock(GroupChatService.GroupChatService)({
    list: Effect.succeed([]),
  }),
);

/** Tot services for tests whose callers may be these Tots; watches they add land in `watches`. */
export const totsLayer = (tots: ReadonlyArray<Tot>, watches?: Array<TotWatch>) =>
  Layer.mock(TotService.TotService)({
    list: Effect.succeed(tots),
    totForThread: (threadId) =>
      Effect.succeed(Option.fromNullishOr(tots.find((tot) => tot.threadId === threadId))),
    addWatch: (_id, watch) => Effect.sync(() => void watches?.push(watch)),
  });
