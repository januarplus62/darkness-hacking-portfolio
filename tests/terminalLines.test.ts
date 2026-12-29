import { describe, expect, it } from 'vitest';
import { TERMINAL_LINES } from '../src/utils/terminalLines';

describe('kalimat terminal', () => {
  it('sama persis dengan spesifikasi WEB.md', () => {
    expect([...TERMINAL_LINES]).toEqual([
      'Ya betul, anonimos sih nongolin nama asli.',
      'Mendingan maen bekel aja deh',
      'Nama : Januar',
      'Suka sins, dan Logika',
      'Beragama Islam tapi masih KTP',
      'Hobi main catur',
      'Yang lainnya lu cari dewek',
    ]);
  });
});
