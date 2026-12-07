import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readIdeas, buildIndex } from "./scripts/lib.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  try {
    const requestUrl = new URL(req.url || "/", "http://" + HOST);
    let pathname = decodeURIComponent(requestUrl.pathname);
    if (pathname === "/") pathname = "/index.html";

    // The index is a generated view of ideas/*.md, not a database.
    // Rebuild it on every request so local edits show up immediately.
    if (pathname === "/data/ideas.json") {
      const { ideas, errors } = readIdeas();
      if (errors.length) {
        send(res, 500, JSON.stringify({ error: errors }, null, 2), "application/json; charset=utf-8");
        return;
      }
      send(res, 200, JSON.stringify(buildIndex(ideas), null, 2), "application/json; charset=utf-8");
      return;
    }

    const resolved = path.resolve(ROOT, "." + pathname);
    if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
      send(res, 403, "403");
      return;
    }

    let target = resolved;
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, "index.html");
    }

    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      send(res, 404, "<!doctype html><meta charset=utf-8><title>404</title><p style=\"font-family:serif;padding:40px\">404 · <a href=\"/\">回到未济</a></p>", "text/html; charset=utf-8");
      return;
    }

    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    fs.createReadStream(target).pipe(res);
  } catch (error) {
    send(res, 500, "500 " + error.message);
  }
});

server.listen(PORT, HOST, () => {
  console.log("未济 · local preview");
  console.log("  http://" + HOST + ":" + PORT + "/");
  console.log("  Ctrl+C 停止");
});
