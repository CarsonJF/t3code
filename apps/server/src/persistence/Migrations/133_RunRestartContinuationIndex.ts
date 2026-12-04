import * as Effect from "effect/Effect";
import * as SqlClient from "effect/sql/SqlClient";

// Upstream's 128; idempotent like every migration from 99 on (see CUSTOM.md, "Migration ids").
export default Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  yield* sql`
    CREATE INDEX IF NOT EXISTS orchestration_v2_projection_runs_restart_continuation_idx
    ON orchestration_v2_projection_runs(
      thread_id, json_extract(payload_json, '$.restartContinuationOfRunId'), ordinal
    )
    WHERE json_valid(payload_json)
      AND json_extract(payload_json, '$.restartContinuationOfRunId') IS NOT NULL
  `;
});
