import { Fragment, type ReactNode } from 'react';

const HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

/** Butir bernomor "1. isi" atau "1) isi". Di tengah paragraf hanya angka 1 yang memulai daftar, seperti di GitHub. */
const ORDERED = /^\s*(\d{1,9})[.)]\s+(.*)$/;

/** Tabel = baris berisi "|" yang langsung diikuti baris pemisah seperti |---|---|. */
function isTableStart(lines: string[], i: number): boolean {
  const next = lines[i + 1] ?? '';
  return (lines[i] ?? '').includes('|') && next.includes('|') && TABLE_DIVIDER.test(next);
}

/** Pecah baris tabel menjadi sel; "\|" tetap dianggap teks. */
function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));
}

/** Catatan gaya GitHub: "> [!NOTE]" di baris pertama kutipan. */
const CALLOUT = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i;
const CALLOUT_STYLE: Record<string, { label: string; box: string; title: string }> = {
  NOTE: { label: 'CATATAN', box: 'border-electric bg-electric/5', title: 'text-electric' },
  TIP: { label: 'TIPS', box: 'border-neon bg-neon/5', title: 'text-neon' },
  IMPORTANT: { label: 'PENTING', box: 'border-electric bg-electric/5', title: 'text-electric' },
  WARNING: { label: 'PERINGATAN', box: 'border-blood bg-blood/5', title: 'text-blood' },
  CAUTION: { label: 'AWAS', box: 'border-blood bg-blood/5', title: 'text-blood' },
};

/** Repository asal README, untuk melengkapi path relatif gambar dan tautan. */
export interface MarkdownRepo {
  fullName: string;
  branch: string;
}

