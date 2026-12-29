import { E, SIX, bar as B, clamp, lerp, sstep, norm, hash, last, kick, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { TAPE, REWIND, SNOWED } from '../ui/light.js';
import { text } from '../ui/pix.js';
import { shots, lines, warned } from '../ui/shots.js';
import { pips } from '../ui/pips.js';
import { glassed } from '../ui/stuck.js';
import { slash, slipped } from '../ui/slash.js';
import { flicker } from '../ui/hurt.js';
import { sunk } from '../ui/funnel.js';
import { at, at0, dot, LIFESIZE } from './m1.js';
import { see } from './m2.js';

export const ROUND = [74, 78, 82, 86].map((n) => B(n)),
  LOAD = [B(77, 8), B(81, 12), B(85, 8)],
  YANK = B(79, 8),
  START = ROUND[0],
  OVER = B(90);
export const STEPS = [[4, 8, 12, 16], [2, 4, 6, 8], [1, 2, 3, 4], []],
  POPS = [40, 28, 38, 8],
  TOUCHES = [99, 44, 48, 18],
  CUTS = [99, 99, 52, 26],
  CLICK = 6,
  BURST = 8,
  SIXTEEN = 32,
  DROP = 40,
  MAD = 48;

export const when = (r, s) => ROUND[r] + (r === 1 && s > 24 ? s + 12 : s) * SIX,
  again = (s) => ROUND[1] + (s + 12) * SIX;

export const TOUCH = when(3, TOUCHES[3]),
  SLASH = when(3, CUTS[3]),
  NUMBER = when(3, SIXTEEN),
  STRUCK = [again(24), when(2, 28)];

export const PRESSES = [0, 3, 5.6, 7.7, 9.4, 10.8, 11.9, 12.8, 13.5, 14.1, 14.6, 15.05, 15.5];
const GLIMPSE = [
    null,
    [0, 22.5],
    [2, 15.2],
    [1, 17],
    [0, 32.5],
    [2, 53.4],
    [1, 30],
    [0, 18.6],
    [2, 31],
    [1, 20.4],
    [0, 40.4],
    [2, 23],
    [1, 36],
  ],
  WINK = 2 / 60;
const SH = 0.0092,
  FAR = 1559.3 / 0.75,
  ZH = 1100,
  DOT = 2 * ((FAR - ZH) / FAR),
  PINK = [0.95, 0.33, 0.42],
  RAD = Math.PI / 180;
const on = (x, y, d = 0) => at(x, y, ZH + d);

export const world = (t) => {
  const r = Math.max(
      0,
      ROUND.findLastIndex((q) => t >= q - 1e-9),
    ),
    u = Math.max(0, (t - ROUND[r]) / SIX),
    o = { r, u, held: 0, pass: 1 };
  const run = (a, stands, runs, from, to) => {
    const v = u - a,
      k = clamp((v - stands) / runs);
    return { ...o, back: v, run: k, held: v < stands ? 1 : 2, s: lerp(from, to, k ** 1.5) };
  };
  if (r === 0) return u < 56 ? { ...o, s: u } : run(56, 2, 6, 56, 0);
  if (r === 1)
    return u < 24
      ? { ...o, s: u, pass: 0 }
      : u < 28
        ? { ...run(24, 1, 3, 24, 16), pass: 0, quick: 1 }
        : u < 60
          ? { ...o, s: u - 12 }
          : run(60, 1, 3, 48, 0);
  if (r === 2) {
    if (u < 56) return { ...o, s: u };
    const q = run(56, 1, 7, 56, 0),
      v = u - 56;
    return {
      ...q,
      s:
        v < 1.6
          ? lerp(56, 54.3, norm(v, 1, 1.6))
          : v < 4.2
            ? lerp(54.3, 51.6, norm(v, 1.6, 4.2))
            : 51.6 * (1 - norm(v, 4.2, 8) ** 1.5),
    };
  }
  if (u < MAD) return { ...o, s: u };
  const n = PRESSES.findLastIndex((p) => u >= MAD + p - 1e-6),
    v = u - MAD - PRESSES[n],
    g = v * SIX < WINK ? GLIMPSE[n] : null;
  return {
    ...o,
    s: MAD + v,
    mad: { n, v, k: v / ((PRESSES[n + 1] ?? 16) - PRESSES[n]), wink: !!g },
    ...(g ? { r: g[0], s: g[1] } : {}),
  };
};

const MID = [320, 240],
  round = (deg, R = 160) => [MID[0] + R * Math.cos(deg * RAD), MID[1] + R * Math.sin(deg * RAD)],
  arc = (s0, a0, s1, a1) => {
    const n = Math.max(1, Math.round(Math.abs(a1 - a0) / 8));
    return Array.from({ length: n + 1 }, (_, i) => [lerp(s0, s1, i / n), ...round(lerp(a0, a1, i / n))]);
  };

export const FIGHT = [[590, 406], [148, 322], [474, 284], MID];
const CROSSED = [404, 392],
  CORNER = [325, 398],
  FLED = [
    [446, 374],
    [378, 424],
    [316, 390],
  ],
  CAUGHT = round(40),
  KNOCKED = [358, 396],
  LAST = [300, 372];

export const RINGED = [
    [320, 400],
    [230, 368],
    [326, 388],
    [430, 366],
    [340, 416],
  ],
  THROWN_ON = [346, 362];
const TURNED = [...arc(11.5, 90, 19.4, 8), ...arc(20.6, 8, 22.6, 40)];
const WAYS = [
    [
      [0, 320, 400],
      [10.7, 320, 400],
      [11.7, 292, 402],
      [12.9, 292, 402],
      [13.9, 330, 398],
      [14.9, 330, 398],
      [16.6, 268, 386],
      [17.5, 268, 386],
      [18.4, 236, 376],
      [19.6, 236, 376],
      [22.3, 336, 404],
      [23.2, 336, 404],
      [24.1, 372, 398],
      [25.2, 372, 398],
      [26, ...CROSSED],
      [27.6, ...CROSSED],
      [28.2, 388, 400],
      [29, 388, 400],
      [29.5, ...CROSSED],
      [30, ...CROSSED],
      [31.95, ...CORNER],
      [33.4, ...CORNER],
      [34, 306, 406],
      [35.2, 306, 406],
      [35.8, ...CORNER],
      [37, ...CORNER],
      [40.1, ...FLED[0]],
      [41.8, ...FLED[0]],
      [43.9, ...FLED[1]],
      [46.2, ...FLED[1]],
      [48, ...FLED[2]],
      [50.9, ...FLED[2]],
      [55.8, 511, 404],
      [56, 511, 404],
    ],
    [
      [0, 320, 400],
      ...TURNED,
      [23.9, ...CAUGHT],
      [24.9, ...KNOCKED],
      [26.3, ...KNOCKED],
      ...arc(27.4, 82, 30.7, 131),
      ...arc(33.2, 131, 37.6, 84),
      [39.1, ...round(84)],
      [40.4, ...LAST],
      [41.5, ...LAST],
      [TOUCHES[1], 213.5, 322],
      [64, 213.5, 322],
    ],
    [
      [0, 320, 400],
      [13.1, ...RINGED[0]],
      [15.4, ...RINGED[1]],
      [21.1, ...RINGED[1]],
      [23.4, ...RINGED[2]],
      [27.95, ...RINGED[2]],
      [28.5, ...THROWN_ON],
      [29.1, ...THROWN_ON],
      [31.4, ...RINGED[3]],
      [36.2, ...RINGED[3]],
      [38.5, ...RINGED[4]],
      [44.5, ...RINGED[4]],
      [TOUCHES[2], 404, 284],
      [64, 404, 284],
    ],
    [
      [0, 320, 400],
      [12.4, 320, 400],
      [TOUCHES[3], 320, 269],
      [30, 320, 269],
      [36, 320, 400],
      [48, 320, 400],
      [52, 320, 352],
    ],
  ],
  FIRST = [[0, 320, 400], ...TURNED, [64, ...CAUGHT]];
const walk = (W, s) => {
  const i = W.findLastIndex((k) => s >= k[0]);
  if (i < 0) return W[0].slice(1);
  if (i >= W.length - 1) return W.at(-1).slice(1);
  const [a, x, y] = W[i],
    [b, u, v] = W[i + 1],
    k = (s - a) / (b - a);
  return [lerp(x, u, k), lerp(y, v, k)];
};

export const heartOf = (r, s, pass = 1) => {
  const W = r === 1 && !pass ? FIRST : WAYS[r];
  let x = 0,
    y = 0;
  for (let i = -2; i <= 2; i++) {
    const p = walk(W, s + i * 0.1);
    x += p[0] / 5;
    y += p[1] / 5;
  }
  return [x, y];
};
export const heartAt = (t) => {
    const w = world(t);
    return heartOf(w.r, w.s, w.pass);
  },
  WAY = WAYS;

export const LIFE = [
  [START - 1, 1],
  [STRUCK[0], 0.72],
  [STRUCK[1], 0.44],
];
const HURTS = LIFE.slice(1).map((q) => q[0]);

const LENS = [
  [
    [0, { zoom: 0.7 }, 0.24, 0.55],
    [2.6, { zoom: 0.79, y: 370 }, 0.6, 0.8],
    [15, { zoom: 0.82, y: 376 }, 1.2, 1],
    [31.2, { zoom: 0.8 }, 0.3, 0.6],
    [32.6, { zoom: 0.92, y: 424 }, 0.34, 0.85],
    [37.4, { zoom: 0.81, y: 380 }, 0.4, 0.85],
    [51.4, { zoom: 0.84, y: 388 }, 0.4, 0.8],
  ],
  [
    [0, { zoom: 0.7 }, 0.2, 0.55],
    [1.6, { zoom: 0.83, y: 382 }, 0.42, 0.75],
    [10, { zoom: 0.86, y: 380, roll: 4 }, 0.8, 0.9],
    [19.6, { zoom: 0.9, roll: -4 }, 0.24, 0.5],
    [24, { zoom: 0.93, y: 426 }, 0.1, 0.6],
    [26.6, { zoom: 0.87, y: 404, roll: 4 }, 0.5, 0.8],
    [38.5, { roll: 0, zoom: 0.85, y: 390 }, 0.5, 0.8],
    [44, { zoom: 0.9 }, 0.2, 0.5],
  ],
  [
    [0, { zoom: 0.7 }, 0.2, 0.55],
    [1.4, { zoom: 0.84, y: 384 }, 0.44, 0.75],
    [14, { zoom: 0.87, y: 392, roll: -3 }, 0.3, 0.6],
    [22, { roll: 3 }, 0.3, 0.6],
    [28, { zoom: 0.96, y: 408, roll: -2 }, 0.12, 0.42],
    [30.4, { zoom: 0.86, y: 390, roll: -3.5 }, 0.3, 0.7],
    [38, { roll: 3 }, 0.3, 0.6],
    [46, { zoom: 0.9, y: 372, roll: -2 }, 0.3, 0.7],
    [51.8, { x: 640, y: 34, zoom: 1.45, roll: -3 }, 0.15, 0.72],
  ],
  [
    [0, { zoom: 0.68 }, 0.24, 0.55],
    [2.6, { zoom: 0.86, y: 384 }, 0.5, 0.85],
    [BURST, { zoom: 0.8, y: 372 }, 0.14, 0.5],
    [12, { zoom: 0.88, y: 364 }, 0.5, 0.9],
    [19, { y: 4, zoom: 1.66 }, 0.38, 0.85],
    [SIXTEEN, { y: 236, zoom: 0.62 }, 0.42, 0.62],
    [SIXTEEN + 3, { y: 342, zoom: 0.72 }, 1.2, 2],
    [MAD - 1.5, { y: 372, zoom: 0.76 }, 0.3, 0.75],
    [MAD + 13.8, { y: 390.6, zoom: 0.797 }, 0.13, 0.9],
  ],
].map((l) => rig([[-1, { x: 640, y: 360, z: 0, zoom: 0.75 }], ...l.map(([s, v, a, b]) => [s * SIX, v, a, b])]));

export const lensOf = (r, s, pass = 1) => {
  const c = LENS[r](s * SIX),
    h = [-1.6, -0.8, 0, 0.8, 1.6].reduce((a, d) => a + heartOf(r, s + d, pass)[0] / 5, 0) - 320,
    near = r === 3 ? 1 - sstep(s, 12, 16) : r === 2 ? 1 - sstep(s, 51.6, 53) : 1;
  c.x += h * DOT * near * (r === 0 ? lerp(0.3, 0.46, sstep(s, 51, 55)) : 0.3);
  c.roll += h * 0.01 * near;
  if (r === 1 && pass) c.zoom *= 1 + 0.03 * sstep(s, 16, 20) * (1 - sstep(s, 26, 30));
  return c;
};
export const lens = (t) => {
  const w = world(t);
  return w.mad ? lensOf(3, w.u) : lensOf(w.r, w.s, w.pass);
};

export const placed = (r, s, h, eye = lensOf(r, s)) =>
  sunk(
    on(...h),
    [eye.x, eye.y, 1559.3 / eye.zoom],
    [MOUTH[0], MOUTH[1], MOUTH[2] + 6],
    WIDE * DOT,
    40,
    [-300, 130],
    r === 3 ? 1 - sstep(s, 13.6, 17.6) : r ? 1 - sstep(s, TOUCHES[r] - 3, TOUCHES[r] - 0.4) : 1,
  );

export const room = (c, X, Y, d) => {
  const k = 1559.3 / d,
    a = c.roll * RAD,
    x = (X - 640) / k,
    y = (Y - 360) / k;
  return [c.x + x * Math.cos(a) - y * Math.sin(a), c.y + x * Math.sin(a) + y * Math.cos(a), 1559.3 / c.zoom - d];
};

export const MOUTH = at0(320.5, 240, 36),
  WIDE = 160,
  FLYING = [[], [], [], []];
const out = (a, R, from = 40) => ({
    a: a * RAD,
    o: [MOUTH[0] + from * Math.cos(a * RAD), MOUTH[1] + from * Math.sin(a * RAD), MOUTH[2] + 6],
    q: on(MID[0] + R * Math.cos(a * RAD), MID[1] + R * Math.sin(a * RAD)),
  }),
  fling = (f) => f && FLYING[f.r].push(f);
export const along = (p, u) => {
  const v = 1 - u;
  return [0, 1, 2].map(
    (k) => p[0][k] * v * v * v + 3 * p[1][k] * v * v * u + 3 * p[2][k] * v * u * u + p[3][k] * u * u * u,
  );
};
const EASE = 1.25;

export const way = (f, s) => {
  const u = (s - f.s0) / f.T;
  if (!f.p) {
    const g =
        f.k === 'shard'
          ? u < 1
            ? 1 - (1 - Math.max(0, u)) ** 2.4
            : 1 + 0.9 * (u - 1)
          : u < 1
            ? Math.max(0, u) ** 1.2
            : 1 + 1.2 * (u - 1),
      p = [0, 1, 2].map((i) => lerp(f.o[i], f.q[i], g));
    if (f.b) {
      const l = Math.hypot(f.q[0] - f.o[0], f.q[1] - f.o[1]) || 1,
        k = f.b * Math.sin(Math.PI * clamp(u)) * 1.3;
      p[0] += ((f.q[1] - f.o[1]) / l) * k;
      p[1] -= ((f.q[0] - f.o[0]) / l) * k;
    }
    return [...p, u];
  }
  const [a, b, p] = f.p.findLast((k) => s >= k[0]) || f.p[0];
  if (s > b && !f.gone) return [...f.q.map((x, i) => x + f.v[i] * (s - b)), u];
  const x = clamp((s - a) / (b - a)),
    first = a === f.p[0][0];
  return [...along(p, first && x > 0.5 ? 0.5 + 0.5 * (2 * x - 1) ** EASE : x), u];
};

export const HALF = { pom: 26, dat: 24, mom: 24, wing: 111, shard: 60 },
  lives = (f, s) => s >= f.s0 && s <= (f.gone || f.hits || f.s0 + 2 * f.T),
  grown = (f, u) => f.size * (f.k === 'wing' ? 1 : lerp(f.k === 'shard' ? 1.75 : 0.62, 1, clamp(u)));

const WING = [
  [-6, 8, 26],
  [-44, 28, 25],
  [28, 28, 26],
  [-6, -32, 25],
  [54, 44, 16],
  [-68, 50, 16],
  [-8, -58, 16],
  [-30, 20, 26],
  [-20, -76, 8],
  [-78, 68, 8],
  [-6, -20, 26],
  [18, 22, 26],
  [70, 46, 10],
  [40, 38, 22],
  [-62, 40, 19],
];
const turned = (f, s) => f.a + f.w * (s - f.s0) * SIX,
  tilted = (f, s) => 0.76 + 0.24 * Math.cos(s * 0.9 + f.s0 + f.a);
const STEP = 0.2,
  SEES = WAYS.map((_, r) =>
    Array.from({ length: 283 }, (_, i) => {
      const s = i * STEP,
        c = lensOf(r, s),
        m = Math.cos(c.roll * RAD),
        n = Math.sin(c.roll * RAD),
        far = 1559.3 / c.zoom,
        p = placed(r, s, heartOf(r, s), c),
        k = 1559.3 / (far - p[2]),
        x = p[0] - c.x,
        y = p[1] - c.y;
      return {
        x: c.x,
        y: c.y,
        m,
        n,
        far,
        roll: c.roll * RAD,
        X: (x * m + y * n) * k,
        Y: (y * m - x * n) * k,
        R: 7.6 * LIFESIZE * k,
      };
    }),
  );

export const near = (f, from = 0, to = 56) => {
  const L = SEES[f.r];
  let m = 1e9,
    w = 0;
  for (let i = Math.ceil(Math.max(from, f.s0) / STEP); i < L.length && i * STEP <= to && lives(f, i * STEP); i++) {
    const q = L[i],
      p = way(f, i * STEP),
      d = q.far - p[2];
    if (d < 40) break;
    const k = 1559.3 / d,
      x = (p[0] - q.x) * k,
      y = (p[1] - q.y) * k,
      X = x * q.m + y * q.n - q.X,
      Y = y * q.m - x * q.n - q.Y,
      l = grown(f, p[3]) * k;
    let g = Math.hypot(X, Y) - HALF[f.k] * (f.k === 'wing' ? 1 : 0.8) * l - q.R;
    if (f.k === 'wing' && g < Math.min(m, 40)) {
      const a = turned(f, i * STEP) - q.roll,
        c = Math.cos(a) * l,
        e = Math.sin(a) * l,
        h = tilted(f, i * STEP);
      g = 1e9;
      for (const [u, v, r] of WING) g = Math.min(g, Math.hypot(X + u * c - v * h * e, Y + u * e + v * h * c) - r * l);
      g -= q.R;
    }
    if (g < m) {
      m = g;
      w = i * STEP;
    }
  }
  return [m, w];
};

const aside = (make, gap, more = 0, most = 16) => {
  for (let k = 0; k <= 2 * most; k++) {
    const m = k % 2 ? 1 : -1,
      d = m * Math.ceil(k / 2),
      f = make(d);
    if (near(f)[0] < gap) continue;
    for (let e = k ? more : 0; e > 0.5; e *= 0.6) {
      const g = make(d + m * e);
      if (near(g)[0] >= gap) return g;
    }
    return f;
  }
  return null;
};

const rests = (r) =>
  WAYS[r].flatMap(([b, x, y], i) => {
    const a = WAYS[r][i - 1];
    return i && a[1] === x && a[2] === y ? [[a[0], b, x, y]] : [];
  });

export const HEADS = [...STEPS[0], 20, 24, 28, 32, 36, 40, 44, 48],
  TH = 8;
HEADS.forEach((s0, j) => {
  const n = [70, 96, 118, 138][Math.min(3, j)] - (j > 3 && j % 2 ? 34 : 0);
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n,
      g = (k) => hash(j * 31.7 + i * 3.3 + k);
    fling(
      aside(
        (more) => ({
          r: 0,
          k: 'pom',
          s0: s0 + 3 * x ** 1.2 + 0.2 * g(5),
          T: TH,
          size: 0.29 + 0.09 * g(3),
          w: 5 * (g(4) - 0.5),
          ...out(i * 137.508 + j * 97.3 + more, WIDE + 10 * (g(6) - 0.5), lerp(10, 46, Math.sqrt(1 - x))),
        }),
        3 + 6 * g(7) ** 2,
        9 * g(8),
      ),
    );
  }
});
rests(0).forEach(([a, b, x, y], j) => {
  if (b < 8 || b > 52) return;
  const q = placed(0, b, [x, y]),
    T = 7;
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 14; k++) {
      const f = {
        r: 0,
        k: 'pom',
        s0: b + 0.5 + 0.62 * i + 0.1 * k - T,
        T,
        size: 0.37,
        w: 2 * (hash(j * 3 + i) - 0.5),
        a: Math.atan2(y - MID[1], x - MID[0]),
        o: [MOUTH[0], MOUTH[1], MOUTH[2] + 6],
        q,
      };
      if (near(f)[0] >= 2.5) {
        fling(f);
        break;
      }
    }
});

