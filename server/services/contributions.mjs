// Kalender kontribusi GitHub yang nyata.
// - Dengan GITHUB_TOKEN: GitHub GraphQL API (contributionCalendar), token hanya ada di backend.
// - Tanpa token: halaman kontribusi publik milik akun yang sama (data yang sama dengan profil GitHub).

const GRAPHQL_URL = 'https://api.github.com/graphql';
const PUBLIC_URL = (user) => `https://github.com/users/${encodeURIComponent(user)}/contributions`;

const CALENDAR_QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVEL_MAP = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

/** Mengubah respons GraphQL menjadi daftar hari. */
export function parseGraphqlCalendar(json) {
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error('Kalender kontribusi tidak ditemukan pada respons GraphQL');
  const days = cal.weeks.flatMap((w) =>
    w.contributionDays.map((d) => ({
      date: d.date,
      count: d.contributionCount,
      level: LEVEL_MAP[d.contributionLevel] ?? 0,
    })),
  );
  return { total: cal.totalContributions, days };
}

/** Membaca tabel kontribusi dari HTML publik GitHub (td.ContributionCalendar-day + tooltip). */
export function parsePublicContributions(html) {
  const tooltips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    tooltips.set(m[1], m[2]);
  }
  const days = [];
  for (const m of html.matchAll(/<td\b[^>]*>/g)) {
    const tag = m[0];
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1];
    if (!date) continue;
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/data-level="(\d)"/.exec(tag)?.[1] ?? 0);
    const label = tooltips.get(id) ?? '';
    const cm = /^(\d[\d,]*) contributions? on/.exec(label);
    const count = cm ? Number(cm[1].replace(/,/g, '')) : 0;
    days.push({ date, count, level });
  }
  if (days.length === 0) throw new Error('Tabel kontribusi tidak ditemukan pada halaman publik');
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  const total = days.reduce((sum, d) => sum + d.count, 0);
  return { total, days };
}

/** Mengambil kalender kontribusi; mengembalikan { source, total, days }. */
export async function fetchContributions({ user, token, fetchImpl = fetch, timeoutMs = 15000 }) {
  const signal = AbortSignal.timeout(timeoutMs);
  if (token) {
    const res = await fetchImpl(GRAPHQL_URL, {
      method: 'POST',
      signal,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'darkness-hacking-portfolio',
      },
      body: JSON.stringify({ query: CALENDAR_QUERY, variables: { login: user } }),
    });
    if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors?.length) throw new Error(`GitHub GraphQL: ${json.errors[0].message}`);
    return { source: 'graphql', ...parseGraphqlCalendar(json) };
  }
  const res = await fetchImpl(PUBLIC_URL(user), {
    signal,
    headers: { 'X-Requested-With': 'XMLHttpRequest', 'User-Agent': 'darkness-hacking-portfolio' },
  });
  if (!res.ok) throw new Error(`Halaman kontribusi publik HTTP ${res.status}`);
  return { source: 'public-html', ...parsePublicContributions(await res.text()) };
}
