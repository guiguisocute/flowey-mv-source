import {
  E,
  SIX,
  bar as B,
  clamp,
  lerp,
  sstep,
  norm,
  hash,
  kick,
  spring,
  springs,
  keys,
  rig,
  wander,
} from '../engine/anim.js';
import { cell } from '../engine/swarm.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { blooms, shut, onTongue } from '../ui/bloom.js';
import { shots, lines } from '../ui/shots.js';
import { prompt, order } from '../ui/prompt.js';
import { flicker } from '../ui/hurt.js';
import { road, way, lives } from '../ui/volley.js';
import { pips } from '../ui/pips.js';
import { cards, hang, link, V } from '../ui/cards.js';
import { flames } from '../ui/torch.js';
import { slash, slipped } from '../ui/slash.js';
import { BLOOM } from '../data/bloom.js';
import { at, LIFESIZE } from './m1.js';

export const START = B(146),
  OVER = B(162);
const SH = 0.0092,
  ZH = 1100;

export const when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

export const SAID = ['> 背景换成无限吸气喉咙，', '  再挂块“请勿触摸”牌子。'],
  EN = ['> bg: an inhaling throat,', '  and a DO NOT TOUCH sign.'],
  ENTER = 12,
  STROKES = Array.from({ length: 23 }, (_, i) => 0.9 + i * 0.466);
const written = (s) => {
  const n = STROKES.filter((q) => s >= q).length;
  return { n: n + (n > 11 ? 4 : 2), last: STROKES[n - 1] ?? -9, k: n };
};

export const WIPED = [
  [12.9, 'flip', 0, 259, 194, 58, 66],
  [13.7, 'flip', 1, 382, 194, 58, 66],
  [14.5, 'nose', -1, 321, 157, 62, 40],
  [15.3, 'you', -1, 320.5, 205, 74, 40],
  [16.1, 'jaw', 0, 302, 270, 34, 150],
  [16.9, 'jaw', 1, 339, 270, 34, 150],
];
export const BUD = 17.4,
  TEARS = 24;

const WITH = [
  [BUD, 'loops', 0, 242, 236, 100, 114],
  [BUD, 'loops', 1, 399, 236, 100, 114],
];

export const clear = (g, i, o, s) => {
  const k = sstep(s, TEARS, TEARS + 1.4);
  if (g === 'thorn')
    return o.y > 0 ? {} : { dx: (o.side ? 300 : -300) * k * (1 - E.io(norm(s, 29.8, 32.6))), dz: 62 * k };
  if (g === 'pipe') return { dz: -40 * k };
  if (g === 'six') return { dz: -60 * k };
  if (g === 'eyes') return EYES[i][2] < -30 && EYES[i][2] > -50 ? (s >= TEARS + 2.2 ? null : { dz: -40 * k }) : {};
  return { dz: -44 * k };
};

const CUTS_ = 224;

export const wind = keys([
  [0, 0],
  [TEARS, 0, 'cut'],
  [25.2, 0.9, 'out'],
  [31.2, 0.9],
  [32.4, -1],
  [39.2, -1],
  [40.8, 1],
  [51.6, 1],
  [52.4, -1.1],
  [54, -0.3],
  [56, 0],
  [63.5, 0.1],
  [65, 0.45],
  [94, 0.5],
  [96.8, 1.5],
  [126, 1.6],
  [128, 2.6],
  [CUTS_, 2.6],
  [CUTS_ + 1, -1.8],
  [240, -1.4],
  [244, -0.2],
  [245.8, 0.5],
  ...[246, 247, 248, 250, 251, 252].flatMap((q) => [
    [q, -1.6],
    [q + 0.6, 0.3],
  ]),
  [256, 2.6],
]);

export const swell = (s) => {
  const x = ((s % 4) + 4) % 4;
  return x < 0.5 ? 0.2 : 0.2 + 1.25 * Math.sin(Math.PI * norm(x, 0.5, 4));
};
const STEP = 0.125,
  sum = (f) => {
    const T = [0];
    for (let i = 0; i < 270 / STEP; i++) T.push(T[i] + f((i + 0.5) * STEP) * STEP);
    return (s) => {
      const x = clamp(s / STEP, 0, T.length - 1.001),
        i = Math.floor(x);
      return lerp(T[i], T[i + 1], x - i);
    };
  };

export const air = sum((s) => wind(s) * swell(s)),
  rolled = sum((s) => {
    const w = wind(s);
    return (w > 0 ? Math.min(26 * w, 14) : 7 * w) * swell(s);
  });

export const HOLE = [640, 310, -30];
const FOOT = springs(
    [
      [0, 60],
      [BUD, 122, 0.2, 0.5],
      [20, 150, 0.22, 0.45],
      [22.4, 172, 0.16, 0.6],
      [TEARS, 214, 0.2, 0.6],
    ].map(([q, ...r]) => [q * SIX, ...r]),
  ),
  PUFF = springs(
    [
      [0, 0.02],
      [BUD, 0.36, 0.2, 0.5],
      [20, 0.75, 0.22, 0.45],
      [22.4, 1.06, 0.16, 0.6],
    ].map(([q, ...r]) => [q * SIX, ...r]),
  );

export const flower = (s) => {
  if (s < BUD) return null;
  const x = (s - TEARS) * SIX,
    foot = FOOT(s * SIX),
    T = s * SIX,
    up = sstep(s, BUD, 22),
    shut_ = [62, 200, shut(foot, 62, 200)],
    base = {
      x: HOLE[0],
      y: lerp(236, HOLE[1], up),
      z: HOLE[2],
      foot,
      wave: 2.2 * T,
      wobble: [5 * T, 0.5],
      end: lerp(0.9, 0.12, sstep(s, 94, 98)),
      dusk: 0.92 * sstep(s, 94, 99),
      ...(s > 108 ? { open: true, deep: lerp(3000, 1000, sstep(s, 108, 116)), belly: 330 * sstep(s, 108, 116) } : {}),
    };
  if (x < 0)
    return { ...base, petals: shut_, star: 0, puff: PUFF(T), wide: lerp(1.08, 1, up), tall: lerp(0.68, 1, up) };
  const w = clamp(wind(s), -1.2, 1.6) * lerp(1, 0.5, sstep(s, 244, 245.6)),
    g = swell(s) * Math.abs(w),
    o = spring(x, 0.34, 0.62),
    far = E.out(clamp(x / 0.42)),
    hit = Math.exp(-((s % 4) * SIX) / 0.05),
    L = lerp(shut_[2], 1150, far),
    out = E.out(clamp((x - 0.05) / 0.45)),
    hole = Math.max(5, 88 * o + 26 * (s > CUTS_ ? 0.6 + 0.6 * Math.abs(w) : w) * clamp(x) + 11 * g - 13 * hit),
    petals = [lerp(62, -14 + 5 * w, o), lerp(200, 32 + 20 * w + 5 * g, o), L];
  return {
    ...base,
    y: HOLE[1],
    star: E.out(clamp(x / 0.12)),
    puff: 1,
    petals,
    tongue: [lerp(petals[0], 86, out), lerp(petals[1], 90.5, out), lerp(L, 2300, out), lerp(70, 340, out * out)],
    hole,
    thick: (foot + 3 - hole) / 2,
    high: 80 * clamp(0.4 + 0.6 * o) - 18 * w * clamp(3 * x) + 12 * hit,
    roll: rolled(s),
    swallow: (0.34 + 0.12 * Math.max(w, 0)) * lerp(1, 0.55, sstep(s, 108, 116)),
  };
};

export const WAY = [
  [0, 320, 421],
  [35.1, 320, 421],
  [37.85, 391.5, 421],
  [41.2, 391.5, 421],
  [44.2, 384, 396, 850],
  [46.0, 384, 396, 860],
  [46.9, 366, 396, 860],
  [48.2, 366, 396, 860],
  [49.1, 384, 396, 860],
  [52, 384, 396, 860],
  [53.4, 368, 330, 1020],
  [55, 350, 366],
  [64.4, 350, 366],
  [69.1, 470, 340, 932],
];
const walk = (s) => {
  const full = ([, x, y, z = ZH]) => [x, y, z],
    i = WAY.findLastIndex((k) => s >= k[0]);
  if (i < 0) return full(WAY[0]);
  if (i >= WAY.length - 1) return full(WAY.at(-1));
  const a = full(WAY[i]),
    b = full(WAY[i + 1]),
    k = (s - WAY[i][0]) / (WAY[i + 1][0] - WAY[i][0]);
  return a.map((v, j) => lerp(v, b[j], k));
};
export const heartOf = (s) => {
  const o = [0, 0, 0];
  for (let i = -2; i <= 2; i++)
    walk(s + i * 0.1).forEach((v, j) => {
      o[j] += v / 5;
    });
  return o;
};

export const HOLDS = [44.2, 52];
const lies = (s) => sstep(s, HOLDS[0] - 0.9, HOLDS[0]) * (1 - sstep(s, HOLDS[1], HOLDS[1] + 0.5));
const early = (s) => {
  const p = at(...heartOf(s)),
    k = lies(s);
  if (k <= 0) return p;
  const F = flower(s),
    q = onTongue(F, p[2] - F.z, (F.x - p[0]) / F.tongue[3]);
  return [p[0], lerp(p[1], q[1] - 8, k), p[2]];
};
export const LIFE = [
  [-1, 1],
  [52, 0.8],
  [92, 0.62],
  [188, 0.46],
];
const HURTS = LIFE.slice(1).map((q) => when(q[0]));

export const SPINES = [45, 47, 49, 51.85],
  SINKS = 53.6;
const pricked = (s) =>
    SPINES.map(
      (q, i) =>
        (i === 3 ? E.out(clamp((s - q) / 0.3)) : clamp(spring((s - q) * SIX, 0.16, 0.5), 0, 1.3)) *
        (1 - E.in(norm(s, SINKS + 0.3 * i, SINKS + 1.6 + 0.3 * i))),
    ),
  MIDST = [860, 0];

