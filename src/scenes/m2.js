import {
  E,
  bar as B,
  clamp,
  lerp,
  mix,
  sstep,
  norm,
  hash,
  last,
  kick,
  nudge,
  springs,
  rig,
  wander,
} from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines, edged } from '../ui/shots.js';
import { traps, onLeaf, hairTip, inTrap, stalk, pane } from '../ui/trap.js';
import { blasts, glare } from '../ui/blasts.js';
import { bed, clods } from '../ui/bed.js';
import { glue } from '../ui/glue.js';
import { beams } from '../ui/beams.js';
import { snake, ball, one, track } from '../ui/snake.js';
import { gun, passes, beside } from '../ui/guns.js';
import { flicker } from '../ui/hurt.js';
import { at, at0, LIFESIZE } from './m1.js';
import { WINDOWS as GLASS } from '../data/garden.js';

export const START = B(38),
  BUDS = B(38, 2),
  WALL = B(40),
  CARD = B(40, 0.7),
  DUD = B(41),
  CAUGHT = [2, 6, 14].map((s) => B(41, s)),
  LIPS = [4, 8, 12].map((s) => B(41, s)),
  SEEDS = B(42),
  BORN = [SEEDS, B(42, 7), B(42, 13)],
  GRAZE = B(43),
  BITE = B(43, 8),
  UNDER = B(43, 14),
  CLOSING = [0, 2, 7, 8, 9].map((s) => B(44, s)),
  LEAP = B(44, 13),
  HAIR = [B(45, 4), B(45, 12)],
  SHUT = B(46),
  SLIP = B(46, 7),
  CRUSH = [B(47), B(47, 2), B(47, 6), B(47, 7)],
  SNATCH = B(47, 11),
  GAPE = B(48),
  OFFER = B(48, 7),
  BRUSH = B(48, 12),
  TOUCH = B(49, 7),
  SLASH = B(49, 14),
  FOUR = B(50),
  DROP = B(50, 8),
  SECOND = B(51),
  DARK = B(51, 9),
  WINDOW = [B(52), B(52, 8), B(53)],
  SEEN = B(52, 12),
  THUD = [B(52, 7), B(52, 15)],
  LAY = [B(53, 4), B(53, 8), B(53, 12)],
  VOLLEY = Array.from({ length: 7 }, (_, i) => B(54, 2 * i)),
  OUTDOORS = B(54, 13),
  LOCK = B(55, 14),
  OVER = B(56);
const FAR = 1559.3 / 0.75,
  ZH = 1100,
  SH = 0.0092,
  FLOOR = 474,
  PINK = [0.95, 0.33, 0.42],
  back = (X, Y, Z) => [X / 2, (Y + 120) / 2, Z / 2],
  low = (z) => at(0, FLOOR, Math.min(z, ZH))[1];

const WAY = [
  ...[
    [0, 320, 400],
    [3.25, 320, 400],
    [5.5, 270.5, 400],
    [10.25, 270.5, 295.5],
    [13.25, 270.5, 295.5],
    [16, 331, 295.5],
    [17.5, 354.3, 318.8],
    [20.5, 354.3, 318.8],
    [22.75, 403.8, 318.8],
    [27.25, 403.8, 417.8],
    [30.25, 403.8, 351.8],
    [31.75, 427.2, 328.5],
    [34.25, 388.3, 289.6],
    [41.25, 388.3, 289.6],
    [42.75, 355.3, 289.6],

    [45.5, 355.3, 289.6],
    [51.6, 355.3, 424],
    [52.6, 355.3, 424],
    [54.2, 320, 424],
    [60.2, 320, 424],
    [61.5, 344, 438],
    [62.6, 344, 438],
    [66.1, 289, 383],
    [67, 289, 364],

    [69.4, 289, 364],
    [73.9, 388, 364],
    [75.6, 388, 364],
    [78.9, 460, 364],

    [82.4, 460, 364],
    [85.6, 417, 407],
    [86.2, 417, 407],
    [88, 436, 388],
    [89.2, 436, 388],
    [94.4, 368, 345],
  ].map(([q, x, y]) => [B(38, q), x, y]),

  [CLOSING[0], 356, 345],
  [B(44, 1.95), 364, 344],
  [B(44, 2.6), 324, 342],
  [B(44, 6.95), 334, 340],
  [B(44, 7.5), 294, 337],
  [B(44, 7.95), 296, 337],
  [B(44, 8.6), 256, 334],
  [B(44, 8.95), 258, 334],
  [B(44, 9.7), 214, 331],
  [LEAP, 214, 331],

  [B(44, 15), 292, 366],
  [B(45, 2.9), 292, 372],
  [HAIR[0], 322, 374, 1072],
  [B(45, 4.3), 330, 374, 1072],
  [B(45, 6.2), 330, 374, 1072],
  [B(45, 10.4), 440, 398, 1190],
  [B(45, 13.4), 530, 380, 1110],
  [SHUT, 612, 368],
];
const walk = (t) => {
  const i = WAY.findLastIndex((k) => t >= k[0]),
    full = ([, x, y, z = ZH]) => [x, y, z];
  if (i < 0) return full(WAY[0]);
  if (i >= WAY.length - 1) return full(WAY.at(-1));
  return mix(full(WAY[i]), full(WAY[i + 1]), (t - WAY[i][0]) / (WAY[i + 1][0] - WAY[i][0]));
};
export const heartAt = (t) => {
  const p = [0, 0, 0];
  for (let i = -2; i <= 2; i++)
    walk(t + i * 0.008).forEach((v, k) => {
      p[k] += v / 5;
    });
  return p;
};

export const LIFE = [
  [START - 1, 1],
  [GRAZE, 0.9],
  [BITE, 0.82],
  [CLOSING[3], 0.74],
  [SHUT, 0.64],
  [SECOND, 0.54],
  [THUD[1], 0.48],
  [VOLLEY[5], 0.38],
];
const HURTS = LIFE.slice(1).map((q) => q[0]);

const SNAP = [
  [
    B(38, 7),
    B(38, 13),
    B(39, 2),
    B(39, 7),
    B(39, 14),
    B(40, 2),
    B(40, 8),
    CAUGHT[0],
    CAUGHT[2],
    B(42, 13),
    B(43, 2),
    BITE,
    UNDER,
    CLOSING[1],
    CLOSING[2],
    LEAP,
    SNATCH,
  ],
  [B(38, 8), B(39), B(39, 6), WALL, B(40, 7), CAUGHT[1], CAUGHT[2], GRAZE, B(43, 7)],
];
const jaws = SNAP.map((l, i) =>
  springs([
    [START - 1, 0],
    [BUDS + 0.03 * i, 1.0, 0.2, 0.42],
    ...l.flatMap((t) => {
      const near = CAUGHT.includes(t) || t === SNATCH;
      return [
        [t - 0.05, near ? 0.03 : 0.16, 0.1, 0.75],
        [t + (near ? 0.26 : 0.22), 0.95, 0.3, 0.55],
      ];
    }),
  ]),
);

const away = (i, t) => {
  const u = (a, b) => E.io(norm(t, a, b)),
    twice = u(B(40, 9), B(40, 13)) - u(B(42, 6), B(42, 12));
  return i ? twice + E.in(norm(t, B(43, 12), B(44, 4))) : twice + u(SHUT, SHUT + 0.35) - u(TOUCH, SLASH + 0.1);
};

const OFF = [
    [-420, 330, 760, 190, 62, 6, -8],
    [1720, 60, 760, 190, -50, -25, 12],
  ],
  VISITS = [
    {
      i: 0,
      a: B(40, 10.5),
      b: B(42, 6),
      way: springs([
        [START, OFF[0]],
        [B(40, 11), [366, 404, 950, 190, 62, 4, -6], 0.42, 0.82],
        [B(40, 15), [300, 440, 944, 190, 56, 8, -12], 0.26, 0.8],
        [CAUGHT[0] - 0.05, [450, 474, 986, 190, 66, 2, -2], 0.09, 0.7],
        [CAUGHT[0] + 0.24, [330, 466, 956, 190, 60, 6, -8], 0.45, 0.7],
        [B(41, 9.6), [282, 456, 940, 190, 54, 9, -13], 0.26, 0.8],
        [CAUGHT[2] - 0.05, [430, 474, 986, 190, 64, 2, 0], 0.09, 0.7],
        [SEEDS, [150, 380, 860, 190, 50, 18, -26], 0.35, 0.8],
        [B(42, 3), OFF[0], 0.6, 1],
      ]),
    },
    {
      i: 1,
      a: B(40, 12),
      b: B(42, 6),
      way: springs([
        [START, OFF[1]],
        [B(40, 14), [930, 262, 920, 190, -50, -22, 10], 0.55, 0.82],
        [B(41, 2.4), [968, 214, 900, 190, -42, -14, 18], 0.26, 0.8],
        [CAUGHT[1] - 0.05, [848, 412, 946, 190, -50, -25, 6], 0.09, 0.7],
        [CAUGHT[1] + 0.24, [922, 268, 924, 190, -46, -20, 12], 0.45, 0.7],
        [B(41, 9.6), [964, 220, 904, 190, -42, -14, 18], 0.26, 0.8],
        [CAUGHT[2] - 0.05, [848, 412, 950, 190, -52, -27, 4], 0.09, 0.7],
        [SEEDS, [1150, 200, 860, 190, -44, -8, 30], 0.35, 0.8],
        [B(42, 3), OFF[1], 0.6, 1],
      ]),
    },
    {
      i: 0,
      a: B(47, 4),
      b: B(48, 6),
      way: springs([
        [START, [420, -330, 1184, 158, 42, -42, -8]],
        [B(47, 4.4), [900, 330, 1236, 158, 40, -46, -4], 0.34, 0.85],
        [B(47, 8.6), [892, 262, 1226, 158, 34, -34, -14], 0.24, 0.8],
        [SNATCH - 0.05, [926, 436, 1256, 158, 38, -52, 0], 0.09, 0.7],
        [SNATCH + 0.24, [800, 330, 1240, 158, 42, -42, -8], 0.4, 0.8],
        [GAPE - 0.03, [420, -330, 1184, 158, 44, -40, -10], 0.6, 1],
      ]),
    },
  ];

const NEAR = [
  [38, 7, 384, -1],
  [38, 7, 604, 1],
  [38, 7, 116, 1],
  [38, 8, 312, 1],
  [38, 8, 500, -1],
  [38, 13, 194, 1],
  [38, 13, 20, 1],
  [39, 6, 548, 1],
  [39, 6, 304, 1],
  [39, 6, 124, 1],
  [39, 7, 616, 1],
  [39, 14, 362, 1],
  [39, 14, 16, 1],
  [39, 14, 220, 1],
  ...[8, 96, 184, 272, 360, 440, 528, 616].map((x) => [40, 0, x, x < 320 ? 1 : -1]),
  [40, 13, 196, 1],
  [40, 13, 556, -1],
  [40, 13, 622, 1],
];
const BEHIND = [
  [38, 7, 470, 620],
  [38, 7, 40, 300],
  [38, 8, 150, 760],
  [38, 13, 480, 480],
  [38, 13, 590, 820],
  [39, 0, 120, 640],
  [39, 0, 540, 300],
  [39, 0, 190, 860],
  [39, 2, 560, 700],
  [39, 2, 200, 420],
  [39, 2, 40, 880],
  [39, 6, 210, 760],
  [39, 7, 180, 300],
  [39, 7, 290, 560],
  [39, 14, 600, 560],
  [39, 14, 120, 820],
  [39, 14, 510, 300],
  [40, 0, 130, 500],
  [40, 0, 40, 760],
  [40, 0, 590, 640],
  [40, 7, 180, 640],
  [40, 7, 540, 420],
  [40, 8, 90, 360],
  [40, 8, 600, 780],
  [40, 9, 460, 560],
  [40, 13, 130, 500],
  [40, 13, 590, 360],
];
export const BOMBS = [
  ...NEAR.map(([n, s, x, flip], i) => ({
    t: B(n, s),
    x,
    z: ZH - 16,
    s: 1.05,
    flip,
    near: true,
    r: 0.1 * (hash(i + 3) - 0.5),
  })),
  ...BEHIND.map(([n, s, x, z], i) => ({
    t: B(n, s),
    x,
    z,
    s: 1.15 + 0.3 * hash(i + 9),
    flip: x < 320 ? 1 : -1,
    r: 0.12 * (hash(i + 40) - 0.5),
  })),
].sort((a, b) => a.t - b.t);
const SPEED = 430;

