// Penyamaran detail instalasi pada halaman NEXUS. Hanya diterapkan saat render; README asli di repository tidak diubah.
export const MASKED_PORT = '[PORT]';
export const MASKED_FOLDER = '[FOLDER-NEXUS]';

/** Mengganti port layanan dan path instalasi dengan placeholder. */
export function maskSensitive(markdown: string): string {
  return markdown
    .replace(/\/opt\/nexus-network\/nexus/g, MASKED_FOLDER)
    .replace(/\b8000\b/g, MASKED_PORT);
}
