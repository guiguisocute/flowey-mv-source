import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { aim } from '../ui/lake.js';
import { bossbar } from '../ui/bossbar.js';
import { MILLED } from './life.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { where, chips } from '../ui/lone.js';
import { ours } from '../ui/ours.js';
import { friends, DRAWING, drawing } from '../ui/friends.js';
import { squares, flown } from '../ui/impact.js';
import { blades, halos, head, eye, CYAN, PALE } from '../ui/skulls.js';
import { IMPACT, GLARE } from '../ui/show.js';

import * as LAST from './f2b.js';
import {
  SH,
  HOME,
  stays,
  mix3,
  add,
  FIGHT,
  BOXED,
  place,
  pt,
  seen,
  shifted,
  shift,
  petal,
  WHITE,
  ink,
  colour,
  written,
  lifebar,
} from './end.js';

export const START = 278,
  END = 64,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const TYPES = [0.8, 14.8],
  TYPED = 1.75,
  PETAL = 5,
  OPENS = 9.4,
  DARK = 12,
  LIGHT = 14,
  COME = [16, 18, 20, 22],
  SNAPS = [24, 26, 28],
  BLACK = 30,
  ALL = 32,
  STOPS = 54,
  LEAVE = 55;

export const STROKES = [
  [ALL, 0.024],
  [38, 0.041],
  [44, 0.059],
  [48, 0.077],
  [50, 0.1012],
];

export const TEARS = [33, 35.4, 38, 41.2, 44, 48.2];
const BARS_ = [
  [5, 1],
  [4, 1],
  [1, 2],
  [3, 2],
  [2, 2],
  [0, 2],
];
const dark = (s) => (s >= DARK && s < LIGHT) || (s >= BLACK && s < ALL),
  mills = (s) => s >= ALL && s < STOPS;

const FAR = 1650;

export const CORE = [640, 330, -60];
const HUBY = 300,
  TILTS = [
    [ALL, -2.6],
    [38, 2.2],
    [44, -3],
    [48, 2.6],
    [50, -2],
    [STOPS, 0],
  ];
export const lens = (s) => {
  if (s < DARK) return LAST.lens(LAST.END + s);
  const u = E.io(norm(s, STOPS + 1, END)),
    near = STROKES.reduce((a, [z]) => a - 6 * E.outs(norm(s, z, z + 1.2)), FAR),
    d = lerp(near, 1290, u),
    y = lerp(HUBY - 26 * (1 - E.io(norm(s, BLACK, ALL))), 322, u),
    roll = TILTS.reduce((a, [z, v]) => lerp(a, v, E.outs(norm(s, z, z + 2))), 0);
  return shifted(CORE, [640, y], d, 0, 0, roll);
};
const STILL = lens(LIGHT);
export const MID = seen(STILL, CORE).slice(0, 2);

const RX = 566,
  RY = 330,
  LEAN = (42 * Math.PI) / 180,
  e2 = [0, Math.sin(LEAN), Math.cos(LEAN)],
  on = (a, k = 1) => [
    CORE[0] + k * RX * Math.cos(a),
    CORE[1] + k * RY * Math.sin(a) * e2[1],
    CORE[2] + k * RY * Math.sin(a) * e2[2],
  ],
  N = 720;
const LONG = (() => {
  const L = [0];
  let p = seen(STILL, on(0));
  for (let i = 1; i <= N; i++) {
    const q = seen(STILL, on((i / N) * 2 * Math.PI));
    L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
    p = q;
  }
  return L;
})();
export const AROUND = LONG[N],
  angle = (u) => {
    const w = (((u % 1) + 1) % 1) * AROUND;
    let a = 0,
      b = N;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (LONG[m] <= w) a = m;
      else b = m;
    }
    return ((a + (w - LONG[a]) / (LONG[b] - LONG[a])) / N) * 2 * Math.PI;
  };

const FOOT = LONG[N / 4] / AROUND;

export const speed = (s) =>
  s < ALL
    ? 0
    : STROKES.reduce((v, [z, w], i) => v + (w - (i ? STROKES[i - 1][1] : 0)) * E.outs(norm(s, z, z + 1.4)), 0) *
      (s < STOPS ? 1 : Math.exp(-(s - STOPS) / 0.8));
