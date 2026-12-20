import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // This fork renumbers upstream's migrations, so a replay can meet a database that already ran it.
  const [existing] = yield* sql`
    SELECT 1 FROM pragma_table_info('task_folders') WHERE name = 'base_branch'
  `;
  if (existing === undefined) yield* sql`ALTER TABLE task_folders ADD COLUMN base_branch TEXT`;
});