const MILL = [
  [0, 242],
  [19.7, 17],
  [31.2, 210],
  [37.8, 95],
  [49, 211.6],
];
export const arms = (s) => {
  let a = 0;
  for (let i = -2; i <= 2; i++) {
    const v = clamp(s + 0.18 * i, 0, 48.9),
      j = MILL.findLastIndex((k) => v >= k[0]);
    a += lerp(MILL[j][1], MILL[j + 1][1], norm(v, MILL[j][0], MILL[j + 1][0])) / 5;
  }
  return a;
};
export const THROWN = [2, 47.5],
  TM = 10;
for (let j = 0; j <= (THROWN[1] - THROWN[0]) * 4; j++)
  for (let k = 0; k < 4; k++) {
    const s0 = THROWN[0] + j / 4,
      g = (x) => hash(j * 13.1 + k * 5.7 + x),
      side = [-3.2, 3, -0.4][j % 3];
    fling(
      aside(
        (more) => ({
          r: 1,
          k: 'dat',
          s0,
          T: TM,
          size: 0.31 + 0.08 * g(1),
          w: 7 * (g(2) - 0.5),
          ...out(arms(s0 + TM) + 90 * k + side + 2.2 * (g(3) - 0.5) + more, WIDE + 12 * (g(4) - 0.5)),
        }),
        3,
        0,
        10,
      ),
    );
  }

