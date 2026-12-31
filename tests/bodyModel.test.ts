import { describe, expect, it } from 'vitest';
import { BODY_HEIGHT, REGIONS, buildBody, matchedCount, pose, rotateY } from '../src/components/BodyScan/bodyModel';

describe('bodyModel', () => {
  it('membangun kontur yang valid dan simetris kiri-kanan', () => {
    const rings = buildBody(0.03);
    expect(rings.every((r) => r.rx > 0 && r.rz > 0 && r.center.y >= 0 && r.center.y <= BODY_HEIGHT)).toBe(true);
    const sumX = rings.reduce((sum, r) => sum + r.center.x, 0);
    expect(sumX).toBeCloseTo(0);
  });
  it('kembali ke posisi semula setelah putaran 360 derajat dan satu siklus langkah', () => {
    const p = { x: 0.1, y: 0.2, z: 0.05 };
    const turned = rotateY(p, Math.PI * 2);
    expect(turned.x).toBeCloseTo(p.x);
    expect(turned.z).toBeCloseTo(p.z);
    expect(pose(p, 'legR', Math.PI * 2 + 1).z).toBeCloseTo(pose(p, 'legR', 1).z);
  });
  it('mencocokkan bagian berurutan dari kepala sampai kaki', () => {
    expect(matchedCount(BODY_HEIGHT)).toBe(0);
    expect(matchedCount(1.5)).toBe(1);
    expect(matchedCount(0)).toBe(REGIONS.length);
  });
});
