import { useEffect, useState, type CSSProperties } from 'react';
import { useReducedMotion } from '../../hooks/useMediaQueries';
import { rand, sleep } from '../../utils/random';

/** Teks dengan efek glitch RGB-split acak. Tidak aktif jika animasi dikurangi. */
export function GlitchText({
  text,
  as: Tag = 'span',
  className = '',
  style,
}: {
  text: string;
  as?: 'span' | 'h1' | 'h2' | 'p';
  className?: string;
  style?: CSSProperties;
}) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    const loop = async () => {
      while (!cancelled) {
        await sleep(rand(2500, 7000));
        if (cancelled) break;
        setActive(true);
        await sleep(rand(120, 320));
        if (cancelled) break;
        setActive(false);
      }
    };
    void loop();
    return () => {
      cancelled = true;
    };
  }, [reduced]);

  return (
    <Tag className={`glitch ${active ? 'active' : ''} ${className}`} data-text={text} style={style}>
      {text}
    </Tag>
  );
}