export const CLOSE = [
    [16, 6, RINGED[0], RINGED[1], 23.2, -5.9, 588],
    [24, 6, RINGED[1], RINGED[2], -13.3, -20.4, -83],
    [32, 6, THROWN_ON, RINGED[3], 20.2, -5.3, -295],
    [40, 6, RINGED[3], RINGED[4], -24, -10.7, 561, 98],
    [48, 8, RINGED[4], [404, 284], 24, 21, -182],
  ],
  TB = 11.5,
  BACK = 28,
  turnOf = (e, o, q) => e.map((v, i) => (8 * v - o[i] - q[i]) / 6);

export const SINGLES = [
  [12, -1, 37, 163],
  [14, 1, 34, -47],
  [19, -1, 34, 183],
  [21, 1, 38, 26],
  [27, -1, 34, 224],
  [29, 1, 35, 39],
  [35, -1, 35, 173],
  [37, 1, 35, -10],
  [43, -1, 36, 173],
  [45, 1, 36, -41],
];

const rim = (X, Y, a) => {
  const c = Math.cos(a),
    n = Math.sin(a),
    k = Math.min(
      c > 0 ? (1205 - X) / c : c < 0 ? (75 - X) / c : 1e9,
      n > 0 ? (800 - Y) / n : n < 0 ? (66 - Y) / n : 1e9,
    );
  return [X + c * k, Y + n * k];
};
export const ring = ([c, n, P, to, by, turn, loop = 0, wide = 84], j) => {
  const lead = lensOf(2, c - TB * 0.45),
    h = placed(2, c, P),
    H = see(lead, h),
    G = see(lead, on(...to)),
    free = Math.atan2(G[1] - H[1], G[0] - H[0]) + turn * RAD,
    m = j % 2 ? 1 : -1,
    gap = wide * RAD;
  return Array.from({ length: n }, (_, i) => {
    const a = free + gap / 2 + (i / (n - 1)) * (2 * Math.PI - gap),
      late = 0.1 * i,
      e = room(lead, ...rim(H[0], H[1], a), 480 + 80 * hash(i * 3.1 + j)),
      l = Math.hypot(h[0] - e[0], h[1] - e[1]),
      d = [(h[0] - e[0]) / l, (h[1] - e[1]) / l],
      q = [h[0] - d[1] * by, h[1] + d[0] * by, h[2] + 22 * (i % 3) - 22],
      o = [MOUTH[0] + 40 * Math.cos(a), MOUTH[1] + 40 * Math.sin(a), MOUTH[2] + 6];
    const C = turnOf(e, o, q),
      w = [-d[1] * loop, d[0] * loop, 0],
      C1 = C.map((x, z) => x + w[z]),
      C2 = C.map((x, z) => x - w[z]);
    return {
      r: 2,
      k: 'wing',
      s0: c - TB + late,
      c,
      T: TB - late,
      size: 0.48,
      w: 15 * m,
      a: i * 1.3,
      o,
      q,
      turn: e,
      p: [[c - TB + late, c, [o, C1, C2, q]]],
      v: q.map((x, z) => (3 * EASE * (x - C2[z])) / TB),
      ...(c === 48 ? { gone: c } : {}),
    };
  });
};
export const melon = (close = CLOSE, singles = SINGLES) => {
  const L = close.flatMap(ring);
  {
    const f = L.filter((x) => x.c === 24).reduce((a, b) => (b.v[0] < a.v[0] ? b : a)),
      h = placed(2, BACK - 0.1, heartOf(2, BACK - 0.1)).map((x, i) => x + [-30, 18, 0][i]),
      a = f.q.map((x, i) => x + (f.v[i] * (BACK - f.c)) / 3),
      e = room(lensOf(2, 26), 96, 560, 520);
    f.p.push([f.c, BACK, [f.q, a, e.map((x, i) => (8 * x - f.q[i] - 3 * a[i] - h[i]) / 3), h]]);
    f.hits = BACK;
  }
  singles.forEach(([c, m, w, dir], i) => {
    const T = 11,
      h = heartOf(2, c);
    L.push({
      r: 2,
      k: 'wing',
      s0: c - T,
      c,
      T,
      size: 0.4,
      w: 15 * m,
      a: 1.1 * i,
      b: m * (150 + 70 * hash(i + 3)),
      o: [MOUTH[0], MOUTH[1], MOUTH[2] + 6],
      q: placed(2, c, [h[0] + w * Math.cos(dir * RAD), h[1] + w * Math.sin(dir * RAD)]),
    });
  });
  return L;
};
FLYING[2].push(...melon());