export const SNAP = 118,
  LAST = 127.4,
  GIVES = [
    [119, 3],
    [120, 5],
    [122, 2],
    [123, 6],
    [124, 4],
  ];

export const OPENS = 91.2;
const LENS = rig([
  [-1, { x: 640, y: 360, z: 0, zoom: 0.75 }],
  ...[
    [0, { zoom: 0.72, y: 352 }, 0.1, 0.5],
    [1.5, { zoom: 0.75, y: 362 }, 0.5, 0.9],
    [ENTER, { zoom: 0.762, y: 352 }, 0.14, 0.55],
    [15, { zoom: 0.77, y: 356 }, 0.6, 1],
    [TEARS, { zoom: 0.67, y: 356 }, 0.13, 0.5],
    [28, { zoom: 0.73, y: 362 }, 0.5, 0.9],
    [32, { zoom: 0.72, y: 364 }, 0.4, 0.9],
    [40.4, { zoom: 0.79, y: 366 }, 0.7, 1],
    [43.4, { zoom: 1.46, x: 646, y: 528, z: 820, pitch: 24 }, 0.36, 0.95],
    [52, { zoom: 0.74, x: 640, y: 364, z: 0, pitch: 0 }, 0.18, 0.6],
    [56, { zoom: 0.76 }, 0.5, 1],
    [64, { zoom: 0.75, y: 366 }, 0.4, 0.9],
    [67, { zoom: 0.8, x: 676, y: 374 }, 0.6, 1],
    [72, { zoom: 0.84, x: 712, y: 380 }, 0.6, 1],
    [80, { zoom: 0.86, x: 704 }, 0.6, 1],
    [OPENS, { zoom: 0.77, x: 676, y: 366 }, 0.22, 0.7],
    [96.8, { zoom: 1.03, x: 696, y: 336 }, 0.42, 0.85],
    [101, { zoom: 1.08, x: 700 }, 0.6, 1],
    [112, { zoom: 1.16, x: 704, y: 332 }, 0.6, 1],
    [SNAP, { zoom: 1.21, x: 690 }, 0.3, 0.6],
    [124, { zoom: 1.27, x: 682 }, 0.5, 1],
  ].map(([s, v, a, b]) => [s * SIX, v, a, b]),
]);

export const CELL = 3000,
  FIFTH = (2 * Math.PI) / 5,
  IN = 128;

export const COUGHS = [246, 247, 248, 250, 251, 252],
  SNAPS = [182, 183, 184],
  GRIPS = [186, 187, 188],
  DARK = 189,
  TURNS = 208,
  LOOSE = 221.4,
  PRESS = 222.3,
  CUTS = 224,
  OUT = 240;
const gulps = (s) => {
  const x = s - IN;
  return (x + 0.36 * Math.sin((Math.PI / 2) * (x - 2.3)) + 0.36 * Math.sin((Math.PI / 2) * 2.3)) / 16;
};

export const depth = (s) => {
  const a = (q) => -60 - CELL * (gulps(q) - gulps(128.6));
  if (s < 178) return a(s);
  const z = a(178),
    end = -4 * CELL;
  if (s < CUTS + 1) return lerp(z, end, 1 - (1 - norm(s, 178, 187)) ** 1.3) + 150 * sstep(s, TURNS + 1, TURNS + 6.5);
  return lerp(end + 150, 1100, 1 - (1 - norm(s, CUTS + 1, OUT - 0.5)) ** 1.5);
};

export const rolls = (s) =>
  FIFTH *
  (s < 180
    ? clamp((s - 126) / 16, 0, 9)
    : s < CUTS + 1
      ? lerp((180 - 126) / 16, 4, E.io(norm(s, 180, 188)))
      : 4 * (1 - E.io(norm(s, CUTS + 1, OUT - 1))));

const aslant = (s, x, y) => {
  const r = rolls(s),
    c = Math.cos(r),
    n = Math.sin(r);
  return [HOLE[0] + x * c - y * n, HOLE[1] + x * n + y * c];
};
export const lens = (s) => {
  const v = LENS(s * SIX),
    k = sstep(s, 124, 129);
  if (k <= 0) return v;
  let z = 0;
  for (let i = -2; i <= 2; i++) z += depth(s + i * 0.6) / 5;
  const u = E.io(norm(s, CUTS + 1, OUT)),
    Z = lerp(1.27, 0.75, u),
    up = -72 * sstep(s, 186, 191) * (1 - sstep(s, CUTS, CUTS + 3)),
    [x, y] = aslant(s, 0, up),
    f = { x, y: lerp(y, 364, u), z: z + 980 - 1559.3 / Z, zoom: Z, pitch: 0 };
  return {
    ...v,
    ...Object.fromEntries(Object.keys(f).map((q) => [q, lerp(v[q] || 0, f[q], k)])),
    roll: (rolls(s) * 180) / Math.PI,
  };
};

export const eyeAt = (s) => {
  const v = lens(s),
    D = 1559.3 / v.zoom,
    p = ((v.pitch || 0) * Math.PI) / 180;
  return [v.x, v.y - D * Math.sin(p), v.z + D * Math.cos(p)];
};

const PITCH = 26,
  LINK = 0.268,
  SCALE = 0.364,
  EYELET = [96.5, 61.3],
  HANGS = [837, 900];
export const LOWERS = [
  [54, 110, 30],
  [55, 30, 110],
  [56, 110, 35],
  [58, 35, 110],
  [59, 115, 40],
  [60, 74, 149],
];

const LOW = [1, 2].map((i) => {
  let y = -80;
  return springs([[0, y], ...LOWERS.map((q) => [q[0] * SIX, (y += q[i]), 0.12, 0.38])]);
});
const PIVOT = keys([
    [0, -420],
    [62, -420],
    [64.5, -20],
    [96.4, -20],
    [99, 150],
  ]),
  swing = (K) => {
    const f = springs(K.map(([q, ...r]) => [q * SIX, ...r]));
    return (s) => f(s * SIX);
  },
  shaken = (s, k) => (s > 73 && s < 95 ? 0.016 * (hash(Math.floor(s * SIX * 30) + k) - 0.5) : 0);
const PUSHED = swing([
    [0, 0],
    [73.3, -0.1, 0.22, 0.4],
    [79.4, -0.03, 0.35, 0.4],
    [81.3, -0.11, 0.22, 0.4],
    [87.4, -0.05, 0.35, 0.4],
    [89.2, -0.24, 0.2, 0.5],
    [OPENS, -0.8, 0.3, 0.7],
    [94.6, -0.1, 0.62, 0.8],
    [96.6, 1.2, 0.46, 0.55],
  ]),
  ASIDE = swing([
    [0, 0],
    [73.3, 0.05, 0.3, 0.35],
    [81.3, -0.07, 0.3, 0.35],
    [89.2, -0.02, 0.3, 0.5],
    [OPENS, -0.62, 0.32, 0.7],
    [94.6, -0.05, 0.62, 0.8],
    [96.6, 0.19, 0.46, 0.55],
    [SNAP, 0.37, 0.5, 0.5],
  ]);
const gust = (s) => sstep(s, 96, 98.5) * (1 - sstep(s, LAST, LAST + 1)),
  SLIP = swing([
    [0, 0],
    ...[100.2, 104.2, 108.2, 112.2].map((q, i) => [q, 30 * (i + 1), 0.13, 0.4]),
    ...GIVES.map((q, i) => [q[0], 120 + 15 * (i + 1), 0.1, 0.35]),
  ]),
  TIPS = swing([
    [0, 0],
    [SNAP, 1.005, 0.56, 0.42],
  ]),
  TWIST = swing([
    [0, 0],
    [SNAP, 0.34, 0.8, 0.5],
    [121, -0.3, 0.8, 0.5],
    [124, 0.36, 0.8, 0.5],
  ]);
const INTO = (s) =>
    0.1 * gust(s) * (swell(s) - 0.9) + 0.05 * kick((s - 60) * SIX, 0.7, 0.22) + PUSHED(s) + shaken(s, 1),
  LEFT = (s) =>
    0.012 * LOWERS.reduce((o, q, i) => o + (i % 2 ? 1 : -1) * kick((s - q[0]) * SIX, 0.55, 0.2), 0) +
    ASIDE(s) +
    shaken(s, 5);

const COMES = swing([
  [0, 0],
  [192.6, 0.3, 0.5, 0.3],
  [196.6, -0.42, 0.5, 0.3],
  [200.6, 0.62, 0.5, 0.3],
  [204.6, 1.05, 0.5, 0.35],
  [TURNS, Math.PI, 0.34, 0.42],
]);
const hangs = (s) => {
  const x = Math.max(0, s - CUTS),
    y = COMES(s) + 0.9 * x,
    r = rolls(s),
    c = Math.cos(r),
    n = Math.sin(r),
    out = ([a, b, d]) => [a * c - b * n, a * n + b * c, d],
    ex = out([Math.cos(y), 0, -Math.sin(y)]),
    ey = out([0, 1, 0]),
    at_ = [...aslant(s, 40 + 120 * x * x, -162 - 70 * x * x), -4 * CELL + 110 + 300 * x + 160 * x * x],
    h = [-1, 1].map((k) => V.add(V.add(at_, ex, k * EYELET[0]), ey, -EYELET[1]));
  return { A: h.map((p) => V.add(p, ey, -400)), h, ex, ey, d: ey, c: at_ };
};

