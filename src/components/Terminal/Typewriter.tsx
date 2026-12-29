import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useMediaQueries';
import { useSound } from '../Sound/SoundContext';
import { rand, sleep } from '../../utils/random';
import { GlitchText } from '../Glitch/GlitchText';
import { TERMINAL_LINES } from '../../utils/terminalLines';

type Phase = 'typing' | 'done';

/** Terminal dengan animasi mengetik. REPLAY memasang ulang komponen (key) agar state awal bersih. */
export function Typewriter() {
  const [run, setRun] = useState(0);
  return <TypewriterRun key={run} onReplay={() => setRun((n) => n + 1)} />;
}

function TypewriterRun({ onReplay }: { onReplay: () => void }) {
  const reduced = useReducedMotion();
  const { play } = useSound();
  const [typedLines, setTypedLines] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [lineIndex, setLineIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const cancelRef = useRef(false);

  useEffect(() => {
    cancelRef.current = false;
    if (reduced) return; // Animasi dikurangi: semua baris ditampilkan langsung saat render.
    (async () => {
      await sleep(400);
      for (let i = 0; i < TERMINAL_LINES.length; i++) {
        if (cancelRef.current) return;
        setLineIndex(i);
        const line = TERMINAL_LINES[i] ?? '';
        let typed = '';
        for (const ch of line) {
          if (cancelRef.current) return;
          typed += ch;
          setCurrent(typed);
          if (ch !== ' ') play('type');
          await sleep(rand(32, 70));
        }
        setTypedLines((d) => [...d, line]);
        setCurrent('');
        await sleep(rand(550, 900));
      }
      if (!cancelRef.current) setFinished(true);
    })();
    return () => {
      cancelRef.current = true;
    };
  }, [reduced, play]);

  const done = reduced ? [...TERMINAL_LINES] : typedLines;
  const phase: Phase = reduced || finished ? 'done' : 'typing';

  return (
    <div className="glass neon-border relative overflow-hidden rounded-lg">
      <div className="flex items-center gap-2 border-b border-neon/15 bg-black/60 px-4 py-2 font-mono text-xs text-ash">
        <span className="h-2.5 w-2.5 rounded-full bg-blood/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-neon/70" />
        <span className="ml-3">januar@darkness:~</span>
      </div>
      <div className="min-h-[300px] space-y-2 p-5 font-mono text-sm leading-relaxed text-neon glow-text md:text-base">
        {done.map((line, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
            <span className="text-electric">$ </span>
            {i === 2 ? <GlitchText text={line} /> : line}
          </motion.div>
        ))}
        {phase === 'typing' && (
          <div>
            <span className="text-electric">$ </span>
            {current}
            <span className="cursor-blink" />
            <span className="sr-only">{TERMINAL_LINES[lineIndex]}</span>
          </div>
        )}
        {phase === 'done' && (
          <div className="pt-4">
            <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs">
              <span className="rounded border border-neon/60 px-2 py-1 text-neon">
                <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-neon" />
                SYSTEM ONLINE
              </span>
              <span className="text-electric">
                status: awake
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onReplay}
                className="rounded border border-electric/60 px-4 py-2 font-mono text-xs tracking-widest text-electric transition hover:bg-electric/10 hover:shadow-[0_0_16px_rgba(0,212,255,0.4)]"
              >
                REPLAY TERMINAL
              </button>
              <span className="cursor-blink" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
