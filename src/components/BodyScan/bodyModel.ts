/** Model tubuh prosedural: tumpukan kontur elips (satuan meter, y ke atas, z ke depan). Tidak memakai data orang nyata. */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}
export type Limb = 'core' | 'legL' | 'legR' | 'armL' | 'armR';

export interface Ring {
  limb: Limb;
  center: Vec3;
  rx: number;
  rz: number;
}

/** Bagian yang dicocokkan, dari atas ke bawah. `until` = tinggi garis pindai saat bagian selesai. */
export const REGIONS = [
  { label: 'KEPALA', until: 1.58 },
  { label: 'BAHU', until: 1.38 },
  { label: 'DADA', until: 1.2 },
  { label: 'PINGGUL', until: 0.88 },
  { label: 'LUTUT', until: 0.44 },
  { label: 'KAKI', until: 0 },
] as const;

export const BODY_HEIGHT = 1.84;
const HIP_Y = 0.9;
const KNEE_Y = 0.49;
const SHOULDER_Y = 1.43;
const ELBOW_Y = 1.14;

/** [y, pusat x, pusat z, jari-jari x, jari-jari z] */
type Profile = [number, number, number, number, number][];

const TORSO: Profile = [
  [0.86, 0, 0, 0.13, 0.09],
  [0.95, 0, -0.01, 0.17, 0.115],
  [1.1, 0, 0, 0.135, 0.092],
  [1.24, 0, 0.005, 0.152, 0.108],
  [1.36, 0, 0.005, 0.176, 0.12],
  [1.44, 0, -0.005, 0.178, 0.102],
  [1.49, 0, -0.012, 0.135, 0.08],
  [1.53, 0, -0.01, 0.075, 0.064],
  [1.58, 0, 0, 0.054, 0.057],
];
const HEAD: Profile = [
  [1.595, 0, 0.012, 0.05, 0.062],
  [1.635, 0, 0.018, 0.063, 0.083],
  [1.7, 0, 0.012, 0.076, 0.096],
  [1.76, 0, 0.004, 0.079, 0.099],
  [1.805, 0, 0, 0.066, 0.083],
  [1.832, 0, 0, 0.038, 0.048],
  [1.84, 0, 0, 0.012, 0.015],
];
const LEG: Profile = [
  [0.02, 0.1, 0.055, 0.044, 0.118],
  [0.05, 0.1, 0.035, 0.041, 0.09],
  [0.09, 0.099, 0.002, 0.035, 0.046],
  [0.2, 0.098, -0.004, 0.038, 0.043],
  [0.36, 0.097, -0.014, 0.053, 0.06],
  [0.49, 0.095, 0.002, 0.052, 0.056],
  [0.7, 0.092, 0.004, 0.073, 0.082],
  [0.88, 0.088, 0, 0.084, 0.094],
];
const ARM: Profile = [
  [0.7, 0.3, 0.012, 0.012, 0.02],
  [0.76, 0.298, 0.01, 0.019, 0.036],
  [0.83, 0.29, 0.005, 0.021, 0.038],
  [0.89, 0.283, 0, 0.024, 0.027],
  [1.05, 0.26, 0, 0.037, 0.039],
  [1.14, 0.245, 0, 0.036, 0.038],
  [1.3, 0.222, 0, 0.045, 0.048],
  [1.42, 0.203, 0, 0.05, 0.055],
  [1.475, 0.182, 0, 0.032, 0.038],
];

const at = (p: Profile, i: number) => p[Math.max(0, Math.min(p.length - 1, i))]!;

/** Interpolasi Catmull-Rom supaya kontur di antara titik profil tetap halus. */
function sample(profile: Profile, y: number): Profile[number] {
  let i = 0;
  while (i < profile.length - 2 && y > at(profile, i + 1)[0]) i++;
  const [a, b, c, d] = [at(profile, i - 1), at(profile, i), at(profile, i + 1), at(profile, i + 2)];
  const t = Math.max(0, Math.min(1, (y - b[0]) / (c[0] - b[0])));
  const mix = (k: 1 | 2 | 3 | 4) =>
    0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
  return [y, mix(1), mix(2), Math.max(0.004, mix(3)), Math.max(0.004, mix(4))];
}

/** Membangun kontur dengan jarak antar-irisan `step` meter. */
export function buildBody(step: number): Ring[] {
  const rings: Ring[] = [];
  const add = (profile: Profile, limb: Limb, side: 1 | -1) => {
    const from = at(profile, 0)[0];
    const to = at(profile, profile.length - 1)[0];
    const count = Math.max(2, Math.round((to - from) / step));
    for (let n = 0; n <= count; n++) {
      const [y, x, z, rx, rz] = sample(profile, from + ((to - from) * n) / count);
      rings.push({ limb, center: { x: x * side, y, z }, rx, rz });
    }
  };
  add(TORSO, 'core', 1);
  add(HEAD, 'core', 1);
  add(LEG, 'legL', -1);
  add(LEG, 'legR', 1);
  add(ARM, 'armL', -1);
  add(ARM, 'armR', 1);
  return rings;
}

function bend(p: Vec3, pivotY: number, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const dy = p.y - pivotY;
  return { x: p.x, y: pivotY + dy * c + p.z * s, z: p.z * c - dy * s };
}

/** Menggerakkan titik sesuai fase langkah (radian). Lengan berayun berlawanan dengan kaki di sisi yang sama. */
export function pose(p: Vec3, limb: Limb, phase: number): Vec3 {
  if (limb === 'core') return p;
  const swing = Math.sin(phase) * (limb === 'legL' || limb === 'armR' ? 1 : -1);
  if (limb === 'legL' || limb === 'legR') {
    // Lutut menekuk ke belakang saat kaki terayun maju.
    const lift = Math.max(0, Math.cos(phase) * (limb === 'legL' ? 1 : -1));
    const shin = p.y < KNEE_Y ? bend(p, KNEE_Y, -0.55 * lift) : p;
    return bend(shin, HIP_Y, 0.3 * swing);
  }
  const forearm = p.y < ELBOW_Y ? bend(p, ELBOW_Y, 0.3 + 0.12 * swing) : p;
  return bend(forearm, SHOULDER_Y, 0.3 * swing);
}

/** Memutar titik pada sumbu tegak: inilah putaran horizontal 360°. */
export function rotateY(p: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: p.x * c + p.z * s, y: p.y, z: p.z * c - p.x * s };
}

/** Jumlah bagian yang sudah selesai dicocokkan untuk tinggi garis pindai tertentu. */
export function matchedCount(scanY: number): number {
  return REGIONS.filter((r) => scanY <= r.until).length;
}

const joint = (x: number, y: number, limb: Limb) => ({ p: { x, y, z: 0 }, limb });
const side = (s: 1 | -1, arm: Limb, leg: Limb) => [
  [joint(0, 1.5, 'core'), joint(0.19 * s, SHOULDER_Y, arm), joint(0.245 * s, ELBOW_Y, arm), joint(0.283 * s, 0.88, arm)],
  [joint(0, 0.96, 'core'), joint(0.09 * s, HIP_Y, leg), joint(0.095 * s, KNEE_Y, leg), joint(0.099 * s, 0.09, leg)],
];
/** Rantai sendi yang mengikuti gerakan; tiap sendi menjadi titik pencocokan. */
export const SKELETON = [
  [joint(0, 1.74, 'core'), joint(0, 1.5, 'core'), joint(0, 1.2, 'core'), joint(0, 0.96, 'core')],
  ...side(-1, 'armL', 'legL'),
  ...side(1, 'armR', 'legR'),
];
