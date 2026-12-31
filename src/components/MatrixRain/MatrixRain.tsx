import { useEffect, useRef } from 'react';
import { usePageVisible, usePerformanceTier, useReducedMotion } from '../../hooks/useMediaQueries';
import { isScrolling } from '../../utils/scrollState';

const GLYPHS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>/\\|{}[]$#%&';

/** Matrix digital rain di canvas: kecepatan acak per kolom, kepadatan dikurangi di perangkat lemah, berhenti saat tidak terlihat di layar. */
export function MatrixRain({ className = '', resolution = 1, density = 1 }: { className?: string; resolution?: number; density?: number }) {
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
    // 20 fps dan resolusi paling tinggi 1x: latar samar, jadi bedanya nyaris tak terlihat tetapi jauh lebih ringan.
    const frameMs = 1000 / 20;
    const dpr = resolution;
    const spacing = fontSize / density; // density 0.5 = separuh jumlah kolom
    let columns: { y: number; speed: number }[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.ceil(w / spacing);
      columns = Array.from({ length: count }, () => ({
        y: Math.random() * -h,
        speed: 0.5 + Math.random() * 1.8,
      }));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < frameMs - 2 || isScrolling()) return;
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
      columns.forEach((col, i) => {
        const x = i * spacing;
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
    // Observer mengatur loop langsung (tanpa state) supaya hujan berlanjut, bukan mulai ulang, saat terlihat lagi.
    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(raf);
      // Rasio, bukan isIntersecting: kanvas yang hanya menyentuh tepi layar belum terlihat.
      const onScreen = (entries.at(-1)?.intersectionRatio ?? 0) > 0;
      canvas.style.visibility = onScreen ? '' : 'hidden'; // kanvas diam pun tetap membebani browser
      if (visible && onScreen) raf = requestAnimationFrame(draw);
    }, { rootMargin: '-64px 0px 0px' }); // bagian di balik header gelap dianggap tidak terlihat
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [reduced, tier, visible, resolution, density]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-70 ${className}`}
    />
  );
}
