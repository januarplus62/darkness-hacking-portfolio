import { useEffect, useRef } from 'react';
import { usePageVisible, usePerformanceTier, useReducedMotion } from '../../hooks/useMediaQueries';

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/\\|{}[]$#%&';

/** Matrix digital rain di canvas: kecepatan acak per kolom, kepadatan dan FPS dikurangi di perangkat lemah. */
export function MatrixRain({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const tier = usePerformanceTier();
  const visible = usePageVisible();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const fontSize = tier === 'reduced' ? 18 : 14;
    const fps = tier === 'reduced' ? 20 : 30;
    const frameMs = 1000 / fps;
    const dpr = Math.min(window.devicePixelRatio || 1, tier === 'reduced' ? 1 : 1.5);
    let columns: { y: number; speed: number }[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.ceil(w / fontSize);
      columns = Array.from({ length: count }, () => ({
        y: Math.random() * -h,
        speed: 0.5 + Math.random() * 1.8,
      }));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < frameMs) return;
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
      columns.forEach((col, i) => {
        const x = i * fontSize;
        const glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? '0';
        const bright = Math.random() > 0.97;
        ctx.fillStyle = bright ? '#e6ffe6' : '#39ff14';
        ctx.globalAlpha = 0.55 + Math.random() * 0.45;
        ctx.fillText(glyph, x, col.y);
        ctx.globalAlpha = 1;
        col.y += fontSize * col.speed;
        if (col.y > h && Math.random() > 0.975) col.y = -fontSize * Math.random() * 20;
      });
    };

    resize();
    if (visible) raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reduced, tier, visible]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-70 ${className}`}
    />
  );
}
