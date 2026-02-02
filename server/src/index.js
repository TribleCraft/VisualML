const http = require("http");
const fs = require("fs");
const path = require("path");
const url = require("url");

const ROOT = path.resolve(__dirname, "../..");
const WEB_ROOT = path.join(ROOT, "web");
const DATA_PATH = path.join(ROOT, "data", "algorithms.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function send(res, status, body, contentType) {
  res.writeHead(status, { "Content-Type": contentType || "text/plain; charset=utf-8" });
  res.end(body);
}

function sendJson(res, status, payload) {
  send(res, status, JSON.stringify(payload), "application/json; charset=utf-8");
}

function serveAlgorithms(res) {
  fs.readFile(DATA_PATH, "utf8", (err, data) => {
    if (err) {
      sendJson(res, 500, { error: "Could not read algorithms.json" });
      return;
    }
    send(res, 200, data, "application/json; charset=utf-8");
  });
}

function safePath(baseDir, requestPath) {
  const normalized = path.normalize(requestPath).replace(/^([\\/])+/g, "");
  const base = path.resolve(baseDir);
  const resolved = path.resolve(baseDir, normalized);
  const baseWithSep = base.endsWith(path.sep) ? base : base + path.sep;
  if (!resolved.toLowerCase().startsWith(baseWithSep.toLowerCase())) {
    return null;
  }
  return resolved;
}

function serveStatic(req, res) {
  const parsedUrl = url.parse(req.url);
  const pathname = parsedUrl.pathname || "/";
  const targetPath = pathname === "/" ? "index.html" : pathname;
  const filePath = safePath(WEB_ROOT, targetPath);

  if (!filePath) {
    send(res, 403, "Forbidden");
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      const indexPath = path.join(WEB_ROOT, "index.html");
      fs.readFile(indexPath, (indexErr, indexData) => {
        if (indexErr) {
          send(res, 404, "Not Found");
          return;
        }
        send(res, 200, indexData, MIME[".html"]);
      });
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME[ext] || "application/octet-stream";
    fs.readFile(filePath, (readErr, buffer) => {
      if (readErr) {
        send(res, 500, "Server Error");
        return;
      }
      send(res, 200, buffer, mimeType);
    });
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url);
  const pathname = parsedUrl.pathname || "/";

  if (req.method !== "GET") {
    send(res, 405, "Method Not Allowed");
    return;
  }

  if (pathname === "/api/algorithms") {
    serveAlgorithms(res);
    return;
  }

  if (pathname === "/api/health") {
    sendJson(res, 200, { status: "ok" });
    return;
  }

  serveStatic(req, res);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
