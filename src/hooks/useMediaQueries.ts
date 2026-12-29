import { useEffect, useState } from 'react';

function matches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
}

/** Mengikuti preferensi pengurangan animasi dari sistem operasi. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => matches('(prefers-reduced-motion: reduce)'));
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export type PerformanceTier = 'full' | 'reduced';

/**
 * Mendeteksi perangkat berkemampuan rendah. Pada tier "reduced", efek berat dikurangi
 * (kepadatan matrix, frekuensi petir, FPS canvas).
 */
export function usePerformanceTier(): PerformanceTier {
  const [tier] = useState<PerformanceTier>(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lowCores = (navigator.hardwareConcurrency ?? 8) <= 4;
    const lowMemory = (nav.deviceMemory ?? 8) <= 4;
    const smallScreen = matches('(max-width: 640px)');
    return lowCores || lowMemory || smallScreen ? 'reduced' : 'full';
  });
  return tier;
}

/** Mengembalikan true jika tab sedang aktif (dipakai untuk menjeda animasi). */
export function usePageVisible(): boolean {
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden');
  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState !== 'hidden');
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return visible;
}