[8, 16, 24, 32].forEach((s0, j) => {
  const T = 12,
    h = heartOf(2, s0 + T),
    g = Math.atan2(h[1] - MID[1], h[0] - MID[0]) / RAD;
  for (let i = 0; i < 30; i++) {
    const y = (k) => hash(j * 13 + i * 2.1 + k);
    fling(
      aside(
        (more) => ({
          r: 2,
          k: 'mom',
          s0: s0 + 0.3 * y(1),
          T,
          size: 0.3 + 0.06 * y(2),
          w: 6 * (y(3) - 0.5),
          ...out(g + 14 + (332 * (i + 0.5)) / 30 + more, WIDE + 14 * (y(4) - 0.5)),
        }),
        4,
      ),
    );
  }
});

for (let i = 0; i < 16; i++)
  fling({
    r: 3,
    k: 'shard',
    s0: BURST,
    T: 9.5,
    size: 0.46,
    w: (i % 2 ? 1 : -1) * (0.5 + 0.8 * hash(i)),
    ...out(22.5 * (i + 0.5), WIDE, 92),
  });

export const VINES = [
  [0, 32, 35.0, CROSSED, 223, 520, 300, 10],
  [0, 32, 35.4, CROSSED, 312, 520, 290, -10],
  [0, 40, 42.4, [CORNER[0], CORNER[1] - 4], 24, 640, -78, 12],
  [0, 40, 42.8, [CORNER[0], CORNER[1] + 6], -22, 640, -70, -12],
  [0, 44, 45.2, [FLED[0][0], FLED[0][1] - 8], 176, 460, 64, -12],
  [0, 48, 49.2, FLED[1], -66, 560, 210, -10],
  [1, 20, 26.6, [478, 219], 183, 520, 190, 8],
  [1, 24, 27.4, CAUGHT, 124, 620, 14, -10, 1],
  [1, 40, 43.4, round(84), 214, 560, -97, 8, 1],
].map(([r, hit, end, [x, y], deg, back, on_, sway, late], i) => {
  const c = Math.cos(deg * RAD),
    n = Math.sin(deg * RAD),
    a = dot(x - c * back, y - n * back, ZH + 80),
    d = dot(x + c * on_, y + n * on_, ZH - 40),
    p = (q, m) => [lerp(a[0], d[0], q) - n * m, lerp(a[1], d[1], q) + c * m, lerp(a[2], d[2], q)];
  return {
    i,
    r,
    hit,
    end,
    late,
    warn: hit - (r === 0 && hit > 40 ? 4.6 : 6),
    p: [a, p(0.33, sway), p(0.66, -sway * 0.8), d],
    thick: [12, 8.5],
  };
});
const thrust = (s, b) => {
  const u = (s - b) / 0.65 + 1;
  return u <= 0 ? 0 : u < 1 ? 0.25 + 0.75 * u * u : 1;
};

export const reach = (v, s, pass = 1) =>
  v.late && !pass ? 0 : thrust(s, v.hit) * (1 - E.in(norm(s, v.end, v.end + 2.2)));

const CUT = [640, 6, 130],
  GLINT = [902, -146, 130],
  TURN = Math.atan2(CUT[1] - GLINT[1], CUT[0] - GLINT[0]) / RAD,
  BROKEN = TOUCH + 0.075,
  READY = SLASH - 0.105,
  HEAVY = at(320, 240);
const shard = (i, t) => {
  const h = (k) => hash(i * 7.3 + k),
    b = [HEAVY[0] + 112 * (h(1) - 0.5), HEAVY[1] + 40 * (h(2) - 0.5), HEAVY[2] + 4],
    e = [b[0] + 420 * (h(3) - 0.5), b[1] - 60 - 330 * h(4), b[2] - 120 * h(5)],
    u = norm(t, BROKEN, READY - 0.09 * h(6)),
    m = u ** 0.55;
  return {
    p: b.map((v, n) => lerp(lerp(v, e[n], m), GLINT[n], E.in(u))),
    s: lerp(2.6, 1.05, clamp(u / 0.34) ** 0.7) * (0.75 + 0.5 * h(7)),
    r: 9 * (h(8) - 0.5) * u + h(9),
    u,
  };
};
const askew = (t) => {
  const a = t - SLASH,
    b = t - NUMBER;
  return t < SLASH || t >= when(3, MAD)
    ? 0
    : b < 0
      ? -0.1 * Math.exp(-a / 0.09) * Math.cos(a * 40)
      : 0.05 * (1 - sstep(t, when(3, DROP), when(3, MAD))) + 0.17 * Math.exp(-b / 0.15) * Math.cos(b * 27);
};

const gloom = (t) =>
  t < TOUCH || t >= when(3, DROP)
    ? 1
    : t < SLASH
      ? lerp(1, 0.34, E.out(norm(t, BROKEN - 0.03, BROKEN + 0.05))) * (t >= SLASH - 0.075 ? 0.75 : 1)
      : t < NUMBER
        ? lerp(1, 0.55, norm(t, SLASH + 0.05, NUMBER))
        : lerp(0.45, 1, E.io(norm(t, NUMBER + 0.16, NUMBER + 0.46)));

const SPOT = [214, 668],
  LEAN = -104;

