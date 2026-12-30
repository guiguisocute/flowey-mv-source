import {
  E,
  bar as B,
  clamp,
  lerp,
  norm,
  sstep,
  hash,
  last,
  kick,
  nudge,
  spring,
  springs,
  wander,
} from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { TAPE, PAUSE, LAPIS } from '../ui/light.js';
import { tug, contest, presses } from '../ui/tug.js';
import { sprite, text, typing, shown, SOUL, spread } from '../ui/pix.js';
import { SHOTS } from '../data/shots.js';
import { PIN } from '../data/pinball.js';
import { flicker } from '../ui/hurt.js';
import {
  voxels,
  thing,
  blocks,
  water,
  cube,
  turning,
  seen,
  unseen,
  facing,
  qmul,
  qx,
  qy,
  qz,
  qrot,
  TILE,
  FLAT,
  VOX,
} from '../ui/voxel.js';
import { LIFE as BEFORE } from './m3.js';

const at_ = (l) => l.map(([n, s]) => B(n, s)),
  RAD = Math.PI / 180;

export const START = B(95),
  T1 = B(96),
  PULLS = B(98, 5.5),
  TORN = B(99, 9.5),
  KICKED = B(99, 12),
  SNATCH = B(99, 15),
  TIPS = B(100, 6.6),
  TIPPED = B(101, 4),
  PUSH = B(101, 9.4),
  FREED = B(102, 13),
  LOCK = B(103);
export const STAMPS = at_([
    [95, 4],
    [95, 8],
    [95, 12],
  ]),
  RUNS = [B(96, 4.6), B(96, 13)],
  LEDGE = B(96, 9.6),
  LIT = at_([
    [96, 11],
    [96, 13],
    [96, 15],
  ]),
  DROPS = at_([
    [97, 0],
    [97, 4],
    [97, 8],
  ]),
  DANCED = at_([
    [97, 12],
    [98, 0],
  ]),
  PEEPS = B(97, 10);
export const LANDS = B(100, 4),
  SLAM = B(101, 8),
  CATCH = B(103, 4),
  BRAKE = B(103, 9),
  HELP = B(104, 4),
  HOLDS = [B(105, 2), B(105, 4)],
  OPENS = B(106, 8),
  SNOW = B(107),
  OVER = B(108);

export const GRIPS = at_([
    [98, 4],
    [99, 4],
    [100, 5],
    [100, 6],
    [101, 12],
    [101, 14],
  ]),
  SLIPS = at_([
    [102, 10],
    [102, 12],
  ]);
export const HEALS = at_([
    [104, 8],
    [104, 12],
    [104, 14],
    [105, 0],
    [105, 2],
    [105, 3],
    [105, 4],
    [105, 6],
    [105, 8],
  ]),
  FULL = HEALS[8],
  OFFS = [FULL + 0.035, FULL + 0.05];
export const SAYS = [...typing('你大声呼救', CATCH + 0.05, 0.05), BRAKE + 0.16, BRAKE + 0.36, BRAKE + 0.58],
  HELPS = 'You called for help...',
  TYPES = spread([HELPS], ['你大声呼救...'], SAYS);
export const TEARS = [
  [2, 0.05],
  [7, 0.07],
  [11, 0.08],
  [15, 1],
].map(([s, d]) => [B(106, s), Math.min(SNOW, B(106, s) + d)]);
const torn = (t) => (t >= SNOW ? 1 : TEARS.some(([a, b]) => t >= a && t < b) ? 1 : 0);
const FIRST = BEFORE.at(-1)[1],
  BLOOD = [
    [START, FIRST],
    [KICKED, FIRST * 0.5],
    [SLAM, FIRST * 0.22],
  ];
export const HURTS = [KICKED, SLAM];

const FIGHTS = [
    contest({
      from: B(98, 8.5),
      until: TORN,
      presses: presses(B, 98, 9, 17),
      jerk: 0.115,
      pull: [
        [B(98, 8.5), 1.0],
        [B(98, 15), 0.86],
        [B(99, 3.9), 0.86],
        [B(99, 4), 1.85],
        [B(99, 8), 2.3],
      ],
      heaves: [
        [B(98, 14), 0.16],
        [GRIPS[1], 0.2],
        [B(99, 8), 0.16],
      ],
      end: 0,
      stands: [
        [0, 64],
        [0.5, 42],
        [0.8, 18],
        [1, 6],
      ],
    }),
    contest({
      from: B(100, 8),
      until: TIPPED,
      presses: presses(B, 100, 8.6, 12),
      jerk: 0.098,
      pull: [
        [B(100, 8), 0.75],
        [B(100, 15), 0.9],
        [B(101, 0), 1.5],
      ],
      heaves: [
        [B(100, 12), 0.1],
        [B(101, 0), 0.22],
        [B(101, 2), 0.14],
      ],
      end: 0,
      stands: [
        [0, 36],
        [0.5, 13],
        [0.8, 3],
        [1, -4],
      ],
    }),
    contest({
      from: GRIPS[4],
      until: FREED,
      presses: [...presses(B, 101, 13, 9), ...presses(B, 102, 6, 9, 0.78)],
      jerk: 0.128,
      pull: [
        [GRIPS[4], 0.75],
        [B(102, 9.9), 0.95],
        [SLIPS[0], 0.45],
        [SLIPS[1], 0],
      ],
      heaves: [
        [GRIPS[4], 0.17],
        [GRIPS[5], 0.13],
        [B(102, 0), 0.08],
        [B(102, 4), 0.12],
        [B(102, 8), 0.1],
      ],
      end: 1,
      stands: [
        [0, 34],
        [0.5, 57],
        [0.8, 72],
        [1, 81],
      ],
    }),
  ],
  [ONE, TWO, THREE] = FIGHTS;

const RUN = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.035 - BRAKE,
  speed = (t) => {
    if (t < BRAKE || t >= HELP) return 1;
    const u = clamp((t - BRAKE) / HELD),
      i = Math.max(
        1,
        RUN.findIndex((q) => q[0] >= u),
      );
    return lerp(RUN[i - 1][1], RUN[i][1], (u - RUN[i - 1][0]) / (RUN[i][0] - RUN[i - 1][0]));
  };
const RAN = (() => {
  const a = [0];
  for (let i = 1; i <= 240; i++)
    a.push(a[i - 1] + (speed(BRAKE + ((i - 0.5) / 240) * (HELP - BRAKE)) * (HELP - BRAKE)) / 240);
  return a;
})();
export const world = (t) => {
  if (t < BRAKE) return t;
  const u = norm(t, BRAKE, HELP) * 240,
    i = Math.min(239, Math.floor(u));
  return BRAKE + lerp(RAN[i], RAN[i + 1], u - i) + Math.max(0, t - HELP);
};

export const TURNS = [
  [T1, 0.36, 90, 0],
  [SNATCH, B(100, 2) - SNATCH, 90, 1],
];

const ours = (k) => k * k * (3 - 2 * k),
  his = (k) => 0.07 * E.out(norm(k, 0, 0.2)) + 0.93 * norm(k, 0.3, 1) ** 1.9;
const turn = (u, d, who) =>
  u <= 0 ? 0 : u >= d ? 1 + (who ? 0.03 : 0.016) * kick(u - d, 0.15, 0.3) : (who ? his : ours)(u / d);

const spun = (t) =>
  t < ONE.from
    ? 42 * his(norm(t, PULLS, ONE.from))
    : t < TORN
      ? ONE.angle(t)
      : t < KICKED
        ? lerp(ONE.angle(TORN), 90, norm(t, TORN, KICKED) ** 1.6)
        : 90 + 2.7 * kick(t - KICKED, 0.15, 0.3);
const tips = (t) =>
  t < TWO.from
    ? 13 * E.out(norm(t, TIPS, TWO.from))
    : t < TIPPED
      ? TWO.angle(t)
      : t < SLAM
        ? lerp(TWO.angle(TIPPED), 90, norm(t, TIPPED, SLAM) ** 2)
        : 90 + 2.4 * kick(t - SLAM, 0.17, 0.26);
const swings = (t) =>
  t < THREE.from
    ? 57 * ours(norm(t, PUSH, THREE.from))
    : t < FREED
      ? THREE.angle(t)
      : t < LOCK
        ? lerp(THREE.angle(FREED), 90, 1 - (1 - norm(t, FREED, LOCK)) ** 1.35)
        : 90 + 1.6 * kick(t - LOCK, 0.15, 0.3);

const bulge = (u, d, a = 0.24) =>
    u <= 0 || u > d + 0.05 ? 0 : E.out(norm(u, 0, a * d)) * (1 - E.in(norm(u, 0.62 * d, d + 0.05))),
  fought = (t, a, b, most) =>
    t <= a || t >= b + 0.05 ? 0 : most * E.out(norm(t, a, a + 0.2)) * (1 - E.in(norm(t, b - 0.12, b + 0.05)));
const swell = (t) =>
  Math.max(
    ...TURNS.map(([z, d]) => bulge(t - z, d)),
    fought(t, PULLS, KICKED, 0.62),
    fought(t, TIPS, SLAM - 0.05, 0.3),
    fought(t, PUSH, LOCK, 0.42),
  );

const open = (t) => E.io(norm(t, BRAKE + 0.1, HELP - 0.12));
const line = (L) => (t) => {
  if (t <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++) if (t < L[i][0]) return lerp(L[i - 1][1], L[i][1], norm(t, L[i - 1][0], L[i][0]));
  return L.at(-1)[1];
};