const DRAG = [
    [ALL, 0],
    [36, 0.1],
    [40, 0.42],
    [44, 0.8],
    [49, 1],
  ],
  drag = (s) => {
    const i = DRAG.findLastIndex((q) => s >= q[0]),
      a = DRAG[Math.max(0, i)],
      b = DRAG[Math.min(DRAG.length - 1, i + 1)];
    return b === a ? a[1] : lerp(a[1], b[1], clamp((s - a[0]) / (b[0] - a[0])));
  };
const STEP = 0.05,
  SUM = (() => {
    const A = [0],
      B = [0];
    for (let i = 0; i * STEP < END + 8 - ALL; i++) {
      const s = ALL + (i + 0.5) * STEP;
      A.push(A[i] + speed(s) * STEP);
      B.push(B[i] + speed(s) * drag(s) * STEP);
    }
    return [A, B];
  })(),
  summed = (L, s) => {
    const u = clamp((s - ALL) / STEP, 0, L.length - 1.001),
      i = Math.floor(u);
    return lerp(L[i], L[i + 1], u - i);
  };
export const turn = (s) => summed(SUM[0], s);
const FROM_ = summed(SUM[1], STOPS),
  SETTLES = 5;

export const whirl = (s) => {
  if (s < STOPS) return 2 * Math.PI * summed(SUM[1], s);
  const u = clamp((s - STOPS) / SETTLES),
    m = STROKES.at(-1)[1] * SETTLES,
    a = u * u;
  return (
    2 * Math.PI * ((2 * u * a - 3 * a + 1) * FROM_ + (u * a - 2 * a + u) * m + (3 * a - 2 * u * a)) -
    0.05 *
      Math.sin(Math.max(0, s - STOPS - SETTLES) * 1.6) *
      Math.exp(-Math.max(0, s - STOPS - SETTLES) / 2) *
      (s > STOPS + SETTLES ? 1 : 0)
  );
};

export const MANY = 12,
  S_ = 3.06;
const PAST = 27;

const TIGHT = [
    [ALL, 0.035],
    [38, 0.055],
    [44, 0.055],
    [48, 0.04],
    [50, 0.03],
  ],
  width = (s) =>
    1.1 -
    SNAPS.reduce((o, q) => o + 0.0333 * E.outs(norm(s, q, q + 0.8)), 0) -
    TIGHT.reduce((o, [q, v]) => o + v * E.outs(norm(s, q, q + 1.6)), 0);

export const headAt = (i, s) => {
  const z = COME[i % 4],
    u = norm(s, z - 2.2, z);
  if (s < z - 2.2) return null;
  const a = angle(FOOT + (i + 0.5) / MANY + turn(s)),
    p = on(a),
    gone = s > LEAVE + 0.14 * i ? s - LEAVE - 0.14 * i : 0;
  if (gone > 6) return null;
  let k = width(s) + 1.5 * (1 - E.out(u)) - 0.05 * kick((s - z) * SIX, 0.22, 0.4) + 0.045 * gone ** 2.2;
  for (const [q] of STROKES) {
    const v = (s - q) * SIX;
    if (v > 0) k += 0.06 * kick(v, 0.16, 0.6);
  }
  if (mills(s)) k += 0.02 * (hash(i * 3.1 + Math.floor(s * 2.4)) - 0.5);
  const at = CORE.map((v, j) => v + (p[j] - v) * k),
    side = [-Math.sin(a), e2[1] * Math.cos(a), e2[2] * Math.cos(a)],
    aim = CORE.map((v, j) => v + side[j] * PAST),
    w = (1 - E.outs(u)) * 3.7 * (i % 2 ? 1 : -1),
    d = aim.map((v, j) => v - at[j]),
    x = d[0],
    y = d[1] * e2[1] + d[2] * e2[2],
    c = Math.cos(w),
    n = Math.sin(w),
    X = x * c - y * n,
    Y = x * n + y * c;
  return { at, to: [at[0] + X, at[1] + Y * e2[1], at[2] + Y * e2[2]], there: s >= z, a };
};

const WIDE = 25,
  BEYOND = 124;
