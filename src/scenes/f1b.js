import { SIX, bar, E, clamp, lerp, norm, hash, kick, springs } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { qmul, qz } from '../ui/voxel.js';
import { giant, FACE, sweats, stares, screams } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { ours as frame } from '../ui/ours.js';
import { friends, echoes, DRAWING } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { lances, thick } from '../ui/lance.js';
import { sea, blades } from '../ui/blaze.js';
import { lines, warned } from '../ui/shots.js';
import { PARTS } from '../data/giant.js';
import { way, grown } from '../ui/volley.js';
import { bossbar } from '../ui/bossbar.js';
import * as WAS from './f1.js';
import {
  RAD,
  SH,
  mix3,
  add,
  REST,
  FIGHT,
  BOXED,
  place,
  pt,
  stays,
  HOME as STAND,
  petal,
  turned,
  HERE,
  WHITE,
  ink,
  written,
  lifebar,
  looks,
  lamps,
  drummed,
} from './end.js';

export const START = 240,
  END = 112,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const TYPES = [4, 20],
  ENTER = 28,
  BREAKS = 32,
  LIGHTS = 38,
  ARRIVES = 46;

export const MID = [640, 354];
const PRESS = 9,
  BEHIND = FIGHT + 6,
  BEFORE = 0.7 * FIGHT,
  SCALE = thick(32 * pt(FIGHT));

export const VINES = [
  [6, 97, 142, 1, 262, 'c'],
  [10, 20, 222, 1, 120, 'a'],
  [12, 56, 126, 1, 168, 'c'],
  [14, 262, 140, 1, 128, 'a'],
  [18, 161, 222, -1, 135, 'c'],
  [20, 131, 126, -1, 172, 'a'],
  [24, 318, 126, -1, 112, 'c'],
  [26, 222, 126, 1, 108, 'a'],
].map(([hit, phi, R, way, tip, k], i) => {
  const n = [Math.cos(phi * RAD), Math.sin(phi * RAD)],
    u = [-n[1] * way, n[0] * way],
    [x, y] = MID.map((m, j) => m + R * n[j] + u[j] * tip);
  let edge = tip;
  while (Math.abs(x - u[0] * edge - 640) < 710 && Math.abs(y - u[1] * edge - 360) < 430) edge += 5;
  return { i, k, hit, warn: hit - 4.5, R, n, u, tip, edge, long: edge + 160, a: Math.atan2(-u[1], -u[0]) };
});

const DRIFT = springs(
  [
    [0, [0, 0, 0]],
    [2, [0, 10, -70], 0.5, 1],
    [28, [0, 0, 20], 0.16, 0.8],
    [LIGHTS, [0, -6, -330], 0.62, 1],
    [ARRIVES, [0, 0, -250], 0.16, 0.7],
    [ARRIVES + 6, [0, 4, -150], 1.6, 1],
    [84, [0, 10, -40], 0.7, 1],
    [92, [0, 0, -120], 0.3, 0.8],
    [104, [0, 0, 0], 1.0, 1],
  ].map(([q, ...r]) => [q * SIX, ...r]),
);
export const lens = (s) => {
  const w = DRIFT(s * SIX);
  return { eye: add(L0.eye, w), fov: 26, focus: REST };
};
const L0 = WAS.lens(WAS.END);

const OUT = 39.5;
export const RUNS = [
    [3.2, [640, 376]],
    [13.6, [540, 370]],
    [17.6, [640, 354]],
    [OUT, STAND],
    [59.9, [494, 560]],
    [69.6, STAND],
  ],
  heart = stays(RUNS, when, WAS.UP);

export const spin = (s) => WAS.turn(s + WAS.END);

const dots = (p) => [p[0] / 2, (p[1] + 120) / 2, p[2] / 2];

const along = (v, d) => {
  const k = d / v.long;
  return (k * BEHIND) / (BEFORE - k * (BEFORE - BEHIND));
};

const pressed = (s) =>
  (PRESS / 3) * (E.outs(norm(s, 28, 28.9)) + E.outs(norm(s, 30, 30.9)) + E.outs(norm(s, 32, 32.9)));

const shot = (v, s) => {
  const a = (s - v.hit) * SIX;
  return a < -0.055 ? 0 : a < 0 ? (1 + a / 0.055) ** 1.5 : 1 + 0.03 * Math.exp(-a / 0.045) * Math.sin(a * 60);
};

export const lies = (v, s, still = false) => {
  const l = lens(Math.min(s, LIGHTS)),
    R = v.R - pressed(s),
    q = still
      ? 0
      : VINES.reduce((a, o) => {
          const b = (s - o.hit) * SIX;
          return b < 0 || b > 0.5 || o.hit < v.hit
            ? a
            : a + (o === v ? 8 : 1.6) * Math.exp(-b / 0.1) * Math.sin(b * 105);
        }, 0),
    at = (d, far, w) => place(l, ...MID.map((m, j) => m + (R + w) * v.n[j] + v.u[j] * (v.tip - d)), far);
  const T = at(0, BEHIND, q),
    H = at(v.long, BEFORE, 0),
    k = still ? 0 : (1 - shot(v, s)) * along(v, v.edge),
    by = H.map((a, j) => (a - T[j]) * k);
  return { A: add(T, by), B: add(H, by), len: Math.hypot(...H.map((a, j) => a - T[j])) / SCALE };
};

const ORANGE = 1,
  UP = [640, 216],
  lift = (s) => E.outs(norm(s, ENTER, BREAKS - 0.6));

const petalOf = (i, s, l) => {
  const home = petal(i, s, l, heart, spin(s));
  if (i !== ORANGE || s < ENTER) return home;
  if (s >= BREAKS) return null;
  const v = lift(s),
    at = place(l, UP[0], UP[1] + 10 * Math.sin(s), FIGHT - 60),
    k = (112 * pt(FIGHT - 60)) / 160;
  return {
    at: add(mix3(home.at, at, v), [60 * Math.sin(Math.PI * v), 0, 0]),
    q: turned(home.q, qmul(qz(-14 + 24 * Math.sin(s * 1.4)), [0, 0, 0, 1]), v),
    k: lerp(home.k, k, v) * (1 + 0.1 * E.in(norm(s, BREAKS - 1.4, BREAKS))),
    white: 0.9 * E.in(norm(s, BREAKS - 1.2, BREAKS)),
    light: 1 - 0.3 * v,
  };
};

