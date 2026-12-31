import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, BookOpen, ExternalLink, GitBranch, Mail } from 'lucide-react';
import { MatrixRain } from '../components/MatrixRain/MatrixRain';
import { Footer } from '../components/Footer/Footer';
import { useActiveHeading } from '../hooks/useActiveHeading';
import { useScrolled } from '../hooks/useScrolled';
import { usePageVisible } from '../hooks/useMediaQueries';
import type { RepositoryData, GithubSnapshot } from '../types/github';
import { formatDate, formatNumber, NOT_AVAILABLE } from '../utils/format';
import { scrollToAnchor, scrollToInitialHash } from '../utils/scrollToAnchor';
import { renderDoc, type RenderedDoc } from './markdown';

const BASE = import.meta.env.BASE_URL;
const REPO_URL = 'https://github.com/januarplus62/Nexus-Monitoring-Rumah';
const PROJECT_QUOTE =
  'Interest sama pembuatan system saya, silahkan lihat dan coba pelajari sendiri. jika ingin langsung di pasangkan ke cctv rumah anda bisa kontak saya di bawah ini.';

type DocState = { status: 'loading' } | { status: 'error' } | { status: 'ok'; doc: RenderedDoc };

function useDocument(): DocState {
  const [state, setState] = useState<DocState>({ status: 'loading' });
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${BASE}content/nexus-monitoring-rumah.md`, { signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.text();
      })
      .then((md) => setState({ status: 'ok', doc: renderDoc(md) }))
      .catch((err: unknown) => {
        if (!ctrl.signal.aborted && !(err instanceof DOMException)) setState({ status: 'error' });
      });
    return () => ctrl.abort();
  }, []);
  return state;
}

function useProjectRepo(): RepositoryData | null {
  const [repo, setRepo] = useState<RepositoryData | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${BASE}data/snapshot.json`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<GithubSnapshot>) : null))
      .then((s) => setRepo(s?.repos['Nexus-Monitoring-Rumah'] ?? null))
      .catch(() => setRepo(null));
    return () => ctrl.abort();
  }, []);
  return repo;
}

/** Tombol salin untuk blok kode (event delegation). */
function onDocClick(e: MouseEvent<HTMLDivElement>) {
  const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
  if (!btn) return;
  const code = btn.closest('.code-block')?.querySelector('code')?.textContent ?? '';
  navigator.clipboard
    .writeText(code)
    .then(() => {
      btn.textContent = 'TERSALIN';
      window.setTimeout(() => (btn.textContent = 'SALIN'), 1600);
    })
    .catch(() => {
      btn.textContent = 'GAGAL';
      window.setTimeout(() => (btn.textContent = 'SALIN'), 1600);
    });
}

/** Tautan #jangkar: gambar lazy menggeser halaman saat gulir halus, jadi lompat langsung dan jaga posisinya. */
function onAnchorClick(e: MouseEvent<HTMLDivElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  const id = decodeURIComponent(link.hash.slice(1));
  if (!scrollToAnchor(id)) return;
  e.preventDefault();
  if (window.location.hash !== link.hash) window.history.pushState(null, '', link.hash);
  // Seperti navigasi bawaan: Tab berikutnya melanjutkan dari bagian yang dituju.
  const target = document.getElementById(id);
  target?.setAttribute('tabindex', '-1');
  target?.focus({ preventScroll: true });
}

