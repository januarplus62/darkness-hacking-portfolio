import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, GitBranch } from 'lucide-react';
import { MatrixRain } from '../MatrixRain/MatrixRain';
import { Lightning } from '../Lightning/Lightning';
import { Anonymous } from '../Anonymous/Anonymous';
import { MechanicalKeyboard } from '../Keyboard/MechanicalKeyboard';
import { GlitchText } from '../Glitch/GlitchText';
import { Typewriter } from '../Terminal/Typewriter';
import { useReducedMotion } from '../../hooks/useMediaQueries';

/** Hero cinematic: matrix rain, petir, kabut, keyboard RGB, karakter anonim, dan parallax mouse. */
export function Hero() {
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  const fogX = useTransform(sx, (v) => v * 30);
  const kbY = useTransform(sy, (v) => v * 14);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: MouseEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduced, mx, my]);

  return (
    <section id="home" ref={ref} className="relative min-h-screen overflow-hidden bg-black">
      <MatrixRain density={0.5} resolution={0.75} />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-10 opacity-40"
        style={{
          x: reduced ? 0 : fogX,
          background:
            'radial-gradient(60% 40% at 20% 30%, rgba(0,212,255,0.12), transparent 70%), radial-gradient(50% 40% at 80% 70%, rgba(57,255,20,0.10), transparent 70%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black" />
      <Lightning />
      <Anonymous />
      <motion.div className="absolute inset-x-0 bottom-0 opacity-25" style={{ y: reduced ? 0 : kbY }}>
        <MechanicalKeyboard />
      </motion.div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-4 pb-20 pt-28 md:px-6">
        <div className="max-w-3xl">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 font-mono text-xs tracking-[0.35em] text-electric"
          >
            SYSTEM ONLINE // JANUAR PERSONAL DIGITAL IDENTITY
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-4xl font-black leading-tight tracking-wider text-white md:text-6xl"
          >
            <GlitchText text="DARKNESS" className="text-white" /> <span className="text-neon glow-text">HACKING</span>
          </motion.h1>
          <p className="mt-5 max-w-xl font-sans text-base text-ash md:text-lg">
            Personal portfolio Januar. Proyek utama: <span className="text-neon">NEXUS</span> (monitoring jaringan rumah) dan{' '}
            <span className="text-neon">NEXUS Security</span> (akses SSH aman lewat Tailscale). Semua data di halaman ini diambil dari GitHub.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
              className="neon-border rounded border border-neon bg-neon/10 px-5 py-2.5 font-mono text-xs tracking-widest text-neon transition hover:bg-neon/20"
            >
              VIEW PROJECTS
            </button>
            <a
              href="https://github.com/januarplus62/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded border border-electric/60 px-5 py-2.5 font-mono text-xs tracking-widest text-electric transition hover:bg-electric/10"
            >
              <GitBranch size={14} /> GITHUB PROFILE
            </a>
          </div>
        </div>
        <div className="max-w-2xl">
          <Typewriter />
        </div>
      </div>

      <a
        href="#about"
        aria-label="Lanjut ke section ABOUT"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 text-neon/70 transition hover:text-neon"
      >
        <ArrowDown size={20} className="animate-bounce" />
      </a>
    </section>
  );
}