/** URL aman, atau null bila skemanya tidak diizinkan atau path relatif tidak punya repository asal. */
function resolveUrl(url: string, kind: 'image' | 'link', repo?: MarkdownRepo): string | null {
  if (/^https?:\/\//i.test(url)) return url;
  if (kind === 'link' && /^mailto:/i.test(url)) return url;
  if (!repo || /^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith('//')) return null;
  if (url.startsWith('#')) return kind === 'link' ? `https://github.com/${repo.fullName}${url}` : null;
  const path = url.replace(/^(\.?\/)+/, '');
  return kind === 'image'
    ? `https://raw.githubusercontent.com/${repo.fullName}/${repo.branch}/${path}`
    : `https://github.com/${repo.fullName}/blob/${repo.branch}/${path}`;
}

/** Renderer markdown minimal dan aman (tanpa HTML mentah): kode, daftar, tabel, kutipan, catatan, gambar, garis, heading, paragraf. */
export function MarkdownLite({ source, repo }: { source: string; repo?: MarkdownRepo }) {
  const blocks: ReactNode[] = [];
  const lines = source.split('\n');
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    if (/^\s*```/.test(line)) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i] ?? '')) {
        code.push(lines[i] ?? '');
        i++;
      }
      i++;
      blocks.push(
        <pre key={key++} tabIndex={0} role="group" aria-label="Blok kode" className="my-2 overflow-x-auto rounded border border-neon/20 bg-black/70 p-3 font-mono text-xs text-neon">
          {code.join('\n')}
        </pre>,
      );
      continue;
    }
    if (HR.test(line)) {
      blocks.push(<hr key={key++} className="my-4 border-neon/20" />);
      i++;
      continue;
    }
    if (isTableStart(lines, i)) {
      const head = tableCells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && (lines[i] ?? '').includes('|')) {
        rows.push(tableCells(lines[i] ?? ''));
        i++;
      }
      blocks.push(
        <div key={key++} tabIndex={0} role="group" aria-label="Tabel" className="my-2 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm text-[#cfe9cf]">
            <thead>
              <tr>
                {head.map((c, n) => (
                  <th key={n} scope="col" className="border border-neon/20 bg-neon/10 px-2 py-1.5 font-mono text-xs text-white">
                    <Inline text={c} repo={repo} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, m) => (
                <tr key={m}>
                  {head.map((_, n) => (
                    <td key={n} className="border border-neon/20 px-2 py-1.5 align-top">
                      <Inline text={r[n] ?? ''} repo={repo} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i] ?? '')) {
        items.push((lines[i] ?? '').replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-2 list-none space-y-1">
          {items.map((it, n) => (
            <li key={n} className="before:mr-2 before:text-neon before:content-['>']">
              <Inline text={it} repo={repo} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }
    const ordered = ORDERED.exec(line);
    if (ordered) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i] ?? '';
        const item = ORDERED.exec(current);
        if (item) items.push(item[2] ?? '');
        // Baris menjorok yang bukan blok baru adalah sambungan butir sebelumnya.
        else if (/^\s{2,}\S/.test(current) && !/^\s*(```|>|[-*]\s)/.test(current)) items[items.length - 1] += ` ${current.trim()}`;
        else break;
        i++;
      }
      blocks.push(
        <ol key={key++} start={Number(ordered[1])} className="my-2 list-decimal space-y-1 pl-6 text-sm leading-relaxed text-[#cfe9cf] marker:text-neon">
          {items.map((it, n) => (
            <li key={n} className="pl-1">
              <Inline text={it} repo={repo} />
            </li>
          ))}
        </ol>,
      );
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i] ?? '')) {
        quote.push((lines[i] ?? '').replace(/^\s*>\s?/, ''));
        i++;
      }
      const type = CALLOUT.exec(quote[0] ?? '')?.[1]?.toUpperCase();
      const callout = type ? CALLOUT_STYLE[type] : undefined;
      if (callout) quote.shift();
      blocks.push(
        <blockquote key={key++} className={`my-2 border-l-2 px-3 py-1 ${callout?.box ?? 'border-blood bg-blood/5'}`}>
          {callout && <p className={`mt-1 font-mono text-xs font-bold tracking-widest ${callout.title}`}>{callout.label}</p>}
          <MarkdownLite source={quote.join('\n')} repo={repo} />
        </blockquote>,
      );
      continue;
    }
    if (/^#{1,6}\s+/.test(line)) {
      blocks.push(
        <p key={key++} className="mt-3 font-display text-xs tracking-widest text-electric">
          <Inline text={line.replace(/^#{1,6}\s+/, '').toUpperCase()} repo={repo} />
        </p>,
      );
      i++;
      continue;
    }
    if (line.trim() === '') {
      i++;
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? '').trim() !== '' &&
      !/^\s*(```|>|[-*]\s+|1[.)]\s+|#{1,6}\s+)/.test(lines[i] ?? '') &&
      !HR.test(lines[i] ?? '') &&
      !isTableStart(lines, i)
    ) {
      para.push(lines[i] ?? '');
      i++;
    }
    blocks.push(
      <p key={key++} className="my-2 text-sm leading-relaxed text-[#cfe9cf]">
        <Inline text={para.join(' ')} repo={repo} />
      </p>,
    );
  }
  return <Fragment>{blocks}</Fragment>;
}

/** Bold, inline code, gambar, dan tautan. Teks selain itu ditampilkan apa adanya (React escape otomatis). */
function Inline({ text, repo }: { text: string; repo?: MarkdownRepo }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|!?\[[^\]]*\]\([^)\s]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (/^`[^`]+`$/.test(p)) return <code key={i} className="rounded bg-neon/10 px-1 font-mono text-xs text-neon">{p.slice(1, -1)}</code>;
        if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="text-white">{p.slice(2, -2)}</strong>;
        const media = /^(!?)\[([^\]]*)\]\(([^)\s]+)\)$/.exec(p);
        if (!media) return <Fragment key={i}>{p}</Fragment>;
        const label = media[2] ?? '';
        const url = resolveUrl(media[3] ?? '', media[1] ? 'image' : 'link', repo);
        if (!url) return <Fragment key={i}>{label}</Fragment>;
        if (media[1]) {
          return <img key={i} src={url} alt={label} loading="lazy" decoding="async" className="my-2 h-auto max-w-full rounded border border-neon/20" />;
        }
        return <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-electric underline">{label}</a>;
      })}
    </>
  );
}
