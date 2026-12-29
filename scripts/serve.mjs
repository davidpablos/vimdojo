import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';

const SECURITY_HEADERS = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cache-Control': 'no-store',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
};

function sendError(res, status, message) {
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    'Content-Type': 'text/plain; charset=utf-8',
  });
  res.end(message);
}

function hasHiddenSegment(relPath) {
  return relPath.split(/[\\/]+/).some((seg) => seg.startsWith('.') && seg.length > 0);
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendError(res, 405, 'Method Not Allowed');
    return;
  }

  let reqPath;
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    reqPath = decodeURIComponent(url.pathname);
  } catch {
    sendError(res, 400, 'Bad Request');
    return;
  }

  if (reqPath.includes('\0')) {
    sendError(res, 400, 'Bad Request');
    return;
  }

  if (reqPath === '/') {
    reqPath = '/index.html';
  }

  const normalized = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const relativeClean = normalized.replace(/^[/\\]+/, '');

  if (hasHiddenSegment(relativeClean)) {
    sendError(res, 403, 'Forbidden');
    return;
  }

  const fullPath = path.resolve(ROOT, relativeClean);
  if (!fullPath.startsWith(ROOT + path.sep) && fullPath !== ROOT) {
    sendError(res, 403, 'Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err) {
      sendError(res, 404, 'Not Found');
      return;
    }

    const filePath = stats.isDirectory() ? path.join(fullPath, 'index.html') : fullPath;
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        sendError(res, 404, 'Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        'Content-Type': contentType,
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(data);
      }
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`VimDojo activo en http://${HOST}:${PORT}`);
});
