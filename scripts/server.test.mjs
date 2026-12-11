import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createAppHandler } from "../server/app.mjs";

const dir = mkdtempSync(join(tmpdir(), "note-dist-"));
mkdirSync(join(dir, "muse"));
mkdirSync(join(dir, "assets"));
writeFileSync(join(dir, "index.html"), "<p>home</p>");
writeFileSync(join(dir, "muse", "index.html"), "<p>" + "muse ".repeat(400) + "</p>");
writeFileSync(join(dir, "assets", "a-123.js"), "x");
writeFileSync(join(dir, ".secret"), "nope");

const server = http.createServer(createAppHandler({ distDir: dir, gitSha: "abc" }));
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
test.after(() => server.close());
const get = (p, headers = {}) => fetch(base + p, { headers, redirect: "manual" });

test("health", async () => {
  const r = await get("/api/health");
  assert.equal(r.status, 200);
  assert.equal((await r.json()).version, "abc");
});

test("html is edge-cacheable and compressed", async () => {
  const r = await get("/muse/", { "accept-encoding": "br, gzip" });
  assert.equal(r.status, 200);
  assert.match(r.headers.get("cache-control"), /s-maxage=600/);
  assert.match(r.headers.get("cache-control"), /stale-while-revalidate/);
  assert.match(await r.text(), /muse/);
  const etag = r.headers.get("etag");
  assert.equal((await get("/muse/", { "if-none-match": etag })).status, 304);
});

test("hashed assets are immutable", async () => {
  assert.match((await get("/assets/a-123.js")).headers.get("cache-control"), /immutable/);
});

test("redirects, 404s, hidden files and traversal", async () => {
  const r = await get("/muse");
  assert.equal(r.status, 308);
  assert.equal(r.headers.get("location"), "/muse/");
  assert.equal((await get("/nope/")).status, 404);
  assert.equal((await get("/.secret")).status, 404);
  assert.equal((await get("/muse/../.secret")).status, 404);
  assert.equal((await fetch(base + "/", { method: "POST" })).status, 405);
});
