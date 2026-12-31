import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { RepositoryData } from '../../types/github';
import { formatDateTime, formatNumber, NOT_AVAILABLE } from '../../utils/format';
import { MarkdownLite, type MarkdownRepo } from './MarkdownLite';

function Section({ title, body, repo }: { title: string; body: string | null; repo: MarkdownRepo }) {
  return (
    <section className="mt-5">
      <h3 className="font-display text-xs tracking-[0.25em] text-electric">{title}</h3>
      {body ? <MarkdownLite source={body} repo={repo} /> : <p className="mt-2 font-mono text-xs text-ash">{NOT_AVAILABLE}</p>}
    </section>
  );
}

/** Modal detail repository: semua data berasal dari GitHub API dan README asli. */
export function RepositoryModal({ repo, onClose }: { repo: RepositoryData; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !dialogRef.current) return;
      // Tahan fokus di dalam jendela: dari elemen terakhir kembali ke pertama, dan sebaliknya.
      const items = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]');
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = dialogRef.current.contains(active);
      if (e.shiftKey ? active === first || !inside : active === last || !inside) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [onClose]);

  const source: MarkdownRepo = { fullName: repo.fullName, branch: repo.defaultBranch ?? 'main' };
  const rows: [string, string][] = [
    ['Full name', repo.fullName],
    ['Language', repo.language ?? NOT_AVAILABLE],
    ['Stars', formatNumber(repo.stars)],
    ['Forks', formatNumber(repo.forks)],
    ['Watchers', formatNumber(repo.watchers)],
    ['Open issues', formatNumber(repo.openIssues)],
    ['License', repo.license ?? NOT_AVAILABLE],
    ['Default branch', repo.defaultBranch ?? NOT_AVAILABLE],
    ['Created', formatDateTime(repo.createdAt)],
    ['Last updated', formatDateTime(repo.updatedAt)],
    ['Last push', formatDateTime(repo.pushedAt)],
    [
      'Latest commit',
      repo.latestCommit
        ? `${repo.latestCommit.sha} – ${repo.latestCommit.message} (${formatDateTime(repo.latestCommit.date)})`
        : NOT_AVAILABLE,
    ],
  ];

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="repo-modal-title"
        className="glass neon-border max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-[#050505] p-6"
        initial={{ scale: 0.96, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-electric">$ repo --details {repo.name}</p>
            <h2 id="repo-modal-title" className="font-display text-xl tracking-wider text-neon glow-text">
              {repo.name}
            </h2>
            <p className="mt-2 text-sm text-ash">{repo.description ?? NOT_AVAILABLE}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="rounded border border-neon/30 p-1.5 text-neon hover:bg-neon/10"
          >
            <X size={16} />
          </button>
        </div>

        <dl className="mt-5 grid gap-x-6 gap-y-2 font-mono text-xs sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col border-b border-neon/10 pb-2">
              <dt className="text-ash">{k}</dt>
              <dd className="break-words text-[#e6ffe6]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4">
          <p className="mb-2 font-mono text-xs text-ash">Topics</p>
          {repo.topics.length ? (
            <div className="flex flex-wrap gap-2">
              {repo.topics.map((t) => (
                <span key={t} className="rounded-full border border-electric/40 px-2 py-0.5 font-mono text-[11px] text-electric">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <p className="font-mono text-xs text-ash">{NOT_AVAILABLE}</p>
          )}
        </div>

        <Section title="README OVERVIEW" body={repo.readme.overview} repo={source} />
        <Section title="FEATURES" body={repo.readme.features} repo={source} />
        <Section title="INSTALLATION" body={repo.readme.installation} repo={source} />
        <Section title="TECHNOLOGIES USED" body={repo.readme.technologies} repo={source} />
      </motion.div>
    </motion.div>
  );
}
