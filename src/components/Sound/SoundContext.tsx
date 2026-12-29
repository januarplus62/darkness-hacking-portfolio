import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { soundEngine } from '../../utils/sound';

interface SoundValue {
  enabled: boolean;
  volume: number;
  toggle: () => Promise<void>;
  setVolume: (v: number) => void;
  play: (name: Parameters<typeof soundEngine.play>[0]) => void;
}

const SoundContext = createContext<SoundValue | null>(null);

/** Sound default OFF. Engine baru aktif setelah pengguna menekan tombol. */
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [volume, setVolumeState] = useState(soundEngine.getVolume());

  const toggle = useCallback(async () => {
    if (soundEngine.enabled) {
      soundEngine.disable();
      setEnabled(false);
    } else {
      await soundEngine.enable();
      setEnabled(true);
      soundEngine.play('click');
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    soundEngine.setVolume(v);
    setVolumeState(soundEngine.getVolume());
  }, []);

  const play = useCallback((name: Parameters<typeof soundEngine.play>[0]) => soundEngine.play(name), []);

  const value = useMemo(
    () => ({ enabled, volume, toggle, setVolume, play }),
    [enabled, volume, toggle, setVolume, play],
  );
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundValue {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error('useSound harus dipakai di dalam SoundProvider');
  return ctx;
}
