import { useEffect } from 'react';
import { Navbar, SECTION_IDS } from './components/Navbar/Navbar';
import { SoundProvider } from './components/Sound/SoundContext';
import { Hero } from './components/Hero/Hero';
import { Profile } from './components/Profile/Profile';
import { RepositoryCard } from './components/RepositoryCard/RepositoryCard';
import { ContributionGraph } from './components/ContributionGraph/ContributionGraph';
import { Contact } from './components/Contact/Contact';
import { Footer } from './components/Footer/Footer';
import { MatrixRain } from './components/MatrixRain/MatrixRain';
import { GlitchText } from './components/Glitch/GlitchText';
import { useActiveSection } from './hooks/useActiveSection';
import { useGithub } from './hooks/useGithub';
import { NOT_AVAILABLE } from './utils/format';
import { scrollToInitialHash } from './utils/scrollToAnchor';

const INTERESTS = ['Programming', 'Logic', 'Chess', 'Cybersecurity', 'Technology'];
const PROJECT_NAMES = ['Nexus-Monitoring-Rumah', 'nexus-security'] as const;

function Heading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-10">
      <p className="font-mono text-xs tracking-[0.3em] text-electric">{kicker}</p>
      <h2 className="mt-2 font-display text-3xl tracking-wider text-white md:text-4xl">
        <GlitchText text={title} as="span" />
      </h2>
      <div className="mt-3 h-px w-24 bg-gradient-to-r from-neon to-transparent" />
    </div>
  );
}

/** Blok WHO AM I dengan gaya terminal Linux dan efek hover pada tiap informasi. */
function WhoAmI() {
  const rows: [string, string][] = [
    ['Name', 'Januar'],
    ['Interest', 'Sins and Logic'],
    ['Hobby', 'Chess'],
    ['Personality', 'Anonymous Identity'],
    ['Motto', '"Yang lainnya lu cari dewek"'],
  ];
  return (
    <div className="glass neon-border rounded-lg p-5 font-mono text-sm">
      <p className="text-electric">$ whoami</p>
      <p className="mb-4 text-neon">januar</p>
      <p className="text-electric">$ cat profile.txt</p>
      <ul className="mb-4 space-y-1 py-1">
        {rows.map(([k, v]) => (
          <li key={k} className="rounded px-2 py-1 transition hover:bg-neon/10 hover:text-neon hover:shadow-[inset_2px_0_0_#39ff14]">
            <span className="text-ash">{k}:</span> {v}
          </li>
        ))}
      </ul>
      <p className="text-electric">$ ./identity.sh</p>
      <p className="mt-1 text-neon">
        identity verified<span className="cursor-blink ml-1" />
      </p>
    </div>
  );
}

function Shell() {
  const active = useActiveSection(SECTION_IDS);
  const gh = useGithub();
  const snap = gh.snapshot;
  const contributionMeta = snap?.meta ?? null;
  useEffect(() => scrollToInitialHash(), []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-[#e6ffe6]">
      <Navbar active={active} />
      <main>
        <Hero />

        <section id="about" className="relative overflow-hidden px-4 py-24 md:px-6">
          <div className="mx-auto max-w-6xl">
            <Heading kicker="// 01 ABOUT" title="ABOUT ME" />
            <div className="grid gap-8 md:grid-cols-2">
              <div className="space-y-4 text-[#cfe9cf]">
                <p>
                  Saya Januar. Saya suka dunia programming, logika, dan keamanan siber. Saya membangun sistem sendiri, dari
                  monitoring jaringan rumah sampai akses SSH yang aman, dan mendokumentasikannya di GitHub.
                </p>
                <p className="text-ash">Identitas saya sengaja anonim di tampilan ini. Yang tampil hanyalah karya yang bisa dicek di GitHub.</p>
              </div>
              <div>
                <h3 className="mb-3 font-display text-sm tracking-[0.25em] text-electric">MY INTEREST</h3>
                <ul className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {INTERESTS.map((i) => (
                    <li key={i} className="glass rounded px-3 py-2 transition hover:text-neon hover:shadow-[0_0_12px_rgba(57,255,20,0.3)]">
                      $ {i.toLowerCase()}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              <WhoAmI />
              <div>
                <h3 className="mb-3 font-display text-sm tracking-[0.25em] text-electric">GITHUB PROFILE</h3>
                <Profile profile={snap?.profile ?? null} loading={gh.loading} error={gh.error} />
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="relative overflow-hidden px-4 py-24 md:px-6">
          <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
            <MatrixRain />
          </div>
          <div className="relative mx-auto max-w-6xl">
            <Heading kicker="// 02 PROJECTS" title="MY PROJECTS" />
            <div className="grid gap-6 md:grid-cols-2">
              {PROJECT_NAMES.map((name) => (
                <RepositoryCard key={name} repo={snap?.repos[name] ?? null} loading={gh.loading} />
              ))}
            </div>
            <p className="mt-4 font-mono text-[11px] text-ash">
              Klik kartu untuk detail lengkap. Data dibaca dari GitHub API dan README asli. Nilai yang tidak tersedia ditulis {NOT_AVAILABLE}.
            </p>
            <a
              href="/nexus-monitoring-rumah/"
              className="mt-6 inline-flex items-center gap-2 rounded border border-neon/60 px-5 py-2.5 font-mono text-xs tracking-widest text-neon transition hover:bg-neon/10"
            >
              HALAMAN NEXUS MONITORING RUMAH →
            </a>
          </div>
        </section>

        <section id="contributions" className="relative overflow-hidden px-4 py-24 md:px-6">
          <div className="mx-auto max-w-6xl">
            <Heading kicker="// 03 GITHUB ACTIVITY" title="GITHUB CONTRIBUTION MATRIX" />
            <ContributionGraph
              contributions={snap?.contributions ?? null}
              meta={contributionMeta}
              loading={gh.loading}
              refreshing={gh.refreshing}
              cooldownSeconds={gh.cooldownSeconds}
              error={gh.error}
              onRefresh={gh.refresh}
            />
          </div>
        </section>

        <section id="contact" className="relative px-4 py-24 md:px-6">
          <div className="mx-auto max-w-6xl">
            <Heading kicker="// 04 CONTACT" title="CONTACT" />
            <Contact />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <SoundProvider>
      <Shell />
    </SoundProvider>
  );
}