export const sign = (s) => {
  const y0 = PIVOT(s),
    a = INTO(s),
    b = LEFT(s),
    d = hang(a, b),
    A = [-1, 1].map((k) => [HANGS[0] + k * EYELET[0], y0, HANGS[1]]),
    h = A.map((p, i) => V.add(p, d, LOW[i](s * SIX) - y0 + SLIP(s))),
    d2 = hang(lerp(a * 1.6, 0.98 + 0.2 * (swell(s) - 0.9), gust(s)), b);
  if (s < SNAP) {
    const ex = V.unit(V.add(h[1], h[0], -1)),
      ey = V.unit(V.add(d2, ex, -V.dot(d2, ex)));
    return { A, h, ex, ey, d, c: V.add(V.mix(h[0], h[1], 0.5), ey, EYELET[1]) };
  }

  if (s > 187) return hangs(s);
  const f = Math.max(0, s - LAST) / 2.4,
    r = TIPS(s) + 0.9 * f,
    w = TWIST(s) + 1.3 * f,
    hung = E.io(norm(s, 179, 187)),
    e0 = V.unit(V.add([1, 0, 0], d2, -d2[0])),
    n0 = V.cross(e0, d2),
    e1 = V.add(V.mul(e0, Math.cos(w)), n0, Math.sin(w)),
    ex = V.add(V.mul(e1, Math.cos(r)), d2, -Math.sin(r)),
    ey = V.add(V.mul(e1, Math.sin(r)), d2, Math.cos(r)),
    c0 = V.add(V.add(h[1], ex, -EYELET[0]), ey, EYELET[1]),
    c = f
      ? V.mix(
          c0,
          [...aslant(s, 60 * Math.cos(s * 0.31), 50 * Math.sin(s * 0.27)), depth(s) - 620],
          E.io(Math.min(f, 1)),
        )
      : c0;
  if (hung > 0) {
    const H = hangs(s),
      x = V.unit(V.mix(ex, H.ex, hung)),
      y = V.unit(V.mix(ey, H.ey, hung)),
      m = V.mix(c, H.c, hung);
    return { ...H, ex: x, ey: y, c: m, h: [-1, 1].map((k) => V.add(V.add(m, x, k * EYELET[0]), y, -EYELET[1])) };
  }
  return {
    A,
    h: [V.add(V.add(c, ex, -EYELET[0]), ey, -EYELET[1]), V.add(V.add(c, ex, EYELET[0]), ey, -EYELET[1])],
    ex,
    ey,
    d,
    c,
  };
};

const along = (K) => (s) => {
  const i = Math.min(
      K.length - 2,
      Math.max(
        0,
        K.findLastIndex((k) => s >= k[0]),
      ),
    ),
    k = clamp((s - K[i][0]) / (K[i + 1][0] - K[i][0]));
  return K[i].slice(1).map((v, j) => lerp(v, K[i + 1][j + 1], k));
};

const steps = (v, from, L) => {
  const o = [from];
  for (const [s, ...p] of L) {
    const q = o.at(-1).slice(1);
    o.push([s, ...q], [s + Math.hypot(...p.map((x, j) => x - q[j])) / v, ...p]);
  }
  return o;
};

const GULPED = [
  [0, 40],
  [44, 28],
  [30, -16],
  [-14, -28],
  [-52, -4],
  [-26, 34],
  [20, 24],
  [46, -14],
  [6, -36],
  [-36, -16],
  [-20, 28],
  [26, 20],
];
export const STRINGS = GULPED.slice(1).map((_, i) => 136 + 4 * i);
const FALLS = along(
  steps(
    24.5,
    [129, ...GULPED[0]],
    STRINGS.map((q, i) => [q - 2.2, ...GULPED[i + 1]]),
  ),
);

export const HURLED = [231.4, 235, 238.4];
const HELD = [
  [180.6],
  [182.9, 26, 20],
  [184.4, 58, 2],
  [186.3, 3, 6],
  [188, 0, 2],
  [189.4, 0, 2],
  [190.1, -10, -1],
  [190.9, -1, 2],
  [192.6, -1, 2],
  [193.3, 9, -3],
  [194.1, 1, 2],
  [196.4, 1, 2],
  [197.1, -6, 5],
  [198, 0, 2],
  [208.6, 0, 0],
  [211.0, 10, -34],
  [212.4, 6, -14],
  [215.0, 20, -62],
  [216.4, 13, -38],
  [219.0, 29, -92],
  [220.2, 21, -66],
  [LOOSE, 31, -100],
  [PRESS, 38, -140],
  [CUTS + 1, 36, -132],
  [228.4, 10, -52],
  ...steps(
    24.5,
    [228.4, 10, -52],
    [
      [HURLED[0] - 2.1, -36, -50],
      [HURLED[1] - 2.1, -66, -16],
      [HURLED[2] - 2.1, -55, 28],
    ],
  ).slice(1),
  [239.4, -55, 28],
  ...steps(
    24.5,
    [243.6, -40, 176],
    [
      [COUGHS[0] + 1.7, 6, 184],
      [COUGHS[3] + 1.7, 50, 172],
    ],
  ),
];
HELD[0].push(...FALLS(HELD[0][0]));
const DRIFTS = (s) => (s < HELD[0][0] ? FALLS(s) : along(HELD)(s));

export const LICKS = [
  [74.9, 180],
  [80.6, 0],
  [88.6, -140],
];
const HIDES = [69.1, OPENS],
  INSIDE = along(
    steps(
      29.5,
      [HIDES[0], -27, 18],
      [
        [73.3, 20, 10],
        [78.7, -27, -10],
        [86.7, 24, 24],
      ],
    ),
  ),
  WARNS = 3.9;

const MEANT = LICKS.map(([q]) => {
  const S = sign(q),
    n = V.cross(S.ex, S.ey),
    [x, y] = INSIDE(q - WARNS),
    d = [837 + x - S.c[0], 455 + y - S.c[1], 0];
  d[2] = -(d[0] * n[0] + d[1] * n[1]) / n[2];
  return [V.dot(d, S.ex), V.dot(d, S.ey)];
});

export const onSign = (S, x, y, z = 0) => V.add(V.add(V.add(S.c, S.ex, x), S.ey, y), V.cross(S.ex, S.ey), z);

export const GRABS = [95.6, 99.6];
const clings = (s) => {
  const x = (((s - 0.6) % 4) + 4) % 4,
    up = x < 2 ? x / 2 : 2 - x / 2,
    a = 26 * Math.sin((s - 99) * 0.34),
    k = sstep(s, SNAP + 0.3, SNAP + 3.4),
    P = [a, lerp(36, 95, up)],
    Q = [-122 + 40 * (1 - up), 92 - 26 * (1 - up)];
  return [lerp(P[0], Q[0], k), lerp(P[1], Q[1], k)];
};

const shelter = (s) => {
  const [x, y] = INSIDE(s),
    S = sign(s),
    n = V.cross(S.ex, S.ey),
    p = [837 + x, 455 + y, 0];
  return [p[0], p[1], S.c[2] - ((p[0] - S.c[0]) * n[0] + (p[1] - S.c[1]) * n[1]) / n[2] + 32];
};
const bare = (() => {
  let F = null;
  return (s) => {
    if (s < HIDES[0]) return early(s);
    if (s < HIDES[1]) return shelter(s);
    F ||= (() => {
      const p = shelter(HIDES[1]);
      return along([
        [HIDES[1], ...p],
        [92.0, ...p],
        [94.4, ...at(384, 402, 1100)],
        [95.4, ...at(384, 402, 1100)],
        [99.6, ...at(470, 330, 1000)],
      ]);
    })();
    if (s < GRABS[0]) return F(s);
    if (s < LAST) {
      const e = onSign(sign(s), ...clings(s), 10);
      return s < GRABS[1] ? V.mix(F(s), e, E.io(norm(s, ...GRABS))) : e;
    }
    const f = [...aslant(s, ...DRIFTS(s)), depth(s)];
    const c = onSign(sign(LAST), ...clings(LAST), 10),
      k = E.io(norm(s, LAST, 131.4));
    return s < 131.4 ? [lerp(c[0], f[0], k), lerp(c[1], f[1], k), lerp(c[2], f[2], E.io(norm(s, LAST - 0.4, 129)))] : f;
  };
})();
export const heart = (s) => {
  if (s < 66) return early(s);
  const o = [0, 0, 0];
  for (let i = -2; i <= 2; i++)
    bare(s + i * 0.12).forEach((v, j) => {
      o[j] += v / 5;
    });
  return o;
};

export const BURSTS = [
  [64, 0],
  [72, 1],
  [80, 0],
  [88, 0],
  [88, 1],
];
const TORCH = 520,
  STOCK = [
    [64, 196, 120],
    [1216, 196, 120],
  ],
  BORN = 1.2,
  DIES = 7.3,
  OPEN = OPENS,
  FOUND = 68.8,
  LATE = 1.1;

const aimed = (s, k, b) => {
  if (b === 64 && s < FOUND) {
    const [x, y] = heartOf(s - LATE);
    return at(x, y + 10, lerp(1060, 850, sstep(x, 356, 424)));
  }
  const g = sign(Math.min(s, OPEN));
  return V.add(V.add(g.c, g.ex, (k ? 50 : -50) + 46 * Math.sin(s * 1.9 + k * 2)), g.ey, 18 * Math.sin(s * 2.7 + k));
};
const REST = [96, 84];
export const RIPS = [99.4, 101.4];

export const torch = (k, s) => {
  const P = STOCK[k],
    b = BURSTS.findLast((q) => q[1] === k && s >= q[0] - (q[0] === 64 ? 1.4 : 0.6)),
    rest = (REST[k] * Math.PI) / 180,
    away = 1 - spring((s - 62.2 - 0.8 * k) * SIX, 0.3, 0.6),
    base = [P[0] + (k ? 330 : -330) * away, P[1] - 120 * away, P[2]];
  let a = rest,
    near_ = 0.15;
  if (b) {
    const x = s - b[0],
      Q = aimed(clamp(s, b[0] + BORN, b[0] + DIES), k, b[0]),
      g = Math.atan2(Q[1] - P[1], Q[0] - P[0]),
      on = spring((x + (b[0] === 64 ? 1.4 : 0.6)) * SIX, 0.16, 0.6) * (1 - E.io(norm(x, DIES, DIES + 2)));
    a = lerp(rest, g, on);
    near_ = lerp(0.15, 0.42, on);
  }
  const w = sstep(s, 96.2, 98.2);
  if (w > 0) {
    a = lerp(a, Math.atan2(HOLE[1] - P[1], HOLE[0] - P[0]) + 0.1 * Math.sin(s * 5 + k), w);
    near_ = lerp(near_, -0.3, w);
  }
  const d = V.unit([Math.cos(a), Math.sin(a), near_]),
    u = norm(s, RIPS[k], RIPS[k] + 2.2),
    m = V.add(base, d, TORCH / 2);
  return {
    base,
    d,
    m: u > 0 ? V.mix(m, [HOLE[0], HOLE[1], -520], E.in(u)) : m,
    mouth: V.add(base, d, TORCH * 0.97),
    off: u > 0,
    gone: u >= 1,
  };
};

