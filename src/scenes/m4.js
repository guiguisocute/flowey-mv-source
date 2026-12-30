import { qmul, qrot, qx, qy, qz } from '../ui/voxel.js';
import { E, SIX, bar as B, clamp, lerp, sstep, norm, hash, kick, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines } from '../ui/shots.js';
import { pips } from '../ui/pips.js';
import { flicker } from '../ui/hurt.js';
import { keys, KEYS, NAMES, board, out, into, HIGH, FOOT } from '../ui/keys.js';
import { prompt, order } from '../ui/prompt.js';
import { typist, drawn, shade } from '../ui/typist.js';
import { way, lives, grown } from '../ui/volley.js';
import { beans, tossed, spill, splinters, ROUND } from '../ui/peas.js';
import { beads } from '../ui/beads.js';
import { solid } from '../ui/solid.js';
import { gun } from '../ui/guns.js';
import { crawl } from '../ui/bugs.js';
import { blasts, glare } from '../ui/blasts.js';
import { slash, slipped } from '../ui/slash.js';
import { PARTS } from '../data/giant.js';
import { THINGS } from '../data/desk.js';
import { ROLL } from '../data/roll.js';
import { at, LIFESIZE } from './m1.js';
import { see } from './m2.js';

export const START = B(108),
  OVER = B(128);
const SH = 0.0092,
  RAD = Math.PI / 180,
  ZH = 1100,
  PLACE = { at: [640, 470, 1100], tilt: 62 };
export const REST = board(PLACE);

export const when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

const HOVER = 24,
  CAP = FOOT + HIGH,
  onto = (k) => (Array.isArray(k) ? k : [KEYS[k].u, KEYS[k].v]);

export const SAID = [
  ['> 生成：别留安全区，', '  把他的红心换成相思子！'],
  ['> 删掉所有“行动”按钮，', '  只保留伤害。'],
  ['> ' + '动'.repeat(13), '  ' + '动'.repeat(13)],
];
export const EN = [
    ['> generate: no safe spots,', '  turn heart into a seed!'],
    ['> delete every ACT button,', '  keep only the damage.'],
    ['> ' + 'GO'.repeat(13), '  ' + 'GO'.repeat(13)],
  ],
  ACT = EN[1][0].indexOf('ACT');
export const ENTER = 64;

export const SWAP = 64.4,
  FOUND = 101.8,
  PASSED = 116,
  CAUGHT = 120,
  SWEPT = 124;
const JOLTS = [
    [64, 0.35],
    [68, 0.4],
    [72, 0.4],
    [76, 0.4],
    ...ROLL.strikes.map(([s]) => [s + 0.01, 0.9]),
    [104.02, 0.6],
    [108.02, 0.6],
    [112, 0.4],
    [116.02, 0.6],
    [120.01, 0.9],
  ],
  LINE = [260, 1020, 322, 215],
  BEANS = ['1', 'shift2', 'W', 'O', 'P', 'Q', ',', 'caps'];
export const SEEDS = spill({
  b: REST,
  t0: ENTER + 0.5,
  from: LINE,
  on: BEANS,
  stay: [
    '2',
    '3',
    '5',
    '6',
    '8',
    '9',
    '0',
    'back',
    'E',
    'T',
    'U',
    '[',
    'A',
    'S',
    'D',
    'F',
    'H',
    'J',
    'K',
    'L',
    'enter',
    'X',
    'M',
  ],
  ...ROLL,
  jolts: JOLTS,
  ours: { c: SWAP, p: [-35, -10.9, CAP + HOVER], v: [0, 460, 260] },
  brakes: PASSED,
  caught: CAUGHT,
  off: SWEPT,
  gust: 32,
  s1: 134,
});

const under = ([u, v]) => {
  const n = NAMES.reduce((a, b) => {
      const d = (n) =>
        Math.max(0, Math.abs(KEYS[n].u - u) - KEYS[n].w / 2 + 14) + Math.max(0, Math.abs(KEYS[n].v - v) - 21);
      return d(b) < d(a) ? b : a;
    }),
    k = KEYS[n];
  return [n, [clamp(u - k.u, -(k.w / 2 - 14), k.w / 2 - 14), clamp(v - k.v, -20, 20)]];
};

const WAYS = [
  [
    CAP + HOVER,
    [0, 0, 150],
    [1, 0, 150],
    [4.2, -35, 0],
    [6, -35, 0],
    [8, -3.9, -66.3],
    [13.7, -3.9, -66.3],
    [15.2, -3.9, 4.1],
    [17.7, -3.9, 4.1],
    [19.7, 27.2, 70.4],
    [21.95, 27.2, 70.4],
    [23.7, 54.4, 12.4],
    [25.95, 19.4, -62.3],
    [34.2, 19.4, -62.3],
    [35.7, 19.4, 8.1],
    [37.95, 19.4, 8.1],
    [39.7, 57.9, 8.1],
    [41.2, 57.9, -62.3],
    [43.2, 57.9, -62.3],
    [44.95, 19.4, -62.3],
    [46.45, -3.9, -12.6],
    [49.95, -3.9, -12.6],
    [51.45, -3.9, 57.8],
    [53.7, -3.9, 57.8],
    [55.2, 19.4, 8.1],
    [56.7, 19.4, -62.3],
    [58.2, 19.4, -62.3],
    [60.7, -35, -62.3],

    [63.2, -35, -62.3],
    [64.7, -35, 1.9],
  ],

  [CAP + ROUND, [CAUGHT, ...SEEDS.taken.at(-1)[2]]],

  [
    CAP + HOVER,
    [121.2, 74, 14],
    [122.8, 52, 24.1],
    [126, 52, 24.1],
    [127.8, 91, 24.1],
    [130, 91, 24.1],
    [131.7, 91, 104],
    [134.1, 91, 104],
    [135.3, 72.3, 64],
    [138, 72.3, 64],
    [139.6, 37.3, 64],
    [142.1, 37.3, 64],
    [143.3, 18.6, 24],
    [145.7, 18.6, 24],
    [147.4, 18.6, 104],
    [150.1, 18.6, 104],
    [151.6, 18.6, 33.5],
    [153.9, 18.6, 33.5],
    [155.5, -16.4, 33.5],
    [158, -16.4, 33.5],
    [159.2, -35, -6.5],
    [161.8, -35, -6.5],
    [163.4, -70, -6.5],
    [166, -70, -6.5],
    [167.35, -99.7, -6.5],
    [167.8, -106.7, -21.4],
    [169.9, -106.7, -21.4],
    [171.5, -141.7, -21.4],
    [173, -141.7, -21.4],
    [174.95, -172, 43],
    [176.9, -172, 133],

    [178.2, -172, 133],
    [180.1, -142.3, 70],
    [182, -100, 70],

    [189.2, -100, 70],
    [193.6, -196, 70],
    [196.5, -196, 70],
    [198.3, -168, 129.7],
    [202, -168, 129.7],
    [203.8, -128, 129.7],

    [208.6, -128, 129.7],
    [211.9, -201, 129.7],
    [218, -201, 129.7],
    [219.3, -172, 129.7],
    [221, -172, 129.7],
  ],
  [CAP + 20, [226, KEYS.fight.u + 12, 138], [244.7, KEYS.fight.u + 12, 140]],

  [
    CAP + HOVER,
    [245, -282, 140],
    [256.9, -20, 40.1],
    [269.45, -20, 40.1],
    [270.95, 3.3, -9.8],
    [272.45, 3.3, -80.2],
    [273.45, 3.3, -80.2],
    [276.95, 3.3, 84],
    [281.95, 3.3, 84],
    [283.45, -20, 133.9],
    [291.2, 150.5, 133.9],
    [295.7, 220.5, -15.4],
    [298.45, 220.5, -15.4],
    [299.95, 197.2, 34.3],
    [301.95, 166.1, -32],
    [303.95, 122.1, -32],

    [305.7, 94.8, 26],
    [306, 90, 36],
    [308.4, 90, 36],
    [310.2, 129.6, 36],
    [312.6, 129.6, 36],
    [314.4, 90, 36],
  ],
];

export const WAY = WAYS.flatMap(([w, ...P]) => P.map(([s, u, v]) => [s, u, v, w])),
  TRAP = [90, 8];
const inside = (s) => s >= SWAP && s < CAUGHT,
  walk = (s) => {
    const i = WAY.findLastIndex((k) => s >= k[0]);
    if (i < 0) return WAY[0].slice(1);
    if (i >= WAY.length - 1) return WAY.at(-1).slice(1);
    const a = WAY[i],
      b = WAY[i + 1],
      k = (s - a[0]) / (b[0] - a[0]);
    return [1, 2, 3].map((j) => lerp(a[j], b[j], k));
  };

