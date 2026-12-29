import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePerformanceTier, useReducedMotion } from '../../hooks/useMediaQueries';
import { useSound } from '../Sound/SoundContext';
import { rand, sleep } from '../../utils/random';

/** Membuat jalur petir zig-zag acak di viewport 1000x1000. */
export function boltPath(): string {
  const pts: string[] = [];
  let x = rand(300, 700);
  let y = 0;
  pts.push(`M ${x.toFixed(1)} ${y}`);
  while (y < 1000) {
    y += rand(40, 90);
    x += rand(-70, 70);
    pts.push(`L ${x.toFixed(1)} ${Math.min(y, 1000).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Kilatan putih dan biru yang muncul acak dan jarang; memudar halus. */
export function Lightning() {
  const reduced = useReducedMotion();
  const tier = usePerformanceTier();
  const { play } = useSound();
  const [flash, setFlash] = useState<{ id: number; d: string; side: number } | null>(null);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let id = 0;
    const loop = async () => {
      while (!cancelled) {
        await sleep(tier === 'reduced' ? rand(14000, 26000) : rand(7000, 16000));
        if (cancelled) break;
        id += 1;
        setFlash({ id, d: boltPath(), side: rand(0, 1) });
        play('lightning');
        await sleep(900);
        if (cancelled) break;
        setFlash(null);
      }
    };
    void loop();
    return () => {
      cancelled = true;
    };
  }, [reduced, tier, play]);

  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={flash.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0.2, 0.7, 0] }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{
            background: `radial-gradient(ellipse at ${flash.side > 0.5 ? '70%' : '30%'} 10%, rgba(0,212,255,0.25), rgba(255,255,255,0.08) 45%, transparent 70%)`,
          }}
        >
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <filter id="bolt-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path d={flash.d} fill="none" stroke="#00d4ff" strokeWidth="5" filter="url(#bolt-glow)" opacity="0.9" />
            <path d={flash.d} fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.95" />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
