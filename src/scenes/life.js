import { SIX, lerp, clamp } from '../engine/anim.js';
import { bar } from '../engine/pause.js';

const l = (x = 0, y = 0) => [410 + x, 196 + y],
  r = (x = 0, y = 0) => [872 + x, 196 + y];

const part = (START, from, to, rows) => {
  const sum = rows.reduce((a, q) => a + q[1], 0);
  let v = from;
  return rows.map(([s, n, at, k = 1.5, T = 0.62]) => {
    const was = v;
    v -= ((from - to) * n) / sum;
    if (v < 1e-9) v = 0;
    return { t: bar(START, s), n, at, k, T, was, now: v };
  });
};

export const FIRE = part(240, 1, 0.62, [
  [46, 68, r(0, 10), 1.6],
  [56, 70, l()],
  [60, 72, r()],
  [64, 75, [640, 420]],
  [66, 78, l(-40, 60)],
  [70, 80, r(40, 60)],
  [74, 84, r(0, -10)],
  [78, 86, l(0, 40)],
  [92, 96, r(0, 20), 2.1, 0.9],
]);
export const SILK = part(247, 0.62, 0.28, [
  [51.4, 110, l(-40, 112)],
  [53.4, 112, r(40, 112)],
  [55.4, 113, l(0, 206)],
  [59.4, 115, r(0, 206)],
  [61.4, 117, l(80, 290)],
  [63.4, 120, r(20, -96), 1.8],
  [76, 118, l()],
  [78, 121, r()],
  [86, 122, r()],
  [90, 125, l(), 1.7],
  [104, 128, r(120, 0)],
  [106, 130, l(-120, 0)],
  [116, 134, r(110, -20), 1.9],
  [122, 140, l(-110, -20), 2.2, 0.9],
]);

export const SPEARS = part(255, 0.28, 0, [
  [17, 99, l()],
  [19, 99, r()],
  [25, 99, l(20, 200)],
  [29, 99, r(0, 150)],
  [31, 99, r(-30, 20)],
  [35, 99, l()],
  [39, 99, r(0, 60)],
  [50, 128, l()],
  [52, 132, r(), 1.8],
  [54, 130, l(0, 60)],
  [60, 131, r(0, 60)],
  [76, 136, l()],
  [78, 138, r(), 1.7],
  [80, 140, l(0, 120)],
  [86, 142, r(0, 120)],
  [92, 145, l(-20, 60)],
  [100, 156, r(20, 0), 2.8, 1.3],
]);
export const GUNS = part(266, 1, 0.62, [
  [0, 104, r(40, 0), 2.0],
  [3.4, 20, null],
  [6, 48, null],
  [8.4, 20, null],
  [10.2, 20, null],
  [12, 108, l(-40, 0), 2.0],
  [16, 40, null],
  [20, 40, null],
  [22, 110, r(40, 0), 2.0],
  [26, 40, null],
  [28, 50, null],
  [32, 40, null],
  [36, 40, null],
  [38, 112, l(-20, 0), 1.9],
  [42, 40, null],
  [44, 126, r(40, 0), 2.3, 0.8],
  [48, 44, null],
  [50.6, 48, null],
  [54, 116, l(-20, 20), 1.9],
  [58, 50, null],
  [60, 118, r(40, 20), 1.9],
  [68, 40, null],
  [72.4, 40, null],
  [76, 130, l(-40, 0), 2.2, 0.8],
  [112, 155, r(120, 20), 3.0, 1.2],
]);
export const SLAMS = part(274, 0.62, 0.45, [
  [16, 138, [566, 356], 2.0],
  [20, 60, null],
  [22, 141, [780, 196], 2.0],
  [25.7, 44, null],
  [27.7, 52, null],
  [34, 60, null],
  [38, 146, [640, 176], 2.2],
  [43.7, 60, null],
  [48, 24, null],
  [50, 24, null],
  [52, 24, null],
  [54, 154, [972, 176], 2.4, 0.9],
]);

const MILL = [32, 54],
  WHOLE = 157,
  FRAME = 1 / 30,
  MANY = Math.round(((MILL[1] - MILL[0]) * SIX) / FRAME),
  SAYS = Array.from({ length: MANY }, (_, i) => Math.max(i + 1, Math.round(WHOLE * ((i + 1) / MANY) ** 1.25)));

export const MILLED = part(
  278,
  0.45,
  0.26,
  SAYS.map((n, i) => [MILL[0] + (i * FRAME) / SIX, n - (i ? SAYS[i - 1] : 0), null]),
).map((b) => ({ ...b, kr: 0.72 }));

const small = (L) => L.map((s) => [s, 9, null]);
export const EACH = [
  ...part(282, 0.26, 0.235, [[12, 158, [880, 158], 2.5, 0.5]]),
  ...part(282, 0.235, 0.19, [
    [22, 167, [930, 150], 1.9, 0.26],
    ...small([26, 26.7, 27.4]),
    [28, 176, [930, 176], 2.1, 0.3],
    ...small([32.4, 33.4, 34.4, 35.4]),
    [36, 185, [1130, 176], 1.9, 0.26],
    [38, 194, [150, 176], 2.1, 0.34],
    ...small([39.5, 41, 42.5]),
    [44, 203, [1130, 170], 2.0, 0.24],
    [46, 212, [150, 190], 2.1, 0.24],
    [48, 231, [1124, 190], 2.4, 0.3],
    ...small([49, 50, 50.7, 51.3, 52, 52.6, 53.2]),
  ]),
];
const SAWS = [54, 63.4],
  SAWN_ = Math.round(((SAWS[1] - SAWS[0]) * SIX) / FRAME),
  COUNTS = Array.from({ length: SAWN_ }, (_, i) => Math.round(lerp(270, 378, i / (SAWN_ - 1))));