export const columnAt = (i, s) => {
  if (s < ALL || s > STOPS + 0.5) return null;
  const v = s - ALL,
    h = headAt(i, s),
    { mouth, dir } = head(h.at, h.to, 1, S_),
    long = Math.hypot(...CORE.map((x, j) => x - mouth[j])) + BEYOND,
    q = STROKES.findLast(([z]) => s >= z)[0],
    w =
      WIDE *
      (v < 0.12
        ? 0.5
        : s < STOPS
          ? 1 + (q === ALL ? 1.15 : 0.46) * Math.exp((-(s - q) * SIX) / (q === ALL ? 0.13 : 0.1))
          : (1 - norm(s, STOPS, STOPS + 0.5)) ** 0.7);
  return { a: mouth, b: mouth.map((x, j) => x + dir[j] * long), dir, w: [w, w], to: clamp(v / 0.5 + 0.25), i };
};

export const BELOW = [640, 654],
  STANDS = stays([[BLACK - 0.4, BELOW]], when, HOME),
  heart = (s) => (s < LIGHT ? LAST.heart(LAST.END + s) : STANDS(s)),
  spin = (s) => LAST.spin(s + LAST.END);

const lerpc = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

const BURSTS = [...STROKES.map(([z]) => z), STOPS];
const NEAR = 250,
  DUST = [WHITE, PALE, CYAN];
const SPARKS = Array.from({ length: 96 }, (_, i) => {
  const s = ALL + ((STOPS - ALL) * (i + hash(i))) / 96,
    c = columnAt((i * 5) % MANY, s),
    k = 0.8 + 0.2 * hash(i * 2.7),
    a = headAt((i * 5) % MANY, s).a,
    w = 880 + 15300 * speed(s),
    v = [-Math.sin(a) * w + 760 * c.dir[0], e2[1] * Math.cos(a) * w + 760 * c.dir[1], e2[2] * Math.cos(a) * w + 410];
  return squares(s, mix3(c.a, c.b, k), 3, {
    v: 530,
    by: v,
    deep: 300,
    c: DUST,
    big: 5,
    seed: 200 + i,
    dot: 3 * pt(FAR),
    T: [0.2, 0.46],
  });
}).flat();
const CHIPS = [
  ...BURSTS.flatMap((z, i) =>
    squares(z, place(STILL, ...MID, FAR - NEAR), i ? 46 : 100, {
      v: i ? 3060 : 4470,
      by: [0, -180, 0],
      deep: 410,
      c: DUST,
      big: i ? 5 : 7,
      seed: 60 + i,
      dot: 3 * pt(FAR - NEAR),
    }),
  ),
  ...SPARKS,
];
const JOLTS = [
  ...COME.map((z) => [z, 0.25, 0, 1]),
  ...SNAPS.map((z, i) => [z, 0.22 + 0.1 * i, i % 2 ? 1 : -1, 0.4]),
  ...STROKES.map(([z], i) => [z, i ? 1.0 : 1.9, [0.4, 1, -1, 0.6, -0.8][i], [-1, 0.5, 0.6, -1, 0.7][i]]),
  [STOPS, 0.9, 0, 1],
];
const EYE = [300, 214],
  EYEFAR = 1500,
  OUT = 7,
  INVERTED = 0.42;

const SETTLED = STOPS + SETTLES,
  ahead = (s) => 128 * norm(s, ALL, ALL + 1.5) * (1 - E.io(norm(s, STOPS, SETTLED)));

const shoved = (s) => {
  const o = [0, 0];
  for (const [i, [z]] of STROKES.entries()) {
    const v = (s - z) * SIX;
    if (v > 0) {
      o[0] += [22, -19, 20, -22, 19][i] * kick(v, 0.2, 0.5);
      o[1] += [16, 14, -17, 12, -19][i] * kick(v, 0.23, 0.5);
    }
  }
  if (mills(s)) {
    const q = Math.floor(s * 2.4),
      k = 5 + 7 * norm(s, ALL, 50);
    o[0] += k * (hash(q) - 0.5);
    o[1] += k * (hash(q + 7) - 0.5);
  }
  if (s >= STOPS) o[1] += 24 * kick((s - STOPS) * SIX, 0.5, 0.35);
  return o;
};

