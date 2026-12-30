import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { swarm } from '../engine/swarm.js';
import { bossbar } from '../ui/bossbar.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { giant, FACE, sweats, stares, screams } from '../ui/giant.js';
import { friends } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { spears, JADE } from '../ui/spears.js';
import { lone, seated, where, chips } from '../ui/lone.js';
import { smoke, plume } from '../ui/smoke.js';
import { beams, bolt, finder, rating, splinters, casing } from '../ui/neo.js';
import { vox, on, cannon } from '../ui/vox3.js';
import { cones, ribbons, IMPACT, GLARE, PINK, CYAN } from '../ui/show.js';
import { PARTS } from '../data/giant.js';
import { abyss } from '../ui/abyss.js';
import { ray } from '../ui/ray.js';
import { lines, warned } from '../ui/shots.js';
import { LINES } from './m6.js';
import * as WAS from './f1d.js';
import * as LAST from './f1g.js';
import * as MTT from './mtt.js';
import {
  SH,
  HOME,
  looks,
  stays,
  mix3,
  add,
  FIGHT,
  BOXED,
  place,
  pt,
  seen,
  shift,
  petal,
  WHITE,
  ink,
  written,
  lifebar,
} from './end.js';

export const START = 266,
  END = 128,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const FIRE = MTT.FIRE,
  THROUGH = MTT.THROUGH,
  SEES = 122,
  TUBE = MTT.TUBE,
  MOUTH = [639, 101, 16],
  AGAIN = 118;

export const DRAWN = [
    [FIRE, 0],
    [FIRE + 0.42, 1],
    [FIRE + 0.84, 0],
  ],
  COLOUR = FIRE + 1.27,
  DARK = 107.5;

export const heart = stays(
    [
      [62.9, [548, 590]],
      [67.1, [724, 566]],
      [80.7, [492, 618]],
      [119.4, HOME],
    ],
    when,
    HOME,
  ),
  spin = (s) => LAST.spin(s + LAST.END);

export const lens = (s) => MTT.view(s);

export const PULSES = [
    [61.2, 66, 1.7],
    [65.4, 70, 1.7],
  ],
  WIDE = 44,
  aimedAt = (q) => heart(q[0] + 0.1),
  screaming = (s) => PULSES.some((q) => s > q[0] - 0.4 && s < q[1] + q[2]);

const through = (l, p, k) => mix3(MOUTH, place(l, ...p, FIGHT), k);

const AERIAL = [636, -50, 24],
  CROSS = MTT.CROSS,
  ARMS = [
    [300, 330, 80],
    [964, 330, 80],
  ];
export const BOLTS = [
    [32, [4, 5], null, 1],
    [36, [2, 3], null, 1],
    [38, [0, 1], AERIAL, 1.7],
    [42, [2, 5], null, 1],
    [44, [0, 1, 2, 3, 4, 5], AERIAL, 2.4],
    [46, [1, 4], null, 1.1],
  ],
  LASTS = (q) => 0.9 + 0.35 * q[3];

export const RAIN = Array.from({ length: 27 }, (_, i) => {
    const g = [4, 1, 3, 0, 5, 2][(i * 5 + (i >> 2)) % 6];
    return [
      32.8 + 0.5 * i,
      g,
      add(CROSS[g], [170 * (hash(i * 3.7) - 0.5), 150 * (hash(i * 5.1) - 0.78), 20 * hash(i * 2.3)]),
    ];
  }).filter((q) => q[0] < 46.4),
  DROPS = 0.62;

export const flashes = (s) => {
  const q = BOLTS.findLast((o) => s >= o[0]),
    r = RAIN.findLast((o) => s >= o[0]);
  return Math.max(
    q ? Math.min(1.2, q[3] * 0.62) * Math.exp(-((s - q[0]) * SIX) / 0.05) : 0,
    r ? 0.24 * Math.exp(-((s - r[0]) * SIX) / 0.022) : 0,
  );
};

const reach = (s) =>
    s < FIRE ? 0 : 0.16 * E.outs(norm(s, FIRE, FIRE + 1.2)) + 0.84 * E.in(norm(s, FIRE + 0.8, THROUGH)),
  load = (s) => E.io(norm(s, 87, 105)),
  BALL = (s) => 26 + 18 * load(s),
  clash = (s) => mix3(MTT.mouth(s, BALL(s) + 13 * load(s)), TUBE, reach(s));
export const HISRAY = 96,
  ENDS = 117.4,
  INTO = [86, 88, 86.5, 88.5, 92, 92.5];

const SPRAY = Array.from({ length: 96 }, (_, i) => ({
  s0: HISRAY + 0.3 + i * 0.165,
  ours: i % 3 === 0,
  a: 6.283 * hash(i * 3.3),
  v: 380 + 820 * hash(i * 5.7),
  T: 0.24 + 0.26 * hash(i * 2.1),
  r: 6.28 * hash(i * 1.3),
}));

export const OFF = {
  stubR: [6, [500, 129], 560, -250, 460, 7, 1],
  stubL: [8.4, [141, 129], -590, -220, 380, -8, 1],
  smallR: [36, [419, 73], 300, -330, 330, 5, 1],
  ringL: [38, [193, 159], -250, -170, 280, -3.2, 1.6],
  smallL: [42, [222, 73], -330, -290, 360, -6, 1],
  ringR: [44, [448, 160], 270, -190, 320, 3.6, 1.8],
  arm0: [52.6, [150, 185], -170, -60, 170, -1.5, 0.6],
  arm2: [52.95, [172, 180], -80, -40, 320, -2.4, 0.6],
  arm4: [53.3, [196, 172], -20, -90, 90, 1.3, 0.6],
  jawL: [54.4, [303, 300], -260, -170, 340, -5, 1.1],
  arm1: [57.7, [491, 185], 180, -60, 190, 1.5, 0.6],
  arm3: [58.05, [469, 180], 90, -40, 330, 2.4, 0.6],
  arm5: [58.4, [445, 172], 20, -90, 90, -1.3, 0.6],
  jawR: [60.4, [338, 300], 280, -190, 310, 5.5, 1.1],
  pitL: [68.4, [259, 223], -330, -190, 300, -6, 0.8],
  pitR: [69, [382, 223], 340, -210, 340, 6, 0.8],
  flesh: [72.7, [321, 215], 60, -40, 430, 1.6, 1.4],
};
const OFFS = Object.entries(OFF);

const unit = (v) => {
    const n = Math.hypot(...v) || 1;
    return v.map((x) => x / n);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  spun = (v, k, w) => {
    const c = Math.cos(w),
      n = Math.sin(w),
      x = cross(k, v),
      d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c);
    return v.map((a, i) => a * c + x[i] * n + k[i] * d);
  };
