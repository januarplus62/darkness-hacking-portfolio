import { Fragment, type ReactNode } from 'react';

/** Renderer markdown minimal dan aman (tanpa HTML mentah): kode, daftar, heading, paragraf. */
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
        <pre key={key++} className="my-2 overflow-x-auto rounded border border-neon/20 bg-black/70 p-3 font-mono text-xs text-neon">
          {code.join('\n')}
        </pre>,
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
    while (i < lines.length && (lines[i] ?? '').trim() !== '' && !/^\s*(```|[-*]\s+|#{1,6}\s+)/.test(lines[i] ?? '')) {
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