export const heartOf = (s) => {
  if (inside(s)) {
    const q = SEEDS.at(0, s);
    if (q) return q.p;
  }
  const o = [0, 0, 0];
  for (let i = -2; i <= 2; i++)
    walk(s + i * 0.1).forEach((x, j) => {
      o[j] += x / 5;
    });
  return o;
};
export const heart = (s) => out(REST, ...heartOf(s));

export const SETS = 4.4,
  HANGS = 3.4,
  FLIES = 4.6,
  DROPS = 6.2;
const LETTERS = NAMES.filter((n) => /^[A-Z]$/.test(n));

const beside = ([u, v], hand, far, i) =>
  LETTERS.map((n) => {
    const x = (hand ? 1 : -1) * (KEYS[n].u - u),
      y = Math.abs(KEYS[n].v - v);
    return [n, Math.abs(x - far) + 0.45 * y + (x < 74 ? 400 : 0) + 34 * hash(i * 3.7 + KEYS[n].i)];
  }).reduce((a, b) => (b[1] < a[1] ? b : a))[0];

const strokes = (L) => (h) =>
  L.map(([s, hand, hard, far], i) => {
    if (far) return [s, hand, beside(h(s - (hard < 1 ? 1.8 : 3)), hand, far, i + s), hard];
    const [n, aside] = under(h(s - SETS));
    return [s, hand, n, hard, aside, undefined, HANGS];
  });

export const typing = strokes([
    [8, 0, 1],
    [16, 0, 1],
    [20, 1, 1],
    [24, 0, 1],
    [26, 0, 0.4, 130],
    [28, 1, 1],
    [29, 0, 0.4, 150],
    [30, 1, 0.4, 120],
    [32, 0, 1, 100],
    [36, 1, 1],
    [40, 0, 1],
    [42, 0, 0.4, 130],
    [44, 1, 1],
    [45, 0, 0.4, 150],
    [46, 1, 0.4, 120],
    [48, 0, 1, 100],
    [52, 1, 1],
    [56, 0, 1],
    [58, 0, 0.4, 130],
    [60, 1, 1],
  ]),
  TYPING = typing(heartOf);

export const CRUSH = [
  [71.5, 0, 'E', 0],
  [73, 1, 'I', 0],
  [74.5, 0, 'S', 0],
  [76, 1, 'L', 0],
  ...SEEDS.taken.map(([s, , at]) => {
    const [n, aside] = under(s === CAUGHT ? [at[0] + 24, at[1] - 6] : at);
    return [s, s === CAUGHT ? 1 : at[0] > SEEDS.at(0, s - 0.1).p[0] ? 1 : 0, n, s === CAUGHT ? 1.3 : 1, aside];
  }),

  ...(([[, , [u, v]]]) => {
    const [n, aside] = under([u + 24, v - 6]);
    return [[111.4, 1, n, 0, aside, 7.2]];
  })(SEEDS.taken.slice(-1)),
  ...ROLL.flicks.map(([s]) => {
    const h = s === 108 ? 1 : 0,
      [u, v] = SEEDS.at(0, s - 0.1).p,
      [n, aside] = under([u + (h ? 26 : -26), v - 10]);
    return [s, h, n, s === PASSED ? 1.1 : 1, aside];
  }),
  [124, 0, 'A', 1.2],
  [124, 1, 'L', 1.2],
].sort((a, b) => a[0] - b[0]);
export const MASH = CRUSH.filter((q) => q[3] && q[0] < SWEPT)
  .map((q) => q[2].toLowerCase())
  .join('');

export const crosses = (h) => [132, 140, 148, 156, 164, 172, 296].map((s) => [s, h(s - FLIES).slice(0, 2)]),
  CROSSES = crosses(heartOf);

export const second = (h) => {
    const X = crosses(h),
      B = strokes([
        [128, 0, 1, 110],
        [136, 0, 1, 110],
        [138, 0, 0.4, 140],
        [140, 0, 1, 120],
        [141, 0, 0.4, 150],
        [142, 0, 0.4, 120],
        [144, 0, 1, 110],
        [152, 0, 1, 110],
        [154, 0, 0.4, 130],
        [156, 0, 1, 120],
        [157, 0, 0.4, 150],
        [158, 0, 0.4, 120],
        [160, 0, 1, 110],
        [164, 0, 1, 120],
        [168, 0, 1, 110],
      ])(h);
    return [
      ...B,
      ...[132, 148].map((s) => {
        const [n, aside] = under(X.find((q) => q[0] === s)[1]);
        return [s, 0, n, 1, aside, undefined, 2.4];
      }),
    ].sort((a, b) => a[0] - b[0]);
  },
  SECOND = second(heartOf);
export const AGAIN = 176,
  OFF = [760, -60];

export const ALIVE = 256,
  WAKE = 288,
  FLOODS = 304,
  THIRD = [
    ...[0, 16, 32].flatMap((b) =>
      [
        [0, 1.1],
        [4, 1],
        [8, 1],
        [10, 0.4],
        [12, 1],
        [13, 0.4],
        [14, 0.4],
      ].map(([s, hard]) => [ALIVE + b + s, 0, 'D', hard]),
    ),
    ...Array.from({ length: 16 }, (_, i) => [FLOODS + i, i % 2, i % 2 ? 'O' : 'D', i % 4 ? 0.7 : 1.1]),
  ];

export const HANDS = [0, 1].map((h) =>
  [
    ...TYPING,
    [ENTER, 1, 'enter', 1.3],
    ...CRUSH,
    ...SECOND,
    [131, 1, OFF, 0, 39.5],
    [AGAIN, 1, 'enter', 1.3],
    [183, 1, OFF, 0, 50],
    [240, 1, 'back', 1.2],
    [244, 1, 'back', 1.2],
    [248, 1, '0', 1.1],
    [251.5, 1, OFF, 0, 50],
    [175, 0, [-760, -60], 0, 75],
    ...THIRD,
  ]
    .filter((q) => q[1] === h)
    .map(([s, , k, hard, x, y, hangs]) => {
      const aside = Array.isArray(x) ? x : null;
      return [
        s,
        k,
        hard,
        aside ? y : x,
        hard && ((s >= 80 && s <= 100) || (s >= 120 && s <= SWEPT)) ? 32 : 0,
        aside,
        hangs,
      ];
    }),
);
const HAND = [
  typist(HANDS[0], 0, { away: [-560, -20, 130], from: 3.5, till: 324 }),
  typist(HANDS[1], 1, { away: [560, -20, 130], from: 8, till: 324 }),
];

export const TORN = [
    [180, 'act', -1, [168, -90]],
    [184, 'item', 1, [-168, -90]],
    [188, 'mercy', 1, [-250, -70]],
  ],
  STRIKE = 176.4;

const tornCap = ([, n, side, to], a, b) => {
  const { u, v } = KEYS[n],
    up = 165 * E.out(clamp(a / 0.8)),
    lean = side * 16 * E.out(clamp(a / 0.8)),
    held = out(b, u + side * 0.16 * up, v + 0.1 * up, FOOT + HIGH / 2 + up);
  if (a < 1.1) return { at: held, q: qmul(qmul(qy(6 * side * a), qz(lean)), qmul(b.q, qx(-14 * a))), s: 1 };
  const x = (a - 1.1) / 2.5;
  if (x > 1.25) return null;
  const k = x ** 1.25;
  return {
    at: [held[0] + to[0] * k, held[1] + to[1] * k - 60 * Math.sin(Math.PI * clamp(x)), held[2] + 1040 * k],
    q: qmul(qmul(qy(6 * side * 1.1 + side * 200 * x), qz(lean + side * 150 * x)), qmul(b.q, qx(-15 - 260 * x))),
    s: 1,
  };
};

const plucks = (a) =>
  a < -3.2 || a > 3.4
    ? null
    : a < 0
      ? {
          up: a < -1.1 ? lerp(330, 74, E.out(norm(a, -3.2, -1.3))) : lerp(74, 0, E.in(norm(a, -1.0, -0.3))),
          turn: a < -0.9 ? 0.1 : lerp(0.1, 0, norm(a, -0.9, -0.3)),
          open: 1,
        }
      : a < 1.1
        ? { up: 165 * E.out(clamp(a / 0.8)), turn: 0.28 * E.out(clamp(a / 0.8)), open: 1 }
        : {
            up: 165 + 420 * E.in(norm(a, 1.4, 3.4)),
            turn: 0.28 - 0.75 * E.out(norm(a, 1.0, 1.45)) + 0.3 * norm(a, 1.6, 3),
            open: 1,
          };

export const LID = 196,
  LIFTS = [
    [207.4, 212],
    [220, 999],
  ],
  PRESS = 226.2,
  CUTS = 228,
  TWENTYONE = 232;

export const NUMBER = [
    [TWENTYONE, '21', 21],
    [240, '2', 2],
    [244, '', 0],
    [248, '0', 0],
  ],
  REOPENS = 252.5;

