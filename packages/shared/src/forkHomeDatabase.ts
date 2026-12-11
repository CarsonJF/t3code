import * as NodeSqlite from "node:sqlite";

import { FORK_ONLY_MIGRATION_NAMES } from "./productIdentity.ts";

/** Read-only check that a T3 home database was written by this fork; false when unreadable. */
export function recordsForkMigrations(databasePath: string): boolean {
  let db: NodeSqlite.DatabaseSync;
  try {
    db = new NodeSqlite.DatabaseSync(databasePath, { readOnly: true });
  } catch {
    return false;
  }
  try {
    const placeholders = FORK_ONLY_MIGRATION_NAMES.map(() => "?").join(", ");
    return (
      db
        .prepare(`SELECT 1 FROM effect_sql_migrations WHERE name IN (${placeholders}) LIMIT 1`)
        .get(...FORK_ONLY_MIGRATION_NAMES) !== undefined
    );
  } catch {
    return false;
  } finally {
    try {
      db.close();
    } catch {
      // Nothing to flush on a read-only handle.
    }
  }
}
