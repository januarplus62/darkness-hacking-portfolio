import { describe, expect, it } from 'vitest';
import { parseReadme, findSection } from '../server/services/readme.mjs';
import { parsePublicContributions, parseGraphqlCalendar } from '../server/services/contributions.mjs';
import { createRefreshLimiter } from '../server/middleware/rateLimit.mjs';

const README = `# NEXUS

Intro paragraf pertama.

## Fitur
- Satu
- Dua

## Tutorial instalasi
\`\`\`bash
## bukan heading
\`\`\`

### Sub langkah
Isi sub.

## Teknologi
- Python
`;

describe('README parser', () => {
  it('mengambil overview, fitur, instalasi, dan teknologi dari README', () => {
    const r = parseReadme(README);
    expect(r.overview).toBe('Intro paragraf pertama.');
    expect(r.features).toBe('- Satu\n- Dua');
    expect(r.installation).toContain('## bukan heading');
    expect(r.installation).toContain('Sub langkah');
    expect(r.technologies).toBe('- Python');
  });
  it('mengembalikan null untuk bagian yang tidak ada (tidak mengarang)', () => {
    const r = parseReadme('# Hanya judul\n\n## Lain\nx');
    expect(r.features).toBeNull();
    expect(r.installation).toBeNull();
    expect(r.technologies).toBeNull();
  });
  it('findSection menangani README kosong', () => {
    expect(parseReadme('')).toEqual({ overview: null, features: null, installation: null, technologies: null });
    expect(findSection('', /fitur/i)).toBeNull();
  });
});

describe('kontribusi', () => {
  const html = `
    <td data-date="2026-01-01" id="d0" data-level="0" class="ContributionCalendar-day"></td>
    <td data-date="2026-01-02" id="d1" data-level="3" class="ContributionCalendar-day"></td>
    <tool-tip for="d0">No contributions on January 1st.</tool-tip>
    <tool-tip for="d1">12 contributions on January 2nd.</tool-tip>`;
  it('membaca halaman publik: hitungan dan level dari tooltip', () => {
    const r = parsePublicContributions(html);
    expect(r.total).toBe(12);
    expect(r.days).toEqual([
      { date: '2026-01-01', count: 0, level: 0 },
      { date: '2026-01-02', count: 12, level: 3 },
    ]);
  });
  it('gagal jelas jika tabel tidak ada', () => {
    expect(() => parsePublicContributions('<html></html>')).toThrow();
  });
  it('membaca respons GraphQL', () => {
    const json = {
      data: {
        user: {
          contributionsCollection: {
            contributionCalendar: {
              totalContributions: 5,
              weeks: [{ contributionDays: [{ date: '2026-02-01', contributionCount: 5, contributionLevel: 'THIRD_QUARTILE' }] }],
            },
          },
        },
      },
    };
    expect(parseGraphqlCalendar(json)).toEqual({ total: 5, days: [{ date: '2026-02-01', count: 5, level: 3 }] });
  });
});

describe('rate limiter refresh', () => {
  it('menolak permintaan dalam masa cooldown', () => {
    let t = 1000;
    const lim = createRefreshLimiter(60000, () => t);
    expect(lim.check().allowed).toBe(true);
    t += 10000;
    const blocked = lim.check();
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(50);
    t += 60000;
    expect(lim.check().allowed).toBe(true);
  });
});
