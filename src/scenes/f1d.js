import { SIX, bar, E, clamp, lerp, norm, hash, kick, springs } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { giant, FACE } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { ours as frame } from '../ui/ours.js';
import { friends, DRAWING } from '../ui/friends.js';
import { threads } from '../ui/threads.js';
import { silk } from '../ui/silk.js';
import { smoke } from '../ui/smoke.js';
import { lines } from '../ui/shots.js';
import { gun } from '../ui/guns.js';
import { blasts, glare } from '../ui/blasts.js';
import { order, prompt } from '../ui/prompt.js';
import { spears, shield, JADE } from '../ui/spears.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { wall, stones } from '../ui/earth.js';
import { bossbar } from '../ui/bossbar.js';
import * as WAS from './f1c.js';
import { bare } from './f1b.js';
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
  breath,
  HOME,
  petal,
  HERE,
  WHITE,
  ink,
  written,
  lifebar,
  looks,
  lamps,
  drummed,
} from './end.js';

export const START = 255,
  END = 112,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const TORN = 0,
  TYPED = [1.4, 2, 4, 4, 4, 6, 6.7],
  SENT = 8,
  GUARDS = 9.5,
  WIPED = 31,
  AGAIN = [34, 35, 56, 57, 61, 62, 66, 67, 70, 71, 73, 74, 82, 83, 88, 89, 94, 95, 97, 98],
  FLEES = 36,
  TYPES = [10, 37],
  ENTER = 43,
  BREAKS = 44,
  LEAVE = 48,
  CAUGHT = 50,
  SLAMMED = 52,
  PINNED = 100;

export const YANKS = AGAIN.filter((_, i) => i % 2 && i > 1).map((q) => q + 0.8);

const L0 = WAS.based(WAS.END),
  far = (s) =>
    s < FLEES + 0.5
      ? 0
      : s < LEAVE
        ? 3500 * E.io(norm(s, FLEES + 0.5, LEAVE + 1.6)) ** 1.15
        : 3500 * E.io(norm(LEAVE, FLEES + 0.5, LEAVE + 1.6)) ** 1.15 * (1 - norm(s, LEAVE, SLAMMED) ** 1.35);
const DRIFT = springs(
  [
    [0, [0, 0, 0]],
    [0.3, [0, 66, 330], 0.6, 1],
    [22, [0, 72, 280], 1.4, 1],
    [FLEES, [0, 60, 300], 0.5, 1],
    [LEAVE, [0, 44, 390], 0.34, 1],
    [64, [26, 40, 430], 2.0, 1],
    [80, [-22, 52, 360], 1.6, 1],
    [96, [0, 40, 450], 0.8, 1],
    [PINNED, [0, 46, 350], 0.36, 1],
  ].map(([q, ...r]) => [q * SIX, ...r]),
);
export const lens = (s) => ({
  eye: add(add(L0.eye, DRIFT(s * SIX)), [0, s < 30 ? WAS.follow(s + WAS.END) : 0, far(s)]),
  fov: 26,
  focus: REST + far(s),
});

const AIMED = [
    [58.6, [520, 538]],
    [66.8, HOME],
  ],
  rests = stays(
    AIMED.map(([z, to]) => [z - 4, to]),
    when,
  );
export const heart = (s) => {
  const k = E.io(norm(s, GUARDS - 3.5, GUARDS - 1)) * (1 - E.io(norm(s, BREAKS, BREAKS + 4))),
    b = breath(when(s)),
    p = rests(s);
  return [p[0] - k * b[0], p[1] - k * b[1]];
};
export const spin = (s) => WAS.spin(s + WAS.END);

const HISDOT = 3 * pt(REST - 420),
  HIGH = 50,
  NAILED = [640, -62, 96],
  above = (s) => {
    const d = DRIFT(s * SIX);
    return [640, L0.eye[1] + d[1] + ((HIGH - 360) * (L0.eye[2] + d[2] - 420)) / 1559.3, 420];
  };
export const framed = (s) => mix3(above(s), NAILED, E.in(norm(s, PINNED, PINNED + 0.7)));

const COMES = 7,
  BORN = -760;
export const SENTBACK = [
  [14, -100, [450, 330]],
  [16, -38, [850, 180]],
  [22, -140, [520, 560]],
  [26, -75, [790, 470]],
  [28, -20, [640, 90]],
  [32, -118, [430, 170]],
  [36, -62, [700, 340]],
].map(([z, a, hit], i) => ({ i, z, a: a * RAD, hit, back: 3, seed: i * 3.7 }));
export const PASSES = [
  [13, 150, 250],
  [13.6, 1130, 330],
  [15.4, 1010, 90],
  [17.6, 260, 100],
  [18.4, 1180, 560],
  [20.4, 90, 500],
  [21, 860, 60],
  [23.4, 1120, 200],
  [24.6, 180, 330],
  [27, 420, 70],
  [27.6, 1190, 440],
  [30, 110, 180],
  [31, 1050, 600],
  [33, 960, 70],
  [34, 200, 590],
  [36.5, 1170, 260],
  [38, 90, 400],
].map(([z, x, y], i) => ({ z, x, y, seed: i * 2.3 + 50 }));
const RADIUS = 62;