export const SAWN = part(
  282,
  0.19,
  0.145,
  COUNTS.map((n, i) => [SAWS[0] + (i * FRAME) / SIX, i ? n - COUNTS[i - 1] : 14, null]),
).map((b) => ({ ...b, kr: 0.72 }));
const beside = (i) => [i % 2 ? 300 + ((i * 37) % 46) : 984 - ((i * 53) % 46), 170 + ((i * 29) % 60)];
export const NAILED = part(
  282,
  0.145,
  0.07,
  [
    [64, 384],
    [66, 391],
    [68, 399],
    [70, 408],
    [72, 418],
    [73, 429],
    [74, 441],
    [75, 454],
    [76, 468],
    [77, 483],
    [78, 499],
    [79, 516],
    [80, 534],
    [80.5, 541, 0],
    [81, 548],
    [81.5, 553, 0],
    [82, 558],
    [82.5, 562, 0],
    [83, 566],
    [83.5, 570, 0],
    [84, 574],
  ].map(([s, n, none], i) => [
    s,
    n,
    none === 0 ? null : s === 84 ? [640, 128] : beside(s > 80 ? s : i),
    s === 84 ? 2.9 : 1.7 + 0.03 * i,
    s < 72 ? 0.26 : s < 80 ? 0.17 : s < 84 ? 0.12 : 0.42,
  ]),
);
export const FLOODED = part(282, 0.07, 0.05, [
    [92, 612, [640, 146], 2.3, 0.45],
    ...[100, 102, 108, 112, 116].map((s) => [s, 120, null]),
  ]),
  OURS = part(282, 0.05, 0.012, [[118, 705, [292, 172], 3.7, 0.46]]).map((b) => ({ ...b, clears: 2 })),
  ALL = [...EACH, ...SAWN, ...NAILED, ...FLOODED, ...OURS];

export const THROWN = part(298, 0.012, 0, [[77, 718, [903, 208], 5.0, 1.1]]);

const ROW = [...FIRE, ...SILK, ...SPEARS],
  SECOND = [...GUNS, ...SLAMS, ...MILLED, ...ALL, ...THROWN];

export const RUNS = [
  {
    t: bar(278, MILL[0]),
    t1: bar(278, MILL[1]),
    T: 0.9,
    at: [1094, 96],
    k: 1.7,
    c: [1, 0, 1],
    n: (t) => SAYS[clamp(Math.floor((t - bar(278, MILL[0])) / FRAME + 1e-6), 0, MANY - 1)],
  },
  {
    t: bar(282, SAWS[0]),
    t1: bar(282, SAWS[1]),
    T: 0.24,
    at: [636, 156],
    k: 2.1,
    c: [1, 0, 1],
    n: (t) => COUNTS[clamp(Math.floor((t - bar(282, SAWS[0])) / FRAME + 1e-6), 0, SAWN_ - 1)],
  },
];

export const COMES = bar(240, 40.4),
  WOUND = bar(262) + 171.6 * SIX,
  BREAKS = bar(262) + 352 * SIX,
  LOCKS = BREAKS + 2.3 * SIX,
  LAST = bar(302, 12),
  BURSTS = bar(302, 14);
export const BLOWS = [...ROW, ...SECOND].sort((a, b) => a.t - b.t);

const ONE = (0.45 - 0.26) / MANY,
  KARMA = (() => {
    const L = BLOWS.filter((b) => b.kr || b.clears),
      out = [];
    if (!L.length) return out;
    let k = 0,
      i = 0,
      w = 0;
    for (let n = 0, t = L[0].t; t < LAST; n++, t = L[0].t + n / 60) {
      let new_ = false;
      while (i < L.length && L[i].t <= t + 1e-6) {
        k = L[i].clears ? Math.min(k, L[i].clears) : Math.min(40, k + (L[i].kr * (L[i].was - L[i].now)) / ONE);
        i++;
        new_ = true;
      }
      if (k > 0) {
        w += 1 / 60;
        if (w >= (k >= 40 ? 0.033 : k >= 30 ? 0.066 : k >= 20 ? 0.166 : k >= 10 ? 0.5 : 1)) {
          k = Math.max(0, k - 1);
          w = 0;
          new_ = true;
        }
      }
      if (new_) out.push([t, k * ONE]);
      if (k <= 0 && i >= L.length) break;
    }
    return out;
  })();
export const karma = (t) => {
  let a = 0,
    b = KARMA.length;
  if (!b || t < KARMA[0][0]) return 0;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (KARMA[m][0] <= t + 1e-6) a = m;
    else b = m;
  }
  return t >= LAST ? 0 : KARMA[a][1];
};

const HOLDS = 0.15,
  SHRINKS = 0.2;
export const left = (t) => {
  if (t >= LAST) return 0;
  const q = BLOWS.findLast((b) => t >= b.t - 1e-6);
  if (t >= WOUND && (!q || q.t < BREAKS)) return 1;
  return q ? q.now : 1;
};
export const ghost = (t) => {
  let v = left(t);
  for (const b of BLOWS) {
    if (b.t > t) break;
    if (b.kr) continue;
    const u = t - b.t;
    if (u < HOLDS + SHRINKS) v = Math.max(v, lerp(b.was, b.now, clamp((u - HOLDS) / SHRINKS) ** 1.5));
  }
  if (t >= LAST && t < BURSTS) v = Math.max(v, 0.012);
  return v;
};