const HITS = [
  [START, 1],
  [WALL, 1],
  [DUD, 1],
  [SEEDS, 1],
  [SHUT, 1],
  [FOUR, 1],
  ...[...new Set(BOMBS.map((b) => b.t))].filter((t) => t !== WALL).map((t) => [t, 0.55]),
  ...CAUGHT.map((t) => [t, 0.7]),
  [SNATCH, 0.7],
  [GRAZE, 0.7],
  [BITE, 0.7],
  ...CLOSING.map((t) => [t, 0.55]),
  [LEAP, 0.8],
  ...CRUSH.map((t) => [t, 0.6]),
  [GAPE, 0.7],
  [TOUCH, 0.35],
  [SLASH, 1],
  [SECOND, 0.8],
  ...THUD.map((t, i) => [t, i === 1 ? 0.8 : 1]),
  ...VOLLEY.map((t) => [t, 0.8]),
  ...[OUTDOORS, B(55), B(55, 2), B(55, 6), B(55, 7)].map((t) => [t, 0.8]),
  [LOCK, 0.5],
].sort((a, b) => a[0] - b[0]);

const felt = (t) => {
  let o = [9, 0],
    m = 0;
  for (const [q, w] of HITS) {
    const u = t - q;
    if (u < 0) break;
    const k = w * Math.exp(-u / 0.11);
    if (u < 1.2 && k >= m) {
      m = k;
      o = [u, w];
    }
  }
  return o;
};

export const DX = 436,
  DEEP = 121,
  dud = (t) => {
    const u = t - DUD;
    return {
      y: u < 0 ? FLOOR - DEEP - SPEED * 1.25 * -u : FLOOR - DEEP + 5 * kick(u, 0.12, 0.3),
      r: 0.15 + (u < 0 ? 0 : 0.13 * kick(u, 0.34, 0.16)),
    };
  };

const LAID = { x: 753, y: 522, z: 1272, s: 420, high: 0.95, yaw: -3, pitch: 91, roll: 0, open: 1.3 },
  GLUED = 0.062;
const HEADS = [
    [496, 336, 1072],
    [536, 448, 1088],
    [502, 546, 1076],
  ],
  yank = (t) => CLOSING.reduce((a, q) => a + nudge(t - q + 0.03, 0.05), 0),
  OUT = [
    [
      [SEEDS - 0.05, 747, 524, 1104],
      [B(42, 3), 640, 545, 1104],
      [B(42, 5), 470, 526, 1080],
      [B(42, 7.5), 330, 380, 1010],
      [B(42, 10), 420, 200, 960],
      [B(42, 12.5), 640, 150, 960],
      [B(42, 14.6), 806, 250, 1030],
      [GRAZE, 830, 470, 1096],
      [B(43, 2.4), 838, 510, 1096],
      [B(43, 4.5), 800, 380, 1070],
      [B(43, 7), 690, 250, 1040],
      [B(43, 10), 560, 250, 1050],
      [B(43, 13), 500, 310, 1068],
      [B(44, 0.5), ...HEADS[0]],
      [B(44, 6), ...HEADS[0]],
      [LEAP, ...HEADS[0]],
      [B(44, 15.5), 508, 380, 1060],
      [B(45, 2.6), 528, 440, 1050],
      [B(45, 6.4), 556, 446, 1050],
      [B(45, 9), 636, 452, 1040],
      [HAIR[1], 716, 456, 1030],
      [SHUT, 806, 440, 1040],
    ],
    [
      [BORN[1] - 0.05, 611, 660, 1090],
      [B(42, 8.6), 611, 470, 1096],
      [B(42, 10.2), 606, 300, 1080],
      [B(42, 12), 560, 170, 1040],
      [B(42, 14), 420, 170, 1010],
      [GRAZE, 330, 300, 1030],
      [B(43, 3), 330, 450, 1080],
      [B(43, 6), 430, 505, 1096],
      [BITE, 691, 512, 1099],
      [B(43, 10), 664, 500, 1098],
      [B(43, 13), 584, 470, 1092],
      [B(44, 0.5), ...HEADS[1]],
      [B(44, 6), ...HEADS[1]],
      [LEAP, ...HEADS[1]],
      [B(45), 500, 470, 1100],
      [B(45, 3), 462, 500, 1120],
      [B(45, 6.4), 480, 502, 1120],
      [HAIR[1], 610, 500, 1110],
      [SHUT, 700, 480, 1100],
    ],
    [
      [BORN[2] - 0.05, 702, 660, 1092],
      [B(42, 14.6), 702, 470, 1098],
      [B(43, 0.2), 708, 300, 1085],
      [B(43, 2.5), 800, 170, 1040],
      [B(43, 5), 930, 250, 1040],
      [B(43, 7.5), 960, 450, 1080],
      [B(43, 10), 900, 548, 1092],
      [UNDER, 690, 552, 1094],
      [B(44), 560, 546, 1080],
      [B(44, 1), ...HEADS[2]],
      [B(44, 6), ...HEADS[2]],
      [LEAP, ...HEADS[2]],
      [B(45), 440, 540, 1120],
      [B(45, 3), 420, 520, 1140],
      [B(45, 6.4), 434, 520, 1140],
      [HAIR[1], 540, 470, 990],
      [SHUT, 640, 460, 1000],
    ],
  ].map(track);

const haul = (k, t, j) => {
  const [x, y, z] = HEADS[k],
    q = yank(t),
    w = t * 6.5 + k * 2.1;
  return [
    x - 18 * q + 2.5 * Math.sin(t * 41 + k) - (j ? 26 + (47 + 9 * q) * j : 0),
    y + (j ? [-13, 0, 2][k] * j + (1 - 0.7 * q) * 17 * Math.sin(j * 0.95 - w) : 2.5 * Math.sin(t * 47 + 2 * k)),
    z - 22 * j,
  ];
};
export const SNAKES = [0, 1, 2].map((k) => ({
  seed: k + 1,
  born: BORN[k],
  s: [0.2, 0.19, 0.19][k],
  gap: GLUED,
  way: OUT[k],
  shape: (p, t, j) => {
    const a = sstep(t - 0.02 * j, B(43, 12), B(44, 1.2)) * (1 - sstep(t, LEAP + 0.02 * j, LEAP + 0.16 + 0.04 * j));
    return a > 0 ? mix(p, haul(k, t, j), a) : p;
  },
}));

const BITES = [
  [B(42, 3), GRAZE, B(43, 2), CLOSING[0], CLOSING[3], LEAP, HAIR[0], HAIR[1]],
  [B(42, 8.6), BITE, LEAP, B(45, 7)],
  [B(42, 14.6), UNDER, CLOSING[2], LEAP, B(45, 2), B(45, 14)],
];
const gape = (k, t) => {
  if (t < BORN[k] + 0.12 || (k === 1 && t >= CLOSING[0] && t < LEAP)) return 3;
  const n = BITES[k].find((q) => q > t - 0.09);
  return n === undefined
    ? 1
    : t >= n
      ? 1
      : n - t < 0.13
        ? 3
        : n - t < 0.2
          ? 2
          : Math.floor(t * 7 + k * 2.3) % 3
            ? 1
            : 2;
};

const maw = (t) => 1.1 + 0.11 * CLOSING.filter((q) => t >= q).length + 0.05 * yank(t);

export const STRINGS = [
  [GRAZE, 0, 0, 0, -0.5],
  [GRAZE + 0.02, 0, 0, 0, 0.35],
  [GRAZE + 0.04, B(43, 12), 0, 1, 0],
  [BITE, 0, 1, 0, -0.6],
  [BITE + 0.02, 0, 1, 0, 0.1],
  [BITE + 0.04, 0, 1, 0, 0.7],
  [UNDER, 0, 2, 0, -0.4],
  [UNDER + 0.03, 0, 2, 0, 0.5],
  ...[
    [0, 0, 0, 0.9],
    [0, 1, 0, -1.2],
    [0, 2, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 0, 1.25],
    [1, 0, 1, 0],
    [2, 2, 0, 1.0],
    [2, 1, 0, -0.95],
    [3, 0, 0, -1.0],
    [3, 2, 1, 0],
    [4, 1, 0, 0.95],
    [4, 0, 2, 0],
  ].map(([c, k, j, da]) => [CLOSING[c], 0, k, j, da]),
  [CLOSING[3], HAIR[1] + 0.03, 0, 0, -0.42],
  [LEAP, HAIR[1] + 0.09, 0, 0, 0.36],
].map(([a, b, k, j, da], i) => ({ a, b: b || LEAP + 0.012 * (i % 4), k, j, da, i }));

const tension = (t) =>
  t >= LEAP + 0.05
    ? 0
    : last(
        [
          [CLOSING[0], 0.25],
          [CLOSING[1], 0.45],
          [CLOSING[2], 0.62],
          [CLOSING[3], 0.8],
          [CLOSING[4], 1],
        ],
        t,
        0,
      );

const POSE = springs([
  [SHUT - 1, [LAID.x, LAID.y, LAID.z, 420, -3, 91, 0]],
  [SHUT + 0.04, [776, 396, 850, 400, -10, 9, -8], 0.42, 0.8],
  [B(46, 8), [776, 392, 850, 400, 6, 5, 5], 0.5, 0.7],
  [CRUSH[0], [776, 384, 850, 392, -5, 6, -7], 0.22, 0.45],
  [CRUSH[1], [776, 392, 850, 384, 6, 3, 6], 0.2, 0.45],
  [CRUSH[2], [776, 384, 850, 376, -6, 7, -5], 0.2, 0.45],
  [CRUSH[3], [776, 396, 850, 368, 3, 4, 4], 0.2, 0.45],
  [B(47, 11), [842, 372, 720, 344, -14, 6, 10], 0.8, 0.95],
  [GAPE, [850, 396, 640, 340, -27, -5, 11], 0.42, 0.62],
  [TOUCH + 0.12, [1100, 566, 600, 340, -34, -12, 16], 0.55, 0.8],
]);
const TURNED = { x: 640, y: 236, z: 640, s: 420, yaw: 180, pitch: -3, roll: 0 },
  WIDE = springs([
    [DROP - 1, 0.62],
    [SECOND, 0.25, 0.085, 0.5],
    [B(51, 2), 0.14, 0.12, 0.5],
    [B(51, 7), 0, 0.16, 0.8],
  ]);
const GAP = springs([
    [SHUT - 1, 1.3],
    [SHUT, 0.25, 0.085, 0.5],
    [B(46, 13), 0.19, 0.1, 0.4],
    [CRUSH[0], 0.13, 0.1, 0.4],
    [CRUSH[1], 0.09, 0.1, 0.4],
    [CRUSH[2], 0.05, 0.1, 0.4],
    [CRUSH[3], 0, 0.1, 0.7],
    [GAPE, 0.74, 0.24, 0.42],
  ]),
  BULGE = [
    [B(46, 4), 0.02, 0.1],
    [SLIP, -0.4, 0.13],
    [B(46, 9), 0.4, 0.12],
    [B(46, 13), 0.0, 0.14],
    [CRUSH[0] + 0.05, 0.38, 0.16],
    [CRUSH[1] + 0.05, -0.38, 0.15],
    [B(47, 4), 0.05, 0.14],
    [CRUSH[2] + 0.04, 0.3, 0.11],
    [CRUSH[3] + 0.05, -0.1, 0.09],
  ];

const touched = (t, q) => {
  const u = t - q;
  return u < -0.07
    ? 0
    : u < 0.09
      ? 1.25 * E.out(norm(u, -0.07, 0.06))
      : 1.25 * Math.exp(-(u - 0.09) / 0.22) * Math.cos((u - 0.09) * 21);
};

export const STILL = 0.26,
  flow = (t) => t - clamp(t - BRUSH, 0, STILL),
  still = (t) => t >= BRUSH && t < BRUSH + STILL;