const Y0 = -38,
  SPIN = line([
    [HELP, 0],
    [HELP + 0.5, 122],
    [HOLDS[0], 122],
    [HOLDS[1] + 0.06, 26],
    [FULL, 16],
    [FULL + 0.1, 210],
    [OPENS, 268],
    [SNOW, 300],
  ]),
  SPUN = (() => {
    const a = [0];
    for (let i = 1; i <= 900; i++) a.push(a[i - 1] + SPIN(HELP + (i - 0.5) / 240) / 240);
    return a;
  })();
const going = (t) => {
  const u = clamp((t - HELP) * 240, 0, 899),
    i = Math.floor(u);
  return Y0 + lerp(SPUN[i], SPUN[i + 1], u - i);
};
const yaw = (t) => TURNS.reduce((a, [z, d, by, who]) => a + by * turn(t - z, d, who), spun(t)),
  roll = tips;
const peek = (t) => swings(t) + 42 * open(t),
  pitch = springs([
    [0, 0],
    [BRAKE + 0.1, -14, 0.85, 1],
    [HELP + 0.05, 19, 0.7, 1],
    [OPENS - 0.3, 57, 0.75, 1],
  ]);

export const matrix = (t) =>
  t < HELP ? turning(yaw(t), roll(t), peek(t), pitch(t)) : turning(going(t), 0, 0, pitch(t));

const VIEW = {
  first: turning(0),
  ledge: turning(90),
  taken: turning(180),
  snatched: turning(270),
  tipped: turning(270, 90),
  last: turning(270, 90, 90),
};

const FLOOR = 128,
  SILL = -20,
  H8 = 8,
  EDGE = -180,
  STARS = [154, 132, 110],
  BEAM = 44,
  REST = { x: 90, z: 84 },
  FALL = -146,
  ICON = 38;

const ACT = [150, -248, -32],
  SOLE = 34;

const LIFTS = 0.29,
  SEES = 0.15,
  fleeing = line(
    STAMPS.flatMap((s, n) => [
      [s - LIFTS + SEES, EDGE - 84 + 28 * n],
      [s - 0.01, EDGE - 56 + 28 * n],
    ]),
  );

const across = line([
  [RUNS[0], EDGE],
  [RUNS[1], -40],
  [B(97, 5), -40],
  [B(97, 8), -REST.z],
]);

const over = (v) => lerp(RUNS[0], RUNS[1], (v - EDGE) / (-40 - EDGE));

const APEX = KICKED + 0.14,
  sinks = (t) =>
    t < APEX
      ? lerp(SILL - H8, SILL - H8 - 16, E.out(norm(t, KICKED, APEX)))
      : lerp(SILL - H8 - 16, FLOOR - H8, norm(t, APEX, LANDS) ** 2);

const slides = line([
  [TIPS, FALL],
  [B(100, 8), FALL + 6],
  [B(100, 14), FALL + 3],
  [B(101, 0), FALL + 8],
  [B(101, 2), FALL + 24],
  [TIPPED, FALL + 36],
]);

const FLANK = -80,
  SPOT = [60, 116, FLANK],
  stands = (t) => FLANK - H8 * sstep(swings(t), 52, 78);

const LAND = [ACT[0], ACT[1] - 170, ACT[2] - ICON],
  LEAP = (() => {
    const T = CATCH - LOCK,
      a = FLANK - H8,
      h = 40,
      g = (Math.sqrt(2 * h) + Math.sqrt(2 * (h + LAND[2] - a))) ** 2 / T ** 2;
    return { a, g, v: Math.sqrt(2 * g * h) };
  })();
const leaps = (t) => {
  const u = clamp(t - LOCK, 0, CATCH - LOCK);
  return LEAP.a - LEAP.v * u + (LEAP.g / 2) * u * u;
};

export const ROOF = [0, -144 - H8, 0];

export const heart = (t) => {
  if (t < T1) return [fleeing(t), SILL - H8, -EDGE];
  if (t < KICKED) {
    const v = across(t);
    return [lerp(EDGE, REST.x, norm(t, RUNS[0], over(-96))), SILL - H8, -v];
  }
  if (t < LANDS) return unseen(matrix(t), [lerp(-REST.x, FALL, E.out(norm(t, KICKED, KICKED + 0.2))), sinks(t), 0]);
  if (t < TIPPED) return [0, FLOOR - H8, slides(t)];
  if (t < SLAM) {
    const k = norm(t, TIPPED, SLAM);
    return [lerp(0, SPOT[0], k), lerp(FLOOR - H8, SPOT[1], k), lerp(slides(TIPPED), FLANK, k * k)];
  }
  if (t < LOCK) return [SPOT[0], SPOT[1], stands(t)];
  if (t < HELP) {
    const k = norm(t, LOCK, CATCH);
    return [lerp(SPOT[0], LAND[0], k), lerp(SPOT[1], LAND[1], k), leaps(t)];
  }
  const k = E.in(norm(t, B(106, 9), SNOW));
  return [ROOF[0], ROOF[1] + 236 * k, ROOF[2]];
};

const S1 = 1.95,
  SIZE = springs([
    [0, Math.log(10.5)],
    [START + 0.03, Math.log(S1), 0.5, 1],
    [PEEPS, Math.log(2.06), 1.3, 1],
    [KICKED, Math.log(1.95), 0.5, 1],
    [SLIPS[0] - 0.1, Math.log(2.2), 0.55, 1],
    [HELP + 0.1, Math.log(2.5), 0.8, 1],
    [FULL, Math.log(2.15), 0.5, 1],
    [OPENS - 0.25, Math.log(1.75), 0.7, 1],
  ]);
const HIGH = springs([
    [0, -36],
    [SNATCH - 0.1, 10, 0.7, 1],
  ]),
  LIES = springs([
    [0, [0, 0]],
    [TIPPED - 0.12, [-62, 30], 0.42, 1],
  ]);

const STAYS = springs([
  [0, [HIGH(SLAM) - SPOT[1] + LIES(SLAM)[0], SPOT[2] + LIES(SLAM)[1]]],
  [PUSH, [-126, -40], 0.7, 1],
  [B(102, 3), [-46, -28], 0.95, 1],
]);
const HANGS = springs([
  [0, [STAYS(CATCH)[0] + LAND[0] - SPOT[0], STAYS(CATCH)[1] + LAND[2] - SPOT[2]]],
  [CATCH + 0.03, [8, -30], 0.45, 1],
  [BRAKE + 0.12, [-52, -30], 0.8, 1],
  [HELP + 0.05, [0, 4], 0.7, 1],
  [OPENS - 0.25, [0, -26], 0.7, 1],
]);

const PINNED = [
  [T1, T1 + 0.76, EDGE, EDGE, () => 0],
  [PULLS, KICKED + 0.05, -REST.z, -REST.x, (t) => clamp(spun(t) / 90)],
];

export const lens = (t) => {
  const b = Math.max(swell(t), open(t)),
    jolt = [T1 + 0.36, ONE.from, KICKED, B(100, 2), SLAM, THREE.from, LOCK].reduce(
      (a, z) => a + 0.028 * kick(t - z + 0.02, 0.13, 0.3),
      0,
    ),
    S = Math.exp(SIZE(t)) * (1 + jolt),
    k = lerp(FLAT, 1, b),
    fov = lerp(26, t >= BRAKE ? 32 : 36, b),
    m = matrix(t);
  const V = t >= HELP ? ROOF : t >= CATCH ? LAND : t >= SLAM ? SPOT : [0, HIGH(t), 0];
  let off = t >= CATCH ? HANGS(t) : t >= SLAM ? STAYS(t) : LIES(t);
  if (t < START + 1.2) {
    const q = (S1 * spring(t - START - 0.03, 0.5, 1)) / S - 1;
    off = [fleeing(t) * q, (SILL - H8 - V[1]) * q];
  }
  for (const [a, z, x0, x1, way] of PINNED)
    if (t > a && t < z) {
      const p = seen(
          m,
          heart(a).map((v, i) => v - V[i]),
        ),
        D = 360 / Math.tan((fov / 2) * RAD),
        f = D / (D - S * k * p[2]),
        x = lerp(x0, x1, way(t));
      off = [(x + off[0]) / f - p[0], (p[1] + off[1]) / f - p[1]];
    }
  return { m, S, k, fov, V, off };
};

export const onScreen = (t, p = heart(t), q = lens(t)) => {
  const d = seen(
      q.m,
      p.map((v, i) => v - q.V[i]),
    ),
    D = 360 / Math.tan((q.fov / 2) * RAD),
    z = D / Math.max(20, D - q.S * q.k * d[2]);
  return [640 + q.S * (d[0] + q.off[0]) * z, 360 + q.S * (d[1] + q.off[1]) * z, d[2]];
};

const RANK = [
    { dx: 0, z: 296 },
    { dx: -42, z: 214 },
    { dx: -84, z: 254 },
  ],
  step = (t, z, h, d = 0.15) => {
    const u = norm(t, z - d, z);
    return h * 4 * u * (1 - u);
  },
  lifted = (t, z) => E.out(norm(t, z - LIFTS, z - LIFTS + 0.13)) * (1 - E.in(norm(t, z - 0.1, z)));

