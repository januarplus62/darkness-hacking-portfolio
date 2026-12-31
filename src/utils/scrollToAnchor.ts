let stopCurrent: (() => void) | null = null;

/**
 * Lompat ke elemen lalu menjaga posisinya selama tata letak masih bergeser (gambar lazy, data yang baru datang).
 * Berhenti begitu pengguna menggulir sendiri, atau setelah beberapa detik.
 */
export function scrollToAnchor(id: string, holdMs = 4000): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  stopCurrent?.();

  const align = () => el.scrollIntoView({ behavior: 'instant', block: 'start' });
  const observer = new ResizeObserver(align);
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
  const stop = () => {
    observer.disconnect();
    window.clearTimeout(timer);
    events.forEach((name) => window.removeEventListener(name, stop));
    stopCurrent = null;
  };
  const timer = window.setTimeout(stop, holdMs);
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  stopCurrent = stop;

  align();
  observer.observe(document.body);
  return true;
}

/**
 * Isi halaman dirender JavaScript, jadi browser tidak menemukan target #hash saat halaman dibuka.
 * Saat muat ulang atau tombol kembali, posisi gulir yang dipulihkan browser dibiarkan.
 */
export function scrollToInitialHash(): void {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (nav && nav.type !== 'navigate') return;
  const raw = window.location.hash.slice(1);
  if (!raw) return;
  try {
    scrollToAnchor(decodeURIComponent(raw));
  } catch {
    // Hash dengan penyandian rusak: abaikan.
  }
}