const held = (t, below = t < DROP) => {
  if (!below) {
    const o = WIDE(t),
      w = t - SECOND;
    return {
      ...TURNED,
      high: 0.95,
      open: Math.max(0, o),
      dot: 1.5,
      bulge: [0, 0],
      throat: [0, 0, 1, 1],
      through: 1.1,
      hairs: [
        [0, 0, 0],
        [touched(t, SECOND - 0.03), 0, 0],
      ],
      wave: w > -0.02 && w < 0.7 ? [-0.3, 0.5, w * 5, 1.2 * (1 - sstep(w, 0.34, 0.66))] : [0, 0, 0, 0],
    };
  }
  const p = POSE(t),
    o = Math.max(0, GAP(t)),
    b = BULGE.findLast((q) => t >= q[0]),
    w = t - BRUSH,
    chew = t >= GAPE ? 0.05 * Math.sin((flow(t) - GAPE) * 9.5) * sstep(t, GAPE + 0.3, GAPE + 0.6) : 0;
  return {
    x: p[0],
    y: p[1],
    z: p[2],
    s: p[3],
    yaw: p[4],
    pitch: p[5],
    roll: p[6],
    high: 0.95,
    open: o + chew,
    dot: 1.9,
    bulge: b ? [b[1], b[2] * nudge(t - b[0], 0.055)] : [0, 0],
    throat: [t < GAPE ? 0.24 : 0.36, 5 * (flow(t) - GAPE), 1, 1],
    through: t < GAPE ? 1 : 1.5,
    hairs: [
      [0, 0, 0],
      [t > SHUT + 1 ? touched(t, BRUSH) : 0, 0, 0],
    ],
    wave: w > 0 && w < 0.7 ? [-0.3, 0.5, w * 3.4, 1.1 * (1 - sstep(w, 0.34, 0.66))] : [0, 0, 0, 0],
  };
};

export const VAULT = {
    x: 640,
    y: 555,
    z: 1400,
    s: 700,
    yaw: 90,
    pitch: 90,
    roll: 0,
    high: 0.95,
    bow: [97, -97],
    dot: 2.6,
    teeth: 0.55,
  },
  HOME = [640, 410, 1628],
  FALSE = [pane(-1, 6), pane(1, 8)];

const wall = ({ side, u, v }) => {
  const p = onLeaf(VAULT, side, u, v),
    c = inTrap(VAULT, [u, 0, 0.3]),
    d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]);
  return p.map((x, i) => x + ((c[i] - x) * 16) / d);
};

export const SHOTS_IN = [
  [0, 1, 6, 8, -0.247, 0.337, -0.157, 0.536],
  [2, -1, 16, 7, -0.411, 0.163, -0.266, 0.755],
  [4, 1, 1, 7, 0.596, 0.526, -0.305, 0.727],
  [6, -1, 13, 9, 0.092, 0.464, 0.02, 0.765],
  [7, 1, 2, 10, 0.583, 0.891, -0.514, 0.498],
  [8, 1, 12, 7, 0.87, 0.068, -0.345, 0.755],
  [9, -1, 8, 14, -0.193, 0.586, 0.761, 0.73],
  [10, -1, 16, 8, -0.39, 0.148],
  [11, 1, 10, 13, -0.514, 0.476, 0.092, 0.445],
  [12, 1, 9, 12, -0.012, 0.787, 0.897, 0.068],
].map(([n, side, i, j, u, v, m, w]) => {
  const t = B(54, n),
    from = { ...pane(side, i), u, v },
    to = m === undefined ? pane(-side, j) : { ...pane(-side, j), u: m, v: w },
    a = onLeaf(VAULT, side, u, v),
    end = onLeaf(VAULT, -side, to.u, to.v),
    keeps = m === undefined;
  return {
    t,
    from,
    to,
    a,
    early: keeps ? 0.07 : 0,
    b: keeps ? (q) => mix(a, heartIn(Math.min(q, t - 0.047)), 2.45) : () => end,
  };
});

const PLANE = 1090,
  CAGE = { x: 640, y: 212, z: 900, s: 350, yaw: -4, pitch: -80, roll: 4, high: 0.95, dot: 1.9 },
  YARD = [
    [OUTDOORS, 585, 290],
    [B(54, 13.5), 585, 290],
    [B(55, 0.3), 585, 388],
    [B(55, 3.1), 585, 388],
    [B(55, 5.7), 662, 284],
    [B(55, 8.4), 662, 284],
    [B(55, 9.4), 696, 290],
    [B(55, 10.2), 696, 290],
    [B(55, 11.2), 664, 336],
    [B(55, 12.1), 664, 336],
    [B(55, 12.8), 650, 326],
    [OVER + 9, 650, 326],
  ];

export const yardAt = (t) => {
  const i = clamp(
      YARD.findLastIndex((k) => t >= k[0]),
      0,
      YARD.length - 2,
    ),
    [a, x, y] = YARD[i],
    [b, u, v] = YARD[i + 1],
    k = norm(t, a, b);
  return [lerp(x, u, k), lerp(y, v, k)];
};
export const SALVO = [
  [-1, [300, 212], [585, 206], OUTDOORS, OUTDOORS - 1, OUTDOORS - 1],
  [1, [975, 396], [585, 290], B(55), OUTDOORS - 1, OUTDOORS - 1],
  [-1, [300, 372], [585, 290], B(55, 2), B(54, 13.4), OUTDOORS - 1],
  [1, [975, 246], [585, 388], B(55, 6), B(55, 1), B(54, 14)],
  [-1, [300, 256], [585, 388], B(55, 7), B(55, 2), B(55, 0.6)],
].map(([side, tip, goal, t, line, come], i) => ({
  side,
  tip,
  goal,
  t,
  line,
  come,
  gap: (t) => [...yardAt(t), 11],
  z: 1100 + 2 * i,
  s: 0.29,
  i,
}));
export const RING = [
  [220, 8],
  [10, 9],
  [130, 10],
  [340, 11],
  [70, 12],
  [280, 13],
].map(([deg, s], i) => {
  const a = (deg * Math.PI) / 180,
    end = YARD.at(-1).slice(1),
    line = B(55, s),
    first = yardAt(line);
  return {
    side: Math.cos(a) < 0 ? -1 : 1,
    tip: [end[0] + 345 * Math.cos(a), end[1] + 176 * Math.sin(a)],
    goal: (t) => mix(first, end, E.out(norm(t, LOCK - 0.012, LOCK + 0.05))),
    t: OVER,
    line,
    lock: LOCK,
    gap: (t) => [...yardAt(t), 11],
    come: line - 0.13,
    z: 1112 + 3 * i,
    s: 0.33,
    i: 5 + i,
  };
});

const TORN = SALVO.map((g) =>
  [-1, 1]
    .flatMap((side) =>
      GLASS.map((_, i) => {
        const w = pane(side, i + 1),
          p = onLeaf({ ...CAGE, open: 0 }, side, w.u, w.v),
          e = 900 + 1559.3,
          k = (e - PLANE) / (e - p[2]),
          q = [640 + (p[0] - 640) * k, 334 + (p[1] - 334) * k];
        return { w, q, d: beside(g, g.t, q), t: passes(g, q) };
      }),
    )
    .filter((q) => q.d < 36)
    .sort((a, b) => a.t - b.t),
);

export const jail = (t) => {
  const n = SALVO.findLastIndex((g) => t >= g.t + 0.045),
    g = SALVO[Math.max(0, n)],
    u = n < 0 ? 9 : t - g.t - 0.045,
    k = kick(u, 0.16, 0.25);
  return {
    ...CAGE,
    open: 0.012 * (n + 1) + 0.05 * Math.max(0, k),
    x: CAGE.x - g.side * 20 * k,
    roll: CAGE.roll + g.side * 4 * k + 2.5 * Math.sin(t * 7),
    yaw: CAGE.yaw - g.side * 6 * k,
    bulge: [0.2 * g.side, 0.05 * nudge(u, 0.05)],
    through: -0.3,
    s: CAGE.s * (1 + 0.03 * k),
    tint: [0.72, 0.82, 0.62],
  };
};

export const daisies = (t, q) =>
  SALVO.flatMap((_, n) => {
    const first = TORN[n].find((c) => c.w.side < 0);
    if (!first || t < first.t) return [];
    const w = t - first.t,
      p = onLeaf(q, -1, first.w.u, first.w.v),
      k = 1 + 0.6 * Math.exp(-w / 0.05) * Math.cos(w * 40);
    return [
      {
        n: 'daisy',
        x: p[0] / 2,
        y: (p[1] + 120) / 2,
        z: p[2] / 2 + 8,
        s: 0.18 * k,
        r: 0.5 * (hash(n + 3) - 0.5) + 0.05 * Math.sin(t * 9 + n),
        own: 0.52,
        tint: [0.92, 0.92, 0.92],
      },
    ];
  });
const SPENT = [
    ...SHOTS_IN.flatMap((q) => [
      [q.t, q.from],
      [q.t + 0.12, q.to],
    ]),
    ...TORN.flatMap((l) => l.map((q) => [q.t, q.w])),
  ],
  HOLES = new Map();
for (const [t, w] of SPENT) {
  const k = w.side * w.i;
  if (!HOLES.has(k) || HOLES.get(k) > t) HOLES.set(k, t);
}

export const windows = (t) => (side, i) => {
  const h = HOLES.get(side * i),
    torn = h === undefined || t < h - 0.32 ? 0 : t < h ? 0.12 : 0.12 + 0.88 * norm(t, h, h + 0.05);
  if (t < WINDOW[0] || t >= VOLLEY[0] + 0.02) return [t < WINDOW[0] || !i ? 0 : 0.05 * hash(i), torn];
  if (!i) return [0.55 * E.out(norm(t, B(53) + 0.06, B(53) + 0.36)), 0];
  const n = FALSE.findIndex((q) => q.side === side && q.i === i),
    deep = 1 - 2 * GLASS[i - 1][0],
    by = side > 0 && deep < 0.72,
    on = n >= 0 ? WINDOW[n] : by ? THUD[1] - 0.01 : B(53) + 0.02 + 0.2 * (1 - deep) + 0.05 * hash(i * 3.1 + side * 7),
    full = n >= 0 ? 1.2 : 0.4 + 0.6 * hash(i * 7.3 + side),
    u = t - on;
  if (u < 0) return [0, 0];
  const knock = n === 0 ? t - THUD[0] : 9,
    start = u < 0.1 && !by ? (Math.floor(u * 40) % 2 ? 0.35 : 1) : 1;
  return [full * start * (knock > 0 && knock < 0.09 ? 0.25 : 1) * (0.93 + 0.07 * hash(Math.floor(t * 14) + i)), 0];
};

export const DIVE = [DROP - 0.13, B(50, 14) + 0.03],
  dived = (t) => E.soft(norm(t, ...DIVE));

const HANDS = [
    [-0.27, 0.4, 0.06, 1, 0.58, 0, 1],
    [-0.29, 0.4, -0.06, -1, 0.58, 1, -1],
    [0.14, 0.42, 0.08, 1, 0.66, 1, 1],
  ],
  laid_ = (t) =>
    HANDS.map(([u, h, a, side, size, k, m], i) => [
      u,
      h - 0.1 * (1 - E.out(norm(t, LAY[i] - 0.1, LAY[i] + 0.06))),
      a,
      side *
        (t < VOLLEY[0] ? E.out(norm(t, LAY[i] - 0.1, LAY[i] + 0.05)) : 1 - norm(t, VOLLEY[0] - 0.02, VOLLEY[0] + 0.05)),
      size * (1 + 0.03 * nudge(t - LAY[i], 0.08)),
      k,
      m,
    ]);

const laidOn = (t) =>
  t > B(53, 6)
    ? laid_(t)
    : [
        ...laid_(t).slice(0, 2),
        [
          FALSE[1].u + 0.02,
          0.5,
          0.1,
          E.out(norm(t, THUD[1] - 0.03, THUD[1] + 0.012)) * (1 - E.in(norm(t, B(53, 1.5), B(53, 4.5)))),
          0.6 * (1 + 0.1 * nudge(t - THUD[1], 0.05)),
          0,
          1,
        ],
      ];