export const wall = (t, i) => {
  const { dx, z } = RANK[i],
    front = line(
      STAMPS.flatMap((s, n) => [
        [s - LIFTS + SEES, EDGE - 84 + 28 * n - SOLE - (n ? 0 : 28)],
        [s, EDGE - 56 + 28 * n - SOLE],
      ]),
    )(t),
    hop = STAMPS.reduce((a, s) => a + lifted(t, s) * (15 + 5 * ((i * 2) % 3)), 0);
  if (t < B(96, 5)) return [front + dx, SILL - hop, z];
  if (t >= TORN + 0.06) return null;

  const [jumps, off] = [
      [
        [[96, 8], -240],
        [[96, 13], -205],
        [[97, 2], -190],
      ],
      [
        [[96, 7], -188],
        [[96, 10], -146],
      ],
      [
        [[96, 9], -214],
        [[96, 12], -186],
        [[96, 15], -140],
      ],
    ].map((l, n) => [l.map(([b, v]) => [B(...b), v]), n ? B(...l.at(-1)[0]) : 1e9])[i],
    x0 = EDGE - SOLE + dx;
  let v = -z,
    up = 0;
  jumps.forEach(([b, to], n) => {
    const from = n ? jumps[n - 1][1] : -z,
      k = norm(t, b - 0.17, b);
    if (k > 0) v = lerp(from, to, k);
    up += step(t, b, 20, 0.17);
  });
  const u = Math.max(0, t - off);
  return u > 0.8 ? null : [x0, SILL - up + 60 * u + 900 * u * u, -v - 20 * u];
};

export const star = (t, i) => {
  const on = B(95, 9),
    x = lerp(430, EDGE + 18, (t - on) / (T1 - on)),
    gone = Math.max(0, t - over(-STARS[i] + 10) - 0.03);
  return t < on || gone > 0.6
    ? null
    : [t < T1 ? x : Math.max(-400, EDGE + 18 - 120 * (t - T1)), SILL + 9 + 30 * gone + 760 * gone * gone, STARS[i]];
};

const TROUPE = [{ z: 183 }, { z: 207 }, { z: 231 }],
  BEATS_ = at_([
    [97, 10],
    [97, 12],
    [97, 14],
    [98, 0],
    [98, 4],
    [98, 8],
    [98, 10],
    [98, 12],
    [98, 14],
    [99, 0],
    [99, 2],
    [99, 4],
    [99, 6],
    [99, 8],
  ]);
const troupe = (t, i) => {
  const d = DROPS[i],
    u = d - t;
  if (u > 0.5 || t > SNATCH + 0.16) return null;
  const n = BEATS_.findLastIndex((b) => t >= b),
    a = BEATS_[n],
    b = BEATS_[n + 1] || TORN,
    k = n < 0 ? 0 : norm(t, a, b),
    h = n < 0 || t >= TORN || t < d + 0.1 || (i + n) % 3 === 2 ? 0 : 12 + 9 * ((i * 2 + n) % 3),
    leave = Math.max(0, t - KICKED - 0.16 - 0.03 * i);
  return {
    p: [
      REST.x - 14 - 6 * i,
      SILL - (u > 0 ? 1100 * u * u + 60 * u : 0) - h * 4 * k * (1 - k) + 1500 * leave * leave,
      -TROUPE[i].z,
    ],
    kicks:
      i === 0
        ? 74 * nudge(t - KICKED + 0.06, 0.09) -
          22 * sstep(t, KICKED - 0.17, KICKED - 0.07) * (1 - sstep(t, KICKED - 0.06, KICKED))
        : 0,
  };
};

const GREEN = [0.16, 1, 0.3],
  WHITE = [1, 1, 1],
  ENERGY = [0.35, 0.85, 1],
  LIFE_ = [0.55, 1, 0.62],
  STONE = [0.55, 0.64, 0.95],
  DUST = [0.3, 0.42, 0.72],
  SIDES = ['front', 'right', 'back', 'left'],
  ROCK = [1.35, 1.55, 2.2],
  PALE = [1.2, 1.25, 1.35];
export const placed = (t) => {
  const v = t > LOCK && t < HELP ? t - LOCK : 0;
  return [0, 0, 50 * v + 2700 * v * v];
};

const toLens = (t, late = 0) =>
  t >= HELP
    ? qmul(qy(going(t)), qx(pitch(t)))
    : qmul(facing(yaw(t - late), roll(t - late)), qmul(qy(peek(t - late)), qx(pitch(t))));

const eaten = (t) => (t >= HELP ? norm(t, TEARS[0][0], SNOW - 0.1) : 0),
  leaf = (t, i) =>
    t < HELP ? 0 : 92 * E.in(norm(t, OPENS - 0.1 + 0.05 * i, B(106, 13))) - 5 * kick(t - B(106, 13), 0.2, 0.3);

const born = (y, far = 0) => HELP + 0.03 + 0.0021 * (y + 144) + 0.0014 * far;

const LOOSE = Array.from({ length: 80 }, (_, i) => {
  const h = (k) => hash(i * 6.1 + k),
    a = 6.283 * h(1),
    r = 190 + 160 * h(2);
  return { c: [r * Math.cos(a), -190 + 420 * h(3), r * Math.sin(a)], s: [3, 4, 6, 9][Math.floor(4 * h(4))], v: h(5) };
})
  .filter(({ c: [x, y, z] }) => y > 30 && z > 40 && !(x > 118 && x < 174 && y < 74))
  .slice(0, 30);

function stones(t, put) {
  const helped = t >= HELP,
    w = world(t),
    hole = eaten(t),
    stand = qy(helped ? going(t) : yaw(t - 0.05)),
    roof = helped && hole ? { gone: clamp(1.1 * norm(t, TEARS[0][0], OPENS)) } : {},
    dry = !helped && t > TIPPED ? { gone: norm(t, TIPPED, TIPPED + 0.22) } : {};

  SIDES.forEach((n, i) => {
    const a = 90 * i,
      f = leaf(t, i),
      q = f ? qmul(qy(a), qx(-f)) : qy(a),
      [x, y, W, H, D] = VOX[n],
      rows = helped && t < HELP + 0.95 ? 8 : 1,
      h = H / rows;
    for (let r = 0; r < rows; r++) {
      const c = qrot(qx(-f), [0, -H + h * (r + 0.5), -5]);
      put(
        { k: 0, c: qrot(qy(a), [c[0], c[1] + FLOOR, c[2] + 72]), z: [W, h, D], s: 1, q, r: [x, y + r * h, W, h] },
        0,
        -128 + r * h,
        0,
        hole ? { gone: 0.26 * hole + 0.95 * E.in(norm(t, B(106, 12.5) + 0.03 * i, B(106, 15.5))) } : {},
      );
    }
  });

  put(blocks([-80, -144, -80], [80, -128, 80], TILE.stone, TILE.grass, { moss: 1 }), 5, -144, 0, roof);
  for (const [x, z] of [
    [-72, -72],
    [72, -72],
    [-72, 72],
    [72, 72],
  ])
    put(blocks([x - 8, -160, z - 8], [x + 8, -144, z + 8], TILE.stone, TILE.floor), 6, -144, 40, roof);
  [
    ['flower0', -44, 40],
    ['flower1', 46, -38],
    ['flower2', 40, 50],
    ['shroom0', -50, -36],
  ].forEach(([n, x, z], i) =>
    put(thing(n, [x, -144, z], { q: stand, light: helped ? 1.5 : 1 }), 20 + i, -144, 90, roof),
  );

  const ends = (at) => (hole ? { gone: 1.05 * norm(hole, 0, at) } : {});
  if (hole < 0.55) {
    put(
      blocks([-88, FLOOR, -168], [168, FLOOR + 16, 88], TILE.stone, TILE.floor, { tint: PALE }),
      7,
      FLOOR,
      0,
      ends(0.55),
    );
    put(blocks([-72, 144, -136], [136, 172, 72], TILE.rock, TILE.rock, { tint: ROCK }), 8, 144, 0, ends(0.55));
    put(blocks([-56, 172, -88], [88, 204, 56], TILE.rock, TILE.rock, { tint: ROCK }), 9, 172, 0, ends(0.55));
    put(blocks([-32, 204, -40], [40, 240, 32], TILE.rock, TILE.rock, { tint: ROCK }), 10, 204, 0, ends(0.55));
  }

  if (hole < 0.3 && (dry.gone || 0) < 1) {
    const o = hole ? ends(0.3) : dry;
    put(water([79, 0, 0], [64, 256, 4], qy(90)), 18, 0, 0, o);
    put(blocks([80, FLOOR - 1, -30], [170, FLOOR, 30], TILE.ice), 18, FLOOR, 0, o);
    put(water([170, 236, 0], [60, 216, 4], qy(90), { ends: 0.25 }), 19, 160, 0, o);
  }

  put(blocks([72, SILL, -72], [120, SILL + 16, 96], TILE.stone, TILE.grass, { moss: 1 }), 13, SILL, 60);
  for (const z of [-48, 64]) put(blocks([72, SILL + 16, z - 8], [92, SILL + 32, z + 8], TILE.wood), 14, SILL, 60);
  [
    ['flower1', 60],
    ['flower2', 12],
    ['shroom1', -36],
  ].forEach(([n, z], i) => {
    const u = t - LIT[i];
    put(
      thing(n, [80, SILL, z], {
        q: stand,
        light: helped ? 1.3 : u > 0 ? 1.25 + 1.3 * Math.exp(-u / 0.5) : 0.22,
        white: u > 0 ? 0.5 * Math.exp(-u / 0.06) : 0,
      }),
      30 + i,
      SILL,
      80,
    );
  });
  put(blocks([72, BEAM, -24], [190, BEAM + 16, 24], TILE.wood), 15, BEAM, 60);

  if (!helped) {
    put(blocks([-330, SILL, 170], [-170, SILL + 16, 330], TILE.stone, TILE.grass, { moss: 1 }), 11);
    put(blocks([-314, SILL + 16, 186], [-192, SILL + 52, 314], TILE.rock, TILE.rock, { tint: ROCK }), 12);
    put(blocks([-284, SILL + 52, 214], [-222, SILL + 92, 290], TILE.rock, TILE.rock, { tint: ROCK }), 16);
  }

  if (t < KICKED + 0.1) {
    put(blocks([72, SILL, -250], [120, SILL + 16, -164], TILE.stone, TILE.grass, { moss: 1 }), 17);
    put(blocks([80, SILL + 16, -234], [112, SILL + 40, -180], TILE.rock, TILE.rock, { tint: ROCK }), 21);
  } else if (t < KICKED + 0.85)
    for (let i = 0; i < 8; i++) {
      const h = (k) => hash(i * 5.3 + k),
        u = Math.max(0, t - KICKED - 0.1 - 0.05 * h(1)),
        x = 84 + 24 * (i % 2),
        z = -239 + 22 * (i >> 1);
      put(
        blocks([x - 11, SILL, z - 10], [x + 11, SILL + 14 + 12 * h(2), z + 10], TILE.stone, TILE.grass, {
          q: qz(130 * u * (h(3) - 0.5)),
        }),
        0,
        0,
        0,
        { up: 60 * u + 1000 * u * u },
      );
    }
  LOOSE.forEach((d, i) =>
    put(
      blocks(
        d.c.map((v) => v - d.s / 2),
        d.c.map((v) => v + d.s / 2),
        d.v < 0.2 ? TILE.crystal : TILE.rock,
      ),
      i,
      100,
      200,
      { up: Math.round(5 * Math.sin(w * 0.9 + 9 * d.v)) },
    ),
  );
}

