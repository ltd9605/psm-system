import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { EventEmitter, once } from "node:events";
import { Server } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

const backend = fileURLToPath(new URL("..", import.meta.url));
const settings = {
  PORT: "0",
  NODE_ENV: "test",
  CORS_ORIGINS: "http://localhost:5500",
  SWAGGER_ENABLED: "true",
  DB_HOST: "127.0.0.1",
  DB_PORT: "1",
  DB_USER: "test",
  DB_PASSWORD: "",
  DB_NAME: "psm_test",
  JWT_SECRET: randomBytes(32).toString("hex"),
};

async function until(check) {
  const deadline = Date.now() + 5_000;
  do {
    const result = await check();
    if (result) return result;
    await delay(20);
  } while (Date.now() < deadline);
  assert.fail("Expected test milestone was not reached");
}

test("App import and health endpoint", { timeout: 20_000 }, async (t) => {
  Object.assign(process.env, settings);
  const pool = new EventEmitter();
  pool.getConnection = async () => assert.fail("Import should not acquire a connection");
  const createPool = mysql.createPool;
  const listen = Server.prototype.listen;
  const signalListeners = () => ["SIGINT", "SIGTERM"].map((signal) => process.listeners(signal));
  const beforeImport = signalListeners();
  let app;
  let createApp;
  try {
    mysql.createPool = () => pool;
    Server.prototype.listen = () => assert.fail("Import should not start a listener");
    ({ default: app, createApp } = await import("../src/app.js"));
  } finally {
    mysql.createPool = createPool;
    Server.prototype.listen = listen;
  }
  assert.deepEqual(signalListeners(), beforeImport);

  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeIdleConnections?.();
  }));
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  const health = () => fetch(base + "/api/health", {
    headers: { Origin: "http://localhost:5500" },
    signal: AbortSignal.timeout(5_000),
  });
  async function unavailable(response) {
    assert.equal(response.status, 503);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { error: "Database unavailable" });
  }

  await t.test("Health checks MySQL, releases the connection and preserves middleware and routes", async () => {
    let released = 0;
    pool.getConnection = async () => ({
      query: async (sql) => assert.equal(sql, "SELECT 1"),
      release: () => released++,
    });
    const response = await health();
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5500");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), {
      message: "Server is running",
      version: "1.0.0",
      main: "app.js",
      type: "module",
    });
    assert.equal(released, 1);
    assert.equal((await fetch(base + "/api/auth/me")).status, 401);
    assert.match(await (await fetch(base + "/api-docs/")).text(), /Swagger UI/);
  });

  await t.test("V2 formats malformed bodies, unauthenticated requests and missing endpoints", async () => {
    const version = { "X-PSM-API-Version": "2" };
    for (const [path, status, code] of [
      ["/api/auth/me", 401, "UNAUTHENTICATED"],
      ["/api/unknown", 404, "NOT_FOUND"],
    ]) {
      const response = await fetch(base + path, { headers: version });
      assert.equal(response.status, status);
      assert.equal(response.headers.get("x-psm-api-version"), "2");
      assert.match(response.headers.get("vary"), /X-PSM-API-Version/i);
      assert.equal((await response.json()).error.code, code);
    }
    const malformed = await fetch(base + "/api/auth/customer/login", {
      method: "POST", headers: { ...version, "Content-Type": "application/json" }, body: "{",
    });
    assert.equal(malformed.status, 400);
    assert.deepEqual(await malformed.json(), {
      error: { code: "VALIDATION_ERROR", message: "Invalid JSON body" },
    });
    assert.equal((await fetch(base + "/api/unknown")).headers.get("x-psm-api-version"), null);
  });

  await t.test("Production uses configured CORS origins and disables Swagger by default", async () => {
    process.env.NODE_ENV = "production";
    process.env.CORS_ORIGINS = "https://sales.example.test,https://demo.example.test";
    delete process.env.SWAGGER_ENABLED;
    let server;
    try {
      server = createApp().listen(0, "127.0.0.1");
      await once(server, "listening");
      const origin = "http://127.0.0.1:" + server.address().port;
      const preflight = await fetch(origin + "/api/auth/me", {
        method: "OPTIONS",
        headers: {
          Origin: "https://sales.example.test",
          "Access-Control-Request-Method": "GET",
          "Access-Control-Request-Headers": "x-psm-api-version,authorization",
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get("access-control-allow-origin"), "https://sales.example.test");
      assert.match(preflight.headers.get("access-control-allow-headers"), /x-psm-api-version/i);
      const rejected = await fetch(origin + "/api/auth/me", { headers: { Origin: "https://other.example.test" } });
      assert.equal(rejected.headers.get("access-control-allow-origin"), null);
      assert.equal((await fetch(origin + "/api-docs/")).status, 404);
    } finally {
      Object.assign(process.env, settings);
      if (server) {
        await new Promise((resolve) => {
          server.close(resolve);
          server.closeIdleConnections?.();
        });
      }
    }
  });

  await t.test("Failed acquisition and failed query return generic 503, releasing a borrowed connection", async () => {
    const fail = async () => { throw new Error("Private test marker"); };
    pool.getConnection = fail;
    await unavailable(await health());

    let released = false;
    pool.getConnection = async () => ({ query: fail, release: () => { released = true; } });
    await unavailable(await health());
    assert.equal(released, true);
  });

  await t.test("Concurrent health requests share one pending acquisition and release it if it arrives late", async () => {
    let acquisitions = 0;
    let grantConnection;
    let released = false;
    pool.getConnection = () => {
      acquisitions++;
      return new Promise((resolve) => { grantConnection = resolve; });
    };
    await Promise.all(Array.from({ length: 5 }, async () => unavailable(await health())));
    await unavailable(await health());
    assert.equal(acquisitions, 1);

    grantConnection({
      query: () => assert.fail("An expired health check should not start a query"),
      release: () => { released = true; },
    });
    await until(() => released);
  });

  await t.test("Health discards a connection with a stalled query and recovers on its next check", async () => {
    let discarded = false;
    pool.getConnection = async () => ({
      query: () => new Promise(() => {}),
      release: () => assert.fail("A connection with a running query must not be returned"),
      destroy: () => { discarded = true; },
    });
    await unavailable(await health());
    assert.equal(discarded, true);

    pool.getConnection = async () => ({ query: async () => {}, release: () => {} });
    assert.equal((await health()).status, 200);
  });
});

