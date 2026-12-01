// serve.ts — server statis pengembangan untuk Teras Surya (port 8080).
// Hanya melayani file di dalam game/; tidak membuka browser otomatis.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GAME_DIR = path.resolve(HERE, "game");
const PORT = Number(process.env.PORT) || 8080;

const MIME: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function contentTypeFor(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return MIME[ext] ?? "application/octet-stream";
}

function log(method: string, url: string, status: number): void {
  console.log(`${method} ${url} -> ${status}`);
}

function sendText(res: ServerResponse, status: number, body: string): void {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

/** Translate the request pathname into an absolute file path inside GAME_DIR.
 *  Returns null when the path attempts to escape the game folder. */
function resolveTarget(rawPathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPathname);
  } catch {
    return null;
  }
  if (decoded.includes("\0")) return null;

  if (decoded === "/" || decoded === "") {
    decoded = "/index.html";
  }

  // Strip a leading slash so path.resolve treats it as relative to GAME_DIR.
  const relative = decoded.replace(/^\/+/, "");
  const absolute = path.resolve(GAME_DIR, relative);

  // Must be strictly inside GAME_DIR (or exactly the folder itself).
  const inside =
    absolute === GAME_DIR ||
    absolute.startsWith(GAME_DIR + path.sep);
  if (!inside) return null;

  return absolute;
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const method = req.method ?? "GET";
  const rawUrl = req.url ?? "/";
  const pathname = rawUrl.split("?")[0] ?? "/";

  if (method !== "GET" && method !== "HEAD") {
    sendText(res, 405, "Method not allowed");
    log(method, rawUrl, 405);
    return;
  }

  const target = resolveTarget(pathname);
  if (target === null) {
    sendText(res, 403, "Forbidden");
    log(method, rawUrl, 403);
    return;
  }

  try {
    const info = await stat(target);
    if (!info.isFile()) {
      sendText(res, 404, "Not found");
      log(method, rawUrl, 404);
      return;
    }

    const data = await readFile(target);
    res.writeHead(200, {
      "Content-Type": contentTypeFor(target),
      "Content-Length": data.byteLength,
      "Cache-Control": "no-store",
    });
    if (method === "HEAD") {
      res.end();
    } else {
      res.end(data);
    }
    log(method, rawUrl, 200);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") {
      sendText(res, 404, "Not found");
      log(method, rawUrl, 404);
    } else if (code === "EACCES" || code === "EPERM") {
      sendText(res, 403, "Forbidden");
      log(method, rawUrl, 403);
    } else {
      sendText(res, 500, "Internal server error");
      log(method, rawUrl, 500);
    }
  }
}

const server = createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error("Unhandled error:", err);
    if (!res.headersSent) {
      sendText(res, 500, "Internal server error");
    } else {
      res.end();
    }
  });
});

server.listen(PORT, () => {
  console.log(`Teras Surya di http://localhost:${PORT}`);
  console.log(
    "Buka ?shot=start, ?shot=play, atau ?shot=end untuk adegan screenshot"
  );
});
