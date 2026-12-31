import { useState, type MouseEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { BookOpen, Copy, Check, ExternalLink, Info, Star, GitFork, Eye, CircleDot } from 'lucide-react';
import type { RepositoryData } from '../../types/github';
import { cloneCommand, formatDate, formatNumber, NOT_AVAILABLE } from '../../utils/format';
import { useReducedMotion } from '../../hooks/useMediaQueries';
import { isScrolling } from '../../utils/scrollState';
import { GlitchText } from '../Glitch/GlitchText';
import { RepositoryModal } from './RepositoryModal';

/** Kartu repository premium: tilt 3D, neon border, terminal loading, dan aksi yang benar-benar berfungsi. */
export function RepositoryCard({ repo, loading }: { repo: RepositoryData | null; loading: boolean }) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [open, setOpen] = useState(false);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 18 });
  const sry = useSpring(ry, { stiffness: 180, damping: 18 });
  const rotateX = useTransform(srx, (v) => v * -10);
  const rotateY = useTransform(sry, (v) => v * 10);

  if (loading && !repo) {
    return (
      <div className="glass rounded-lg p-6 font-mono text-xs text-electric" role="status" aria-live="polite">
        <p>$ git ls-remote --heads origin</p>
        <p className="mt-1 text-ash">fetching repository metadata...</p>
        <p className="mt-1 text-ash">parsing README.md...</p>
        <span className="cursor-blink mt-2" />
      </div>
    );
  }
  if (!repo) {
    return (
      <div className="glass rounded-lg p-6 font-mono text-xs text-blood">
        $ error: data repository tidak tersedia saat ini. Data tersimpan terakhir akan muncul setelah sinkronisasi berhasil.
      </div>
    );
  }

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced || isScrolling()) return;
    const r = e.currentTarget.getBoundingClientRect();
    rx.set((e.clientY - r.top) / r.height - 0.5);
    ry.set((e.clientX - r.left) / r.width - 0.5);
  };
  const stop = (e: MouseEvent) => e.stopPropagation();
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  const copy = async () => {
    const cmd = cloneCommand(repo.cloneUrl, repo.fullName);
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopyError(true);
    }
  };

  const stats: { icon: typeof Star; label: string; value: number | null }[] = [
    { icon: Star, label: 'Stars', value: repo.stars },
    { icon: GitFork, label: 'Forks', value: repo.forks },
    { icon: Eye, label: 'Watchers', value: repo.watchers },
    { icon: CircleDot, label: 'Open issues', value: repo.openIssues },
  ];

  return (
    <>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
        onClick={() => setOpen(true)}
        className="card-3d group glass relative flex h-full cursor-pointer flex-col rounded-lg p-6 transition duration-300 hover:shadow-[0_0_24px_rgba(57,255,20,0.25)]"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-neon to-transparent opacity-60" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-electric">PROJECT // {repo.language ?? NOT_AVAILABLE}</p>
            <h3 className="mt-1 font-display text-lg tracking-wider text-white">
              <GlitchText text={repo.name.toUpperCase()} as="span" />
            </h3>
          </div>
          <span className="rounded border border-neon/40 px-2 py-0.5 font-mono text-[10px] text-neon">
            {repo.license ?? NOT_AVAILABLE}
          </span>
        </div>
        <p className="mt-3 min-h-[3rem] text-sm text-ash">{repo.description ?? NOT_AVAILABLE}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2 font-mono text-xs">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-2 rounded border border-neon/10 px-2 py-1.5">
              <Icon size={13} className="text-neon" aria-hidden="true" />
              <dt className="sr-only">{label}</dt>
              <dd className="text-[#e6ffe6]">{formatNumber(value)} <span className="text-ash">{label.toLowerCase()}</span></dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 font-mono text-[11px] text-ash">
          Latest commit: <span className="text-[#cfe9cf]">{repo.latestCommit ? `${repo.latestCommit.sha} ${repo.latestCommit.message}` : NOT_AVAILABLE}</span>
        </p>
        <p className="mt-1 font-mono text-[11px] text-ash">
          Last updated: <span className="text-[#cfe9cf]">{formatDate(repo.updatedAt)}</span> · Created:{' '}
          <span className="text-[#cfe9cf]">{formatDate(repo.createdAt)}</span>
        </p>

        {repo.topics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {repo.topics.slice(0, 6).map((t) => (
              <span key={t} className="rounded-full border border-electric/30 px-2 py-0.5 font-mono text-[10px] text-electric">
                {t}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto grid grid-cols-2 gap-2 pt-5 font-mono text-[11px] tracking-wide">
          <a href={repo.url} target="_blank" rel="noopener noreferrer" onClick={stop} className="flex items-center justify-center gap-1.5 rounded border border-neon/60 bg-neon/5 px-2 py-2 text-neon transition hover:bg-neon/20">
            <ExternalLink size={12} /> VIEW REPOSITORY
          </a>
          <a href={`${repo.url}#readme`} target="_blank" rel="noopener noreferrer" onClick={stop} className="flex items-center justify-center gap-1.5 rounded border border-electric/50 px-2 py-2 text-electric transition hover:bg-electric/10">
            <BookOpen size={12} /> READ DOCUMENTATION
          </a>
          <button type="button" onClick={(e) => { stop(e); void copy(); }} className="flex items-center justify-center gap-1.5 rounded border border-neon/30 px-2 py-2 text-[#e6ffe6] transition hover:border-neon hover:text-neon">
            {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'COPIED' : copyError ? 'COPY FAILED' : 'COPY GIT CLONE'}
          </button>
          <button type="button" onClick={(e) => { stop(e); setOpen(true); }} className="flex items-center justify-center gap-1.5 rounded border border-white/20 px-2 py-2 text-white transition hover:border-electric hover:text-electric">
            <Info size={12} /> VIEW DETAILS
          </button>
        </div>
        <p className="mt-2 break-all font-mono text-[10px] text-ash/80">{cloneCommand(repo.cloneUrl, repo.fullName)}</p>
      </motion.div>
      <AnimatePresence>{open && <RepositoryModal repo={repo} onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  );
}
