// Mengambil README asli NEXUS Monitoring Rumah dari repository GitHub saat build.
// Jika gagal, file yang sudah ada tetap dipakai dan build tidak mengganti isinya dengan dokumentasi buatan.
import { writeFile, mkdir, access } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://raw.githubusercontent.com/januarplus62/Nexus-Monitoring-Rumah/main/README.md';
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/content/nexus-monitoring-rumah.md');

try {
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  if (text.trim().length < 1000) throw new Error('isi README terlalu pendek');
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, text, 'utf8');
  console.log(`README NEXUS disalin: ${text.length} karakter`);
} catch (err) {
  try {
    await access(out);
    console.warn(`PERINGATAN: README NEXUS tidak dapat diakses (${err.message}); memakai salinan yang sudah ada.`);
  } catch {
    console.error(`GAGAL: README NEXUS tidak dapat diakses (${err.message}) dan belum ada salinan.`);
    process.exitCode = 1;
  }
}
