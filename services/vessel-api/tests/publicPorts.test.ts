import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import express from "express";
import type { Pool } from "pg";
import { createPublicPortRouter } from "../src/routes/publicPortRoutes.js";

// Synthetic test rows only; no database, real records or manager session.
test("public reads isolate ports, preserve planning validation, and reject mutations", async t => {
  const calls: { sql: string; params?: unknown[] }[] = [];
  let fail = false;
  let released = 0;
  const query = async (sql: string, params?: unknown[]) => {
    calls.push({ sql, params });
    if (fail) throw new Error("private storage details");
    if (/^(BEGIN|COMMIT|ROLLBACK)/.test(sql)) return { rows: [] };
    if (sql.includes("FROM ports")) return { rows: [{ id: params?.[0] === "miami" ? "20" : "10", code: params?.[0] }] };
    assert.match(sql, /WHERE (?:a\.)?port_id = \$1/);
    const port = String(params?.[0]);
    if (sql.includes("FROM manager_berths")) return { rows: [{ id: `${port}1`, port_id: port, berth_number: 1, name: `Synthetic ${port} berth`, status: "available", max_length_m: null, max_draft_m: null }] };
    if (sql.includes("FROM manager_equipment")) return { rows: [] };
    if (sql.includes("FROM manager_vessel_arrivals")) return { rows: [] };
    throw new Error("Unexpected query");
  };
  const db = { query, connect: async () => ({ query, release: () => { released++; } }) } as unknown as Pick<Pool, "query" | "connect">;
  const app = express();
  app.use("/api/ports", createPublicPortRouter(db));
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>(resolve => { server.close(() => resolve()); server.closeAllConnections(); }));
  await once(server, "listening");
  const address = server.address(); assert.ok(address && typeof address !== "string");
  const origin = `http://127.0.0.1:${address.port}/api/ports`;
  for (const port of ["miami", "gulfport"]) {
    const id = port === "miami" ? "20" : "10";
    for (const resource of ["berths", "equipment", "arrivals", "planning"]) {
      const response = await fetch(`${origin}/${port}/${resource}`);
      assert.equal(response.status, 200);
      const result = await response.json();
      if (resource === "berths") assert.equal(result.berths[0].name, `Synthetic ${id} berth`);
      if (resource === "planning") {
        assert.equal(result.port.code, port);
        assert.equal(result.berths[0].id, `${id}1`);
        assert.equal(result.readyForScheduling, false);
        assert.equal(result.berths[0].maxDraftM, null);
      }
      for (const method of ["POST", "PATCH", "PUT", "DELETE"]) {
        assert.equal((await fetch(`${origin}/${port}/${resource}`, { method })).status, 404);
      }
    }
  }
  assert.equal(released, 2);
  assert.equal(calls.filter(c => c.sql === "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY").length, 2);
  assert.ok(calls.every(c => !/INSERT|UPDATE|DELETE|users|port_manager_assignments/.test(c.sql)));
  const before = calls.length;
  assert.equal((await fetch(`${origin}/other/berths`)).status, 404);
  assert.equal((await fetch(`${origin}/miami/berths?port=gulfport`)).status, 400);
  assert.equal(calls.length, before);
  fail = true;
  for (const resource of ["berths", "equipment", "arrivals", "planning"]) {
    const response = await fetch(`${origin}/miami/${resource}`);
    assert.equal(response.status, 503);
    assert.ok(!(await response.text()).includes("private storage details"));
  }
});

test("public app access does not grant anonymous write access", async t => {
  process.env.SESSION_SECRET = "synthetic-public-read-test-session-secret";
  const { app } = await import("../src/app.js");
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>(resolve => { server.close(() => resolve()); server.closeAllConnections(); }));
  await once(server, "listening");
  const address = server.address(); assert.ok(address && typeof address !== "string");
  for (const [method, path] of [["PATCH", "berths/1"], ["POST", "equipment"], ["PATCH", "equipment/1/status"], ["POST", "arrivals"]]) {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/${path}?port=miami`, { method, headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.equal(response.status, 401);
  }
});