const CRAMMED = SNAKES.map((q, k) =>
  Array.from({ length: 9 }, (_, j) =>
    j
      ? [
          lerp(-0.7, 0.7, ((k * 9 + j * 5) % 26) / 25),
          0.24 * (hash(k * 31 + j * 7 + 1) - 0.5),
          0.16 + 0.24 * hash(k * 9 + j + 3),
        ]
      : [[0.0, -0.44, 0.4][k], [0.02, -0.02, 0.03][k], 0.62],
  ),
);

export const FLIES = Array.from({ length: 52 }, (_, i) => ({
  t: GAPE + 0.02 + 0.037 * i,
  T: 0.72 + 0.36 * hash(i + 2),
  from: [lerp(-330, 120, hash(i * 3.3)), lerp(-60, 640, hash(i * 5.1 + 1)), lerp(700, 1240, hash(i * 7.7 + 2))],
  s: 0.24 + 0.1 * hash(i + 9),
  w: hash(i * 2.9),
}));
const THROAT = (t) => inTrap(held(t), [0, 0, 0.1]);
const buttonAt = (t) => {
  const q = held(t),
    a = [548, 392, 1060],
    b = inTrap(q, [-0.06, 0.02, 0.3]),
    u = norm(flow(t), B(48, 8.5), B(49, 1));
  return mix(a, b, u ** 1.7);
};

const inside = (t) => inTrap(held(t), [0.62, 0.01, 0.46]),
  RUN = [
    [B(46, 9.6), 'out'],
    [B(46, 12.4), 985, 545, 1215],
    [B(46, 15.9), 985, 545, 1215],
    [B(47, 3.3), 890, 545, 1210],
    [B(47, 4.7), 890, 545, 1210],
    [B(47, 8.2), 792, 545, 1205],
    [B(47, 8.8), 792, 545, 1205],
    [B(48, 2.1), 531, 545, 1165],
    [B(48, 5.2), 552, 543, 1160],
    [B(48, 6.8), 534, 544, 1155],
    [B(48, 9.6), 562, 540, 1140],
    [BRUSH, 'hair'],
    [BRUSH + STILL + 0.03, 'hair'],
    [TOUCH, 'button'],
    [OVER + 9, 'button'],
  ];

const DODGE = [
  [-14.6],
  [-13.4],
  [-12.4, 606, 414],
  [-9.6, 606, 414],
  [-7.7, 656, 416],
  [-5.6, 656, 416],
  [-5, 640, 414],
  [-1.75, 640, 414],
  [-0.25, 640, 375],
  [0.75, 640, 375],
  [2.75, 588, 375],
  [4.25, 588, 375],
  [6.25, 625, 412],
  [7.75, 664, 412],
  [9.75, 664, 464],
  [10, 670, 464],
  [10.7, 688, 447],
  [11.5, 692, 444],
  [14, 692, 444],
].map(([q, ...p]) => [B(54, q), ...p]);
const steer = (t) => {
  if (t >= OUTDOORS) return [...yardAt(t), PLANE + 8];
  if (t >= DARK) {
    let p = HOME;
    const go = (q, k) => {
      p = mix(p, q, k);
    };
    THUD.forEach((b, i) => {
      const a = WINDOW[i] + 0.06,
        q = wall(FALSE[i]);
      if (t >= a) go(i ? mix(HOME, q, 0.66) : q, i ? norm(t, a, SEEN) : norm(t, a, b) ** 1.6);
      if (t >= b)
        go(
          [lerp(q[0], HOME[0], [1.25, 1.1][i]), lerp(q[1], HOME[1], 0.9) + 14, HOME[2]],
          E.out(norm(t, b, b + [0.26, 0.18][i])),
        );
    });
    if (t < DODGE[0][0]) return p;
    const i = Math.min(
        DODGE.length - 2,
        DODGE.findLastIndex((q) => t >= q[0]),
      ),
      [a, x = p[0], y = p[1]] = DODGE[i],
      [b, v = p[0], w = p[1]] = DODGE[i + 1],
      k = norm(t, a, b);
    return [lerp(x, v, k), lerp(y, w, k), HOME[2]];
  }
  if (t >= DIVE[0]) {
    const k = kick(t - SECOND, 0.3, 0.2),
      q = inTrap(TURNED, [0.13 + 0.006 * Math.sin(t * 31), 0.1 + 0.03 * k, 0.58]),
      b = buttonAt(DIVE[0]);
    return t < DIVE[1] ? mix([b[0] - 6, b[1] + 2, b[2] + 24], q, dived(t)) : q;
  }
  if (t < SLIP) return mix(at(...heartAt(SHUT)), inside(t), E.out(norm(t, SHUT, SHUT + 0.09)));
  if (t < RUN[0][0])
    return inTrap(held(t), [0.62 + 0.04 * norm(t, SLIP, B(46, 9)), 0.01, lerp(0.46, 1.42, norm(t, SLIP, B(46, 9.6)))]);
  const key = (i) => {
    const [q, x, y, z] = RUN[i];
    if (z) return [x, y, z];
    if (x === 'out') return inTrap(held(q), [0.66, 0.01, 1.42]);
    if (x === 'hair') {
      const e = hairTip(held(BRUSH), 1, -0.3, 0.5, 0.9);
      return [e[0] - 8.5, e[1] + 3, e[2] + 6];
    }
    const b = buttonAt(Math.max(t, TOUCH));
    return [b[0] - 6, b[1] + 2, b[2] + 24];
  };
  const i = RUN.findLastIndex((k) => t >= k[0]),
    k = norm(t, RUN[i][0], RUN[i + 1][0]);
  return mix(key(i), key(i + 1), k);
};

export const sized = (t) => (t >= OUTDOORS ? 1.35 : t >= DARK ? 1.4 : LIFESIZE);

export const heartIn = (t) => {
  if (t < SHUT - 0.02) return at(...heartAt(t));
  const p = [0, 0, 0],
    a = [DARK, OUTDOORS].findLast((q) => t >= q) ?? 0,
    z = [DARK, OUTDOORS].find((q) => t < q) ?? 1e9;
  for (let i = -2; i <= 2; i++) {
    const u = clamp(t + i * 0.008, a, z - 1e-5),
      q = u < SHUT ? at(...heartAt(u)) : steer(u);
    for (let j = 0; j < 3; j++) p[j] += q[j] / 5;
  }
  return p;
};

const SPIT = [B(46, 13), ...CRUSH],
  MANY = [9, 14, 12, 14, 16],
  TOOTH = 520,
  THROWN = [0, 0, 0, 0, 0.37];
export const spat = (h, until = 1e9) =>
  SPIT.flatMap((q, k) =>
    q > until
      ? []
      : Array.from({ length: MANY[k] }, (_, j) => {
          const n = (m) => hash(k * 37 + j * 5.3 + m + THROWN[k]),
            u = ((j + 0.2 + 0.6 * n(1)) / MANY[k]) * 2 - 1,
            p = inTrap(held(q + 0.02), [0.92 * u, 0.02, 1.0]),
            t0 = q + 0.02,
            now = h(t0),
            down = j % 4 !== 3,
            a = down
              ? j % 2
                ? Math.atan2(now[1] - p[1], now[0] - p[0])
                : Math.PI / 2 - 0.8 * u + 0.5 * (n(2) - 0.5)
              : -Math.PI / 2 + 0.9 * u + 0.4 * (n(3) - 0.5),
            T = Math.sin(a) > 0.1 ? (574 - p[1]) / (Math.sin(a) * TOOTH) : 1.3;
          return {
            t: t0,
            T,
            stay: 0.34,
            p,
            v: [Math.cos(a) * TOOTH, Math.sin(a) * TOOTH, 0],
            z: 1214 - p[2],
            f: Math.floor(n(4) * 4),
            r: a + Math.PI / 2,
            w: (n(5) - 0.5) * 22,
            down,
          };
        }),
  );
export const TEETH = spat(heartIn).map((b) => {
  let stay = b.stay;
  if (b.T < 1.3)
    for (let w = 0; w < 0.34; w += 1 / 90) {
      const g = heartIn(b.t + b.T + w);
      if (Math.hypot(b.p[0] + b.v[0] * b.T - g[0], 574 - g[1]) < 42) {
        stay = Math.max(0.05, w);
        break;
      }
    }
  return { ...b, stay };
});

const flyAt = (b, i, x, hole) => {
  const g = x ** 1.7,
    w = (1 - g) * 46;
  return [
    lerp(b.from[0], hole[0], g) + w * Math.sin(x * 11 + i),
    lerp(b.from[1], hole[1], g) + w * 0.8 * Math.sin(x * 14 + i * 2.1),
    lerp(b.from[2], hole[2], g),
  ];
};

export const field = (t) => {
  const u = E.out(norm(t, B(44, 4), B(44, 11))),
    n = t >= HAIR[1] ? 1 : 0,
    w = t - HAIR[n],
    from = [
      [-0.3, -0.5],
      [0, -0.66],
    ][n];
  if (t < B(44, 4)) return null;
  if (t >= SHUT) return held(t);
  return {
    ...LAID,
    x: LAID.x + 640 * (1 - u),
    y: LAID.y - 190 * (1 - u),
    z: LAID.z - 420 * (1 - u),
    yaw: lerp(-56, LAID.yaw, u),
    pitch: lerp(34, LAID.pitch, u),
    roll: -34 * (1 - u),
    open: lerp(0.9, 1.3, u) - 0.1 * Math.max(0, kick(t - HAIR[0] - 0.05, 0.34, 0.25)) - 0.05 * sstep(t, HAIR[1], SHUT),
    dot: 1.9,
    throat: [0.2, t * 4, 1, 1],
    hairs: [
      [touched(t, HAIR[0]), touched(t, HAIR[1]), touched(t, B(45, 15))],
      [0, 0, 0],
    ],
    wave: w > 0 && w < 0.7 ? [...from, w * 3.4, (n ? 1.25 : 1) * (1 - sstep(w, 0.34, 0.66))] : [0, 0, 0, 0],
  };
};

const cam = rig([
  [START - 1, { x: 640, y: 360, z: 0, zoom: 0.75, pitch: 0, roll: 0, yaw: 0 }],
  [START, { zoom: 0.62, y: 372 }, 0.26, 0.6],
  [BUDS, { zoom: 0.74, y: 392 }, 0.5, 0.8],
  [B(38, 7), { zoom: 0.86, y: 398, z: 260, roll: -1.5 }, 0.3, 0.55],
  [B(38, 13), { y: 384, z: 560, zoom: 0.98, pitch: -3, roll: 1.4 }, 0.6, 0.85],
  [B(39, 6), { y: 414, zoom: 1.02, roll: -1.4 }, 0.5, 0.8],
  [B(39, 12), { y: 388, roll: 0 }, 0.5, 0.9],
  [WALL, { y: 356, z: 420, zoom: 0.84, pitch: -2 }, 0.15, 0.5],
  [B(40, 4), { zoom: 0.94, y: 370 }, 0.9, 2],
  [B(40, 10), { y: 424, z: 640, zoom: 1.04, pitch: -3 }, 0.6, 0.9],
  [DUD, { x: 690, y: 440, z: 760, zoom: 1.2, pitch: -3, roll: -2 }, 0.2, 0.6],
  [LIPS[0], { zoom: 1.27, roll: 1 }, 0.4, 0.8],
  [LIPS[1], { zoom: 1.36, roll: -1 }, 0.4, 0.8],
  [LIPS[2], { x: 700, y: 452, zoom: 1.5, roll: 1.5 }, 0.4, 0.8],
  [SEEDS, { x: 660, y: 388, z: 620, zoom: 0.92, pitch: 2, roll: -3 }, 0.24, 0.6],
  [BORN[1], { x: 680, y: 396, zoom: 0.98, roll: 2 }, 0.35, 0.7],
  [BORN[2], { x: 710, y: 404, z: 700, zoom: 1.04, roll: -1 }, 0.35, 0.7],
  [GRAZE, { x: 720, y: 428, zoom: 1.14, roll: 2.6 }, 0.28, 0.6],
  [BITE, { x: 660, y: 432, zoom: 1.18, roll: -2.6 }, 0.28, 0.6],
  [CLOSING[0], { x: 590, y: 430, z: 760, zoom: 1.24, pitch: 3, roll: 0 }, 0.45, 0.8],
  [CLOSING[1], { x: 580, zoom: 1.32, roll: 1.4 }, 0.22, 0.6],
  [CLOSING[2], { x: 570, y: 436, zoom: 1.42, roll: -1.4 }, 0.22, 0.6],
  [CLOSING[4], { x: 556, y: 440, zoom: 1.58, roll: 2 }, 0.22, 0.6],
  [LEAP, { x: 660, y: 420, z: 820, zoom: 0.98, pitch: 13, roll: 0 }, 0.3, 0.68],
  [B(45, 3), { x: 676, y: 440, z: 900, zoom: 1.16, pitch: 14 }, 0.5, 0.9],
  [B(45, 7), { x: 740, y: 430, zoom: 1.02 }, 0.6, 0.9],
  [SHUT, { x: 776, y: 412, z: 900, zoom: 1.04, pitch: 6, roll: -3 }, 0.3, 0.68],
  [SLIP - 0.05, { x: 850, y: 424, z: 1000, zoom: 1.26, pitch: 4, roll: 2 }, 0.42, 0.85],
  [B(46, 13), { x: 812, y: 442, z: 940, zoom: 1.12, pitch: 2, roll: 0 }, 0.4, 0.85],
  [CRUSH[0], { x: 790, zoom: 1.2, roll: 1.6 }, 0.24, 0.6],
  [CRUSH[2], { x: 756, zoom: 1.24, roll: -1.6 }, 0.22, 0.6],
  [B(47, 9), { x: 676, y: 436, z: 920, zoom: 1.1, roll: 0 }, 0.6, 0.9],
  [GAPE, { x: 690, y: 430, z: 860, zoom: 0.94, pitch: 2 }, 0.3, 0.62],
  [B(48, 9), { x: 700, y: 452, z: 900, zoom: 1.14, roll: 1.5 }, 0.42, 0.9],
  [BRUSH, { x: 716, y: 460, zoom: 1.34, roll: 0 }, 0.3, 0.85],
  [BRUSH + STILL, { x: 776, y: 432, z: 880, zoom: 1.24 }, 0.55, 0.9],
  [TOUCH + 0.07, { x: 640, y: 4, z: 0, zoom: 1.7, pitch: 0, roll: 0 }, 0.38, 0.85],
  [FOUR, { x: 640, y: 236, zoom: 0.62, roll: 0 }, 0.42, 0.62],
  [FOUR + 0.2, { y: 214, zoom: 0.72 }, 1.4, 2],
]);