export const guard = (s) => {
  const n = SENTBACK.findIndex((b) => s < b.z + 0.5);
  if (n < 0) return SENTBACK.at(-1).a;
  if (n === 0) return SENTBACK[0].a - 2.2 * (1 - E.out(norm(s, GUARDS, GUARDS + 2.4)));
  const a = SENTBACK[n - 1],
    b = SENTBACK[n],
    d = Math.atan2(Math.sin(b.a - a.a), Math.cos(b.a - a.a));
  return a.a + d * E.io(norm(s, a.z + 0.5, Math.min(b.z - 0.5, a.z + 3.4)));
};

export const bombAt = (b, s) => {
  if (b.x !== undefined) {
    const u = (s - b.z + COMES) / COMES;
    if (u < 0) return null;
    const l = lens(Math.min(s, FLEES)),
      p = place(l, b.x, b.y, FIGHT),
      o = [640 + 40 * Math.cos(b.seed), 150 + 40 * Math.sin(b.seed), BORN],
      at = o.map((v, i) => v + (p[i] - v) * u);
    return at[2] > l.eye[2] - 210 ? null : { at, r: b.seed + 0.32 * s * (b.seed % 2 < 1 ? 1 : -1), k: 0 };
  }
  const h = heart(b.z),
    l = lens(b.z),
    c = place(l, h[0] + (RADIUS + 44) * Math.cos(b.a), h[1] + (RADIUS + 44) * Math.sin(b.a), FIGHT + 30),
    u = (s - b.z + COMES) / COMES;
  if (u < 0 || s >= b.z + b.back) return null;
  if (s < b.z) return { at: mix3([640, 150, BORN], c, u), r: b.seed + 0.3 * (s - b.z), k: 0 };
  const w = norm(s, b.z, b.z + b.back),
    e = [...b.hit, 90];
  return {
    at: add(mix3(c, e, w ** 0.85), [0, -90 * Math.sin(Math.PI * w), 0]),
    r: b.seed + 1.9 * (s - b.z) * (b.i % 2 ? 1 : -1),
    k: 1,
  };
};

const LONG = 82,
  WHITEN = 2 * DRAWING,
  unit = (v) => {
    const n = Math.hypot(...v);
    return v.map((x) => x / n);
  };

export const VOLLEY = [
  [10, 52],
  [40, 50],
  [75, 54],
  [105, 52],
  [140, 50],
  [170, 54],
  [200, 52],
  [232, 50],
  [308, 52],
  [340, 60],
].map(([a, hit], i) => {
  const c = Math.cos(a * RAD),
    n = Math.sin(a * RAD),
    late = hit > 52 ? 1.7 : hit - LEAVE;
  return {
    kind: 0,
    i,
    a,
    c,
    n,
    s0: BREAKS + 0.35 + 0.33 * [0, 5, 2, 7, 4, 9, 6, 1, 8, 3][i],
    hit,
    go: hit - Math.min(late, hit - LEAVE),
    tip: [640 + 222 * c, 318 + (n > 0.9 ? 176 : 282) * n, 40],
    from: unit([c, 0.85 * n, 0.36]),
    s: 4.4,
    cut: 28,
  };
});

export const RING = Array.from({ length: 12 }, (_, i) => {
  const a = (-75 + 30 * i + ([, , , , -7, -14, 14, 7][i] || 0)) * RAD,
    c = Math.cos(a),
    n = Math.sin(a),
    hit = i % 2 ? 78 : 76,
    up = n < -0.9;
  return {
    kind: 1,
    i,
    c,
    n,
    a,
    s0: 64 + 0.9 * i,
    hit,
    go: hit - 1.1,
    wait: [640 + 640 * c, 300 + 400 * n, 250],
    tip: up ? [640 + 300 * c, -52, 30] : [640 + 190 * c, 318 + 236 * n, 40],
    from: unit([c, 0.9 * n, 0.32]),
    s: 3.7,
    cut: 28,
  };
});

export const RISES = [
  [80, 505, 480],
  [80.25, 775, 470],
  [80.5, 416, 530],
  [86, 440, 420],
  [86.3, 850, 400],
  [92, 372, 300],
  [92.25, 915, 290],
].map(([hit, x, y], i) => ({
  kind: 2,
  i,
  hit,
  go: hit - 1.5,
  s0: hit - 1.5,
  tip: [x, y, 50],
  from: unit([(x - 640) / 620, 1, 0.32]),
  s: 4.1,
  cut: 28,
}));

export const LAST = {
    kind: 3,
    i: 0,
    hit: PINNED,
    go: PINNED - 1.2,
    s0: 95.4,
    from: unit([0.95, -0.07, 1]),
    s: 9.5,
    cut: 43,
  },
  DEEP = LAST.cut * LAST.s;

const BROKEN = [
  [-158, 130],
  [-112, 44],
  [-62, 40],
  [-14, 150],
  [38, 46],
  [96, 52],
  [150, 118],
];
const TREMBLES = [...YANKS, 52, PINNED];

