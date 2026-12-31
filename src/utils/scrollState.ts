let scrolling = false;
let timer = 0;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'scroll',
    () => {
      scrolling = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        scrolling = false;
      }, 140);
    },
    { passive: true },
  );
}

/** True selama halaman digulir. Animasi canvas memakainya untuk jeda sejenak supaya guliran tetap mulus. */
export function isScrolling(): boolean {
  return scrolling;
}