export const lid = (s) => {
  if (s < LID) return { h: 520 * (1 - norm(s, LID - 2.6, LID) ** 1.7), k: 0, d: s - LID };
  const L = LIFTS.findLast((q) => s >= q[0]);
  if (!L || s >= L[1]) return { h: 0, k: 0, d: s - (L ? L[1] : LID) };
  const last = L[1] > 900,
    up = E.back ? E.back(clamp((s - L[0]) / 1.4)) : E.out(clamp((s - L[0]) / 1.4)),
    down = L[1] - s < 0.7 ? 1 - E.in(clamp(1 - (L[1] - s) / 0.7)) : 1;
  return {
    h: (last ? 128 : 96) * up * down,
    k: last && s >= L[0] + 0.8 ? 2 : down < 1 ? 0 : 1,
    d: Math.min(s - L[0], last && s >= L[0] + 0.8 ? s - L[0] - 0.8 : 99),
  };
};

export const bombs = (h) => {
    const L = [
        [200, null, -1, 1],
        [208, 'F', -1, 1],
        [216, 'V', -1, 1],
        [224, 'C', 1, 1],
        [200, 'J'],
        [204, 'I', 0, 0, [210, -70]],
        [208, 'K'],
        [212, 'U', 0, 0, [122, -70]],
        [212, [280, 70]],
        [216, 'M'],
        [220, 'L'],
        [220, '7', 0, 0, [87, -140]],
        [224, 'N'],
      ],
      out_ = new Set();
    return L.map(([s0, k, flip, size, at], i) => {
      let n = Array.isArray(k) ? null : k,
        hole = false;
      if (!k) {
        at = h(s0 - DROPS).slice(0, 2);
        n = under(at)[0];
        hole = out_.has(n) || TORN.some((q) => q[1] === n);
        if (hole || n === 'D' || !LETTERS.includes(n)) n = null;
        else out_.add(n);
      }
      return {
        s0,
        at: at || onto(k),
        n,
        i,
        low: !!n || hole || (at || onto(k))[1] === 140,
        size: size || 0.8 + 0.3 * hash(i + 2),
        flip: flip || (i % 2 ? 1 : -1),
      };
    });
  },
  BOMBS = bombs(heartOf);

export const blown = (q, a, b) => {
  const g = (k) => hash(q.i * 5.1 + k),
    { u, v } = KEYS[q.n],
    w = FOOT + HIGH / 2 + (700 + 160 * g(1)) * a - 1350 * a * a;
  return w < -260
    ? null
    : {
        at: out(b, u + 260 * (g(2) - 0.5) * a, v + ((280 - v) / 0.55) * a, w),
        q: qmul(qmul(qy(500 * (g(3) - 0.5) * a), qz(700 * (g(4) - 0.5) * a)), qmul(b.q, qx(-(300 + 500 * g(5)) * a))),
        s: 1,
      };
};

const WRITES = [
  [8, 0, TYPING],
  [ENTER, 3, []],
  [80, 4, CRUSH.filter((q) => q[3] && q[0] < SWEPT)],
  [SWEPT, 3, []],
  [128, 1, SECOND],
  [REOPENS, 3, []],
  [ALIVE, 2, THIRD],
];

export const written = (s) => {
  const [, what, L] = WRITES.findLast((q) => s >= q[0]) || WRITES[0],
    n = L.filter((q) => s >= q[0]).length;
  return { what, n: n + (SAID[what] && n > SAID[what][0].length - 2 ? 4 : 2), typed: L.findLast((q) => s >= q[0]) };
};

export const BLOWS = [
  [0.7, 1.6, 0],
  ...[...TYPING, ...CRUSH, ...SECOND]
    .filter((q) => q[3] && q[0] !== SWEPT)
    .map(([s, h, , hard]) => [s, hard >= 1 ? 0.8 * hard : 0.22, h ? 1 : -1]),
  [8.001, 1.2, -1],
  [ENTER, 1.4, 1],
  [68, 0.5, 0],
  [72, 0.5, 0],
  [76, 0.5, 0],
  [112, 0.5, 0],
  [SWEPT, 1.5, 0],
  [172, 0.8, 0],
  [AGAIN, 1.4, 1],
  ...TORN.map((q) => [q[0], 1.2, q[2]]),
  [LID, 1.3, -1],
  [212.01, 1.1, -1],
  ...[200, 204, 208, 212, 216, 220, 224].map((s) => [s, 1.0, hash(s) < 0.5 ? -1 : 1]),
  [PRESS, 0.6, -1],
  [CUTS, 1.6, 0],
  [TWENTYONE, 1.3, 0],
  [240, 1.1, 1],
  [244, 1.1, 1],
  [248, 0.9, 1],
  ...THIRD.map(([s, h, , hard]) => [s, s >= FLOODS ? (s % 4 ? 0.45 : 1.1) : hard >= 1 ? 0.9 : 0.24, h ? 1 : -1]),
  [280.02, 1.0, 1],
].sort((a, b) => a[0] - b[0]);

const RIGHTS = 3.2,
  SITS = [-0.5165, -0.0742, 0.8519, -0.0447],
  back_ = (q) => [-q[0], -q[1], -q[2], q[3]],
  between = (a, b, k) => {
    const d = a.reduce((s, v, i) => s + v * b[i], 0),
      w = Math.acos(Math.min(1, Math.abs(d))),
      l = Math.sin(w);
    return l < 1e-4 ? a : a.map((v, i) => (v * Math.sin((1 - k) * w) + (d < 0 ? -1 : 1) * b[i] * Math.sin(k * w)) / l);
  };
export const turnOf = (s, b = REST) => {
  if (s < SWAP || s >= CAUGHT + RIGHTS) return null;
  if (s < CAUGHT) {
    const q = SEEDS.at(0, s);
    return q && qmul(qmul(b.q, q.q), between(back_(REST.q), SITS, E.io(norm(s, SWAP, SWAP + 1.6))));
  }
  return between(turnOf(CAUGHT - 0.01), [0, 0, 0, 1], E.out(norm(s, CAUGHT, CAUGHT + RIGHTS)));
};

export const BITTEN = 280,
  LIFE = [
    [-1, 1],
    [CAUGHT, 0.74],
    [BITTEN, 0.48],
  ];
const HURTS = LIFE.slice(1).map((q) => when(q[0])),
  KNOCKS = BLOWS.filter((q) => q[1] >= 0.45 && q[0] >= 72).map((q) => q[0]),
  LAIN = beans({ b: REST, t0: ENTER + 0.5, from: LINE, on: BEANS });

const AIM = 3.5;
export const guns = (h) =>
    [
      [136, 1],
      [144, 1],
      [152, -1],
      [160, 1],
      [168, -1],
      [168, 1],
      [204, 1],
      [220, -1],
      [292, 1],
      [300, -1],
    ].map(([s, side], i) => {
      const p = out(REST, ...h(s - AIM));
      return {
        i,
        side,
        tip: side > 0 ? [846, 254] : [440, 256],
        goal: [p[0], p[1]],
        z: p[2],
        t: when(s),
        come: when(s - 5.6),
        line: when(s - AIM),
        s: 0.24,
        gap: (t) => {
          const h = heart(since(t));
          return [h[0], h[1], 20];
        },
      };
    }),
  SHOTS = guns(heartOf);

