import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from './SoundContext';

export function SoundControl() {
  const { enabled, volume, toggle, setVolume } = useSound();
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={enabled}
        aria-label={enabled ? 'Matikan suara' : 'Nyalakan suara'}
        className="glass flex h-9 w-9 items-center justify-center rounded-md text-neon transition hover:shadow-[0_0_14px_rgba(57,255,20,0.5)]"
      >
        {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        disabled={!enabled}
        aria-label="Volume efek suara"
        className="w-20 accent-[#39ff14] disabled:opacity-30"
      />
    </div>
  );
}
