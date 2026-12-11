// 정적 노트 서버: dist 전체를 시작할 때 메모리에 올리고, gzip·brotli 압축본과 ETag를 미리 만들어 둡니다.
// 요청마다 디스크를 읽지 않고, 목록에 있는 경로만 응답하므로 경로 조작(../ 등)이 들어올 틈이 없습니다.
//
// 캐시 전략(정보성 페이지라 최대한 많이 캐시):
//   /assets/*  해시 파일명 → 브라우저·CDN 1년 immutable
//   HTML·sitemap  브라우저 1분, Cloudflare 엣지 10분(s-maxage), 이후 하루 동안은 낡은 사본을 바로 주고 뒤에서 갱신(stale-while-revalidate)
//   그 밖의 파일  브라우저 1시간, 엣지 1일
// Cloudflare는 HTML을 기본으로 캐시하지 않으므로 대시보드 Cache Rule(README 참고)을 함께 켜야 엣지 캐시가 동작합니다.
import http from "node:http";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { brotliCompressSync, constants as z, gzipSync } from "node:zlib";

const types = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};
const compressible = /^(text\/|application\/(json|xml)|image\/svg)/;

function cacheControl(path, type) {
  if (path.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (type.startsWith("text/html") || path === "/sitemap.xml")
    return "public, max-age=60, s-maxage=600, stale-while-revalidate=86400, stale-if-error=86400";
  return "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400";
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (d.name.startsWith(".")) return [];
    const p = join(dir, d.name);
    return d.isDirectory() ? walk(p) : d.isFile() ? [p] : [];
  });
}

export function loadSite(distDir) {
  const files = new Map();
  for (const file of walk(distDir)) {
    const path = "/" + relative(distDir, file).split(sep).join("/");
    const type = types[extname(file).toLowerCase()] ?? "application/octet-stream";
    const raw = readFileSync(file);
    const entry = {
      type,
      raw,
      etag: `"${createHash("sha1").update(raw).digest("base64url").slice(0, 22)}"`,
      cache: cacheControl(path, type),
    };
    if (compressible.test(type) && raw.length > 512) {
      entry.br = brotliCompressSync(raw, { params: { [z.BROTLI_PARAM_QUALITY]: 11 } });
      entry.gzip = gzipSync(raw, { level: 9 });
    }
    files.set(path, entry);
    // /muse/index.html 은 /muse/ 로도 응답
    if (path.endsWith("/index.html")) files.set(path.slice(0, -"index.html".length), entry);
  }
  return files;
}

export function createAppHandler({ distDir, gitSha = "" }) {
  const files = loadSite(distDir);
  const health = Buffer.from(JSON.stringify({ ok: true, service: "note", version: gitSha, files: files.size }));
  return function handle(req, res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" });
      return res.end();
    }
    const q = req.url.indexOf("?");
    const path = q === -1 ? req.url : req.url.slice(0, q);
    if (path === "/api/health") {
      res.writeHead(200, { "Content-Type": types[".json"], "Cache-Control": "no-store", "Content-Length": health.length });
      return res.end(req.method === "HEAD" ? undefined : health);
    }
    let entry = files.get(path);
    if (!entry && files.has(path + "/")) {
      res.writeHead(308, { Location: path + "/" + (q === -1 ? "" : req.url.slice(q)), "Cache-Control": "public, max-age=3600" });
      return res.end();
    }
    if (!entry) {
      // 404 페이지 대신 목록으로 안내(짧게 캐시)
      const body = Buffer.from('<!doctype html><meta charset="utf-8"><title>없는 노트</title><p>없는 노트예요. <a href="/">노트 목록으로</a></p>');
      res.writeHead(404, { "Content-Type": types[".html"], "Cache-Control": "public, max-age=60", "Content-Length": body.length });
      return res.end(req.method === "HEAD" ? undefined : body);
    }
    const headers = { "Content-Type": entry.type, "Cache-Control": entry.cache, ETag: entry.etag, Vary: "Accept-Encoding" };
    if (req.headers["if-none-match"] === entry.etag) {
      res.writeHead(304, headers);
      return res.end();
    }
    const accept = String(req.headers["accept-encoding"] || "");
    let body = entry.raw;
    if (entry.br && /\bbr\b/.test(accept)) {
      body = entry.br;
      headers["Content-Encoding"] = "br";
    } else if (entry.gzip && /\bgzip\b/.test(accept)) {
      body = entry.gzip;
      headers["Content-Encoding"] = "gzip";
    }
    headers["Content-Length"] = body.length;
    res.writeHead(200, headers);
    res.end(req.method === "HEAD" ? undefined : body);
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const handler = createAppHandler({
    distDir: fileURLToPath(new URL("../dist", import.meta.url)),
    gitSha: process.env.NOTE_GIT_SHA || "",
  });
  const server = http.createServer({ maxHeaderSize: 8192, headersTimeout: 10000, requestTimeout: 15000, keepAliveTimeout: 65000 }, handler);
  server.listen(Number(process.env.APP_PORT) || 8000, "0.0.0.0");
  const stop = () => {
    server.close();
    setTimeout(() => server.closeAllConnections(), 6000).unref();
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
}
