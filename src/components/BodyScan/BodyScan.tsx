import { useEffect, useRef, useState } from 'react';
import { usePageVisible, usePerformanceTier, useReducedMotion } from '../../hooks/useMediaQueries';
import { isScrolling } from '../../utils/scrollState';
import { BODY_HEIGHT, REGIONS, SKELETON, buildBody, matchedCount, pose, rotateY, type Vec3 } from './bodyModel';

const TURN_MS = 9000; // satu putaran 360°
const STEP_MS = 1500; // satu siklus langkah
const SCAN_MS = 9000;
const HOLD_MS = 3000; // jeda setelah semua bagian cocok
const TILT = 0.16; // kamera sedikit dari atas supaya kontur terlihat sebagai elips
const NEON = '#39ff14';
const ELECTRIC = '#00d4ff';

/** Tubuh hologram yang berjalan sambil berputar 360°, dengan garis pindai yang mencocokkan tiap bagian. Hanya ilustrasi. */
export function BodyScan() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef<HTMLSpanElement>(null);
  const clock = useRef(0);
  const reduced = useReducedMotion();
  const tier = usePerformanceTier();
  const pageVisible = usePageVisible();
  const [onScreen, setOnScreen] = useState(false);
  const [animatedMatched, setMatched] = useState(0);
  const matched = reduced ? REGIONS.length : animatedMatched;
  const complete = matched === REGIONS.length;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? false));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const low = tier === 'reduced';
    const rings = buildBody(low ? 0.032 : 0.022);
    const segments = low ? 14 : 22;
    const circle = Array.from({ length: segments + 1 }, (_, i) => {
      const a = (i / segments) * Math.PI * 2;
      return [Math.cos(a), Math.sin(a)] as const;
    });
    const frameMs = 1000 / (low ? 24 : 30);
    const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.5 : 2);
    let raf = 0;
    let last = 0;

    const draw = (time: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const angle = reduced ? 0.6 : ((time % TURN_MS) / TURN_MS) * Math.PI * 2;
      const phase = reduced ? 0.8 : (time / STEP_MS) * Math.PI * 2;
      const progress = reduced ? 1 : Math.min(1, (time % (SCAN_MS + HOLD_MS)) / SCAN_MS);
      const scanY = BODY_HEIGHT + 0.04 - progress * (BODY_HEIGHT + 0.04);
      const scanning = progress < 1;

      const scale = Math.min((h - 64) / BODY_HEIGHT, w / 1.15);
      const cx = w / 2;
      const floor = h / 2 + (BODY_HEIGHT * scale) / 2;
      const project = (p: Vec3) => {
        const depth = 1 / (1 - p.z * 0.16);
        return [cx + p.x * scale * depth, floor - (p.y - p.z * TILT) * scale * depth] as const;
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Lantai: cincin ikut berputar agar arah putaran terbaca.
      ctx.lineWidth = 1;
      ctx.strokeStyle = NEON;
      for (const [radius, alpha] of [[0.42, 0.45], [0.33, 0.2]] as const) {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.ellipse(cx, floor, radius * scale, radius * scale * TILT * 1.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = angle + (i / 24) * Math.PI * 2;
        const outer = i % 6 === 0 ? 0.48 : 0.445;
        const squash = TILT * 1.5;
        ctx.moveTo(cx + Math.sin(a) * 0.42 * scale, floor + Math.cos(a) * 0.42 * scale * squash);
        ctx.lineTo(cx + Math.sin(a) * outer * scale, floor + Math.cos(a) * outer * scale * squash);
      }
      ctx.stroke();

      // Kontur dikumpulkan per gaya (cocok/belum, depan/belakang, tersorot) supaya jumlah stroke tetap sedikit.
      const paths = { matchedFront: new Path2D(), matchedBack: new Path2D(), pendingFront: new Path2D(), pendingBack: new Path2D(), hot: new Path2D() };
      for (const ring of rings) {
        const hot = scanning && Math.abs(ring.center.y - scanY) < 0.028;
        const done = ring.center.y >= scanY;
        let prev: readonly [number, number] | null = null;
        for (const [c, s] of circle) {
          const local = { x: ring.center.x + c * ring.rx, y: ring.center.y, z: ring.center.z + s * ring.rz };
          const point = project(rotateY(pose(local, ring.limb, phase), angle));
          if (prev) {
            const front = rotateY({ x: c * ring.rz, y: 0, z: s * ring.rx }, angle).z >= 0;
            const path = hot ? paths.hot : done ? (front ? paths.matchedFront : paths.matchedBack) : front ? paths.pendingFront : paths.pendingBack;
            path.moveTo(prev[0], prev[1]);
            path.lineTo(point[0], point[1]);
          }
          prev = point;
        }
      }
      const stroke = (path: Path2D, color: string, alpha: number, width = 1) => {
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.stroke(path);
      };
      stroke(paths.pendingBack, ELECTRIC, 0.1);
      stroke(paths.matchedBack, NEON, 0.13);
      stroke(paths.pendingFront, ELECTRIC, 0.42);
      stroke(paths.matchedFront, NEON, 0.7);
      stroke(paths.hot, '#e6ffe6', 0.95, 1.5);

      // Rangka dan titik sendi mengikuti gerakan tubuh.
      const bones = new Path2D();
      const joints: { x: number; y: number; done: boolean }[] = [];
      for (const chain of SKELETON) {
        chain.forEach(({ p, limb }, i) => {
          const [x, y] = project(rotateY(pose(p, limb, phase), angle));
          if (i) bones.lineTo(x, y);
          else bones.moveTo(x, y);
          joints.push({ x, y, done: p.y >= scanY });
        });
      }
      stroke(bones, '#ffffff', 0.28);
      for (const j of joints) {
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = ctx.fillStyle = j.done ? NEON : ELECTRIC;
        if (j.done) ctx.fillRect(j.x - 2, j.y - 2, 4, 4);
        else ctx.strokeRect(j.x - 3, j.y - 3, 6, 6);
      }

      if (scanning) {
        const y = floor - scanY * scale;
        const half = Math.min(w / 2 - 8, 0.52 * scale);
        const glow = ctx.createLinearGradient(0, y - 34, 0, y);
        glow.addColorStop(0, 'rgba(57,255,20,0)');
        glow.addColorStop(1, 'rgba(57,255,20,0.22)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.fillRect(cx - half, y - 34, half * 2, 34);
        ctx.fillStyle = NEON;
        ctx.fillRect(cx - half, y - 0.75, half * 2, 1.5);
      }
      ctx.globalAlpha = 1;

      if (angleRef.current) angleRef.current.textContent = `${String(Math.floor((angle * 180) / Math.PI)).padStart(3, '0')}°`;
      setMatched(matchedCount(scanY));
    };

    const resize = () => {
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      draw(clock.current);
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (last && (now - last < frameMs - 2 || isScrolling())) return;
      // Jam sendiri: animasi berlanjut dari posisi terakhir setelah dijeda.
      clock.current += last ? Math.min(now - last, 100) : 0;
      last = now;
      draw(clock.current);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (!reduced && pageVisible && onScreen) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [reduced, tier, pageVisible, onScreen]);

  return (
    <div className="glass neon-border flex h-full flex-col rounded-lg p-5 font-mono text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-electric">$ ./body_scan.sh --rotate 360</p>
        <span ref={angleRef} aria-hidden="true" className="text-xs text-ash">000°</span>
      </div>
      <div className="relative my-3 min-h-[380px] flex-1">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Ilustrasi hologram tubuh manusia yang berjalan sambil berputar 360 derajat dan dipindai dari kepala sampai kaki"
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <ul aria-hidden="true" className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
        {REGIONS.map((r, i) => (
          <li key={r.label} className="flex justify-between gap-2 border-b border-neon/10 pb-1">
            <span className="text-ash">{r.label}</span>
            <span className={i < matched ? 'text-neon' : 'text-electric'}>{i < matched ? 'COCOK' : i === matched ? 'PINDAI' : '...'}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-electric">$ ./identity.sh</p>
      <p className={`mt-1 ${complete ? 'text-neon' : 'text-ash'}`}>
        {complete ? 'identity verified' : `mencocokkan data tubuh ${matched}/${REGIONS.length}`}
        <span className="cursor-blink ml-1" />
      </p>
    </div>
  );
}