export const ARC = [BREAKS + 0.6, LIGHTS],
  REACH = [300, 152],
  TURN = [6, 165],
  PUSHES = [
    [52, 0],
    [56, 1],
    [60, 2],
    [66, 0],
    [70, 1],
    [74, 2],
    [88, 2],
  ],
  FLIES = 4;
const swept = (s) => E.io(norm(s, ARC[0], ARC[1])),
  arc = (side, u) => {
    const a = (-90 + (side ? 1 : -1) * lerp(TURN[0], TURN[1], u)) * RAD;
    return [MID[0] + REACH[0] * Math.cos(a), MID[1] + REACH[1] * Math.sin(a)];
  };
const SIDE = [
  [196, 486],
  [1084, 486],
];
export const fireHand = (side, s) => {
  const m = side ? 1 : -1,
    u = swept(s),
    p = arc(side, u),
    q = arc(side, Math.min(1, u + 0.02)),
    rest = [SIDE[side][0] + 8 * Math.sin(s * 0.7 + side), SIDE[side][1] + 14 * Math.sin(s * 0.45 + 2 * side)],
    v = E.io(norm(s, 38, 44)),
    push = PUSHES.filter(([, w]) => w === side || w === 2).reduce(
      (a, [z]) => a + (s < z ? 0.35 * -Math.sin(Math.PI * norm(s, z - 2, z)) : Math.exp(-((s - z) * SIX) / 0.16)),
      0,
    ),
    up = E.out(norm(s, BREAKS, BREAKS + 0.8));
  return {
    at: [lerp(p[0], rest[0], v) - m * 46 * push, lerp(p[1], rest[1], v) - 62 * push],
    far: FIGHT + 210 * push * v,
    k: v < 0.5 ? 'hand_l' : 'hand_u',
    r: v < 0.5 ? Math.atan2(q[1] - p[1], (q[0] - p[0]) * (side ? 1 : -1)) + 0.45 : -0.14 + 0.25 * push,
    flip: side ? -1 : 1,
    big: up * (1 - norm(s, 104, 108)),
  };
};

export const CUTS = VINES.flatMap((v) =>
  [-1, 1].map((z) => {
    const R = v.R - PRESS,
      [a, b] = REACH,
      q = Math.atan2(b * v.n[1], a * v.n[0]) + z * Math.acos(R / Math.hypot(a * v.n[0], b * v.n[1])),
      at = [MID[0] + a * Math.cos(q), MID[1] + b * Math.sin(q)],
      turn = Math.abs(((((q / RAD + 630) % 360) + 360) % 360) - 180),
      u = clamp((turn - TURN[0] + 14) / (TURN[1] - TURN[0]));
    let s0 = ARC[0];
    while (swept(s0) < u && s0 < ARC[1]) s0 += 0.02;
    return {
      i: v.i,
      at,
      side: at[0] > MID[0] ? 1 : 0,
      turn,
      s0: Math.min(s0, ARC[1]),
      d: v.tip - (at[0] - MID[0]) * v.u[0] - (at[1] - MID[1]) * v.u[1],
      big: lerp(0.75, 1.7, hash(v.i * 3.7 + z * 1.3 + 5)),
    };
  }),
);
for (const v of VINES) v.cuts = CUTS.filter((c) => c.i === v.i).sort((a, b) => a.d - b.d);

const POINT = [24, 0, 0],
  INNER = [20, 80, 0],
  OUTER = [40, 66, 22],
  burnt = (k, on, late) => 14 + k[0] * on + k[1] * late + k[2] * late * late;

const pieces = (v, s) => {
  const { A, B, len } = lies(v, s),
    P = (x) => mix3(A, B, x / len),
    [p, q] = v.cuts.map((c) => ({ x: along(v, c.d) * len, on: s - c.s0 })),
    late = Math.max(0, s - LIGHTS),
    T = late * SIX,
    out = [];
  const piece = (id, x0, x1, burns, by = null, turn = 0, more = {}) => {
    if (x1 - x0 < 40) return;
    let a = P(x0),
      b = P(x1);
    if (by) {
      const m = mix3(a, b, 0.5),
        c = Math.cos(turn),
        z = Math.sin(turn);
      [a, b] = [a, b].map((w) => {
        const [X, Y, Z] = w.map((o, j) => o - m[j]);
        return [m[0] + X * c - Y * z + by[0], m[1] + X * z + Y * c + by[1], m[2] + Z + by[2]];
      });
    }
    out.push({ id: v.i * 3 + id, a, b, x: [x0, x1], burns, ...more });
  };
  if (p.on < 0 && q.on < 0) {
    piece(1, 0, len, 0);
    return out;
  }
  if (p.on >= 0) {
    const f = p.on * SIX;
    piece(
      0,
      0,
      p.x - burnt(POINT, p.on, 0),
      2,
      [60 * v.n[0] * f, 60 * v.n[1] * f + 900 * f * f, 0],
      (v.i % 2 ? 2.4 : -2.4) * f,
    );
  }
  const g = 1 - Math.exp(-T / 0.16);
  piece(
    1,
    p.on >= 0 ? p.x + burnt(INNER, p.on, late) : 0,
    q.on >= 0 ? q.x - burnt(INNER, q.on, late) : len,
    (p.on >= 0 ? 1 : 0) + (q.on >= 0 ? 2 : 0),
    [170 * v.n[0] * g, 170 * v.n[1] * g + 420 * T * T, 360 * T],
    (v.i % 2 ? 1 : -1) * 2.6 * T,
    { white: late > 0 && T < 1 / 30, singed: 0.75 * norm(T, 0.02, 0.16) },
  );
  if (q.on >= 0) piece(2, q.x + burnt(OUTER, q.on, late), len, 1);
  return out;
};

