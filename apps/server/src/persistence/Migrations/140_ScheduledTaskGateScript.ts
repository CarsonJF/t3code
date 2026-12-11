import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

// Upstream's 135; idempotent like every migration from 99 on (see CUSTOM.md, "Migration ids").
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  const columns = yield* sql<{ name: string }>`
    SELECT name FROM pragma_table_info('scheduled_tasks')
  `;
  if (!columns.some((column) => column.name === "gate_script")) {
    yield* sql`ALTER TABLE scheduled_tasks ADD COLUMN gate_script TEXT`;
  }
});
