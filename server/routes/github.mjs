import { getSnapshot, describeSnapshot } from '../services/github.mjs';
import { createRefreshLimiter } from '../middleware/rateLimit.mjs';
import { config } from '../config.mjs';

const refreshLimiter = createRefreshLimiter(config.refreshCooldownMs);

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

/** Memetakan rute /api/github/* ke handler. Mengembalikan false jika rute tidak cocok. */
export async function handleGithubRoute(req, res, url) {
  if (url.pathname === '/api/github/snapshot' && req.method === 'GET') {
    try {
      const snapshot = await getSnapshot();
      sendJson(res, 200, { ...snapshot, meta: describeSnapshot(snapshot) });
    } catch (err) {
      sendJson(res, 500, { error: 'Gagal memuat data GitHub', detail: err.message });
    }
    return true;
  }

  if (url.pathname === '/api/github/refresh' && req.method === 'POST') {
    const gate = refreshLimiter.check();
    if (!gate.allowed) {
      res.setHeader('Retry-After', String(gate.retryAfterSeconds));
      sendJson(res, 429, {
        error: 'Terlalu sering. Tunggu sebentar sebelum sinkronisasi ulang.',
        retryAfterSeconds: gate.retryAfterSeconds,
      });
      return true;
    }
    try {
      const snapshot = await getSnapshot({ force: true });
      sendJson(res, 200, { ...snapshot, meta: describeSnapshot(snapshot) });
    } catch (err) {
      sendJson(res, 500, { error: 'Sinkronisasi gagal', detail: err.message });
    }
    return true;
  }
  return false;
}
