import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useMediaQueries';

const ROWS = [
  ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['Tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'],
  ['Caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'Enter'],
  ['Shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'Shift'],
  ['Ctrl', 'Win', 'Alt', 'Space', 'Alt', 'Fn', 'Ctrl'],
];

const GLOWS = ['key-glow-green', 'key-glow-blue', 'key-glow-red'];
const keyWidth = (k: string) => (k.length > 2 ? 'px-3 min-w-[3.2rem]' : 'min-w-[1.9rem]');

const normalize = (k: string) => (k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k);

/**
 * Keyboard mekanikal RGB sebagai latar. Tombol yang ditekan di keyboard asli ikut menyala.
 * Tiap baris punya tiga lapisan cahaya diam (hijau, biru, merah) yang hanya dianimasikan opacity-nya,
 * supaya browser tidak menggambar ulang puluhan bayangan di setiap frame.
 */
export function MechanicalKeyboard({ className = '' }: { className?: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const [pressed, setPressed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (reduced) return;
    const down = (e: KeyboardEvent) => {
      const key = normalize(e.key);
      setPressed((prev) => new Set(prev).add(key));
    };
    const up = (e: KeyboardEvent) => {
      const key = normalize(e.key);
      setPressed((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => setOnScreen((entries.at(-1)?.intersectionRatio ?? 0) > 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none select-none space-y-1.5 ${onScreen ? '' : 'keys-paused'} ${className}`}>
      {ROWS.map((row, r) => (
        <div key={r} className="relative flex justify-center gap-1.5">
          {row.map((k, i) => {
            const isPressed = pressed.has(k);
            return (
              <div
                key={`${r}-${i}`}
                className={`flex h-7 items-center justify-center rounded-[4px] border border-neon/30 bg-[#070707] font-mono text-[10px] text-neon/70 transition-all duration-75 ${keyWidth(k)} ${
                  isPressed ? 'scale-95 bg-neon/30 text-black shadow-[0_0_16px_#39ff14]' : ''
                }`}
              >
                {k}
              </div>
            );
          })}
          {GLOWS.map((glow, g) => (
            <div
              key={glow}
              className={`key-glow ${glow} absolute inset-0 flex justify-center gap-1.5`}
              style={{ animationDelay: `${r * 1.95 - 6 * ROWS.length + g * 2}s` }}
            >
              {row.map((k, i) => (
                <span key={i} className={`flex h-7 items-center justify-center rounded-[4px] border font-mono text-[10px] text-transparent ${keyWidth(k)}`}>
                  {k}
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