const HALVES = WAS.SPEARS.flatMap((o, i) => {
  const a = WAS.spearAt(o, 216),
    L = a.long / a.s,
    b = L * (0.36 + 0.28 * hash(i * 3.1)),
    butt = a.tip.map((v, j) => v + a.from[j] * a.long);
  return [
    [b, L],
    [0, b],
  ].map(([x0, x1], k) => {
    const mid = (x0 + x1) / 2,
      c = butt.map((v, j) => v - a.from[j] * mid * a.s),
      h = (n) => hash(i * 7.7 + k * 3.3 + n * 1.9),
      s0 = Math.hypot(c[0] - TUBE[0], c[1] - TUBE[1]) / 13000 / SIX,
      axis = unit(cross(a.from, [h(1) - 0.5, h(2) - 0.5, h(3) - 0.2])),
      w = (9 + 13 * h(4)) * (h(5) < 0.5 ? -1 : 1),
      out = unit([c[0] - 640, 1.1 * (c[1] - 250), 0]),
      v0 = (1500 + 1500 * h(6)) * (k ? 1.15 : 0.9);
    const q = {
      s0,
      L,
      s: a.s,
      cut: k ? L - b : 0,
      butt: k ? 0 : b,
      mid,
      half: (x1 - x0) / 2,
      v: [out[0] * v0, out[1] * v0 - 340, 500 + 2300 * h(7) ** 1.5],
      c,
      axis,
      w,
      from: a.from,
    };
    for (let j = 0; j < 14; j++) {
      let near = 1e9;
      for (let u = 0.03; u < 0.9; u += 0.04) {
        const s = s0 + u / SIX,
          l = lens(s),
          p = halfAt(q, u);
        if (p.c[2] > l.eye[2] - 200) break;
        const [A, B] = [-1, 1].map((m) =>
            seen(
              l,
              p.c.map((x, n) => x + m * p.from[n] * q.half * q.s),
            ),
          ),
          H = heart(s),
          d = [B[0] - A[0], B[1] - A[1]],
          t = clamp(((H[0] - A[0]) * d[0] + (H[1] - A[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 + 1));
        near = Math.min(near, Math.hypot(A[0] + d[0] * t - H[0], A[1] + d[1] * t - H[1]));
      }
      if (near > 104) break;
      q.v[0] += (c[0] < 640 ? -1 : 1) * 380;
      q.v[1] -= 170;
    }
    return q;
  });
});
function halfAt(q, v) {
  const d = (1 - Math.exp(-0.9 * v)) / 0.9;
  return {
    c: [q.c[0] + q.v[0] * d, q.c[1] + q.v[1] * d + 1050 * v * v, q.c[2] + q.v[2] * d],
    from: spun(q.from, q.axis, q.w * v),
  };
}
const halves = (s, l) =>
  HALVES.map((q) => {
    const at = (z) => {
        const v = (z - q.s0) * SIX;
        if (v < 0) return { c: q.c, from: q.from };
        return halfAt(q, v);
      },
      v = (s - q.s0) * SIX,
      put = (p) => ({
        tip: p.c.map((x, j) => x - p.from[j] * (q.L - q.mid) * q.s),
        from: p.from,
        long: q.L * q.s,
        s: q.s,
        cut: q.cut,
        butt: q.butt,
      }),
      p = at(s);
    if (v > 1.1 || p.c[2] > l.eye[2] - 150) return null;
    return {
      ...put(p),
      white: v < 2 / 30 ? 1 : 0,
      was:
        v > 1 / 30
          ? (i) => {
              const z = s - i / 30 / SIX;
              return z < q.s0 ? null : put(at(z));
            }
          : undefined,
    };
  }).filter(Boolean);

const ALL = (f) => f[1].length > 3,
  HITS = [
    ...WAS.SPEARS.map((o, i) => {
      const a = WAS.spearAt(o, 216).tip;
      return [HALVES[2 * i].s0, [a[0], a[1], a[2] + 50], 74, 7, [WHITE, JADE]];
    }),
    ...OFFS.filter(([n]) => !n.startsWith('arm')).map(([, [z, [x, y], , , , , k]]) => [
      z,
      [2 * x, 2 * y - 120, 80],
      118 + 34 * k,
      12,
    ]),
    ...MTT.FIRES.flatMap((f) =>
      typeof f[2] === 'function'
        ? [0, 1, 2, 3].map((i) => [
            f[0] + 0.1 + (f[3] - 0.5) * (i / 3),
            add(f[2](i / 3), [0, 0, 60]),
            f[0] > 50 ? 46 : 74,
            8,
          ])
        : [[f[0], add(f[2], [0, 0, 74]), ALL(f) ? 130 * f[4] : 66 + 24 * f[1].length * f[4], ALL(f) ? 17 : 10]],
    ),
    ...BOLTS.flatMap(([z, G, to, k]) =>
      to ? [[z, add(to, [0, 0, 60]), 110 * k, 14]] : G.map((g) => [z, add(CROSS[g], [0, 0, 40]), 96, 9]),
    ),
    ...RAIN.map(([z, , p]) => [z, add(p, [0, 0, 40]), 46, 6]),
    [THROUGH, [TUBE[0], TUBE[1], 110], 370, 20],
    ...[
      [-200, 70, 0.6],
      [190, 40, 1.0],
      [40, -120, 1.6],
      [-90, -60, 2.3],
    ].map(([x, y, late]) => [THROUGH + late, [TUBE[0] + x, TUBE[1] + y, 120], 180, 11]),
    [AGAIN, [TUBE[0] + 20, TUBE[1] - 10, 110], 250, 16],
    [AGAIN + 0.8, [TUBE[0] - 130, TUBE[1] + 90, 110], 130, 10],
    [124, [TUBE[0] + 90, TUBE[1] + 60, 110], 110, 9],
  ].sort((a, b) => a[0] - b[0]);
const CHIPS = HITS.flatMap(([z, p, r, , own], i) =>
  squares(z, p, r > 300 ? 110 : r > 170 ? 34 : r > 110 ? 18 : 8, {
    v: r > 300 ? 3600 : r > 170 ? 2300 : 1400,
    by: [0, -420, 240],
    deep: r > 300 ? 900 : 420,
    c: own || i % 2 ? [WHITE, WHITE, PINK] : [WHITE, PINK, [0.55, 0.92, 1]],
    big: r > 170 ? 5 : 4,
    seed: 60 + i,
    dot: 3 * pt(lens(z).eye[2] - p[2]),
  }),
);

const SPITS = OFFS.flatMap(([, [z, [x, y], , , , , k]], n) =>
  Array.from({ length: Math.round(9 + 5 * k) }, (_, i) =>
    squares(
      z + 0.4 + 9 * hash(n * 7.3 + i * 3.1) ** 1.5,
      [2 * x + 60 * (hash(n + i * 5.1) - 0.5), 2 * y - 120 + 50 * (hash(n + i * 2.7) - 0.5), 50],
      3,
      {
        v: 950,
        by: [0, -380, 260],
        deep: 300,
        c: [WHITE, [0.55, 0.92, 1], WHITE],
        big: 2.4,
        T: [0.12, 0.34],
        seed: 300 + n * 17 + i,
        dot: 3,
      },
    ),
  ),
).flat();

const armed = (s) =>
    s < 30.7
      ? 1
      : s < 46.8
        ? 0.24
        : s < 77.6
          ? 1
          : lerp(lerp(1.15, 0.62, E.io(norm(s, 96, 106))), 0.9, E.io(norm(s, 109, 113))),
  dimmed = (k) => ({
    lamps: LIT.lamps.map(([p, c, r]) => [p, c.map((v) => v * k), r]),
    all: LIT.all.map((v) => v * k),
    low: LIT.low,
  });

const BLOWS = [
  [0, 1.4, 0],
  [3.4, 0.5, 1],
  [4.4, 0.5, -1],
  [6, 0.8, 0],
  [8, 0.5, 0.6],
  [10.2, 0.5, -0.6],
  [12, 1.5, 0],
  [16, 0.7, 0.5],
  [20, 0.7, -0.5],
  [22, 1.3, 0],
  [24.6, 0.4, -1],
  [26, 0.4, 1],
  [28, 0.9, 0],
  [32, 0.4, 0.3],
  [36, 0.4, -0.3],
  [38, 1.0, 0],
  [42, 0.4, 0.4],
  [44, 1.6, 0],
  [46, 0.4, -0.3],
  [48, 0.6, 0.6],
  [50.6, 0.7, 0.8],
  [52.4, 0.3, -1],
  [53, 0.3, 1],
  [54, 1.1, 0.5],
  [55.7, 0.3, 1],
  [56.6, 0.3, -1],
  [58, 0.7, 0.7],
  [60, 0.9, 0],
  [64, 0.4, -0.6],
  [68, 0.6, 0.4],
  [72.4, 0.6, 0],
  [74, 0.8, 0],
  [76, 1.6, 0],
  [HISRAY, 0.5, 0],
  [102, 0.4, 0],
  [FIRE, 1.5, 1],
  [THROUGH, 2.2, 1],
  [AGAIN, 1.1, 0.4],
  [124, 0.5, 0],
];

const WHITES = [
    [0, 0.8],
    [12, 0.8],
    [22, 0.7],
    [38, 0.8],
    [54, 0.5],
    [60, 0.45],
    [76, 0.9],
    [THROUGH, 1],
    [AGAIN, 0.8],
    [124, 0.4],
  ],
  whited = (s) => {
    const q = WHITES.findLast((o) => s >= o[0] - 1e-6),
      n = q ? Math.floor((s - q[0]) * SIX * 60 + 1e-3) : 9;
    return n === 0 ? [q[1], 0] : n < 3 ? [0, (3 - n) * q[1]] : [0, 0];
  };

const STRUCK = [
    [44, 0, 0.62],
    [44.42, 1, 0.42],
  ],
  AFTER = 44.85;
const last = (s) => BLOWS.findLast((q) => s >= q[0]),
  jolts = (s) => {
    const q = last(s);
    return q ? q[1] * Math.exp(-((s - q[0]) * SIX) / 0.11) : 0;
  };

const GONE = [
  [0, 1.6],
  [12, 1.8],
  [22, 1.6],
  [38, 1.6],
  [44, 2.6],
  [54, 1.3],
  [60, 1.1],
  [76, 2.4],
];
const faced = (s, t) => {
  const q = GONE.findLast((o) => s >= o[0]);
  if (q && s < q[0] + q[1]) return s < q[0] + 0.42 * q[1] ? FACE.card : FACE.f_hurt0;
  return screaming(s)
    ? screams(t, 16)
    : s < 16
      ? stares(t)
      : s < 31
        ? FACE.g_sideshock0
        : s < 47
          ? stares(t)
          : s < 62
            ? sweats(t)
            : s < 79
              ? FACE.f_hurt0
              : s < 84
                ? stares(t)
                : s < HISRAY - 0.6
                  ? sweats(t)
                  : s < DARK
                    ? screams(t, 18)
                    : stares(t);
};

const TWO = (s) => 1 - E.io(norm(s, 8.6, 10.2)),
  OPEN = (s) => 1 - E.io(norm(s, 9.6, 11.6)),
  LINE1 = 34,
  LINE2 = 11,
  WING = 1.35,
  LIT = { ...LAST.LIT, all: [1, 1, 1.04], low: 0.58 };

export const broken = {
  parts(P, H, W) {
    for (let i = W.length - 1; i >= 0; i--) {
      const { a, b } = W[i],
        hit = [0.15, 0.5, 0.85].some(
          (u) => Math.abs(lerp(a[0], b[0], u) - TUBE[0]) < 142 && Math.abs(lerp(a[1], b[1], u) - TUBE[1]) < 112,
        );
      if (hit) W.splice(i, 1);
    }
    P.splice(
      P.findIndex((p) => p.n === 'screen'),
      1,
    );
    P.find((p) => p.n === 'tv').n = 'tvx';
  },
  light(L, t) {
    L.lamp = [...L.lamp];
    L.lamp[3] *= 0.12 + 0.35 * (hash(Math.floor(t * 14)) > 0.72 ? 1 : 0);
  },
};

export const TINTED = LINES.replace('return c*', 'c.rgb *= uV1.rgb; return c*');

const behind = (s) => {
  if (s < 31 || s > 48) return 0;
  const q = BOLTS.findLast((o) => s >= o[0]),
    r = RAIN.findLast((o) => s >= o[0]);
  return Math.max(
    q ? Math.min(1.5, 0.75 + 0.36 * q[3]) * Math.exp(-((s - q[0]) * SIX) / 0.11) : 0,
    r ? 0.4 * Math.exp(-((s - r[0]) * SIX) / 0.035) : 0,
  );
};

const SEAT = [632, 62, 0];
export const setAt = (s) => {
  const v = (s - THROUGH) * SIX,
    a = (s - AGAIN) * SIX,
    b = (s - 124) * SIX,
    held = v < 0 ? 0 : (1 - Math.exp(-v / 0.045)) * (1 - E.io(norm(s, 115.4, ENDS + 0.8))),
    n = Math.floor(s * 2.4),
    j = (k) => held * (hash(n * 1.3 + k) - 0.5),
    after = Math.max(0, (s - ENDS) * SIX),
    sway = (T, d) =>
      s < ENDS ? 0 : (1 - Math.exp(-after / 0.1)) * Math.exp(-after / d) * Math.sin((after / T) * 2 * Math.PI);
  return seated(
    [
      SEAT[0] - 34 * held + 16 * j(1) - 10 * sway(0.52, 0.45),
      SEAT[1] - 12 * held + 14 * j(2) + 10 * sway(0.44, 0.4) - 22 * kick(a, 0.2, 0.5),
      SEAT[2] - 130 * held + 40 * sway(0.6, 0.5),
    ],
    {
      rx: -13 * held + 4 * j(3) + 10 * sway(0.5, 0.5) - 7 * kick(a, 0.22, 0.5),
      ry: 21 * held + 5 * j(4) - 13 * sway(0.62, 0.55) + 6 * kick(b, 0.24, 0.5),
      rz: -4 * held + 3 * j(5) - 7 * E.io(norm(s, ENDS - 1, 123)) + 9 * sway(0.56, 0.5) + 5 * kick(a, 0.25, 0.5),
      s: 1,
      along: 35,
      k:
        v < 0
          ? 0
          : -0.26 * Math.exp(-v / 0.045) +
            0.06 * Math.exp(-v / 0.16) * Math.sin(v * 60) -
            0.07 * Math.exp(-Math.max(0, a) / 0.05) * (a >= 0 ? 1 : 0),
    },
  );
};
export const poseAt = (t) => setAt(since(t));

const ROOTS = [
  [
    [252, 118, -30],
    [216, 110, -36],
  ],
  [
    [253, 92, -34],
    [208, 86, -40],
  ],
];

const things = (P, H) => {
  const G = {},
    put = (n, L, x) => {
      (G[n] ||= { P: [], H: [] })[L].push(x);
    };
  let f = 0,
    a = 0;
  for (const p of P) {
    const m = p.x < 320 ? 'L' : 'R',
      n = p.n;
    if (n === 'socket' || p.of === 'ring') put('ring' + m, 'P', p);
    else if (n === 'fist') put('arm' + f++, 'P', p);
    else if (n === 'gum' || n === 'jaw') put('jaw' + m, 'P', p);
    else if (n === 'pit' || n === 'holder') put('pit' + m, 'P', p);
    else if (n !== 'tv' && n !== 'screen') put('flesh', 'P', p);
  }
  for (const h of H) {
    const x = h.p[3][0],
      m = h.p[0][0] < 320 ? 'L' : 'R';
    if (h.g === 'loops') put((h.loop === 1 ? 'ring' : 'small') + m, 'H', h);
    else if (h.g === 'stub') put(Math.abs(x - 320) > 195 ? 'stub' + m : 'stay', 'H', h);
    else if (!h.g) put('arm' + a++, 'H', h);
  }
  return G;
};

const rooted = (G) => {
  (G.stay?.H || []).forEach((h) => {
    const left = h.p[0][0] < 320,
      R = ROOTS[Math.abs(h.p[3][0] - 320) > 150 ? 0 : 1].map(([x, y, z]) => [left ? x : 641 - x, y, z]);
    h.p = [R[0], R[1], h.p[2], h.p[3]];
  });
  for (let i = 0; i < 6; i++)
    for (const h of G['arm' + i]?.H || []) {
      const left = i % 2 === 0,
        q = h.p[0],
        j = i >> 1;
      h.p = [
        [left ? 254 : 387, 140 + 9 * j, -47],
        [lerp(q[0], left ? 200 : 441, 0.45), lerp(q[1], h.p[1][1], 0.15) - 6, -47],
        h.p[2],
        h.p[3],
      ];
    }
};

const HALL = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ P = vec3(636. + (a.x*2. - 1.)*1600., 200. + a.y*950., -150.); N = vec3(0., 0., 1.); C = vec4(P.xy, 0., 1.); }`,
  STORM = `
vec4 shade(){ vec2 g = (floor(C.xy/7.) + .5)*7., d = (g - uV1.xy)/1900.; float r = length(d), a = atan(d.y, d.x), n = h12(vec2(floor(a*9. + 40.), uV0.y)), m = h12(vec2(floor(a*31. + 90.), uV0.y + 3.)), v = uV0.x*(1.30 - 1.9*r) + (.20*n + .10*m)*uV0.x*step(.05, r);
  float t = v > 1.02 ? 1. : v > .80 ? .66 : v > .56 ? .38 : v > .34 ? .19 : v > .16 ? .07 : 0.; return vec4(mix(vec3(.03, .20, .46), mix(vec3(.55, .92, 1.), vec3(1.), .5*uV0.z), t)*t, 1.); }`;

async function build(S) {
  let here = heart(0),
    now = 0,
    tf = 0,
    eyes = null,
    taking = null;
  const [him, deep] = await Promise.all([giant(S), abyss(S)]),
    YELLOW = ink('yellow'),
    K2 = 2 * pt(BOXED),
    KEPT = {},
    left_ = { H: [] };

  const fallen = (n, s) => {
    const K_ = KEPT[n],
      [z, , vx, vy, vz, w] = OFF[n],
      l = lens(s),
      v = (s - z) * SIX,
      [cx, cy] = K_.c,
      a = w * v,
      c = Math.cos(a),
      k = Math.sin(a),
      h = here;
    let x = cx + vx * v,
      y = cy + vy * v + 525 * v * v,
      d = vz * v;
    if (y > 640 || 2 * d > l.eye[2] - 260) return null;
    const q = seen(l, [2 * x, 2 * y - 120, 2 * d]),
      e = [q[0] - h[0], q[1] - h[1]],
      r = Math.hypot(...e) || 1,
      R = 150;
    if (r < R) {
      const m = ((R * (0.64 + 0.36 * (r / R) ** 2) - r) * pt(q[2])) / 2 / r;
      x += e[0] * m;
      y += e[1] * m;
    }
    return {
      at: (p) => {
        const X = p[0] - cx,
          Y = p[1] - cy;
        return [x + X * c - Y * k, y + X * k + Y * c, (p[2] || 0) + d];
      },
      a,
      v,
    };
  };
  const shed = (P, H, s) => {
    const G = things(P, H),
      k = s < 30.8 ? 0.85 : s < 46.8 ? 0.03 : 0.85;
    const dim = (o, m) => (o >= 2 ? 2 + (o - 2) * m : (o || 0) * m);
    for (const p of P) p.own = dim(p.own, k);
    rooted(G);
    if (taking) {
      for (const n of taking) {
        const g = G[n];
        if (!g) continue;
        const all = [...g.P.map((p) => [p.x, p.y]), ...g.H.flatMap((h) => h.p)];
        KEPT[n] = {
          P: g.P.map((p) => ({ ...p })),
          H: g.H.map((h) => ({ ...h, p: h.p.map((q) => [...q]) })),
          c: [0, 1].map((i) => all.reduce((o, q) => o + q[i], 0) / all.length),
        };
      }
      return;
    }
    const off = new Set();
    for (const [n, [z]] of OFFS) if (s >= z && G[n]) for (const x of [...G[n].P, ...G[n].H]) off.add(x);
    const keep = (L) => {
      for (let i = L.length - 1; i >= 0; i--) if (off.has(L[i])) L.splice(i, 1);
    };
    keep(P);
    keep(H);
    for (const [n, [z]] of OFFS) {
      if (s < z || !KEPT[n]) continue;
      const a = fallen(n, s),
        b = a && (fallen(n, s + SH / SIX) || a);
      if (!a) continue;
      const white = a.v < 1 / 30 ? 3 : 1;
      for (const p of KEPT[n].P) {
        const q = a.at([p.x, p.y, p.z]),
          m = b.at([p.x, p.y, p.z]);
        P.push({
          ...p,
          own: dim(p.own, k / 0.85),
          x: q[0],
          y: q[1],
          z: q[2],
          r: (p.r || 0) + a.a,
          rx: (p.rx || 0) - (n === 'flesh' ? 1.5 * a.v : 0),
          tint: (p.tint || [1, 1, 1]).map((x) => x * white),
          to: [m[0] - q[0], m[1] - q[1], m[2] - q[2], b.a - a.a],
        });
      }
      for (const h of KEPT[n].H)
        H.push({ ...h, p: h.p.map((q) => a.at(q)), to: null, tint: (h.tint || [1, 1, 1]).map((x) => x * white) });
    }
    left_.H = H.filter((h) => h.g === 'stub' && !KEPT.stubL?.H.includes(h));
  };
  const past = await WAS.build(S, {
    him,
    deep,
    alone: true,
    here: () => here,
    lens: () => lens(now),
    face: (q, t) => faced(now, t),
    frame: () => null,
    gone: () => true,
    look: (q, look) => eyes || look,
    lid: (i, q, t) => (now < 31 && hash(Math.floor(t * 11) + i * 3.3) < (now < 15 ? 0.55 : 0.35) ? 1 : undefined),
    smokes: (i, q) => {
      const z = q - 216;
      return z >= OFF[['ringL', 'ringR', 'pitL', 'pitR'][i]][0]
        ? 0
        : z < 30.8
          ? 1
          : z < 46.8
            ? 0.12 + 0.6 * flashes(z)
            : 0.9;
    },
    off: (q) =>
      BLOWS.reduce(
        (o, [z, k, m]) => {
          const v = (q - 216 - z) * SIX;
          return v > 0 && v < 1.2 ? [o[0] - 26 * k * m * kick(v, 0.34, 0.5), o[1] - 20 * k * kick(v, 0.26, 0.55)] : o;
        },
        [7 * Math.sin((q - 216) * 0.31), 6 * Math.sin((q - 216) * 0.23 + 1)],
      ),
    hit: () => Math.min(1.4, jolts(now)),
    glass: () => false,
    parts: (P, H, W) => {
      W.length = 0;
      if (now >= THROUGH && !taking) P.length = H.length = 0;
      else shed(P, H, now);
    },
    light: (L) => {
      const own = L.front,
        k = E.io(norm(now, 122, 127)),
        f = flashes(now),
        v = (now - FIRE) * SIX,
        w = (now - THROUGH) * SIX,
        shot = v < 0 ? 0 : (0.7 + 2.2 * Math.exp(-v / 0.1)) * (1 - norm(now, 115, ENDS));
      LAST.shine(L, now);
      const more = [],
        q = BOLTS.findLast((o) => now >= o[0]),
        side = q ? (q[0] % 4 < 2 ? 1 : -1) : 1;
      if (f > 0.03)
        more.push(
          [318 + 150 * side, -60, -40, 0.9 * f, [0.55, 0.92, 1], 460],
          [318 - 210 * side, 150, -40, 0.8 * f, [0.62, 0.94, 1], 300],
        );
      if (shot > 0.01) more.push([430, 210, 330, 2.6 * shot, [1, 0.62, 0.92], 420]);
      if (w > 0 && w < 0.5) more.push([320, 60, 220, 3.2 * Math.exp(-w / 0.14), [1, 0.9, 0.95], 380]);
      if (k > 0) more.push(own[1].map((q, i) => (i === 3 ? q * k : q)));
      L.front = [...more, ...L.front].sort((a, b) => b[3] - a[3]).slice(0, 4);
      if (now >= THROUGH) broken.light(L, tf);
    },
    seen: () =>
      lerp(now < 31 ? 0.075 : now < 46.8 ? 0.012 : now < 77.6 ? 0.07 : 0.022, 0.45, E.io(norm(now, 118, 126))) *
        (now > DARK && now < FIRE ? 0.3 : 1) +
      0.09 * flashes(now) +
      (now >= FIRE && now < ENDS ? 0.1 : 0) +
      (now >= THROUGH ? 0.6 * Math.exp((-(now - THROUGH) * SIX) / 0.12) : 0),
    two: () => TWO(now),
    wide: 356,
    open: () => OPEN(now),
  });
  const [bloom, Q, fly, wings, beam] = await Promise.all([
      petals(S, { order: 49 }),
      souls(S, { n: 4, order: 50 }),
      friends(S, { n: 760, order: 46.6 }),
      friends(S, { n: 4, order: 35.5 }),
      ray(S, {
        says: [
          '> ',
          'DE',
          'FE',
          'NS',
          'E ',
          '= ',
          '99',
          'NU',
          'KE',
          'S ',
          'FL',
          'EE',
          'FI',
          'LE',
          ' 3',
          ' L',
          'OA',
          'D ',
          'YO',
          'U ',
          'ID',
          'IO',
          'T.',
        ],
        bits: 'DEFENSE9NUKESFLEEFILE3LOADEDYOUIDIOT',
        dot: 3,
        order: 27,
      }),
    ]),
    [glass, shell, set, green] = await Promise.all([
      splinters(S),
      casing(S, { at: [482, -272.3, 360, 423.9], tube: [TUBE[0], TUBE[1], 118, 92], rect: PARTS.tv[0] }),
      lone(S, { him, order: 19 }),
      spears(S, { n: 128, order: 46.4 }),
    ]);
  const fore = vox(S, { n: 8, order: 46, fresh: true }),
    arm = vox(S, { n: 12, order: 46.01 }),
    room = vox(S, { n: 44, order: 20.7 }),
    masts = vox(S, { n: 24, order: 18.9 }),
    near = cones(S, { n: 16, order: 35.4 }),
    far = cones(S, { n: 18, order: 20.9 }),
    storm = swarm(S, { n: 1, seg: 1, piece: HALL, shade: STORM, order: 18.5, blend: 'add', vis: false }),
    haze = smoke(S, { n: 96, order: 20.95 }),
    tails = ribbons(S, { n: 6, order: 45.8 }),
    rays = beams(S, { n: 150, order: 45.9 }),
    coil = beams(S, { n: 110, order: 46.02 }),
    stars = impacts(S, { n: 48, order: 47 }),
    marks = lines(S, { n: 8, order: 35.6 }),
    view = finder(S, { thin: true }),
    rated = rating(S, LAST.SMALL),
    life = lifebar(S),
    boss = bossbar(S);

  for (const [n, [z]] of OFFS) {
    now = z;
    here = heart(z);
    taking = [n];
    past.dom(WAS.when(216 + z), { chroma: 0 });
  }
  taking = null;
  now = 0;
  here = heart(0);
  set.ride(poseAt, when(THROUGH) - 0.02, when(END) + 0.1, { seed: 3 });
  const said = [
    written(
      S,
      [
        ['> import ', WHITE],
        ['Funnels & Cannon', YELLOW],
        [' // from Mettaton', [0.6, 0.6, 0.64]],
      ],
      K2,
      37,
      [9, 8, 17],
    ),
    written(
      S,
      [
        ['> ', WHITE],
        ['LIGHTS! ', YELLOW],
        ['CAMERA! ', YELLOW],
        ['FIRE!', YELLOW],
      ],
      K2,
      37,
      [2, 3, 3, 3],
    ),
  ];
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t),
        l = lens(s);
      tf = t;
      now = s;
      here = heart(s);
      const g0 = MTT.gunAt(s < 31 ? 0 : 2, s, l),
        e0 = seen(l, g0.at);
      eyes = s < 62 ? looks(e0[0], e0[1]).look : null;
      past.dom(WAS.when(216 + s), fx);
      const hit = jolts(s),
        G = [],
        M = [],
        B = [],
        R = [],
        A = [],
        I = [],
        F = [],
        Y = [],
        T = [],
        K = [],
        shine_ = armed(s);

      for (let g = 0; g < 6; g++) {
        const b = MTT.gunAt(g, s, l),
          n = MTT.gunAt(g, s + SH / SIX, l),
          f = MTT.FIRES.find((q) => q[1].includes(g) && s >= q[0] && s < q[0] + q[3]);
        b.to = MTT.less(n.at, b.at);
        b.white = f && (s - f[0]) * SIX < 1 / 30 ? 1 : 0;
        b.heat = (1.05 + (f ? 0.5 : 0)) * lerp(0.45, 1, shine_) + 0.5 * flashes(s);
        (b.at[2] < 40 ? B : G).push(b);
        const r = MTT.ribbonOf(g, s, l);
        if (r) R.push(r);
        if (!f) continue;
        const v = s - f[0],
          to = MTT.struckAt(f, s),
          d = l.eye[2] - to[2],
          w = E.out(clamp(v / 0.22)) * (1 - E.in(norm(v, f[3] - 0.7, f[3]))),
          wide = (8 + 7 * f[4]) * pt(d),
          q = Math.exp((-v * SIX) / 0.05);
        A.push({
          a: on(b, MTT.MUZZLE),
          b: to,
          w: [Math.min(wide * 0.72, 17) * w * (1 + 0.6 * q), wide * w * (1 + 0.9 * q)],
          white: q,
          c: [1, 0.6, 0.94],
          c2: PINK,
          dot: 2.6 * pt(d),
          run: 420,
        });
        if (v > 0.5 && v < f[3] - 0.4) {
          const k = Math.floor(t * 15 + g * 0.4),
            h = (j) => hash(k * 3.7 + g * 11.3 + j * 5.1) - 0.5;
          I.push({
            at: [to[0] + 40 * h(1), to[1] + 34 * h(2), to[2] + 74],
            r: 58 * (1 + 0.6 * h(3)) * pt(d),
            age: ((t * 15 + g * 0.4) % 1) / 15,
            c: PINK,
            dot: 3 * pt(d),
            rays: 0,
            seed: g,
          });
        }
      }

      for (const q of BOLTS) {
        const v = s - q[0],
          T_ = LASTS(q);
        if (v < 0 || v > T_) continue;
        const k = 1 - E.in(v / T_),
          seed = Math.floor(t * 30),
          W = (7.0 + 2.6 * q[3]) * (0.35 + 0.65 * k) * (1 + 0.8 * Math.exp((-v * SIX) / 0.03));
        for (const g of q[1]) {
          const a = on(MTT.gunAt(g, s, l), MTT.MUZZLE),
            b = q[2] || CROSS[g],
            o = { hash, white: 0.42, c: g % 2 ? [0.4, 0.88, 1] : [1, 0.5, 0.9], c2: g % 2 ? CYAN : PINK, dot: 2.6 };
          const m = mix3(a, b, 0.42 + 0.2 * hash(seed + g)),
            side = hash(seed * 1.7 + g) < 0.5 ? -1 : 1;
          A.push(
            ...bolt(a, b, { n: 8, wild: 52, w: W, seed: seed + g * 31, ...o }),
            ...bolt(m, add(m, [side * (90 + 90 * hash(seed + g * 3)), 150, 0]), {
              n: 4,
              wild: 26,
              w: W * 0.42,
              seed: seed + g * 57,
              ...o,
            }),
          );
        }
        if (q[2])
          for (const [i, p] of [...ARMS, [MTT.CHIN[0] - 60, 330, 90], [MTT.CHIN[0] + 70, 420, 90]].entries())
            A.push(
              ...bolt(add(q[2], [0, 60, 50]), p, {
                n: 7,
                wild: 60,
                w: W * 0.62,
                seed: seed + i * 41 + 9,
                hash,
                c: [0.62, 0.94, 1],
                c2: CYAN,
                dot: 2.6,
              }),
            );
      }
      for (const [i, q] of RAIN.entries()) {
        const v = s - q[0];
        if (v < 0 || v > DROPS) continue;
        const k = 1 - E.in(v / DROPS),
          seed = Math.floor(t * 30) + i * 13;
        A.push(
          ...bolt(on(MTT.gunAt(q[1], s, l), MTT.MUZZLE), q[2], {
            n: 8,
            wild: 44,
            w: 5.4 * (0.3 + 0.7 * k),
            seed,
            hash,
            white: 0.3,
            c: q[1] % 2 ? [0.4, 0.88, 1] : [1, 0.5, 0.9],
            c2: q[1] % 2 ? CYAN : PINK,
            dot: 2.2,
          }),
        );
      }

      for (const q of PULSES) {
        const v = s - q[1],
          p = aimedAt(q);
        if (s < q[0] || v > q[2]) continue;
        if (v < 0)
          for (const m of [-1, 1]) {
            const a = add(MOUTH, [m * 16, 0, 4]),
              b = through(l, p, 1.45),
              dx = b[0] - a[0],
              dy = b[1] - a[1],
              n = Math.hypot(dx, dy);
            T.push({
              a,
              b: add(b, [((-dy * WIDE) / n) * m * pt(FIGHT) * 1.2, ((dx * WIDE) / n) * m * pt(FIGHT) * 1.2, 0]),
              w: 3.2,
              c: warned((s - q[0]) * SIX + (m + 1) / 120),
              g: 0.95,
            });
          }
        else {
          const w = E.outs(clamp(v / 0.3)) * (1 - E.in(clamp((v - q[2] + 1) / 1)));
          Y.push({ a: MOUTH, c: through(l, p, 1.5), w: [24 * w, WIDE * w], to: E.out(clamp(v / 0.3)) });
        }
      }

      const C = [];
      if (s >= MTT.COMES && s < 124.5) {
        const b = MTT.armAt(s),
          n = MTT.armAt(s + SH / SIX),
          to = MTT.less(n.at, b.at),
          v = (s - FIRE) * SIX,
          k = load(s),
          ring = [86, 88, 90, 92, 94, 96, 98, 100, 102].findLast((q) => s >= q),
          new_ = ring && s < FIRE ? Math.exp((-(s - ring) * SIX) / 0.08) : 0;
        M.push(
          ...cannon(b, {
            slide: MTT.slid(s),
            open: MTT.opened(s),
            charge: MTT.charged(s),
            heat: 1.02 + 0.35 * k + 0.7 * new_ + (v >= 0 ? 0.8 : 0),
            white: v >= 0 && v < 1 / 30 ? 1 : 0,
          }).map((q) => ({ ...q, to })),
        );
        for (let g = 0; g < 6; g++) {
          if (s < INTO[g] || s >= DARK) continue;
          const u = E.io(norm(s, INTO[g], INTO[g] + 1.8)),
            N = 11,
            w = (2.0 + 1.3 * k + 2.6 * new_) * (0.85 + 0.3 * hash(Math.floor(t * 30) + g)),
            way = Array.from({ length: N + 1 }, (_, i) => MTT.spiral(g, s, (u * i) / N, BALL(s)));
          for (let i = 0; i < N; i++) {
            const q = (i / N) * u - ((s * 0.9 + g / 6) % 1),
              pulse = Math.exp(-(((q - Math.round(q)) / 0.11) ** 2));
            K.push({
              a: way[i],
              b: way[i + 1],
              w: [w * (1 + 0.9 * pulse) * lerp(0.8, 1.7, i / N), w * (1 + 0.9 * pulse) * lerp(0.8, 1.7, (i + 1) / N)],
              white: 0.85 * pulse,
              c: [1, 0.6, 0.94],
              c2: PINK,
              dot: 1.9,
              run: 640,
            });
          }
          const n = [0, 1, 2, 3, 4, 5].find((q) => MTT.PLACE[q] === (MTT.PLACE[g] + 1) % 6),
            [a, b] = [MTT.gunAt(g, s, l).at, MTT.gunAt(n, s, l).at],
            on_ = clamp(0.35 * k + new_ + (hash(Math.floor(t * 24) * 1.7 + g * 5.3) < 0.3 + 0.5 * k ? 0.6 : 0));
          if (s >= INTO[n] && on_ > 0.1)
            K.push(
              ...bolt(a, b, {
                n: 5,
                wild: 9 + 9 * k,
                w: 1.7 * on_,
                seed: Math.floor(t * 30) + g * 13,
                hash,
                c: g % 2 ? [0.62, 0.94, 1] : [1, 0.66, 0.95],
                c2: g % 2 ? CYAN : PINK,
                dot: 1.7,
              }),
            );
        }
        if (s > 87 && s < DARK) {
          const m = MTT.mouth(s, BALL(s)),
            d = l.eye[2] - m[2],
            tick = Math.floor(t * 30);
          F.push({
            k: 'ball',
            x: m[0],
            y: m[1],
            z: m[2] + 10,
            s: (2.8 + 9.4 * k + 2.4 * new_) * (0.9 + 0.2 * hash(tick)) * pt(d),
            r: tick * 1.3,
            m: 'neo',
            deep: 8,
            wild: 0.55,
          });
          for (let i = 0; i < 34; i++) {
            const q = s * 0.4 + hash(i * 7.7),
              u = q % 1,
              a = 6.283 * hash(i * 3.1 + Math.floor(q)) + 1.6 * u,
              r = 300 * (1 - u) ** 1.7 + 16,
              [x, y] = seen(l, m),
              p = place(l, x + r * Math.cos(a), y + r * 0.86 * Math.sin(a), d - 14);
            F.push({
              k: 'dot',
              x: p[0],
              y: p[1],
              z: p[2],
              s: (4 + 6 * u) * pt(d) * (0.4 + 0.6 * k),
              c: i % 3 ? PINK : WHITE,
            });
          }
        }
      }

      if (s >= HISRAY && s < THROUGH && (s < DARK || s >= FIRE)) {
        const m = clash(s),
          v = (s - HISRAY) * SIX,
          d = l.eye[2] - m[2],
          beat = 0.9 + 0.2 * hash(Math.floor(t * 30) + 5) + 0.5 * Math.exp(-v / 0.07);
        Y.push({
          a: MOUTH,
          c: m,
          w: [26, 58 * beat * pt(d) * lerp(1.15, 0.7, reach(s))],
          to: E.out(clamp(v / 0.05)),
          fray: 0.1,
        });
        if (s < FIRE)
          I.push({
            at: add(m, [0, 0, 20]),
            r: (96 + 50 * hash(Math.floor(t * 30) + 3)) * pt(d),
            age: 0.034,
            c: [0.5, 0.72, 0.97],
            dot: 2.6 * pt(d),
            rays: 0,
            seed: 3,
          });
      }
      if (s >= FIRE && s < ENDS) {
        const v = (s - FIRE) * SIX,
          a = MTT.mouth(s, -16),
          through_ = s >= THROUGH,
          b = through_ ? mix3(a, TUBE, 2.7) : clash(s),
          thin = 1 - E.in(norm(s, 115, ENDS)),
          beat = 0.92 + 0.16 * hash(Math.floor(t * 30) + 5),
          big = 1 + 0.35 * Math.exp(-v / 0.06) + (through_ ? 0.45 * Math.exp((-(s - THROUGH) * SIX) / 0.1) : 0),
          w0 = 50 * beat * thin * big,
          w1 = (through_ ? 190 : lerp(58, 118, reach(s))) * beat * thin * big;
        A.push({ a, b, w: [w0, w1], white: Math.exp(-v / 0.07), c: [1, 0.66, 0.95], c2: PINK, dot: 3.2, run: 1100 });
        if (!through_) {
          const d = l.eye[2] - b[2];
          I.push({
            at: add(b, [0, 0, 40]),
            r: (210 + 60 * hash(Math.floor(t * 30))) * pt(d),
            age: 0.034,
            c: PINK,
            dot: 3 * pt(d),
            rays: 0,
            seed: 5,
          });
        }
      }
      for (const [i, q] of SPRAY.entries()) {
        const v = (s - q.s0) * SIX;
        if (v < 0 || v > q.T || q.s0 > THROUGH - 0.4 || (q.s0 > DARK && q.s0 < FIRE)) continue;
        const m = clash(q.s0),
          [x, y, d] = seen(lens(q.s0), m),
          r = q.v * v * (1 - 0.7 * v),
          p = place(l, x + r * Math.cos(q.a), y + r * Math.sin(q.a) + 560 * v * v, d - 30),
          k = 1 - 0.5 * (v / q.T);
        if (q.ours) F.push({ k: 'dot', x: p[0], y: p[1], z: p[2], s: 10 * k * pt(d), c: i % 2 ? WHITE : PINK });
        else C.push({ x: p[0], y: p[1], z: p[2], s: 2.4 * k * pt(d), g: i, r: q.r + 6 * v, blue: 0.3 });
      }

      if (s >= THROUGH)
        for (let i = 0; i < 64; i++) {
          const v = (s - THROUGH - 0.045 * i) * SIX;
          if (v < 0 || v > 1.05) continue;
          const a = 6.283 * hash(i * 4.1),
            k = 260 + 560 * hash(i * 2.9);
          C.push({
            x: TUBE[0] + 110 * (hash(i) - 0.5) + k * Math.cos(a) * v,
            y: TUBE[1] + 20 - (180 + 260 * hash(i * 6.1)) * v + 1100 * v * v,
            z: 30 + 240 * v * hash(i * 8.3),
            s: (2.2 + 1.6 * hash(i * 5.5)) * (1 - norm(v, 0.85, 1.05)),
            g: i,
            r: a + 5 * v,
            blue: 0.25,
          });
        }

      const show = MTT.rig(s),
        six = dimmed(shine_),
        one = dimmed(s < FIRE ? 0.8 : 1);
      const glow =
        s > 86 && s < ENDS
          ? (s < FIRE ? 3.0 * load(s) * (0.8 + 0.4 * hash(Math.floor(t * 30))) : 2.6) * (s > DARK && s < FIRE ? 0 : 1)
          : 0;
      const lamp = glow > 0.02 ? [[MTT.mouth(s, 26), [glow, 0.32 * glow, 0.82 * glow], 190]] : [];
      fore.set(G, { ...six, lamps: [...six.lamps, ...lamp] });
      arm.set(M, { ...one, lamps: [...one.lamps, ...lamp] });
      room.set([...B, ...show.heads], six);
      masts.set(show.frame, {
        ...LAST.DIM,
        all: LAST.DIM.all.map(
          (v) =>
            v * (1 + 1.4 * kick((s - (HITS.findLast((o) => s >= o[0] && o[2] > 120)?.[0] ?? -9)) * SIX, 0.12, 0.3)),
        ),
      });
      near.set(show.near);
      far.set(show.far);
      tails.set(R);
      rays.set(A, t);
      coil.set(K, t);
      beam.set(Y, C, { time: t });
      marks.set(T);
      stars.set([
        ...I,
        ...HITS.map(([z, p, r, n, own], i) => ({
          at: p,
          r: r * pt(l.eye[2] - p[2]),
          age: (s - z) * SIX,
          c: own ? JADE : PINK,
          dot: 3 * pt(l.eye[2] - p[2]),
          rays: n,
          turn: hash(i),
          seed: i,
        })),
      ]);
      F.push(...flown(CHIPS, s, SIX), ...flown(SPITS, s, SIX, 1500));
      fly.set(F);
      green.set(s < 14 ? halves(s, l) : []);

      {
        const f = flashes(s),
          b = 0.24 * (norm(s, MTT.JUDGED, MTT.JUDGED + 1) - norm(s, 107, 108)),
          c = [0.25 + 0.42 * f + b, 0.26 + 0.62 * f + b, 0.3 + 0.7 * f + b],
          P = [];
        for (const [n, [z, [x, y], , , , , k]] of OFFS) {
          const v = (s - z) * SIX;
          if (v < 0 || v > 1.9) continue;
          P.push(
            ...plume(t, (at, h) => [2 * x + 70 * (h(6) - 0.5), 2 * y - 120 + 40 * (h(7) - 0.5), 30], {
              from: when(z),
              to: when(z + 7),
              rate: 13,
              big: 0.62 + 0.3 * k,
              up: 170,
              wide: 90,
              k: 0.62,
              c,
              hot: 0.9,
              seed: z,
            }),
          );
          if (/ring|small/.test(n))
            P.push(
              ...plume(
                t,
                (at) => {
                  const a = fallen(n, since(at)),
                    K_ = KEPT[n].c,
                    q = a && a.at([...K_, 0]);
                  return q ? [2 * q[0], 2 * q[1] - 120, 2 * q[2] - 20] : [0, 9999, 0];
                },
                { from: when(z), rate: 24, T: 0.7, big: 0.7, up: 40, wide: 30, k: 0.55, c, hot: 1, seed: z + 3 },
              ),
            );
        }
        haze.set(P);
      }

      if (s >= THROUGH) {
        const w = (s - THROUGH) * SIX,
          r = (s - AGAIN) * SIX,
          o = setAt(s),
          at = where(o, [0, 0, 8]),
          burns = 1 - E.io(norm(s, 115.4, ENDS));
        set.set(t, {
          soot: 0.18 + 0.1 * norm(s, ENDS, 126),
          glow: 0.1 + 0.5 * Math.exp(-w / 0.1) + 0.45 * Math.exp(-Math.max(0, r) / 0.12) * (r >= 0 ? 1 : 0),
          white: w < 1 / 60 ? 1 : 0,
          noise: {
            snow: clamp(0.75 * Math.exp(-w / 0.5) + 0.5 * Math.exp(-Math.max(0, r) / 0.2) * (r >= 0 ? 1 : 0) + 0.04),
            bars: hash(Math.floor(t * 20)) < 0.35 * Math.exp(-w / 0.6) ? 0.7 : 0,
          },
          face: {
            n: s < SEES ? 'spr_floweysideshock_0' : 'spr_floweypissed_0',
            x: (s < SEES ? 4 : 1.2) * (hash(Math.floor(t * 15)) - 0.5),
            y: (s < SEES ? 3 : 1) * (hash(Math.floor(t * 15) + 7) - 0.5) - 13 * kick((s - SEES) * SIX, 0.12, 0.3),
            far: 2.2 * Math.exp(-w / 0.4) + 1.6 * Math.exp(-Math.max(0, r) / 0.12) * (r >= 0 ? 1 : 0),
            torn: 7 * Math.exp(-w / 0.35) + 5 * Math.exp(-Math.max(0, r) / 0.12) * (r >= 0 ? 1 : 0),
          },
          smoke: 0.25 + 0.75 * norm(s, THROUGH, ENDS),
          smokeFrom: when(THROUGH),
          hot: burns,
          sparks: 1.4,
          rattle: clamp(burns * 0.8 + 1.2 * Math.exp(-Math.max(0, r) / 0.14) * (r >= 0 ? 1 : 0)),
          bits: [
            ...chips(t, when(THROUGH), at, [-620, -260, 900], { hard: 2, seed: 4, n: 40 }),
            ...chips(t, when(THROUGH + 1.6), at, [-500, -200, 500], { hard: 1.3, seed: 9, n: 26 }),
            ...chips(t, when(AGAIN), at, [-160, -420, 620], { hard: 1.5, seed: 14, n: 34 }),
            ...chips(t, when(124), at, [180, -260, 360], { hard: 0.8, seed: 21 }),
          ],
        });
      } else set.off();
      {
        const h = here,
          W = 1 - E.in(norm(s, 0.4, 2.6));
        wings.set(
          W <= 0
            ? []
            : [-1, 1].map((m) => {
                const D = m < 0 ? [97, 78, 94, 28] : [98, 78, 4, 28],
                  p = place(
                    l,
                    h[0] + (D[0] / 2 - D[2]) * WING * W + m * 9,
                    h[1] + (D[1] / 2 - D[3]) * WING,
                    FIGHT + 60,
                  );
                return {
                  k: m < 0 ? 'wing_l' : 'wing_r',
                  x: p[0],
                  y: p[1],
                  z: p[2],
                  s: WING * pt(FIGHT + 60),
                  sx: Math.max(0.05, W),
                  sy: 1,
                  m: 'neo',
                  deep: 13,
                  wild: 0.3,
                };
              }),
        );
      }
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
      fx.chroma += 0.005 * hit;

      {
        const h = here,
          v2 = [h[0] / 1280, h[1] / 720, 0.03, 0],
          [w, more] = whited(s),
          q = s < AFTER && STRUCK.findLast((o) => s >= o[0] - 1e-6),
          m = seen(l, AERIAL);
        fx.trip = [];
        if (q)
          fx.trip.push({
            frag: IMPACT,
            v0: [q[1], 1, 5 + q[1], q[2]],
            v1: [m[0] / 1280, m[1] / 720, 0.3, 90],
            v2: [...v2.slice(0, 3), 1],
          });
        if (w > 0 || more > 0) fx.trip.push({ frag: GLARE, v0: [w, more, 0, 0], v2 });
      }
      {
        const q = DRAWN.findLast((o) => s >= o[0] - 1e-6);
        if (q && s < COLOUR) {
          const m = seen(l, MTT.mouth(s)),
            h = here;
          fx.trip = [
            {
              frag: IMPACT,
              v0: [q[1], 1, DRAWN.indexOf(q), q[1] ? 0.2 : 0.34],
              v1: [m[0] / 1280, m[1] / 720, 0.24, 110],
              v2: [h[0] / 1280, h[1] / 720, 0.03, 0],
            },
          ];
        }
      }
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        blow = last(s);
      now = s;
      past.pose(WAS.when(216 + s), c, world);
      shift(c, l);
      if (blow) c.y += 12 * blow[1] * kick((s - blow[0]) * SIX, 0.2, 0.55);
      fore.shut(u);
      arm.shut(u);
      room.shut(u);
      masts.shut(u);
      green.shut();
      haze.show();
      fly.shut(u);
      wings.shut(u);
      {
        const f = behind(s),
          q = BOLTS.findLast((o) => s >= o[0]),
          p = q && q[2] ? AERIAL : q ? CROSS[q[1][0]] : AERIAL;
        storm.vis = f > 0.02;
        storm.v0 = [f, Math.floor(t * 30), q && q[3] > 2 ? 1 : 0, 0];
        storm.v1 = [p[0], p[1], 0, 0];
      }
      beam.shut(u);
      near.show();
      far.show();
      tails.show();
      rays.show();
      coil.show();
      stars.show();
      marks.show();
      const age = (s - THROUGH) * SIX;
      glass.show(age >= 0 ? { x: TUBE[0], y: TUBE[1], z: TUBE[2], age, face: FACE.card } : null);
      shell.show(age >= 0 ? age : null);
      if (age >= 0) set.show(t, u);
      else set.off();
      {
        const [x, y] = seen(l, MTT.TV),
          k = 1559.3 / l.eye[2];
        const there = (s < DARK || s >= COLOUR) && s < 126,
          open = 1 - E.in(norm(s, 124.4, 126));
        view.show(
          there ? { open, live: Math.floor(s / 4) % 2 === 0, at: [x, y, 138 * k, 112 * k], found: true } : null,
        );
        rated.show(there && s < 125 ? MTT.rated(s) : null, {
          gold: s >= THROUGH ? 1 : 0,
          up: s >= THROUGH ? Math.exp((-(s - THROUGH) * SIX) / 0.1) : 0,
        });
      }

      {
        const two = TWO(s),
          C = place(l, 640, 675 - lerp(27, 45, two), BOXED),
          G = pt(BOXED),
          x = C[0] - 336 * G,
          cut = Math.max(0, Math.floor((s - 6.4) * 14));
        said[0].show(Math.max(0, LINE1 - cut), x, C[1] - 19 * G * two, C[2] + 1);
        said[1].show(Math.max(0, LINE2 - Math.max(0, cut - 12)), x, C[1] + 21 * G * two, C[2] + 1);
      }

      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => (i === 0 || i === 2 ? petal(i, s, l, heart, spin(s)) : null)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);
      life.show(s >= DARK && s < COLOUR ? null : 1);
      {
        const q = [...STRUCK, ...DRAWN].findLast((o) => s >= o[0] - 1e-6),
          on = q && ((s >= STRUCK[0][0] && s < AFTER) || (s >= FIRE && s < COLOUR));
        boss.show(t, { hide: s >= DARK && s < FIRE, ink: on ? 1 + q[1] : 0 });
      }
    },
  };
}
export const F2A = [{ id: 'f2a', name: '终局 · 灯光镜头开火', t0: when(0), t1: when(END), build }];