const stub = (T, eye, k) => {
  const v = V.mul(V.unit(V.cross(V.add(eye, V.add(T.base, T.d, TORCH / 2), -1), T.d)), k ? -1 : 1);
  return [V.add(V.add(T.base, T.d, 8), v, 34), V.unit(V.add(V.mul(T.d, -0.757), v, 0.653))];
};

export const FIRE = BURSTS.flatMap(([b, k], n) =>
  Array.from({ length: b === 64 ? 88 : 104 }, (_, i) => {
    const g = (j) => hash(i * 3.7 + n * 41 + j),
      born = b + BORN + (b === 64 ? i * 0.078 : i * 0.0585),
      N = torch(k, born).mouth,
      Q = V.add(aimed(born, k, b), [30 * (g(1) - 0.5), 30 * (g(2) - 0.5), 40 * (g(3) - 0.5)]);
    return { born, k, N, Q, hit: born >= FOUND && born + 1.6 < OPEN + 0.2, g: [g(4), g(5), g(6), g(7)] };
  }),
);

export const flame = (f, s) => {
  const a = s - f.born;
  if (a < 0) return null;
  const [g0, g1, g2, g3] = f.g;
  if (!f.hit) {
    const L = 3.7 + 0.6 * g0,
      v = (a + 1.3 * Math.max(0, s - 95.6)) / L;
    if (v >= 1) return null;
    const C = [0, 1, 2].map((i) => 2 * f.Q[i] - (f.N[i] + MOUTH[i]) / 2),
      p = [0, 1, 2].map((i) => f.N[i] * (1 - v) ** 2 + 2 * C[i] * v * (1 - v) + MOUTH[i] * v * v);
    return { p, s: lerp(18, 58 + 18 * g1, sstep(v, 0, 0.45)) * (1 - 0.55 * sstep(v, 0.6, 1)), age: v ** 2.1 };
  }
  const T1 = 1.6,
    T2 = 1.5,
    T3 = 1.7;
  if (a >= T1 + T2 + T3) return null;
  const S = sign(s),
    on = (x, y, z) => V.add(V.add(V.add(S.c, S.ex, x), S.ey, y), V.cross(S.ex, S.ey), z),
    there = f.born + T1 + T2,
    l = LICKS.findIndex((q) => there > q[0] - WARNS && there < q[0] + 0.3),
    wide = l >= 0 && g3 < 0.6,
    h = [clamp(V.dot(V.add(f.Q, S.c, -1), S.ex), -80, 80), clamp(V.dot(V.add(f.Q, S.c, -1), S.ey), -50, 50)],
    [hx, hy] = wide ? MEANT[l].map((v, i) => v + 0.3 * h[i]) : h;
  if (a < T1) return { p: V.mix(f.N, on(hx, hy, -30), a / T1), s: lerp(20, 74, a / T1), age: 0.1 * (a / T1) };
  const licks = wide && there > LICKS[l][0] - 0.6,
    phi = wide ? ((LICKS[l][1] + 50 * (g0 - 0.5)) * Math.PI) / 180 : g0 * 2 * Math.PI,
    cx = Math.cos(phi),
    cy = Math.sin(phi),
    R = Math.min(
      cx > 0 ? (113 - hx) / cx : (-113 - hx) / (cx || -1e-6),
      cy > 0 ? (79 - hy) / cy : (-79 - hy) / (cy || -1e-6),
    ),
    w = (a - T1) / T2,
    x = Math.max(0, a - T1 - T2) / T3;

  const over = licks ? E.io(norm(w, 0.6, 1)) * (1 - E.io(norm(x, 0.05, 0.42))) : 0,
    r = licks
      ? (R + 34) * Math.min(1, w / 0.6) ** 0.75 - 88 * over
      : (R * (wide ? 1.12 : 1.02) + (wide ? 46 : 14 + 20 * g1)) * Math.min(w, 1) ** 0.75,
    z = licks ? lerp(-26, 10, sstep(w, 0.42, 0.6)) + 34 * over : lerp(-26, wide ? 34 : 6, sstep(r / R, 0.96, 1.2)),
    e = on(hx + cx * r, hy + cy * r, z),
    gone_ = licks ? norm(x, 0.42, 1) : x;
  if (w < 1) return { p: e, s: lerp(74, wide ? 58 : 50, w) * (0.85 + 0.3 * g2), age: 0.1 + 0.36 * w ** 1.6 };
  return { p: V.mix(e, MOUTH, E.in(gone_)), s: lerp(wide ? 58 : 50, 26, gone_), age: 0.46 + 0.54 * x };
};

export const BLOWS = [
  [0.001, 1.2],
  [ENTER, 1.5],
  ...WIPED.map((q) => [q[0], 0.35]),
  [BUD, 0.5],
  [20, 0.5],
  [TEARS, 2.2],
  [52, 1.2],
  ...LOWERS.map((q, i) => [q[0], i === 5 ? 0.9 : 0.45]),
  [73.3, 0.5],
  [81.3, 0.6],
  [89.2, 0.8],
  [OPENS, 1.2],
  [92, 1.5],
  [SNAP, 1.6, 0.5],
  ...GIVES.map((q) => [q[0], 0.7, 0.1]),
  [LAST, 1.2, 0.4],
  ...SNAPS.map((q) => [q, 0.6]),
  ...GRIPS.map((q, i) => [q, 0.7 + 0.2 * i]),
  [TURNS, 0.6],
  [LOOSE, 0.6],
  [PRESS, 0.6],
  [CUTS, 1.8],
  [OUT, 1.5],
  ...COUGHS.map((q) => [q, 0.9, 0.12]),
];

const MOUTH = [HOLE[0], HOLE[1], -90],
  SPEED = 235,
  HALF = { star: 15, fly: 60, leaf: 78, torch: 250 },
  RAD = Math.PI / 180;

const carried = (s0, d0, q, k = 1) => {
  const Q = at(...q),
    D = Q[2] - MOUTH[2],
    v = [Q[0] - MOUTH[0], Q[1] - MOUTH[1]],
    l = Math.hypot(...v) || 1,
    a0 = air(s0);
  return (s) => {
    const d = d0 - SPEED * k * (air(s) - a0),
      u = d / D,
      g = 40 * clamp(1 - u);
    return [MOUTH[0] + v[0] * u + (v[0] / l) * g, MOUTH[1] + v[1] * u + (v[1] / l) * g, MOUTH[2] + d, u];
  };
};

const eaten = (f, from, to) => {
  for (let s = from; s < to; s += 0.1) if (f(s)[3] < 0) return s;
  return to;
};
const { near, aside } = road({ heart, lens, half: (f) => HALF[f.k], a: 0, b: 256 }),
  polar = (a, R, y = 214.7) => [320 + R * Math.cos(a * RAD), y + R * Math.sin(a * RAD), ZH];

export const STARS = Array.from({ length: 13 }, (_, i) => 32.2 + 0.4 * i).flatMap((s0, i) =>
  [0, 1, 2, 3, 4].map((m) => {
    const g = (k) => hash(i * 7.3 + m * 3.1 + k),
      w = carried(s0, 0, polar(90 + 72 * m + 15 * i, 150 + 90 * g(1)), 1 + 0.12 * (g(2) - 0.5));
    return { k: 'star', s0, at: w, gone: eaten(w, 40, 60), size: 0.95 + 0.25 * g(3), i: i * 5 + m };
  }),
);
export const FLIES = Array.from({ length: 24 }, (_, i) => {
  const g = (k) => hash(i * 5.7 + k + 40),
    s0 = 40.2 + 3.0 * (i / 24);
  return aside(
    (d) => {
      const w = carried(s0, 2050, polar(360 * ((i * 0.382) % 1) + d, 60 + 230 * g(1), 250), 1.15 + 0.5 * g(2));
      return { k: 'fly', s0, at: w, gone: eaten(w, s0 + 1, 64), size: 0.24 + 0.08 * g(3), i };
    },
    6,
    9 * g(4),
  );
}).filter(Boolean);

export const COUGHED = Array.from({ length: 11 }, (_, i) => {
  const g = (k) => hash(i * 6.1 + k + 90),
    s0 = 52.3 + 0.16 * i;
  return aside(
    (d) => {
      const Q = at(...polar(360 * ((i * 0.382) % 1) + d, 90 + 210 * g(1), 250)),
        v = 330 + 90 * g(2);
      return {
        k: 'fly',
        s0,
        gone: s0 + 7,
        size: 0.26 + 0.08 * g(3),
        i,
        at: (s) => {
          const u = ((s - s0) * v) / (Q[2] - MOUTH[2]);
          return [lerp(MOUTH[0], Q[0], u), lerp(MOUTH[1], Q[1], u), MOUTH[2] + (s - s0) * v, u];
        },
      };
    },
    6,
    9 * g(4),
  );
}).filter(Boolean);

export const STORM = Array.from({ length: 124 }, (_, i) => {
  const g = (k) => hash(i * 4.3 + k + 130),
    s0 = 95.4 + 30 * (i / 124),
    fly = i % 6 === 5;
  return aside(
    (d) => {
      const w = carried(s0, 2060, polar(360 * ((i * 0.618) % 1) + d, 80 + 320 * g(1) ** 0.8, 240), 1.1 + 0.5 * g(2));
      return {
        k: fly ? 'fly' : 'leaf',
        young: 1,
        s0,
        at: w,
        gone: eaten(w, s0 + 1, 134),
        size: fly ? 0.26 + 0.08 * g(3) : 0.5 + 0.36 * g(3),
        i,
        turn: [6 * g(5), 1.6 * (g(6) - 0.5), 6 * g(7), 2.2 * (g(8) - 0.5)],
      };
    },
    8,
    14 * g(4),
    24,
  );
}).filter(Boolean);

