import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './config.mjs';
import { securityHeaders } from './middleware/security.mjs';
import { handleGithubRoute } from './routes/github.mjs';
import { initCache } from './services/github.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8',
};

const distRoot = resolve(fileURLToPath(config.distDir)); // tanpa trailing slash

/** Melayani build produksi (dist/). Mencegah path traversal. */
async function serveStatic(req, res, pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, '');
  let file = join(distRoot, safe);
  if (!file.startsWith(distRoot + sep) && file !== distRoot) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const st = await stat(file);
    if (st.isDirectory()) file = join(file, 'index.html');
  } catch {
    file = join(distRoot, 'index.html'); // SPA fallback
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': MIME[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end(
      'Build belum ada. Jalankan "npm run build" atau gunakan "npm run dev".',
    );
  }
}

export function createApp() {
  return createServer(async (req, res) => {
    securityHeaders(req, res, () => {});
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    try {
      if (url.pathname === '/api/health' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
        return;
      }
      if (url.pathname.startsWith('/api/github/')) {
        const handled = await handleGithubRoute(req, res, url);
        if (handled) return;
        res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Not found' }));
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405).end();
        return;
      }
      await serveStatic(req, res, url.pathname);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' }).end('{"error":"Internal error"}');
    }
  });
}

// Jalankan langsung: node server/index.mjs
if (import.meta.url === `file://${process.argv[1]}`) {
  await initCache();
  createApp().listen(config.port, config.host, () => {
    console.log(`API NEXUS portfolio berjalan di http://${config.host}:${config.port}`);
  });
}