const runs = (v, s) => {
  const c = v.cuts[1],
    on = s - c.s0;
  if (on < 0) return null;
  const { A, B, len } = lies(v, s),
    x = along(v, c.d) * len + burnt(OUTER, on, Math.max(0, s - LIGHTS)) + 30;
  return x > len ? null : mix3(A, B, x / len);
};

export const HOME = {
  from: [-130, 157],
  to: [122, 132],
  face: [320, 196],
  runs: [40.2, 45.0],
  leaps: [45.0, ARRIVES],
  left: [
    [56, 61],
    [60, 65],
  ],
};
const homeward = (s) => norm(s, ...HOME.runs) ** 1.5,
  homely = (side, s) => {
    if (s < HOME.runs[0] || s >= ARRIVES) return null;
    const v = homeward(s),
      w = E.in(norm(s, ...HOME.leaps)),
      x = lerp(lerp(HOME.from[0], HOME.to[0], v), HOME.face[0], w),
      y = lerp(lerp(HOME.from[1], HOME.to[1], v) - 14, HOME.face[1], w) - 46 * Math.sin(Math.PI * w);
    return [(side ? 641 - x : x) * 2, y * 2 - 120, 30 + 60 * w];
  };

export const BURNS = [
  [(g) => g === 'vines', 46, 13],
  [(g, o) => g === 'stalk' && o.side === 0, 56, 15],
  [(g, o) => g === 'stalk' && o.side === 1, 60, 15],
  [(g) => g === 'arum', 64, 13],
  [(g, o) => g === 'maw' && o.y > 200, 64.5, 13],
  [(g, o) => g === 'maw' && o.side === 0, 70, 13],
  [(g, o) => g === 'maw', 74, 13],
  [(g, o) => g === 'trunk' && o.side === 0 && o.z > -100, 70, 20],
  [(g, o) => g === 'trunk' && o.side === 1 && o.z > -100, 74, 20],
  [(g) => g === 'trunk', 78.5, 17],
  [(g) => g === 'roots', 78, 16],
  [(g) => g === 'thorn', 92, 12],
  [(g) => g === 'arm', 92.5, 12],
];
const lit = (g, o) => BURNS.find(([is]) => is(g, o));

export const SLAPS = [
    [78, 0, 0.8],
    [82, 1, 0.62],
    [85, 0, 0.46],
    [88, 2, 0.2],
  ],
  ROARS = 92;
const slapped = (side, s) => {
  let y = 0,
    r = 0;
  for (const [z, w] of SLAPS) {
    if (w !== side && w !== 2) continue;
    const up = E.io(norm(s, z - 2.6, z - 0.6)) * (1 - E.in(norm(s, z - 0.6, z))),
      down = s < z ? 0 : Math.exp(-((s - z) * SIX) / 0.13);
    y += -95 * up + 70 * down;
    r += -0.62 * up + 0.42 * down;
  }
  return [y, r];
};

export const burning = (s) => {
  let v = lerp(0.6, 1, norm(s, ARRIVES, 72));
  for (const [z, , left] of SLAPS) v = lerp(v, left, E.out(norm(s, z, z + 0.7)));
  return lerp(v, 2.05, E.outs(norm(s, ROARS, ROARS + 4))) * (1 - E.io(norm(s, 99, 112)));
};

const LOWEST = EYES.findIndex(([x, y, z]) => Math.abs(x - 320.5) < 3 && y > 300 && z > -30),
  socketed = (i) => {
    const [x, , z] = EYES[i];
    return i === LOWEST
      ? [64, 13]
      : z > -60
        ? null
        : z > -90
          ? [78, 15]
          : z > -100
            ? [x < 320 ? 71 : 75, 17]
            : [80, 15];
  };

const AIMS = {
  52: [
    [-90, 176],
    [200, 120],
  ],
  56: [
    [731, 176],
    [441, 120],
  ],
  60: [
    [180, 330],
    [461, 330],
  ],
  66: [
    [-80, 420],
    [70, 40],
  ],
  70: [
    [721, 420],
    [571, 40],
  ],
  74: [
    [60, 60],
    [581, 60],
  ],
  88: [
    [-60, 380],
    [701, 380],
  ],
};
const VOLLEY = [
    [-0.8, 0.02, 0.95, 0.5],
    [-0.36, 0.24, 1.5, -0.8],
    [0, 0.52, 2.5, 0.25],
    [0.42, 0.7, 1.15, 1],
    [0.86, 0.98, 0.75, -0.6],
  ],
  PAIR = [
    [-0.62, 0.02, 0.9, 0.7],
    [-0.2, 0.16, 1.5, -0.6],
    [0.04, 0.3, 2.3, 0.3],
    [0.52, 0.43, 0.95, -1],
  ];
export const SENT = PUSHES.flatMap(([s0, w], j) => {
  const [a, b] = AIMS[s0];
  return (w === 2 ? [0, 1].flatMap((side) => PAIR.map((o) => [side, ...o])) : VOLLEY.map((o) => [w, ...o])).map(
    ([side, late, u0, big, sway], i) => {
      const u = w === 2 && side ? 1 - u0 : u0,
        k = u * 2 - 1,
        h = hash(700 + j * 31 + i * 4.7);
      return {
        s0: s0 + late + (w === 2 && side ? 0.12 : 0),
        side,
        big,
        sway: sway * (j % 2 ? -1 : 1),
        lift: lerp(70, 190, h),
        to: [
          lerp(a[0], b[0], u),
          lerp(a[1], b[1], u) - 34 * (1 - k * k) + 26 * (hash(720 + j * 13 + i * 3.1) - 0.5),
          6,
        ],
        i: j * 20 + i,
      };
    },
  );
});

const LONG = { thorn: 380, ivy: 230, vine0: 290, vine2: 270, maw: 240, roots: 330 };