const BOX = [0, 90, 180, 270].map((a) => {
  const q = qmul(facing(270, 90), qy(a));
  return { q: qmul(q, qz(90)), d: qrot(q, [0, 0, 17]) };
});
const ROW = [-4, -3, -2, -1, 1, 2, 3, 4].map((i) => ({ i, dx: 51 * i + (i > 0 ? 6 : -6) })),
  LINE = Array.from({ length: 26 }, (_, i) => -300 + 23 * i).filter((x) => Math.abs(x) > 26);
const bounce = (w, i) => {
  const p = 0.62,
    x = w / p + hash(i * 3.7),
    k = x - Math.floor(x);
  return (22 + 34 * hash(Math.floor(x) * 1.7 + i * 5.3)) * 4 * k * (1 - k);
};
const shoeAt = (w, r) => [ACT[0] + r.dx, ACT[1], ACT[2] + 14 - bounce(w, r.i)],
  starAt = (x) => [ACT[0] + x, ACT[1] + 9, ACT[2] + 46];

const comes = (t, x) => E.out(norm(t - LOCK - (x < 0 ? 0.2 : 0.12) - 0.0003 * Math.abs(x), 0, 0.12));

const carry = (() => {
  const e = HELP - 1e-4,
    a = matrix(e),
    b = matrix(HELP),
    h = heart(e);
  return (p) =>
    unseen(
      b,
      seen(
        a,
        p.map((v, i) => v - h[i]),
      ),
    ).map((v, i) => v + ROOF[i]);
})();

const NOTES = [
  ...ROW.map((r) => ({ p: carry(shoeAt(world(HELP), r)), was: 'shoe' })),
  ...LINE.filter((_, j) => j % 2 === 0).map((x) => ({ p: carry(starAt(x)), was: 'star' })),
  ...Array.from({ length: 40 }, (_, j) => {
    const a = (j / 40) * 2 * Math.PI + 0.3,
      r = 215 + 90 * hash(j * 3.1);
    return { p: [r * Math.cos(a), ROOF[1] - 60 + 150 * hash(j * 1.7), r * Math.sin(a)], was: null };
  }),
].map((n, i) => {
  const [x, y, z] = seen(turning(Y0), n.p);
  return {
    ...n,
    r: Math.hypot(x, z),
    a: Math.atan2(z, x),
    up: ROOF[1] - y,
    late: Math.hypot(...n.p.map((v, j) => v - ROOF[j])) / 2600,
    h: hash(i * 7.7),
  };
});

const GETS = (() => {
  const o = NOTES.map((n, i) => [n.r + 70 * n.h, i]).sort((a, b) => a[0] - b[0]),
    g = [],
    k = 2.7;
  o.forEach(([, i], n) => {
    g[i] = lerp(HEALS[0], FULL, Math.log(1 + (n / (o.length - 1)) * (Math.exp(k) - 1)) / k);
  });
  return g;
})();

const TALL = 116,
  around = (t, r, a, up) => unseen(turning(going(t)), [r * Math.cos(a), ROOF[1] - up, r * Math.sin(a)]),
  flies = (i, t) => {
    const n = NOTES[i],
      g = GETS[i];
    if (t >= g) return null;
    const s = norm(t, g - Math.min(0.74 + 0.24 * n.h, g - HELP - 0.1), g),
      out = 186 + 30 * n.h,
      tall = TALL + 14 * n.h,
      k = norm(s, 0.6, 1) ** 1.5,
      up = s < 0.6 ? lerp(n.up, tall, E.soft(norm(s, 0, 0.34))) : tall * (1 - k);
    const r =
      s < 0.32
        ? lerp(n.r, out, E.io(s / 0.32))
        : s < 0.6
          ? lerp(out, 0.5 * tall, E.soft(norm(s, 0.32, 0.6)))
          : 0.5 * up;
    return around(t, r, n.a + 0.3 * (t - HELP) + 1.5 * s + 1.7 * norm(s, 0.32, 0.6) ** 2 + 6.0 * k, up);
  };
const RISE = (() => {
  const all = [...GETS].sort((a, b) => a - b),
    z = BLOOD.at(-1)[1];
  return all.map((g, n) => [g, z + ((1 - z) * (n + 1)) / all.length]);
})();
const blood = (t) => (t < HELP ? last(BLOOD, t, FIRST) : last(RISE, t, BLOOD.at(-1)[1])),
  fed = (t) =>
    t < HELP
      ? 0
      : Math.min(
          1,
          GETS.reduce((k, g) => k + (t >= g && t < g + 0.6 ? 0.42 * Math.exp(-(t - g) / 0.09) : 0), 0) +
            (t >= FULL ? Math.exp(-(t - FULL) / 0.16) : 0),
        );

const BURSTS = [
  [START, [EDGE - 84, SILL, -EDGE], 18, 110, DUST, VIEW.first, 1],
  ...STAMPS.map((z, n) => [z, [EDGE - 42 + 28 * n - SOLE, SILL, 240], 12, 110, WHITE, VIEW.first, 1]),
  [LEDGE, [100, SILL, 92], 10, 80, [0.3, 1, 0.8], VIEW.ledge, 1],
  ...DROPS.map((z, i) => [z, [96, SILL, -TROUPE[i].z], 14, 120, WHITE, VIEW.ledge, 1]),
  [GRIPS[0], [74, 6, -40], 14, 120, STONE, VIEW.ledge, 1],
  [GRIPS[1], [74, -116, -46], 18, 150, STONE, VIEW.ledge, 1],
  [KICKED, heart(KICKED), 20, 210, WHITE, VIEW.taken, 1],
  [KICKED + 0.1, [96, SILL + 12, -207], 14, 90, DUST, VIEW.taken, 1.4],
  [LANDS, [0, FLOOR, FALL], 24, 170, DUST, VIEW.snatched, 1],
  [GRIPS[2], [-74, 44, 44], 12, 110, STONE, VIEW.snatched, 1],
  [GRIPS[3], [-74, -112, 50], 16, 140, STONE, VIEW.snatched, 1],
  [SLAM, [SPOT[0], SPOT[1], -72], 26, 200, ENERGY, VIEW.tipped, 1.2],
  [SLAM, [-70, -20, 78], 34, 230, DUST, VIEW.tipped, 2.2],
  [GRIPS[4], [50, -146, 34], 18, 170, STONE, turning(270, 90, 57), 1],
  [GRIPS[5], [54, -146, -50], 18, 170, STONE, turning(270, 90, 46), 1],
  [SLIPS[0], [46, -146, 30], 26, 260, STONE, turning(270, 90, 72), 1.2],
  [SLIPS[1], [52, -146, -52], 26, 260, STONE, turning(270, 90, 79), 1.2],
  [LOCK, [SPOT[0], SPOT[1], FLANK], 14, 150, DUST, VIEW.last, 1],
  [CATCH, [ACT[0], ACT[1], ACT[2] - ICON], 24, 200, [1, 0.95, 0.25], VIEW.last, 1.2],
  [HELP, carry(ACT), 24, 260, [1, 1, 0.7], matrix(HELP), 1],
];
const flying = (t, L) =>
  BURSTS.forEach(([z, p, n, f, tint, m, wide], s) => {
    const v = t - z;
    if (v < 0 || v > 0.75) return;
    for (let i = 0; i < n; i++) {
      const g = (k) => hash(s * 37.3 + i * 4.7 + k),
        a = 6.283 * g(1),
        r = f * wide * (0.35 + 0.9 * g(2)),
        d = unseen(m, [Math.cos(a) * r * v, -(f * 1.5 * g(3) + 40) * v + 560 * v * v, Math.sin(a) * r * v]);
      L.push(
        cube(
          p.map((x, j) => x + d[j]),
          2 + Math.floor(3 * g(4)),
          tint,
          { gone: norm(v, 0.5, 0.75) },
        ),
      );
    }
  });

