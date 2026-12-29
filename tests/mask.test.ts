import { describe, expect, it } from 'vitest';
import { maskSensitive } from '../src/nexus/mask';

describe('penyamaran detail instalasi', () => {
  it('mengganti port dan path instalasi', () => {
    const src = "buka `http://127.0.0.1:8000/` dan `ssh -L 8000:127.0.0.1:8000 user@IP-SERVER`; cek `sudo ss -ltnp 'sport = :8000'`; `cd /opt/nexus-network/nexus && sudo bash /opt/nexus-network/nexus/setup.sh`";
    const out = maskSensitive(src);
    expect(out).not.toMatch(/8000/);
    expect(out).not.toMatch(/\/opt\/nexus-network/);
    expect(out).toContain('127.0.0.1:[PORT]');
    expect(out).toContain('[FOLDER-NEXUS]/setup.sh');
  });
  it('tidak mengubah angka lain yang bukan port 8000', () => {
    expect(maskSensitive('versi 18000 dan 80 tetap')).toBe('versi 18000 dan 80 tetap');
  });
});
