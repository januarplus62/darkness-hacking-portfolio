import { Fragment, type ReactNode } from 'react';

const HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;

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

/** Renderer markdown minimal dan aman (tanpa HTML mentah): kode, daftar, tabel, kutipan, garis, heading, paragraf. */
export function MarkdownLite({ source }: { source: string }) {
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
                    <Inline text={c} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, m) => (
                <tr key={m}>
                  {head.map((_, n) => (
                    <td key={n} className="border border-neon/20 px-2 py-1.5 align-top">
                      <Inline text={r[n] ?? ''} />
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
              <Inline text={it} />
            </li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i] ?? '')) {
        quote.push((lines[i] ?? '').replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote key={key++} className="my-2 border-l-2 border-blood bg-blood/5 px-3 py-1">
          <MarkdownLite source={quote.join('\n')} />
        </blockquote>,
      );
      continue;
    }
    if (/^#{1,6}\s+/.test(line)) {
      blocks.push(
        <p key={key++} className="mt-3 font-display text-xs tracking-widest text-electric">
          <Inline text={line.replace(/^#{1,6}\s+/, '').toUpperCase()} />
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
      !/^\s*(```|>|[-*]\s+|#{1,6}\s+)/.test(lines[i] ?? '') &&
      !HR.test(lines[i] ?? '') &&
      !isTableStart(lines, i)
    ) {
      para.push(lines[i] ?? '');
      i++;
    }
    blocks.push(
      <p key={key++} className="my-2 text-sm leading-relaxed text-[#cfe9cf]">
        <Inline text={para.join(' ')} />
      </p>,
    );
  }
  return <Fragment>{blocks}</Fragment>;
}

/** Bold, inline code, dan tautan http(s). Teks selain itu ditampilkan apa adanya (React escape otomatis). */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (/^`[^`]+`$/.test(p)) return <code key={i} className="rounded bg-neon/10 px-1 font-mono text-xs text-neon">{p.slice(1, -1)}</code>;
        if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="text-white">{p.slice(2, -2)}</strong>;
        const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(p);
        if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-electric underline">{link[1]}</a>;
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}