function Header() {
  const scrolled = useScrolled();
  const links = [
    { label: 'HOME', href: '/' },
    { label: 'PROJECTS', href: '/#projects' },
    { label: 'CONTACT', href: '/#contact' },
    { label: 'DOKUMENTASI', href: '#dokumentasi' },
  ];
  return (
    <header className={`header-bar fixed inset-x-0 top-0 z-50 ${scrolled ? 'is-scrolled' : ''}`}>
      <nav aria-label="Navigasi halaman proyek" className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
        <a href="/" className="font-display text-sm font-bold tracking-[0.2em] text-neon glow-text">
          DH<span className="text-electric">//</span>JANUAR
        </a>
        <ul className="glass flex items-center gap-1 rounded-full px-2 py-1">
          {links.map((l) => (
            <li key={l.label} className={l.label === 'PROJECTS' || l.label === 'CONTACT' ? 'hidden md:block' : undefined}>
              <a href={l.href} className="block whitespace-nowrap rounded-full px-3 py-1.5 font-mono text-xs tracking-wider text-ash transition hover:text-neon hover:shadow-[0_0_12px_rgba(57,255,20,0.4)]">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-xs text-ash">
      <ol className="flex flex-wrap items-center gap-2">
        <li><a href="/" className="hover:text-neon">Beranda</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="/#projects" className="hover:text-neon">Projects</a></li>
        <li aria-hidden="true">/</li>
        <li aria-current="page" className="text-neon">NEXUS Monitoring Rumah</li>
      </ol>
    </nav>
  );
}

function ProjectSection({ repo }: { repo: RepositoryData | null }) {
  const pillText = repo ? 'REPOSITORY PUBLIK' : NOT_AVAILABLE;
  const items: [string, string][] = [
    ['Bahasa', repo?.language ?? NOT_AVAILABLE],
    ['Stars', formatNumber(repo?.stars ?? null)],
    ['Forks', formatNumber(repo?.forks ?? null)],
    ['Lisensi', repo?.license ?? NOT_AVAILABLE],
    ['Aktivitas terakhir', formatDate(repo?.pushedAt ?? null)],
    ['Commit terbaru', repo?.latestCommit ? `${repo.latestCommit.sha} · ${repo.latestCommit.message}` : NOT_AVAILABLE],
  ];
  return (
    <section id="project" className="relative overflow-hidden px-4 pb-16 pt-32 md:px-6">
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <MatrixRain />
      </div>
      <div className="relative mx-auto max-w-6xl">
        <Breadcrumb />
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 font-mono text-xs tracking-[0.3em] text-electric"
        >
          MY PROJECT — NEXUS MONITORING RUMAH
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glitch mt-3 text-center font-display text-4xl font-black tracking-wider text-white md:text-6xl"
          data-text="NEXUS MONITORING RUMAH"
        >
          NEXUS <span className="text-neon glow-text">MONITORING RUMAH</span>
        </motion.h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#cfe9cf]">{PROJECT_QUOTE}</p>
        <p className="mt-4 max-w-3xl text-ash">{repo?.description ?? NOT_AVAILABLE}</p>

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-neon/50 px-3 py-1 font-mono text-xs text-neon">
          <span className="h-2 w-2 animate-pulse rounded-full bg-neon" aria-hidden="true" />
          {pillText}
        </div>

        <dl className="glass mt-8 grid gap-x-8 gap-y-3 rounded-lg p-5 font-mono text-xs sm:grid-cols-2 lg:grid-cols-3">
          {items.map(([k, v]) => (
            <div key={k} className="flex flex-col border-b border-neon/10 pb-2">
              <dt className="text-ash">{k}</dt>
              <dd className="break-words text-[#e6ffe6]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="neon-border inline-flex items-center gap-2 rounded border border-neon bg-neon/10 px-5 py-2.5 font-mono text-xs tracking-widest text-neon transition hover:bg-neon/20">
            <GitBranch size={14} /> Lihat Repository GitHub <ExternalLink size={12} />
          </a>
          <a href="#dokumentasi" className="inline-flex items-center gap-2 rounded border border-electric/60 px-5 py-2.5 font-mono text-xs tracking-widest text-electric transition hover:bg-electric/10">
            <BookOpen size={14} /> Pelajari Dokumentasi
          </a>
          <a href="/#contact" className="inline-flex items-center gap-2 rounded border border-white/30 px-5 py-2.5 font-mono text-xs tracking-widest text-white transition hover:border-neon hover:text-neon">
            <Mail size={14} /> Hubungi Saya
          </a>
        </div>
      </div>
    </section>
  );
}

function TableOfContents({ toc, active }: { toc: RenderedDoc['toc']; active: string }) {
  const ref = useRef<HTMLElement>(null);
  // Daftar isi punya gulir sendiri di desktop: jaga agar item aktif tetap terlihat tanpa menggeser halaman.
  useEffect(() => {
    const nav = ref.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!nav || !link || nav.scrollHeight <= nav.clientHeight) return;
    const n = nav.getBoundingClientRect();
    const l = link.getBoundingClientRect();
    if (l.top < n.top + 16 || l.bottom > n.bottom - 16) {
      nav.scrollTop += l.top - n.top - (nav.clientHeight - l.height) / 2;
    }
  }, [active]);

  return (
    <nav ref={ref} aria-label="Daftar isi dokumentasi" className="glass rounded-lg p-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <p className="mb-3 font-display text-xs tracking-[0.25em] text-electric">DAFTAR ISI</p>
      <ul className="space-y-1 font-mono text-xs">
        {toc.map((item) => (
          <li key={item.id} style={{ paddingLeft: `${(item.level - 2) * 12}px` }}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              className={`block truncate rounded px-2 py-1 transition hover:bg-neon/10 hover:text-neon ${active === item.id ? 'text-neon' : 'text-ash'}`}
              title={item.text}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Documentation({ state }: { state: DocState }) {
  // Judul markdown dirender sebagai HTML mentah, jadi efek glitch dipasang setelah dokumen tampil.
  useEffect(() => {
    if (state.status !== 'ok') return;
    document.querySelectorAll<HTMLElement>('.nexus-prose h1').forEach((h) => {
      h.classList.add('glitch');
      h.setAttribute('data-text', h.textContent ?? '');
    });
    scrollToInitialHash();
  }, [state]);
  const ids = useMemo(() => (state.status === 'ok' ? state.doc.toc.map((t) => t.id) : []), [state]);
  const active = useActiveHeading(ids);

  return (
    <section id="dokumentasi" className="scroll-mt-24 px-4 py-16 md:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-xs tracking-[0.3em] text-electric">// DOKUMENTASI</p>
        <h2 className="mt-2 font-display text-3xl tracking-wider text-white">README PROYEK</h2>
        <p className="mt-2 font-mono text-xs text-ash">
          Isi dokumentasi diambil dari README.md asli di repository GitHub.
        </p>

        {state.status === 'loading' && (
          <div className="glass mt-8 rounded-lg p-6 font-mono text-sm text-electric" role="status">
            $ loading documentation...<span className="cursor-blink ml-1" />
          </div>
        )}

        {state.status === 'error' && (
          <div className="glass mt-8 rounded-lg p-6 font-mono text-sm text-blood">
            $ error: dokumentasi belum dapat dimuat. Silakan baca langsung di{' '}
            <a href={`${REPO_URL}#readme`} target="_blank" rel="noopener noreferrer" className="underline">
              repository GitHub
            </a>
            .
          </div>
        )}

        {state.status === 'ok' && (
          <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
            <aside className="hidden lg:block">
              <TableOfContents toc={state.doc.toc} active={active} />
            </aside>
            <div className="lg:hidden">
              <details className="glass rounded-lg p-4">
                <summary className="cursor-pointer font-display text-xs tracking-[0.25em] text-electric">DAFTAR ISI</summary>
                <div className="mt-3">
                  <TableOfContents toc={state.doc.toc} active={active} />
                </div>
              </details>
            </div>
            <motion.article
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5 }}
              className="nexus-prose min-w-0"
              onClick={onDocClick}
              dangerouslySetInnerHTML={{ __html: state.doc.html }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

function BackToTop() {
  const visible = usePageVisible();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!visible || !show) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Kembali ke atas"
      className="glass neon-border fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full text-neon transition hover:bg-neon/10"
    >
      <ArrowUp size={18} />
    </button>
  );
}

export function NexusPage() {
  const state = useDocument();
  const repo = useProjectRepo();
  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-[#e6ffe6]" onClick={onAnchorClick}>
      <Header />
      <main>
        <ProjectSection repo={repo} />
        <Documentation state={state} />
      </main>
      <Footer />
      <BackToTop />
    </div>
  );
}