export const spearAt = (o, s) => {
  if (s < o.s0) return null;
  const v = (s - o.hit) * SIX,
    born = (s - o.s0) * SIX,
    big = o.kind === 3,
    end = big ? add(framed(s), [0, 0, 6]) : o.tip,
    q = { white: born < DRAWING || (v >= 0 && v < WHITEN) ? 1 : 0 };
  if (v >= 0) {
    const w =
        (big ? 0.4 : 1) *
        TREMBLES.reduce(
          (a, z) => a + (s < z || z <= o.hit ? 0 : 0.007 * Math.exp((-(s - z) * SIX) / 0.05)),
          0.015 * Math.exp(-v / 0.07),
        ),
      k = Math.sin(v * 62 + o.i * 2) * w,
      side = unit([o.from[1], -o.from[0], 0.2]),
      dir = unit(o.from.map((x, j) => x + side[j] * k)),
      into = big ? clamp(v / 0.034) : 0;
    return {
      ...q,
      tip: end.map((x, j) => x - dir[j] * DEEP * into),
      from: dir,
      long: (o.kind === 2 ? 1.25 * LONG : big ? 175 : LONG) * o.s,
      s: o.s,
      cut: big ? o.cut * into : o.cut,
    };
  }
  const u = norm(s, o.go, o.hit);
  if (o.kind === 0) {
    const l0 = lens(Math.min(s, o.go)),
      at = (z) => {
        const R = 1.1 - 0.1 * E.outs(clamp(born / 0.16)) + 0.05 * Math.sin(s * 9 + o.i) * (s < o.go ? 0.25 : 0),
          T = place(z, 640 + 330 * o.c * R, 340 + 215 * o.n * R, 1350),
          B = place(z, 640 + 900 * o.c * R, 340 + 560 * o.n * R, 400);
        return [T, B];
      },
      [T, B] = at(l0),
      long0 = Math.hypot(...T.map((x, j) => B[j] - x)),
      ax = unit(T.map((x, j) => B[j] - x)),
      w = u ** 0.9,
      turn = E.io(norm(u, 0.02, 0.55)),
      dir = unit(mix3(ax, o.from, turn)),
      tip = mix3(T, end, w);
    return { ...q, tip, from: dir, long: lerp(long0, LONG * o.s, w), s: lerp(2.9, o.s, w), head: lerp(5, 1, turn) };
  }
  if (o.kind === 1) {
    const turns = (1 - E.outs(clamp(born / 0.2))) * 5.2 * (o.i % 2 ? 1 : -1),
      a = o.a + turns,
      back = 34 * E.io(norm(s, o.go - 1.6, o.go)),
      W = add(o.wait, [o.c * back, o.n * back, 0]),
      dir = unit(mix3([Math.cos(a), Math.sin(a), 0.1], o.from, u)),
      w = u ** 1.6,
      mid = LONG * o.s * 0.5 * (1 - w),
      tip = mix3(
        add(
          W,
          dir.map((x) => -x * mid),
        ),
        end,
        w,
      );
    return { ...q, tip, from: dir, long: LONG * o.s, s: o.s };
  }
  if (o.kind === 2) {
    const w = 1 - u ** 0.8,
      d = 620 * w;
    return { ...q, tip: end.map((x, j) => x + o.from[j] * d), from: o.from, long: LONG * o.s * 1.25, s: o.s };
  }
  const c = 1 - E.out(norm(s, o.s0, o.s0 + 2.6)),
    pull = 120 * E.io(norm(s, o.go - 1.5, o.go)),
    d = (900 * c + 640 + pull) * (1 - u ** 1.5);
  return { ...q, white: 0, tip: end.map((x, j) => x + o.from[j] * d), from: o.from, long: 175 * o.s, s: o.s };
};
export const SPEARS = [...VOLLEY, ...RING, ...RISES, LAST];

const flight = (o, s) => {
  const a = spearAt(o, s);
  if (!a || s <= o.go || (s - o.hit) * SIX > 2 * DRAWING) return a;
  return {
    ...a,
    was: (i) => {
      const z = s - (i * DRAWING) / SIX;
      if (z < o.go || z >= o.hit) return null;
      const { tip, from, long, s: big, head } = spearAt(o, z);
      return { tip, from, long, s: big, head };
    },
  };
};

const STARS = [
    ...SPEARS.map((o) => {
      const p = o.kind === 3 ? NAILED : o.tip;
      return [
        o.hit,
        [p[0] + 26 * o.from[0], p[1] + 26 * o.from[1], p[2] + 70],
        [112, 96, 108, 250][o.kind],
        [12, 10, 12, 18][o.kind],
      ];
    }),
  ],
  CHIPS = STARS.flatMap(([z, p, r], i) =>
    squares(z, p, r > 200 ? 40 : 11, {
      v: r > 200 ? 3000 : 1700,
      by: [0, -500, 300],
      c: [WHITE, JADE, JADE],
      big: r > 200 ? 6 : 4,
      seed: 90 + i,
      dot: 3 * pt(REST),
    }),
  );