export const THROWS = [
  [50, 'vine0', 0, [170, 330]],
  [54, 'thorn', 1, [1150, 290]],
  [57.6, 'maw', 1, null],
  [62, 'vine2', 0, [210, 210]],
  [67.2, 'maw', 0, null],
  [72, 'vine0', 1, [1080, 250]],
];
export const FLUNG = (() => {
  const out = [],
    add_ = (s0, T, k, from, to, i, more = {}) => {
      const box = PARTS[k][0],
        size = (LONG[k] * pt(FIGHT)) / Math.max(box[2], box[3]);
      out.push({
        s0,
        T,
        o: from,
        q: to,
        size,
        young: 0.7,
        soft: 1.35,
        k,
        i,
        half: (0.36 * LONG[k] * pt(FIGHT)) / size,
        r: 6.28 * hash(i * 1.7),
        spin: (hash(i * 5.3) > 0.5 ? 1 : -1) * lerp(0.1, 0.24, hash(i * 2.9)),
        gone: s0 + 1.75 * T,
        ...more,
      });
    };
  THROWS.forEach(([s0, k, side, to], i) =>
    !to
      ? add_(s0, 7, k, place(lens(s0), side ? 800 : 440, 190, REST - 80), place(lens(s0 + 7), ...heart(s0), FIGHT), i, {
          aimed: 1,
        })
      : add_(s0, 7, k, [2 * (side ? 520 : 120), 2 * 300 - 120, 80], place(lens(s0 + 7), ...to, FIGHT), i),
  );
  for (const [s0, n] of [
    [92, 10],
    [96, 5],
  ])
    for (let i = 0; i < n; i++) {
      const a = lerp(-206, 26, (i + 0.5) / n) * RAD,
        z = s0 + 0.5 * hash(i * 4.1);
      add_(
        z,
        7,
        ['thorn', 'maw', 'vine2', 'thorn', 'maw'][i % 5],
        [640 + 160 * Math.cos(a), 330 + 110 * Math.sin(a), 60],
        place(lens(z + 7), 640 + (430 + 90 * hash(i * 3.1 + s0)) * Math.cos(a), 330 + 330 * Math.sin(a), FIGHT),
        20 + i + s0,
      );
    }
  return out;
})();

const both = (l) =>
    l.flatMap(([x0, y0, x1, y1, ...r]) => [
      [x0, y0, x1, y1, ...r],
      [641 - x1, y0, 641 - x0, y1, ...r],
    ]),
  AREAS = [
    ...both([
      [-40, 240, 240, 330, 46, 60, 26],
      [130, 300, 260, 460, 65, 78, 16],
      [-100, 40, 120, 440, 92, 105, 26],
      [20, 240, 170, 460, 92.5, 105, 26],
    ]),
    [-100, 110, 200, 200, 56, 71, 36],
    [441, 110, 741, 200, 60, 75, 36],
    [180, 150, 460, 330, 64, 78, 36],
    [-100, 40, 100, 460, 70, 92, 44],
    [541, 40, 741, 460, 74, 95, 44],
    [-60, 0, 700, 120, 78, 96, 60],
    [-60, 430, 700, 470, 52, 108, 90],
  ];
const SPARKS = AREAS.flatMap(([x0, y0, x1, y1, a, b, n], j) =>
  Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(j * 31.7 + i * 7.31 + k * 1.93);
    return {
      s0: lerp(a, b, h(0)),
      T: lerp(7, 16, h(1)),
      p: [lerp(x0, x1, h(2)), lerp(y0, y1, h(3)), 12],
      v: [120 * (h(4) - 0.5), -lerp(110, 310, h(5)), lerp(10, 520, h(6) ** 2)],
      w: 6.28 * h(7),
      big: 1 + 1.2 * h(8) ** 2,
    };
  }),
);
[...Array(130)].forEach((_, i) => {
  const h = (k) => hash(900 + i * 7.31 + k * 1.93),
    a = 6.283 * h(0),
    v = lerp(160, 640, h(1));
  SPARKS.push({
    s0: ROARS + 0.4 * h(2),
    T: lerp(6, 13, h(3)),
    p: [320 + 90 * Math.cos(a), 250 + 70 * Math.sin(a), 14],
    v: [v * Math.cos(a), v * 0.8 * Math.sin(a) - 60, lerp(60, 640, h(4))],
    w: 6.28 * h(5),
    big: 0.7 + 1.2 * h(6) ** 2,
  });
});
[...Array(130)].forEach((_, i) => {
  const h = (k) => hash(2900 + i * 7.31 + k * 1.93),
    side = i % 2,
    s0 = lerp(41, 45.4, h(0) ** 0.8),
    v = homeward(s0),
    x = lerp(HOME.from[0], HOME.to[0], v);
  SPARKS.push({
    s0,
    T: lerp(4, 8, h(1)),
    p: [side ? 641 - x : x, lerp(HOME.from[1], HOME.to[1], v) - 6, 14],
    v: [(side ? -1 : 1) * lerp(-20, 150, h(3)), -lerp(60, 210, h(4)), lerp(0, 220, h(5))],
    w: 6.28 * h(6),
    big: 0.6 + 0.8 * h(7) ** 2,
  });
});
[...Array(96)].forEach((_, i) => {
  const h = (k) => hash(1900 + i * 7.31 + k * 1.93),
    c = CUTS[i % CUTS.length],
    a = Math.atan2(c.at[1] - MID[1], c.at[0] - MID[0]) + 1.6 * (h(0) - 0.5);
  SPARKS.push({
    s0: c.s0 + 2.5 * h(1) ** 2,
    T: lerp(4, 9, h(2)),
    p: dots(place(lens(c.s0), ...c.at, FIGHT)),
    v: [230 * Math.cos(a) * h(3), 180 * Math.sin(a) * h(3) - 110, 160 * (h(4) - 0.3)],
    w: 6.28 * h(5),
    big: 0.6 + 0.7 * h(6) ** 2,
  });
});

const FLAME = [
    [1, 1, 1],
    [1, 0.8, 0.08],
    [1, 0.36, 0.03],
  ],
  TRAIL = [
    [1, 0.36, 0.03],
    [0.8, 0.16, 0.01],
  ],
  ASHES = [
    [0.1, 0.08, 0.07],
    [0.22, 0.18, 0.16],
    [0.42, 0.38, 0.35],
  ];

