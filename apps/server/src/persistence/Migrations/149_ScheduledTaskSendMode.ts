import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

// Upstream 144; idempotent like every migration from 99 on (see CUSTOM.md, "Migration ids").
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const columns = yield* sql<{ name: string }>`
    SELECT name FROM pragma_table_info('scheduled_tasks')
  `;
  const has = new Set(columns.map((column) => column.name));
  if (!has.has("send_mode")) {
    yield* sql`ALTER TABLE scheduled_tasks ADD COLUMN send_mode TEXT NOT NULL DEFAULT 'queue'`;
  }
  if (!has.has("last_run_queued")) {
    yield* sql`ALTER TABLE scheduled_tasks ADD COLUMN last_run_queued INTEGER NOT NULL DEFAULT 0`;
  }
});
