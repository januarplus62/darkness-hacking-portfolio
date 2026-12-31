// Layanan GitHub: mengambil profil, repository, README, dan kontribusi dengan cache.
// Data yang gagal diambil tidak pernah diisi dengan angka karangan; nilai tidak tersedia = null.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.mjs';
import { parseReadme } from './readme.mjs';
import { fetchContributions } from './contributions.mjs';

const API = 'https://api.github.com';

function headers(accept = 'application/vnd.github+json') {
  const h = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'darkness-hacking-portfolio',
  };
  if (config.githubToken) h.Authorization = `Bearer ${config.githubToken}`;
  return h;
}

async function ghJson(path) {
  const res = await fetch(`${API}${path}`, { headers: headers(), signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`GitHub ${path} -> HTTP ${res.status}`);
  return res.json();
}

async function ghText(path) {
  const res = await fetch(`${API}${path}`, {
    headers: headers('application/vnd.github.raw'),
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 404) return '';
  if (!res.ok) throw new Error(`GitHub ${path} -> HTTP ${res.status}`);
  return res.text();
}

const orNull = (v) => (v === undefined || v === null || v === '' ? null : v);

export function normalizeProfile(p) {
  return {
    login: p.login,
    name: orNull(p.name),
    avatarUrl: orNull(p.avatar_url),
    bio: orNull(p.bio),
    publicRepos: p.public_repos ?? null,
    followers: p.followers ?? null,
    following: p.following ?? null,
    profileUrl: p.html_url,
    createdAt: orNull(p.created_at),
  };
}

/** Daftar bahasa dari GitHub ({ Python: jumlahByte }) sebagai markdown; null bila tidak ada data. */
export function describeLanguages(languages) {
  const entries = Object.entries(languages ?? {}).filter(([, bytes]) => bytes > 0);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (!total) return null;
  const rows = entries
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => {
      const percent = Math.round((bytes / total) * 100);
      return `- ${name} (${percent < 1 ? '<1' : percent}%)`;
    });
  return `Bahasa kode menurut GitHub:\n\n${rows.join('\n')}`;
}

export function normalizeRepo(r, latestCommit, readme, languages) {
  const sections = parseReadme(readme);
  return {
    name: r.name,
    fullName: r.full_name,
    description: orNull(r.description),
    language: orNull(r.language),
    stars: r.stargazers_count ?? null,
    forks: r.forks_count ?? null,
    watchers: r.subscribers_count ?? r.watchers_count ?? null,
    openIssues: r.open_issues_count ?? null,
    createdAt: orNull(r.created_at),
    updatedAt: orNull(r.updated_at),
    pushedAt: orNull(r.pushed_at),
    topics: Array.isArray(r.topics) ? r.topics : [],
    license: r.license?.name ?? null,
    defaultBranch: orNull(r.default_branch),
    url: r.html_url,
    cloneUrl: r.clone_url ?? `${r.html_url}.git`,
    latestCommit,
    // README yang tidak menuliskan teknologinya dilengkapi dengan data bahasa dari GitHub.
    readme: { ...sections, technologies: sections.technologies ?? describeLanguages(languages) },
  };
}

async function fetchRepo(name) {
  const base = `/repos/${config.githubUser}/${name}`;
  const [repo, commits, readme, languages] = await Promise.all([
    ghJson(base),
    ghJson(`${base}/commits?per_page=1`).catch(() => []),
    ghText(`${base}/readme`).catch(() => ''),
    ghJson(`${base}/languages`).catch(() => null),
  ]);
  const c = Array.isArray(commits) ? commits[0] : null;
  const latestCommit = c
    ? {
        sha: c.sha.slice(0, 7),
        message: c.commit.message.split('\n')[0],
        date: c.commit.committer?.date ?? c.commit.author?.date ?? null,
        author: c.commit.author?.name ?? null,
        url: c.html_url,
      }
    : null;
  return normalizeRepo(repo, latestCommit, readme, languages);
}

// ---- cache ---------------------------------------------------------------

/** @type {{snapshot: any, inflight: Promise<any> | null}} */
const state = { snapshot: null, inflight: null };

async function loadCacheFile() {
  try {
    const raw = await readFile(config.cacheFile, 'utf8');
    state.snapshot = JSON.parse(raw);
  } catch {
    state.snapshot = null;
  }
}

async function saveCacheFile(snapshot) {
  await mkdir(dirname(fileURLToPath(config.cacheFile)), { recursive: true });
  await writeFile(config.cacheFile, JSON.stringify(snapshot, null, 2), 'utf8');
}

/** Menyinkronkan seluruh data. Bagian yang gagal memakai data cache terakhir yang tersimpan. */
export async function syncSnapshot() {
  const previous = state.snapshot;
  const errors = [];
  const repos = {};

  for (const name of config.repos) {
    try {
      repos[name] = await fetchRepo(name);
    } catch (err) {
      errors.push(err.message);
      repos[name] = previous?.repos?.[name] ?? null;
    }
  }

  let profile = null;
  try {
    profile = normalizeProfile(await ghJson(`/users/${config.githubUser}`));
  } catch (err) {
    errors.push(err.message);
    profile = previous?.profile ?? null;
  }

  let contributions = null;
  try {
    contributions = await fetchContributions({ user: config.githubUser, token: config.githubToken });
  } catch (err) {
    errors.push(err.message);
    contributions = previous?.contributions ?? null;
  }

  const sourceCount = config.repos.length + 2; // repo + profil + kontribusi
  const hasAnyData = Boolean(profile || contributions || Object.values(repos).some(Boolean));
  let status = 'live';
  if (!hasAnyData) status = 'offline';
  else if (errors.length >= sourceCount) status = 'cached';
  else if (errors.length > 0) status = 'partial';

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    status,
    errors,
    profile,
    repos,
    contributions,
  };
  state.snapshot = snapshot;
  try {
    await saveCacheFile(snapshot);
  } catch (err) {
    console.warn('Gagal menyimpan cache snapshot:', err.message);
  }
  return snapshot;
}

/** Mengembalikan snapshot; sinkronisasi ulang hanya jika cache sudah kedaluwarsa atau dipaksa. */
export async function getSnapshot({ force = false } = {}) {
  const age = state.snapshot ? Date.now() - Date.parse(state.snapshot.fetchedAt) : Infinity;
  if (!force && state.snapshot && age < config.cacheTtlMs) return state.snapshot;
  if (!state.inflight) {
    state.inflight = syncSnapshot().finally(() => {
      state.inflight = null;
    });
  }
  return state.inflight;
}

export async function initCache() {
  await loadCacheFile();
}

/** Metadata yang dikirim ke frontend. Token tidak pernah ikut dikirim. */
export function describeSnapshot(snapshot) {
  if (!snapshot) return { status: 'offline', lastSynchronized: null, cacheAgeSeconds: null, stale: true };
  const age = Math.max(0, Math.round((Date.now() - Date.parse(snapshot.fetchedAt)) / 1000));
  return {
    status: snapshot.status,
    lastSynchronized: snapshot.fetchedAt,
    cacheAgeSeconds: age,
    stale: age * 1000 > config.cacheTtlMs,
    contributionSource: snapshot.contributions?.source ?? null,
    authenticated: Boolean(config.githubToken),
    errors: snapshot.errors,
  };
}

export function resetForTests() {
  state.snapshot = null;
  state.inflight = null;
}