const HITS = [
    ...CUTS.map((c) => [c.s0, place(lens(c.s0), ...c.at, FIGHT - 40), 26 + 26 * c.big, 0]),
    [LIGHTS, place(lens(LIGHTS), MID[0], MID[1] + REACH[1], FIGHT - 60), 150, 14],
    ...SENT.filter((b) => b.big > 1.3).map((b) => [
      b.s0 + FLIES,
      [b.to[0] * 2, b.to[1] * 2 - 120, 40],
      b.big > 2 ? 116 : 64,
      9,
    ]),
    [ARRIVES, [640, 270, 60], 210, 16],
  ],
  CHIPS = HITS.flatMap(([z, p, , rays], i) => [
    ...squares(z, p, rays > 9 ? 26 : rays ? 12 : 7, {
      v: 1300,
      by: [0, -500, 0],
      c: FLAME,
      big: 3,
      seed: 40 + i,
      dot: 3 * pt(REST - 200) * (i <= CUTS.length ? 0.6 : 1),
    }),
    ...(rays
      ? []
      : squares(z, p, 7, {
          v: 900,
          by: [0, -200, 0],
          c: ASHES,
          big: 3,
          T: [0.3, 0.7],
          seed: 140 + i,
          dot: 1.8 * pt(REST - 200),
        })),
  ]);

const SMOKE = SLAPS.flatMap(([z, w], j) =>
  Array.from({ length: w === 2 ? 60 : 30 }, (_, i) => {
    const h = (k) => hash(500 + j * 77 + i * 5.7 + k * 1.3),
      side = w === 2 ? i % 2 : w,
      x = lerp(20, 250, h(0));
    return {
      s0: z + 1.2 * h(1),
      T: lerp(6, 13, h(2)),
      p: [side ? 641 - x : x, lerp(440, 474, h(3)), 60 + 30 * h(4)],
      v: [70 * (h(5) - 0.5), -lerp(60, 210, h(6)), 20],
      w: 6.28 * h(7),
      big: lerp(1.6, 4.2, h(8)),
      grey: lerp(0.28, 0.62, h(9)),
    };
  }),
);

const LOOSE = { 11: 68, 12: 69.2, 17: 67.4, 18: 68.6 };

export const bare = (g, i, o) =>
  !(
    ['mon', 'burst', 'dodder', 'six', 'tails', 'bark'].includes(g) ||
    (g === 'loops' && o.loop === 3) ||
    (g === 'eyes' && (LOOSE[i] || socketed(i))) ||
    (g !== 'eyes' && lit(g, o))
  );