export const AIMED = STRINGS.flatMap((hit, i) => {
  const p = FALLS(hit - 3.4),
    to = GULPED[i + 1],
    a =
      Math.atan2(to[1] - p[1], to[0] - p[0]) +
      ((p[1] * (to[0] - p[0]) - p[0] * (to[1] - p[1]) < 0 ? -1 : 1) * Math.PI) / 2,
    v = 200;
  return Array.from({ length: 5 }, (_, j) => {
    const h = hit + 0.3 * j;
    return {
      k: 'star',
      young: 1,
      s0: h - 4.5,
      hit: h,
      gone: h + 7.4,
      size: 1.02 + 0.2 * hash(i * 3.7 + j * 1.9),
      i: i * 7 + j,
      at: (s) => {
        const q = v * (h - s),
          u = q > 0 ? (62 * q) / 900 : 0,
          k = q > 0 ? 1 : lerp(1, 0.35, clamp(-q / 1400)),
          [x, y] = aslant(s, p[0] * k + u * Math.cos(a), p[1] * k + u * Math.sin(a));
        return [x, y, depth(s) + q, 1 + 0.06 * (s - h)];
      },
    };
  });
});
export const DRAWN = Array.from({ length: 12 }, (_, i) => 130.6 + 4 * i)
  .filter((q) => q < 175)
  .flatMap((s0, i) =>
    [0, 1, 2, 3, 4].map((m) => {
      const g = (k) => hash(i * 5.3 + m * 2.9 + k + 200),
        v = 230 + 40 * g(1),
        pass = s0 + 900 / v,
        R = 128 + 56 * g(2);
      for (let k = 0; k < 40; k++) {
        const d = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5,
          a = (90 + 72 * m + 23 * i + 10 * (g(3) - 0.5) + d) * RAD,
          f = {
            k: 'star',
            young: 1,
            s0,
            gone: s0 + 11,
            size: 0.9 + 0.25 * g(4),
            i: i * 5 + m,
            at: (s) => {
              const q = 900 - v * (s - s0),
                r = lerp(44, R, clamp((q + 1500) / 1500)) * (1 + 0.2 * clamp(q / 900)),
                w = a + 0.05 * (s - s0),
                [x, y] = aslant(s, r * Math.cos(w), r * Math.sin(w));
              return [x, y, depth(s) + q, 1 + 0.06 * (s - s0)];
            },
          };
        if (near(f, s0, pass + 2.2)[0] >= 5 + 10 * g(5)) return f;
      }
      return null;
    }),
  )
  .filter(Boolean);

export const HURLS = HURLED.flatMap((hit, i) => {
  const p = DRIFTS(hit - 3.2),
    v = 430;
  return Array.from({ length: 5 }, (_, j) => {
    const h = hit + 0.3 * j;
    return {
      k: 'star',
      young: 1,
      s0: h - 3.9,
      hit: h,
      gone: h + 2.3,
      size: 1.02 + 0.2 * hash(i * 4.1 + j * 2.3),
      i: i * 9 + j,
      at: (s) => {
        const q = v * (s - h),
          k = q < 0 ? lerp(1, 0.12, clamp(-q / 1680)) : 1 + q / 700,
          [x, y] = aslant(s, p[0] * k, p[1] * k);
        return [x, y, depth(s) + q, 1 + 0.1 * (s - h)];
      },
    };
  });
});
export const THROWN = Array.from({ length: 13 }, (_, i) => 225.4 + 0.95 * i)
  .flatMap((s0, i) =>
    [0, 1, 2, 3, 4].map((m) => {
      const g = (k) => hash(i * 6.7 + m * 3.3 + k + 300),
        v = 400 + 90 * g(1),
        R = 118 + 122 * g(2);
      for (let k = 0; k < 40; k++) {
        const d = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 5,
          a = (90 + 72 * m - 31 * i + 12 * (g(3) - 0.5) + d) * RAD,
          f = {
            k: 'star',
            young: 1,
            s0,
            gone: s0 + 2700 / v,
            size: 0.9 + 0.3 * g(4),
            i: i * 5 + m,
            at: (s) => {
              const q = -1750 + v * (s - s0),
                r = lerp(R, 40, clamp(-q / 1700)),
                [x, y] = aslant(s, r * Math.cos(a), r * Math.sin(a));
              return [x, y, depth(s) + q, 1 + 0.1 * (s - s0)];
            },
          };
        if (near(f, s0, f.gone)[0] >= 5 + 8 * g(5)) return f;
      }
      return null;
    }),
  )
  .filter(Boolean);

export const SPAT = [COUGHS[0], COUGHS[3]].flatMap((s0, n) => {
  const Q = heart(s0),
    v = 350;
  return [0, -1, 1, 0, -1, 1].map((m, j) => {
    const b = s0 + 0.13 * j,
      q = [Q[0] + 13 * m, Q[1] + 4 * Math.abs(m)];
    return {
      k: 'star',
      young: 1,
      s0: b,
      hit: b + (Q[2] - MOUTH[2]) / v,
      gone: b + 6,
      size: 1.0 + 0.2 * hash(n * 3.1 + j),
      i: j + 5 * n,
      at: (s) => {
        const u = ((s - b) * v) / (Q[2] - MOUTH[2]);
        return [lerp(MOUTH[0], q[0], u), lerp(MOUTH[1], q[1], u) + 60 * u * (u - 1), MOUTH[2] + (s - b) * v, u];
      },
    };
  });
});
export const CHOKED = COUGHS.flatMap((s0, n) =>
  Array.from({ length: 13 }, (_, i) => {
    const g = (k) => hash(n * 17.3 + i * 4.1 + k + 400),
      kind = i === 0 && n < 5 && n !== 2 ? 'torch' : i % 4 === 1 ? 'fly' : i % 4 === 3 ? 'star' : 'leaf',
      v = 420 + 160 * g(1),
      big = kind === 'torch';
    return (big ? (f) => f(0) : (f) => aside(f, 6, 12 * g(9), 24))((d) => {
      const Q = at(
          ...polar(
            big ? (n % 2 ? -28 : -152) : 360 * ((i * 0.382 + n * 0.17) % 1) + d,
            big ? 380 : 70 + 250 * g(2),
            240,
          ),
        ),
        D = Q[2] - MOUTH[2];
      return {
        k: kind,
        young: 1,
        s0: s0 + 0.5 * g(3),
        gone: s0 + 5.5,
        size: kind === 'torch' ? 0.62 : kind === 'fly' ? 0.28 : kind === 'star' ? 1.1 : 0.62 + 0.3 * g(4),
        i: i + 3 * n,
        turn: [6 * g(5), 3 * (g(6) - 0.5), 6 * g(7), 3 * (g(8) - 0.5)],
        at: (s) => {
          const u = ((s - s0) * v) / D;
          return [lerp(MOUTH[0], Q[0], u), lerp(MOUTH[1], Q[1], u) + 26 * u * u, MOUTH[2] + (s - s0) * v, u];
        },
      };
    });
  }),
).filter(Boolean);

const SITS = Array.from({ length: 14 }, (_, i) => {
  const g = (k) => hash(i * 9.1 + k + 70);
  return {
    i,
    s0: 15.4 + 0.42 * i,
    a: 360 * ((i * 0.618) % 1),
    r: 0.25 + 0.6 * g(1),
    o: at(...polar(((i * 0.618) % 1 < 0.5 ? 10 : 70) + 100 * ((i * 0.618) % 1), 330 + 60 * g(2), 240), 1750),
    turn: 6 * g(3),
    size: 0.28 + 0.08 * g(4),
  };
});
const sitting = (q, s) => {
  const F = flower(Math.max(BUD, Math.min(s, TEARS - 0.01))),
    a = (q.a + 9 * Math.floor(s * 0.7 + 3 * hash(q.i))) * RAD,
    p = [
      F.x + q.r * F.foot * Math.cos(a) * F.wide,
      F.y + q.r * F.foot * Math.sin(a) * F.tall,
      F.z + 1.15 * F.foot * F.puff * (1 - q.r ** 2.4) ** 0.6 + 8,
    ];
  if (s < q.s0) return null;
  if (s < q.s0 + 5) {
    const u = (s - q.s0) / 5,
      k = E.io(u),
      w = 46 * Math.sin(Math.PI * u);
    return {
      p: [0, 1, 2].map(
        (j) =>
          lerp(q.o[j], p[j], k) +
          (j === 0 ? w * Math.sin(s * 3.1 + q.i) : j === 1 ? w * Math.cos(s * 2.3 + q.i * 2) : 0),
      ),
      flies: true,
    };
  }
  if (s < TEARS) return { p, flies: false };
  const x = s - TEARS;
  return x > 5
    ? null
    : { p: [p[0] + 150 * x * Math.cos(a), p[1] + 150 * x * Math.sin(a) - 30 * x, p[2] + 260 * x], flies: true };
};

const SOOT = keys([
    [73, 0],
    [80, 0.13],
    [88, 0.25],
    [91, 0.36],
    [95, 0.4],
  ]),
  fireLamp = (on, s, k) => {
    const P = on.map(([i]) => {
        const T = torch(i, s);
        return V.add(T.mouth, T.d, 170);
      }),
      m = P.reduce((a, b) => V.add(a, b)).map((v) => v / P.length);
    return [m[0] / 2, (m[1] + 120) / 2, m[2] / 2 + 60, (P.length > 1 ? 2.6 : 2.0) * k, [1, 0.52, 0.17], 230];
  };

