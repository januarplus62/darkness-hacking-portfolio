import { useEffect, useState } from 'react';

/** Jarak dari atas layar (px); sedikit di bawah scroll-margin-top judul (96px) supaya judul yang dituju ikut terhitung. */
const OFFSET = 120;

/**
 * Id judul terakhir yang sudah melewati bagian atas layar. Berbeda dari useActiveSection, ini untuk judul
 * tipis tanpa pembungkus section: hasilnya tetap benar di tengah bab panjang dan saat gulir melompat.
 */
export function useActiveHeading(ids: readonly string[]): string {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = ids[0] ?? '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top > OFFSET) break;
        current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ids]);
  return active;
}