const follow = (t) => {
  const c = { ...cam(t) },
    w = clamp((1.34 - c.zoom) / 0.5) * (1 - sstep(t, B(40, 11), DUD)),
    d = heartIn(Math.min(t, DIVE[0]))[0] - 640;
  c.x += d * 0.32 * w;
  c.roll += d * 0.012 * w;
  return c;
};
const out = rig([
  [OUTDOORS - 1, { x: 640, y: 334, z: 900, zoom: 0.86, roll: -4 }],
  [OUTDOORS - 0.02, { zoom: 0.97, roll: 0 }, 0.4, 0.7],
  [B(55, 8), { zoom: 1.03, roll: 2 }, 0.5, 0.8],
  [LOCK - 0.03, { zoom: 1.2, roll: -1 }, 0.17, 0.6],
]);

const within = (t) => {
  const k = E.out(norm(t, DROP, SECOND));
  return { x: 640, y: 236, z: 400, zoom: 324.1 / lerp(226, 204, k), pitch: 0, yaw: 0, roll: lerp(-3, 1, k), fov: 96 };
};

const away_ = (c) => c.z + 360 / Math.tan(((c.fov ?? 26) * Math.PI) / 360) / c.zoom;

const falling = (t) => {
  const a = follow(t),
    b = within(t),
    k = dived(t),
    ea = away_(a),
    eb = away_(b),
    e = Math.exp(lerp(Math.log(ea), Math.log(eb), k)),
    f = e * lerp(1559.3 / ea, 324.1 / eb, k),
    z = 400 * k;
  return {
    x: lerp(a.x, b.x, k),
    y: lerp(a.y, b.y, k),
    z,
    zoom: f / (e - z),
    pitch: 0,
    yaw: 0,
    roll: lerp(a.roll || 0, b.roll, k),
    fov: (Math.atan(360 / f) * 360) / Math.PI,
  };
};

export const inDark = (t, h) => {
  const k = E.soft(norm(t, DARK, VOLLEY[0])),
    D = 330,
    z = lerp(1912, 1858, k),
    back_ = norm(t, VOLLEY[0], OUTDOORS);
  return {
    x: 640 + 0.1 * (h[0] - 640),
    y: 404 + 0.14 * (h[1] - 410),
    z: z - D + 26 * back_,
    zoom: 399.8 / D,
    fov: 84,
    pitch: -5,
    yaw: -0.034 * (h[0] - 640),
    roll: 3.2 * Math.sin((t - DARK) * 0.9),
  };
};
export const lens = (t) => {
  if (t >= OUTDOORS) return out(t);
  if (t >= DARK) return inDark(t, heartIn(t));
  return t >= DIVE[1] ? within(t) : t >= DIVE[0] ? falling(t) : follow(t);
};

const whip = (t) => sstep(t, TOUCH + 0.05, TOUCH + 0.11) * (1 - sstep(t, TOUCH + 0.24, TOUCH + 0.38));

export const see = (c0, p) => {
  const c = { yaw: 0, pitch: 0, roll: 0, fov: 26, ...c0 },
    q = Math.PI / 180,
    f = 360 / Math.tan((c.fov * q) / 2),
    D = f / c.zoom,
    [cy, sy, cp, sp, cr, sr] = [
      Math.cos(c.yaw * q),
      Math.sin(c.yaw * q),
      Math.cos(c.pitch * q),
      Math.sin(c.pitch * q),
      Math.cos(c.roll * q),
      Math.sin(c.roll * q),
    ],
    o = [sy * cp, -sp, cy * cp],
    r0 = [cy, 0, -sy],
    d0 = [sy * sp, cp, cy * sp],
    r = r0.map((v, i) => v * cr + d0[i] * sr),
    d = d0.map((v, i) => -r0[i] * sr + v * cr),
    v = p.map((x, i) => x - [c.x, c.y, c.z][i] - o[i] * D),
    by = (a) => a[0] * v[0] + a[1] * v[1] + a[2] * v[2],
    w = -by(o);
  return [640 + (f * by(r)) / w, 360 + (f * by(d)) / w, w];
};

export const STREAM = () => {
  const T = [];
  for (let t = GAPE; t < TOUCH + 1.3; t += 1 / 60) {
    const c = lens(t);
    T.push([t, flow(t), c, see(c, heartIn(t)), THROAT(t)]);
  }
  const free = (b, i) =>
    T.every(([t, f, c, h, hole]) => {
      const u = (f - b.t) / b.T;
      if (u < 0 || u > 1) return true;
      const p = see(c, flyAt(b, i, u, hole));
      return Math.hypot(p[0] - h[0], p[1] - h[1]) > 58;
    });
  return FLIES.flatMap((b, i) => {
    for (const y of [0, -110, 110, -220, 220, -330]) {
      const q = { ...b, from: [b.from[0], b.from[1] + y, b.from[2]] };
      if (free(q, i)) return [[q, i]];
    }
    return [];
  });
};