const RINGS = [
  ...[T1, PUSH, LOCK].map((z) => [z - 0.05, 132, 0.42, 28]),
  ...FIGHTS.flatMap((f) => f.presses.map((z) => [z, 46, 0.15, 12])),
  [FULL, 460, 0.44, 120],
  [FULL + 0.05, 300, 0.4, 72],
];
const ring = (t, L) =>
  RINGS.forEach(([z, far, long, n]) => {
    const v = t - z;
    if (v < 0 || v > long) return;
    const m = matrix(t),
      h = heart(t),
      r = 12 + (far - 12) * E.out(v / long),
      big = n > 30;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        d = unseen(m, [Math.cos(a) * r, Math.sin(a) * r, 0]);
      L.push(
        cube(
          h.map((x, j) => x + d[j]),
          big ? (n > 100 ? 8 : 5) : 3,
          big ? LIFE_ : ENERGY,
          { q: toLens(t), light: 1.1, first: true, behind: 30, gone: norm(v, 0.43 * long, long) },
        ),
      );
    }
  });

const spills = (t, L, face) => {
  const v = t - FULL;
  if (v < 0 || v > 0.55) return;
  for (let i = 0; i < 34; i++) {
    const h = (k) => hash(i * 9.1 + k),
      a = (i / 34) * 2 * Math.PI + 0.5 * h(1),
      p = around(
        t,
        24 + (260 + 330 * h(2)) * (1 - Math.exp(-4.2 * v)) * 1.1,
        a,
        74 + 90 * h(3) * E.out(norm(v, 0, 0.4)) - 120 * v * v,
      );
    L.push(
      thing('note', p, {
        mid: true,
        q: qmul(face, qz(160 * v * (h(4) - 0.5))),
        s: 1.1 * E.out(norm(v, 0, 0.09)) * (1 - 0.34 * clamp(seen(turning(going(t)), p)[2] / 200)),
        tint: GREEN,
        light: 1.25,
        white: 0.6 * Math.exp(-v / 0.06),
        gone: norm(v, 0.28, 0.55),
      }),
    );
  }
};

export function pieces(t) {
  const L = [],
    w = world(t),
    O = placed(t),
    h = heart(t),
    helped = t >= HELP,
    hole = eaten(t),
    come = 1 - norm(t, START, START + 0.42),
    face = toLens(t, 0.05);
  const put = (p, i = 0, y = 0, far = 0, o = {}) => {
    const u = t - born(y, far);
    if (helped && u < 0) return;
    const { up = 0, ...more } = o;
    p.c = p.c.map((v, j) => v + O[j]);
    p.c[1] += up;
    L.push(
      Object.assign(
        p,
        {
          gone: clamp(
            t < START + 0.45
              ? come * 1.15 - 0.12 * hash(i)
              : hole
                ? 1.05 * norm(hole, 0.34 * hash(i * 2.7), 0.75 + 0.25 * hash(i))
                : helped
                  ? 1 - norm(u, 0, 0.16)
                  : 0,
          ),
        },
        helped && u < 0.6 ? { white: 0.85 * Math.exp(-u / 0.11) } : {},
        more,
      ),
    );
  };
  if (t < LOCK + 0.42 || helped) stones(t, put);

  const turned = qmul(face, qy(180));
  for (let i = 0; i < 3; i++) {
    const a = wall(t, i),
      b = star(t, i),
      c = t < DROPS[0] - 0.5 ? null : troupe(t, i);
    if (a)
      L.push(
        thing('shoe', a, { q: turned, up: face, gone: t < START + 0.45 ? clamp(come * 1.15 - 0.12 * hash(i)) : 0 }),
      );
    if (b) L.push(thing('star', b, { mid: true, q: face }));
    if (c)
      L.push(thing('shoe', c.p, { q: qmul(face, qz(c.kicks)), up: face, gone: norm(t, SNATCH + 0.02, SNATCH + 0.16) }));
  }

  if (t >= TIPPED && t < HELP) {
    const hit = t >= CATCH;
    BOX.forEach(({ q, d }) =>
      L.push(
        thing(
          hit ? 'bare' : 'act',
          ACT.map((v, j) => v + d[j]),
          { mid: true, q, light: hit ? 1.1 : 0.95, white: hit ? 0.8 * Math.exp(-(t - CATCH) / 0.05) : 0 },
        ),
      ),
    );
  }
  if (t >= LOCK && t < HELP) {
    ROW.forEach((r) => L.push(thing('shoe', shoeAt(w, r), { mid: true, q: face, s: comes(t, r.dx) })));
    LINE.forEach((x) => L.push(thing('star', starAt(x), { mid: true, q: face, s: comes(t, x) })));
  }
  if (helped && t < HELP + 0.16)
    LINE.forEach((x, j) => {
      if (j % 2) L.push(thing('star', carry(starAt(x)), { mid: true, q: face, gone: norm(t, HELP, HELP + 0.16) }));
    });

  if (helped && t < FULL)
    NOTES.forEach((n, i) => {
      const u = t - HELP - n.late,
        p = flies(i, t);
      if (!p || (!n.was && u < 0)) return;
      const flips = clamp(u / 0.2),
        note = flips > 0.5 || !n.was,
        near = norm(t, GETS[i] - 0.1, GETS[i]),
        close = 1 - 0.34 * clamp(seen(turning(going(t)), p)[2] / 200);
      L.push(
        thing(note ? 'note' : n.was, p, {
          mid: true,
          q: qmul(qmul(face, qy(360 * flips * (1 - flips))), qz(-24 * norm(t, GETS[i] - 0.5, GETS[i]))),
          s: note ? close * lerp(1.15, 0.7, near) * (n.was ? 1 : E.out(clamp(u / 0.18))) : 1,
          tint: note ? GREEN : WHITE,
          light: 1.2,
          white: Math.max(u > 0 ? 0.75 * Math.exp(-u / 0.08) : 0, 0.8 * near),
        }),
      );
      for (let k = 1; k < 4; k++) {
        const o = flies(i, t - 0.02 * k),
          d = o && Math.hypot(...o.map((v, j) => v - p[j]));
        if (d > 5 * k && t - 0.02 * k > HELP + n.late + 0.2)
          L.push(cube(o, 6 - k, GREEN, { q: face, light: 1.15 - 0.22 * k }));
      }
    });
  flying(t, L);
  ring(t, L);
  spills(t, L, face);

  const straight = toLens(t),
    blink = t >= BRAKE ? 1 : Math.min(flicker(t, [KICKED]), flicker(t, [SLAM], { long: 0.45 })),
    hurt = HURTS.reduce((k, z) => k + (t >= z ? Math.exp(-(t - z) / 0.05) : 0), 0),
    pressed = FIGHTS.reduce(
      (k, f) => k + f.presses.reduce((a, z) => a + (t >= z ? Math.exp(-(t - z) / 0.035) : 0), 0),
      0,
    ),
    pulse = 1 + 0.3 * fed(t) + 0.14 * Math.min(1, pressed) + 0.16 * (t >= CATCH ? Math.exp(-(t - CATCH) / 0.06) : 0);
  L.push(
    thing('heart', h, {
      mid: true,
      first: true,
      q: straight,
      s: pulse,
      tint: SOUL.blue.map((v) => v * blink),
      light: 1.2,
      white: clamp(hurt + 0.6 * fed(t) + 0.35 * Math.min(1, pressed)),
    }),
  );
  for (const [x, y] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ])
    L.push(
      thing(
        'heart',
        unseen(matrix(t), [x * pulse, y * pulse, 0]).map((v, i) => v + h[i]),
        {
          mid: true,
          first: true,
          q: straight,
          s: pulse,
          behind: 12,
          tint: [0.62, 0.84, 1].map((v) => v * Math.max(0.62, blink)),
          light: 0.95,
        },
      ),
    );
  return L.filter((p) => (p.gone || 0) < 1 && p.s !== 0);
}

const EYE = `vec3 px(vec2 p){ return textureLod(uPa, p/vec2(520., 585.), .7).rgb; }
vec4 draw(vec2 q){
  vec2 p = q*520./uSize.x; float u = (p.x - 262.)/203., a = sqrt(max(0., 1. - u*u)), up = 188. - 124.*a, lo = 188. + 124.*a, mid = 188. + 40.*a, hi = mix(mid, up, uV0.x), lw = mix(mid, lo, uV0.x*(1. - .62*uV1.y)); vec3 o;
  if(abs(u) < 1. && p.y > hi && p.y < lw){ o = px(p); vec2 i = p - vec2(255., 177.) - uV0.yz; float r = length(i); if(r < 116.) o = mix(px(vec2(119. + 238.*uV0.w, 466.) + i), o, smoothstep(112., 116., r)); o *= (.30 + .70*smoothstep(0., 46., p.y - hi))*(.55 + .45*smoothstep(0., 24., lw - p.y)); }
  else { bool top = p.y <= hi || abs(u) >= 1. && p.y < 188.; float d = top ? hi - p.y : p.y - lw, a0 = top ? up : 347. - lo, b0 = top ? hi : 347. - lw, e = d < 26. ? a0 - d : (a0 - 26.)*(b0 - d)/max(b0 - 26., 1.); o = px(vec2(p.x, top ? e : 347. - e))*mix(.10, 1., smoothstep(0., .9, uV0.x)); }
  float f = length((p - vec2(262., 182.))/vec2(258., 168.)), al = 1. - smoothstep(.74, 1., f); return vec4(o*uV1.x*mix(.25, 1., smoothstep(0., .5, uV0.x))*al*al, al);
}`;