export const setAt = (s) => {
  const [x, y] = shoved(s),
    v = (s - STOPS) * SIX,
    z = STROKES.findLast(([q]) => s >= q),
    w = z ? (s - z[0]) * SIX : 9,
    hangs = (1 - norm(s, ALL, 36)) * E.io(norm(s, LIGHT, 20)),
    rest = E.io(norm(s, STOPS, SETTLED + 2));
  return {
    x: CORE[0] + x + 3 * Math.sin(s * 0.42) * hangs,
    y: CORE[1] + y + 7 * Math.sin(s * 0.36 + 1) * hangs + 4 * Math.sin((s - STOPS) * 0.21) * rest,
    z: CORE[2] + ahead(s),
    rx: 5 * hangs * Math.sin(s * 0.31) - 3 * rest,
    ry:
      11 * hangs * Math.sin(s * 0.27 + 0.6) +
      14 * norm(s, ALL, 38) * (s < STOPS ? 1 : Math.exp(-v / 0.3)) * Math.sin(2 * whirl(s) + 1) -
      9 * rest,
    rz: (whirl(s) * 180) / Math.PI - 5 * hangs - 6 * rest,
    s: 1,
    along: 40,
    k: z && s < STOPS + 1 ? -0.17 * Math.exp(-w / 0.05) + 0.05 * Math.exp(-w / 0.12) * Math.sin(w * 60) : 0,
  };
};
export const poseAt = (t) => {
  const s = since(t);
  return s < DARK ? LAST.poseAt(t) : setAt(Math.max(s, LIGHT));
};

const SHAVED = TEARS.map((s, j) => {
  const w = Math.max((whirl(s + 0.1) - whirl(s - 0.1)) / 0.2, 1.3 * Math.PI * speed(s)) / SIX,
    a = 1.3 + 2.1 * j,
    r = 150 * (0.7 * w + 5);
  return {
    k: 'rack',
    i: BARS_[j][0],
    n: BARS_[j][1],
    t: when(s),
    v: [-Math.sin(a) * r + 700 * Math.cos(a), Math.cos(a) * r * 0.8 + 560 * Math.sin(a), 420 + 500 * hash(j * 3.1)],
    w: 9 + 0.6 * w,
  };
});

const flower = (s, t) => {
  const n = Math.floor(t * 15),
    z = STROKES.findLast(([q]) => s >= q),
    w = z ? (s - z[0]) * SIX : 9,
    a = whirl(s) + 1.2,
    out = mills(s) ? 13 * norm(s, 36, 48) : 0,
    v = (s - STOPS) * SIX;
  if (s < ALL) {
    const load = SNAPS.findLast((q) => s >= q),
      k = load ? Math.exp((-(s - load) * SIX) / 0.1) : 0;
    return {
      n: s < 23.4 ? 'spr_floweysideshock_0' : 'spr_floweyhurt_0',
      k: 0.94,
      x: (s < 23.4 ? 1.5 : 4) * (hash(n) - 0.5),
      y: -6 * k,
      sy: 1 + 0.08 * k,
      far: 1.2 * k,
    };
  }
  if (s < STOPS)
    return {
      n: w < 0.1 ? 'spr_floweygonk_0' : `spr_floweygonk_${1 + (n % 2)}`,
      k: 0.94 + 0.22 * Math.exp(-w / 0.12),
      x: out * Math.cos(a) + 5 * (hash(n) - 0.5),
      y: out * Math.sin(a) + 5 * (hash(n + 7) - 0.5),
      sx: 1 + 0.1 * Math.sin(t * 41),
      sy: 1 - 0.1 * Math.sin(t * 41),
      far: 1.6 + 1.6 * Math.exp(-w / 0.1),
      torn: 4 + 7 * Math.exp(-w / 0.1),
    };
  if (s < SETTLED - 0.4)
    return {
      n: 'spr_floweyface_end_15',
      k: 1.24,
      x: 12 * Math.exp(-v / 0.25) * Math.sin(v * 21),
      y: 4 * Math.sin(v * 17) * Math.exp(-v / 0.3),
      r: 9 * Math.exp(-v / 0.35) * Math.sin(v * 13),
      far: 1.4 * Math.exp(-v / 0.2),
      torn: 4 * Math.exp(-v / 0.2),
    };
  return panting(t, n);
};

export const panting = (t, n = Math.floor(t * 15)) => {
  const q = (t * 2.7) % 1,
    b = q < 0.35 ? E.out(q / 0.35) : 1 - E.io((q - 0.35) / 0.65);
  return {
    n: 'spr_floweyface_l3_4',
    k: 1.24,
    x: 1.6 * (hash(n) - 0.5),
    y: 2 - 5 * b,
    sx: 1 - 0.035 * b,
    sy: 0.96 + 0.07 * b,
    far: hash(n * 1.7) < 0.08 ? 1.6 : 0.3,
    torn: hash(n * 2.3) < 0.07 ? 5 : 0,
  };
};