const FACES = [
    32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
  ],
  ODD = [0, 2, 6, 7, 14],
  EVEN = [0, 2, 7, 8, 9, 13],
  since = (t, s) => (t >= s ? t - s : 1e9);

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 72 }),
    thin = lines(S, { n: 48 }),
    claws = await traps(S, him, { n: 3 }),
    vault = await traps(S, him, { n: 1, panes: 'in', order: 10.035 }),
    cell = await traps(S, him, { n: 1, panes: 'out', order: 10.036 }),
    shine = beams(S, { n: 16 }),
    fire = await blasts(S, { n: 44 }),
    earth = await bed(S, him, low, ZH),
    thrown = await clods(S, him),
    sticky = glue(S, him);
  const plain = (o) =>
      S.add({ frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }', order: 60, over: true, vis: false, ...o }),
    W = 96,
    was = plain({ x: 640 - W / 2, y: 672, w: W, h: 26, v0: [0.47, 0, 0, 0] }),
    life = plain({ x: 640 - W / 2, y: 672, w: W, h: 26, order: 61, v0: [1, 1, 0.02, 0] });
  const swarm_ = STREAM();
  let st = null,
    tf = 0;
  const state = (t) => {
    const n = Math.floor((t - START) / 1.26316 + 1e-6),
      s = (t - B(38 + n)) / 0.0789474 + 1e-6,
      l = (38 + n) % 2 ? ODD : EVEN,
      hit = l.findLast((q) => q <= s) ?? 0,
      beat = t - B(38 + n, hit),
      drum = Math.exp(-Math.max(0, beat) / 0.075),
      [ago, how_] = felt(t),
      hard = how_ * Math.exp(-ago / 0.11);
    return { drum, beat, hard, ago, how: how_ };
  };

  const bomb = (P, [x, y, z], s, { r = 0, turn = 0, small = 1, own = 0, tint, torn = false, eyes = true, to } = {}) => {
    const k = small ? 260 / 78 : 1,
      d = back(x, y, z),
      c = Math.cos(r),
      n = Math.sin(r),
      put = (dx, dy) => [d[0] + (dx * c - dy * n) * s, d[1] + (dx * n + dy * c) * s];
    P.push({ n: 'bomb', f: small ? 1 : 0, x: d[0], y: d[1], z: d[2], s: s * k, r, own, tint, to });
    if (eyes && Math.abs(turn) < 1.35) {
      const [mx, my] = put(112 * Math.sin(turn), 34);
      P.push({
        n: 'mark',
        f: torn ? 1 : 0,
        x: mx,
        y: my,
        z: d[2] + 0.6 + 8 * s,
        s: s * 4.1,
        r,
        ry: turn,
        own: own * 1.3,
        tint: tint && tint.map((v) => v * 1.2),
        to,
      });
    }
    return put;
  };
  return {
    cuts: [DARK, OUTDOORS],
    dom(t, fx) {
      tf = t;
      const s = (st = state(t)),
        heart = back(...heartIn(t)),
        P = [],
        H = [],
        L = [],
        T = [],
        C = [],
        G = [],
        D = [],
        tied = [],
        thinned = [],
        front = [],
        near = t > DUD + 0.1 && t < SEEDS,
        me = heartIn(t),
        laid = t < DARK ? field(t) : null,
        hush = still(t) || (t >= HAIR[0] && t < B(45, 6.2)),
        dark = t >= DARK && t < OUTDOORS,
        yard = t >= OUTDOORS,
        tight_ = t >= DARK && t < VOLLEY[0],
        V = [],
        Y = [],
        R = [];

      const look = (g, i, you) => {
        if (you) return [0, 0];
        const [ex, ey] =
            g === 'eye'
              ? [
                  [194, 131],
                  [447, 131],
                ][i]
              : g === 'flip'
                ? [i ? 381 : 260, 196]
                : EYES[i],
          a = Math.atan2(heart[1] - ey + (g === 'eyes' ? 0 : 60), heart[0] - ex);
        if (g === 'eyes') {
          const w = a - (EYES[i][4] * Math.PI) / 180;
          return [22 * Math.cos(w), 11 * Math.sin(w)];
        }
        const id = g === 'eye' ? 40 + i : 50 + i,
          d = 0.7 + 0.5 * hash(Math.floor(t * 6 + 9 * hash(id)) + id);
        return g === 'eye' ? [9 * Math.cos(a) * d, 5 * Math.sin(a) * d] : [4 * Math.cos(a) * d, 7 * Math.sin(a) * d];
      };
      const cut = t >= SLASH ? Math.exp(-(t - SLASH) / 0.13) : 0,
        slam = since(t, START),
        shake =
          s.ago < 0.24 && t < DARK
            ? [0, 9].map((q) => (hash(Math.floor(t * 30) + q) - 0.5) * 11 * s.how * (1 - s.ago / 0.24))
            : [0, 0];
      const how = (g, i, p) => {
          if (
            g === 'mon' ||
            g === 'burst' ||
            tight_ ||
            (g === 'arm' && t >= DARK) ||
            (g === 'dodder' && t >= DIVE[1] && t < DARK)
          )
            return null;
          if (g === 'dodder' && t >= DIVE[0] && t < DIVE[1]) {
            const a = 1 - Math.floor(norm(t, DIVE[0], DIVE[0] + 0.24) * 6) / 6;
            return a > 0 ? { a } : null;
          }
          const m = p && p.side ? 1 : -1,
            bite = p && p.side !== undefined ? Math.min(...SNAP[p.side].map((q) => since(t, q))) : 9;
          if (g === 'jaw') return { dx: m * (5 - 13 * s.drum) };
          if (g === 'arm')
            return p.side && laid
              ? null
              : {
                  dy:
                    -52 -
                    46 * E.out(norm(since(t, START), 0, 0.3)) +
                    30 * Math.exp(-bite / 0.12) -
                    520 * away(p.side, t),
                  dx: m * -12,
                  dr: 0.1 - 0.2 * Math.exp(-bite / 0.14),
                };
          if (g === 'maw') return { s: 1 + 0.12 * s.drum };
          if (g === 'six') return { glow: 0.16 + 0.5 * s.hard };
          return {};
        },
        [parts, hoses] = body(t, {
          how,
          wild: hush ? 0.1 : slam < 0.3 ? 2.6 : 1.35 + 0.8 * s.drum,
          jolt: [shake[0] + 9 * cut * Math.sin((t - SLASH) * 70), shake[1] - 7 * cut],
          look,
          lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.08 ? 1 : 3),
        });
      P.push(...parts);
      H.push(...hoses);

      parts
        .filter((p) => p.n === 'arm')
        .forEach((p) => {
          const i = p.x > 320 ? 1 : 0;
          if (away(i, t) > 0.9) return;
          const m = i ? 1 : -1,
            d = [p.flip * -45 * p.s, 176 * p.s],
            x = p.x + d[0] * Math.cos(p.r) - d[1] * Math.sin(p.r),
            y = p.y + d[0] * Math.sin(p.r) + d[1] * Math.cos(p.r),
            o = jaws[i](t),
            bite = Math.min(...SNAP[i].map((q) => since(t, q))),
            k = kick(bite, 0.22, 0.2);
          T.push({
            x: x * 2 - m * 26,
            y: y * 2 - 120 + 8 * k,
            z: 150,
            s: 176 * (1 + 0.05 * k),
            high: 0.92,
            open: Math.max(0, o),
            yaw: -m * (34 + 6 * k),
            pitch: -16 + 7 * k,
            roll: m * (30 + 5 * k),
            throat: [0.27, (i ? -1 : 1) * t * 5, 1, 0.9],
            dot: 1.9,
            teeth: 1.05,
          });
        });
      for (const v of VISITS) {
        if (t < v.a || t >= v.b) continue;
        const q = v.way(t),
          k = kick(Math.min(...SNAP[v.i].map((z) => since(t, z))), 0.22, 0.2),
          m = v.i ? 1 : -1,
          trap = {
            x: q[0],
            y: q[1] + 6 * k,
            z: q[2],
            s: q[3] * (1 + 0.04 * k),
            high: 0.92,
            open: Math.max(0, jaws[v.i](t)),
            yaw: q[4],
            pitch: q[5],
            roll: q[6] + m * 3 * Math.sin(t * 9),
            throat: [0.25, m * -t * 5, 1, 0.9],
            dot: 1.8,
            teeth: 1.1,
          };
        T.push(trap);
        H.push(
          stalk(trap, m > 0 ? [1010, -90, -30] : [-370, -90, -30], {
            r: [44, 22],
            end: m,
            bow: [10 * m, 40, 60],
            seed: 5 + v.i,
          }),
        );
      }
      if (t >= DIVE[0] && t < DIVE[1]) {
        const k = dived(t),
          q = norm(t, DIVE[0] + 0.05, DIVE[1]),
          o = held(t, true),
          c = lens(t),
          n = held(t, false),
          lay = { ...o, x: o.x + 760 * k, y: o.y + 420 * k };
        T.push(lay, {
          ...n,
          x: n.x + c.x - 640,
          y: n.y + c.y - 236,
          z: n.z + away_(c) - away_(within(t)) + 150 * (1 - E.out(q)),
          open: n.open + 0.5 * (1 - E.out(q)),
        });
        H.push(stalk(lay, [1010, -90, -30], { r: [52, 28], end: 1, bow: [10, 40, 60], seed: 3 }));
      } else if (laid) {
        T.push(laid);
        const g = t > CRUSH[3] && t < GAPE ? 620 * (1 - norm(t, CRUSH[3] + 0.06, GAPE - 0.05)) : -1;
        if (t < DIVE[0])
          H.push(stalk(laid, [1010, -90, -30], { r: [52, 28], end: 1, bow: [10, 40, 60], seed: 3, gulp: g }));
      }

      if (t < SEEDS + 0.9)
        for (const b of BOMBS) {
          const u = t - b.t,
            [x] = at(b.x, FLOOR, b.z),
            k = (FAR - b.z) / FAR;
          if (u < 0) {
            const y = FLOOR - 33 + SPEED * u;
            if (y > -110)
              bomb(P, at(b.x, y, b.z), 0.115, {
                r: b.r,
                tint: b.near ? [1.55, 1.46, 1.42] : [1.1, 1.06, 1.08],
                to: [0, SPEED * SH * k, 0, 0],
              });
          } else if (u < 1.4)
            C.push({
              x,
              y: low(b.z) + 5,
              z: b.z,
              s: 2 * k * b.s,
              age: u,
              flip: b.flip,
              bri: 0.94 - 0.2 * sstep(t, DUD, DUD + 0.2),
            });
        }
      const lamps = BOMBS.map((b) => [at(b.x, 0, b.z), glare(t - b.t) * b.s * (0.85 + 0.3 * hash(b.x)), b.z])
        .filter((q) => q[1] > 0.02)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
      for (const [[x], k, z] of lamps)
        front.push([
          x / 2,
          (low(z) + 120) / 2 - 74,
          z / 2 + 40,
          2.1 * k * (0.85 + 0.3 * hash(Math.floor(t * 24) + z)),
          [1, 0.5, 0.17],
          210,
        ]);

      if (t >= DUD - 0.75 && t < SEEDS) {
        const d = dud(t),
          n = LIPS.findLastIndex((q) => t >= q),
          k = n < 0 ? 0 : kick(t - LIPS[n], 0.2, 0.16),
          grown = 1 + 0.035 * (n + 1) + 0.05 * k,
          S_ = 0.215,
          [x, y] = at(DX, d.y),
          glow = 0.62 + 0.1 * hash(Math.floor(t * 20)),
          put = bomb(P, [x, y, ZH], S_ * grown, { small: 0, r: d.r, tint: [1.5, 1.42, 1.38], torn: n >= 0 });

        if (n >= 0) {
          const [mx, my] = put(4, 134),
            q = S_ * grown * [0.4, 0.56, 0.68][n] * (1 + 0.14 * k),
            w = q * 0.8 * (1 - 0.03 * k);
          P.push(
            {
              n: 'gob',
              f: n,
              x: mx,
              y: my,
              z: ZH / 2 + 3.4,
              s: w,
              r: d.r - 0.05 + 0.03 * k,
              own: 2 + glow,
              tint: [1, 0.9, 0.84],
            },
            { n: 'tear', x: mx, y: my, z: ZH / 2 + 4.4, s: q, r: d.r - 0.05, tint: [1.5, 1.42, 1.38] },
          );
        }
      }

      if (t >= SEEDS) {
        const u = t - SEEDS,
          d = dud(t),
          S_ = 0.215 * 1.11,
          [x, y] = at(DX, d.y);
        if (u < 1.1)
          for (const h of [-1, 1]) {
            const [v, g, w] = h < 0 ? [1560, 1330, -6.4] : [420, 760, 5.2];
            P.push({
              n: 'bomb',
              f: h < 0 ? 2 : 3,
              x: (x + h * (30 + 470 * u)) / 2,
              y: (y + 120 - v * u + g * u * u) / 2,
              z: (ZH + 260 * u) / 2,
              s: S_,
              r: d.r + w * u,
              tint: [1.5, 1.42, 1.38],
              to: [h * 235 * SH, ((2 * g * u - v) * SH) / 2, 130 * SH, w * SH],
            });
          }
        if (u < 0.5)
          P.push({
            n: 'tear',
            x: (747 + 520 * u) / 2,
            y: (524 + 120 + 40 * u + 500 * u * u) / 2,
            z: (ZH + 1500 * u) / 2,
            s: S_ * 0.72,
            r: d.r + 5 * u,
            ry: 2.4 * u,
            tint: [1.5, 1.42, 1.38],
            to: [260 * SH, (20 + 500 * u) * SH, 750 * SH, 5 * SH],
          });
        D.push({ x: 742, y: low(ZH) + 6, z: ZH + 6, age: u, hard: 560, wide: 420, size: 11, seed: 5 });
        BORN.slice(1).forEach((b, i) =>
          D.push({
            x: [611, 702][i],
            y: low(ZH) + 6,
            z: ZH + 4,
            age: t - b + 0.02,
            hard: 640,
            wide: 300,
            size: 14,
            seed: 11 + i,
          }),
        );
        if (t < SHUT)
          SNAKES.forEach((q, k) => {
            const v = t - q.born,
              spot = [
                [747, 500, 1096],
                [611, 566, 1092],
                [702, 566, 1094],
              ][k];
            if (k && v > -0.34 && v < 0.24) {
              const w = v < 0 ? 0.16 + 0.34 * norm(v, -0.34, 0) : 1;
              G.push({
                x: spot[0],
                y: spot[1],
                z: spot[2] - 8,
                r: 66 * w * (v < 0 ? 1 : E.out(norm(v, 0, 0.06)) * 0.3 + 0.7),
                disc: v < 0 ? 0.7 : 1 - norm(v, 0.05, 0.22),
              });
              front.unshift([
                spot[0] / 2,
                (spot[1] + 90) / 2,
                spot[2] / 2 + 60,
                2.6 * w * (1 - norm(v, 0.02, 0.26)),
                [0.95, 0.97, 1],
                170,
              ]);
            }
            if (v < -0.05) return;
            const m = gape(k, t);
            snake(P, G, t, {
              ...q,
              mouth: m,
              open: k === 1 && t >= CLOSING[0] && t < LEAP ? maw(t) : m === 3 ? 1.14 : 1,
              light: 0.8 + 0.1 * hash(Math.floor(t * 18) + k),
              tint: [1.22, 1.12, 0.74],
            });
            if (!k && v < 0.24) {
              G.push({
                x: spot[0],
                y: spot[1],
                z: spot[2] - 8,
                r: 92 * E.out(norm(v, -0.05, 0.08)),
                disc: 1 - norm(v, 0.05, 0.22),
              });
              front.unshift([
                spot[0] / 2,
                (spot[1] + 120) / 2,
                spot[2] / 2 + 60,
                2.6 * (1 - norm(v, 0.02, 0.26)),
                [0.95, 0.97, 1],
                170,
              ]);
            }
          });

        for (const g of STRINGS) {
          if (t < g.a) continue;
          const b = ball(t, SNAKES[g.k], g.j),
            tight = tension(t),
            wide = t >= CLOSING[0] && t < LEAP ? maw(t) : 0;
          if (t < g.b && b) {
            const v = [b.p[0] - me[0], b.p[1] - me[1]],
              l = Math.hypot(...v) || 1,
              e0 = [v[0] - 50 * clamp(1 - l / 60), v[1]],
              l0 = Math.hypot(...e0) || 1,
              e = e0.map((x) => x / l0),
              c = Math.cos(g.da),
              n = Math.sin(g.da),
              f = [e[0] * c - e[1] * n, e[0] * n + e[1] * c],
              R = (g.k === 1 && !g.j ? Math.max(270, 182 * wide) : 270) * b.k,
              z = [b.p[0] - f[0] * R, b.p[1] - f[1] * R, wide ? Math.max(b.p[2] + 6, ZH + 2) : b.p[2] + 6],
              long = Math.hypot(z[0] - me[0], z[1] - me[1]),
              d = [(z[0] - me[0]) / (long || 1), (z[1] - me[1]) / (long || 1)],
              w =
                Math.min(1.25, Math.sqrt(90 / Math.max(20, long))) *
                lerp(1.5, 1, norm(t, g.a, g.a + 0.12)) *
                lerp(1, 0.62, tight);
            tied.push({
              a: [me[0] + 6.5 * d[0], me[1] + 6 * d[1], me[2] + 3],
              b: z,
              w: 5.4 * w,
              v: 7.5 * w,
              sag:
                lerp(7 / w, 0, Math.min(1, tight * 2)) +
                (tight > 0
                  ? (Math.floor(t * 60) % 2 ? 1 : -1) *
                    (1.2 + 3.2 * tight) *
                    (0.5 + 0.5 * hash(g.i + Math.floor(t * 30)))
                  : 0),
              white: tight * (0.75 + 0.25 * hash(g.i * 3 + Math.floor(t * 30))),
              n: g.i,
            });
          } else if (t < g.b + 0.5) {
            const h = hash(g.i + 5),
              o = at(...heartAt(g.b)),
              u = t - g.b,
              q = [
                o[0] + (h - 0.5) * 24 - (120 + 420 * h) * u,
                o[1] + 10 + (160 * hash(g.i + 9) - 110) * u + 620 * u * u,
              ],
              l = 46 * (1 - 0.6 * norm(u, 0, 0.12)),
              r = 1.2 * (h - 0.5) + 3 * (h - 0.4) * u;
            tied.push({
              a: [q[0], q[1], ZH + 3],
              b: [q[0] + l * Math.sin(r), q[1] + l * Math.cos(r), ZH + 3],
              w: 3.6,
              v: 2,
              sag: 2,
              there: 1 - norm(u, 0.22, 0.5),
              white: 1 - norm(u, 0, 0.2),
              n: g.i,
            });
          }
          if (g.i % 5 === 0 && t < SHUT) {
            const q = 0.5 + g.i * 1.3;
            G.push({ x: me[0] + 8.5 * Math.cos(q), y: me[1] + 7.5 * Math.sin(q), z: me[2] + 5, r: 2.5 });
          }
        }
      }

      if (t >= SHUT && t < CRUSH[3] + 0.1) {
        const u = E.out(norm(t, SHUT, SHUT + 0.1)),
          flat = Math.min(1, laid.open / 0.25),
          tick = Math.floor(t * 24);
        CRAMMED.forEach((l, k) => {
          for (let j = 8; j >= 0; j--) {
            const b = ball(Math.min(t, SHUT), SNAKES[k], j);
            if (!b) continue;
            const c = l[j],
              push = j
                ? 0
                : BULGE.reduce((a, [q, x, d]) => a + (Math.abs(x - c[0]) < 0.2 ? 1.4 * d * nudge(t - q, 0.07) : 0), 0) *
                  clamp(laid.open / 0.06),
              w = 0.022 * (1 - norm(t, CRUSH[3], CRUSH[3] + 0.1)),
              p = mix(
                b.p,
                inTrap(laid, [
                  c[0] + w * (hash(tick + k * 9 + j) - 0.5),
                  c[1] * flat + w * (hash(tick + k * 9 + j + 50) - 0.5),
                  c[2] + push * lerp(0.4, 1, flat) + (j ? 0 : 0.1 * (1 - flat)),
                ]),
                u,
              );
            one(
              P,
              G,
              {
                p,
                flat: j ? 1 : lerp(1, lerp(0.42, 1, flat), u),
                k: b.k * lerp(1, j ? 0.8 * lerp(0.62, 1, flat) : 1.12, u),
                r: b.r + 0.4 * Math.sin(t * 13 + k * 3 + j),
                j,
                sway: t * 9 + k,
              },
              {
                mouth: hash(Math.floor(t * 9) + k * 5) < 0.72 ? 3 : 2,
                open: 1.22,
                light: 1.0,
                tint: [1.22, 1.12, 0.74],
                beads: j < 3,
              },
            );
          }
        });
      }
      if (t >= SHUT && t < GAPE + 0.6)
        for (const [i, q] of [SHUT + 0.03, B(46, 13), ...CRUSH, GAPE].entries()) {
          const u = t - q;
          if (u < 0 || u > 0.75) continue;
          const f = held(q),
            n = [10, 12, 34, 26, 30, 22, 16][i];
          for (let j = 0; j < n; j++) {
            const h = (m) => hash(i * 71 + j * 3.7 + m),
              o = inTrap(f, [1.5 * (h(1) - 0.5), 0.05 * (h(2) - 0.5), 0.98]),
              v = [340 * (h(3) - 0.5), -120 - 330 * h(4), 160 + 420 * h(5)];
            G.push({
              x: o[0] + v[0] * u,
              y: o[1] + v[1] * u + 760 * u * u,
              z: o[2] + v[2] * u,
              r: (2.6 + 5 * h(6) ** 2) * (1 - norm(u, 0.55, 0.75)),
              green: h(7) < 0.55,
              to: [v[0] * SH, (v[1] + 1520 * u) * SH, v[2] * SH],
            });
          }
        }
      if (t >= SPIT[0] && t < GAPE + 0.6)
        for (const b of TEETH) {
          const u = t - b.t;
          if (u < 0 || u > b.T + b.stay) continue;
          const w = Math.min(u, b.T),
            on = u < b.T;
          P.push({
            n: 'loose',
            f: b.f,
            x: (b.p[0] + b.v[0] * w) / 2,
            y: (b.p[1] + b.v[1] * w + 120) / 2,
            z: (b.p[2] + b.z * E.out(norm(w, 0, 0.12))) / 2,
            s: 0.27 * (1 - norm(u, b.T + b.stay - Math.min(0.1, b.stay), b.T + b.stay)),
            r: b.r + b.w * w,
            own: 0.6,
            tint: [1.2, 1.12, 1.02],
            to: on ? [(b.v[0] * SH) / 2, (b.v[1] * SH) / 2, 0, b.w * SH] : undefined,
          });
        }

      if (t >= GAPE && t < DROP) {
        const f = flow(t),
          hole = THROAT(t),
          q = laid;
        for (let i = 0; i < 7; i++) {
          const go = B(48, 3 + 2.6 * i),
            [u0, v0] = [
              [-0.52, 0.42],
              [0.2, 0.62],
              [0.55, 0.38],
              [-0.14, 0.72],
              [0.4, 0.8],
              [-0.7, 0.55],
              [-0.36, 0.78],
            ][i],
            k = norm(f, go, go + 0.16) ** 2,
            a = onLeaf(q, 1, u0, v0),
            p = mix(a, hole, k);
          if (k < 1)
            P.push({
              n: 'loose',
              f: i % 4,
              x: p[0] / 2,
              y: (p[1] + 120) / 2 - 3,
              z: p[2] / 2 + 4,
              s: 0.19 * (1 - 0.6 * k),
              r: i * 1.9 + 6 * k,
              own: 0.5,
            });
        }
        for (const [b, i] of swarm_) {
          const u = (f - b.t) / b.T;
          if (u < 0 || u > 1.25) continue;
          const way = (x) => flyAt(b, i, x, hole);
          if (u < 1) {
            const p = way(u),
              e = way(u + 0.01),
              hv = [e[0] - p[0], e[1] - p[1]],
              a = Math.atan2(hv[1], hv[0]),
              v = hush ? 0 : SH / b.T / 0.01;
            P.push({
              n: 'fly',
              f: Math.floor(t * 30 + i) % 2,
              x: p[0] / 2,
              y: (p[1] + 120) / 2,
              z: p[2] / 2,
              s: b.s * lerp(1.15, 0.55, u ** 3),
              r: (hv[0] > 0 ? a : a - Math.PI) + 0.25 * Math.sin(t * 30 + i),
              flip: hv[0] > 0 ? -1 : 1,
              own: 0.34,
              tint: [0.86, 0.86, 0.86],
              to: [(hv[0] * v) / 2, (hv[1] * v) / 2, ((e[2] - p[2]) * v) / 2, 0],
            });
          } else
            for (let j = 0; j < 7; j++) {
              const c = j * 0.9 + i,
                d = (u - 1) * b.T;
              G.push({
                x: hole[0] + Math.cos(c) * 260 * d,
                y: hole[1] + Math.sin(c) * 230 * d + 500 * d * d,
                z: hole[2] + 20 + 200 * d,
                r: 4.4 * (1 - norm(u, 1.05, 1.25)),
                green: true,
              });
            }
        }
        for (let i = 0; i < 16; i++) {
          const x = (f * 1.5 + hash(i)) % 1,
            a = i * 2.4,
            R = 900 * (1 - x) ** 1.6,
            l = R * 0.16,
            c = [Math.cos(a) - 0.7, Math.sin(a) * 0.7, 0.9],
            n = Math.hypot(...c),
            p = (r) => c.map((z, m) => hole[m] + (z / n) * r);
          if (R > 40)
            thinned.push({
              a: p(R + l),
              b: p(R),
              w: 1.5,
              c: [0.55, 0.6, 0.62],
              g: 0.55 * sstep(R, 40, 200) * sstep(1 - x, 0, 0.25),
            });
        }

        if (t >= OFFER && t < TOUCH + 0.1) {
          const b = buttonAt(t),
            e = buttonAt(t + SH),
            on = t >= TOUCH,
            u = t - OFFER,
            k = 1 + 0.5 * Math.exp(-u / 0.07) * Math.cos(u * 40),
            a = norm(f, B(48, 14), B(49, 3));
          L.push({
            k: 'fight',
            x: b[0],
            y: b[1] + (on ? 6 : 0),
            z: b[2],
            s: 1.05 * lerp(1, 0.92, a),
            sx: on ? 1.16 : 1 / k ** 0.4,
            sy: on ? 0.66 : k,
            r: a * (-0.16 + 0.07 * Math.sin(5 * f * 0.8)),
            c: [1, 1, 0.1],
            lay: 0,
            bri: on ? 1.35 : 1,
            to: on ? undefined : [e[0] - b[0], e[1] - b[1], e[2] - b[2], 0],
          });
        }
      }

      if (t >= TOUCH && t < SLASH + 0.02) {
        const a = buttonAt(TOUCH),
          u = norm(t, TOUCH, SLASH - 0.03);
        thinned.push({ a, b: at0(318, 20, 60), w: 5, c: PINK, from: E.in(u), to: Math.min(1, E.out(u) + 0.02) });
      }
      if (t >= SLASH && t < SLASH + 0.26) {
        const f = Math.floor((t - SLASH) * 30);
        [
          [-6, 0, 24],
          [-1, 20, 52],
          [-7, 44, 84],
          [-2, 74, 118],
          [2, 104, 150],
        ].forEach(([x, a, b]) => {
          const y0 = Math.max(a, (f - 3) * 34 - 4),
            y1 = Math.min(b, 26 + f * 34);
          if (y1 > y0)
            for (const [w, c, z] of [
              [15, [0, 0, 0], 70],
              [8.5, PINK, 72],
            ])
              thinned.push({
                a: at0(322 + x, y0 - 8 - (w > 10 ? 2 : 0), z),
                b: at0(322 + x, y1 - 8 + (w > 10 ? 2 : 0), z),
                w,
                c,
              });
        });
      }
      if (t >= FOUR && t < DROP + 0.34) {
        const w = 1500 * E.out(norm(t, FOUR - 0.016, FOUR + 0.16)),
          y = 160 + 5 * kick(t - FOUR, 0.16, 0.2),
          l = 1 - Math.floor(norm(t, DROP + 0.12, DROP + 0.34) * 6) / 6;
        for (const [h, c, z] of [
          [46 * l, [0, 0, 0], 66],
          [38 * l, [0.02, 1, 0.13], 68],
        ])
          thinned.push({ a: at0(320 - w, y, z), b: at0(320 + w, y, z), w: h, c });
      }
      if (t >= FOUR && t < DROP) {
        const u = t - FOUR,
          hop = 16 * Math.abs(Math.sin(Math.min(1, u / 0.26) * Math.PI)),
          a = at0(322, 112 - hop, 74);
        L.push({ k: 'n4', x: a[0], y: a[1], z: a[2], s: 3.4, sy: 1 + 0.4 * Math.exp(-u / 0.06) * Math.cos(u * 34) });
      }

      if (dark) {
        const press = LAY.reduce((a, q) => a + 0.5 * nudge(t - q - 0.02, 0.09), 0),
          beat = VOLLEY.findLast((q) => t >= q);
        vault.lamps(windows(t));
        V.push({
          ...VAULT,
          hands: laidOn(t),
          through: -1,
          tint: tight_ ? [1, 1, 1] : [0.42, 0.42, 0.42],
          bulge: tight_
            ? t < LAY[0] - 0.1
              ? t < THUD[1] - 0.05
                ? [FALSE[0].u, 0.07 * nudge(t - THUD[0], 0.06)]
                : [FALSE[1].u, -0.1 * nudge(t - THUD[1], 0.07)]
              : [-0.12, -0.055 * press - 0.05 * sstep(t, LAY[0], LAY[2] + 0.2)]
            : [0, 0.03 * Math.exp(-(t - beat) / 0.05)],
        });
        front.push([me[0] / 2, (me[1] + 120) / 2, me[2] / 2 + 8, tight_ ? 0.5 : 1.0, [1, 0.1, 0.06], 62]);
        const lit = WINDOW.findLastIndex((q) => t >= q);
        if (lit >= 0 && tight_) {
          const w = wall(FALSE[Math.min(lit, FALSE.length - 1)]);
          front.push([
            w[0] / 2,
            (w[1] + 120) / 2,
            w[2] / 2,
            0.8 * (1 - 0.8 * sstep(t, LAY[0], LAY[2])),
            [1, 0.98, 0.8],
            90,
          ]);
        }
        for (const [i, q] of SHOTS_IN.entries()) {
          const a = q.a,
            b = q.b(t),
            u = t - q.t + q.early;
          if (u > -0.34 && u < 0 && !(u > -0.07 && Math.floor(-u * 30 + 1e-6) % 2))
            thinned.push({
              a: mix(a, b, -0.3),
              b: mix(a, b, 1.3),
              w: 2.5 * (1 + 1.4 * Math.exp(-(u + 0.34) / 0.03)),
              c: [1, 0.06, 0.05],
              g: 1,
              to: norm(u, -0.35, -0.29),
            });
          if (u >= 0 && u < 0.17) {
            const x = norm(u, 0, 0.17),
              p = mix(a, b, lerp(-0.1, 1.25, x)),
              d = [(b[0] - a[0]) / 0.126, (b[1] - a[1]) / 0.126, (b[2] - a[2]) / 0.126];
            P.push({
              n: 'shot',
              x: p[0] / 2,
              y: (p[1] + 120) / 2,
              z: p[2] / 2,
              s: 0.135,
              r: Math.atan2(d[1], d[0]) + Math.PI,
              own: 2.95,
              to: [(d[0] * SH) / 2, (d[1] * SH) / 2, (d[2] * SH) / 2, 0],
            });
          }
          if (u >= 0) {
            const e = mix(a, b, 1.15);
            R.push({
              a: mix(a, b, -0.1),
              b: e,
              r: [34, 92],
              k: (0.22 + 0.45 * Math.exp(-u / 0.06)) * (0.92 + 0.16 * hash(Math.floor(t * 20) + i)),
            });
          }
          if (u >= 0 && u < 0.22)
            front.unshift([a[0] / 2, (a[1] + 120) / 2, a[2] / 2, 2.0 * Math.exp(-u / 0.05), [1, 0.8, 0.42], 80]);
          if (u >= 0 && u < 0.6)
            for (const [m, o] of [a, b].entries())
              for (let j = 0; j < 9; j++) {
                const h = (n) => hash(i * 37 + m * 11 + j * 3.1 + n),
                  w = [
                    (HOME[0] - o[0]) * (0.4 + h(1)) * 2.4 + 200 * (h(2) - 0.5),
                    (HOME[1] - o[1]) * (0.3 + h(3)) * 2.4,
                    420 * (h(4) - 0.5),
                  ];
                G.push({
                  x: o[0] + w[0] * u,
                  y: o[1] + w[1] * u + 700 * u * u,
                  z: o[2] + w[2] * u,
                  r: 2 + 3.4 * h(5),
                  green: h(6) < 0.5,
                  to: [w[0] * SH, (w[1] + 1400 * u) * SH, w[2] * SH],
                });
              }
        }
      }

      if (yard) {
        const q = jail(t);
        cell.lamps(windows(t));
        Y.push(q);
        H.push(stalk(q, [1010, -90, -30], { r: [52, 26], end: 1, bow: [10, 40, 60], seed: 3 }));
        front.push([me[0] / 2, (me[1] + 120) / 2, me[2] / 2 + 6, 1.0, [1, 0.12, 0.07], 54]);
        const live = [];
        P.push(...daisies(t, q));
        for (const [n, g] of SALVO.entries()) {
          TORN[n].forEach((c, m) => {
            const v = t - c.t;
            if (v < 0 || v > 0.62) return;
            for (let j = 0; j < 4; j++) {
              const h = (x) => hash(n * 53 + m * 7.1 + j * 3.3 + x),
                w = [-g.side * (160 + 560 * h(1)), -300 * h(2) + 170 * h(3), 240 * (h(4) - 0.2)];
              G.push({
                x: c.q[0] + w[0] * v,
                y: c.q[1] + w[1] * v + 760 * v * v,
                z: PLANE - 30 + w[2] * v,
                r: (2.2 + 5 * h(5) ** 2) * (1 - norm(v, 0.42, 0.62)),
                green: h(6) < 0.6,
                to: [w[0] * SH, (w[1] + 1520 * v) * SH, w[2] * SH],
              });
            }
          });
        }
        for (const g of [...SALVO, ...RING]) gun(g, t, { P, H, lines: thinned, front: live }, SH);
        front.unshift(...live);
      }
      if (t >= DROP && t < DARK) {
        const f = (q) => {
            const u = (q - DROP) / (SECOND - DROP),
              a = at0(322, 112, 74),
              b = hairTip({ ...held(SECOND - 0.05) }, 1, -0.3, 0.5, 0.98);
            if (u <= 1) {
              const g = u * u * 0.9 + 0.1 * u;
              return [lerp(a[0], b[0], g), lerp(a[1], b[1], g) - 60 * Math.sin(Math.PI * u), lerp(a[2], b[2], g)];
            }
            const d = q - SECOND;
            return [b[0] + 60 * d, b[1] + 40 * d + 500 * d * d, b[2] - 40 * d];
          },
          p = f(t),
          e = f(t + SH),
          d = t - DROP;
        if (t < SECOND + 0.18)
          L.push({
            k: 'n4',
            x: p[0],
            y: p[1],
            z: p[2],
            s: lerp(3.4, 2.3, dived(t)),
            r: -0.1 * sstep(d, 0, 0.16) - 1.9 * Math.min(d, 0.632) ** 2 - 2.4 * Math.max(0, d - 0.632),
            to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
          });
      }
      if (t < SECOND)
        front.push([
          heart[0] - 90,
          heart[1] - 120,
          heart[2] + 210,
          0.8 + 0.7 * sstep(t, DUD, DUD + 0.3),
          [0.92, 0.95, 1],
          260,
        ]);

      const v = [heartIn(t + 0.012), heartIn(t - 0.012)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = clamp(Math.hypot(...sp) / 7),
        side = Math.abs(sp[0]) > Math.abs(sp[1]),
        p = me,
        e = heartIn(t + SH),
        thin_ = nudge(t - SLIP - 0.02, 0.1),
        seen_ = flicker(t, HURTS);
      const quiver = t > CLOSING[4] && t < LEAP ? 2.2 : 0,
        tick_ = Math.floor(t * 40);
      const ours = {
        k: 'heart',
        x: p[0] + quiver * (hash(tick_) - 0.5),
        y: p[1] + quiver * (hash(tick_ + 7) - 0.5),
        z: p[2],
        bri: seen_,
        s: sized(t),
        sx: (1 + (side ? 0.12 : -0.08) * fast) * (1 - 0.42 * thin_),
        sy: (1 + (side ? -0.08 : 0.12) * fast) * (1 + 0.24 * thin_),
        to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
      };
      L.push(...(t >= RING[0].line ? edged(ours) : []), ours);
      fly.set(L);
      thin.set(thinned);
      claws.set(T);
      vault.set(V);
      cell.set(Y);
      shine.set(R);
      fire.set(C);
      thrown.set(D);
      sticky.set(G, tied);
      const now = last(LIFE, t, 1),
        lost = LIFE.findLast(([q]) => t >= q),
        before = LIFE[Math.max(0, LIFE.indexOf(lost) - 1)][1];
      life.now = lerp(before, now, E.out(norm(t, lost[0], lost[0] + 0.12)));
      life.lost = t - lost[0];
      const g = Math.floor((t - START) * 11 + 1e-6),
        glee = (t >= CLOSING[2] && t < B(44, 15)) || (t >= SHUT + 0.2 && t < GAPE),
        pic =
          t < BUDS || glee
            ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3]
            : t >= CARD && t < CARD + 0.267
              ? PIC.card
              : PIC.old - 1 + FACES[((g % FACES.length) + FACES.length) % FACES.length],
        snow =
          t < START + 0.05
            ? 0.7
            : (t >= WALL && t < CARD) ||
                (t >= CARD + 0.267 && t < CARD + 0.33) ||
                (t >= B(38, 9) && t < B(38, 9) + 0.06)
              ? 0.9
              : t >= SLASH && t < SLASH + 0.07
                ? 1
                : 0.04;
      him.set(P, H, {
        lamp: [
          318,
          84,
          190,
          (tight_ ? 0 : t >= SECOND && t < DARK ? 1 - sstep(t, SECOND, B(51, 6)) : 1) *
            (1.5 + 0.8 * s.drum + 1.3 * s.hard) *
            (0.9 + 0.2 * hash(Math.floor(t * 22))) *
            (near ? 0.8 : 1),
        ],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, tight_ ? 0 : 0.42 + 0.5 * s.hard, 460],
        face: pic,
        late: pic,
        bright: 1.25,
        snow,
        torn: 1 + 7 * s.hard + 10 * cut,
        hold: cut > 0.4 ? 0.2 : 0,
        clock: t,
        depth: 640,
        all: tight_ ? 0.004 : 0.022,
        front: front.slice(0, 4),
      });
      Object.assign(fx, { vignette: 0.26, bloom: 0.15, exposure: 1 - 0.4 * whip(t) });
      fx.chroma += 0.007 * s.how * Math.exp(-s.ago / 0.06) + 0.004 * cut;
      if ((s.ago < 0.05 && s.how > 0.6) || (t >= DIVE[0] && t < DIVE[1])) fx.least = 16;
      else if (
        (dark && SHOTS_IN.some((q) => t >= q.t - q.early && t < q.t + 0.18)) ||
        (yard && SALVO.some((g) => t >= g.t && t < g.t + 0.46))
      )
        fx.least = 12;
    },
    pose(t, c) {
      const s = st,
        u = clamp((t - tf) / SH + 0.5),
        q = lens(t);
      Object.assign(c, { fov: 26, ...q });
      c.y += (11 * s.how * kick(s.ago, 0.14, 0.18) + 3 * kick(s.beat, 0.12, 0.3)) / q.zoom ** 0.6;
      c.roll += 0.9 * s.how * kick(s.ago, 0.17, 0.16);
      c.x += (5 * wander(t * 1.3, 3)) / q.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / q.zoom;
      c.ap = t >= DIVE[0] ? 6 * E.in(norm(t, ...DIVE)) : t >= CLOSING[2] && t < LEAP ? 3 : 0;
      him.shut(u);
      fly.shut(u);
      earth.vis = !(t >= DARK && t < OUTDOORS);
      thin.show();
      deep.set({
        red: 0.24 + 0.34 * s.hard + 0.1 * s.drum,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      was.vis = life.vis = true;
      {
        const w = W * life.now,
          j = life.lost < 0.35 && t > SEEDS ? (Math.floor(life.lost * 30) % 2 ? 3 : -3) : 0;
        life.clip = [0, 0, w, 26];
        was.x = life.x = 640 - W / 2 + j;
      }
    },
  };
}
export const M2 = [{ id: 'm2', name: '主战 2 · 会咬的园艺', t0: START, t1: OVER, build }];
