import { E, bar as B, SIX, clamp, lerp, norm, sstep, hash, last, kick, springs, wander } from '../engine/anim.js';
import { sprite, text, typing, shown, spread } from '../ui/pix.js';
import { SHOTS } from '../data/shots.js';
import { PAUSE, TAPE } from '../ui/light.js';
import { flicker } from '../ui/hurt.js';
import {
  CLAY,
  GROUND,
  about,
  then,
  turned,
  clay,
  heart,
  flame,
  egg,
  pan,
  ball,
  cook,
  vine,
  trap,
  button,
  puff,
  fat,
} from '../ui/clay.js';
import { stand } from '../ui/type.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { grasp, tip } from '../ui/crumple.js';
import { see } from './m2.js';
import { LIFE as BEFORE } from './m5.js';

export const START = B(167),
  when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

export const TOSSED = 2,
  LANDS = 12,
  FIRST = 20,
  CLAP = 28,
  SLIPS = 36,
  TUNE = 64,
  SERVED = 84,
  LIFTED = 92,
  BITES = 100,
  SPAT = 108,
  CATCH = 128,
  BRAKE = 137,
  HELP = 148,
  THROWN = 150,
  SNOW = 192,
  END = 208;
export const HEALS = [153, 155.4, 157.4, 159, 160.3, 161.4, 162.3, 163, 163.6, 164.2, 164.2, 164.2],
  FULL = 166;

export const shot = (s) => Math.floor(s + 1e-4);