export const resting = (T, k = 1) => [
  [T[0] - 120, T[1] - 260, 640, 3.3 * k, [0.93, 0.97, 1], 900],
  [T[0] + 330, T[1] + 110, 230, 1.7 * k, [0.42, 0.82, 1], 460],
];

const ONES = MILLED.map((b, i) => {
  const s = since(b.t),
    h = (k) => hash(i * 4.3 + k * 1.7),
    way = (a) => {
      const c = Math.cos(a),
        n = Math.sin(a),
        w = 330 + 2600 * speed(s) + 160 * h(1),
        out = 190 + 170 * h(2),
        r = 118 + 26 * h(3);
      return (v) => [
        MID[0] + r * c + (out * c - w * n) * v,
        MID[1] + 0.9 * r * n + (out * n + w * c) * v + 620 * v * v,
      ];
    },
    near = (f) =>
      Math.min(
        ...[0, 0.1, 0.2, 0.3, 0.4, 0.5].map((v) => {
          const p = f(v),
            q = heart(s + v / SIX);
          return Math.hypot(p[0] - q[0], p[1] - q[1]);
        }),
      );
  let a = 2.399963 * i;
  for (let j = 0; j < 9 && near(way(a)) < 104; j++) a += 0.7;
  return { t: b.t, at: way(a), k: 0.62 + 0.3 * h(4), T: 0.4 + 0.12 * h(5) };
});
const ones = (t) =>
  ONES.flatMap((o) => {
    const v = t - o.t;
    return v >= -1e-6 && v < o.T
      ? [{ t: o.t, n: 1, at: o.at(Math.max(0, v)), k: o.k, T: o.T, c: [1, 0, 1], still: true }]
      : [];
  });

