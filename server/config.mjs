// Konfigurasi backend. Semua nilai rahasia dibaca dari environment variable, tidak pernah ditulis di kode.
export const config = {
  port: Number(process.env.PORT ?? 8787),
  host: process.env.HOST ?? '127.0.0.1',
  githubUser: process.env.GITHUB_USERNAME ?? 'januarplus62',
  // Token opsional. Jika ada, kalender kontribusi diambil via GitHub GraphQL API.
  githubToken: process.env.GITHUB_TOKEN ?? '',
  repos: ['Nexus-Monitoring-Rumah', 'nexus-security'],
  cacheTtlMs: Number(process.env.GITHUB_CACHE_TTL_MS ?? 15 * 60 * 1000),
  refreshCooldownMs: Number(process.env.GITHUB_REFRESH_COOLDOWN_MS ?? 60 * 1000),
  cacheFile: new URL('./data/snapshot.json', import.meta.url),
  distDir: new URL('../dist/', import.meta.url),
};
