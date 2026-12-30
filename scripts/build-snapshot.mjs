// Mengambil data GitHub saat build dan menyimpannya sebagai public/data/snapshot.json.
// Dipakai untuk hosting statis (GitHub Pages): tidak ada backend, jadi data dibekukan saat build.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { syncSnapshot, describeSnapshot, initCache } from '../server/services/github.mjs';
import { config } from '../server/config.mjs';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/data/snapshot.json');
// Data terakhir yang sudah di-deploy dipakai sebagai cadangan jika sebuah sumber gagal.
try {
  await writeFile(config.cacheFile, await readFile(out, 'utf8'), 'utf8');
} catch {
  // belum ada snapshot sebelumnya
}
await initCache();
const snapshot = await syncSnapshot();
// Di mode statis, status "cached" berarti data tersimpan saat build, bukan streaming real-time.
const meta = { ...describeSnapshot(snapshot), status: 'cached', stale: false, authenticated: false };
await mkdir(dirname(out), { recursive: true });
// Penyamaran port dan path instalasi NEXUS (sama dengan src/nexus/mask.ts). Snapshot publik tidak boleh memuatnya.
const publicJson = JSON.stringify({ ...snapshot, meta }, null, 2)
  .replace(/\/opt\/nexus-network\/nexus/g, '[FOLDER-NEXUS]')
  .replace(/\b8000\b/g, '[PORT]');
await writeFile(out, publicJson, 'utf8');
console.log(`snapshot ditulis: ${out} (sumber kontribusi: ${snapshot.contributions?.source ?? 'tidak ada'}, error: ${snapshot.errors.length})`);