const BLINK = B(98, 2),
  OPEN = [
    [0, 0],
    [PEEPS, 0.1],
    [PEEPS + 0.08, 0.34],
    [PEEPS + 0.16, 0.85],
    [PEEPS + 0.24, 1],
    [BLINK, 0.35],
    [BLINK + 0.07, 0],
    [BLINK + 0.14, 0.8],
    [BLINK + 0.21, 1],
    [B(98, 12), 0.78],
    [B(98, 14), 1],
    [B(99, 2), 0.62],
    [GRIPS[1], 1],
    [KICKED + 0.12, 0.6],
    [LANDS + 0.1, 0.6],
    [GRIPS[2], 0.9],
    [B(100, 11), 0.7],
    [B(101, 0), 1],
    [SLAM + 0.06, 0.62],
    [THREE.from, 0.8],
    [B(102, 5), 1],
    [SLIPS[0], 0.3],
    [SLIPS[0] + 0.07, 1],
    [SLIPS[1], 0.22],
    [SLIPS[1] + 0.08, 1],
    [HOLDS[0], 0.7],
    [FULL, 0.1],
    [FULL + 0.07, 0.5],
    [FULL + 0.12, 0.2],
    [FULL + 0.22, 0],
  ];
const MOCKS = [
    [KICKED + 0.12, SNATCH + 0.1],
    [LANDS + 0.1, GRIPS[2]],
    [SLAM + 0.06, THREE.from],
  ],
  squint = (t) => (MOCKS.some(([a, b]) => t >= a && t < b) ? 1 : 0);

const LOOKS = [
  [0, ['heart', 'heart']],
  [B(97, 13), ['heart', 'shoes']],
  [B(98, 0), ['shoes', 'heart']],
  [BLINK, ['heart', 'heart']],
  [B(98, 12), ['heart', 'shoes']],
  [GRIPS[1], ['heart', 'heart']],
  [TIPPED + 0.1, ['heart', 'act']],
  [SLAM + 0.1, ['act', 'heart']],
  [THREE.from, ['heart', 'act']],
  [B(102, 4), ['act', 'act']],
  [LOCK, ['heart', 'heart']],
];
const EYES_AT = [
    [214, 128],
    [1066, 128],
  ],
  WIDE = 250;

const [AXIS, CX, CY, HALF, WIDER] = PIN.fist,
  [ARM_W, ARM_H, STEM, STEM_AT] = PIN.arm,
  BIG = 430,
  REACH = [390, 1560, 226],
  num = (v) => v.toFixed(5);

const PICTS = ['grip', 'pull', 'open', 'flung'],
  ENDS = { grip: [0.165, 0.325], pull: [0.155, 0.335], open: [0.225, 0.17], flung: [0.225, 0.17] };

const HAND = `vec4 body(vec2 e){
  vec2 p = vec2(${num(CX)}, ${num(CY)}) + e.x*vec2(${num(Math.cos(AXIS))}, ${num(Math.sin(AXIS))}) + e.y*vec2(${num(-Math.sin(AXIS))}, ${num(Math.cos(AXIS))}); vec4 o = vec4(0.); vec2 in_ = step(vec2(.002), p)*step(p, vec2(.998));
  if(in_.x*in_.y > .5) o = texture(uPa, vec2((p.x + uV0.x)/${VOX.hands[1].toFixed(1)}, p.y));
  if(o.a < 1. && e.x > .03){ float w = log(1. + ${num(WIDER / HALF)}*e.x)/${num(WIDER)}, v = (e.y - uV0.z/uV0.y*pow(e.x*uV0.y/600., 2.))/((${num(HALF)} + ${num(WIDER)}*e.x)*${num(ARM_H / 2 / STEM)}); if(abs(v) < .995) o += texture(uPb, vec2((w*${num(STEM)} + ${num(STEM_AT)})/${num(ARM_W)}, .5 + .5*v))*(1. - o.a); }
  return o;
}
vec4 draw(vec2 q){ vec2 e = (q - vec2(${REACH[0]}., ${REACH[2]}.))/uV0.y; vec4 o = body(e); o.rgb *= uV0.w; if(o.a < 1. && uV1.z > 0.) o += vec4(0., 0., 0., uV1.z*body(e - uV1.xy/uV0.y).a)*(1. - o.a); return o; }`;

const HOLD = [
    [
      [GRIPS[0], TORN + 0.09, [72, 10, -36]],
      [SNATCH - 0.02, SNATCH + 0.13, [-38, 14, -72]],
      [GRIPS[2], SLAM - 0.12, [-72, 46, 42]],
      [GRIPS[4], SLIPS[0], [44, -144, 34]],
    ],
    [
      [GRIPS[1], TORN + 0.09, [72, -112, -46]],
      [GRIPS[3], SLAM - 0.12, [-72, -108, 50]],
      [GRIPS[5], SLIPS[1], [50, -144, -46]],
    ],
  ],
  FROM = [
    [1720, 760],
    [1320, -640],
  ];
const round = ([x, y], a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c - y * s, x * s + y * c];
};

const reaches = (P, A, what, m = 1) => {
  const [u, v] = ENDS[what],
    x = (u - CX) * BIG,
    y = (v - CY) * BIG,
    e = [m * (x * Math.cos(AXIS) + y * Math.sin(AXIS)), -x * Math.sin(AXIS) + y * Math.cos(AXIS)];
  let a = Math.atan2(A[1] - P[1], A[0] - P[0]),
    W = P,
    r = 0;
  for (let k = 0; k < 6; k++) {
    r = m > 0 ? a : a - Math.PI;
    const d = round(e, r);
    W = [P[0] - d[0], P[1] - d[1]];
    a = Math.atan2(A[1] - W[1], A[0] - W[0]);
  }
  return { W, r, d: [Math.cos(a), Math.sin(a)] };
};

const calm = (f, t) => [0, 0.04, 0.08, 0.12].reduce((k, d) => k + f.share(t - d) / 4, 0);

const pict = (t, i) => {
  const g = HOLD[i].findLast(([a]) => t >= a),
    f = FIGHTS.find((q) => t >= q.from - 0.35 && t < q.until + 0.12);
  if (!g || !f || t < g[0] + 0.07 || t > g[1]) return 'open';
  if (
    f.heaves.some(([z]) => t >= z && t < z + 0.17) ||
    (!f.end && t > f.until - 0.14) ||
    (t >= PULLS && t < ONE.from) ||
    (t < TWO.from && t > TIPS)
  )
    return 'pull';
  return calm(f, t) > 0.62 ? 'open' : 'grip';
};

export const paw = (t, i, q = lens(t)) => {
  if (t >= HELP) {
    const a = HOLDS[i],
      v = t - OFFS[i],
      m = i ? -1 : 1;
    if (t < a - 0.16 || v > 0.4) return null;
    const o = reaches(
        [640 + q.S * m * 60, 360 + q.S * 27],
        [640 + m * 900, 930],
        v < 0 ? (t < a + 0.06 ? 'open' : 'pull') : 'flung',
        m,
      ),
      off = v < 0 ? 620 * (1 - norm(t, a - 0.16, a) ** 1.8) : 1500 * v + 1200 * v * v;
    return {
      ...o,
      m,
      what: v < 0 ? (t < a + 0.06 ? 'open' : 'pull') : 'flung',
      W: [o.W[0] + o.d[0] * off, o.W[1] + o.d[1] * off - Math.max(0, v) * 700],
      r: o.r - m * 1.3 * E.out(norm(v, 0, 0.3)),
    };
  }
  const H_ = HOLD[i],
    n = H_.findLastIndex(([a]) => t >= a),
    g = H_[Math.max(0, n)],
    next = H_[n + 1],
    tip = (s, p) => onScreen(s, p);
  if (t < H_[0][0] - 0.16) return null;
  if (n === H_.length - 1 && t > g[1]) {
    const v = t - g[1];
    if (v > 0.42) return null;
    const o = reaches(tip(g[1], g[2]), FROM[i], 'open'),
      off = 40 * norm(v, 0, 0.02) + 900 * v + 3200 * v * v;
    return {
      ...o,
      m: 1,
      what: 'flung',
      W: [o.W[0] + o.d[0] * off + 420 * v, o.W[1] + o.d[1] * off + (i ? 0 : 160 * v)],
      r: o.r - (i ? 1.1 : 0.8) * E.out(norm(v, 0, 0.3)),
    };
  }
  const what = pict(t, i);
  let P,
    off = 0;
  if (n < 0) {
    P = tip(g[0], g[2]);
    off = 640 * (1 - norm(t, g[0] - 0.16, g[0]) ** 1.8);
  } else if (t <= g[1]) {
    const f = FIGHTS.find((z) => t >= z.from && t < z.until),
      j = Math.floor(t * 30);
    P = tip(t, g[2]);
    if (f) P = [P[0] + 2.4 * (hash(j * 3.1 + i) - 0.5), P[1] + 2.4 * (hash(j * 5.7 + i) - 0.5)];
  } else {
    const k = norm(t, g[1], next[0]),
      a = tip(g[1], g[2]),
      b = tip(next[0], next[2]),
      e = E.io(k);
    P = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
    off = Math.min(520, 620 * (next[0] - g[1])) * (k < 0.55 ? E.out(k / 0.55) : 1 - ((k - 0.55) / 0.45) ** 2.2);
  }
  const o = reaches(P, FROM[i], what);
  return { ...o, m: 1, what, W: [o.W[0] + o.d[0] * off, o.W[1] + o.d[1] * off] };
};

