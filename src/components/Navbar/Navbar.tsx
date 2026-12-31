import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SoundControl } from '../Sound/SoundControl';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useScrolled } from '../../hooks/useScrolled';

const SECTION_IDS = ['home', 'about', 'projects', 'contributions', 'contact'] as const;
const LINKS: { id: (typeof SECTION_IDS)[number]; label: string }[] = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ABOUT' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'contributions', label: 'CONTRIBUTIONS' },
  { id: 'contact', label: 'CONTACT' },
];

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Navbar transparan di puncak halaman, berlatar gelap setelah digulir: smooth scroll, indikator section aktif, menu mobile, glassmorphism, neon hover. */
export function Navbar() {
  // Dibaca di sini, bukan di App, supaya perpindahan section tidak me-render ulang seluruh halaman.
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled();

  const handle = (id: string) => {
    setOpen(false);
    go(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className={`header-bar ${scrolled ? 'is-scrolled' : ''}`}>
        <nav aria-label="Navigasi utama" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 md:px-6">
          <button
            type="button"
            onClick={() => handle('home')}
            className="font-display text-sm font-bold tracking-[0.2em] text-neon glow-text"
          >
            DH<span className="text-electric">//</span>JANUAR
          </button>

          <ul className="glass hidden items-center gap-1 rounded-full px-2 py-1 md:flex">
            {LINKS.map((l) => {
              const isActive = active === l.id;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => handle(l.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative rounded-full px-3 py-1.5 font-mono text-xs tracking-wider transition hover:text-neon hover:shadow-[0_0_12px_rgba(57,255,20,0.4)] ${
                      isActive ? 'text-neon' : 'text-ash'
                    }`}
                  >
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-x-2 -bottom-0.5 h-px bg-neon shadow-[0_0_8px_#39ff14]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <SoundControl />
            </div>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              className="glass flex h-9 w-9 items-center justify-center rounded-md text-neon md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass mx-4 mt-2 rounded-lg bg-black/95! p-4 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => handle(l.id)}
                    className={`w-full rounded px-3 py-2 text-left font-mono text-sm tracking-wider hover:bg-neon/10 hover:text-neon ${
                      active === l.id ? 'text-neon' : 'text-ash'
                    }`}
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-neon/15 pt-3">
              <SoundControl />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