export const GHOSTS = [
  [LOAD[0], -76, [236, 660]],
  [YANK, -168, [262, 606]],
  [LOAD[1], -122, [186, 652]],
];
export const hands = (t) => {
  const { r: r_, u, mad } = world(t),
    r = mad ? 3 : r_,
    g = GHOSTS.find(([z]) => t >= z - 0.05 && t < z + 0.1),
    put = (d, lean = LEAN, w = 0, o = {}) => ({
      tip: [SPOT[0] + 760 * d * Math.cos(lean * RAD), SPOT[1] + 760 * d * Math.sin(lean * RAD)],
      turn: lean - 43 + w,
      ...o,
    }),
    leaves = (a) => E.in(clamp((a - 2.2) / 4.5));
  if (g) {
    const [z, lean, tip] = g,
      c = Math.cos(lean * RAD),
      n = Math.sin(lean * RAD),
      v = Math.floor((t - z) * 60 + 1e-3),
      far = v < -1 ? 150 : v < 0 ? 46 : v < 4 ? 0 : 70;
    return [0, 1, 2].map((i) => ({
      tip: [tip[0] + (far + 64 * i) * c + 13 * i * n, tip[1] + (far + 64 * i) * n - 13 * i * c],
      turn: lean - 43 + 3 * i,
      black: 0.84,
      a: [1, 0.55, 0.28][i],
      s: 1.12,
    }));
  }
  if (r === 0) return u < 7 ? [put(leaves(u))] : [];
  if (r === 2) return u < 50.5 ? [] : [put(u < 56 ? 1 - E.in(norm(u, 50.5, 56)) : leaves(u - 56), -126)];
  if (r !== 3) return [];
  const a = CUTS[3];
  if (u < 20.5 || (u > a + 5 && u < MAD - 3)) return [];
  if (u < a) return [put(lerp(1, 0.1, E.in(norm(u, 20.5, a))))];
  if (u <= a + 5) {
    const v = norm(u, a, a + 4);
    return [put(0.1 + 0.9 * E.out(v), LEAN, -50 * v)];
  }
  if (u < MAD) return [put(1 - E.in(norm(u, MAD - 3, MAD)))];
  return [
    put(
      0.15 * Math.sin(Math.PI * clamp(mad.k)) ** 0.7,
      LEAN,
      (2 + 0.7 * mad.n) * Math.sin(mad.n * 5.3) * (1 - sstep(u, 62, 63.6)),
    ),
  ];
};
const FACES = [
    32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
  ],
  GLOW = [
    [1, 0.24, 0.18],
    [0.7, 1, 0.55],
    [1, 0.62, 0.2],
    [1, 0.86, 0.66],
  ],
  NAME = ['pom', 'dat', 'mom'];

const HITS = [
  [
    [0, 1],
    [16, 0.5],
    [20, 0.4],
    [24, 0.4],
    [28, 0.45],
    [32, 1],
    [40, 0.9],
    [44, 0.7],
    [48, 0.75],
  ],
  [
    [0, 1],
    [8, 0.8],
    [16, 0.9, 1],
    [20, 0.9],
    [24, 1.1, 1],
    [40, 0.8, 1],
    [44, 0.5],
  ],
  [
    [0, 1],
    [4, 0.7],
    [16, 0.8],
    [24, 0.8],
    [28, 1.1],
    [32, 0.8],
    [40, 0.8],
    [48, 1],
    [52, 1],
  ],
  [
    [0, 1],
    [BURST, 1],
    [18, 1],
    [26, 1],
    [SIXTEEN, 1],
  ],
];

export const FLIES = (n, i, { from, span, bits = 24, seed = 0 }) => {
  const h = (k) => hash(i * 9.1 + 17 * n + k + seed);
  return {
    a: from + span * ((i + 0.9 * h(1)) / bits),
    q: n * (230 + 640 * h(2)),
    z: 260 * h(3),
    s: h(6),
    r: 6.28 * h(4),
    w: 26 * (h(5) - 0.5),
  };
};
const breaks = (p, v, n, q, F) => {
  const z = p[2] + 6,
    slow = (y) => ((1 - Math.exp(-3.2 * y)) / 3.2) * 2.2;
  if (v < 0.62)
    for (let i = 0; i < q.arms; i++) {
      const h = (k) => hash(i * 3.3 + k + 5),
        a = q.from + q.span * ((i + 0.5) / q.arms) + 0.3 * (h(1) - 0.5),
        w = n * (330 + 190 * h(2)),
        f = (y) => [
          p[0] + 26 * Math.cos(a) + w * Math.cos(a) * slow(y),
          p[1] + 26 * Math.sin(a) + (w * Math.sin(a) - 120) * slow(y) + 980 * y * y,
          z + 420 * y,
          2.1 * i + (i % 2 ? -1 : 1) * (11 + 6 * h(3)) * y,
        ],
        o = f(v),
        e = f(v + SH);
      F.push({
        k: `arm${i % 3}`,
        x: o[0],
        y: o[1],
        z: o[2],
        r: o[3],
        s: 0.42,
        flat: 0.75 + 0.25 * Math.cos(v * 17 + i * 2),
        light: 0.92,
        gone: sstep(v, 0.4, 0.62) * 0.95,
        to: e.map((y, j) => y - o[j]),
      });
    }
  if (v < 0.55)
    for (let i = 0; i < (q.bits || 24); i++) {
      const g = FLIES(n, i, q),
        f = (y) => [
          p[0] + g.q * Math.cos(g.a) * slow(y),
          p[1] + (g.q * Math.sin(g.a) - 130) * slow(y) + 900 * y * y,
          z + g.z * y,
          g.r + g.w * y,
        ],
        o = f(v),
        e = f(v + SH),
        k = 1 - norm(v, 0.3, 0.55);
      if (k > 0)
        F.push({
          k: i % 2 ? 'mom' : `bit${(i / 2) % 5}`,
          x: o[0],
          y: o[1],
          z: o[2],
          r: o[3],
          s: (i % 2 ? 0.2 + 0.16 * g.s : 0.38 + 0.42 * g.s) * k,
          light: 0.92,
          to: e.map((y, j) => y - o[j]),
        });
    }
};