const SET = springs([
  [0, [640, 62, 0.36]],
  [PEEPS, [640, 66, 0.4], 1.0, 1],
  [PUSH, [640, 62, 0.36], 0.5, 1],
  [HELP + 0.1, [640, 66, 0.42], 0.8, 1],
  [TEARS[0][0] - 0.2, [640, 78, 0.736], 0.7, 1],
]);
const PAUSE_ = PAUSE.replace(
    'o.r > .25 && o.g < o.r*.35 && o.b < o.r*.35',
    'o.b > .25 && o.r < o.b*.40 && o.g < o.b*.55',
  ),
  TAPE_ = TAPE.replace('o.r > .30 && o.g < o.r*.35 && o.b < o.r*.35', 'o.b > .30 && o.r < o.b*.40 && o.g < o.b*.55');
if (PAUSE_ === PAUSE || TAPE_ === TAPE) throw new Error('s3: the passes of light.js have changed');

const SHOWN = [
  [ONE.from - 0.02, KICKED + 0.05, 'right'],
  [TWO.from - 0.02, SLAM - 0.1, 'down'],
  [THREE.from - 0.02, LOCK + 0.04, 'left'],
];
const duel = (t) => {
  if (t >= T1 - 0.24 && t < T1 + 0.34)
    return {
      only: true,
      way: 'left',
      open: E.out(norm(t, T1 - 0.24, T1 - 0.16)) * (1 - E.in(norm(t, T1 + 0.26, T1 + 0.34))),
      press: t >= T1 && t < T1 + 0.13 ? 1 : 0,
      clock: t,
    };
  const n = SHOWN.findIndex(([a, b]) => t >= a && t < b);
  if (n < 0) return null;
  const [a, b, way] = SHOWN[n],
    f = FIGHTS[n],
    s = f.share(t),
    over_ = t >= f.until,
    hit =
      f.heaves.reduce((k, [z]) => k + (t >= z ? Math.exp(-(t - z) / 0.07) : 0), 0) +
      (over_ ? Math.exp(-(t - f.until) / 0.06) : 0);
  const z = f.presses.findLast((p) => t >= p) ?? -9,
    mood = calm(f, t),
    j = Math.floor(t * 30),
    face = over_
      ? f.end
        ? 'hurt0'
        : ['evil0', 'evil1'][Math.floor(t * 14) % 2]
      : mood > 0.6
        ? 'pissed1'
        : mood > 0.46
          ? 'pissed0'
          : 'grin0';
  return {
    share: s,
    open: E.out(norm(t, a, a + 0.08)) * (1 - E.in(norm(t, b - 0.07, b))),
    way,
    press: t - z < 0.042 ? 1 : 0,
    ran: f.ran(t),
    flash: 0.55 * Math.min(1, over_ ? Math.exp(-(t - f.until) / 0.05) : 0),
    face,
    won: over_ ? (f.end ? 1 : -1) : 0,
    clock: t,
    shift: Math.round(-2 * Math.min(1, hit)),
    dx: 9 * hit * (hash(j * 2.3) - 0.5),
    dy: 7 * hit * (hash(j * 4.9) - 0.5),
  };
};