const NEAR = [
    ...SENTBACK.map((b) => {
      const h = heart(b.z);
      return [b.z, [h[0] + (RADIUS + 14) * Math.cos(b.a), h[1] + (RADIUS + 14) * Math.sin(b.a)], 84, 9];
    }),
    [GUARDS, heart(GUARDS), 104, 0],
    [BREAKS, heart(BREAKS), 190, 16],
  ],
  NEARBY = NEAR.flatMap(([z, p, r], i) =>
    squares(z, place(lens(z), ...p, FIGHT - 10), r > 180 ? 40 : 9, {
      v: r > 180 ? 2100 : 900,
      by: [0, -200, 0],
      deep: 200,
      c: [WHITE, JADE],
      big: 3,
      seed: 190 + i,
      dot: 3 * pt(FIGHT),
    }),
  );

const BANGS = SENTBACK.map((b) => ({ s: b.z + b.back, x: b.hit[0], y: b.hit[1] }));
const moved = (s) => {
  const o = [0, 0];
  for (const b of BANGS) {
    const v = (s - b.s) * SIX;
    if (v < 0) continue;
    o[0] += (b.x < 640 ? 34 : -34) * kick(v, 0.42, 0.55);
    o[1] -= 15 * kick(v, 0.3, 0.6);
  }
  for (const z of [50, 52]) {
    const v = (s - z) * SIX;
    if (v > 0) o[1] += (z < SLAMMED ? 16 : 9) * kick(v, 0.16, 0.5);
  }
  for (const [i, z] of YANKS.entries()) {
    const v = (s - z) * SIX;
    if (v > 0 && v < 1)
      o[1] -= (15 - 0.6 * i) * (v < 0.06 ? E.out(v / 0.06) : Math.exp(-(v - 0.06) / 0.055) * Math.cos((v - 0.06) * 34));
  }
  return o;
};

const gap = (s) => (s < LEAVE ? lerp(11000, 3300, norm(s, FLEES + 2, LEAVE)) : 3300 * (1 - norm(s, LEAVE, SLAMMED)));
export const BLOWS = [...VOLLEY, ...RING, ...RISES]
  .map((o) => ({
    s: o.hit,
    x: o.tip[0] + 130 * o.from[0],
    y: o.tip[1] + 130 * o.from[1],
    k: o.kind === 0 && o.hit > 50 ? 1 : 0.6,
  }))
  .filter((b) => b.s >= SLAMMED)
  .concat(
    [
      { s: SLAMMED, x: 640, y: 318, k: 5, wide: 430 },
      { s: PINNED, x: 640, y: -60, k: 2, wide: 160 },
    ],
    YANKS.map((s, i) => ({ s: s + 0.7, x: 640 + 330 * (i % 2 ? 1 : -1), y: 120 + 90 * (i % 3), k: 0.8 })),
  )
  .sort((a, b) => a.s - b.s);
export const LUMPS = BLOWS.flatMap((b, j) =>
  Array.from({ length: Math.round(13 * b.k) }, (_, i) => {
    const h = (k) => hash(j * 37.7 + i * 5.3 + k * 1.9),
      a = 6.283 * h(0),
      v = lerp(160, 760, h(1));
    return {
      s0: b.s,
      x: b.x + (b.wide || 24) * Math.cos(a) * (0.8 + 0.3 * h(7)),
      y: b.y + (b.wide || 24) * 1.05 * Math.sin(a) * (0.8 + 0.3 * h(8)),
      v: [v * Math.cos(a), v * Math.sin(a) - 240, lerp(300, 2500, h(3) ** 1.6)],
      s: lerp(5, b.k > 1 ? 34 : 24, h(4) ** 2.4),
      r: 6 * h(5),
      w: 16 * (h(6) - 0.5),
      T: lerp(0.5, 1.15, h(2)),
      seed: j + i * 1.7,
    };
  }),
);

export const ROCKS = [
  [56, 160],
  [58.6],
  [61.4, -164],
  [64, 170],
  [66.8],
  [69, 164],
  [71.6, 160],
  [74.4, -166],
  [77.4, 168],
  [79.6, 162],
  [82.4, 160],
  [85, 164],
  [88.2, -162],
  [91, 164],
  [94, 162],
  [97, 160],
  [101.4, 166],
  [104, 174],
].map(([z, d], i) => {
  const n = AIMED.findIndex((q) => q[0] === z),
    T = n < 0 ? 5.5 : 5.8,
    from = n === 0 ? [1040, 20, -150] : [640 + 470 * Math.cos(i * 2.4), 260 + 380 * Math.sin(i * 2.4), -150],
    h = rests(n < 0 ? z : z - T),
    x = 0.72 * (from[0] - 640) + 640 - h[0],
    y = 0.72 * (from[1] - 360) + 360 - h[1],
    off = Math.hypot(x, y),
    a =
      n < 0
        ? off < 1.1 * Math.abs(d)
          ? x < 0
            ? Math.PI
            : 0
          : Math.atan2(y, x) + Math.sign(d) * (x < 0 ? 1 : -1) * Math.acos(Math.abs(d) / off)
        : Math.atan2(h[1] - AIMED[n][1][1], h[0] - AIMED[n][1][0]);
  return {
    i,
    z,
    T,
    from,
    a,
    to: n < 0 ? [h[0] + Math.abs(d) * Math.cos(a), h[1] + Math.abs(d) * Math.sin(a)] : h,
    s: n < 0 ? 40 + 14 * hash(i * 3.1) : 42,
  };
});
export const rockAt = (o, s) => {
  const u = (s - o.z + o.T) / o.T;
  if (u < 0) return null;
  const p = place(lens(o.z), ...o.to, FIGHT),
    at = o.from.map((v, i) => v + (p[i] - v) * u);
  at[1] += -120 * Math.sin(Math.PI * Math.min(1, u));
  if (u > 1) {
    const w = (u - 1) * o.T * SIX;
    at[0] += 1500 * w * Math.cos(o.a);
    at[1] += 1300 * w * Math.sin(o.a) + 2600 * w * w;
  }
  return at[2] > lens(s).eye[2] - 420 ? null : at;
};

