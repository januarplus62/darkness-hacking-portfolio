import { describe, expect, it } from 'vitest';
import { resolveHref } from '../src/nexus/markdown';

describe('resolveHref', () => {
  it('mempertahankan tautan email', () => {
    expect(resolveHref('mailto:a@example.com')).toEqual({ href: 'mailto:a@example.com', newTab: false });
  });
  it('mengarahkan jangkar ke id dokumen', () => {
    expect(resolveHref('#lisensi')).toEqual({ href: '#doc-lisensi', newTab: false });
  });
  it('mengarahkan path relatif ke repository dan membiarkan URL penuh', () => {
    expect(resolveHref('./docs/A.md').href).toBe('https://github.com/januarplus62/Nexus-Monitoring-Rumah/blob/main/docs/A.md');
    expect(resolveHref('https://example.com/')).toEqual({ href: 'https://example.com/', newTab: true });
  });
});
