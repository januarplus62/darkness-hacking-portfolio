import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownLite } from '../src/components/RepositoryCard/MarkdownLite';

const html = (source: string) => renderToStaticMarkup(createElement(MarkdownLite, { source }));

describe('MarkdownLite', () => {
  it('mengubah tabel, termasuk "|" yang di-escape dan sel yang kurang', () => {
    const out = html('Pembuka\n| Area | Isi |\n|---|:--|\n| **CCTV** | a \\| b |\n| Wi-Fi |\n\nPenutup');
    expect(out.match(/<th /g)).toHaveLength(2);
    expect(out.match(/<td /g)).toHaveLength(4);
    expect(out).toContain('a | b');
    expect(out).toContain('CCTV</strong>');
    expect(out).not.toContain('---');
    expect(out).toContain('Penutup</p>');
  });
  it('mengubah garis pemisah dan kutipan', () => {
    const out = html('Teks\n---\n> baris satu\n> baris dua');
    expect(out).toContain('<hr');
    expect(out).toContain('<blockquote');
    expect(out).toContain('baris satu baris dua');
    expect(out).not.toContain('&gt;');
  });
  it('membiarkan "|" biasa sebagai teks dan tetap meng-escape HTML', () => {
    const out = html('a | b\n<script>x</script>');
    expect(out).not.toContain('<table');
    expect(out).toContain('a | b &lt;script&gt;');
  });
  it('mengubah catatan GitHub, gambar, dan tautan relatif', () => {
    const repo = { fullName: 'a/b', branch: 'main' };
    const out = renderToStaticMarkup(
      createElement(MarkdownLite, { source: '> [!NOTE]\n> Isi\n\n![Alur](docs/x.svg)\n\n[Panduan](./docs/A.md)', repo }),
    );
    expect(out).toContain('CATATAN');
    expect(out).not.toContain('[!NOTE]');
    expect(out).toContain('src="https://raw.githubusercontent.com/a/b/main/docs/x.svg"');
    expect(out).toContain('alt="Alur"');
    expect(out).toContain('href="https://github.com/a/b/blob/main/docs/A.md"');
  });
  it('tidak membuat tautan atau gambar dari skema berbahaya', () => {
    const out = html('[klik](javascript:alert) ![g](data:text/html,x)');
    expect(out).not.toMatch(/href|src|javascript:|data:/);
    expect(out).toContain('klik');
  });
  it('mengubah daftar bernomor, termasuk sambungan baris dan nomor awal', () => {
    const out = html('Langkah:\n1. Satu\n   lanjutan\n2. **Dua**\n\nJeda\n\n3. Tiga');
    expect(out.match(/<ol /g)).toHaveLength(2);
    expect(out.match(/<li /g)).toHaveLength(3);
    expect(out).toContain('Satu lanjutan</li>');
    expect(out).toContain('start="3"');
    expect(html('Dirilis tahun\n2026. Selesai')).not.toContain('<ol');
  });
});