const at_ = (L, s) => {
  if (s <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++)
    if (s < L[i][0]) return lerp(L[i - 1][1], L[i][1], (s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
  return L.at(-1)[1];
};
const RUN = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.44 - BRAKE,
  speed = (s) => (s < BRAKE || s >= HELP ? 1 : at_(RUN, clamp((s - BRAKE) / HELD)));
const TAPED = (() => {
  const a = [0];
  for (let i = 1; i <= 240; i++)
    a.push(a[i - 1] + (speed(BRAKE + ((i - 0.5) / 240) * (HELP - BRAKE)) * (HELP - BRAKE)) / 240);
  return a;
})();
export const taped = (s) => {
    if (s < BRAKE) return s;
    const u = norm(s, BRAKE, HELP) * 240,
      i = Math.min(239, Math.floor(u));
    return BRAKE + lerp(TAPED[i], TAPED[i + 1], u - i) + Math.max(0, s - HELP);
  },
  slowed = (s) => 1 - speed(s);

export const PANS = [-205, 0, 205],
  HOB = [-46, -148];

export const TOSSES = [
  [2, 0],
  [10, 2],
  [18, 2],
  [26, 2],
  [34, 2],
  [42, 2],
  [50, 2],
  [58, 2],
  [66, 1],
  [74, 2],
  [106, 1],
  [110, 1],
  [114, 1],
  [118, 1],
  [122, 2],
  [126, 3],
  [130, 3],
  [133, 3],
];

const JERK = { '-2': [-7, -3], '-1': [-9, -5], 0: [17, 15], 1: [13, 9], 2: [5, 3], 3: [-2, -1] };
export const jerked = (p) => {
  for (const [z] of TOSSES) {
    const j = JERK[p - z];
    if (j) return j;
  }
  return [0, 0];
};

export const HERE = [0, -17, 40];
export const heartAt = (p) => {
  if (p < TOSSED) return [0, HOB[0] - 7 - jerked(p)[1], HOB[1]];
  if (p >= LANDS) return HERE;
  const u = (p - TOSSED) / (LANDS - TOSSED);
  return [
    10 * Math.sin(u * 3.1),
    lerp(HOB[0] - 20, HERE[1], u) - 4 * 250 * u * (1 - u),
    lerp(HOB[1], HERE[2], u) + 4 * 330 * u * (1 - u),
  ];
};

export const FROM = { L: [-0.9, -0.42, 0.1], U: [0, -0.995, 0.1], R: [0.9, -0.42, 0.1] };

export const BLOWS = [
  [FIRST, 'U'],
  [CLAP + 1, 'U'],
  [44, 'L'],
  [52, 'R'],
  [60, 'L', 'y'],
  [68, 'U'],
  [76, 'L', 'y'],
  [112, 'U'],
  [114, 'L'],
  [116, 'R'],
  [118, 'U'],
  [120, 'L'],
  [122, 'R'],
  [124, 'U', 'g'],
];

export const HURTS = [FIRST, 60, BITES];
const REACH = 47,
  OTHER = { L: 'R', R: 'L', U: 'U' },
  FLIES = 9;
const flat = (a, b, c, u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * u * (1 - u) * b[i] + u * u * c[i]);

export function aimed([s, from, what], p) {
  const u = (p - (s - FLIES)) / FLIES;
  if (u < 0 || p > s) return null;
  const d = FROM[from],
    k = from === 'L' ? 0 : from === 'R' ? 2 : 1,
    a = [PANS[k] - 12, HOB[0] - 16, HOB[1]],
    near = s === FIRST ? 16 : s === CLAP + 1 ? 22 : REACH,
    c = HERE.map((v, i) => v + d[i] * near),
    b = c.map((v, i) => v + d[i] * (from === 'U' ? 300 : 215));
  b[2] = lerp(c[2], a[2], 0.35);
  if (what !== 'y' || p < s - 3) return { at: flat(a, b, c, what === 'y' ? Math.min(u, 0.8) : u), from: d };
  const e = FROM[OTHER[from]],
    way = [
      [d[0] * 84, HERE[1] + d[1] * 84, HERE[2]],
      [0, HERE[1] - 104, HERE[2] + 8],
      [e[0] * 86, HERE[1] + e[1] * 86, HERE[2]],
      HERE.map((v, i) => v + e[i] * (s === 60 ? 20 : REACH)),
    ],
    i = p - (s - 3);
  return { at: way[i], from: e, hand: i < 3 };
}

export const RAIN = TOSSES.flatMap(([z, n], i) =>
  PANS.flatMap((x, k) =>
    Array.from({ length: n }, (_, j) => {
      const h = (a) => hash(i * 13.7 + k * 5.1 + j * 2.3 + a * 1.9);
      let X = lerp(-330, 330, z >= TUNE && k === 1 ? (h(1) < 0.5 ? 0.3 * h(8) : 1 - 0.3 * h(8)) : h(1)),
        Z = lerp(-90, 400, h(2) ** 0.9);
      if (Math.abs(X) < 74 && Z > -40) X = (X < 0 ? -1 : 1) * (80 + 90 * h(6));
      if (Z > 180) X *= 0.62;
      return {
        s0: z,
        s1: z + 10 + 4 * h(4),
        from: [x - 24 + 30 * h(5), HOB[0] - 14, HOB[1]],
        to: [X, Z < -60 ? -26 : 4, Z],
        high: k === 1 && z >= TUNE ? 62 + 46 * h(3) : 150 + 120 * h(3),
        n: i * 9 + k * 3 + j,
      };
    }),
  ),
);
export const rains = (q, s) => {
  const u = (s - q.s0) / (q.s1 - q.s0);
  if (u < 0 || u >= 1) return null;
  return [
    lerp(q.from[0], q.to[0], u),
    lerp(q.from[1], q.to[1], u) - 4 * q.high * u * (1 - u),
    lerp(q.from[2], q.to[2], u),
  ];
};

const D = Math.PI / 180,
  unit = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((e) => e / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const CARRY = [
  [21, 6, 40, 250, -215, 60],
  [22, 8, 40, 196, -170, 52],
  [23, 10, 40, 138, -128, 40],
  [24, 8, 40, 84, -96, 28],
  [25, 4, 40, 40, -84, 18],
  [26, -4, 40, 14, -98, 10],
  [27, 0, 40, 3, -42, 3],
  [CLAP, 0, 7, 0, 0, 0],
  [29, 0, 4, 0, 0, 0],
  [30, 3, 7, 0, 0, 0],
  [31, -2, 8, 0, 0, 0],

  [32, 11, 22, 4, 0, 2],
  [33, 7, 17, 3, 0, 1],
  [34, -13, 31, 6, 0, 4],
  [35, -8, 24, 4, 0, 2],
  [SLIPS, 7, 9, 0, 0, 0],
  [37, -4, 8, 0, 0, 0],
  [38, 3, 11, 0, 0, 0],
  [39, -9, 24, 0, 0, 0],
  [40, 4, 38, 0, 0, 0],

  [41, -8, 41, 0, 0, 0],
  [42, -38, 42, 0, 0, 0],
  [43, -65, 43, 0, 0, 0],
  [44, -65, 32, 0, 0, 0],
  [45, -67, 36, 0, 0, 0],
  [46, -64, 41, 0, 0, 0],
  [48, -56, 40, 0, 0, 0],
  [49, -44, 41, 0, 0, 0],
  [50, 6, 43, 0, 0, 0],
  [51, 65, 43, 0, 0, 0],
  [52, 65, 32, 0, 0, 0],
  [53, 67, 36, 0, 0, 0],
  [54, 64, 41, 0, 0, 0],

  [55, 40, 41, 0, 0, 0],
  [56, -20, 43, 0, 0, 0],
  [57, -65, 43, 0, 0, 0],
  [58, -66, 44, 0, 0, 0],
  [59, -58, 43, 0, 0, 0],
  [60, -40, 39, -4, 3, 0],
  [61, -30, 36, -3, 5, 0],
  [62, -18, 36, 0, 4, 0],
  [63, -8, 38, 0, 0, 0],

  [66, 0, 41, 0, 0, 0],
  [67, 0, 43, 0, 0, 0],
  [68, 0, 32, 0, 0, 0],
  [69, 2, 36, 0, 0, 0],
  [70, -3, 40, 0, 0, 0],
  [72, -34, 42, 0, 0, 0],
  [73, -65, 43, 0, 0, 0],
  [74, -28, 45, 0, 0, 0],
  [75, 40, 45, 0, 0, 0],
  [76, 65, 32, 0, 0, 0],
  [77, 67, 36, 0, 0, 0],
  [78, 63, 41, 0, 0, 0],

  [80, 34, 41, 0, 0, 0],
  [82, 4, 41, 0, 0, 0],
  [88, 9, 41, 0, 0, 0],
  [93, 16, 41, 0, 0, 0],
  [95, 30, 42, 0, 0, 0],
  [96, 62, 44, 6, 0, 8],
  [97, 100, 46, 14, 0, 16],
  [98, 145, 36, 40, -4, 20],
  [99, 180, 18, 72, -3, 22],
  [SPAT, 180, 18, 72, -3, 22],

  [109, 128, 34, 34, -6, 16],
  [110, 62, 44, 4, 0, 4],
  [111, 8, 43, 0, 0, 0],
  [112, 0, 32, 0, 0, 0],
  [113, -65, 42, 0, 0, 0],
  [114, -65, 32, 0, 0, 0],
  [115, 12, 43, 0, 0, 0],
  [116, 65, 32, 0, 0, 0],
  [117, 34, 42, 0, 0, 0],
  [118, 0, 32, 0, 0, 0],
  [119, -44, 42, 0, 0, 0],
  [120, -65, 32, 0, 0, 0],
  [121, 8, 43, 0, 0, 0],
  [122, 65, 32, 0, 0, 0],
  [123, 22, 43, 0, 0, 0],
  [124, 0, 30, 0, 0, 0],
  [125, 4, 37, 0, 0, 0],

  [126, 74, 40, -2, -8, 4],
  [127, 138, 20, 4, -46, 4],
  [CATCH, 180, 0, 0, -14, 0],
  [129, 180, 0, 0, -20, 0],
  [130, 180, 0, 0, -17, 0],
  [131, 180, 0, 0, -18.5, 0],
  [148, 180, 0, 0, -18.5, 0],
  [149, 180, 0, 0, -11, 0],
  [THROWN, 172, 0, 0, -36, -6],
];

export function holds(a, tip = 0) {
  const f = unit([Math.sin(a * D), -Math.cos(a * D), a > 150 ? 0 : 0.1]),
    k = (a <= 0 ? lerp(35, 60, -a / 65) : a < 65 ? lerp(35, 120, a / 65) : lerp(120, 145, norm(a, 65, 180))) * D + tip,
    h = [Math.cos(k) * Math.cos(a * D), Math.cos(k) * Math.sin(a * D), Math.sin(k)],
    e = dot(h, f),
    r = unit(h.map((v, i) => v - f[i] * e)),
    z = f.map((v) => -v);
  return { face: f, handle: r, q: stand(r, cross(z, r), z) };
}

export function shield(p) {
  if (p < CARRY[0][0] || p > 160) return null;
  if (p > THROWN) {
    const u = (p - THROWN) / 4,
      v = p - THROWN - 4,
      a = [0, -53, 34],
      b = [6, -196, -176];
    if (v > 4) return null;
    const q = then(about(0.3, 0.2, 1, -118 * (p - THROWN)), about(1, 0, 0, 90)),
      at =
        v <= 0
          ? a.map((e, i) => lerp(e, b[i], u) - (i === 1 ? 4 * 34 * u * (1 - u) : 0))
          : [b[0] + 21 * v, b[1] - 26 * v + 15 * v * v, b[2] - 9 * v];
    return { at, q, face: [0, 1, 0], handle: turned(q, [1, 0, 0]), flies: true };
  }
  let i = CARRY.findIndex((r) => r[0] > p);
  i = i < 0 ? CARRY.length - 1 : Math.max(1, i);
  const A = CARRY[i - 1],
    C = CARRY[i],
    u = norm(p, A[0], C[0]),
    [, a, d, x, y, z] = A.map((v, j) => lerp(v, C[j], u)),
    o = holds(a);
  return { ...o, a, at: [HERE[0] + o.face[0] * d + x, HERE[1] + o.face[1] * d + y, HERE[2] + o.face[2] * d + z] };
}

const DROPPED = THROWN + 9,
  RESTS = [103, -41, -208],
  ROCKS = [11, -7, 4, -2];

export const PAN = { r: 40, deep: 14, long: 52 };

const POSES = [
  [LANDS, 0, 0.85, 0.95],
  [13, 2, 0.2, 0.8],
  [14, 9, -0.05, 0.55],
  [15, 16, -0.22, 0.5],
  [16, 21, -0.34, 0.5],
  [17, -7, 0.12, 0.7],
  [18, -15, -0.18, 0.5],
  [19, -4, 0.02, 0.6],
  [FIRST, 0, 0.7, 0.8],
  [21, -6, 0.4, 0.7],
  [22, -11, 0.1, 0.6],
  [23, -15, 0, 0.6],
  [24, -17, 0.05, 0.6],
  [25, -10, 0.12, 0.6],
  [26, 8, 0.02, 0.6],
  [27, 3, 0.35, 0.7],
  [CLAP, 0, 0.86, 0.9],
  [29, 0, 0.95, 0.9],
  [30, 0, 0.84, 0.9],
  [31, 0, 0.8, 0.9],
  [32, 4, -0.45, 0.6],
  [33, 2, 0.1, 0.6],
  [34, -5, -0.95, 0.4],
  [35, -3, -0.4, 0.5],
  [SLIPS, 2, 0.8, 0.8],
  [37, -1, 0.66, 0.8],
  [38, 0, 0.52, 0.7],
  [39, -3, 0.12, 0.6],
  [40, 2, -0.1, 0.55],
  [41, -2, 0, 0.6],
  [43, -8, 0.04, 0.6],
  [44, 6, 0.26, 0.7],
  [45, 3, 0.12, 0.6],
  [46, -3, 0, 0.6],
  [47, 9, -0.12, 0.5],
  [48, 13, -0.18, 0.5],
  [49, 2, 0.08, 0.6],
  [51, 8, 0.04, 0.6],
  [52, -6, 0.26, 0.7],
  [53, -3, 0.12, 0.6],
  [54, 3, 0, 0.6],
  [55, 6, -0.04, 0.6],
  [57, -8, 0.02, 0.6],
  [58, -9, 0.02, 0.6],
  [59, -2, 0.1, 0.6],
  [60, -17, 0.34, 0.8],
  [61, -12, 0.2, 0.7],
  [62, -5, 0.14, 0.7],
  [63, 3, 0.1, 0.7],
  [64, -2, -0.06, 0.6],
  [65, 0, -0.14, 0.6],
  [66, 1, -0.05, 0.6],
  [67, 0, -0.02, 0.6],
  [68, 0, 0.42, 0.8],
  [69, 1, 0.18, 0.7],
  [70, -2, 0.02, 0.6],
  [72, -6, 0, 0.6],
  [73, -9, 0.02, 0.6],
  [74, -3, -0.1, 0.6],
  [75, 6, -0.08, 0.6],
  [76, -4, 0.24, 0.7],
  [77, 2, 0.1, 0.6],
  [78, 7, -0.05, 0.6],
  [79, 5, -0.1, 0.6],
  [80, 0, -0.02, 0.6],
  [82, -5, 0, 0.6],
  [84, 5, 0.12, 0.7],
  [85, 4, 0.05, 0.6],
  [87, -4, -0.02, 0.6],
  [90, -8, -0.05, 0.6],
  [92, -3, 0.1, 0.6],
  [93, -9, -0.06, 0.6],
  [95, -14, -0.12, 0.5],
  [96, -5, 0.05, 0.6],
  [97, 5, 0.08, 0.6],
  [98, 9, 0.12, 0.6],
  [99, -14, -0.16, 0.5],
  [BITES, -4, 0.3, 0.6],
  [101, 11, 0.02, 0.6],
  [102, -13, 0.08, 0.6],
  [103, 15, -0.08, 0.6],
  [104, -8, -0.22, 0.5],
  [105, 17, -0.05, 0.6],
  [106, -6, -0.34, 0.4],
  [107, 20, -0.42, 0.4],
  [SPAT, -12, 0.42, 0.8],
  [109, 6, 0.1, 0.7],
  [110, 5, 0, 0.6],
  [111, 0, -0.04, 0.6],
  [112, 0, 0.42, 0.8],
  [113, -7, 0.1, 0.7],
  [114, 6, 0.26, 0.7],
  [115, 2, 0, 0.6],
  [116, -6, 0.26, 0.7],
  [117, 2, 0.05, 0.6],
  [118, 0, 0.42, 0.8],
  [119, -6, 0.06, 0.7],
  [120, 6, 0.26, 0.7],
  [121, 2, 0, 0.6],
  [122, -6, 0.26, 0.7],
  [123, 2, 0.04, 0.6],
  [124, 0, 0.55, 0.8],
  [125, 1, 0.2, 0.7],
  [126, 7, -0.06, 0.6],
  [127, 3, -0.16, 0.5],
  [CATCH, 0, 0.52, 0.8],
  [129, 0, 0.04, 0.6],
  [130, 0, 0.16, 0.7],
  [131, 0, 0.09, 0.6],
  [132, 2, 0.1, 0.6],
  [134, -2, 0.08, 0.6],
  [136, 2, 0.12, 0.6],
  [138, 3, 0.09, 0.6],
  [140, -3, 0.12, 0.6],
  [142, 3, 0.1, 0.6],
  [144, -3, 0.12, 0.6],
  [146, 2, 0.1, 0.6],
  [147, 0, 0.12, 0.6],
  [HELP, 0, 0.1, 0.6],
  [149, 0, 0.62, 0.8],
  [THROWN, 0, -0.6, 0.3],
  [151, 4, -0.24, 0.4],
  [152, 0, -0.1, 0.5],
  [153, 0, 0.1, 0.6],
];

const BITTEN = [
  [BITES + 1, 0.5],
  [SPAT, 0.86],
  [HEALS[0], 0.62],
  [HEALS[2], 0.38],
  [HEALS[4], 0],
];

export function pose(p) {
  const i = POSES.findIndex((r) => r[0] > p),
    B1 = POSES[i < 0 ? POSES.length - 1 : i],
    A = POSES[Math.max(0, (i < 0 ? POSES.length : i) - 1)],
    u = B1 === A ? 0 : norm(p, A[0], B1[0]);
  let [, lean, flat, foot] = A.map((v, j) => lerp(v, B1[j], u)),
    w = 17;
  if (p >= 153) {
    let m = 0,
      near = null;
    HEALS.forEach((h, k) => {
      const d = p - h;
      if (d >= 0 && d < 3) m += [1, 0.5, 0.15][Math.floor(d)];
      if (d < 0 && !near) near = k;
      if (h <= p) w += 0.42;
    });
    flat = 0.1 - 0.16 * Math.min(1.4, m) + (m > 0.4 ? 0 : 0.03 * (p % 2));
    lean = near === null ? 0 : 7 * Math.sign(EATEN[near].at[0]) * (HEALS[near] - p < 2 ? 1.5 : 0.8);
    w += 1.2 * Math.min(1, m);
  }
  return { lean, flat, foot, w, bite: p < BITES + 1 ? 0 : last(BITTEN, p, 0) };
}

const COOK = [
  [TUNE, 0, -70, -206, 0, 0, 1, 1, 0, 0.4, 0.1, 0],
  [65, 3, -150, -206, 0, 0, 1, 1, 0, 0.6, -0.1, 5],
  [66, 0, -214, -206, 0.2, 0, 1, 1, 0, 0.8, 0.22, -4],
  [67, -2, -182, -206, 0.45, 0, 1, 0.1, 0, 0, 0.05, 6],
  [68, 0, -190, -206, 0.6, 0, 1, 0.1, 0, 0, 0.12, 9],
  [71, 0, -188, -206, 0.55, 0, 1, 0.1, 0, 0, 0.12, -8],
  [72, 0, -190, -206, 0.1, 0, 1, 1, 0, 0.9, 0.12, -6],
  [75, -4, -188, -206, 0.1, 0.2, 1, 1, -0.2, 0.9, 0.12, -9],
  [76, 2, -194, -206, 0.15, 0, -0.6, 1, 0.2, 1, -0.02, 3],
  [79, 2, -192, -206, 0.05, 0, -0.5, 0.75, 0.2, 1, 0.06, 5],
  [80, -8, -190, -204, 0.05, 0, 1, 1, -0.6, 0.6, 0.12, -10],
  [83, -26, -182, -200, 0.15, 0, 1, 1, -0.5, 0.9, 0.12, -13],
  [84, -22, -186, -200, 0.05, 0, 1, 1, -0.4, 1, 0.16, -6],
  [88, -20, -188, -200, 0.05, 0, 1, 0.12, 0, 1, 0.12, 8],
  [89, -20, -188, -200, 0.05, 0, 1, 1, 0, 1, 0.12, 8],
  [91, -22, -186, -200, 0.1, 0, 1, 1, -0.4, 1, 0.12, -8],
  [LIFTED, -20, -192, -200, 0.5, 0, 1, 1, -0.3, 1, 0.2, -11],
  [95, -18, -188, -200, 0.42, 0, 1, 0.12, 0, 1, 0.12, 9],
  [96, -18, -188, -200, 0.1, 0, 1, 1, 0, 1, 0.12, 5],
  [99, -16, -180, -196, 0.05, 0.4, 1, 1, 0, 1, 0.12, 0],
  [BITES, -12, -170, -190, 0.35, 1, 1, 1, -0.2, 0.8, 0.05, 0],
  [103, -10, -172, -190, 0.45, 1, 1, 1, -0.2, 0.8, 0.1, 7],
  [104, -8, -182, -196, 0.95, 1, 1, 1, 0, 0.6, 0.26, 12],
  [105, -8, -176, -196, 0.55, 1, 1, 1, 0, 0.6, 0.02, 7],
  [106, -6, -184, -196, 0.95, 1, 1, 1, 0, 0.6, 0.26, 11],
  [107, -6, -178, -196, 0.55, 1, 1, 1, 0, 0.6, 0.02, 4],
  [108, -4, -186, -198, 0.95, 1, 1, 1, 0, 0.6, 0.26, -4],
  [109, -4, -180, -198, 0.55, 1, 1, 1, 0, 0.6, 0.02, -9],
  [110, 0, -196, -206, 0.35, 1, 1, 1, 0, 0.9, 0.12, -4],
  [112, 0, -186, -206, 0.35, 1, 1, 1, 0, 0.9, 0.08, 6],
  [114, 0, -194, -206, 0.35, 1, 1, 1, 0, 0.9, 0.12, -6],
  [116, 0, -186, -206, 0.35, 1, 1, 1, 0, 0.9, 0.08, 6],
  [118, 0, -194, -206, 0.35, 1, 1, 1, 0, 0.9, 0.12, -6],
  [120, 0, -186, -206, 0.35, 1, 1, 1, 0, 0.9, 0.08, 6],
  [123, 0, -192, -206, 0.35, 1, 1, 1, 0, 0.9, 0.12, 0],
  [124, 0, -198, -206, 0.12, 0.6, -0.8, 1, 0, 1, -0.06, 0],
  [127, 2, -192, -206, 0.12, 0.3, -0.8, 1, 0, 0.2, 0.08, 4],
  [CATCH, 2, -202, -210, 0.7, 0, -1, 1.15, 0, 1, -0.16, -4],
  [131, 2, -194, -210, 0.45, 0, -1, 1.15, 0, 1, 0.02, -3],
  [HELP, 2, -194, -210, 0.45, 0, -1, 1.15, 0, 1, 0.02, -3],
  [149, 2, -200, -210, 0.3, 0, -1, 1.15, 0, 0.6, 0.02, 0],
  [153, 4, -196, -210, 0.55, 0, -1, 1.15, -0.1, 1, 0.06, 4],
  [154, 6, -176, -214, 0.55, 0, -1, 0.1, 0, 0, 0.5, 17],
  [155, 6, -186, -214, 0.35, 0, -1, 0.1, 0, 0, 0.42, -9],
  [157, 5, -192, -212, 0.25, 0, -1, 0.7, 0, 0.4, 0.4, 4],
  [160, 4, -190, -210, 0.15, 0.6, -0.8, 1, 0, 1, 0.4, 0],
  [FULL, 2, -188, -210, 0.2, 0.9, -0.6, 1, 0, 0.8, 0.4, 0],
  [167, 2, -192, -210, 0.6, 0, -1, 1.15, 0, 0.3, 0.4, 0],

  [168, -5, -198, -216, 0.8, 0, -1, 1.15, 0, 0.3, 0.44, -11],
  [169, 0, -190, -212, 0.6, 0, -1, 1, 0, 0.3, 0.42, -4],
  [170, 7, -200, -216, 0.9, 0.3, -1, 1, 0, 0.3, 0.48, 12],
  [171, -66, -196, -206, 0.9, 1, -0.4, 1, 0, 0, 0.52, -24],
  [172, 124, -158, -176, 1, 1, -0.4, 1, 0, 0, 0.6, 34],
  [173, 112, -170, -180, 1, 1, -0.4, 1, 0, 0, 0.5, 22],
  [174, 70, -186, -196, 0.8, 1, -0.4, 1, 0, 0, 0.55, -10],
  [176, 26, -192, -206, 1, 1, -0.4, 1, 0, 0, 0.55, 12],
  [178, -8, -192, -208, 0.8, 1, -0.4, 1, 0, 0, 0.55, -12],
  [180, 6, -188, -208, 1, 1, -0.4, 1, 0, 0, 0.58, 7],
  [182, -7, -190, -208, 0.8, 1, -0.4, 1, 0, 0, 0.62, -8],
  [184, 5, -186, -208, 1, 1, -0.4, 1, 0, 0, 0.66, 5],
  [187, -3, -184, -208, 1, 1, -0.4, 1, 0, 0, 0.74, -3],
  [192, 0, -180, -208, 1, 1, -0.4, 1, 0, 0, 0.9, 0],
];
export const LARGE = 1.32;

function onHim(e, he, p) {
  const k = p - e.s;
  if (k < -2) return null;
  const a = he.turn * D,
    eye = e.spot[2] > 13,
    slip = k > 0 ? Math.min(10, 0.8 * k) * (eye ? 0.35 : 1) : 0,
    x = e.spot[0] * LARGE,
    y = (e.spot[1] + slip) * LARGE,
    to = [
      he.at[0] + x * Math.cos(a) - y * Math.sin(a),
      he.at[1] + x * Math.sin(a) + y * Math.cos(a),
      he.at[2] + (e.spot[2] + 1) * LARGE,
    ];
  if (k >= 0)
    return {
      at: to,
      r: (eye ? 11 : 14) * LARGE * (k === 0 ? 1.18 : 1),
      q: turnedBy(eye ? -4 : -10, x * 0.35, he.turn + e.n * 40),
    };
  const f = floats(e, e.s - 3),
    u = (k + 3) / 3;
  return {
    at: f.map((v, i) => lerp(v, to[i], u) - (i === 1 ? 4 * 22 * u * (1 - u) : 0)),
    r: 19,
    q: turnedBy(-20, 30 * u, 120 * u),
  };
}
export function cooks(p) {
  if (p < TUNE) return null;
  const i = COOK.findIndex((r) => r[0] > p),
    C = COOK[i < 0 ? COOK.length - 1 : i],
    A = COOK[(i < 0 ? COOK.length : i) - 1],
    u = C === A ? 0 : norm(p, A[0], C[0]),
    v = A.map((e, j) => (j === 5 || j === 7 ? e : lerp(e, C[j], u)));
  return {
    at: v.slice(1, 4),
    mouth: v[4],
    evil: v[5],
    smile: v[6],
    eyes: v[7],
    look: [v[8], v[9]],
    hat: v[10],
    turn: v[11],
  };
}

const CALLED = taped(HELP - 0.001),
  AIR = RAIN.map((q) => ({ q, at: rains(q, CALLED) }))
    .filter((o) => o.at && o.at[1] < -20)
    .map((o) => ({ n: o.q.n, at: o.at, d: Math.hypot(o.at[0], o.at[1] + 17, (o.at[2] - 40) * 0.8) }))
    .sort((a, b) => a.d - b.d);

export const EATEN = [
  { n: 777, at: [0, -52, 40], first: true },
  { n: 778, at: [92, -4, 58], lies: true },
  ...AIR.slice(0, 10),
].map((o, i) => ({ ...o, at: o.first || o.lies ? o.at : [o.at[0], Math.min(o.at[1], -34), o.at[2]], s: HEALS[i] }));

const SPOTS = [
    [-12.5, -7, 13.5],
    [12.5, -7, 13.5],
    [-34, 22, 6],
    [40, -20, 4],
    [2, 27, 13],
    [-44, -16, 3],
    [30, 34, 3],
    [4, -66, 18],
    [-16, 50, 2],
    [52, 14, 2],
    [-24, -88, 14],
  ],
  AT_ = [168, 170, 167, 167, 169, 169, 171, 169, 171, 170, 171];
export const REST = AIR.slice(10, 10 + SPOTS.length).map((o, i) => ({ ...o, spot: SPOTS[i], s: AT_[i] })),
  LEFT = AIR.slice(10 + SPOTS.length);

export const floats = (o, p) => {
  const u = p - HELP;
  return [
    o.at[0] + 3 * wander(u * 0.21, o.n),
    o.at[1] + 7 * (1 - Math.exp(-u / 6)) + 3 * wander(u * 0.17, o.n + 50),
    o.at[2],
  ];
};

export const drawnIn = (o, p) => {
  if (p >= o.s) return null;
  const a = floats(o, p),
    u = clamp((p - (o.s - (o.first ? 2.6 : 3.4))) / (o.first ? 2.6 : 3.4)) ** 2.1,
    b = [HERE[0], HERE[1] - 4, HERE[2] + 3];
  return a.map((v, i) => lerp(v, b[i], u));
};

export const OVER = 172,
  BURNS = 176,
  SAGS_AT = 180,
  FALLS = 188;

const BLAZE = [
  [196, -124, 176, 112],
  [148, -192, 176, 150],
  [240, -172, 177, 128],
  [98, -120, 177, 104],
  [58, -204, 178, 158],
  [284, -118, 178, 100],
  [22, -122, 179, 116],
  [-42, -200, 180, 150],
  [-94, -122, 181, 110],
  [-150, -190, 181, 150],
  [-214, -126, 182, 118],
  [-272, -176, 183, 128],
];
const between = (L, p) => {
  if (p <= L[0][0]) return L[0].slice(1);
  const i = L.findIndex((r) => r[0] > p);
  if (i < 0) return L.at(-1).slice(1);
  const u = norm(p, L[i - 1][0], L[i][0]);
  return L[i - 1].slice(1).map((v, j) => lerp(v, L[i][j + 1], u));
};

const WAX = [
  [177, -640, 0, 0, 0, 0],
  [178, -560, 2, 0.14, 0, 0.06],
  [179, -480, 6, 0.26, 0, 0.1],
  [180, -372, 20, 0.5, 0, 0.22],
  [181, -346, 30, 0.6, 0, 0.28],
  [183, -318, 48, 0.76, 0, 0.42],
  [185, -286, 70, 0.9, 2, 0.58],
  [187, -250, 96, 1, 6, 0.72],
  [FALLS, -176, 150, 1, 14, 0.86],
  [189, -128, 184, 1, 26, 0.94],
  [190, -92, 216, 1, 44, 1.0],
  [SNOW, -30, 280, 1, 104, 1.1],
  [194, 14, 330, 1, 190, 1.2],
  [196, 50, 360, 1, 296, 1.2],
  [198, 90, 380, 1, 424, 1.2],
  [200, 120, 400, 1, 580, 1.2],
  [203, 140, 400, 1, 900, 1.2],
];
export const wax = (p) => between(WAX, p),
  burning_ = (p) => clamp((p - BURNS + 1) / 7) * (1 - norm(p, 186, 193));

const PACE = 20,
  WAY = [
    [0, 60],
    [-104, 62],
    [-100, 22],
    [96, 16],
    [104, 58],
    [-40, 62],
  ],
  LOOSE = 169;
export const BARE = 190;
const along = (L, d) => {
  for (let i = 1; i < L.length; i++) {
    const a = L[i - 1],
      b = L[i],
      l = Math.hypot(...a.map((v, j) => b[j] - v));
    if (d <= l) return a.map((v, j) => lerp(v, b[j], d / l));
    d -= l;
  }
  return L.at(-1);
};

export const runs = (p) => {
  if (p < LOOSE) {
    const k = p - FULL;
    return [0, -17 - [0, 22, 26, 0][Math.max(0, k)], 40 + 20 * clamp(k / 3)];
  }
  const [x, z] = along(WAY, PACE * (p - LOOSE));
  return [x, -17 + 0.7 * wax(p)[3], z];
};

const PLATE = [
  [80, -352, -112, -70, -12],
  [81, -270, -106, -28, -9],
  [82, -190, -76, 18, -5],
  [83, -124, -32, 52, 4],
  [SERVED, -84, -3, 64, 0],
  [119, -84, -3, 64, 0],
  [120, -98, -13, 70, -18],
  [121, -126, -22, 76, -40],
  [122, -152, -9, 80, -22],
  [123, -167, 5, 82, 7],
  [124, -168, 6, 82, 0],
];
const COVER = [
    [SERVED, -84, -4, 64, 0],
    [91, -84, -4, 64, 0],
    [LIFTED, -86, -20, 63, -12],
    [93, -96, -56, 54, -26],
    [94, -118, -98, 34, -34],
    [95, -150, -134, 2, -40],
    [96, -204, -148, -44, -46],
    [97, -274, -140, -84, -54],
    [98, -356, -122, -108, -60],
    [99, -450, -104, -120, -64],
  ],
  KNOB = 27;

const LETS_GO = 76,
  AT_PAN = 103,
  HAND = [
    [77, -166, -122, -174, -34],
    [78, -296, -134, -150, -12],
    [79, -470, -110, -110, 0],
    [85, -80, -30, 34, -24],
    [86, -84, -52, 50, 8],
    [100, -470, -104, -130, 0],
    [101, -300, -122, -152, -8],
    [102, -186, -124, -174, -22],
  ];
function fetches(p, pan) {
  if (p <= LETS_GO || p >= AT_PAN) return null;
  if (p >= 80 && p <= SERVED) {
    const [x, y, z] = between(PLATE, p);
    return [x + 14, y + 3, z - 22, 10];
  }
  if (p >= 87 && p <= 99) {
    const [x, y, z, a] = between(COVER, p),
      k = turned(about(0, 0, 1, a), [-3, -KNOB - 4, 2]);
    return [x + k[0], y + k[1], z + k[2], a + 14];
  }
  return between([[LETS_GO, ...pan], ...HAND, [AT_PAN, ...pan]], p);
}

const TRAP = [
  [LIFTED, -84, -8, 64, 0, 0, 90, 0, 0],
  [98, -84, -8, 64, 0, 0, 90, 0, 0],
  [99, -84, -13, 64, 0.16, 5, 62, 0, 0],
  [BITES, -42, -40, 52, 0.3, 11, 0, 60, -8],
  [101, -21, -19, 45, 0.7, 11, 0, 62, -4],
  [102, -24, -23, 45, 0.66, 11, 0, 60, 13],
  [103, -19, -17, 45, 0.7, 11, 0, 62, -15],
  [104, -26, -25, 46, 0.64, 11, 0, 60, 15],
  [105, -22, -18, 46, 0.68, 11, 0, 62, -12],
  [106, -30, -22, 46, 0.66, 11, 0, 60, 6],
  [107, -37, -19, 47, 0.66, 11, 0, 62, -4],
  [SPAT, -72, -34, 52, 0.98, 11, 0, 60, -30],
  [109, -92, -16, 56, 0.62, 11, 0, 52, 0],
  [110, -96, -14, 56, 0.98, 11, 0, 52, 4],
  [111, -102, -16, 56, 0.64, 11, 0, 50, -3],
  [112, -106, -14, 56, 0.98, 11, 0, 50, 3],
  [113, -112, -16, 55, 0.66, 11, 0, 50, 0],
  [114, -116, -14, 55, 0.98, 11, 0, 50, 0],
  [116, -122, -13, 54, 0.9, 11, 0, 48, 0],
  [118, -124, -11, 54, 0.98, 11, 0, 48, 6],
  [119, -124, -8, 54, 0.8, 11, 0, 48, 0],
  [120, -112, -70, 52, 0.55, 11, 40, 40, 0],
  [121, -88, -122, 50, 0.4, 11, 70, 30, 0],
  [122, -56, -146, 47, 0.3, 11, 100, 0, 0],
  [123, -20, -128, 44, 0.2, 11, -90, 0, 0],
  [124, 0, -58, 43, 0, 4, -90, 0, 0],
  [125, 2, -62, 43, 0, 2, -90, 0, 6],
  [126, 44, -66, 48, 0, 0, -60, 20, 50],
  [127, 78, -34, 54, 0, 0, -20, 30, 80],
  [CATCH, 92, -4, 58, 0, 0, 90, 0, 0],
];
const turnedBy = (x, y, z) => then(about(0, 0, 1, z), then(about(0, 1, 0, y), about(1, 0, 0, x)));

const FRIED = 118,
  SMALL = 0.62;
export function acts(p) {
  if (p < FRIED || p >= HELP) return null;
  if (p >= CATCH) {
    const o = shield(p);
    return { at: [o.at[0], o.at[1] - 24, o.at[2]], tilt: [0, -5, 3, -2][Math.min(3, p - CATCH)] || 0, lit: true };
  }
  const u = (p - FRIED) / (CATCH - FRIED);
  return {
    at: [lerp(-8, 0, u), lerp(HOB[0] - 18, -58, u) - 4 * 118 * u * (1 - u), lerp(HOB[1], 40, u)],
    tilt: [10, -9, 7, -12, 9, -7, 11, -8, 6, -4][p - FRIED] || 0,
    lit: false,
  };
}

const YELLOW = [
  [1, 0.93, 0.55],
  [1, 0.66, 0.05],
  [0.98, 0.42, 0.01],
].map((c) => c.map((v) => v ** 1.6));
const burning = (at, was, n, w, o = {}) => {
  const v = was ? [at[0] - was[0], at[1] - was[1]] : [0, 0];
  return flame(at, {
    r: 10.5 + 2 * hash(n * 3.3),
    h: 31 + 6 * hash(n * 7.1),
    bend: clamp(-v[0] / 26 + 0.5 * (hash(n + w * 1.7) - 0.5), -1.2, 1.2),
    s: (n * 3.7 + w * 1.13) % 50,
    q: about(0, 0, 1, 14 * (hash(n * 1.9 + w) - 0.5)),
    ...o,
  });
};

const splat = (o, i, n, c) =>
  egg(
    [0, 1, 2].map((k) => o.at[k] + o.face[k] * (4.5 - i)),
    {
      r: 17 + 5 * i,
      thick: 3.6 - 0.8 * i,
      high: 5 - 1.6 * i,
      s: n + i * 2.3,
      q: stand(o.handle, cross(o.face, o.handle), o.face),
      c: c[1],
      yolk: c[0],
      casts: [],
    },
  );
export function things(p, w = p) {
  const L = [],
    H = pose(p),
    lies = -17 * (H.w / 17) * (1 - 0.42 * H.flat),
    turn = H.lean * 1.35 * D,
    at = p >= LANDS ? [-lies * Math.sin(turn), lies * Math.cos(turn), HERE[2]] : heartAt(p),
    o = shield(p),
    helped = p >= HELP,
    he = cooks(helped ? p : w),
    add = (...x) => L.push(...x),
    [tip, up] = jerked(w);

  const [, , , sunk, run] = wax(p),
    sinks = sunk * 0.95,
    IN = [0, 0, 0];
  for (const [k, x] of PANS.entries()) {
    const over =
        k === 2 && p >= OVER
          ? between(
              [
                [OVER, -34, 14, 22, 0],
                [173, -78, 30, 40, -8],
                [174, -130, 48, 38, -17],
                [175, -171, 62, 8, -24],
                [176, -186, 66, 4, -26],
                [177, -178, 66, 4, -26],
              ],
              p,
            )
          : null,
      a = over ? over[0] : tip,
      e = (a * Math.PI) / 180,
      R = 58,
      at = over
        ? [x - 18 + over[1], HOB[0] - over[2] + sinks, HOB[1]]
        : [x - 18 - R + R * Math.cos(e), HOB[0] - up - R * Math.sin(-e) * 0.6 + sinks, HOB[1]],
      q = then(about(0, 1, 0, over ? over[3] : 0), then(about(0, 0, 1, a), about(1, 0, 0, 90)));
    if (sinks > 700) continue;
    IN[k] = L.length;
    add(pan(at, { q, s: k * 3 }));
    if (!over)
      add(
        fat(at, 44.5, {
          inside: IN[k],
          c1: CLAY.yolk.map((c) => c * 0.8),
          high: k === 1 && p < TOSSED ? 4.4 : 3.8,
          boils: k === 1 && p < TOSSED ? lerp(0.25, 1, norm(p, -16, -8)) : 0.7,
          snow: p < 0 ? 1 - sstep(p, -11, -2) : 0,
          foam: norm(p, -15, -8),
          s: (p * 0.73 + k * 5) % 40,
          q,
        }),
      );
  }

  if (p > OVER) {
    const u = norm(p, OVER, 180);
    add(
      ball(
        [lerp(186, 40, u), -26 + sinks, -148],
        [lerp(34, 210, u), 3.2, lerp(26, 62, u)],
        CLAY.yolk.map((c) => c * 0.8),
        { dull: 0.03, s: p % 9, casts: [] },
      ),
    );
  }
  for (const [n, [x, z, z0, tall]] of BLAZE.entries()) {
    const g = Math.min([0.45, 0.8, 1][Math.min(2, p - z0)] || 0, 1 - 0.9 * norm(p, 187 + (n % 3), 192));
    if (p >= z0 && g > 0.12)
      add(
        flame([x, -30 + sinks, z], {
          r: (17 + 5 * hash(n * 2.7)) * (0.5 + 0.5 * g),
          h: tall * g * (0.8 + 0.36 * hash(n * 3.1 + p * 1.7)),
          bend: 1.5 * (hash(n * 5.3 + p * 2.3) - 0.5),
          s: (n * 3.7 + p * 1.9) % 50,
          slit: 0.2,
          dull: 0.25,
        }),
      );
  }

  if (p < TOSSED) {
    const k = Math.min(1, 4.6 / Math.exp(LENS(p * SIX)[3])),
      m = [0, 1, 0, -1][((p % 4) + 4) % 4],
      r = 32 * sstep(p, -15.5, -4) * (0.96 + 0.05 * hash(p)),
      e = tip * D,
      leans = about(0, 0, 1, tip),
      at_ = (x, y) => [
        -18 - 58 + (58 + x) * Math.cos(e) - y * Math.sin(e),
        HOB[0] - up + (34.8 + x) * Math.sin(e) + y * Math.cos(e),
        HOB[1],
      ];
    if (r > 3)
      add(
        egg(at_(0, -4.9), {
          r,
          thick: 2.2,
          high: 0.1,
          s: 3 + 0.12 * p,
          q: then(leans, about(1, 0, 0, 90)),
          dull: 0.12,
          casts: [],
          inside: IN[1],
        }),
      );
    add(
      heart(at_(2.2 * m * k, -6.5 - 5 * k), {
        inside: IN[1],
        w: 17 * k,
        thick: 15 * k,
        flat: 0.1 * (p % 2),
        s: (p * 0.37 + 20) % 40,
        q: then(leans, then(about(0, 1, 0, -11 * m), about(1, 0, 0, 90))),
      }),
    );
  }

  if (p >= LANDS)
    add(
      egg([0, -1.2 + sinks, HERE[2]], {
        r: p === LANDS ? 25 : 31,
        thick: 2.2,
        high: 0.1,
        s: 3,
        q: about(1, 0, 0, 90),
        dull: 0.12,
        casts: [],
      }),
    );
  if (p >= TOSSED && p < BARE) {
    const q = p < LANDS ? about(0.2, 0.1, 1, 40 * (p - TOSSED)) : about(0, 0, 1, H.lean * 1.35),
      a = p > FULL ? runs(p) : at;
    add(heart(a, { ...H, lean: H.lean * 0.3, s: (p * 0.37) % 40, q }));
    if (p < LANDS) {
      const b = turned(q, [0, 2, -7]);
      add(
        egg(
          a.map((v, i) => v + b[i]),
          { r: 27 + 3 * (p % 2), thick: 2.2, high: 0.1, s: 3 + 0.3 * (p % 3), q, dull: 0.12, casts: [] },
        ),
      );
    }
  }

  if (p >= DROPPED)
    add(
      pan([RESTS[0], RESTS[1] + sinks, RESTS[2]], {
        ...PAN,
        green: 1,
        s: 7,
        q: then(about(0, 1, 0, 20), then(about(0, 0, 1, ROCKS[p - DROPPED] || 0), about(1, 0, 0, -90))),
      }),
    );
  if (o) {
    add(pan(o.at, { ...PAN, green: 1, q: o.q, s: 7 }));
    if (!o.flies && p > SLIPS + 2 && (p < 98 || p > 109) && p < THROWN + 1) {
      const g = [0, 1, 2].map((i) => o.at[i] + o.handle[i] * (PAN.r + 7) - o.face[i] * PAN.deep * 0.8),
        a = [at[0] + Math.sign(g[0] - at[0]) * H.w * 0.72, at[1] - 1, at[2] + 3],
        b = [0, 1, 2].map((i) => (a[i] + g[i]) / 2 + (i === 1 ? 5 : i === 2 ? 5 : 0));
      add(vine(a, b, g, 3.4, 2.7, CLAY.green, { s: p }));
      add(ball(g, 4.4, CLAY.green, { s: p }));
    }
  }

  if (!helped) {
    for (const q of RAIN) {
      const e = rains(q, w);
      if (e) add(burning(e, rains(q, w - 1), q.n, w, { inside: IN[Math.floor((q.n % 9) / 3)] }));
      else if (w >= q.s1 && w < q.s1 + 2) {
        const i = Math.floor(w - q.s1);
        add(puff([q.to[0], q.to[1] - 7 - 5 * i, q.to[2]], 8 + 3 * i, { apart: 0.3 + 0.5 * i, s: q.n + i }));
      }
    }
    for (const [n, q] of BLOWS.entries()) {
      if (q[2] === 'g') continue;
      const e = aimed(q, w),
        c = q[2] === 'y' ? YELLOW : [CLAY.cream, CLAY.orange, CLAY.red],
        was = e && aimed(q, w - 1);
      if (e && w < q[0])
        add(burning(e.at, was && !e.hand ? was.at : null, 40 + n, w, { c1: c[0], c2: c[1], c3: c[2], r: 12.5, h: 36 }));
      const i = w - q[0];
      if (i >= 0 && i < 3) {
        if (HURTS.includes(q[0])) {
          if (i < 2)
            add(
              burning(
                [at[0] + (q[0] === 60 ? 15 : 0), at[1] - (q[0] === 60 ? 4 : 17) - 3 * i, at[2] + 9],
                null,
                40 + n,
                w,
                { squash: 1.2 - 0.5 * i, r: 13 - 3 * i, h: 24 - 6 * i, c1: c[0], c2: c[1], c3: c[2] },
              ),
            );
        } else if (o) {
          add(splat(o, i, n, c));
          if (i < 2)
            for (const m of [-1, 1])
              add(
                puff(
                  [0, 1, 2].map(
                    (k) =>
                      o.at[k] +
                      o.face[k] * (8 + 5 * i) +
                      (k === 0 ? o.face[1] : k === 1 ? -o.face[0] : 0) * m * (20 + 11 * i),
                  ),
                  5 + 2 * i,
                  { apart: 0.4 + 0.4 * i, s: n + m + i },
                ),
              );
        }
      }
    }
  }

  if (he && p < 203) {
    if (run) he.at = [he.at[0], he.at[1] + 34 * run * run + sinks, he.at[2]];
    const [x, y, z] = he.at;
    add(
      cook(he.at, { ...he, melt: run, large: LARGE, s: (p * 0.61) % 30, q: about(0, 0, 1, he.turn) }),
      vine(
        [x * 0.2, 20 + sinks, z - 8],
        [x * 0.2 + 9, (y + 20) * 0.5, z - 14],
        [x, y + 18, z - 12],
        8,
        6.5,
        CLAY.leaf,
        { s: p % 7 },
      ),
    );
    for (const m of [-1, 1]) {
      const e = [
          m * (112 - 40 * run),
          y + 112 + 60 * run + 5 * hash(p + m) - up + (m < 0 ? 157 * Math.sin(tip * D) : 0),
          z + 18,
        ],
        far = m < 0 ? fetches(p, [e[0] - 12, e[1] + 4, e[2] + 3, -24]) : null,
        mid = [m * 56, y + 62, z + 6];
      if (far) {
        const u = clamp(Math.min(p - LETS_GO, AT_PAN - p) / 2),
          end = far.slice(0, 3),
          up = [lerp(-90, far[0], 0.55), Math.min(far[1], -120) - 62, lerp(-190, far[2], 0.45)];
        add(
          vine(
            [x * 0.4 - 4, y + 96, z - 10],
            mid.map((v, i) => lerp(v, up[i], u)),
            end,
            5,
            3.6,
            CLAY.leaf,
            { s: p % 5 },
          ),
          ball(end, [17, 7.5, 5], CLAY.leaf, { s: p % 5, q: about(0, 0, 1, far[3]) }),
        );
      } else
        add(
          vine([x * 0.4 + m * 4, y + 96, z - 10], mid, e, 5, 3.6, CLAY.leaf, { s: p % 5 }),
          ball([e[0] + m * 12, e[1] + 4, e[2] + 3], [17, 7.5, 5], CLAY.leaf, { s: p % 5, q: about(0, 0, 1, m * 24) }),
        );
    }
  }

  if (p >= 80 && p < 203) {
    const a = between(PLATE, p);
    add(ball([a[0], a[1] + sinks, a[2]], [29, 2.6, 29], CLAY.white, { dull: 0.1, s: 2, q: about(0, 0, 1, a[3]) }));
    if (p < 99) {
      const c = p < SERVED ? a : between(COVER, p),
        q = about(0, 0, 1, c[3]),
        knob = turned(q, [0, -KNOB, 0]);
      add(
        ball([c[0], c[1] + 1, c[2]], [25, 23, 25], CLAY.white, { of: 7, cut: 0.02, q, s: 4 }),
        ball([c[0] + knob[0], c[1] + knob[1], c[2] + knob[2]], 3.8, CLAY.white, { of: 7 }),
      );
    }
  }
  if (p >= LIFTED && !(helped && p >= EATEN[1].s)) {
    const [x, y, z, shut, teeth, a, b, c] = between(TRAP, p);
    if (!helped)
      add(trap([x, y, z], { r: p < BITES ? 21 : 25, shut, teeth, s: p < 99 ? 3 : p % 9, q: turnedBy(a, b, c) }));
  }
  const f = acts(p);
  if (f) add(button(f.at, { k: SMALL, lit: f.lit, q: about(0, 0, 1, f.tilt) }));
  if (helped) {
    for (const e of EATEN) {
      const a = drawnIn(e, p);
      if (a)
        add(
          egg(a, {
            r: e.first ? 24 : 18,
            s: e.n % 40,
            c: CLAY.lime,
            yolk: CLAY.moss,
            q:
              e.lies && p < e.s - 3
                ? about(1, 0, 0, 90)
                : turnedBy(
                    -24 + 20 * wander((p - HELP) * 0.2, e.n),
                    24 * wander((p - HELP) * 0.17, e.n + 9),
                    40 * wander((p - HELP) * 0.12, e.n + 5),
                  ),
          }),
        );
    }
    for (const e of REST)
      if (p < e.s - 2) {
        const a = floats(e, p);
        add(
          egg(a, {
            r: 18,
            s: e.n % 40,
            c: CLAY.lime,
            yolk: CLAY.moss,
            q: turnedBy(
              -24 + 20 * wander((p - HELP) * 0.2, e.n),
              24 * wander((p - HELP) * 0.17, e.n + 9),
              40 * wander((p - HELP) * 0.12, e.n + 5),
            ),
          }),
        );
      }
  }
  if (p >= FULL && he)
    for (const e of REST) {
      const on = onHim(e, he, p);
      if (on)
        add(egg(on.at, { r: on.r, high: 6, thick: 3, s: e.n % 40, c: CLAY.lime, yolk: CLAY.moss, q: on.q, casts: [] }));
    }
  return L;
}

const LENS = springs(
  [
    [-16, [-18, -52, -148, 17, 0, 88]],
    [-15.4, [-18, -52, -148, 4.7, 0, 87], 0.8, 1],
    [-8.5, [-8, -48, -132, 2.0, 0, 76], 0.9, 1],
    [1.4, [0, -120, -70, 1.5, 0, 16], 0.85, 1],
    [10, [0, -64, 0, 2.05, 0, 14], 0.8, 1],
    [16, [0, -44, 20, 2.65, 0, 13], 0.85, 1],
    [21, [14, -56, 16, 2.1, -3, 12], 0.6, 1],
    [CLAP, [6, -44, 20, 2.45, -2, 12], 0.32, 0.8],
    [SLIPS + 0.5, [0, -58, 16, 2.25, 0, 8], 0.7, 1],
    [48, [0, -58, 16, 2.25, 6, 8], 1.0, 1],
    [56, [0, -62, 16, 2.12, -5, 8], 0.9, 1],
    [TUNE - 0.4, [0, -132, -60, 1.6, 0, 8], 0.55, 1],
    [72, [0, -122, -50, 1.72, 4, 8], 1.1, 1],
    [80, [-22, -108, -20, 1.86, 5, 9], 0.9, 1],
    [89, [-36, -56, 30, 2.75, 7, 12], 1.0, 1],
    [BITES - 0.4, [-20, -36, 40, 3.3, 5, 11], 0.4, 0.9],
    [103.4, [-10, -112, -40, 1.86, 3, 7], 0.55, 1],
    [SPAT + 2, [0, -112, -30, 1.76, 0, 9], 0.6, 1],
    [CATCH - 2, [0, -60, 10, 2.2, 0, 11], 0.6, 1],
    [CATCH + 0.6, [0, -48, 24, 2.75, 0, 11], 0.45, 0.9],
    [BRAKE, [-16, -46, 26, 3.05, -5, 12], 1.0, 1],
    [HELP, [0, -98, -20, 1.72, 0, 11], 0.6, 1],
    [154, [0, -92, -10, 1.8, -3, 11], 1.0, 1],
    [FULL, [4, -124, -70, 1.82, 2, 7], 0.5, 1],
    [OVER, [16, -122, -60, 1.62, 0, 8], 0.55, 1],
    [SAGS_AT, [0, -130, -60, 1.4, 0, 6], 1.0, 1],
  ].map(([s, v, r, d]) => [s * SIX, v.map((x, i) => (i === 3 ? Math.log(x) : x)), r, d]),
);
const KNOCKS = [
    [LANDS, 1.2],
    [FIRST, 1.6],
    [CLAP, 2.6],
    [29, 1.0],
    [34, 1.0],
    [44, 1.7],
    [52, 1.7],
    [60, 1.8],
    [68, 1.7],
    [76, 1.8],
    [SERVED, 0.6],
    [BITES, 2.6],
    [104, 0.8],
    [106, 0.8],
    [SPAT, 1.4],
    [112, 1.6],
    [114, 1.6],
    [116, 1.6],
    [118, 1.6],
    [120, 1.6],
    [122, 1.6],
    [124, 2.6],
    [CATCH, 2.2],
    [THROWN, 1.0],
    [154, 2.4],
    [FULL, 1.6],
    [OVER, 2.6],
  ],
  shook = (s, seed) =>
    KNOCKS.reduce(
      (a, [z, k], i) =>
        a +
        k *
          kick((s - z) * SIX, 0.12, 0.22) *
          (0.6 + 0.8 * hash(i * 3.1 + seed)) *
          (hash(i * 7.7 + seed) < 0.5 ? -1 : 1),
      0,
    );
const BACK = [190.5, 203.5],
  WHOLE = { x: 640, y: 360, z: 0, yaw: 0, pitch: 0 };
export const lens = (s) => {
  if (s > BACK[0]) {
    const u = E.io(norm(s, ...BACK)),
      a = lens(BACK[0]),
      o = {
        fov: 26,
        roll: a.roll * (1 - u),
        ap: a.ap * (1 - u),
        zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(0.75), u)),
      };
    for (const n in WHOLE) o[n] = lerp(a[n], WHOLE[n], u);
    return o;
  }
  const [x, y, z, k, yaw, pitch] = LENS(s * SIX),
    zoom = Math.exp(k);
  return {
    x: GROUND[0] + x + (3.2 * shook(s, 1)) / zoom,
    y: GROUND[1] + y + (6 * shook(s, 2)) / zoom,
    z: GROUND[2] + z,
    zoom,
    yaw: yaw + 0.5 * wander(s * 0.05, 3),
    pitch: pitch + 0.4 * wander(s * 0.06, 8),
    roll: 0.35 * shook(s, 4),
    fov: 26,
    ap: 11 * Math.min(1, 2.6 / zoom),
  };
};

const LIFE = [
    [-17, BEFORE.at(-1)[1]],
    [FIRST, 0.3],
    [60, 0.18],
    [BITES, 0.06],
  ],
  HURT = LIFE.slice(1).map((q) => when(q[0])),
  RISE = HEALS.map((h, i) => [h, 0.06 + (0.94 * (i + 1)) / HEALS.length]);
const blood = (s) => (s < HELP ? last(LIFE, s, 1) : last(RISE, s, 0.06)),
  fed = (s) => HEALS.reduce((k, h) => k + (s >= h ? 0.6 * Math.exp(-((s - h) * SIX) / 0.1) : 0), 0);

export const SAYS = [
    ...typing('你大声呼救', when(CATCH) + 0.05, 0.05),
    when(BRAKE) + 0.16,
    when(BRAKE) + 0.36,
    when(BRAKE) + 0.58,
  ],
  HELPS = ['You', 'called', 'for', 'help...'],
  TYPES = spread(HELPS, ['你大声呼救...'], SAYS);
const PAUSE_ = PAUSE.replace(
    'o.r > .25 && o.g < o.r*.35 && o.b < o.r*.35',
    'o.g > .20 && o.r < o.g*.62 && o.b < o.g*.62',
  ).replace('vec3(.50, .96, 1.10)', 'vec3(.80, .98, .96)'),
  TAPE_ = TAPE.replace('o.r > .30 && o.g < o.r*.35 && o.b < o.r*.35', 'o.g > .25 && o.r < o.g*.62 && o.b < o.g*.62');
if (PAUSE_.includes('o.b < o.r') || PAUSE_.includes('vec3(.50') || TAPE_.includes('o.b < o.r'))
  throw new Error('s5: the passes of light.js have changed');

const FIST = [58, 232],
  REAL = 0.27,
  SLIDES = { 36: 44, 37: 140, 38: 290, 39: 470 };

const PINCHED = [
    [0.093, 0.415],
    [0.082, 0.5],
  ],
  pinches = (p) => {
    const q = BLOWS.find((b) => b[2] === 'y' && p >= b[0] - 5 && p <= b[0] + 2);
    if (!q) return null;
    const k = p - q[0],
      a = aimed(q, clamp(p, q[0] - 3, q[0])),
      up = { '-5': 210, '-4': 70, 0: 22, 1: 130, 2: 330 }[k] || 0,
      m = (k + 3) / 3;
    return {
      at: [a.at[0], a.at[1] - 34 - up, a.at[2] + 4],
      pose: k >= -3 && k < 0 ? 1 : 0,
      from: lerp(-104, -66, clamp(q[1] === 'L' ? m : 1 - m)) * D,
    };
  };

const HOME = [640, 632],
  AWAY = (() => {
    const a = see(
      lens(BARE),
      GROUND.map((v, i) => v + runs(BARE)[i]),
    ).slice(0, 2);
    return [a, [846, 566], [896, 622], [770, 662], HOME];
  })(),
  LONG = AWAY.slice(1).reduce((k, b, i) => k + Math.hypot(b[0] - AWAY[i][0], b[1] - AWAY[i][1]), 0);
const placed = (p) => p.map((v, i) => v + GROUND[i]);

async function build(S) {
  const deep = abyss(S),
    [him, C, G, photo, dots] = await Promise.all([
      giant(S, { order: 10 }),
      clay(S, { order: 20 }),
      grasp(S, { order: 52, file: 'assets/type/tweezers.png', of: 2 }),
      S.image('assets/pan/hand.png', true),
      S.image('assets/fight/shots.png', true),
    ]),
    small = sprite(S, dots, { rect: SHOTS.heart, k: 2, order: 56, vis: false }),
    hand = S.add({
      frag: 'vec4 draw(vec2 q){ return texture(uPa, q/uSize); }',
      texs: [photo],
      w: photo.size[0],
      h: photo.size[1],
      px: FIST[0],
      py: FIST[1],
      order: 50,
      vis: false,
    });
  const glass = { over: true, order: 60 },
    bar = {
      ...glass,
      frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
      vis: false,
      x: 592,
      y: 672,
      w: 96,
      h: 26,
    };
  let st = null;
  const under = S.add({ ...bar, x: 584, y: 664, w: 112, h: 42, order: 59, v0: [0, 0, 0, 0] }),
    was = S.add({ ...bar, v0: [0.42, 0, 0, 0] }),
    life = S.add({ ...bar, order: 61, v0: [1, 1, 0.02, 0] });
  const box = S.add({
      frag: 'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return min(e.x, e.y) < 5. ? vec4(1.) : vec4(0., 0., 0., 1.); }',
      ...glass,
      order: 64,
      vis: false,
      x: 62,
      y: 132,
      w: 188,
      h: 240,
    }),
    says = text(S, HELPS, { x: 86, y: 152, k: 2.5, ...glass, order: 65 });
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t),
        p = shot(s),
        w = shot(s < BRAKE || s >= HELP ? s : taped(s)),
        helped = s >= HELP;
      st = { s, p, w, helped };
      const list = things(p, w),
        dark = flicker(t, HURT);
      for (const o of list) if (o.kind === 1 && dark < 1) o.c1 = o.c1.map((c) => c * 0.16);
      C.set(list, [
        ...PANS.map((x, i) => [
          x,
          -30,
          -148,
          74,
          [2.3, 0.8, 0.18].map((c) => c * (0.8 + 0.5 * hash(w * 1.7 + i * 3.1))),
        ]),
        [
          lerp(150, 0, norm(p, BURNS, 183)),
          -104,
          -96,
          210,
          [4.4, 1.62, 0.34].map((c) => c * 0.8 * burning_(p) * (0.85 + 0.3 * hash(p * 1.3))),
        ],
      ]);

      const H = p < TOSSED ? [-18, HOB[0], HOB[1]] : p < LANDS ? heartAt(p) : p > FULL ? runs(Math.min(p, BARE)) : HERE,
        here = s < BARE ? placed(H) : [...HOME, 0],
        open = p >= 178,
        hot = burning_(p) * (0.85 + 0.3 * hash(p * 1.3));
      const look = (g, i, you) => {
        if (you) return [0, 0];
        if (g === 'eye') {
          const x = i ? 894 : 388;
          return [
            clamp((here[0] - x) / 22, -13, 13) + 1.5 * Math.round(wander(t * 0.8, 4) * 2),
            clamp((here[1] - 142) / 34, -7, 7),
          ];
        }
        const [ex, ey] = g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          a = Math.atan2(here[1] - (2 * ey - 120), here[0] - 2 * ex),
          m = g === 'flip' ? [5, 7] : [22, 11],
          b2 = g === 'eyes' ? a - EYES[i][4] * D : a;
        return [m[0] * Math.cos(b2), m[1] * Math.sin(b2)];
      };
      const [P, hoses] = body(t, {
        how: (g, i, o) =>
          !open
            ? g === 'eye'
              ? {}
              : null
            : g === 'mon' || g === 'burst' || g === 'dodder' || (g === 'loops' && o.loop === 3)
              ? null
              : g === 'arm'
                ? { dy: -10 }
                : g === 'six'
                  ? { glow: 0.1 }
                  : {},
        wild: open ? 0.9 : 0.4,
        look,
        lid: (i, you) => (you ? 3 : open && hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.04 ? 1 : 3),
      });
      him.set(
        P,
        hoses,
        open
          ? {
              lamp: [318, 84, 190, 1.7],
              colour: [0.84, 0.9, 1],
              reach: 330,
              red: [320, 200, 0, 460],
              face: PIC.alarm + 5,
              late: PIC.alarm + 5,
              bright: 0.66,
              snow: s < SNOW ? 0.25 : 1,
              torn: 2,
              alarm: { red: 0, up: 9, words: false, heart: 1.5, light: 1, seen: 0, wave: 0 },
              clock: t,
              depth: 640,
              all: 0.16,
              front: [
                [330, -40, 220, 1.2, [0.86, 0.93, 1], 260],
                [316, 330, 150, 0.8, [1, 0.7, 0.42], 200],
                [330, 210, 260, 1.9 * hot, [1, 0.52, 0.2], 300],
              ],
            }
          : {
              lamp: [447, 100, 150, 1.5],
              colour: [1, 0.9, 0.74],
              reach: 260,
              red: [320, 200, 0, 460],
              face: PIC.alarm + 4,
              late: PIC.alarm + 4,
              bright: 0.4,
              snow: 0,
              torn: 0,
              alarm: null,
              clock: t,
              depth: 640,
              all: 0.2,
              front: [[432, 150, 120, 1.5, [1, 0.86, 0.66], 200]],
            },
      );
      Object.assign(fx, { vignette: 0.24, bloom: 0.1, grain: 0.014 });
      fx.least = 8;
      fx.chroma += 0.006 * HURT.reduce((k, h) => k + (t >= h ? Math.exp(-(t - h) / 0.08) : 0), 0);
      says.n_ = shown(TYPES, t);
      const slow = s >= BRAKE && !helped ? slowed(s) : 0,
        still = slow > 0.25 ? sstep(slow, 0.25, 0.95) : 0,
        rolls =
          s >= BRAKE && !helped
            ? 0.75 * Math.sin(Math.PI * clamp(((s - BRAKE) * SIX) / 0.4))
            : helped
              ? 0.8 * Math.exp(-((s - HELP) * SIX) / 0.05)
              : 0;
      fx.trip = [];
      if (still > 0.01) fx.trip.push({ frag: PAUSE_, v0: [still, t, 0, 0], v1: [0.5, 0.62, 0.34, 0] });
      if (rolls > 0.02)
        fx.trip.push({
          frag: TAPE_,
          v0: [rolls, t, 1.05 - 1.15 * norm(s, BRAKE, HELP + 0.6) ** 0.7, 0.05],
          v1: [0, 0, 0, 0],
          v2: [0, 0, 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
    },
    pose(t, c, world) {
      const { s, p } = st;
      world.bg = [0.01, 0.01, 0.012];
      Object.assign(c, lens(since(t)));
      him.shut(0);
      if (p < 203) C.show(c, { clock: t, melt: wax(p).slice(0, 4) });
      else C.hide();
      if (p >= 178)
        deep.set({
          red: 0.24 * sstep(s, 186, 205),
          at: [640, 420],
          time: t,
          breath: 1,
          stars: 0,
          rings: 0.3 * t,
          full: 0.5,
        });
      else deep.vis = false;
      const o = shield(p),
        slid = p > 20 && p < SLIPS ? 0 : SLIDES[p];
      hand.vis = !!o && slid !== undefined;
      if (hand.vis) {
        const m = PAN.r + PAN.long * 0.6 + slid,
          at = placed(
            o.at.map((v, i) => v + o.handle[i] * m - o.face[i] * PAN.deep * 0.8 - (i === 1 ? 0.4 * slid : 0)),
          ),
          a = see(c, at),
          b = see(
            c,
            at.map((v, i) => v + o.handle[i] * 24),
          );
        Object.assign(hand, {
          x: at[0] - FIST[0],
          y: at[1] - FIST[1],
          z: at[2],
          s: REAL,
          rz: clamp((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, -24, 22) - 0.05 * slid,
        });
      }
      const f = pinches(p);
      if (f) {
        const a = see(c, placed(f.at)),
          size = 300 * c.zoom ** 0.75,
          m = tip(PINCHED[f.pose], f.from, size);
        G.hold({ at: [a[0] - m[0], a[1] - m[1]], from: f.from, size, pose: f.pose }, null, {
          at: [c.x, c.y, c.z],
          zoom: c.zoom,
        });
      } else G.hold(null);
      small.vis = s >= BARE;
      if (small.vis) {
        const [X, Y] = along(AWAY, LONG * norm(s, BARE, 206));
        Object.assign(small, {
          px: 16,
          py: 16,
          x: c.x + (X - 640) / c.zoom - 16,
          y: c.y + (Y - 360) / c.zoom - 16,
          z: c.z,
          s: 1 / c.zoom,
          a: 1,
          v1: [0, 0, 0, 0],
        });
      }
      under.vis = was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(s)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * Math.min(1, fed(s)), 0];
      box.vis = t >= SAYS[0] - 0.02 && s < HELP;
      says.show(box.vis ? says.n_ : 0);
    },
  };
}
export const S5 = [{ id: 's5', name: '绿 · 善良 · 把锅放下', t0: when(-16), t1: when(END), build }];
