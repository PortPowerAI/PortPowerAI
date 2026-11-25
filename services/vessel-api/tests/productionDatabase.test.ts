import assert from "node:assert/strict";
import { test } from "node:test";
import { checkProductionDatabase } from "../src/config/productionDatabase.js";

for (const mode of ["ready", "missing-table", "pending-migration"] as const) {
  test(`production database preflight is read-only and releases connection: ${mode}`, async () => {
    const statements: string[] = []; let released = false;
    const db = { async connect() { return {
      async query(sql: string) {
        statements.push(sql);
        assert.match(sql, /^(BEGIN READ ONLY|SET LOCAL|SELECT |COMMIT|ROLLBACK)/);
        if (mode === "missing-table" && sql.includes("public.user_sessions")) throw new Error("private database details");
        return { rows: mode === "pending-migration" && sql.includes("WHERE NOT relational_ready") ? [{}] : [] };
      }, release() { released = true; },
    }; } } as unknown as Parameters<typeof checkProductionDatabase>[0];
    if (mode === "ready") {
      await checkProductionDatabase(db);
      assert.equal(statements.at(-1), "COMMIT");
    } else {
      await assert.rejects(checkProductionDatabase(db), error => {
        assert.ok(error instanceof Error); assert.equal(error.name, "ProductionDatabaseError");
        assert.ok(!error.message.includes("private database details")); return true;
      });
      assert.equal(statements.at(-1), "ROLLBACK");
    }
    assert.equal(released, true);
  });
}
