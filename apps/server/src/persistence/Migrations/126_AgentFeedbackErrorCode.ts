import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  // The failed tool call an unprompted report follows. With the subject it names the problem, so
  // a repeat of one is found here and kept on this machine.
  // Fork: idempotent, like every migration from 99 on (see CUSTOM.md, "Migration ids").
  const columns = yield* sql<{ name: string }>`
    SELECT name FROM pragma_table_info('agent_feedback')
  `;
  if (!columns.some((column) => column.name === "error_code")) {
    yield* sql`ALTER TABLE agent_feedback ADD COLUMN error_code TEXT`;
  }
  yield* sql`CREATE INDEX IF NOT EXISTS agent_feedback_problem_idx ON agent_feedback(subject, created_at)`;
});
