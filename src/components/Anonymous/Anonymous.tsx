import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion, usePerformanceTier } from '../../hooks/useMediaQueries';
import { rand, sleep } from '../../utils/random';

const LOCAL_IMAGE = '/images/anonymous.jpg';

/** Gambar hooded anonymous. Jika public/images/anonymous.jpg tersedia, itu yang dipakai; jika tidak, ilustrasi SVG. */
function HoodedFigure({ onMissing }: { onMissing: () => void }) {
  return (
    <img
      src={LOCAL_IMAGE}
      alt=""
      onError={onMissing}
      className="h-full w-full object-cover opacity-80 mix-blend-screen"
    />
  );
}

function SvgHooded() {
  return (
    <svg viewBox="0 0 200 260" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="hood-glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hood-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a1a1a" />
          <stop offset="100%" stopColor="#000" />
        </linearGradient>
      </defs>
      <rect width="200" height="260" fill="url(#hood-glow)" />
      <path d="M30 260 C30 190 55 150 100 140 C145 150 170 190 170 260 Z" fill="url(#hood-body)" stroke="#39ff14" strokeOpacity="0.35" />
      <path d="M100 18 C56 18 40 60 40 105 C40 128 52 140 100 146 C148 140 160 128 160 105 C160 60 144 18 100 18 Z" fill="#050505" stroke="#39ff14" strokeOpacity="0.5" />
      <path d="M68 86 C68 74 76 70 86 70 L114 70 C124 70 132 74 132 86 L130 124 C130 136 120 140 100 140 C80 140 70 136 70 124 Z" fill="#e8e8e8" opacity="0.92" />
      <path d="M76 96 L94 98 L94 104 L80 104 Z M124 96 L106 98 L106 104 L120 104 Z" fill="#000" />
      <path d="M86 118 Q100 124 114 118" fill="none" stroke="#000" strokeWidth="2" />
      <path d="M100 150 L100 240" stroke="#00d4ff" strokeOpacity="0.25" strokeDasharray="4 6" />
    </svg>
  );
}

/** Karakter berkerudung yang muncul sesekali dengan fade-in/out, glitch, dan parallax halus. */
export function Anonymous() {
  const reduced = useReducedMotion();
  const tier = usePerformanceTier();
  const [visible, setVisible] = useState(false);
  const [useSvg, setUseSvg] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const tx = useTransform(sx, (v) => v * -24);
  const ty = useTransform(sy, (v) => v * -16);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced, mx, my]);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    const loop = async () => {
      await sleep(4000);
      while (!cancelled) {
        setVisible(true);
        await sleep(rand(4000, 7000));
        if (cancelled) break;
        setVisible(false);
        await sleep(tier === 'reduced' ? rand(30000, 50000) : rand(18000, 32000));
      }
    };
    void loop();
    return () => {
      cancelled = true;
    };
  }, [reduced, tier]);

  if (reduced) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="anon"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-[4%] z-[1] h-[min(70vh,560px)] w-[min(40vw,360px)] md:right-[8%]"
          style={{ x: tx, y: ty }}
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(8px)', transition: { duration: 1.2 } }}
          transition={{ duration: 1.4 }}
        >
          <motion.div
            animate={{ x: [0, -3, 4, 0], skewX: [0, 2, -2, 0] }}
            transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 1.6 }}
            className="h-full w-full"
          >
            {useSvg ? <SvgHooded /> : <HoodedFigure onMissing={() => setUseSvg(true)} />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