const circle = (s, l) => {
  if (s < GUARDS || s >= BREAKS) return null;
  const [x, y] = heart(s),
    b = SENTBACK.findLast((o) => s >= o.z),
    v = b ? (s - b.z) * SIX : 9,
    jolt = 8 * Math.exp(-v / 0.07),
    px = pt(FIGHT + 6);
  return {
    at: place(l, x - jolt * Math.cos(b ? b.a : 0), y - jolt * Math.sin(b ? b.a : 0), FIGHT + 6),
    r: RADIUS * px,
    turn: guard(s),
    half: 0.74,
    thick: 21 * px,
    open: E.out(norm(s, GUARDS, GUARDS + 1.6)) * 1.06,
    there: E.outs(norm(s, GUARDS + 0.8, GUARDS + 2)),
    hard: v < WHITEN ? 1 : 0,
    px,
  };
};

const GREENS = 4,
  petalOf = (i, s, l) => {
    const home = petal(i, s, l, heart, spin(s));
    if (i === 1 || i === 3) return null;
    if (i !== GREENS || s < GUARDS - 2) return home;
    if (s >= GUARDS) return null;
    const v = E.io(norm(s, GUARDS - 2, GUARDS - 0.2)),
      h = heart(s);
    return {
      ...home,
      at: mix3(home.at, place(l, h[0], h[1] - RADIUS - 34, FIGHT - 20), v),
      k: home.k * (1 + 0.9 * v),
      white: 0.9 * E.in(norm(s, GUARDS - 0.8, GUARDS)),
    };
  };

export const TEARS = [37.6, 38.3, 37.1, 38.9, 38.0, 38.6];
const HERS = [
    [1, 1, 1],
    [0.84, 0.62, 1],
    [0.58, 0.13, 0.96],
  ],
  FRAYS = WAS.ROPES.flatMap((r, i) =>
    squares(TEARS[i], WAS.grip(TEARS[i] + WAS.END, r), 18, {
      v: 1700,
      by: [r.side * 300, -300, 200],
      c: HERS,
      big: 4,
      seed: 400 + i * 31,
      dot: 3 * pt(REST),
    }),
  );

const cracked = (s) => {
  const out = [];
  const p = add(framed(s), [0, 0, 5]),
    v = (s - PINNED) * SIX,
    u = E.out(clamp(v / 0.05));
  for (const [i, [a, d]] of BROKEN.entries()) {
    let q = p;
    for (let k = 1; k < 4; k++) {
      const b = (a + 34 * (hash(i * 3.1 + k) - 0.5)) * RAD,
        r = (d * u * k) / 3,
        e = [p[0] + r * Math.cos(b), p[1] + clamp(r * Math.sin(b), -46, 46), p[2]];
      out.push({ a: q, b: e, g: 3, w: k < 2 ? 2 : 1, c: WHITE });
      q = e;
    }
  }
  return out;
};

const STITCHES = [37.3, 38.4, 37.8, 38.7];

