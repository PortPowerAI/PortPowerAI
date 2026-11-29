import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import argon2 from "argon2";

// Synthetic accounts/storage only. Exercise the actual app, auth router,
// express-session and PostgreSQL session adapter without a real database.
process.env.NODE_ENV = "production";
process.env.SESSION_SECRET = "synthetic-production-session-test-secret-only";
const { pool } = await import("../src/config/db.js");
const { app } = await import("../src/app.js");

test("production HTTPS proxy login persists, rotates and destroys secure sessions", async t => {
  const sessions = new Map<string, unknown>();
  const passwordHash = await argon2.hash("synthetic-password");
  t.mock.method(pool, "query", async (sql: string, params: unknown[]) => {
    if (sql.includes('"user_sessions"')) {
      if (sql.startsWith("INSERT")) sessions.set(String(params[2]), structuredClone(params[0]));
      else if (sql.startsWith("SELECT")) {
        const sess = sessions.get(String(params[0]));
        return { rows: sess ? [{ sess }] : [] };
      } else if (sql.startsWith("DELETE")) sessions.delete(String(params[0]));
      else assert.ok(sql.startsWith("UPDATE"), "Only session DML is expected");
      return { rows: [] };
    }
    assert.match(sql, /FROM users u/);
    const matched = params[0] === "synthetic@example.invalid" || params[0] === "101";
    return { rows: matched ? [{ id: "101", email: "synthetic@example.invalid",
      full_name: "Synthetic Manager", password_hash: passwordHash, port_code: "gulfport", port: "gulfport" }] : [] };
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise<void>(resolve => { server.close(() => resolve()); server.closeAllConnections(); }));
  await once(server, "listening");
  const address = server.address(); assert.ok(address && typeof address !== "string");
  const origin = `http://127.0.0.1:${address.port}`;
  const request = (path: string, method = "GET", cookie = "", body?: unknown, https = true) => fetch(`${origin}/api/auth/${path}`, {
    method, headers: { "Content-Type": "application/json", Cookie: cookie,
      Origin: "https://synthetic-ui.example.invalid", ...(https ? { "X-Forwarded-Proto": "https" } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const credentials = { email: "synthetic@example.invalid", password: "synthetic-password" };
  assert.equal(app.get("trust proxy"), 1);
  assert.equal((await request("me")).status, 401);
  assert.equal((await request("login", "POST", "", { ...credentials, password: "wrong" })).status, 401);
  const login = await request("login", "POST", "", credentials);
  assert.equal(login.status, 200);
  const header = login.headers.get("set-cookie"); assert.ok(header);
  for (const flag of [/HttpOnly/i, /Secure/i, /SameSite=Lax/i, /Path=\//i]) assert.match(header, flag);
  assert.doesNotMatch(header, /Domain=/i);
  assert.equal(login.headers.get("cache-control"), "private, no-store");
  assert.equal(login.headers.get("access-control-allow-origin"), null);
  assert.equal(login.headers.get("access-control-allow-credentials"), null);
  const cookie = header.split(";")[0];
  for (let i = 0; i < 2; i++) {
    const me = await request("me", "GET", cookie);
    assert.equal(me.status, 200); assert.equal((await me.json()).manager.port, "gulfport");
  }
  const relogin = await request("login", "POST", cookie, credentials);
  const rotated = relogin.headers.get("set-cookie")!.split(";")[0];
  assert.notEqual(rotated, cookie);
  assert.equal((await request("me", "GET", cookie)).status, 401);
  const logout = await request("logout", "POST", rotated);
  assert.equal(logout.status, 200);
  assert.match(logout.headers.get("set-cookie")!, /Expires=Thu, 01 Jan 1970/);
  assert.equal((await request("me", "GET", rotated)).status, 401);
  const insecure = await request("login", "POST", "", credentials, false);
  assert.equal(insecure.headers.get("set-cookie"), null, "HTTP must not receive a production session cookie");
});
