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
});