const TRAP = GRIPS.map((q, i) =>
    swing([
      [0, 0],
      ...SNAPS.flatMap((p) => [
        [p - 0.15, 0.62, 0.045, 0.9],
        [p + 0.35, 0, 0.1, 0.9],
      ]),
      [q - 0.12, 1, 0.06, 0.62],
      [LOOSE + 0.12 * i, 0, 0.07, 0.8],
    ]),
  ),
  NARROW = swing([
    [0, 126],
    [SNAPS[0], 112, 0.12, 0.5],
    [GRIPS[0], 100, 0.12, 0.5],
    [LOOSE, 128, 0.12, 0.45],
    [CUTS, 176, 0.1, 0.5],
  ]),
  held = (s) => sstep(s, GRIPS[0], GRIPS[2]) * (1 - sstep(s, LOOSE, LOOSE + 0.5)),
  deeper = (n, s) => {
    const T = s * SIX,
      g = swell(s),
      hit = Math.exp(-((s % 4) * SIX) / 0.05),
      last_ = n === 4 && s > 181,
      hole = last_ ? NARROW(s) + 5 * g * held(s) - 8 * hit * held(s) : 126 + 12 * g - 14 * hit;
    return {
      x: HOLE[0],
      y: HOLE[1],
      z: HOLE[2],
      foot: 214,
      petals: [-8, 74 + 5 * g, 2300],
      star: 0.6,
      wave: 2.2 * T + n,
      wobble: [5 * T + n, 0.5],
      hole,
      thick: (217 - hole) / 2,
      high: 64 + 12 * hit,
      ...(last_ && s < CUTS
        ? {
            thorns: TRAP.map((f) => clamp(f(s), 0, 1.15)),
            holds: [...(s < SNAPS[2] + 0.6 ? [0, 10] : DRIFTS(s)), Math.max(30, depth(s) + 4 * CELL + 30)],
          }
        : {}),
      roll: rolled(s) + 170 * n,
      swallow: 0.28,
      end: 0,
      dusk: 0.9,
      open: n < 4,
      deep: n < 4 ? 1000 : 3000,
      belly: n < 4 ? 330 : 0,
    };
  };
const gone = (n, s) => eyeAt(s)[2] < -n * CELL - 800;

const rise = (n, s) =>
  n > 1 ? sstep(-eyeAt(s)[2], (n - 2) * CELL + 800, (n - 2) * CELL + 1700) : 1 - sstep(s, 249, 255);

const flees = (s) => sstep(s, CUTS + 0.2, CUTS + 1.6) * (1 - sstep(s, OUT - 2, OUT + 0.2)),
  unlit = (s) => Array(3).fill(lerp(1, 0.25, flees(s)));

const goes = (s, into = (p) => p) => {
  const d = 0.1,
    a = into(eyeAt(s - d)),
    b = into(eyeAt(s + d));
  return [
    ...b.map((v, i) => v - a[i]),
    ((lens(s + d).pitch || 0) - (lens(s - d).pitch || 0)) * RAD,
    rolled(s + d) - rolled(s - d),
  ].map((v) => v / (2 * d));
};

const night = keys([
  [0, 1],
  [GRIPS[2], 1],
  [DARK + 0.2, 0.42, 'out'],
  [DARK + 2.4, 0.07],
  [TURNS - 0.2, 0.07],
  [TURNS + 0.3, 0.3, 'out'],
  [LOOSE, 0.34],
  [CUTS, 0.34],
  [CUTS + 0.2, 1.5, 'cut'],
  [CUTS + 2, 1],
]);

const CUT = () => [...aslant(CUTS, 0, -20), -4 * CELL + 170],
  GLINT = () => [...aslant(CUTS, 40, -162), -4 * CELL + 170],
  TILT = 24;
const gloom = (s) =>
  s < PRESS || s > 229
    ? 1
    : s < CUTS
      ? lerp(1, 0.3, E.out(norm(s, PRESS + 0.1, CUTS - 0.5)))
      : lerp(0.75, 1, norm(s, CUTS, CUTS + 4));