const LENS = rig([
  [-1, { x: 640, y: 360, z: 0, zoom: 0.75 }],
  ...[
    [0, { zoom: 0.722, y: 352 }, 0.1, 0.5],
    [1.5, { zoom: 0.752, y: 360 }, 0.4, 0.8],
    [4.2, { zoom: 0.85, x: 604, y: 404 }, 0.3, 0.9],
    [8, { zoom: 0.735, x: 640, y: 354 }, 0.2, 0.5],
    [12, { zoom: 0.765, y: 366 }, 0.7, 1],
    [32, { zoom: 0.78, y: 368 }, 1.2, 1],
    [48, { zoom: 0.8, y: 372 }, 1.2, 1],
    [60.4, { zoom: 0.765, x: 676, y: 366 }, 0.3, 0.9],
    [66, { zoom: 0.735, x: 640, y: 350 }, 0.42, 0.75],
    [73, { zoom: 0.775, y: 366 }, 0.7, 1],
    [80, { zoom: 0.8, y: 376 }, 0.3, 0.7],
    [88, { zoom: 0.82, x: 632, y: 384 }, 0.3, 0.7],
    [96, { zoom: 0.855, x: 618, y: 398 }, 0.3, 0.7],
    [104, { zoom: 0.79, x: 640, y: 372 }, 0.2, 0.6],
    [112, { zoom: 0.85, x: 622, y: 396 }, 0.35, 0.9],
    [120, { zoom: 0.735, x: 640, y: 352 }, 0.16, 0.5],
    [126.5, { zoom: 0.8, y: 374 }, 0.5, 0.9],
    [172.5, { zoom: 0.745, x: 668, y: 364 }, 0.28, 0.9],
    [176.6, { zoom: 0.715, x: 596, y: 372 }, 0.26, 0.8],
    [180.6, { zoom: 0.7, x: 640 }, 0.34, 0.9],
    [189, { zoom: 0.735, x: 588, y: 380 }, 0.6, 1],
    [196, { zoom: 0.75, x: 560, y: 384 }, 0.16, 0.6],
    [207.6, { zoom: 0.84, x: 506, y: 394 }, 0.24, 0.8],
    [212, { zoom: 0.745, x: 572, y: 380 }, 0.16, 0.5],
    [223.4, { zoom: 0.8, x: 500, y: 406 }, 0.26, 0.9],
    [226.2, { zoom: 0.85, x: 466, y: 424 }, 0.16, 0.9],
    [CUTS, { zoom: 0.645, x: 640, y: 286 }, 0.1, 0.6],
    [TWENTYONE, { zoom: 0.665, x: 650, y: 302 }, 0.3, 0.8],
    [239, { zoom: 0.69, x: 660, y: 308 }, 0.5, 0.9],
    [250.5, { zoom: 0.745, x: 640, y: 360 }, 0.34, 0.9],
    [257, { zoom: 0.8, x: 606, y: 380 }, 0.4, 0.9],
    [269, { zoom: 0.8, x: 656, y: 374 }, 0.6, 1],
    [280, { zoom: 0.8, x: 634, y: 376 }, 0.14, 0.5],
    [287.4, { zoom: 0.705, x: 668, y: 362 }, 0.24, 0.8],
    [296, { zoom: 0.78, x: 700, y: 378 }, 0.6, 1],
    [303.6, { zoom: 0.8, x: 684, y: 384 }, 0.3, 0.8],
    [306, { zoom: 0.9, y: 400 }, 1.2, 1],
  ].map(([s, v, a, b]) => [s * SIX, v, a, b]),
]);
export const lens = (s) => LENS(s * SIX);

const BROKEN = SEEDS.taken
  .filter((q) => q[1])
  .map(([end, i, at]) => {
    const on = (p, s) => {
        const c = lens(s),
          x = out(REST, ...p),
          k = 1559.3 / (1559.3 / c.zoom - x[2]);
        return [(x[0] - c.x) * k, (x[1] - c.y) * k];
      },
      free = (away) => {
        let m = 1e9;
        for (let a = 0.1; a < 6.3; a += 0.3) {
          const [hx, hy] = on(heartOf(end + a), end + a);
          for (const q of splinters(a * SIX, i, away)) {
            const [x, y] = on([at[0] + q.u, at[1] + q.v, CAP + q.w], end + a);
            m = Math.min(m, Math.hypot(x - hx, y - hy) - 32 * q.s - 18);
          }
        }
        return m;
      };
    const [away, room] = Array.from({ length: 36 }, (_, k) => (k * Math.PI) / 18)
      .map((a) => [a, free(a)])
      .reduce((a, b) => (b[1] > a[1] ? b : a));
    return [end, i, at, away, room];
  });
export const CLEAR = BROKEN.map((q) => q[4]);

export const STALKS = [
    [640 - 392, 52, 150],
    [640 + 392, 52, 150],
  ],
  HALF = { doll: 47, dollside: 47, dollhalf: 47 };

const over = (f) => ({
  ...f,
  at: (s) => {
    const p = way(f, s),
      [u, v, w] = into(REST, p),
      low = lerp(-120, CAP + 16, sstep(v, -1000, -190) * (1 - sstep(v, 215, 520)) * (1 - sstep(Math.abs(u), 440, 620))),
      d = w - low;
    return d > 70 ? p : [...out(REST, u, v, low + 14 * Math.log1p(Math.exp(d / 14))), p[3]];
  },
});

export const berries = (h) =>
    typing(h)
      .filter((q) => q[3] >= 1 && q[0] >= 16)
      .flatMap(([s0], j) =>
        Array.from({ length: 18 }, (_, i) => {
          const g = (k) => hash(j * 17.3 + i * 3.9 + k),
            m = (i + j) % 2,
            o = [STALKS[m][0] + 90 * (g(1) - 0.5), STALKS[m][1] + 150 * (g(2) - 0.5), STALKS[m][2]],
            s1 = s0 + 0.9 * g(5),
            w = (m ? lerp(-14, 76, g(3)) : lerp(104, 194, g(3))) * RAD,
            R = 175 + 40 * g(4),
            f = { k: 'dollhalf', s0: s1, size: 0.27 + 0.1 * g(6), o };
          if (s0 === 60 ? i % 4 === 1 : i % 9 === 8 && [16, 20, 36, 40].includes(s0)) {
            const p = h(s1);
            return over({
              ...f,
              T: s0 === 60 ? 3.5 : 6.2 + 0.8 * g(8),
              q: out(REST, p[0] + 60 * (g(9) - 0.5), p[1] + 90 * (g(10) - 0.5), p[2]),
              meant: true,
            });
          }
          return over({ ...f, T: 8.5, q: at(320 + R * Math.cos(w), 205 + 0.85 * R * Math.sin(w), ZH) });
        }),
      ),
  FLYING = berries(heartOf);

export const eyed = (h) =>
    crosses(h)
      .map(([s1, [u, v]]) => [s1, [u, v - 19]])
      .flatMap(([s1, [u0, v0]], j) =>
        [0, 1].flatMap((left) => {
          const S = into(REST, STALKS[left]),
            l = Math.hypot(u0 - S[0], v0 - S[1]),
            x = (u0 - S[0]) / l,
            y = (v0 - S[1]) / l,
            K = Array.from({ length: 17 }, (_, i) => i - 8).filter(
              (k) => Math.abs(v0 + 43 * k * y) < 178 && Math.abs(u0 + 43 * k * x) < 392 && (k || left),
            ),
            most = 43 * K.at(-1);
          return K.map((k) => {
            const g = (n) => hash(j * 23.1 + k * 3.7 + 2 * left + n),
              d = 43 * k,
              fast = 510 + 40 * g(6);
            return {
              k: 'dollhalf',
              cross: s1,
              c: s1 - (FLIES * (l + d)) / (l + most),
              d: s1,
              p0: [S[0] + 14 * (g(1) - 0.5), S[1], S[2] + 14 * (g(2) - 0.5)],
              p1: [u0 + d * x, v0 + d * y, CAP + 14],
              up: 66,
              r: 0,
              w: 0,
              size: 0.3,
              goes: [fast * x, fast * y],
              hop: 10,
            };
          });
        }),
      ),
  EYED = eyed(heartOf);

export const crawled = (h) =>
    crawl({
      heart: (s) => h(s).slice(0, 2),
      born: [
        ...['1', 'shift2', 'W', 'O', 'P', 'Q', ',', 'caps'].map((k) => [ALIVE, k]),
        [264.1, 'item', 'hole'],
        [272.1, 'V', 'hole'],
        [288.1, 'mercy', 'hole'],
      ]
        .map(([s, k, from]) => ({ s, u: KEYS[k].u, v: KEYS[k].v, k: 'tick', from }))
        .concat(
          Array.from({ length: 16 }, (_, i) => {
            const u = -250 + 500 * ((0.13 + i * 0.618) % 1);
            return {
              s: FLOODS + i + 2.6,
              u,
              v: -118 + 40 * ((i * 0.38) % 1),
              k: 'dong',
              from: into(REST, [640 + 0.9 * u, 356, 215]),
            };
          }),
        ),
      steps: THIRD.slice(1).map(([s, , , hard]) => [
        s,
        s >= FLOODS ? 30 : hard >= 1 ? 30 : 12,
        s >= FLOODS
          ? s < FLOODS + 4
            ? 96 + 9 * (s - FLOODS)
            : lerp(130, 58, (s - FLOODS - 4) / 11)
          : s % 16 === 0 || s === 260
            ? 1
            : 0,
        s >= FLOODS ? TRAP : null,
      ]),
    }),
  BUGS = crawled(heartOf);

export const WAITS = [...new Set(BOMBS.map((q) => q.n).filter((n) => n && n !== 'V'))]
  .map((n) => {
    const h = heartOf(BITTEN);
    return [n, Math.abs(Math.hypot(KEYS[n].u - h[0], 0.64 * (KEYS[n].v - h[1])) - 92)];
  })
  .reduce((a, b) => (b[1] < a[1] ? b : a))[0];

LAIN.forEach((f, i) => {
  f.r = BUGS.at(BUGS.L[i], ALIVE + 0.01).turn;
});

const CUT = [640, 6, 130],
  GLINT = [902, -146, 130],
  TURN = Math.atan2(CUT[1] - GLINT[1], CUT[0] - GLINT[0]) / RAD;
