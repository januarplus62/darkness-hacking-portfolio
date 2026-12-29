import { describe, expect, it } from 'vitest';
import { cloneCommand, formatDate, formatNumber, orNA, NOT_AVAILABLE } from '../src/utils/format';

describe('format', () => {
  it('menampilkan Not Available untuk data kosong', () => {
    expect(formatNumber(null)).toBe(NOT_AVAILABLE);
    expect(formatDate(null)).toBe(NOT_AVAILABLE);
    expect(formatDate('bukan-tanggal')).toBe(NOT_AVAILABLE);
    expect(orNA('  ')).toBe(NOT_AVAILABLE);
  });
  it('memformat angka dan perintah clone', () => {
    expect(formatNumber(1234)).toBe('1,234');
    expect(cloneCommand('https://github.com/januarplus62/nexus-security.git', 'januarplus62/nexus-security')).toBe(
      'git clone https://github.com/januarplus62/nexus-security.git',
    );
  });
});