// The child runs the same entry point as npm start, with only the database driver substituted.
const preload = `
  import { createRequire } from "node:module";
  const require = createRequire(process.argv[1]);
  const mysql = require("mysql2/promise");
  mysql.createPool = () => ({
    on() {},
    getConnection: async () => ({ query: async () => {}, release() {} }),
    async query() {
      console.log("REQUEST_STARTED");
      await new Promise((resolve) => process.stdin.once("data", resolve));
      process.stdin.pause();
      console.log("REQUEST_FINISHED");
      return [[{ id: 1, full_name: "Test customer", username: "test_customer" }]];
    },
    async end() { console.log("POOL_CLOSED"); },
  });
`;

async function startAppProcess(t) {
  const child = spawn(process.execPath, [
    "--import=data:text/javascript," + encodeURIComponent(preload),
    "src/app.js",
  ], {
    cwd: backend,
    env: { ...process.env, ...settings, NODE_OPTIONS: "" },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const exit = once(child, "close");
  let output = "";
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding("utf8").on("data", (chunk) => { output += chunk; });
  }
  t.after(async () => {
    if (child.exitCode == null && child.signalCode == null) child.kill("SIGKILL");
    await exit;
  });
  const started = await until(() => {
    assert.equal(child.exitCode, null, output);
    return output.match(/Server running on port (\d+)/);
  });
  return { child, exit, output: () => output, base: "http://127.0.0.1:" + started[1] };
}

const needsPosixSignals = {
  skip: process.platform === "win32" ? "Requires POSIX process signals" : false,
  timeout: 15_000,
};

test("CLI handles SIGINT and closes the pool once", needsPosixSignals, async (t) => {
  const { child, exit, output, base } = await startAppProcess(t);
  assert.equal((await fetch(base + "/api/health")).status, 200);
  assert.equal(child.kill("SIGINT"), true);
  assert.deepEqual(await exit, [0, null]);
  assert.equal(output().match(/POOL_CLOSED/g)?.length, 1);
});

test("SIGTERM drains a database operation after its client disconnects", needsPosixSignals, async (t) => {
  const { child, exit, output, base } = await startAppProcess(t);
  const token = jwt.sign({ userId: 1, userType: "CUSTOMER" }, settings.JWT_SECRET);
  const client = new AbortController();
  const request = fetch(base + "/api/auth/me", {
    headers: { Authorization: "Bearer " + token },
    signal: client.signal,
  });
  const aborted = assert.rejects(request, { name: "AbortError" });
  await until(() => output().includes("REQUEST_STARTED"));
  client.abort();
  await aborted;
  assert.equal(child.kill("SIGTERM"), true);
  // A fresh connection must be refused before we let the outstanding query proceed.
  await until(async () => {
    try {
      await fetch(base + "/api/health", { signal: AbortSignal.timeout(500) });
      return false;
    } catch (error) {
      return error.cause?.code === "ECONNREFUSED";
    }
  });
  assert.doesNotMatch(output(), /POOL_CLOSED/);
  child.stdin.write("finish");
  assert.deepEqual(await exit, [0, null]);
  assert.match(output(), /REQUEST_FINISHED[\s\S]*POOL_CLOSED/);
  assert.equal(output().match(/POOL_CLOSED/g)?.length, 1);
});