async function build(S) {
  const was = await LAST.build(S, {
      alone: true,
      ride: [poseAt, when(END) + 0.1, { cuts: [when(DARK)] }],
      shed: SHAVED,
    }),
    { set, earth } = was;
  let here = heart(0),
    tf = 0;
  const [bloom, Q, fly, skulls] = await Promise.all([
      petals(S, { order: 49 }),
      souls(S, { n: 4, order: 50 }),
      friends(S, { n: 640, order: 46 }),
      friends(S, { n: 120, order: 20.6 }),
    ]),
    rays = blades(S, { n: MANY, order: 20.7 }),
    air = halos(S, { n: 3 * MANY + 2, order: 20.75 }),
    small = ours(S, { order: 36 }),
    K2 = 2 * pt(BOXED),
    life = lifebar(S),
    boss = bossbar(S),
    AQUA = ink('aqua'),
    DEW = colour('aqua');
  small.p.fresh = true;
  const said = [
      written(
        S,
        [
          ['> import ', WHITE],
          ['Gaster_Blaster', AQUA],
          [' // from Sans', [0.6, 0.6, 0.64]],
        ],
        K2,
        37,
      ),
      written(
        S,
        [
          ['> ', WHITE],
          ["you're gonna have a bad time.", WHITE],
        ],
        K2,
        37,
        [2, 12],
      ),
    ],
    wide = Math.ceil(Math.max(said[0].w, said[1].w) / pt(BOXED) / 2 + 24),
    two = (s) => E.outs(norm(s, 0.3, 1.5)),
    box = (s) => (s < DARK || (s >= LIGHT && s < BLACK) ? 1 : 0);

  const lit = (s) =>
      s < ALL
        ? 0
        : s < STOPS
          ? 0.72 +
            0.08 * hash(Math.floor(s * 2.4)) +
            0.4 * Math.exp((-(s - STROKES.findLast(([z]) => s >= z)[0]) * SIX) / 0.1)
          : 0.8 * Math.exp((-(s - STOPS) * SIX) / 0.12),
    full = (s) => norm(s, 22.5, BLACK) ** 1.6;
  const light = (s, t, o) => {
    const T = where(o, [0, 0, 0]),
      a = 2 * Math.PI * (turn(s) + 0.1),
      k = lit(s),
      g = s < BLACK ? full(s) : 0,
      over = norm(s, STOPS + 0.5, SETTLED),
      q = resting(T);
    return {
      lamp: [T[0], T[1] + 18, T[2] + 380, 1.2 * (0.9 + 0.2 * hash(Math.floor(t * 22))) * (1 - 0.55 * over)],
      colour: mix3([0.3, 0.52, 1], [0.86, 0.94, 1], over),
      reach: 660,
      depth: 1280,
      all: lerp(0.06, 0.055, over),
      front: [
        [
          ...mix3([CORE[0], CORE[1] + 20, 860], q[0].slice(0, 3), over),
          lerp(1.8, q[0][3], over),
          mix3([1, 0.96, 0.9], q[0][4], over),
          lerp(1100, q[0][5], over),
        ],
        [CORE[0] + 400 * Math.cos(a), CORE[1] + 300 * Math.sin(a), 380, 3.4 * k + 1.4 * g, [0.4, 0.88, 1], 840],
        ...(over > 0 ? [[...q[1].slice(0, 3), q[1][3] * over, q[1][4], q[1][5]]] : []),
      ],
    };
  };
  return {
    cuts: [DARK, LIGHT, BLACK, ALL].map(when),
    dom(t, fx) {
      const s = since(t),
        l = lens(s),
        d = drawing(t),
        F_ = [],
        C = [],
        G = [],
        A = [],
        nearer = (p) => mix3(p, l.eye, 0.007);
      tf = t;
      here = heart(s);
      if (s < DARK) was.dom(t, fx);
      else {
        const o = poseAt(t),
          z = STROKES.findLast(([q]) => s >= q),
          w = z && s < STOPS ? (s - z[0]) * SIX : 9,
          hot = mills(s) ? 0.35 + 0.65 * Math.exp(-w / 0.1) : 0,
          v = (s - STOPS) * SIX,
          blue = s < STOPS ? 1 : hash(Math.floor(t * 24)) < 1.1 * Math.exp(-v / 0.16) ? 1 : 0,
          n = Math.floor(t * 20),
          h = here,
          bits = [
            ...STROKES.flatMap(([q], i) =>
              chips(t, when(q), where(setAt(q + 0.01), [0, 0, 20]), [[-900, 700, 800, -700, 600][i], -500, 700], {
                hard: 1.2,
                seed: 131 + 9 * i,
                n: 30,
              }),
            ),
            ...chips(t, when(STOPS), where(setAt(STOPS), [0, 60, 20]), [100, -300, 500], {
              hard: 0.9,
              seed: 190,
              n: 26,
            }),
          ];
        set.set(t, {
          light: light(s, t, o),
          soot: 0.34 + 0.1 * norm(s, ALL, STOPS),
          glow: 0.3 * blue + 0.12 + 0.5 * hot,
          white: s >= ALL + INVERTED && w < 1 / 60 ? 1 : 0,
          noise: {
            flash: 0.94 * blue,
            c: hot > 0.75 ? [0.6, 0.92, 1] : [0.015, 0.1, 0.7],
            snow: clamp(0.04 + 0.3 * hot + 0.5 * Math.exp(-Math.max(0, v) / 0.25) * (v >= 0 ? 1 : 0)),
            bars: hash(n) < 0.55 * hot ? 0.55 : 0,
          },
          face: flower(s, t),
          smoke: s < ALL ? 0.8 : s < STOPS ? 0.35 : 1,
          smokeFrom: when(LIGHT),
          smokes: lerpc([0.34, 0.36, 0.42], [0.31, 0.32, 0.36], norm(s, STOPS, STOPS + 2)),
          sparks: 1 + 1.4 * hot + 0.5 * norm(s, STOPS, STOPS + 1),
          bits,
          rattle: clamp(hot + (SNAPS.some((q) => s >= q && s < q + 0.7) ? 0.4 : 0)),
          room: (p) => {
            const [x, y, far] = seen(l, p),
              a = [x - h[0], y - h[1]],
              r = Math.hypot(...a) || 1,
              R = 124;
            if (r >= R || far < 200) return p;
            const m = ((R * (0.62 + 0.38 * (r / R) ** 2) - r) * pt(far)) / r;
            return add(p, [a[0] * m, a[1] * m, 0]);
          },
        });
      }

      if (s >= PETAL && s < OPENS + 1) {
        const p0 = petal(0, PETAL, lens(PETAL), heart, spin(PETAL)).at;
        for (let i = 0; i < 44; i++) {
          const u = norm(s, PETAL + 0.045 * i, OPENS - 1 + 0.035 * i),
            k = u * u * (3 - 2 * u);
          if ((u <= 0 && i > 8 && s > PETAL + 0.4) || u >= 1) continue;
          const a = 6.28 * hash(i * 3.7),
            r = 150 * Math.sin(Math.PI * u) * (0.3 + 0.7 * hash(i * 1.9)),
            p = mix3(
              p0,
              place(l, EYE[0] + 5 * OUT * (hash(i * 2.3) - 0.5), EYE[1] + 3 * OUT * (hash(i * 7.9) - 0.5), EYEFAR),
              k,
            ),
            far = l.eye[2] - p[2];
          F_.push({
            k: 'dot',
            x: p[0] + r * Math.cos(a) * pt(far),
            y: p[1] + r * Math.sin(a) * pt(far),
            z: p[2],
            s: (7 + 6 * hash(i)) * pt(far),
            c: i % 3 ? DEW : WHITE,
          });
        }
      }
      if (s >= OPENS && s < LIGHT + 0.4)
        F_.push(
          ...eye(
            place(l, ...EYE, EYEFAR),
            2 * OUT * pt(EYEFAR),
            E.outs(norm(s, OPENS, OPENS + 0.6)) * (1 - norm(s, LIGHT, LIGHT + 0.4)),
            norm(s, OPENS + 0.6, DARK) * (1 - norm(s, LIGHT - 0.6, LIGHT + 0.3)),
            d,
          ),
        );

      if (s >= COME[0] - 2.4)
        for (let i = 0; i < MANY; i++) {
          const h = headAt(i, s);
          if (!h) continue;
          const c = columnAt(i, s),
            z = COME[i % 4],
            black = dark(s),
            snap = SNAPS.some((q) => s >= q && s < q + 0.6),
            load = s < BLACK ? full(s) : 0,
            born = (s - z) * SIX,
            over = s >= STOPS ? Math.exp((-(s - STOPS) * SIX) / 0.1) : 0,
            hot = c && s < STOPS ? 1 : over,
            open = black ? 0.7 : c ? 0.9 : snap ? 0.7 : s > 28.6 && s < BLACK ? 0.5 : s > 26.6 && s < BLACK ? 0.3 : 0,
            pale = Math.max(0.8 * load, hot);
          const q = head(h.at, h.to, open, S_, {
            flash: black ? 2 : born >= 0 && born < 2 * DRAWING ? 1 : 0,
            ink: [0.5 * pale, 0.86 * pale, 0.98 * pale],
          });
          G.push(q.q);
          if (s < z + 1 || s > LEAVE + 0.9 + 0.14 * i)
            for (let j = 1; j < 3; j++) {
              const b = headAt(i, s - (j * DRAWING) / SIX);
              if (!b) break;
              const e = head(b.at, b.to, 0, S_).q,
                k = 1 + 0.004 * j;
              G.push({
                ...e,
                m: undefined,
                light: 0,
                dark: undefined,
                c: [PALE, CYAN][j - 1],
                x: l.eye[0] + (e.x - l.eye[0]) * k,
                y: l.eye[1] + (e.y - l.eye[1]) * k,
                z: l.eye[2] + (e.z - l.eye[2]) * k,
                s: e.s * k,
              });
            }
          if (black) continue;
          const m = q.mouth,
            back = h.at.map((v, j) => v - q.dir[j] * 6 * S_),
            front = h.at.map((v, j) => v + q.dir[j] * 9 * S_),
            there = norm(s, z - 0.6, z + 0.6) * (s > LEAVE ? 1 - norm(s, LEAVE + 0.14 * i, LEAVE + 2 + 0.14 * i) : 1);
          if (there > 0.01)
            A.push({
              a: nearer(back),
              b: nearer(front),
              w: S_ * (30 + 9 * load + 8 * hot),
              k: there * (0.24 + 0.7 * load + 0.8 * hot),
            });
          if (load > 0.02 || hot > 0.02)
            A.push({
              a: nearer(m),
              b: nearer(m.map((v, j) => v + q.dir[j] * 2)),
              w: S_ * (4 + 15 * load + 18 * hot + 1.5 * (d % 2)),
              c: [0.85, 0.98, 1],
              k: 1.1 * Math.max(load, hot),
            });
          if (c) {
            C.push({ ...c, dot: 2.6 * pt(FAR), tip: 15 });
            A.push({
              a: nearer(c.a),
              b: nearer(mix3(c.a, c.b, 0.97)),
              w: 3.3 * c.w[0],
              k: 0.44 * (s < STOPS ? 1 : over),
            });
          }
        }
      if (s >= ALL && s < STOPS + 2) {
        const p = place(l, ...seen(l, CORE).slice(0, 2), l.eye[2] - CORE[2] - 60),
          k = s < STOPS ? 1 : Math.exp((-(s - STOPS) * SIX) / 0.1);
        A.push({ a: p, b: [p[0] + 1, p[1], p[2]], w: 235, c: [0.62, 0.93, 1], k: 0.42 * k * (0.9 + 0.2 * hash(d)) });
      }
      F_.push(...flown(CHIPS, s, SIX, 1600));
      fly.set(F_);
      skulls.set(G);
      rays.set(C);
      air.set(A);

      {
        const m = seen(l, CORE),
          v2 = [here[0] / 1280, here[1] / 720, 0.055, 0],
          v = s - ALL,
          more = v >= INVERTED ? 1.5 * Math.exp((-(v - INVERTED) * SIX) / 0.055) : 0;
        fx.trip =
          v >= 0 && v < INVERTED
            ? [{ frag: IMPACT, v0: [1, 1, 3, 0.42], v1: [m[0] / 1280, m[1] / 720, 0.5, 70], v2 }]
            : more > 0.03
              ? [{ frag: GLARE, v0: [0, more, 0, 0], v2 }]
              : [];
      }
      fx.chroma +=
        0.0022 * (mills(s) ? 1 : 0) +
        STROKES.reduce((a, [z]) => a + (s >= z ? 0.007 * Math.exp((-(s - z) * SIX) / 0.09) : 0), 0);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5);
      if (s < DARK) was.pose(t, c, world);
      else {
        world.bg = [0, 0, 0, 1];
        aim(c, l);
        shift(c, l);
        if (!dark(s)) {
          earth.show({
            at: [640, 300],
            z: -230,
            seen: 0.12 + 0.05 * full(s) * (s < BLACK ? 1 : 0) + 0.06 * (s < STOPS ? norm(s, ALL, ALL + 0.4) : lit(s)),
            there: 1,
            wide: 900,
            hole: { at: [640, 322], r: 440, deep: 1, ran: 1 },
          });
          set.show(t, u);
        }
      }
      for (const [z, hard, x, y] of JOLTS) {
        const v = (s - z) * SIX;
        if (v < 0) continue;
        const k = 13 * hard * kick(v, 0.17, 0.5);
        c.x -= k * x;
        c.y -= k * y;
      }
      fly.shut(u);
      skulls.shut(u);
      rays.show();
      air.show();
      {
        const w = two(s),
          C = place(l, 640, 675 - lerp(27, 45, w), BOXED),
          G = pt(BOXED),
          x = C[0] - (wide - 18) * G,
          on_ = box(s);
        small.set(
          on_
            ? { x: C[0], y: C[1], z: C[2], w: lerp(160, wide, w) * G, h: lerp(27, 45, w) * G, dot: 1.5, line: 4 }
            : null,
        );
        small.show();
        said[0].show(on_ * clamp(Math.floor((s - TYPES[0]) * 4.8), 0, 36), x, C[1] - 19 * G * w, C[2] + 1);
        said[1].show(on_ * clamp(Math.floor((s - TYPES[1]) * TYPED), 0, 14), x, C[1] + 21 * G * w, C[2] + 1);
      }
      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => (i === 0 && s < PETAL ? petal(i, s, l, heart, spin(s)) : null)),
        { clock: t - 320 },
      );
      bloom.show(c);
      const hidden = s >= DARK && s < LIGHT;
      Q.set(
        hidden
          ? []
          : [{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }],
        c,
      );
      life.show(hidden ? null : 1);
      boss.show(t, { hide: dark(s), ink: s >= ALL && s < ALL + INVERTED ? 2 : 0, numbers: ones(t) });
    },
  };
}
export const F2C = [{ id: 'f2c', name: '终局 · 衫斯的炮', t0: when(0), t1: when(END), build }];