export async function build(S, own = {}) {
  const [him, deep, bloom, Q, fly, spear, earth, rubble, clouds] = await Promise.all([
    own.him || giant(S),
    own.deep || abyss(S),
    own.alone ? null : petals(S, { order: 34 }),
    own.alone ? null : souls(S, { order: 40 }),
    friends(S, { n: 420, order: 24 }),
    spears(S, { n: 48, order: 22 }),
    wall(S, { order: 1 }),
    stones(S, { n: 420, order: 23 }),
    blasts(S, { n: 16, order: 20.5 }),
  ]);
  const web = silk(S, { n: 3600, order: 20 }),
    ring = threads(S, { n: 60, order: 21.5 }),
    guards = shield(S, { order: 35 }),
    stars = impacts(S, { n: 64, order: 35.2 }),
    red = lines(S, { n: 8, order: 19 }),
    box = frame(S, { order: 36 }),
    haze = smoke(S, { n: 340, order: 19.4 }),
    life = own.alone ? null : lifebar(S),
    boss = own.alone ? null : bossbar(S),
    K2 = 2 * pt(BOXED),
    GRASS = ink('green'),
    said = [
      written(
        S,
        [
          ['> import ', WHITE],
          ['Magic Spear', GRASS],
          [' // from Undyne', [0.6, 0.6, 0.64]],
        ],
        K2,
        37,
        [9, 4, 15],
      ),
      written(
        S,
        [
          ['> ', WHITE],
          ["YOU WON'T GET AWAY!", WHITE],
        ],
        K2,
        37,
        [2, 7],
      ),
    ];
  const o = { w: 700, h: 72 * pt(REST - 420) + 52, dot: HISDOT },
    his = prompt(S, { ...o, order: 20.3 }),
    bombs = order(S, ['NUKES = 99'], [[3, 5, 6, 7, 8, 9, 10]]),
    flees = order(S, ['FLEE'.repeat(AGAIN.length / 2)], [AGAIN.map((_, i) => 2 * i + 2)]),
    wide = (what, n) => ((n ? what.at[n - 1][2] : 0) + 26) * HISDOT + 52;
  box.p.fresh = ring.p.fresh = fly.p.fresh = guards.p.fresh = true;
  let tf = 0;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        w = s + WAS.END,
        l = own.lens ? own.lens(s) : lens(s),
        drum = own.drum ? own.drum(s) : drummed(s),
        tick = Math.floor(t * 30),
        here = own.here ? own.here() : heart(s),
        off = own.off ? add(moved(s), own.off(s)) : moved(s),
        blow = HARD.findLast((q) => s >= q[0]) || [-9, 0],
        hit = own.hit ? own.hit(s) : blow[1] * Math.exp(-((s - blow[0]) * SIX) / 0.11),
        { h, look } = looks(...here),
        W = [],
        A = [],
        T = [],
        front = [],
        shut = [0, 1, 2, 3, 4, 5],
        hurt = BANGS.some((b) => s >= b.s && s < b.s + 2.4) || (s >= CAUGHT && s < SLAMMED + 3);
      const how = (g, i, p) => {
          const a = bare(g, i, p) ? WAS.tied(w, shut, g, i, p) : null,
            b = a && own.how?.(g, i, p, s);
          return b
            ? {
                ...a,
                ...b,
                dx: (a.dx || 0) + (b.dx || 0),
                dy: (a.dy || 0) + (b.dy || 0),
                dr: (a.dr || 0) + (b.dr || 0),
                s: (a.s ?? 1) * (b.s ?? 1),
              }
            : a;
        },
        [P, H] = body(own.clock?.(s, t) ?? t, {
          how,
          creep: own.creep?.(s) ?? 1,
          wild: own.wild?.(s) ?? (s > PINNED ? 0.5 : 1.2 + 0.9 * drum),
          jolt: [(hash(tick) - 0.5) * 12 * hit, 5 * drum + 6 * hit],
          look: own.look?.(s, look) ?? look,
          lid: (i) => own.lid?.(i, s, t) ?? (i === 19 ? 0 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.06 ? 1 : 3),
        });
      WAS.charred(w, P);
      WAS.torn(w, H);
      WAS.carried(w, P, H);
      for (const q of WAS.HANDS) gun(WAS.handAt(q, w, own.creep?.(s) ?? 1), t, { P, H, lines: T, front });
      if (s < 45) WAS.strands(w, t, W, A, { late: (i) => (s - TEARS[i]) * SIX, push: far(s) });
      for (const p of P) {
        p.x += off[0] / 2;
        p.y += off[1] / 2;
      }
      for (const p of H) p.p = p.p.map(([x, y, z]) => [x + off[0] / 2, y + off[1] / 2, z]);
      for (const q of W) {
        q.a = add(q.a, [off[0], off[1], 44]);
        q.b = add(q.b, [off[0], off[1], 44]);
      }
      if (s < FLEES + 3) WAS.hangers(w, l, W, A, E.in(norm(s, FLEES - 0.6, FLEES + 2.6)));
      {
        const at = (z) => {
            const q = z - WAS.END;
            return own.off ? add(moved(q), own.off(q)) : moved(q);
          },
          left = (i) => own.smokes?.(i, s) ?? 1;
        WAS.sewn(w, t, P, W, A, (i) => (s - STITCHES[i]) * SIX);
        haze.set(WAS.fumes(t, at, left));
        A.push(...WAS.embers(w, at, left));
      }

      for (const b of [...PASSES, ...SENTBACK]) {
        const q = bombAt(b, s);
        if (!q) continue;
        const n = bombAt(b, s + SH / SIX) || q,
          to = [(n.at[0] - q.at[0]) / 2, (n.at[1] - q.at[1]) / 2, (n.at[2] - q.at[2]) / 2, n.r - q.r],
          [x, y, z] = [q.at[0] / 2, (q.at[1] + 120) / 2, q.at[2] / 2],
          k = 0.105;
        P.push({
          n: 'bomb',
          f: 1,
          x,
          y,
          z,
          s: (k * 260) / 78,
          r: q.r,
          own: 3.15,
          tint: q.k ? [0.42, 1.75, 0.7] : undefined,
          to,
        });
        P.push({
          n: 'mark',
          f: 0,
          x: x - 34 * k * Math.sin(q.r),
          y: y + 34 * k * Math.cos(q.r),
          z: z + 0.6 + 8 * k,
          s: 4.1 * k,
          r: q.r,
          own: 3.3,
          to,
        });
      }
      clouds.set(
        BANGS.flatMap((b, i) =>
          [0, 1].map((down) => ({
            x: b.x + off[0],
            y: b.y + off[1] + 6 - 26 * down,
            z: 150 + 8 * down,
            s: 2.1 - 0.5 * down,
            age: (s - b.s) * SIX * (1.9 + 0.3 * down),
            flip: (i + down) % 2 ? 1 : -1,
            bri: 1,
            down,
          })),
        ).filter((b) => b.age >= 0 && b.age < 1.4),
      );
      for (const b of BANGS) {
        const g = glare((s - b.s) * SIX * 1.6);
        if (g > 0.03) front.push([b.x / 2, (b.y + 120) / 2 - 20, 170, 1.7 * g, [1, 0.56, 0.22], 200]);
      }

      spear.set(
        SPEARS.filter((q) => !own.gone?.(q, s))
          .map((q) => flight(q, s))
          .filter(Boolean),
      );
      const R = [];
      for (const b of LUMPS) {
        const v = (s - b.s0) * SIX;
        if (v < 0 || v > b.T) continue;
        const z = 10 + b.v[2] * v;
        if (z > l.eye[2] - 640) continue;
        R.push({
          x: b.x + b.v[0] * v,
          y: b.y + b.v[1] * v + 700 * v * v,
          z,
          s: b.s,
          r: b.r + b.w * v,
          seed: b.seed,
          bri: 1.0,
          to: [b.v[0] * SH, (b.v[1] + 1400 * v) * SH, b.v[2] * SH],
        });
      }
      for (const b of ROCKS) {
        const p = rockAt(b, s);
        if (!p) continue;
        const n = rockAt(b, s + SH / SIX) || p;
        R.push({
          x: p[0],
          y: p[1],
          z: p[2],
          s: b.s,
          r: b.i + 0.35 * s * (b.i % 2 ? 1 : -1),
          seed: b.i * 2.9 + 1,
          bri: 1.05,
          to: n.map((v, j) => v - p[j]),
        });
      }
      if (own.rubble) R.push(...own.rubble(s));
      rubble.set(R);
      A.push(...flown([...CHIPS, ...NEARBY, ...FRAYS], s, SIX));
      stars.set([
        ...STARS.map(([z, p, r, rays], i) => ({
          at: p,
          r: r * pt(l.eye[2] - p[2]),
          age: (s - z) * SIX,
          c: JADE,
          dot: 3 * pt(l.eye[2] - p[2]),
          rays,
          turn: hash(i),
          seed: i,
        })),
        ...NEAR.map(([z, p, r, rays], i) => ({
          at: place(l, ...p, FIGHT - 8),
          r: r * pt(FIGHT),
          age: (s - z) * SIX,
          c: JADE,
          dot: 3 * pt(FIGHT),
          rays,
          turn: hash(i),
          seed: 50 + i,
        })),
      ]);
      {
        const z = SPEARS.findLast((o) => s >= o.hit),
          v = z ? (s - z.hit) * SIX : 9;
        if (v < 0.6)
          front.push([
            (z.kind === 3 ? NAILED[0] : z.tip[0]) / 2,
            ((z.kind === 3 ? NAILED[1] : z.tip[1]) + 120) / 2,
            150,
            2.1 * Math.exp(-v / 0.16),
            [0.14, 1, 0.45],
            240,
          ]);
      }
      const face =
          own.face?.(s, t) ??
          (s >= PINNED ? 29 : hurt ? FACE.f_hurt0 : s >= FLEES - 1 && s < CAUGHT ? 30 : 61 + (Math.floor(t * 9) % 6)),
        L_ = lamps(t, h, { drum, hit, face, late: face });
      L_.front = [...L_.front, ...(own.front?.(s) || []), ...front.sort((a, b) => b[3] - a[3])].slice(0, 4);
      own.parts?.(P, H, W, s);
      own.light?.(L_, s);
      him.set(P, H.filter(there), L_);
      web.set(W);
      ring.set(s < PINNED || (own.glass && !own.glass(s)) ? [] : cracked(s));
      red.set(T);
      fly.set(A);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = own.lens ? own.lens(s) : lens(s),
        u = clamp((t - tf) / SH + 0.5),
        two = own.two ? own.two(s) : 0,
        tag = E.io(norm(s, 58, 61)),
        B = { ...HERE, w: lerp(lerp(HERE.w, 190, tag), own.wide || 336, two), h: lerp(HERE.h, 45, two) };
      B.y = 675 - B.h;
      B.w *= own.open?.(s) ?? 1;
      const C = place(l, B.x, B.y, BOXED),
        G = pt(BOXED),
        blow = HARD.findLast((q) => s >= q[0]);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      if (blow && !own.alone) c.y += 13 * blow[1] * kick((s - blow[0]) * SIX, 0.2, 0.55);
      him.shut(u);
      haze.show();
      fly.shut(u);
      spear.shut(u);
      rubble.shut(u);
      red.show();
      web.show();
      ring.show();
      stars.show();
      guards.set(circle(s, l));
      deep.set({
        red: 0.62,
        at: [640, 420],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t - 5 * E.in(norm(s, FLEES, LEAVE)) + 26 * norm(s, LEAVE, SLAMMED) ** 1.4,
        full: 0.5,
      });
      {
        const g = gap(s),
          ran = clamp(
            0.62 * E.out(norm(s, SLAMMED, SLAMMED + 1)) +
              [60, 76, 78, 86, 92, PINNED].reduce((a, z) => a + 0.075 * E.out(norm(s, z, z + 0.6)), 0),
          );
        earth.show({
          at: [640, 300],
          z: -230 - g,
          seen: s < FLEES + 2 ? 0 : (0.8 * (own.seen ? own.seen(s) : 1)) / (1 + (g / 1000) ** 2),
          there: clamp(1.5 / (1 + (g / 1300) ** 2)),
          wide: 1050,
          hole: { at: [640, 322], r: 440, deep: E.out(norm(s, SLAMMED, SLAMMED + 0.5)), ran },
        });
      }
      if (!own.alone) {
        bloom.set(
          [0, 1, 2, 3, 4, 5].map((i) => petalOf(i, s, l)),
          { clock: t - 320 },
        );
        bloom.show(c);
        Q.set(
          [{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }],
          c,
        );
      }

      {
        const run = s >= AGAIN[0],
          what = run ? flees : bombs,
          K = run ? AGAIN : TYPED,
          n = run ? K.filter((q) => s >= q - 1e-6).length : s < WIPED ? K.filter((q) => s >= q - 1e-6).length : 0,
          last_ = K.findLast((q) => s >= q) ?? TORN,
          v = (s - last_) * SIX,
          before = Math.max(0, K.filter((q) => q < last_ - 1e-6).length),
          W0 =
            s >= WIPED && !run
              ? 230
              : lerp(Math.max(230, wide(what, before)), Math.max(230, wide(what, n)), E.outs(norm(s - last_, 0, 0.6))),
          sent = [SENT, FLEES, ...YANKS, PINNED].findLast((q) => s >= q) ?? -99,
          white =
            0.8 * Math.exp((-(s - sent) * SIX) / 0.05) + (s >= WIPED ? 0.8 * Math.exp((-(s - WIPED) * SIX) / 0.06) : 0),
          [x, y, z] = framed(s),
          free = 1 - E.in(norm(s, PINNED, PINNED + 0.7)),
          at = {
            what,
            n,
            x: x + free * off_(s)[0],
            y: y + free * off_(s)[1],
            z,
            wide: W0,
            open: E.out(clamp((s - TORN) / 0.8)),
            hard: Math.exp(-v / 0.05),
            time: t,
            cursor: s < PINNED ? 1 : 0,
            age: v,
            white,
            apart: 0.7 + 2.4 * Math.exp(-v / 0.05),
            torn:
              0.5 * Math.exp(-v / 0.06) +
              0.7 * Math.exp((-Math.max(0, s - WIPED) * SIX) / 0.12) * (s >= WIPED ? 1 : 0) +
              (s >= PINNED ? 0.5 * Math.exp((-(s - PINNED) * SIX) / 0.2) : 0),
            left: 1,
            red: 0.4,
          },
          else_ = own.frame ? own.frame(s) : {};
        his.show(else_ && { ...at, ...else_, torn: at.torn + (else_.torn || 0) });
      }
      box.set(B.w > 12 ? { x: C[0], y: C[1], z: C[2], w: B.w * G, h: B.h * G, dot: 1.5, line: 4 } : null);
      box.show();
      life?.show(1);
      boss?.show(t);
      {
        const x = C[0] - (B.w - 20) * G,
          cut = [Math.max(0, Math.floor((s - 34.4) * 14)), Math.max(0, Math.floor((s - 107.5) * 5))],
          n = [Math.min(28, 1 + Math.floor((s - TYPES[0]) * 2.0)), Math.min(9, 1 + Math.floor((s - TYPES[1]) * 1.6))],
          y = [-19 * G * two, 21 * G * two];
        said[0].show(s < TYPES[0] ? 0 : Math.max(0, n[0] - cut[0]), x, C[1] + y[0], C[2] + 1);
        said[1].show(s < TYPES[1] ? 0 : Math.max(0, n[1] - cut[1]), x, C[1] + y[1], C[2] + 1);
      }
    },
  };
}

const there = (h) => !(h.out < 0.003),
  off_ = moved,
  HARD = [
    [0, 0.5],
    [SENT, 0.4],
    ...SENTBACK.map((b) => [b.z, 0.35]),
    ...BANGS.map((b) => [b.s, 0.6]),
    [FLEES, 0.4],
    [BREAKS, 0.5],
    [CAUGHT, 0.5],
    [SLAMMED, 1.4],
    [54, 0.6],
    [60, 0.7],
    [76, 0.7],
    [78, 0.8],
    [80, 0.6],
    [86, 0.8],
    [92, 0.8],
    [PINNED, 1.2],
  ].sort((a, b) => a[0] - b[0]);
export const F1D = [{ id: 'f1d', name: '终局 · 矛', t0: when(0), t1: when(END), build }];
