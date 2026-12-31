import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useReducedMotion, usePerformanceTier } from '../../hooks/useMediaQueries';
import { rand, sleep } from '../../utils/random';

// Gambar anonymous: public/images/anonymous.svg (ilustrasi). Ganti file dengan nama yang sama untuk memakai foto.
const FIGURE_IMAGE = '/images/anonymous.svg';

/** Karakter berkerudung yang muncul sesekali dengan fade-in/out, glitch, dan parallax halus. */
export function Anonymous() {
  const reduced = useReducedMotion();
  const tier = usePerformanceTier();
  const [visible, setVisible] = useState(false);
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
            {/* Di HP gambar berada tepat di belakang teks terminal, jadi diredupkan. */}
            <img src={FIGURE_IMAGE} alt="" width={200} height={260} className="h-full w-full object-contain opacity-20 md:opacity-80" />

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
