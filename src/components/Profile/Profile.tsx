import { motion } from 'framer-motion';
import { ExternalLink, GitBranch } from 'lucide-react';
import type { GithubProfile } from '../../types/github';
import { formatDate, formatNumber, orNA } from '../../utils/format';

const INFO_LINES: { key: string; label: string; value: (p: GithubProfile) => string }[] = [
  { key: 'name', label: 'Name', value: (p) => orNA(p.name) },
  { key: 'username', label: 'Username', value: (p) => p.login },
  { key: 'bio', label: 'Bio', value: (p) => orNA(p.bio) },
  { key: 'repos', label: 'Public repositories', value: (p) => formatNumber(p.publicRepos) },
  { key: 'followers', label: 'Followers', value: (p) => formatNumber(p.followers) },
  { key: 'following', label: 'Following', value: (p) => formatNumber(p.following) },
  { key: 'joined', label: 'Account created', value: (p) => formatDate(p.createdAt) },
];

export function Profile({ profile, loading, error }: { profile: GithubProfile | null; loading: boolean; error: string | null }) {
  if (loading && !profile) {
    return (
      <div className="glass rounded-lg p-6 font-mono text-sm text-electric" role="status">
        <span className="animate-pulse">$ fetching github profile...</span>
      </div>
    );
  }
  if (!profile) {
    return (
      <div className="glass rounded-lg p-6 font-mono text-sm text-blood">
        $ error: profil GitHub tidak tersedia{error ? ` (${error})` : ''}. Coba lagi nanti.
      </div>
    );
  }
  return (
    <div className="grid gap-6 md:grid-cols-[220px,1fr]">
      <div className="glass neon-border flex flex-col items-center gap-3 rounded-lg p-5">
        {profile.avatarUrl ? (
          <img src={profile.avatarUrl} alt={`Avatar ${profile.login}`} width={140} height={140} loading="lazy" className="h-36 w-36 rounded-full border border-neon/50 object-cover" />
        ) : (
          <div className="flex h-36 w-36 items-center justify-center rounded-full border border-neon/40 font-mono text-xs text-ash">Not Available</div>
        )}
        <a href={profile.profileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-mono text-xs text-electric hover:underline">
          <GitBranch size={13} /> @{profile.login} <ExternalLink size={11} />
        </a>
      </div>
      <div className="glass rounded-lg p-5 font-mono text-sm">
        <div className="mb-3 text-ash">$ cat github_profile.json</div>
        <ul className="space-y-1">
          {INFO_LINES.map((line, i) => (
            <motion.li
              key={line.key}
              initial={{ opacity: 0, x: -6 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="group flex flex-wrap justify-between gap-2 rounded px-2 py-1.5 transition hover:bg-neon/10 hover:shadow-[inset_2px_0_0_#39ff14]"
            >
              <span className="text-ash">{line.label}:</span>
              <span className="text-neon transition group-hover:glow-text">{line.value(profile)}</span>
            </motion.li>
          ))}
        </ul>
        {error && <p className="mt-3 text-xs text-blood">Sinkronisasi terakhir gagal: {error}. Menampilkan data tersimpan.</p>}
      </div>
    </div>
  );
}
