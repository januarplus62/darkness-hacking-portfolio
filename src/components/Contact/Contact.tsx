import { ExternalLink, GitBranch } from 'lucide-react';

// Hanya kontak yang benar-benar tersedia. Tidak ada email atau nomor telepon yang dikarang.
const LINKS = [
  { label: 'GitHub Profile', href: 'https://github.com/januarplus62/', icon: GitBranch },
  { label: 'Repository: Nexus-Monitoring-Rumah', href: 'https://github.com/januarplus62/Nexus-Monitoring-Rumah', icon: ExternalLink },
  { label: 'Repository: nexus-security', href: 'https://github.com/januarplus62/nexus-security', icon: ExternalLink },
];

export function Contact() {
  return (
    <div className="glass rounded-lg p-6">
      <p className="mb-4 font-mono text-xs text-electric">$ cat contact.txt</p>
      <ul className="space-y-2 font-mono text-sm">
        {LINKS.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 flex-col gap-1 rounded border border-neon/15 px-4 py-3 text-[#e6ffe6] transition hover:border-neon hover:bg-neon/5 hover:text-neon hover:shadow-[0_0_14px_rgba(57,255,20,0.25)] sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <span className="flex min-w-0 items-start gap-3">
                <Icon size={15} className="mt-0.5 shrink-0 text-neon" aria-hidden="true" />
                {label}
              </span>
              <span className="min-w-0 break-all pl-7 text-xs text-ash transition group-hover:text-neon sm:pl-0 sm:text-right">{href.replace('https://', '')}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
