import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

// The dispatched turn a scheduled run still waits on, so a restart can resume watching it.
// Upstream's 126; idempotent like every migration from 99 on (see CUSTOM.md, "Migration ids").
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const columns = yield* sql<{ name: string }>`
    SELECT name FROM pragma_table_info('scheduled_tasks')
  `;
  const has = new Set(columns.map((column) => column.name));
  if (!has.has("pending_outcome_thread_id")) {
    yield* sql`ALTER TABLE scheduled_tasks ADD COLUMN pending_outcome_thread_id TEXT`;
  }
  if (!has.has("pending_outcome_message_id")) {
    yield* sql`ALTER TABLE scheduled_tasks ADD COLUMN pending_outcome_message_id TEXT`;
  }
});