const FACES = [
  32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
];
async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    bloom = await blooms(S, him),
    fly = await shots(S, { n: 220 }),
    thin = lines(S, { n: 64 }),
    bugs = await pips(S, { n: 96, file: 'assets/bloom/things.png', names: BLOOM }),
    things = await cards(S, { n: 160, file: 'assets/bloom/things.png', names: BLOOM }),
    fire = await flames(S),
    inner = await giant(S, { order: 10.3 }),
    petals = await blooms(S, inner, { order: 10.2 }),
    blade = slash(S),
    box = prompt(S, { w: 890, h: 204 }),
    TEXT = order(S, EN, SAID),
    glass = { over: true, order: 60 },
    flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
    W = 96;
  const was = S.add({ frag: flat, ...glass, vis: false, x: 640 - W / 2, y: 672, w: W, h: 26, v0: [0.47, 0, 0, 0] }),
    life = S.add({
      frag: flat,
      ...glass,
      order: 61,
      vis: false,
      x: 640 - W / 2,
      y: 672,
      w: W,
      h: 26,
      v0: [1, 1, 0.02, 0],
    });
  let tf = 0,
    st = null,
    seen = [true, false];

  const again = (G, B, n, t, s, here, drum, hard) => {
    const C = cell(HOLE[0], HOLE[1], -n * CELL, n * FIFTH),
      e = C.into(eyeAt(s)),
      h = C.into(here),
      h3 = [h[0] / 2, (h[1] + 120) / 2, h[2] / 2],
      far = e[2] - HOLE[2],
      k =
        (n === 1 ? E.out(norm(s, SNAP, SNAP + 0.8)) * (s < IN ? 0.75 + 0.25 * hash(Math.floor(t * 24)) : 1) : 1) *
        lerp(1, 0.55, sstep(far, 3200, 5200)) *
        (n === 4 ? night(s) : 1) *
        rise(n, s),
      kl = k * lerp(1, 0.36, flees(s)),
      sleeps = (i) => n === 4 && s > 186.5 + 4 * hash(i * 7.7) && s < TURNS + 0.4 * hash(i * 3.3);
    G.cell(C);
    const look = (g, i) => {
      const [ex, ey] =
          g === 'eye'
            ? [
                [194, 131],
                [447, 131],
              ][i]
            : EYES[i] || [320, 200],
        a = Math.atan2(h3[1] - ey, h3[0] - ex),
        b = g === 'eyes' ? a - (EYES[i][4] * Math.PI) / 180 : a;
      return g === 'eyes' ? [22 * Math.cos(b), 11 * Math.sin(b)] : [9 * Math.cos(b), 5 * Math.sin(b)];
    };
    const how = (g, i, o) => {
      if (
        [
          'mon',
          'burst',
          'flip',
          'jaw',
          'flesh',
          'trunk',
          'bark',
          'roots',
          'tails',
          'arum',
          'stalk',
          'maw',
          'vines',
          'dodder',
        ].includes(g) ||
        (g === 'loops' && o.loop === 3)
      )
        return null;
      if (g === 'eyes')
        return EYES[i][5] || Math.hypot(EYES[i][0] - 320, EYES[i][1] - 215) < 136 ? null : clear(g, i, o, s);
      if (g === 'arm') return { dy: 30 * drum - 10, dz: 16, dr: -0.1 * drum };
      if (g === 'six') return { glow: 0.16, ...clear(g, i, o, s) };
      if (g === 'thorn' || g === 'pipe') return clear(g, i, o, s);
      return {};
    };
    const [P, H] = body(t + 5.3 * n, {
      how,
      wild: 1.2 + 0.8 * drum,
      jolt: [0, 6 * drum],
      look,
      lid: (i) => (sleeps(i) ? 0 : hash(Math.floor(t * 9) * 1.7 + i * 5.1 + n) < 0.08 ? 1 : 3),
    });
    B.set([{ ...deeper(n, s), goes: goes(s, C.into), near: 1, tint: unlit(s).map((v) => v * rise(n, s)) }]);
    G.set(P, H, {
      lamp: [318, 110, 190, (2.3 + 0.4 * drum) * kl * (0.92 + 0.16 * hash(Math.floor(t * 22) + n))],
      colour: [0.84, 0.93, 1],
      reach: 330,
      red: [320, 200, 0.42 * kl, 460],
      face: PIC.laugh + [16, 17, 18][Math.floor(t * 14 + n) % 3],
      bright: 1.25 * k,
      snow: 0.04,
      torn: 1 + 7 * hard,
      clock: t + n,
      depth: 640,
      all: 0.026 * k,
      front: [
        [320, 180, 380, 1.5 * kl, [1, 0.96, 0.88], 260],
        [320, 330, 700, 0.9 * kl, [1, 0.96, 0.88], 220],
        [
          h3[0],
          h3[1] - (n === 4 && s > 186 ? 60 : 130),
          h3[2] + 120,
          n === 4 && s > 186 ? lerp(0.5, 0.95, 1 - night(s)) : 0.5,
          [0.92, 0.95, 1],
          n === 4 && s > 186 ? 120 : 200,
        ],
      ],
    });
  };
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        s2 = s + SH / SIX,
        P = [],
        H = [],
        L = [],
        T = [],
        D = [],
        G = [],
        here = heart(s),
        h3 = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        blow = BLOWS.findLast((q) => s >= q[0]) || [0, 0],
        ago = (s - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        glare = hard * (blow[2] ?? 1),
        drum = Math.exp(-((s % 4) * SIX) / 0.075),
        tick = Math.floor(t * 30),
        open = s >= TEARS,
        w = wind(s);

      const look = (g, i) => {
        const [ex, ey] =
            g === 'eye'
              ? [
                  [194, 131],
                  [447, 131],
                ][i]
              : g === 'flip'
                ? [i ? 381 : 260, 196]
                : EYES[i],
          a = Math.atan2(h3[1] - ey, h3[0] - ex);
        if (g === 'eyes') {
          const b = a - (EYES[i][4] * Math.PI) / 180;
          return [22 * Math.cos(b), 11 * Math.sin(b)];
        }
        return g === 'eye' ? [9 * Math.cos(a), 5 * Math.sin(a)] : [4 * Math.cos(a), 7 * Math.sin(a)];
      };
      const wiped = (g, side) => WIPED.some((q) => q[1] === g && (q[2] < 0 || q[2] === side) && s >= q[0]),
        covered = s >= TEARS + 2.2,
        back = E.in(norm(s, ENTER, ENTER + 4.5));
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst') return null;
        if (g === 'flip' || g === 'jaw') return wiped(g, o.side) ? null : {};
        if (g === 'flesh') return open || (o.n !== 'flesh' && wiped('nose', -1)) ? null : {};
        if (g === 'arum' && open) return null;
        if (['trunk', 'bark', 'roots', 'tails', 'arum', 'stalk', 'maw', 'vines'].includes(g))
          return covered ? null : clear(g, i, o, s);
        if (g === 'dodder') return back >= 1 ? null : { a: 1 - back };
        if (g === 'loops' && o.loop === 3) return s >= BUD ? null : {};
        if (g === 'eyes') {
          if (EYES[i][5]) return wiped('you', -1) ? null : {};
          if (open && Math.hypot(EYES[i][0] - 320, EYES[i][1] - 215) < 136) return null;
          return clear(g, i, o, s);
        }
        if (g === 'arm') return { dy: 30 * drum - 10, dz: open ? 16 : 0, dr: -0.1 * drum };
        if (g === 'thorn') return { dr: 0.08 * drum, ...clear(g, i, o, s) };
        if (g === 'six') return { glow: 0.16 + 0.4 * hard, ...clear(g, i, o, s) };
        if (g === 'pipe') return clear(g, i, o, s);
        return {};
      };
      const [parts, hoses] = body(t, {
        how,
        wild: 1.2 + 0.8 * drum,
        jolt: [ago < 0.2 ? (hash(tick) - 0.5) * 9 * hard : 0, 6 * drum + 5 * hard],
        look,
        lid: (i) => (hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.08 ? 1 : 3),
      });
      P.push(...parts);
      H.push(...hoses);
      for (const [q, , , x, y, w_, h_] of [...WIPED, ...WITH]) {
        const a = (s - q) * SIX;
        if (a > -0.034 && a < 0.022) {
          const [X, Y] = [x * 2, y * 2 - 120];
          T.push({ a: [X - w_, Y, 40], b: [X + w_, Y, 40], w: h_ * 2, c: [1, 0.97, 0.94] });
        }
      }
      const F = flower(s);
      if (F) {
        const F2 = flower(s2);
        F.to = [0, F2.y - F.y, 0, (F2.roll || 0) - (F.roll || 0)];
        F.goes = goes(s);
        F.tint = unlit(s);
        F.near = sstep(s, 113, 127) * (1 - sstep(s, 236, 240));
        if (F.tongue && s > TEARS + 3) {
          const l = (here[2] - F.z) / Math.sin(1.54),
            under = onTongue(F, l, (640 - here[0]) / F.tongue[3]),
            up = under[1] - here[1];
          F.shade = [l - 8, (640 - here[0]) / F.tongue[3], 20 + 0.3 * Math.max(up, 0), 0.62 * clamp(1 - up / 190)];
          F.hair = [clamp(w, -1, 1.2) * (0.6 + 0.4 * swell(s)), 34, clamp((s - TEARS - 3) / 3), Math.abs(w)];
          if (s > 44 && s < 57) {
            F.spines = [
              MIDST[0] - F.z - rolled(s) + rolled(HOLDS[1]),
              640 - heart(HOLDS[1])[0],
              0.42 + 0.22 * norm(s, 47, 52),
              80,
            ];
            F.up = pricked(s);
          }
        }
      }
      bloom.set(F ? [F] : []);

      const ez = eyeAt(s)[2];
      for (const f of [...STARS, ...DRAWN, ...AIMED, ...THROWN, ...HURLS, ...CHOKED, ...SPAT]) {
        if (f.k !== 'star') continue;
        if (!lives(f, s)) continue;
        const p = way(f, s);
        if (p[2] > ez - 40) continue;
        const q = way(f, s2),
          z = f.size * lerp(0.6, 1, clamp(p[3])),
          o = {
            k: 'star',
            x: p[0],
            y: p[1],
            z: p[2],
            s: z,
            r: p[3] * 5 + f.i,
            to: [q[0] - p[0], q[1] - p[1], q[2] - p[2], (q[3] - p[3]) * 5],
          };
        L.push({ ...o, x: o.x + 3.5 * z, y: o.y + 6 * z, z: o.z - 3, s: 1.16 * z, c: [0.05, 0.01, 0.015], lay: 1 }, o);
      }
      const flick = 0.91 + 0.18 * hash(Math.floor(t * 24) + 0.5),
        on = BURSTS.map(([b, k]) => [
          k,
          E.out(norm(s, b + BORN, b + BORN + 0.8)) * (1 - norm(s, b + DIES, b + DIES + 1.6)),
        ]).filter((q) => q[1] > 0),
        burning =
          Math.min(
            1,
            on.reduce((o, q) => o + q[1], 0),
          ) * flick,
        R = [];
      for (const f of FIRE) {
        const p = flame(f, s);
        if (!p) continue;
        const q = flame(f, s2) || p;
        R.push({
          x: p.p[0],
          y: p.p[1],
          z: p.p[2],
          s: p.s * (0.94 + 0.22 * drum),
          age: p.age,
          bri: 1.22,
          r: f.g[0] * 6.28 + s * 0.5 * (f.g[1] - 0.5),
          to: V.add(q.p, p.p, -1),
        });
      }
      fire.set(R);
      if (s > 61.5 && s < 128)
        for (const k of [0, 1]) {
          const a = torch(k, s),
            b = torch(k, s2),
            v = V.unit(V.cross(V.add(eyeAt(s), a.m, -1), a.d)),
            dots = (p) => [p[0] / 2, (p[1] + 120) / 2, p[2] / 2],
            [e0, way_] = stub(a, eyeAt(s), k),
            e1 = stub(b, eyeAt(s2), k)[0],
            end = V.add(
              V.add(e0, way_, -16),
              a.d,
              a.off ? (48 + 14 * Math.sin(s * 7 + k)) * E.out(norm(s, RIPS[k], RIPS[k] + 0.9)) : 0,
            ),
            m = k ? 1 : -1;
          if (!a.gone)
            G.push({
              k: 'torch',
              p: a.m,
              u: V.mul(a.d, TORCH / 2),
              v: V.mul(v, (k ? -1 : 1) * TORCH * 0.0665 * 1.3),
              back: -1,
              light: 1.12 + 0.3 * burning,
              rim: 1.8,
              to: V.add(b.m, a.m, -1),
            });
          H.push({
            g: 'torch',
            p: [[320 + m * 420, 60, -110], [320 + m * 330, 40, -70], dots(V.add(e0, way_, 170)), dots(end)],
            r: [15, 9.5],
            kind: 0,
            ring: 10,
            tint: [1.5, 1.5, 1.5],
            to: V.mul(V.add(e1, e0, -1), 0.5),
          });
        }
      if (s > 53.5 && s < CUTS + 2.4) {
        const E0 = eyeAt(s),
          a = sign(s),
          b = sign(s2),
          size = BLOOM.sign.slice(2).map((v) => (v * SCALE) / 2);
        const face = V.dot(V.cross(a.ex, a.ey), V.add(E0, a.c, -1)) > 0;
        G.push({
          k: face ? 'sign' : 'back',
          p: a.c,
          u: V.mul(a.ex, face ? size[0] : -size[0]),
          v: V.mul(a.ey, size[1]),
          light: face ? 0.93 : 1.05,
          gleam: face ? 0.8 : 0.35,
          soot: face ? SOOT(s) : 0,
          fire: s > 70 ? 0.9 * burning : 0,
          to: V.add(b.c, a.c, -1),
        });
        const chain = (from, to, n, side, d, open = []) => {
          const l = Math.hypot(...V.add(to, from, -1)),
            up = V.unit(V.add(to, from, -1));
          let x = 0;
          for (let j = 0; j < n && x < l; j++) {
            const o = open.includes(j),
              k = o ? 'link2' : j % 2 ? 'link0' : 'link1',
              step = o ? PITCH + 9 : PITCH,
              p = V.add([from[0], from[1], from[2] + 3], up, x),
              z = p[2];
            x += step;
            if (p[1] < side.top) break;
            if (z > ez - 90) break;
            G.push({
              k,
              ...link(V.add(p, up, step), p, E0, BLOOM[k].slice(2), LINK, o ? 1.2 : 1),
              light: 0.98,
              rim: 1.6,
              to: d,
            });
          }
        };
        a.h.forEach((h, i) => {
          const d = V.add(b.h[i], h, -1),
            top = { top: s < 96 ? 20 : s < SNAP + 6 ? -400 : -1e9 };
          if (s > 183.2) return chain(h, a.A[i], s > CUTS ? 5 : 24, top, d);
          if (s < SNAP || (i === 1 && s < LAST))
            return chain(h, a.A[i], 24, top, d, i ? GIVES.filter((q) => s >= q[0]).map((q) => q[1]) : []);
          const x = s - (i ? LAST : SNAP),
            w = hang(INTO(s) + 0.1 * Math.sin(s * 3 + i), LEFT(s) + 0.12 * Math.sin(s * 2.3 + i)),
            l = lerp(i ? 361 : 250, i ? 210 : 230, E.out(norm(x * SIX, 0, 0.07))),
            tip = V.add(a.A[i], w, l - 60 * kick(x * SIX, 0.4, 0.3)),
            up = E.io(norm(s, 179.8, 183.2));
          chain(
            h,
            V.add(V.mix(V.add(h, w, 400), a.A[i], up), a.ex, (i ? 1 : -1) * 300 * Math.sin(Math.PI * up)),
            Math.round(lerp(3, 18, up)),
            { top: -1e9 },
            d,
          );
          if (s < 134) chain(tip, a.A[i], 12, { top: -400 }, [0, 0, 0]);
        });
      }
      const buzz = (f, p, q, flies, turn) => {
        const fl = flies ? Math.floor(t * 30 + f.i) % 2 : 0,
          j = (k) => (flies ? 7 * (hash(tick * 1.3 + f.i * 5 + k) - 0.5) : 0);
        D.push({
          k: `fly${flies ? fl : 1}`,
          x: p[0] + j(1),
          y: p[1] + j(2),
          z: p[2],
          s: f.size,
          r: turn + (flies ? 0.25 * Math.sin(t * 9 + f.i) : 0),
          light: 0.95,
          to: [q[0] - p[0], q[1] - p[1], q[2] - p[2], 0],
        });
      };
      for (const f of [...FLIES, ...COUGHED, ...STORM, ...CHOKED]) {
        if (f.k !== 'fly') continue;
        if (!lives(f, s)) continue;
        const p = way(f, s);
        if (p[2] < ez - 60) buzz(f, p, way(f, s2), true, Math.atan2(MOUTH[1] - p[1], MOUTH[0] - p[0]) + Math.PI / 2);
      }
      for (const f of [...STORM, ...CHOKED]) {
        if ((f.k !== 'leaf' && f.k !== 'torch') || !lives(f, s)) continue;
        const p = way(f, s),
          q = way(f, s2);
        if (p[2] > ez - 60) continue;
        const k = f.k === 'torch' ? f.k : `leaf${f.i % 4}`,
          [, , w_, h_] = BLOOM[k],
          r = f.turn[0] + f.turn[1] * s,
          y = f.turn[2] + f.turn[3] * s,
          c = [Math.cos(r), Math.sin(r), Math.cos(y), Math.sin(y)];
        G.push({
          k,
          p: p.slice(0, 3),
          u: V.mul([c[0], c[1], 0], (w_ * f.size) / 2),
          v: V.mul([-c[1] * c[2], c[0] * c[2], c[3]], (h_ * f.size) / 2),
          light: 1.1,
          rim: 2.4,
          to: [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
        });
      }
      for (const f of SITS) {
        const a = sitting(f, s),
          b = a && sitting(f, s2);
        if (a && a.p[2] < ez - 60)
          buzz(f, a.p, b ? b.p : a.p, a.flies, f.turn + Math.floor(s * 0.7 + 3 * hash(f.i)) * 0.8);
      }

      const v = [heart(s + 0.15), heart(s - 0.15)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = clamp(Math.hypot(...sp) / 14),
        side = Math.abs(sp[0]) > Math.abs(sp[1]),
        e = heart(s2);
      L.push({
        k: 'heart',
        x: here[0],
        y: here[1],
        z: here[2],
        s: LIFESIZE,
        r: rolls(s) * (s > 124 ? 1 : 0),
        bri: flicker(t, HURTS),
        sx: 1 + (side ? 0.12 : -0.08) * fast,
        sy: 1 + (side ? -0.08 : 0.12) * fast,
        to: [e[0] - here[0], e[1] - here[1], e[2] - here[2], 0],
      });
      if (s >= OUT && s < 252) {
        const a = (s - OUT) * SIX,
          up = 700 * E.in(norm(s, 250.4, 252)),
          y0 = 84,
          hop = (i) => 44 * Math.abs(Math.sin(Math.min(1, Math.max(0, a - 0.05 * i) / 0.3) * Math.PI)),
          half = 330 * E.out(norm(s, OUT - 0.2, OUT + 1.4)),
          yb = 226 + 7 * kick(a, 0.14, 0.14) - up,
          left = 1 - 0.26 * E.out(norm(s, OUT, OUT + 4));
        ['2', '6'].forEach((d, i) =>
          L.push({
            k: `n${d}`,
            x: 582 + 122 * i,
            y: y0 - hop(i) - up,
            z: 170,
            s: 5.2,
            sy: 1 + 0.5 * Math.exp(-a / 0.06) * Math.cos(a * 34),
            c: [1, 1, 1],
            lay: 0,
          }),
        );
        for (const [x1, h, col, z] of [
          [1, 46, [0, 0, 0], 172],
          [1, 32, [0.42, 0.01, 0.02], 173],
          [left, 32, [0.02, 1, 0.13], 174],
        ])
          T.push({
            a: [640 - half - (h > 40 ? 7 : 0), yb, z],
            b: [640 - half + 2 * half * x1 + (h > 40 ? 7 : 0), yb, z],
            w: h,
            c: col,
          });
      }
      fly.set(L);
      thin.set(T);
      bugs.set(D);
      things.set(
        G,
        s < 124
          ? [1180, 300, 2000, 0.55]
          : [...V.add(eyeAt(s), [...aslant(s, 1100, -500).map((v, i) => v - HOLE[i]), 0]), 0.4],
      );
      const g = Math.floor(t * 11 + 1e-6),
        pic =
          s < 4 || (s >= ENTER && s < 20) || (s >= TEARS && s < 33)
            ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3]
            : PIC.old - 1 + FACES[((g % FACES.length) + FACES.length) % FACES.length],
        lit = open ? E.out(norm(s, TEARS, TEARS + 1.2)) : 0;
      him.set(P, H, {
        lamp: [
          318,
          lerp(84, 110, lit),
          190,
          (lerp(1.5, 2.3, lit) + lerp(0.7, 0.4, lit) * drum + 0.9 * glare) * (0.92 + 0.16 * hash(Math.floor(t * 22))),
        ],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, 0.42 + 0.5 * glare, 460],
        face: pic,
        late: pic,
        bright: 1.25,
        snow: s < 0.4 ? 0.7 : s > CUTS && s < 246 ? 0.5 : 0.04,
        torn: 1 + 7 * hard,
        clock: t,
        depth: 640,
        all: 0.026,
        front: [
          [320, 180, 380, 0.5 + 1.0 * lit, [1, 0.96, 0.88], 260],
          [320, 330, 700, 0.9 * lit, [1, 0.96, 0.88], 220],
          [h3[0], h3[1] - 130, h3[2] + 120, 0.5, [0.92, 0.95, 1], 200],
          ...(burning > 0 ? [fireLamp(on, s, burning)] : []),
        ],
      });
      seen = [!gone(4, s), s >= SNAP && !gone(3, s)];
      if (gone(0, s)) again(him, bloom, gone(2, s) ? 4 : 2, t, s, here, drum, hard);
      else him.cell(null);
      if (seen[1]) again(inner, petals, gone(1, s) ? 3 : 1, t, s, here, drum, hard);
      else petals.set([]);
      const cu = (s - CUTS) * SIX,
        g_ = norm(s, PRESS + 0.1, CUTS - 0.3);
      blade.set(
        s >= PRESS && cu < 0.4
          ? {
              at: CUT(),
              turn: TILT + (rolls(CUTS) * 180) / Math.PI,
              u: cu >= 0 ? cu : null,
              glint: GLINT(),
              shine: cu < 0 && g_ > 0 ? (g_ < 0.6 ? E.out(g_ / 0.6) : 1 - 0.75 * E.in((g_ - 0.6) / 0.4)) : 0,
              gain: 1 / gloom(s),
            }
          : null,
      );
      Object.assign(fx, { vignette: 0.24, bloom: 0.13 });
      if (slipped(cu)) fx.cut = [0.5, 0.52, TILT * RAD, slipped(cu)];
      fx.exposure *= gloom(s);
      fx.chroma += 0.006 * Math.exp(-ago / 0.06) * Math.min(1, hard);
      fx.least = ago < 0.05 ? 16 : 13;
      st = { s, hard, glare, ago, blow, drum, w };
    },
    pose(t, c) {
      const { s, hard, glare, ago, blow } = st,
        u = clamp((t - tf) / SH + 0.5),
        v = lens(since(t));
      Object.assign(c, { fov: 26, ...v });
      c.y += (12 * blow[1] * kick(ago, 0.14, 0.18)) / v.zoom ** 0.6;
      c.x += (5 * wander(t * 1.3, 3)) / v.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / v.zoom;
      him.shut(u);
      if (seen[1]) inner.shut(u);
      else inner.off();
      fly.shut(u);
      bugs.shut(u);
      blade.show();
      things.shut(u);
      fire.shut(u);
      thin.show();
      deep.set({
        red: s > 124 && s < 238 ? 0 : 0.24 + 0.34 * glare,
        at: [640, 420],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });

      const { n, last } = written(s),
        fresh = (s - last) * SIX,
        down = E.out(clamp((s - ENTER) / 0.9)),
        gone = Math.max(0, s - TEARS - 0.8) * SIX,
        white = s >= ENTER ? 0.9 * Math.exp(-((s - ENTER) * SIX) / 0.035) : 0,
        x = s - 0.4;
      box.show(
        s < 0.4 || gone > 0.5
          ? null
          : {
              what: TEXT,
              n,
              white,
              open: x < 0.3 ? 0.05 : x < 0.6 ? 0.4 : 1,
              time: t,
              age: fresh,
              apart: 0.9 + 2.6 * Math.exp(-fresh / 0.05) * (s < ENTER ? 1 : 0),
              torn: 0.03 + 0.6 * Math.exp(-fresh / 0.05) * (s < ENTER ? 1 : 0),
              cursor: s < ENTER || Math.floor(t * 6) % 2 ? 1 : 0,
              red: 0.8 * Math.exp(-fresh / 0.05),
              y: 268 + 6 * hard + lerp(0, 262, down) + 14 * kick(Math.max(0, (s - ENTER - 0.9) * SIX), 0.14, 0.2),
              s: lerp(1, 0.7, down),
              r: -2.5 * down,
              z: 200,
              sink: gone > 0 ? [HOLE[0], HOLE[1] + 10, 780000 * gone * (0.4 + gone * 1.6)] : null,
            },
      );
      was.vis = life.vis = true;
      {
        const L = LIFE.findLast(([z]) => s >= z),
          before = LIFE[Math.max(0, LIFE.indexOf(L) - 1)][1],
          lost = (s - L[0]) * SIX;
        life.clip = [0, 0, W * lerp(before, L[1], E.out(norm(lost, 0, 0.12))), 26];
        was.x = life.x = 640 - W / 2 + (lost < 0.35 && s > 0 && L[0] > 0 ? (Math.floor(lost * 30) % 2 ? 3 : -3) : 0);
      }
    },
  };
}
export const M5 = [{ id: 'm5', name: '主战 5 · 无限吸气喉咙', t0: START, t1: OVER, build }];