async function build(S) {
  const [him, torn, deep, bloom, Q, fly, cage] = await Promise.all([
      giant(S),
      giant(S, { order: 23 }),
      abyss(S),
      petals(S, { order: 34 }),
      souls(S, { order: 40 }),
      friends(S, { n: 1400, order: 24 }),
      lances(S),
    ]),
    warns = lines(S, { n: 64, order: 21 }),
    fires = [sea(S, { order: 9 }), sea(S, { order: 22 })],
    arms = [0, 1].map(() => sea(S, { order: 22.4 })),
    ring = blades(S),
    stars = impacts(S, { n: 40 }),
    box = frame(S, { order: 36 }),
    life = lifebar(S),
    boss = bossbar(S),
    K2 = 2 * pt(BOXED),
    said = [
      written(
        S,
        [
          ['> import ', WHITE],
          ['Fire Magic', ink('orange')],
          [' // from Toriel', [0.6, 0.6, 0.64]],
        ],
        K2,
        37,
        [9, 4, 15],
      ),
      written(
        S,
        [
          ['> ', WHITE],
          ['BURN DOWN THESE WEEDS!', WHITE],
        ],
        K2,
        37,
        [2, 7],
      ),
    ];
  box.p.fresh = fly.p.fresh = warns.p.fresh = torn.all[0].fresh = true;
  let tf = 0,
    burnt = false;
  const at3 = (p) => [p[0] * 2, p[1] * 2 - 120, p[2] * 2],
    D3 = 1.5 * pt(FIGHT);
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        s2 = s + SH / SIX,
        l = lens(s),
        drum = drummed(s),
        tick = Math.floor(t * 30),
        here = heart(s),
        blow = BLOWS.findLast((q) => s >= q),
        hit = 0.7 * Math.exp(-((s - blow) * SIX) / 0.11),
        suffers = s >= ARRIVES && s < 104,
        { h, look } = looks(
          ...(suffers
            ? [
                lerp(
                  640,
                  SLAPS.some(([z, w]) => w === 0 && s > z - 2 && s < z + 1)
                    ? 200
                    : SLAPS.some(([z, w]) => w === 1 && s > z - 2 && s < z + 1)
                      ? 1080
                      : 640,
                  1,
                ),
                700,
              ]
            : s >= 104 && s < 109
              ? [40, 420]
              : s >= 109 && s < 113.5
                ? [1240, 420]
                : here),
        ),
        heat = burning(s),
        A = [],
        T = [],
        ball = (p, k, i, was) => {
          const q = {
            k: `fire${Math.floor(t * 12 + i * 0.37) % 2}`,
            x: p[0],
            y: p[1],
            z: p[2],
            s: k,
            m: 'fire',
            deep: 5.2,
            wild: 0.25,
          };
          if (was) A.push(...echoes(q, was, TRAIL, l.eye).map((o, j) => ({ ...o, s: o.s * (0.8 - 0.26 * j) })));
          A.push(q);
        };
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst' || g === 'dodder' || g === 'six' || (g === 'loops' && o.loop === 3))
          return null;
        if (g === 'eyes') {
          if (LOOSE[i]) {
            const v = Math.max(0, s - LOOSE[i]) * SIX;
            return v > 0.9 ? null : { dy: 640 * v * v, s: 1 };
          }
          const b = socketed(i);
          return b && s > b[0]
            ? s > b[0] + b[1]
              ? null
              : {
                  gone: 2 + 1.45 * norm(s, b[0], b[0] + b[1]),
                  dy: i === LOWEST ? 26 * norm(s, b[0], b[0] + b[1]) ** 2 : 0,
                }
            : {};
        }
        if (g === 'tails') {
          const a = 46 + 2 * (i % 5),
            n = norm(s, a, a + 13);
          return n >= 1 ? null : n > 0 ? { a: 1 - n } : {};
        }
        if (g === 'bark') {
          const a = 78 + (i % 6),
            n = norm(s, a, a + 13);
          return n >= 1 ? null : n > 0 ? { a: 1 - n } : {};
        }
        if (g === 'stalk' && o.p) {
          const v = Math.max(0, s - (o.side ? 70 : 66)) * SIX;
          return v > 1.2 ? null : { dy: 900 * v * v };
        }
        const b = lit(g, o),
          n = b ? norm(s, b[1], b[1] + b[2]) : 0;
        if (n >= 1) return null;
        const burn = n > 0 ? { gone: 2 + 1.45 * n } : {},
          limp = 26 * n * n;
        if (g === 'arm') {
          const flings = FLUNG.filter((f) => f.s0 < 74 && f.o[0] > 640 === !!o.side).reduce(
              (a_, f) =>
                a_ +
                (s < f.s0 ? -E.io(norm(s, f.s0 - 2.4, f.s0 - 0.4)) : 0.8 * Math.exp(-((s - f.s0) * SIX) / 0.14)) *
                  (Math.abs(s - f.s0) < 5 ? 1 : 0),
              0,
            ),
            [y, r] = slapped(o.side, s);
          return {
            dy: (s < 74 ? 30 * drum - 10 : 0) + y + 46 * flings,
            dr: (s < 74 ? -0.1 * drum : 0) + r + 0.4 * flings,
            dz: Math.abs(y) > 20 ? 6 : 0,
            ...burn,
          };
        }
        if (g === 'jaw') return { dy: 8 * drum + (suffers ? 10 : 0), dr: 0.05 * drum + (suffers ? 0.05 : 0) };
        if (g === 'thorn') return { dr: 0.08 * drum, ...burn, dy: limp };
        return { ...burn, dy: limp };
      };
      const [P, H] = body(t, {
        how,
        wild: (suffers ? 2.2 : 1.3) + 0.8 * drum,
        jolt: [(hash(tick) - 0.5) * (10 * hit + (suffers ? 5 : 0)), 6 * drum + 5 * hit],
        look,
        lid: (i) => (suffers ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.06 ? 1 : 3),
      });
      for (const h_ of H) if ((h_.g === 'tails' || h_.g === 'bark') && h_.out < 1) h_.own = -40;

      const V = [],
        grip = 30 * pt(FIGHT);
      for (const v of VINES) {
        const on = (s - v.warn) * SIX - (v.i % 2) / 30;
        if (on >= 0 && s < v.hit + 0.3) {
          const { A, B } = lies(v, s, true),
            d = B.map((b, j) => b - A[j]),
            m = Math.hypot(d[0], d[1]);
          for (const k of [-1, 1]) {
            const o = [(-d[1] / m) * grip * k, (d[0] / m) * grip * k, 0];
            T.push({ a: add(B, o), b: add(A, o), w: 3.2, c: warned(on), g: 0.95 });
          }
        }
        if (s < v.hit - 0.055 / SIX || s > ARRIVES) continue;
        const now = pieces(v, s),
          soon = pieces(v, s2);
        for (const p of now) {
          const q = soon.find((o) => o.id === p.id) || p,
            c = v.cuts;
          V.push({
            ...p,
            k: v.k,
            s: SCALE,
            flip: v.i % 4 < 2 ? 1 : -1,
            seed: p.id,
            da: q.a.map((o, j) => o - p.a[j]),
            db: q.b.map((o, j) => o - p.b[j]),
          });
          for (const [f, w, b, z] of [
            [1, p.a, p.id % 3 === 2 ? c[1] : c[0], 1],
            [2, p.b, p.id % 3 === 0 ? c[0] : c[1], -1],
          ])
            if (p.burns & f) {
              const g = (s - b.s0) * SIX,
                run = p.id % 3 === 2,
                k = 2 * D3 * b.big * (run ? 1 : 0.62) * (g < 0.034 ? 0.6 : g < 0.1 ? 1.35 : 1),
                m = p.a.map((o, j) => p.b[j] - o),
                r = (z * 24 * SCALE) / Math.max(1, Math.hypot(...m));
              ball(
                [w[0] + m[0] * r, w[1] + m[1] * r - 10, w[2] + m[2] * r + 6],
                k,
                p.id * 3 + f,
                run ? (i) => runs(v, s - (i * DRAWING) / SIX) : null,
              );
            }
        }
      }

      if (s >= BREAKS)
        for (const side of [0, 1]) {
          const f = fireHand(side, s),
            p = place(l, ...f.at, f.far);
          if (f.big > 0) {
            const q_ = {
              k: f.k,
              x: p[0],
              y: p[1],
              z: p[2] + 4,
              s: 2 * D3 * f.big,
              sx: f.flip,
              r: f.r * f.flip,
              m: 'fire',
              deep: 9.5,
              wild: 0.3,
            };
            if (s > ARC[0] + 0.4 && s < LIGHTS + 2)
              A.push(
                ...echoes(
                  q_,
                  (i) => {
                    const z = s - (i * DRAWING) / SIX,
                      o = fireHand(side, Math.max(BREAKS, z));
                    return z < BREAKS + 0.4 ? null : [...place(l, ...o.at, o.far), o.r * o.flip];
                  },
                  TRAIL,
                  l.eye,
                ).map((o, j) => ({ ...o, s: o.s * (0.9 - 0.22 * j) })),
              );
            A.push(q_);
          }
        }

      for (const b of SENT) {
        if (s < b.s0 || s >= b.s0 + FLIES) continue;
        const go = (z) => {
            const g = clamp((z - b.s0) / FLIES),
              f = fireHand(b.side, b.s0),
              from = place(lens(b.s0), f.at[0] + 34 * b.sway, f.at[1] - 58, f.far),
              e = at3(b.to),
              u = g ** 1.15;
            return [
              ...mix3(from, e, u).map(
                (v, i) =>
                  v +
                  (i === 1
                    ? -b.lift * Math.sin(Math.PI * g)
                    : i === 0
                      ? (b.side ? 80 : -80) * Math.sin(Math.PI * g) + 74 * b.sway * Math.sin(7.2 * g) * (1 - g)
                      : 0),
              ),
              g,
            ];
          },
          p = go(s);
        ball(p, b.big * 1.15 * D3 * lerp(0.8, 2, p[3]) * E.outs(norm(s, b.s0, b.s0 + 0.5)), b.i, (i) => {
          const z = s - (i * DRAWING) / SIX;
          return z < b.s0 || i > (b.big > 1.3 ? 1 : 0) ? null : go(z).slice(0, 3);
        });
      }

      for (const side of [0, 1]) {
        const p = homely(side, s);
        if (p) ball(p, 3.4 * (1.35 + 0.5 * norm(s, 44, 46)), 700 + side, (i) => homely(side, s - (i * DRAWING) / SIX));
      }

      const L = [];
      for (const f of FLUNG) {
        if (s < f.s0 || s >= f.gone) continue;
        const p = way(f, s),
          e = way(f, s2);
        if (l.eye[2] - p[2] < 70) continue;
        const z = grown(f, p[3]),
          r = f.r + f.spin * (s - f.s0),
          d = dots(p),
          g = dots(e),
          half_ = 0.5 * LONG[f.k] * pt(FIGHT) * (z / f.size);
        L.push({
          n: f.k,
          x: d[0],
          y: d[1],
          z: d[2],
          s: z / 2,
          r,
          own: 3.25,
          gone: 2.02 + (f.aimed ? 0.26 : 0.58) * clamp(p[3] / 1.7),
          to: [g[0] - d[0], g[1] - d[1], g[2] - d[2], f.spin * (s2 - s)],
        });
        for (const [j, w] of [0.3].entries())
          ball(
            [p[0] + w * half_ * Math.cos(r), p[1] + w * half_ * Math.sin(r) - 14, p[2] + 2 + j],
            2.4 * D3 * (0.7 + 0.5 * hash(f.i + j)) * (z / f.size),
            f.i * 3 + j,
          );
      }

      for (const k of SPARKS) {
        const a = (s - k.s0) / k.T;
        if (a < 0 || a >= 1) continue;
        const v = (s - k.s0) * SIX,
          p = at3([k.p[0] + k.v[0] * v + 9 * Math.sin(v * 7 + k.w), k.p[1] + k.v[1] * v ** 0.92, k.p[2] + k.v[2] * v]);
        if (l.eye[2] - p[2] < 90) continue;
        A.push({
          k: 'dot',
          x: p[0],
          y: p[1],
          z: p[2],
          s: 5 * k.big * (a > 0.75 ? 0.7 : 1),
          c: a < 0.22 ? FLAME[0] : a < 0.58 ? FLAME[1] : FLAME[2],
        });
      }
      for (const k of SMOKE) {
        const a = (s - k.s0) / k.T;
        if (a < 0 || a >= 1) continue;
        const v = (s - k.s0) * SIX,
          p = at3([k.p[0] + k.v[0] * v + 14 * Math.sin(v * 4 + k.w) * a, k.p[1] + k.v[1] * v ** 0.8, k.p[2]]),
          g = k.grey * (1 - 0.6 * a);
        A.push({
          k: 'dot',
          x: p[0],
          y: p[1],
          z: p[2],
          s: 6 * Math.max(1, Math.round(k.big * (1 - a) * 1.2)),
          c: [g, g * 0.95, g * 0.92],
        });
      }
      const beat = Math.floor((s - ARRIVES) / 3),
        face =
          s >= LIGHTS + 0.5 && s < ARRIVES + 1.2
            ? s < 40
              ? sweats(t)
              : s < 42.6
                ? stares(t)
                : s < ARRIVES
                  ? screams(t)
                  : FACE.card
            : suffers
              ? Math.floor(t * 12) % 2
                ? [18, 32, 33, 29, 31, 30][((beat % 6) + 6) % 6]
                : [32, 33, 18, 31, 30, 29][((beat % 6) + 6) % 6]
              : s >= 104 && s < 109
                ? FACE.f_hurt0
                : s >= 109 && s < 116
                  ? FACE.f_side0
                  : s >= 116
                    ? 61 + (Math.floor(t * 9) % 6)
                    : FACE.laugh + 16 + (Math.floor(t * 14) % 3),
        warm = E.out(norm(s, BREAKS, LIGHTS)) * (1 - norm(s, 104, 114)),
        L_ = lamps(t, h, { drum, hit, face, late: face });
      const lamp = [
        [320, 250, 660, lerp(1.0, 1.7, warm), mix3([0.92, 0.95, 1], [1, 0.52, 0.16], warm), 150],
        [
          320,
          430,
          150,
          1.5 * Math.min(1.5, heat) * norm(s, 46, 56) * (0.85 + 0.3 * hash(Math.floor(t * 12))),
          [1, 0.46, 0.12],
          260,
        ],
      ];
      if (s >= BREAKS && s < ARRIVES) {
        const w = E.out(norm(s, BREAKS, BREAKS + 0.8)) * (1 - E.io(norm(s, 40, ARRIVES)));
        for (const side of [0, 1]) {
          const f = fireHand(side, s),
            h_ = [
              320 + (f.at[0] - 640) / 1.5,
              240 + (f.at[1] - 360) / 1.5,
              150,
              1.9 * (0.9 + 0.2 * hash(tick * 1.3 + side)),
              [1, 0.5, 0.12],
              170,
            ],
            o = side ? [h_[0], h_[1], 150, 0, [1, 0.46, 0.12], 260] : lamp[0];
          lamp[side] = o.map((v, j) => (j === 4 ? mix3(v, h_[4], w) : lerp(v, h_[j], w)));
        }
      }
      L_.front.push(...lamp.filter((o) => o[3] > 0));
      cage.set(
        V,
        s >= BREAKS && s < ARRIVES
          ? [0, 1].map((side) => {
              const f = fireHand(side, s);
              return [...place(l, ...f.at, f.far - 40), 1.1 * f.big];
            })
          : [],
      );
      him.set(P, H, L_);
      if (L.length) torn.set(L, [], L_);
      burnt = L.length > 0;
      warns.set(T);
      A.push(...flown(CHIPS, s, SIX));
      fly.set(A);
      stars.set(
        HITS.map(([z, p, r, rays], i) => ({
          at: p,
          r: r * pt(l.eye[2] - p[2]),
          age: (s - z) * SIX,
          c: FLAME[2],
          dot: 3 * pt(l.eye[2] - p[2]),
          rays,
          turn: hash(i),
          seed: i,
        })),
      );
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        two = E.outs(norm(s, 18.5, 20.5)) * (1 - E.io(norm(s, 64, 67))),
        B = { ...HERE, w: lerp(HERE.w, 318, two), h: lerp(HERE.h, 45, two) };
      B.y = 675 - B.h;
      const C = place(l, B.x, B.y, BOXED),
        G = pt(BOXED),
        blow = BLOWS.findLast((q) => s >= q),
        heat = burning(s);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      {
        const k = blow > 0 ? kick((s - blow) * SIX, 0.2, 0.55) : 0,
          v = VINES.find((o) => o.hit === blow);
        if (v) {
          c.x += 10 * k * v.u[0];
          c.y += 10 * k * v.u[1];
        } else c.y += (blow === ROARS ? 13 : 9) * k;
      }
      him.shut(u);
      cage.shut(u);
      fly.shut(u);
      stars.show();
      burnt ? torn.shut(u) : torn.off();
      warns.show();
      deep.set({
        red: lerp(0.24, 0.62, E.io(norm(s, 66, 100))),
        at: [640, 420],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => petalOf(i, s, l)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);

      {
        const b = norm(s, LIGHTS, LIGHTS + 2.6),
          k = 1 + 0.62 * E.out(b),
          a = swept(s);
        ring.show(
          s < ARC[0] || b >= 1
            ? null
            : {
                at: place(l, ...MID, FIGHT - 20),
                rx: REACH[0] * pt(FIGHT) * k,
                ry: REACH[1] * pt(FIGHT) * k,
                dot: 3 * pt(FIGHT),
                clock: t,
                from: b > 0 ? 0 : (TURN[0] + (TURN[1] - TURN[0]) * Math.max(0, swept(s - 1.9) - 0.02)) / 180,
                to: b > 0 ? 1 : (TURN[0] - 4 + (TURN[1] - TURN[0]) * a) / 180,
                w: b > 0 ? 13 * (1 - b) ** 0.6 : 11,
                lick: b > 0 ? 2.6 : 1.4,
                torn: b > 0 ? 0.12 + 0.8 * b : 0,
              },
        );
      }

      arms.forEach((f, side) => {
        const [a, b] = [HOME.from, HOME.to].map(([x, y]) => at3([side ? 641 - x : x, y, -6])),
          w = Math.hypot(b[0] - a[0], b[1] - a[1]),
          left = 1 - norm(s, ...HOME.left[side]);
        f.show(
          s < HOME.runs[0] || left <= 0
            ? null
            : {
                x: (side ? a[0] : a[0]) + (side ? -w / 2 : w / 2),
                y: a[1],
                z: a[2],
                w,
                h: 330,
                dot: 3.4,
                clock: t + 7 * side,
                tall: 46 * (0.8 + 0.35 * norm(s, 44, 47)),
                seed: 31 + 9 * side,
                from: side,
                spread: homeward(s) * 0.98,
                left: left ** 0.6,
                tilt: ((side ? 1 : -1) * Math.atan2(a[1] - b[1], w)) / RAD,
              },
        );
      });

      {
        const go = E.out(norm(s, ARRIVES, ARRIVES + 14));
        fires.forEach((f, i) => {
          const far = [2240, 1960][i],
            [x, y, z] = place(l, 640, 748, far),
            w = 1420 * pt(far);
          f.show(
            s < ARRIVES || heat < 0.02
              ? null
              : {
                  x,
                  y,
                  z,
                  w,
                  h: 790 * pt(far),
                  dot: 3.7,
                  clock: t,
                  tall: [150, 92][i] * heat,
                  seed: 3 + 5 * i,
                  spread: go,
                  far: !i,
                },
          );
        });
      }
      box.set({ x: C[0], y: C[1], z: C[2], w: B.w * G, h: B.h * G, dot: 1.5, line: 4 });
      box.show();
      life.show(1);
      boss.show(t);
      {
        const x = C[0] - (B.w - 20) * G,
          cut = Math.max(0, Math.floor((s - 58) * 9)),
          n = [Math.min(28, 1 + Math.floor((s - TYPES[0]) * 2.3)), Math.min(9, 1 + Math.floor((s - TYPES[1]) * 1.4))],
          y = [lerp(0, -19 * G, two), 21 * G];
        said[0].show(s < TYPES[0] ? 0 : Math.max(0, n[0] - Math.max(0, cut - 9)), x, C[1] + y[0], C[2] + 1);
        said[1].show(s < TYPES[1] ? 0 : Math.max(0, n[1] - cut), x, C[1] + y[1], C[2] + 1);
      }
    },
  };
}
const BLOWS = [
  0,
  ...VINES.map((v) => v.hit),
  ENTER,
  BREAKS,
  LIGHTS,
  ARRIVES,
  ...PUSHES.map(([q]) => q + FLIES),
  ...SLAPS.map(([q]) => q),
].sort((a, b) => a - b);
export const F1B = [{ id: 'f1b', name: '终局 · 火', t0: when(0), t1: when(END), build }];
