import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "../..");
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8"
};

async function resolveTarget(urlPath) {
  const safePath = decodeURIComponent(urlPath.split("?")[0]);
  const normalized = path.posix.normalize(safePath);

  if (normalized.includes("..")) {
    return { status: 403, filePath: null };
  }

  const relative = normalized === "/" ? "index.html" : normalized.replace(/^\/+/, "");
  const candidates = [relative];
  if (!path.extname(relative)) {
    candidates.push(`${relative}.html`);
  }

  for (const candidate of candidates) {
    const abs = path.resolve(ROOT_DIR, candidate);
    if (!abs.startsWith(ROOT_DIR)) continue;
    try {
      const stat = await fs.stat(abs);
      if (stat.isFile()) {
        return { status: 200, filePath: abs };
      }
    } catch {
      // try next candidate
    }
  }

  return { status: 404, filePath: path.resolve(ROOT_DIR, "404.html") };
}

const server = http.createServer(async (req, res) => {
  try {
    const { status, filePath } = await resolveTarget(req.url || "/");
    if (!filePath) {
      res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Forbidden");
      return;
    }

    const body = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(status, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(body);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Server Error: ${err.message}`);
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Static test server listening at http://127.0.0.1:${PORT}`);
});