async function build(S) {
  const deep = abyss(S),
    gl = S.gl,
    [him, W, eyeTex, handTex, armTex, dots, gauge] = await Promise.all([
      giant(S),
      voxels(S, { n: 720 }),
      S.image('assets/voxel/eye.png', true),
      S.image('assets/voxel/hands.png', true),
      S.image('assets/pinball/arm.png', true),
      S.image('assets/fight/shots.png', true),
      tug(S),
    ]);
  gl.bindTexture(gl.TEXTURE_2D, armTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  const flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
    glass = { over: true, order: 60 },
    bar = { ...glass, frag: flat, vis: false, x: 592, y: 672, w: 96, h: 26 },
    was = S.add({ ...bar, v0: [0.42, 0, 0, 0] }),
    life = S.add({ ...bar, order: 61, v0: [1, 1, 0.02, 0] });
  const box = S.add({
      frag: 'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return min(e.x, e.y) < 5. ? vec4(1.) : vec4(0., 0., 0., 1.); }',
      ...glass,
      order: 64,
      vis: false,
      x: 210,
      y: 556,
      w: 860,
      h: 78,
    }),
    says = text(S, [HELPS], { x: 244, y: 572, k: 2.5, ...glass, order: 65 });
  const small = sprite(S, dots, { rect: SHOTS.heart, k: 2, z: 3, order: 34, vis: false }),
    tall = (WIDE * 347) / 520;
  const eyes = [0, 1].map(() =>
      S.add({
        frag: EYE,
        texs: [eyeTex],
        w: WIDE,
        h: tall,
        order: 6,
        vis: false,
        v0: [0, 0, 0, 0],
        v1: [0.8, 0, 0, 0],
      }),
    ),
    hands = [0, 1].map((i) =>
      S.add({
        frag: HAND,
        texs: [handTex, armTex],
        w: REACH[0] + REACH[1],
        h: 2 * REACH[2],
        px: REACH[0],
        py: REACH[2],
        order: 33 + 0.1 * i,
        vis: false,
      }),
    );
  let st = null;
  return {
    cuts: [START, SNOW],
    dom(t, fx) {
      const w = world(t),
        helped = t >= HELP,
        out = t >= SNOW,
        tear = torn(t),
        q = lens(t),
        H = onScreen(t, heart(t), q),
        F = 360 / Math.tan((q.fov / 2) * RAD),
        [X, Y, f] = SET(t),
        at = [636 - (X - 640) / f, 15 - (Y - 360) / f, F * (1 / f - 1)],
        paws = out ? [null, null] : [paw(t, 0, q), paw(t, 1, q)];
      st = { t, helped, out, at, q, H, paws };

      const near = out ? 1 : sstep(t, TEARS[1][0], B(106, 14)),
        look = (g, i, you) => {
          if (you) return [0, 0];
          const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
            sx = 640 + (2 * ex - at[0]) * f,
            sy = 360 + (2 * ey - 120 - at[1]) * f,
            a = Math.atan2(H[1] - sy, H[0] - sx),
            k = Math.min(1, Math.hypot(H[0] - sx, H[1] - sy) / 90),
            m = g === 'eye' ? [16, 9] : g === 'flip' ? [5, 7] : [22, 11],
            b = g === 'eyes' ? a - EYES[i][4] * RAD : a;
          return [k * m[0] * Math.cos(b), k * m[1] * Math.sin(b)];
        };
      const [P, hoses] = body(t, {
        how: (g) =>
          g === 'tv' || g === 'screen'
            ? {}
            : near <= 0 || g === 'mon' || g === 'burst' || ((g === 'arm' || g === 'dodder') && !out)
              ? null
              : g === 'arm'
                ? { dy: -12 }
                : g === 'dodder'
                  ? { a: E.io(norm(t, OVER - 0.7, OVER)) }
                  : g === 'six'
                    ? { glow: 0.1 }
                    : {},
        wild: 0.5 + 0.4 * near,
        look,
        lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.04 ? 1 : 3),
      });
      if (t < START + 0.12) {
        P.length = 0;
        hoses.length = 0;
      }

      const bite = norm(t, OPENS, B(106, 13));
      if (bite > 0 && !out) {
        const c = onScreen(t, [0, FLOOR - 6, 0], q),
          wide = E.out(norm(t, OPENS + 0.05, B(106, 12))),
          shut = E.in(norm(t, B(106, 14), SNOW));
        P.push({
          n: 'gob',
          f: Math.min(3, Math.floor(4 * wide * (1 - 0.6 * shut))),
          x: (at[0] + (c[0] - 640)) / 2,
          y: (at[1] + (c[1] - 360) + 120) / 2,
          z: at[2] / 2 - 15,
          s: lerp(0.3, 0.72, wide),
          own: 2 + 0.55 * wide,
        });
      }
      const ha = tear && !out ? PIC.laugh + [16, 19, 18, 23][Math.floor((t - TEARS[0][0]) * 11) % 4] : 0,
        mocks = (t >= KICKED && t < LANDS) || (t >= SLAM && t < THREE.from),
        laughs = (t >= B(105, 14) || mocks) && !out ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3] : 0,
        face = ha || laughs || PIC.alarm + (helped ? 3 : 2),
        soul = helped ? SOUL.purple : LAPIS,
        ill = out ? 1 : Math.max(sstep(t, B(106, 11), SNOW) * 0.5, tear * 0.42);
      him.set(P, hoses, {
        lamp: [318, 84, 190, out ? 1.7 : 0.55 + 0.5 * near],
        colour: out || ha || laughs ? [0.84, 0.9, 1] : soul.map((v) => 0.3 + 0.7 * v),
        reach: 330,
        red: [320, 200, out ? 0 : 0.6 * near, 460],
        face,
        late: face,
        bright: lerp(1.15, 0.66, ill),
        snow: ill,
        torn: 10 * ill * (out ? 0.2 : 1),
        alarm:
          ha || laughs ? null : { red: 0, up: 9, words: false, heart: 1.5, light: helped ? 1 : 1.1, seen: 0, wave: 0 },
        clock: t,
        depth: 640,
        all: out ? 0.16 : 0.03,
        front: out
          ? [
              [330, -40, 220, 1.2, [0.86, 0.93, 1], 260],
              [316, 330, 150, 0.8, [1, 0.7, 0.42], 200],
            ]
          : [[320, 110, 180, 1.2 * near, [0.35, 0.55, 1], 260]],
      });

      if (!out) {
        const m = q.m,
          h = heart(t),
          hs = seen(
            m,
            h.map((v, i) => v - q.V[i]),
          ),
          deepV = seen(m, q.V)[2],
          O = placed(t),
          front = unseen(m, [0, 0, 16]),
          full = t >= FULL ? Math.exp(-(t - FULL) / 0.12) : 0,
          glow = 1 + 1.6 * fed(t) + 2.5 * full,
          flash =
            [T1, SNATCH, PUSH, LOCK].reduce((a, z) => a + (t >= z ? Math.exp(-(t - z) / 0.1) : 0), 0) + 1.8 * full;
        W.set(
          pieces(t),
          { ...q, at, heart: [hs[0], hs[1]] },
          {
            all: helped ? [0.95, 1.05, 1.15] : [0.8, 0.86, 1.02],
            side: helped ? 0.58 : 0.46,
            clock: w,
            haze: [190 + deepV, 900 + deepV, [0.05, 0.08, 0.24], 0.8],
            snow: 1 - norm(t, START + 0.04, START + 0.42),
            turned: 2.2 * (helped ? going(t) + 270 : yaw(t) - peek(t)),
            moved: [q.V[0] * 0.4 + 40 * wander(w * 0.2, 5), HIGH(Math.min(t, TIPPED)) * 0.8 + 6 * (w - START)],
            sky: (0.85 + 0.5 * near) * (1 - 0.5 * sstep(t, B(106, 4), SNOW)),
            set: [(X - 640) / q.S, (Y - 360) / q.S, 0.35 + 0.3 * near],
            lamps: [
              [[O[0], O[1] - 48, O[2] + 100], 1.5, [0.35, 0.8, 1], 90],
              [h.map((v, i) => v + front[i]), 1.1 * glow, helped ? [0.3, 1, 0.5] : [0.1, 0.32, 1], 46],
              [[O[0] + 110, O[1] - 20, O[2]], 1.0, [0.35, 1, 0.85], 60],
              [[O[0] - 240, O[1] - 60, O[2] + 250], 0.8, [0.4, 0.75, 1], 110],
              [[O[0], O[1] - 160, O[2]], 0.9, [0.4, 0.95, 1], 80],
              [[O[0], O[1] + 40, O[2] - 120], 1.0, [1, 0.72, 0.35], 90],
              [[O[0] - 110, O[1] - 20, O[2]], 0.9, [0.45, 0.65, 1], 90],
            ],
          },
        );
        if (flash > 0.01) fx.exposure = 1 + 0.1 * flash;
      }

      const hit = [START, KICKED, LANDS, SLAM, LOCK].reduce((k, z) => k + (t >= z ? Math.exp(-(t - z) / 0.08) : 0), 0);
      Object.assign(fx, { shutter: 0, vignette: 0.24, bloom: 0.13, grain: 0.012 });
      fx.chroma += 0.006 * hit + 0.004 * swell(t);
      const slow = t >= BRAKE && !helped ? 1 - speed(t) : 0,
        rolls =
          t >= BRAKE && t < HELP
            ? 0.75 * Math.sin(Math.PI * clamp((t - BRAKE) / 0.4))
            : helped && !out
              ? Math.max(0.8 * Math.exp(-(t - HELP) / 0.05), 0.45 * tear)
              : 0,
        still = slow > 0.25 ? sstep(slow, 0.25, 0.95) : 0,
        pane = [H[0] / 1280, H[1] / 720];
      fx.trip = [];
      if (still > 0.01) fx.trip.push({ frag: PAUSE_, v0: [still, t, 0, 0], v1: [...pane, 0.07, 0] });
      if (rolls > 0.02)
        fx.trip.push({
          frag: TAPE_,
          v0: [
            rolls,
            t,
            t > HELP + 1 ? 0.2 + 0.6 * hash(Math.floor(t * 24)) : 1.05 - 1.15 * norm(t, BRAKE, HELP + 0.05) ** 0.7,
            0.05,
          ],
          v1: tear && !out ? [0.14 + 0.42 * norm(t, TEARS[0][0], SNOW), 0.34, ...pane] : [0, 0, 0, 0],
          v2: [0, 0, 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
      says.n_ = shown(TYPES, t);
    },
    pose(t, c) {
      const { out, at, q, H, paws } = st,
        heal = fed(t),
        wide = last(OPEN, t, 0),
        LOOK = last(LOOKS, t);
      him.shut(0);
      if (out)
        deep.set({
          red: 0.24 * sstep(t, B(107, 4), OVER),
          at: [640, 560],
          time: t,
          breath: 1,
          stars: 0,
          rings: 0.3 * t,
          full: 0.5,
        });
      else deep.vis = false;
      if (out) {
        for (const p of [...eyes, ...hands]) p.vis = false;
        gauge.set(null);
        const u = E.io(norm(t, SNOW, B(107, 12))),
          zoom = Math.exp(lerp(Math.log(8.4), Math.log(0.75), u));
        Object.assign(c, { x: 632, y: 40 + (240 * u) / zoom, z: 0, zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 });
        W.hide();
        const k = E.in(norm(t, B(107, 6), B(107, 14)));
        small.x = lerp(632, 640, k) - 16;
        small.y = lerp(40, 680, k) - 16;
        small.vis = was.vis = life.vis = true;
        box.vis = false;
        says.show(0);
        return;
      }
      W.show(c);
      const put = (p, x, y) => {
        p.x = at[0] + (x - 640) - p.px_;
        p.y = at[1] + (y - 360) - p.py_;
        p.z = at[2];
      };

      const what = (n) =>
        n === 'heart' ? H : n === 'shoes' ? onScreen(t, [REST.x, SILL - 40, -207], q) : onScreen(t, ACT, q);
      eyes.forEach((e, i) => {
        e.vis = wide > 0.02;
        if (!e.vis) return;
        const [x, y] = EYES_AT[i],
          g = what(LOOK[1][i]),
          late = Math.floor(t * 12) / 12,
          a = Math.atan2(g[1] - y, g[0] - x),
          k = Math.min(1, Math.hypot(g[0] - x, g[1] - y) / 260),
          sharp = t >= B(102, 5) && t < HOLDS[0] ? 1 : 0;
        e.px_ = WIDE / 2;
        e.py_ = tall / 2;
        put(e, x + 2 * (hash(late * 7 + i) - 0.5), y);
        e.v0 = [wide, k * 74 * Math.cos(a), k * 40 * Math.sin(a), sharp];
        e.v1 = [0.92, squint(t), 0, 0];
        e.sx = i ? -1 : 1;
        if (i) e.v0[1] *= -1;
      });
      hands.forEach((p, i) => {
        const g = paws[i];
        p.vis = !!g;
        if (!g) return;
        p.px_ = REACH[0];
        p.py_ = REACH[2];
        put(p, ...g.W);
        p.sx = g.m;
        p.rz = g.r / RAD;
        const s = round([-10, 12], -g.r);
        p.v0 = [PICTS.indexOf(g.what), BIG, 0, 1];
        p.v1 = [s[0] * g.m, s[1], 0.55, 0];
      });
      gauge.set(duel(t));
      const shake =
        1.3 * kick(t - START, 0.13, 0.2) +
        STAMPS.reduce((k, z) => k + 0.8 * kick(t - z, 0.11, 0.2), 0) +
        GRIPS.reduce((k, z) => k + 0.9 * kick(t - z, 0.12, 0.2), 0) +
        FIGHTS.flatMap((f) => f.heaves).reduce((k, [z]) => k + 0.7 * kick(t - z, 0.11, 0.2), 0) +
        1.7 * kick(t - KICKED, 0.13, 0.2) +
        1.2 * kick(t - LANDS, 0.13, 0.2) +
        2.2 * kick(t - SLAM, 0.14, 0.18) +
        SLIPS.reduce((k, z) => k + 1.2 * kick(t - z, 0.12, 0.2), 0) +
        1.2 * kick(t - LOCK, 0.12, 0.2) +
        1.1 * kick(t - CATCH, 0.12, 0.2) +
        1.8 * kick(t - FULL, 0.13, 0.2);
      c.y += 8 * shake;
      c.x += 3 * shake;
      small.vis = false;
      was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(t)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * heal, 0];
      box.vis = t >= SAYS[0] - 0.02 && t < HELP;
      says.show(box.vis ? says.n_ : 0);
    },
  };
}
export const S3 = [{ id: 's3', name: '蓝 · 正直 · 转过来看', t0: START, t1: OVER, build }];
