// serve.ts — server statis dev untuk memainkan Teras Surya di desktop.
// Melayani folder game/ di port 8080. Node 22, stdlib saja, tanpa dependensi.

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 8080;
const here = dirname(fileURLToPath(import.meta.url));
const GAME_DIR = resolve(here, "game");

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer((req, res) => {
  const rawPath = decodeURIComponent(req.url?.split("?")[0] || "/");
  const rel = rawPath === "/" ? "index.html" : rawPath.replace(/^\/+/, "");
  const file = resolve(join(GAME_DIR, rel));
  if (!file.startsWith(GAME_DIR) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found: " + rel);
    return;
  }
  try {
    const body = readFileSync(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("read error");
  }
});

server.on("error", (err) => {
  console.error("server error:", err.message);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Teras Surya di http://localhost:${PORT}/`);
  console.log(`Melayani folder: ${GAME_DIR}`);
});
