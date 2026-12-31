import { marked } from 'marked';
import { maskSensitive } from './mask';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import python from 'highlight.js/lib/languages/python';
import json from 'highlight.js/lib/languages/json';
import yaml from 'highlight.js/lib/languages/yaml';
import ini from 'highlight.js/lib/languages/ini';
import sql from 'highlight.js/lib/languages/sql';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('python', python);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yaml);
hljs.registerLanguage('ini', ini);
hljs.registerLanguage('sql', sql);

const RAW_BASE = 'https://raw.githubusercontent.com/januarplus62/Nexus-Monitoring-Rumah/main/';
const BLOB_BASE = 'https://github.com/januarplus62/Nexus-Monitoring-Rumah/blob/main/';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface RenderedDoc {
  html: string;
  toc: TocItem[];
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Slug seperti GitHub: huruf kecil, tanpa tanda baca, spasi menjadi tanda hubung. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
}

/** Tujuan tautan README: jangkar ke id dokumen, email/telepon apa adanya, path relatif ke repository asli. */
export function resolveHref(href: string): { href: string; newTab: boolean } {
  if (href.startsWith('#')) return { href: `#doc-${href.slice(1)}`, newTab: false };
  if (/^(mailto|tel):/i.test(href)) return { href, newTab: false };
  if (/^https?:\/\//.test(href)) return { href, newTab: true };
  return { href: BLOB_BASE + href.replace(/^\.\//, ''), newTab: true };
}

/**
 * Mengubah README asli menjadi HTML aman: heading diberi id dan daftar isi,
 * gambar dan tautan relatif diarahkan ke repository asli, serta kode diberi highlight dan tombol salin.
 * Isi README tidak diubah maknanya.
 */
export function renderDoc(markdown: string): RenderedDoc {
  const raw = marked.parse(maskSensitive(markdown), { async: false }) as string;
  const clean = DOMPurify.sanitize(raw);
  const doc = new DOMParser().parseFromString(`<div id="doc-root">${clean}</div>`, 'text/html');
  const root = doc.getElementById('doc-root');
  if (!root) throw new Error('gagal membaca README');

  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  root.querySelectorAll('h1, h2, h3, h4').forEach((h) => {
    const text = (h.textContent ?? '').trim();
    const base = slugify(text) || 'bagian';
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = `doc-${n ? `${base}-${n}` : base}`;
    h.id = id;
    if (h.tagName !== 'H1') toc.push({ id, text, level: Number(h.tagName[1]) });
  });

  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    if (!href) return;
    const link = resolveHref(href);
    a.setAttribute('href', link.href);
    if (link.newTab) {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    }
  });

  root.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') ?? '';
    if (src && !/^https?:\/\//.test(src)) img.setAttribute('src', RAW_BASE + src.replace(/^\.\//, ''));
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
  });

  root.querySelectorAll('pre').forEach((pre) => {
    const code = pre.querySelector('code');
    const text = code?.textContent ?? pre.textContent ?? '';
    const langClass = Array.from(code?.classList ?? []).find((c) => c.startsWith('language-'));
    const lang = langClass?.replace('language-', '') ?? '';
    const escaped = escapeHtml(text);
    let highlighted = escaped;
    if (lang && hljs.getLanguage(lang)) {
      try {
        highlighted = hljs.highlight(text, { language: lang, ignoreIllegals: true }).value;
      } catch {
        highlighted = escaped;
      }
    }
    const wrap = doc.createElement('div');
    wrap.className = 'code-block';
    const label = (lang || 'text').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    wrap.innerHTML = `<div class="code-head"><span>${label}</span><button type="button" data-copy class="copy-btn">SALIN</button></div><pre tabindex="0" role="group" aria-label="Blok kode ${label}"><code class="hljs">${highlighted}</code></pre>`;
    pre.replaceWith(wrap);
  });

  return { html: root.innerHTML, toc };
}