const gloom = (s) =>
  s < PRESS || s > 236
    ? 1
    : s < CUTS
      ? lerp(1, 0.32, E.out(norm(s, PRESS + 0.2, CUTS - 0.5)))
      : s < TWENTYONE
        ? lerp(1, 0.55, norm(s, CUTS + 0.6, TWENTYONE))
        : lerp(0.55, 1, E.io(norm(s, TWENTYONE + 1.5, TWENTYONE + 4)));

const his = (s) => {
  const i = NUMBER.findLastIndex((q) => s >= q[0]),
    lost = (j) => (j < 0 ? 0 : NUMBER[j][2] / 100);
  return (
    1 - lerp(lost(i - 1), lost(i), E.out(norm(s, NUMBER[Math.max(i, 0)][0], NUMBER[Math.max(i, 0)][0] + (i ? 1.6 : 4))))
  );
};

export const watching = (s, t, h, gone) => {
  const o = {};
  if (s < WAKE) return o;
  for (const n of NAMES) {
    if (n in gone || n === 'space') continue;
    const { i, u, v } = KEYS[n],
      x = h[0] - u,
      y = h[1] - v,
      d = Math.hypot(x, y) || 1,
      a = (s - WAKE - d / 260) / 1.1,
      wink = hash(Math.floor(t * 7) * 1.3 + i * 4.7) < 0.05 ? 0.12 : 1;
    if (a > 0)
      o[n] = [Math.min(1, E.out(clamp(a))) * wink, (7.5 * x) / Math.max(d, 40), (4.5 * y) / Math.max(d, 40), 0.95];
  }
  return o;
};

const FACES = [
  32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
];
export const SHOVE = 0.7;

export const boardAt = (s) => {
  const k = E.in(clamp(s / SHOVE)),
    h = BLOWS.findLast((q) => s >= q[0]),
    a = h ? (s - h[0]) * SIX : 9,
    d = h ? h[1] * kick(a, 0.15, 0.22) : 0;
  return board({
    at: [640, lerp(400, PLACE.at[1], k) + 9 * d, lerp(120, PLACE.at[2], k) + (h && h[0] === SHOVE ? 26 * d : 0)],
    tilt: lerp(46, PLACE.tilt, k),
    roll: h ? 0.7 * h[2] * d : 0,
  });
};