export const BREAKS = [
  [BACK, placed(2, BACK, RINGED[2]), 1, { from: 1.6, span: 3.6, arms: 3 }],
  [48, placed(2, 48, RINGED[4]), 1.35, { from: -0.77, span: 5.58, arms: 12, bits: 54, seed: 81 }],
];

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 96 }),
    thin = lines(S, { n: 64 }),
    seeds = await pips(S, { n: 1000 }),
    blow = slash(S),
    G = await glassed(S, seeds.sheet, { hands: 3 }),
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
  const saved = text(S, ['档案 2 已保存'], { x: 44, y: 644, k: 2.75, color: [1, 1, 0.02], ...glass, order: 62 }),
    loaded = text(S, ['档案 2 已读取'], { x: 44, y: 644, k: 2.75, ...glass, order: 62 });
  const THROWS = [
    HEADS,
    Array.from({ length: 23 }, (_, i) => 2 + 2 * i),
    [...new Set(FLYING[2].filter((f) => f.k === 'wing').map((f) => Math.round(f.s0 * 2) / 2))].sort((a, b) => a - b),
    [BURST],
  ];
  let st = null,
    tf = 0;
  const state = (t) => {
    const w = world(t),
      { r, s, held, mad } = w,
      l = HITS[r].findLast(([q, , late]) => s >= q && (!late || w.pass)) || HITS[r][0],
      ago = mad ? mad.v * SIX : (s - l[0]) * SIX,
      still = held ? 0 : 1;
    return {
      ...w,
      ago: held ? 9 : ago,
      hard: still * (mad ? 0.5 + 0.03 * mad.n : l[1]) * Math.exp(-ago / 0.11),
      beat: (s % 4) * SIX,
      drum: mad ? 0.6 * Math.exp(-ago / 0.075) : still * Math.exp(-((s % 4) * SIX) / 0.075),
    };
  };
  return {
    cuts: PRESSES.flatMap((p) => [when(3, MAD + p), when(3, MAD + p) + WINK]),
    dom(t, fx) {
      tf = t;
      const q = (st = state(t)),
        { r, s, held, mad } = q,
        R = mad ? 3 : r,
        eye = lens(t),
        ez = 1559.3 / eye.zoom,
        nx = world(t + SH),
        same = nx.r === r && nx.held === held && nx.mad?.n === mad?.n && nx.pass === q.pass && Math.abs(nx.s - s) < 9,
        s2 = same ? s + (nx.s - s) * (held === 2 ? 0.35 : 1) : s + (held ? 0 : SH / SIX),
        clock = START + s * SIX,
        [hx, hy] = heartOf(r, s, q.pass),
        here = placed(r, s, [hx, hy], eye),
        heart = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        P = [],
        H = [],
        L = [],
        F = [],
        T = [],
        front = [],
        tick = Math.floor(t * 30);
      const lost = R === 3 ? Math.exp(-Math.max(0, t - SLASH) / 0.13) * (t >= SLASH ? 1 : 0) : 0,
        light_ = r === 2 && s >= CUTS[2] ? Math.exp((-(s - CUTS[2]) * SIX) / 0.13) : 0,
        cut = Math.max(lost, light_),
        shake = q.ago < 0.24 ? [0, 9].map((k) => (hash(tick + k) - 0.5) * 12 * (1 - q.ago / 0.24)) : [0, 0];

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
          const w = a - EYES[i][4] * RAD;
          return [22 * Math.cos(w), 11 * Math.sin(w)];
        }
        const id = g === 'eye' ? 40 + i : 50 + i,
          d = 0.7 + 0.5 * hash(Math.floor(clock * 6 + 9 * hash(id)) + id);
        return g === 'eye' ? [9 * Math.cos(a) * d, 5 * Math.sin(a) * d] : [4 * Math.cos(a) * d, 7 * Math.sin(a) * d];
      };
      const how = (g) => {
        if (g === 'mon' || g === 'burst' || g === 'jaw') return null;
        if (g === 'arm') return { dy: 44 * q.drum - 12, dr: -0.12 * q.drum };
        if (g === 'maw') return { s: 1 + 0.12 * q.drum };
        if (g === 'thorn') return { dr: 0.1 * q.drum };
        if (g === 'six') return { glow: 0.16 + 0.5 * q.hard };
        return {};
      };
      const [parts, hoses] = body(clock, {
        how,
        wild: r === 3 && s > 2 && s < BURST ? 0.12 : 1.35 + 0.8 * q.drum,
        jolt: [shake[0] + 9 * cut * Math.sin(t * 70), shake[1] + 7 * q.drum - 7 * cut],
        look,
        lid: (i, you) =>
          you ? 3 : t >= SLASH && t < when(3, DROP) ? 0 : hash(Math.floor(clock * 9) * 1.7 + i * 5.1) < 0.08 ? 1 : 3,
      });
      P.push(...parts);
      H.push(...hoses);
      const over = askew(t);
      if (over)
        for (const p of P) {
          const x = p.x - 320,
            y = p.y - 160,
            c = Math.cos(over),
            n = Math.sin(over);
          p.x = 320 + x * c - y * n;
          p.y = 160 + x * n + y * c;
          p.r = (p.r || 0) + over;
        }

      const live = mad && !mad.wink,
        step = STEPS[r].filter((k) => s >= k).length,
        since = (s - (THROWS[r].findLast((k) => s >= k) ?? -99)) * SIX,
        opened = (s - (STEPS[r].findLast((k) => s >= k) ?? -99)) * SIX,
        pop = held ? 0 : 0.1 * kick(opened, 0.22, 0.22) + 0.06 * kick(since, 0.16, 0.3),
        fr = { x: MOUTH[0] + 2 * shake[0], y: MOUTH[1] + 2 * shake[1] + 12 * q.drum, z: MOUTH[2], light: 0.86 },
        n16 = mad ? 3 * mad.n + 1 : 0;
      if (live) {
        const k = Math.floor(hash(n16 * 3.7) * 3),
          i = (n16 * 3) % 5;
        F.push({
          ...fr,
          k: n16 % 7 === 3 ? 'hura' : `${NAME[k]}_${i}`,
          s: 0.72 * (1 + 0.12 * kick(mad.v * SIX + 0.02, 0.2, 0.3)),
          r: 0.5 * (hash(n16) - 0.5),
        });
      } else if (r < 3)
        F.push({
          ...fr,
          k: `${NAME[r]}_${step}`,
          s: (0.62 + 0.055 * step) * (1 + pop),
          r: r === 1 ? (arms(s + TM) - 45) * RAD : r === 2 ? 0.3 * (s > 4 ? s - 4 : 0) : 0.05 * kick(opened, 0.3, 0.2),
        });
      else if (s < BURST)
        F.push({
          ...fr,
          k: 'hura',
          s: 0.7 * (1 + (s >= CLICK ? 0.02 : 0)),
          r: 0,
          x: fr.x + (s >= CLICK ? 3 * (hash(Math.floor(t * 40)) - 0.5) : 0),
        });
      if (r === 3 && s >= BURST && !mad)
        P.push({
          n: 'gob',
          f: t >= SLASH && t < when(3, DROP) ? 1 : 3,
          x: 320.5 + shake[0],
          y: 240 + shake[1],
          z: 33,
          s: 0.36 * (1 + 0.1 * kick((s - BURST) * SIX, 0.2, 0.2)),
          r: over,
          own: 2.8,
        });
      front.push([
        320,
        236,
        120,
        held ? 0.9 : 0.9 + (r === 3 ? 5.5 * Math.exp(-since / 0.07) : 1.5 * Math.exp(-since / 0.1)),
        GLOW[r],
        r === 3 ? 240 : 170,
      ]);

      const hs = see(eye, here);
      for (const f of FLYING[r]) {
        if (!lives(f, s)) continue;
        const p = way(f, s);
        if (p[2] > ez - 40) continue;
        const e = way(f, s2),
          n = clamp(p[3]);
        F.push({
          k: f.k,
          x: p[0],
          y: p[1],
          z: p[2],
          s: grown(f, n),
          r: turned(f, s),
          flat:
            f.k === 'wing'
              ? tilted(f, s)
              : f.k === 'shard'
                ? lerp(1, 0.7 + 0.3 * Math.cos(s * 0.9 + 3 * f.a), Math.min(1, 3 * n))
                : 1,
          light: f.k === 'shard' ? 1.12 : 0.92,
          to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], turned(f, s2) - turned(f, s)],
        });
      }
      if (r === 3 && s >= BURST && s < BURST + 9) {
        const v = (s - BURST) * SIX,
          f = (i, x) => {
            const h = (k) => hash(i * 9.7 + k),
              a = 6.283 * h(1),
              c = 520 + 1500 * h(2) ** 2,
              d = (c * (1 - Math.exp(-2.6 * x))) / 2.6;
            return [
              MOUTH[0] + (60 + d) * Math.cos(a),
              MOUTH[1] + (60 + d) * Math.sin(a) + 520 * x * x,
              MOUTH[2] + 20 + 760 * h(3) * x,
              a + (h(4) - 0.5) * 26 * x,
            ];
          };
        for (let i = 0; i < 64; i++) {
          const p = f(i, v),
            e = f(i, v + SH),
            k = hash(i * 9.7 + 6);
          F.push({
            k: 'shard',
            x: p[0],
            y: p[1],
            z: p[2],
            s: (0.05 + 0.13 * k * k) * (1 - norm(v, 0.35, 0.7)),
            r: p[3],
            light: 1.05,
            to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], e[3] - p[3]],
          });
        }
        if (v < 0.2)
          T.push({
            a: [MOUTH[0], MOUTH[1], MOUTH[2] + 30],
            r: 130 + 700 * E.out(v / 0.2),
            w: 26 * (1 - v / 0.2),
            c: [1, 0.86, 0.66],
            g: 1,
          });
      }
      if (live) {
        const v = mad.v * SIX;
        for (let i = 0; i < 16; i++) {
          const a = ((i + 0.5) / 16) * 6.283 + n16,
            d = 60 + 620 * v;
          F.push({
            k: ['pom', 'dat', 'mom'][n16 % 3],
            x: MOUTH[0] + d * Math.cos(a),
            y: MOUTH[1] + d * Math.sin(a),
            z: MOUTH[2] + 20 + 500 * v,
            s: 0.34,
            r: a,
            light: 0.92,
            to: [620 * SH * Math.cos(a), 620 * SH * Math.sin(a), 500 * SH, 0],
          });
        }
      }
      if (r === 2 && !mad)
        for (const [z, p, n, o] of BREAKS) {
          const v = (s - z) * SIX;
          if (v >= 0 && v < 0.62) breaks(p, v, n, o, F);
        }

      for (const v of VINES) {
        if (v.r !== r || (v.late && !q.pass) || mad) continue;
        const b = v.hit;
        if (s < b + 0.4) {
          const on = (s - v.warn) * SIX - (v.i % 2) / 30;
          if (on >= 0)
            for (const m of [-1, 1]) {
              const [p, e] = [v.p[0], v.p[3]],
                l = Math.hypot(e[0] - p[0], e[1] - p[1]),
                nx_ = (-(e[1] - p[1]) / l) * 7 * m,
                ny = ((e[0] - p[0]) / l) * 7 * m,
                f = 1.35;
              T.push({
                a: at0(p[0] + nx_, p[1] + ny, p[2]),
                b: at0(lerp(p[0], e[0], f) + nx_ * 0.8, lerp(p[1], e[1], f) + ny * 0.8, lerp(p[2], e[2], f)),
                w: 2.2,
                c: warned(on),
                g: 0.95,
              });
            }
        }
        const o = reach(v, s, q.pass);
        if (o <= 0.01) continue;
        const stood = (s - b) * SIX,
          qv = held ? 0 : 1.8 * Math.exp(-Math.max(0, stood) / 0.12) * Math.sin(stood * 60),
          p = v.p.map((z, j) => [z[0] + qv * j, z[1], z[2]]),
          e = along(p, o),
          e1 = along(p, Math.max(0, o - 0.04)),
          e2 = along(p, reach(v, s2, q.pass)),
          to = [e2[0] - e[0], e2[1] - e[1], e2[2] - e[2]];
        H.push({ p, r: v.thick, kind: 5, out: o, seed: v.i + 3 * r });
        P.push({
          n: 'hand',
          f: v.late && v.hit === 24 ? 2 : stood < 0.09 ? 0 : stood < 0.17 ? 1 : 2,
          x: e[0],
          y: e[1],
          z: e[2] + 1,
          s: 0.24,
          px: 100,
          py: 292,
          r: Math.atan2(e[1] - e1[1], e[0] - e1[0]) + Math.PI / 2,
          flip: v.i % 2 ? 1 : -1,
          to: [...to, 0],
        });
      }

      const popped = (s - POPS[r]) * SIX,
        touched = (s - TOUCHES[r]) * SIX,
        press_ = touched >= 0;
      if (popped >= 0 && touched < 0.1 && !mad && (r !== 1 || q.pass)) {
        const o = r === 3 ? E.out(norm(s, BURST, BURST + 6)) : 1,
          a = on(...FIGHT[r], -8),
          b = a.map((v, i) => lerp(MOUTH[i], v, o)),
          k = 1 + 0.5 * Math.exp(-popped / 0.07) * Math.cos(popped * 40);
        L.push({
          k: 'fight',
          x: b[0],
          y: b[1] + (press_ ? 7 : 0),
          z: b[2],
          s: 1.05,
          sx: press_ ? 1.12 : 1 / k ** 0.4,
          sy: press_ ? 0.72 : k,
          c: [1, 1, 0.1],
          lay: 0,
          bri: (press_ ? 1.3 : 1) / gloom(t),
        });
      }
      if ((r === 1 || r === 2) && press_ && !mad && s < (r === 2 ? CUTS[2] + 0.3 : 64)) {
        const u = r === 2 ? norm(s, TOUCHES[2], CUTS[2] - 0.4) : norm(s, TOUCHES[1], 48.2);
        T.push({
          a: on(FIGHT[r][0], FIGHT[r][1] - 8),
          b: at0(318, 20, 60),
          w: 5,
          c: PINK,
          from: r === 2 ? E.in(u) : 0.4 * u,
          to: Math.min(1, E.out(u) + 0.02),
        });
      }
      if (r === 2 && s >= CUTS[2]) {
        const f = Math.min(5, Math.floor((s - CUTS[2]) * SIX * 30));
        [
          [-6, 0, 24],
          [-1, 20, 52],
          [-7, 44, 84],
          [-2, 74, 118],
          [2, 104, 150],
        ].forEach(([x, a, b]) => {
          const y0 = Math.max(a, (f - 5) * 34 - 4),
            y1 = Math.min(b, 26 + f * 34);
          if (y1 > y0)
            for (const [w, c, z] of [
              [15, [0, 0, 0], 70],
              [8.5, PINK, 72],
            ])
              T.push({
                a: at0(322 + x, y0 - 8 - (w > 10 ? 2 : 0), z),
                b: at0(322 + x, y1 - 8 + (w > 10 ? 2 : 0), z),
                w,
                c,
              });
        });
      }
      if (r === 3) {
        if (t >= BROKEN && t < SLASH - 0.02)
          for (let i = 0; i < 46; i++) {
            const a = shard(i, t),
              b = shard(i, t + SH);
            if (a.u < 1)
              L.push({
                k: `shard${i % 4}`,
                x: a.p[0],
                y: a.p[1],
                z: a.p[2],
                s: a.s,
                r: a.r,
                c: i % 5 ? [1, 0.5, 0.12] : [1, 0.9, 0.62],
                lay: 1,
                bri: 1 / gloom(t),
                to: [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2], b.r - a.r],
              });
          }
        const u = t - SLASH,
          g = norm(t, READY - 0.05, SLASH - 0.045);
        blow.set(
          t >= TOUCH && u < 0.4
            ? {
                at: CUT,
                turn: TURN,
                u: u >= 0 ? u : null,
                glint: GLINT,
                shine: u < 0 && g > 0 ? (g < 0.55 ? E.out(g / 0.55) : 1 - 0.75 * E.in((g - 0.55) / 0.45)) : 0,
                gain: 1 / gloom(t),
              }
            : null,
        );
        if (slipped(u)) {
          const w = see(eye, CUT);
          fx.cut = [w[0] / 1280, w[1] / 720, TURN * RAD, slipped(u)];
        }
        fx.exposure *= gloom(t);
        const d = t - NUMBER,
          fall = when(3, DROP);
        if (d >= -0.016 && t < fall + 0.34) {
          const w = 1500 * E.out(norm(d, -0.016, 0.16)),
            y = 160 + 9 * kick(d, 0.16, 0.16),
            l = 1 - Math.floor(norm(t, fall + 0.12, fall + 0.34) * 6) / 6;
          for (const [h, c, z] of [
            [52 * l, [0, 0, 0], 66],
            [43 * l, [0.02, 1, 0.13], 68],
          ])
            T.push({ a: at0(320 - w, y, z), b: at0(320 + w, y, z), w: h, c, g: 1 / gloom(t) });
        }
        if (d >= 0 && !mad)
          for (const [k, dx, h] of [
            ['n1', -52, 0],
            ['n6', 44, 0.05],
          ]) {
            const f = (x) => {
                const v = Math.max(0, x - fall - h),
                  a = at0(
                    322,
                    100 -
                      (x < fall
                        ? 26 * Math.abs(Math.sin(Math.min(1, Math.max(0, x - NUMBER - h) / 0.3) * Math.PI))
                        : 0),
                    74,
                  );
                return [a[0] + dx + (dx * 1.6 - 20) * v, a[1] - 160 * v + 1500 * v * v, a[2] + 500 * v];
              },
              p = f(t),
              e = f(t + SH),
              v = Math.max(0, t - fall - h);
            L.push({
              k,
              x: p[0],
              y: p[1],
              z: p[2],
              s: 5.2,
              sy: 1 + 0.5 * Math.exp(-d / 0.06) * Math.cos(d * 34),
              r: (dx < 0 ? -1 : 1) * 2.4 * v,
              to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
              bri: 1 / gloom(t),
            });
          }
      } else blow.set(null);

      const v = [heartOf(r, s + 0.15, q.pass), heartOf(r, s - 0.15, q.pass)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = held ? 0 : clamp(Math.hypot(...sp) / 7),
        side = Math.abs(sp[0]) > Math.abs(sp[1]),
        e = placed(r, s2, heartOf(r, s2, q.pass), eye);
      if (held === 2)
        for (let i = 5; i > 0; i--) {
          const p = placed(r, s + 1.15 * i, heartOf(r, s + 1.15 * i, q.pass), eye);
          if (Math.hypot(p[0] - here[0], p[1] - here[1]) > 17)
            L.push({ k: 'heart', x: p[0], y: p[1], z: p[2] - i, s: LIFESIZE, bri: 0.62 - 0.1 * i });
        }
      L.push({
        k: 'heart',
        x: here[0],
        y: here[1],
        z: here[2],
        s: LIFESIZE,
        sx: 1 + (side ? 0.12 : -0.08) * fast,
        sy: 1 + (side ? -0.08 : 0.12) * fast,
        bri: (held ? 1 : flicker(t, HURTS)) / gloom(t),
        to: [e[0] - here[0], e[1] - here[1], e[2] - here[2], 0],
      });
      front.push([heart[0] - 90, heart[1] - 120, heart[2] + 210, 0.9, [0.92, 0.95, 1], 260]);
      if (r < 3 && !mad) front.push([150, 130, 900, 0.9, [0.92, 0.95, 1], 420]);
      fly.set(L);
      thin.set(T);
      seeds.set(F);
      const g = Math.floor((clock - START) * 11 + 1e-6),
        laughs = held || (r > 0 && s < 3) || mad || (r === 1 && q.pass && s < 21.5 && q.u >= 28),
        pic = laughs
          ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3]
          : PIC.old - 1 + FACES[((g % FACES.length) + FACES.length) % FACES.length],
        snow =
          r === 0 && t < START + 0.05
            ? 0.7
            : t >= SLASH && t < NUMBER
              ? 1
              : t >= NUMBER && t < when(3, DROP)
                ? 0.5
                : mad && mad.v < 0.35
                  ? 0.5
                  : 0.04;
      him.set(P, H, {
        lamp: [318, 84, 190, (1.5 + 0.8 * q.drum + 1.3 * q.hard) * (0.9 + 0.2 * hash(Math.floor(clock * 22)))],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, 0.42 + 0.5 * q.hard, 460],
        face: pic,
        late: pic,
        bright: 1.25,
        snow,
        torn: 1 + 7 * q.hard + 10 * cut + (held ? 6 : 0),
        hold: cut > 0.4 ? 0.2 : 0,
        clock: t,
        depth: 640,
        all: 0.022,
        front: front.slice(0, 4),
      });
      Object.assign(fx, { vignette: 0.26, bloom: 0.15 });
      fx.chroma += 0.007 * Math.exp(-q.ago / 0.06) * Math.min(1, q.hard + 0.3) + 0.004 * cut;
      fx.least = q.ago < 0.05 || held === 2 ? 16 : R === 3 && s > 17 ? 0 : 13;

      const hp = [hs[0] / 1280, hs[1] / 720],
        load = [...LOAD, YANK].find((z) => t >= z - 0.02 && t < z + 0.085),
        ghost = GHOSTS.find(([z]) => z === load),
        b = (q.back || 0) * SIX,
        soft =
          R > 0 && R < 3 && q.u < 2 ? 1 - q.u / 2 : r === 1 && q.pass && q.u >= 28 && q.u < 30 ? 1 - (q.u - 28) / 2 : 0;
      fx.trip = [];
      if (ghost)
        fx.trip.push({
          frag: SNOWED,
          v0: [1, t, 0, 0],
          v1: [
            (ghost[2][0] + 150 * Math.cos(ghost[1] * RAD)) / 1280,
            (ghost[2][1] + 150 * Math.sin(ghost[1] * RAD)) / 720,
            0.46,
            0,
          ],
        });
      if (q.quick)
        fx.trip.push({
          frag: TAPE,
          v0: [held === 1 ? 1.3 : 0.26, t, 1.1 - 4 * b, 0.1],
          v1: [held === 1 ? 0.16 : 0, 0.2, ...hp],
          v2: [0, 0, 0, 0],
        });
      if (held)
        fx.trip.push({
          frag: REWIND,
          v0: [held === 1 ? 0.92 : 1, t, 0.3 + (held === 1 ? 0 : q.quick ? 3.4 : 2.5) * b, q.quick ? 1.0 : 1.35],
          v1: [...hp, q.quick ? 0.3 : 0.15, 0.22],
        });
      if (mad) {
        if (mad.wink) fx.trip.push({ frag: REWIND, v0: [0.94, t, 3.7 * hash(mad.n), 1.6], v1: [...hp, 0.12, 0.3] });
        const a = (0.42 + 0.06 * mad.n) * (1 - mad.k) + 0.03 * mad.n;
        fx.trip.push({
          frag: TAPE,
          v0: [a, t, hash(tick), 0.06],
          v1: [0.05 + 0.018 * mad.n, 0.22, ...hp],
          v2: [0, 0, 0, 0],
        });
      }
      if (soft > 0)
        fx.trip.push({ frag: TAPE, v0: [0.55 * soft, t, hash(tick), 0.06], v1: [0, 0.14, ...hp], v2: [0, 0, 0, 0] });
      if (!fx.trip.length) delete fx.trip;
      const now = last(LIFE, t, 1),
        hurt = LIFE.findLast(([z]) => t >= z),
        before = LIFE[Math.max(0, LIFE.indexOf(hurt) - 1)][1];
      life.now = lerp(before, now, E.out(norm(t, hurt[0], hurt[0] + 0.12)));
      life.lost = t - hurt[0];
    },
    pose(t, c) {
      const q = st,
        { s, mad } = q,
        u = clamp((t - tf) / SH + 0.5),
        v = lens(t);
      Object.assign(c, { fov: 26, ...v });
      if (!q.held) {
        c.y += (11 * q.hard * kick(q.ago, 0.14, 0.18) + 5 * kick(q.beat, 0.13, 0.28)) / v.zoom ** 0.6;
        c.roll += 0.9 * q.hard * kick(q.ago, 0.17, 0.16);
      }
      c.x += (5 * wander(t * 1.3, 3)) / v.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / v.zoom;
      him.shut(u);
      fly.shut(u);
      seeds.shut(u);
      thin.show();
      blow.show();
      deep.set({
        red: 0.24 + 0.34 * q.hard + 0.1 * q.drum,
        at: [640, 560],
        time: START + s * SIX,
        breath: 1,
        stars: 0,
        rings: 0.3 * (START + s * SIX),
        full: 0.5,
      });
      was.vis = life.vis = true;
      if (q.held) {
        life.v0 = [0.56, 0.63, 0.67, 0];
        was.v0 = [0.12, 0.14, 0.15, 0];
      }
      {
        const w = W * life.now,
          j = life.lost < 0.35 && t > STRUCK[0] ? (Math.floor(life.lost * 30) % 2 ? 3 : -3) : 0;
        life.clip = [0, 0, w, 26];
        was.x = life.x = 640 - W / 2 + j;
      }

      const n = [START, LOAD[0], YANK, LOAD[1], LOAD[2]].findLast((z) => t >= z),
        since = mad ? mad.v * SIX : t - n,
        read = !!mad || n > START,
        dy = 6 * kick(since, 0.16, 0.3),
        a = mad || since < 14 * SIX ? 1 : since < 18 * SIX ? 0.6 : 0.34,
        big = read ? 1 + (mad ? 0.3 : 1.25) * Math.exp(-(Math.floor(since * 30) / 30) / 0.075) : 1,
        hot = since < (mad ? 0.06 : 0.4);
      saved.show(read ? 0 : 99, { a, dy });
      loaded.show(read ? 99 : 0, {
        a,
        dy,
        s: big,
        px: 0,
        py: 50,
        v1: !hot ? [1, 1, 1, 1] : Math.floor(since * 24) % 2 ? [1, 1, 0.02, 1] : [1, 0.07, 0.04, 1],
      });
      G.hands(hands(t));

      if (mad) {
        const hot_ = Math.exp((-mad.v * SIX) / 0.09);
        G.brand(c, {
          at: at0(318, 65.5, 1),
          dot: 4.35 * (1 + 0.1 * hot_),
          heat: 0.18 + 0.045 * mad.n + 0.85 * hot_,
          time: t,
          n: mad.n,
          dx: 9 * hot_ * (hash(mad.n * 3) - 0.5),
          dy: 7 * hot_ * (hash(mad.n * 5 + 1) - 0.5),
          turn: 4 * (hash(mad.n * 1.9) - 0.5) * Math.min(1, mad.n / 4),
        });
      } else G.brand(c, null);
    },
  };
}
export const M3 = [{ id: 'm3', name: '主战 3 · 裂开与爆籽 · 档案 2 已读取', t0: START, t1: OVER, build }];
