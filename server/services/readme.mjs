// Mengambil bagian README asli (overview, fitur, instalasi, teknologi) tanpa mengarang isi.

const MAX_SECTION = 6000;

/** Memecah markdown menjadi bagian berdasarkan heading. */
export function splitSections(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const sections = [];
  let current = { level: 0, title: '', body: [] };
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    const m = !inFence && /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (m) {
      sections.push(current);
      current = { level: m[1].length, title: m[2].trim(), body: [] };
    } else {
      current.body.push(line);
    }
  }
  sections.push(current);
  return sections.map((s) => ({ ...s, text: s.body.join('\n').trim() }));
}

/** Mengambil body sebuah heading yang judulnya cocok pola, sampai heading setara berikutnya. */
export function findSection(markdown, pattern) {
  const sections = splitSections(markdown);
  const idx = sections.findIndex((s) => s.level > 0 && pattern.test(s.title));
  if (idx === -1) return null;
  const { level } = sections[idx];
  const parts = [sections[idx].text];
  for (let i = idx + 1; i < sections.length; i++) {
    if (sections[i].level <= level) break;
    parts.push(`### ${sections[i].title}\n${sections[i].text}`.trim());
  }
  const text = parts.filter(Boolean).join('\n\n').trim();
  if (!text) return null;
  return text.length > MAX_SECTION ? `${text.slice(0, MAX_SECTION)}\n…` : text;
}

/** Mengambil paragraf berlabel tebal, misalnya "**Teknologi:** Python · FastAPI", di luar blok kode. */
export function findLabeled(markdown, pattern) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i])) inFence = !inFence;
    const m = !inFence && /^\s*\*\*([^*]+?)(?::\*\*|\*\*\s*:)\s*(.*)$/.exec(lines[i]);
    if (!m || !pattern.test(m[1].trim())) continue;
    const parts = [m[2]];
    for (let j = i + 1; j < lines.length && !/^\s*($|```|#|>|[-*]\s|\*\*)/.test(lines[j]); j++) parts.push(lines[j].trim());
    const text = parts.join(' ').trim();
    if (text) return text.length > MAX_SECTION ? `${text.slice(0, MAX_SECTION)}…` : text;
  }
  return null;
}

/** Overview: paragraf pertama sebelum heading pertama, tanpa gambar dan HTML. */
export function extractOverview(markdown) {
  const sections = splitSections(markdown);
  // Intro = isi di bawah judul H1 (atau sebelum heading pertama) sampai heading level 2 berikutnya.
  const intro = sections.find((s) => s.level <= 1 && s.text)?.text ?? '';
  const cleaned = intro
    .split('\n')
    .filter((l) => !/^\s*!\[/.test(l) && !/^\s*<[^>]+>\s*$/.test(l) && !/^\s*$/.test(l))
    .join('\n')
    .trim();
  const paragraphs = cleaned.split(/\n\s*\n/).filter((p) => p.trim()).slice(0, 4);
  const text = paragraphs.join('\n\n').trim();
  if (!text) return null;
  return text.length > MAX_SECTION ? `${text.slice(0, MAX_SECTION)}…` : text;
}

const PATTERNS = {
  features: /fitur|features?|highlights?/i,
  installation: /instal|install|tutorial|getting started|quick ?start|setup|penginstal|cara (menjalankan|memasang)/i,
  technologies: /teknologi|technolog|tech stack|stack|dependencies|tools used/i,
};

const TECH_LABEL = /^(teknologi|technolog(y|ies)|tech stack|stack)( yang (dipakai|digunakan)| used)?$/i;

/** Mengembalikan overview, features, installation, technologies. Nilai yang tidak ada = null. */
export function parseReadme(markdown) {
  if (!markdown || !markdown.trim()) {
    return { overview: null, features: null, installation: null, technologies: null };
  }
  return {
    overview: extractOverview(markdown),
    features: findSection(markdown, PATTERNS.features),
    installation: findSection(markdown, PATTERNS.installation),
    technologies: findSection(markdown, PATTERNS.technologies) ?? findLabeled(markdown, TECH_LABEL),
  };
}