const pressed = (s, H) => {
  const P = {};
  for (const [t0, power, at] of [
    [SHOVE, 2.6],
    [8, 0.9],
    [ENTER, 1.2],
    [CAUGHT, 0.8],
    [SWEPT, 2.0],
    [LID, 1.1],
    [CUTS, 1.6],
    ...BOMBS.map((q) => [q.s0, 5, q.at]),
  ]) {
    const a = (s - t0) * SIX;
    if (a <= 0 || a > 0.5) continue;
    NAMES.forEach((n, i) => {
      const how = at ? power * Math.exp(-Math.hypot(KEYS[n].u - at[0], KEYS[n].v - at[1]) / 74) : power;
      if (how < 0.12) return;
      const g = (k) => hash(i * 5.3 + t0 + k),
        T = 0.12 + 0.13 * g(1),
        x = a / T;
      if (x < 1)
        P[n] = [
          -how * (0.25 + 0.75 * g(2)) * 4 * x * (1 - x),
          16 * (g(3) - 0.5) * (1 - x),
          16 * (g(4) - 0.5) * (1 - x),
        ];
      else if (x < 1.6) P[n] = [-how * 0.16 * Math.sin(((x - 1) / 0.6) * Math.PI), 0, 0];
    });
  }
  for (const q of EYED) {
    const a = (s - q.d) * SIX;
    if (a >= 0 && a < 0.12) {
      const n = NAMES.find((n) => Math.abs(KEYS[n].u - q.p1[0]) < KEYS[n].w / 2 && Math.abs(KEYS[n].v - q.p1[1]) < 35);
      if (n) P[n] = [0.45 * (1 - a / 0.12), 0, 0];
    }
  }
  {
    const q = lid(s);
    if (s >= LID && q.h < 12) P.fight = [0.8, 0, 0];
    if (s >= PRESS && s < 246) P.fight = [clamp((s - PRESS) / 0.3), 0, 0];
  }
  for (const h of H)
    if (h) for (const [n, d] of h.press) if (typeof n === 'string' && Math.abs(d) > 0.01) P[n] = [d, 0, 0];
  return P;
};

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    desk = await keys(S, him),
    fly = await shots(S, { n: 96 }),
    thin = lines(S, { n: 64 }),
    hand = await pips(S, { n: 4, order: 20.6, cut: 0 }),
    blade = slash(S),
    tongs = await pips(S, {
      n: 4,
      order: 20.55,
      cut: 0,
      file: 'assets/giant/parts.png',
      names: { pick: PARTS.pick[0] },
    }),
    fire = await blasts(S, { n: 24 }),
    seeds = await pips(S, { n: 900, file: 'assets/desk/things.png', names: THINGS }),
    balls = await beads(S, { n: 96 }),
    core = solid(S),
    box = prompt(S, { w: 890, h: 204 }),
    TEXT = [...EN, ['> ', ' '], ['> ' + MASH, ' ']].map((l, i) => order(S, l, SAID[i])),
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
    st = null;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        s2 = s + SH / SIX,
        P = [],
        H = [],
        L = [],
        F = [],
        T = [],
        front = [],
        b = boardAt(s),
        c = lens(s),
        here = heart(s),
        h3 = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        blow = BLOWS.findLast((q) => s >= q[0]) || [0, 0, 0],
        ago = (s - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        drum = s < 16 ? hard : Math.exp(-((s % 4) * SIX) / 0.075),
        tick = Math.floor(t * 30),
        ez = 1559.3 / c.zoom;

      const lost = s > 66 && s < FOUND,
        seeks = (id) => {
          if (!lost) return h3;
          const n = Math.floor(t * (1.7 + hash(id)) + 5 * hash(id + 3)),
            k = 1 + BEANS.length + Math.floor(hash(n * 3.1 + id * 7.7) * (SEEDS.L.length - 1 - BEANS.length)),
            q = SEEDS.at(k, s),
            p = out(REST, ...(q ? q.p : KEYS.G.u ? [KEYS.G.u, KEYS.G.v, CAP] : [0, 0, 0]));
          return [p[0] / 2, (p[1] + 120) / 2];
        };
      const look = (g, i, you) => {
        if (you) return [0, 0];
        const h3 = seeks(g === 'eyes' ? i : 40 + i),
          [ex, ey] =
            g === 'eye'
              ? [
                  [194, 131],
                  [447, 131],
                ][i]
              : g === 'flip'
                ? [i ? 381 : 260, 196]
                : EYES[i],
          a = Math.atan2(h3[1] - ey + (g === 'eyes' ? 0 : 60), h3[0] - ex);
        if (g === 'eyes') {
          const w = a - EYES[i][4] * RAD;
          return [22 * Math.cos(w), 11 * Math.sin(w)];
        }
        const id = g === 'eye' ? 40 + i : 50 + i,
          d = 0.7 + 0.5 * hash(Math.floor(t * 6 + 9 * hash(id)) + id);
        return g === 'eye' ? [9 * Math.cos(a) * d, 5 * Math.sin(a) * d] : [4 * Math.cos(a) * d, 7 * Math.sin(a) * d];
      };
      const how = (g) => {
        if (g === 'mon' || g === 'burst' || g === 'jaw') return null;
        if (g === 'arm') return { dy: 44 * drum - 12, dr: -0.12 * drum };
        if (g === 'maw') return { s: 1 + 0.12 * drum };
        if (g === 'thorn') return { dr: 0.1 * drum };
        if (g === 'six') return { glow: 0.16 + 0.5 * hard };
        return {};
      };
      const [parts, hoses] = body(t, {
        how,
        wild: 1.35 + 0.8 * drum,
        jolt: [ago < 0.2 ? (hash(tick) - 0.5) * 10 * hard : 0, 7 * drum + 5 * hard],
        look,
        lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.08 ? 1 : 3),
      });
      P.push(...parts);
      H.push(...hoses);

      if (s < 4.5)
        for (const m of [-1, 1]) {
          const k = E.in(norm(s, 1.6, 4.4)),
            p = out(b, m * (452 + 420 * k), -30 - 260 * k, 60 + 260 * k);
          P.push({
            n: 'clasp',
            x: p[0] / 2,
            y: (p[1] + 120) / 2,
            z: p[2] / 2 + 6,
            s: 0.4,
            r: Math.PI - m * (0.25 + 0.5 * k),
            flip: -m,
            own: 2.95,
          });
          const r = Math.PI - m * (0.25 + 0.5 * k),
            w = [
              p[0] / 2 - m * 34 * Math.cos(r) - 60 * Math.sin(r),
              (p[1] + 120) / 2 - m * 34 * Math.sin(r) + 60 * Math.cos(r),
            ],
            z = p[2] / 2 + 4,
            a = -Math.PI / 2 + m * (0.35 + 0.5 * k),
            c = Math.cos(a),
            n = Math.sin(a);
          H.push({
            p: [
              [w[0] + 400 * m, w[1] - 250, z - 60],
              [w[0] + 170 * m, w[1] - 190, z - 30],
              [w[0] + 62 * c, w[1] + 62 * n, z - 4],
              [w[0] - 5 * c, w[1] - 5 * n, z - 1],
            ],
            r: [15, 11.5],
            kind: 7,
            out: 1,
            own: 0.5,
            seed: 50 + m,
          });
        }
      const now = HAND.map((f) => f(s)),
        then = HAND.map((f) => f(s2));
      now.forEach((q, i) => {
        if (q) F.push(drawn(q, then[i], b, i, c, { size: 0.64 }).thing);
      });

      const G = [],
        gone = {},
        struck = {},
        grey = {},
        bright = {};
      for (const q of TORN) {
        const a = s - q[0],
          n = q[1],
          k = norm(a, n === 'act' ? -2.6 : -2.2, -1.2);
        struck[n] = k;
        grey[n] = clamp(k * 1.4 - 0.2);
        if (a >= 0) gone[n] = tornCap(q, a, b);
        const h = plucks(a);
        if (!h) continue;
        const e = plucks(a + SH / SIX) || h,
          m = q[2],
          S_ = 0.33,
          { u, v } = KEYS[n],
          put = (g) =>
            out(b, u + m * 0.16 * Math.min(g.up, 165), v + 0.1 * Math.min(g.up, 165), FOOT + HIGH / 2 + g.up),
          p = put(h),
          z = put(e),
          r = -m * (Math.PI / 2 - 0.22 + h.turn),
          d = [m * 257 * S_, 151 * S_],
          W_ = [
            p[0] / 2 + d[0] * Math.cos(r) - d[1] * Math.sin(r),
            (p[1] + 120) / 2 + d[0] * Math.sin(r) + d[1] * Math.cos(r),
          ],
          c = Math.cos(r + m * 0.55 + (m < 0 ? Math.PI : 0)),
          sn = Math.sin(r + m * 0.55 + (m < 0 ? Math.PI : 0)),
          Z = p[2] / 2 + 12;
        {
          const e2 = [m * (200 - 32) * 2 * S_, (161.5 - 145) * 2 * S_],
            C2 = (r) => [e2[0] * Math.cos(r) - e2[1] * Math.sin(r), e2[0] * Math.sin(r) + e2[1] * Math.cos(r)],
            c1 = C2(r),
            c2 = C2(-m * (Math.PI / 2 - 0.22 + e.turn));
          G.push({
            k: 'pick',
            x: p[0] + c1[0],
            y: p[1] + c1[1],
            z: p[2] + 24,
            s: 2 * S_,
            r: r + (m < 0 ? Math.PI : 0),
            flat: m,
            light: 0.94,
            to: [z[0] - p[0] + c2[0] - c1[0], z[1] - p[1] + c2[1] - c1[1], z[2] - p[2], -m * (e.turn - h.turn)],
          });
        }
        H.push({
          p: [
            [W_[0] + c * 420, W_[1] + sn * 420, Z - 60],
            [W_[0] + c * 200, W_[1] + sn * 230, Z - 30],
            [W_[0] + c * 60, W_[1] + sn * 60, Z - 6],
            [W_[0] - c * 4, W_[1] - sn * 4, Z - 1],
          ],
          r: [15, 10.5],
          kind: 7,
          out: 1,
          own: 0.5,
          seed: 60 + q[0],
        });
      }

      const C = [];
      for (const q of BOMBS) {
        const a = (s - q.s0) * SIX;
        if (a < -0.5) continue;
        if (q.n && a >= 0) gone[q.n] = blown(q, a, b);
        if (a > 1.45) continue;
        const p = out(b, ...q.at, q.low ? FOOT : CAP);
        if (a < 0) {
          const y = p[1] + 940 * a - 46;
          if (y > -330)
            P.push({
              n: 'bomb',
              f: 1,
              x: p[0] / 2,
              y: (y + 120) / 2,
              z: p[2] / 2,
              s: 0.3,
              r: 0.12 * (hash(q.i + 3) - 0.5),
              tint: [1.55, 1.46, 1.42],
              to: [0, 470 * SH, 0, 0],
            });
        } else {
          C.push({ x: p[0], y: p[1] + 6, z: p[2] + 6, s: 1.12 * q.size, age: a, flip: q.flip, bri: 0.9 });
          const k = glare(a) * q.size;
          if (k > 0.04) {
            front.push([
              p[0] / 2,
              (p[1] + 120) / 2 - 46,
              p[2] / 2 + 20,
              1.7 * k * (0.85 + 0.3 * hash(Math.floor(t * 24) + q.i)),
              [1, 0.5, 0.17],
              150,
            ]);
            for (const n of NAMES) {
              const d = Math.hypot(KEYS[n].u - q.at[0], KEYS[n].v - q.at[1]);
              if (d < 210) bright[n] = Math.min(1.7, (bright[n] ?? 1) + 0.6 * k * Math.exp(-d / 80));
            }
          }
        }
      }
      front.sort((a, b) => b[3] - a[3]);

      const D = [];
      if (s > LID - 2.6 && s < 240) {
        const f = (s) => {
            const q = lid(s),
              up = s > CUTS + 1 ? 900 * E.in(norm(s, CUTS + 1, CUTS + 7)) : 0,
              p = out(b, KEYS.fight.u, 134 - 0.12 * q.h, CAP + 50 + q.h + up);
            return {
              q,
              p: [p[0] + 0.1 * (q.h + up) * Math.sin(s * 0.9), p[1] + (q.h > 8 ? 5 * Math.sin(s * 1.6) : 0), p[2]],
            };
          },
          { q, p } = f(s),
          e = f(s2).p,
          hit = kick(q.d * SIX, 0.16, 0.13),
          land = q.k === 0 && q.d >= 0,
          r = land ? 0.05 * hit : 0.07 * Math.sin(s * 0.9) + 0.1 * hit,
          k = 0.4 * (1 + (q.k === 2 ? 0.16 : 0.05) * hit * (land ? 0.4 : 1));
        D.push({
          k: `ackee${q.k}`,
          x: p[0],
          y: p[1] + (land ? 6 * hit : 0),
          z: p[2] + 10,
          s: k,
          r,
          light: 0.95,
          to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
        });
        const top = [p[0] / 2, (p[1] - 60 + 120) / 2, p[2] / 2 - 4];
        H.push({
          p: [
            [top[0] - 150, top[1] - 330, top[2] - 190],
            [top[0] - 90, top[1] - 190, top[2] - 90],
            [top[0] - 6, top[1] - 90, top[2] - 14],
            top,
          ],
          r: [9, 4.2],
          kind: 1,
          out: 1,
          seed: 77,
        });
      }

      for (const [x, y, z, r, i] of [
        [...STALKS[0], -0.2, 0],
        [...STALKS[1], 0.2, 1],
      ])
        D.push({
          k: 'stem',
          x,
          y: y + 8 * drum,
          z,
          s: 0.4,
          r: r + 0.03 * Math.sin(t * 1.7 + i) + (i ? 1 : -1) * 0.05 * drum,
          flat: 1,
          light: 0.86,
        });
      for (const f of FLYING) {
        if (!lives(f, s)) continue;
        const p = way(f, s);
        if (p[2] > ez - 40) continue;
        const e = way(f, s2),
          to = (q) => Math.atan2(here[1] - q[1], here[0] - q[0]) - Math.PI;
        D.push({
          k: f.k,
          x: p[0],
          y: p[1],
          z: p[2],
          s: grown(f, p[3]),
          r: to(p),
          light: 0.95,
          to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
        });
      }
      for (const f of EYED) {
        const p = s >= f.c && tossed(f, s);
        if (!p) continue;
        const e = tossed(f, s2) || p,
          x = out(b, ...p),
          y = out(b, ...e);
        if (x[2] < ez - 60)
          D.push({
            k: f.k,
            x: x[0],
            y: x[1],
            z: x[2],
            s: f.size * clamp(0.6 + (0.4 * (s - f.c)) / 3),
            r: Math.atan2(here[1] - x[1], here[0] - x[0]) - Math.PI,
            light: 0.95,
            to: [y[0] - x[0], y[1] - x[1], y[2] - x[2], 0],
          });
      }
      for (const o of SHOTS) if (t > o.come && t < o.t + 0.75) gun(o, t, { P, H, lines: T, front });
      const lies = {},
        spotted = (x, y, dark, wide) => {
          const n = NAMES.find((n) => Math.abs(KEYS[n].u - x) < KEYS[n].w / 2 && Math.abs(KEYS[n].v - y) < 35);
          if (n && !lies[n]) lies[n] = [dark, wide, x - KEYS[n].u, y - KEYS[n].v + 5];
        };
      for (const q of BOMBS) {
        const k = 1 + (s - q.s0) / DROPS;
        if (k > 0 && k < 1) spotted(...q.at, 0.68 * k, lerp(9, 34, k));
      }
      if (s >= ALIVE)
        for (const f of BUGS.L) {
          const p = BUGS.at(f, s);
          if (!p) continue;
          const e = BUGS.at(f, s2) || p,
            x = out(b, p.u, p.v, p.w),
            y = out(b, e.u, e.v, e.w);
          if (x[2] > ez - 60) continue;
          D.push({
            k: `${f.k}${(p.n + (p.walks ? Math.floor(t * 30) : 0)) % 2}`,
            x: x[0],
            y: x[1],
            z: x[2],
            s: 0.45 * p.size,
            r: p.turn,
            lean: 0.95 * (f.from ? 1 : clamp((s - ALIVE) / 0.8)),
            light: 0.95,
            to: [y[0] - x[0], y[1] - x[1], y[2] - x[2], 0],
          });
          spotted(p.u, p.v, 0.55, 30);
        }
      {
        const a = s - BITTEN,
          h = heartOf(BITTEN),
          o = onto(WAITS),
          m = Math.sign(o[0] - h[0]),
          e_ = Math.sign(o[1] - h[1]),
          way_ = Math.atan2(h[0] - o[0], o[1] - h[1]),
          f = (a) => {
            if (a < 0) {
              const k = norm(a, -0.85, 0),
                z = E.out(norm(a, -3, -1.9));
              return [
                lerp(o[0], h[0], k),
                lerp(o[1], h[1] + 8, k),
                lerp(-14, CAP + 9, z) + 70 * Math.sin(Math.PI * k) + 8 * k,
                way_,
              ];
            }
            const y = a * SIX;
            return [h[0] + m * 420 * y, h[1] + e_ * 330 * y, CAP + 20 + 520 * y - 1500 * y * y, way_ + m * 17 * y];
          };
        if (a > -3 && a < 5.5) {
          const p = f(a),
            e = f(a + SH / SIX),
            x = out(b, ...p.slice(0, 3)),
            y = out(b, ...e.slice(0, 3));
          if (p[2] > -30)
            D.push({
              k: `tick${Math.floor(t * 30) % 2}`,
              x: x[0],
              y: x[1],
              z: a > -1 && a < 1.6 ? Math.min(x[2] + 3, here[2] - 3) : x[2] + 3,
              s: 0.45,
              r: p[3],
              lean: 0.95 * (1 - norm(a, -0.85, -0.2)),
              light: 0.95,
              to: [y[0] - x[0], y[1] - x[1], y[2] - x[2], e[3] - p[3]],
            });
        }
      }
      for (const f of LAIN) {
        if (s >= ALIVE) break;
        const p = tossed(f, s, KNOCKS);
        if (!p) continue;
        const e = tossed(f, s2, KNOCKS) || p,
          x = out(b, ...p),
          y = out(b, ...e);
        if (x[2] < ez - 60)
          D.push({
            k: f.k,
            x: x[0],
            y: x[1],
            z: x[2],
            s: f.size,
            r: p[3],
            light: 0.95,
            to: [y[0] - x[0], y[1] - x[1], y[2] - x[2], e[3] - p[3]],
          });
        if (s > f.d - 1) lies[f.key] = [[0.62 * clamp(1 - (p[2] - f.p1[2]) / 60), 27, 0, 7]];
      }

      const R = [];
      if (s >= SWAP - 0.4 && s < 134)
        SEEDS.L.forEach((f, i) => {
          const o = f.still ? null : SEEDS.at(i, s);
          if (!o) return;
          const e = SEEDS.at(i, s2) || o,
            x = out(b, ...o.p),
            y = out(b, ...e.p);
          if (x[2] > ez - 60) return;
          const d = qmul(e.q, [-o.q[0], -o.q[1], -o.q[2], o.q[3]]),
            m = d[3] < 0 ? -2 : 2,
            grown = i ? 1 : 1 + 1.1 * (1 - E.out(norm(s, SWAP, SWAP + 0.8)));
          R.push({
            x: x[0],
            y: x[1],
            z: x[2] - (i ? 0 : 1) + 72 * (grown - 1),
            r: ROUND * grown,
            q: qmul(b.q, o.q),
            cap: f.cap,
            behind: i ? 0 : 0.86,
            to: [y[0] - x[0], y[1] - x[1], y[2] - x[2]],
            spin: qrot(b.q, [d[0] * m, d[1] * m, d[2] * m]),
          });
          const h = Math.max(0, o.p[2] - CAP - ROUND),
            dark = 0.8 / (1 + h / 26),
            wide = 31 + 0.4 * h;
          if (dark < 0.08 || o.p[2] < CAP) return;
          for (const n of NAMES) {
            const k = KEYS[n],
              u = o.p[0] - k.u,
              v = o.p[1] + 11 + 0.3 * h - k.v;
            if (Math.abs(u) > k.w / 2 + 22 || Math.abs(v) > 60) continue;
            (lies[n] ||= []).push([dark, wide, u, v]);
          }
        });
      for (const n in lies)
        if (typeof lies[n][0] !== 'number')
          lies[n].sort((p, q) => (q[2] * q[2] + q[3] * q[3] < p[2] * p[2] + p[3] * p[3] ? 1 : -1));
      for (const [end, i, at, away] of BROKEN)
        if (s >= end) {
          const then = splinters((s2 - end) * SIX, i, away);
          splinters((s - end) * SIX, i, away).forEach((q, j) => {
            const e = then[j] || q,
              x = out(b, at[0] + q.u, at[1] + q.v, CAP + q.w),
              y = out(b, at[0] + e.u, at[1] + e.v, CAP + e.w);
            D.push({
              k: q.k,
              x: x[0],
              y: x[1],
              z: x[2] + 4,
              s: q.s,
              r: q.r,
              light: 0.95,
              to: [y[0] - x[0], y[1] - x[1], y[2] - x[2], e.r - q.r],
            });
          });
        }

      const cu = (s - CUTS) * SIX,
        g_ = norm(s, PRESS + 0.35, CUTS - 0.55);
      blade.set(
        s >= PRESS && cu < 0.4
          ? {
              at: CUT,
              turn: TURN,
              u: cu >= 0 ? cu : null,
              glint: GLINT,
              shine: cu < 0 && g_ > 0 ? (g_ < 0.6 ? E.out(g_ / 0.6) : 1 - 0.75 * E.in((g_ - 0.6) / 0.4)) : 0,
              gain: 1 / gloom(s),
            }
          : null,
      );
      if (slipped(cu)) {
        const w = see(c, CUT);
        fx.cut = [w[0] / 1280, w[1] / 720, TURN * RAD, slipped(cu)];
      }
      fx.exposure *= gloom(s);
      if (s >= TWENTYONE && s < 254) {
        const j = NUMBER.findLastIndex((q) => s >= q[0]),
          [s0, now_] = NUMBER[j],
          a = (s - s0) * SIX,
          y0 = 70,
          hop = (i) => (j === 0 ? 44 * Math.abs(Math.sin(Math.min(1, Math.max(0, a - 0.05 * i) / 0.3) * Math.PI)) : 0),
          X = (i) => 640 - 58 + 122 * i,
          gain = 1 / gloom(s),
          go_ = s > 252.6 ? 700 * E.in(norm(s, 252.6, 254)) : 0;
        [...now_].forEach((d, i) => {
          const fresh_ = j === 3 && a < 0.066;
          L.push({
            k: `n${d}`,
            x: X(i),
            y: y0 - hop(i) - go_,
            z: 170,
            s: 5.2,
            sy: j === 0 ? 1 + 0.5 * Math.exp(-a / 0.06) * Math.cos(a * 34) : 1,
            c: [1, 1, 1],
            lay: fresh_ ? 1 : 0,
            bri: gain,
          });
        });
        const at_ = X(now_.length) - 14,
          eaten = (j === 1 || j === 2) && a < 0.05,
          on = s > 235.5 && (a < 0.16 || Math.floor((s - 235.5) / 2) % 2 === 0);
        if (on || eaten)
          for (const [dx, col] of [
            [-7, [1, 0.1, 0.13]],
            [7, [0.02, 0.9, 0.92]],
            [0, [1, 0.97, 0.94]],
          ])
            T.push({
              a: [at_ + dx + (eaten ? 30 : 0), y0 - 78 - go_, 171 + (dx ? 0 : 1)],
              b: [at_ + dx + (eaten ? 30 : 0), y0 + 78 - go_, 171 + (dx ? 0 : 1)],
              w: eaten ? 112 : 46,
              c: col,
              g: gain,
            });
        const half = 330 * E.out(norm(s, TWENTYONE - 0.2, TWENTYONE + 1.4)),
          yb = 212 + 7 * kick(a, 0.14, 0.14) - go_,
          left_ = his(s);
        for (const [x1, h, col, z] of [
          [1, 46, [0, 0, 0], 172],
          [1, 32, [0.42, 0.01, 0.02], 173],
          [left_, 32, [0.02, 1, 0.13], 174],
        ])
          T.push({
            a: [640 - half - (h > 40 ? 7 : 0), yb, z],
            b: [640 - half + 2 * half * x1 + (h > 40 ? 7 : 0), yb, z],
            w: h,
            c: col,
            g: col[1] > 0.5 ? gain : 1,
          });
      }

      const [hu, hv] = heartOf(s);
      if (!inside(s)) {
        const n = NAMES.find((n) => Math.abs(KEYS[n].u - hu) < KEYS[n].w / 2 && Math.abs(KEYS[n].v - hv) < 35);
        if (n)
          lies[n] = [
            [0.6, 17, hu - KEYS[n].u, hv - KEYS[n].v + 4],
            ...(lies[n] ? (typeof lies[n][0] === 'number' ? [lies[n]] : lies[n]) : []),
          ];
      }
      if (s >= CAUGHT && s < CAUGHT + 7)
        splinters((s - CAUGHT) * SIX, 77, Math.PI * 1.1, { many: 16, hard: 1.35 }).forEach((q) => {
          const [u, v] = SEEDS.taken.at(-1)[2],
            x = out(b, u + q.u, v + q.v, CAP + q.w);
          D.push({ k: q.k, x: x[0], y: x[1], z: Math.min(x[2] + 6, here[2] - 3), s: 1.2 * q.s, r: q.r, light: 0.95 });
        });
      const v = [heart(s + 0.15), heart(s - 0.15)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = inside(s) ? 0 : clamp(Math.hypot(...sp) / 28),
        side = Math.abs(sp[0]) > Math.abs(sp[1]),
        e = heart(s2),
        q0 = turnOf(s, b),
        K = [];
      if (q0) {
        const d = qmul(turnOf(s2, b) || q0, back_(q0)),
          m = d[3] < 0 ? -2 : 2,
          a = 2 * Math.acos(Math.min(1, Math.abs(q0[3])));
        K.push({
          x: here[0],
          y: here[1],
          z: here[2] + 1,
          s: LIFESIZE,
          q: q0,
          thick: 5 * (s < CAUGHT ? E.out(norm(s, SWAP, SWAP + 1.2)) : clamp(a / 0.6)),
          edge: s < CAUGHT ? 1 : 1 - norm(s, CAUGHT + RIGHTS - 1.2, CAUGHT + RIGHTS),
          bri: flicker(t, HURTS),
          to: [e[0] - here[0], e[1] - here[1], e[2] - here[2]],
          spin: [d[0] * m, d[1] * m, d[2] * m],
        });
      } else
        L.push({
          k: 'heart',
          x: here[0],
          y: here[1],
          z: here[2] + 1,
          s: LIFESIZE,
          bri: flicker(t, HURTS),
          sx: 1 + (side ? 0.12 : -0.08) * fast,
          sy: 1 + (side ? -0.08 : 0.12) * fast,
          to: [e[0] - here[0], e[1] - here[1], e[2] - here[2], 0],
        });
      front.push(
        [h3[0], h3[1] - 130, h3[2] + 120, 0.6, [0.92, 0.95, 1], 200],
        [320, 150, 420, 0.55, [0.92, 0.95, 1], 300],
      );
      desk.set({
        board: b,
        press: pressed(s, now),
        gone,
        struck,
        grey,
        light: bright,
        white: s >= PRESS ? { fight: 0.85 * Math.exp((-(s - PRESS) * SIX) / 0.05) } : {},
        eyes: watching(s, t, heartOf(s), gone),
        lies,
        lamp: { at: [640, 60, 620], strength: 2.3 + 1.6 * hard, colour: [0.84, 0.93, 1], reach: 640 },
        shades: now.map((q) => (q ? shade(q, b) : [0, 0, 0, 0, 1])),
        clock: t,
      });
      fly.set(L);
      thin.set(T);
      seeds.set(D);
      balls.set(R, { glow: 1.0 + 0.7 * hard, up: qrot(b.q, [0, 0, 1]) });
      core.set(K);
      hand.set(F);
      tongs.set(G);
      fire.set(C);
      const g = Math.floor(t * 11 + 1e-6),
        pic =
          s < 4 ||
          (s >= ENTER && s < 71) ||
          (s >= FOUND && s < 107) ||
          (s >= CAUGHT && s < 129) ||
          (s >= AGAIN && s < 194) ||
          (s >= 240 && s < 256) ||
          s >= FLOODS
            ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3]
            : PIC.old - 1 + FACES[((g % FACES.length) + FACES.length) % FACES.length];
      him.set(P, H, {
        lamp: [318, 84, 190, (1.5 + 0.8 * drum + 1.3 * hard) * (0.9 + 0.2 * hash(Math.floor(t * 22)))],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, 0.42 + 0.5 * hard, 460],
        face: pic,
        late: pic,
        bright: 1.25,
        snow: s < 0.4 ? 0.7 : s >= CUTS && s < TWENTYONE ? 1 : s >= TWENTYONE && s < 239.5 ? 0.45 : 0.04,
        torn: 1 + 7 * hard + (cu > 0 ? 10 * Math.exp(-cu / 0.13) : 0),
        hold: cu > 0 && cu < 0.12 ? 0.2 : 0,
        clock: t,
        depth: 640,
        all: 0.022,
        front: front.slice(0, 4),
      });
      Object.assign(fx, { vignette: 0.26, bloom: 0.15 });
      fx.chroma += 0.006 * Math.exp(-ago / 0.06) * Math.min(1, hard);
      fx.least = ago < 0.05 ? 16 : 13;
      st = { s, hard, ago, blow, drum };
    },
    pose(t, c) {
      const { s, hard, ago, blow } = st,
        u = clamp((t - tf) / SH + 0.5),
        v = LENS(t - START);
      Object.assign(c, { fov: 26, ...v });
      c.y += (12 * blow[1] * kick(ago, 0.14, 0.18)) / v.zoom ** 0.6;
      c.roll += 0.7 * blow[1] * blow[2] * kick(ago, 0.17, 0.16);
      c.x += (5 * wander(t * 1.3, 3)) / v.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / v.zoom;
      him.shut(u);
      fly.shut(u);
      seeds.shut(u);
      balls.shut(u);
      core.shut(u);
      hand.shut(u);
      tongs.shut(u);
      blade.show();
      thin.show();
      desk.show();
      deep.set({ red: 0.24 + 0.34 * hard, at: [640, 560], time: t, breath: 1, stars: 0, rings: 0.3 * t, full: 0.5 });
      const { what, n, typed } = written(s),
        fresh = typed ? (s - typed[0]) * SIX : 9,
        x = s < REOPENS ? s - 8 : s - REOPENS,
        shut_ = s < 8 || (s > CUTS + 3.4 && s < REOPENS),
        flash = [
          [ENTER, 0.9],
          [SWEPT, 0.5],
          [AGAIN, 0.9],
        ].findLast((q) => s >= q[0]);
      box.show(
        shut_
          ? null
          : {
              left: s >= CUTS && s < REOPENS ? 1 - norm(s, CUTS + 0.2, CUTS + 3.4) : 1,
              what: TEXT[what],
              n,
              white: flash ? flash[1] * Math.exp((-(s - flash[0]) * SIX) / 0.035) : 0,
              open: x < 0.45 ? 0.05 : x < 0.9 ? 0.34 : x < 1.35 ? 0.82 : 1 + 0.06 * Math.exp(-(x - 1.35) / 0.6),
              time: t,
              age: fresh,
              apart: 0.9 + 3.4 * (typed ? typed[3] : 0) * Math.exp(-fresh / 0.055),
              torn: 0.03 + 0.75 * Math.min(1, typed ? typed[3] : 0) * Math.exp(-fresh / 0.06),
              strike:
                what === 1 && s > STRIKE
                  ? [TEXT[1].L[0].ends[ACT], TEXT[1].L[0].ends[ACT + 3], E.io(norm(s, STRIKE, STRIKE + 1.1))]
                  : null,
              cursor: fresh < 0.12 || Math.floor(t * 6) % 2 ? 1 : 0,
              red: 1.2 * Math.exp(-fresh / 0.05),
              y: 268 + 6 * hard,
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
export const M4 = [{ id: 'm4', name: '主战 4 · 他在用你的键盘', t0: START, t1: OVER, build }];
