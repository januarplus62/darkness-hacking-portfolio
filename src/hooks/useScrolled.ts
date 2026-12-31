import { useEffect, useState } from 'react';

/**
 * True setelah halaman digulir melewati ambang, untuk memberi latar pada header.
 * Memakai penanda tak terlihat di puncak halaman: membaca scrollY di setiap guliran memaksa browser menghitung tata letak.
 */
export function useScrolled(threshold = 16): boolean {
  const [scrolled, setScrolled] = useState(() => window.scrollY > threshold);
  useEffect(() => {
    const marker = document.createElement('div');
    marker.setAttribute('aria-hidden', 'true');
    Object.assign(marker.style, { position: 'absolute', top: '0', left: '0', width: '1px', height: `${threshold}px`, pointerEvents: 'none' });
    document.body.append(marker);
    const observer = new IntersectionObserver((entries) => setScrolled((entries.at(-1)?.intersectionRatio ?? 0) === 0));
    observer.observe(marker);
    return () => {
      observer.disconnect();
      marker.remove();
    };
  }, [threshold]);
  return scrolled;
}
