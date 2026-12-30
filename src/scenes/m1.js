import { E, T0, bar as B, clamp, lerp, sstep, norm, hash, last, kick, spring, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { flicker } from '../ui/hurt.js';
import { sunk } from '../ui/funnel.js';
import { noose } from '../ui/noose.js';
import { shots, lines, warned, ringed } from '../ui/shots.js';
import { tug } from '../ui/tug.js';
import { text, SOUL } from '../ui/pix.js';
import { AREOLES } from '../data/giant.js';

export const SAVED = B(0, 8),
  STARS = B(1),
  ROLL = B(2, 8),
  POP = B(2, 10),
  FIRE = [B(3), B(3, 8)],
  WARN = [B(4), B(4, 11), B(5, 3)],
  STRIKE = [B(4, 8), B(5), B(5, 8)],
  CLUTCH = B(5, 10),
  SHUT = B(5, 12),
  BUTTON = B(6),
  BURST = [B(6, 4), B(6, 8), B(6, 10), B(6, 14)],
  TOUCH = B(7),
  SLASH = B(7, 4),
  ONE = B(7, 8),
  DROP = B(8),
  CLOSE = B(8, 8),
  SNIFF = [B(8, 12), B(8, 14)],
  ROUND1 = B(9),
  ROUND2 = B(9, 8),
  GRAB = B(10),
  LAST = B(10, 10),
  DEAD = B(11);

export const RINGS = [
  [11, 12, 13, 14, 15].map((s) => B(2, s)),
  [3, 4, 5, 6, 7].map((s) => B(3, s)),
  [2, 4, 6, 8, 9].map((s) => B(10, s)),
];
const FAR = 1559.3 / 0.75,
  ZH = 1100,
  SH = 0.0092;

export const at = (x, y, z = ZH) => {
    const k = (FAR - z) / FAR;
    return [640 + (x - 320) * 2 * k, 360 + (y - 240) * 2 * k, z];
  },
  dot = (x, y, z = ZH) => {
    const [X, Y] = at(x, y, z);
    return [X / 2, (Y + 120) / 2, z / 2];
  };

export const LIFESIZE = 0.942;

const WAY = [
  [0, 320, 400],
  [14, 320, 400],
  [18.25, 320, 400],
  [20, 355, 400],
  [28, 355, 400],
  [30, 395, 400],
  [31.5, 373.8, 378.8],
  [33.5, 373.8, 378.8],
  [35, 403.8, 378.8],
  [51.5, 403.8, 378.8],
  [53, 403.8, 408.8],
  [54.5, 433.8, 408.8],
  [56, 403.8, 408.8],
  [58.5, 403.8, 408.8],
  [60, 373.8, 408.8],
  [61.5, 352.6, 430],
  [63, 322.6, 430],
  [64.5, 322.6, 460],
  [66, 292.6, 460],
  [67.25, 292.6, 460],
  [69.25, 332.6, 460],
  [71.25, 360.9, 431.7],
  [78.25, 360.9, 431.7],
  [79.75, 360.9, 401.7],
  [81.75, 320.9, 401.7],
  [85.5, 320.9, 401.7],
  [88, 370.9, 401.7],
  [93, 370.9, 401.7],
  [94, 142, 430],
  [99.75, 142, 430],
  [102.25, 177.4, 394.6],
  [103.75, 207.4, 394.6],
  [104.75, 207.4, 394.6],
  [106.25, 237.4, 394.6],
  [110.9, 320, 370],
  [112, 320, 392],
  [114, 320, 424],
  [132, 320, 424],
  [136, 320, 400],
  [176, 320, 400],
].map(([s, x, y]) => [B(0, s), x, y]);
const walk = (t) => {
  const i = WAY.findLastIndex((k) => t >= k[0]);
  if (i < 0) return WAY[0].slice(1);
  if (i >= WAY.length - 1) return WAY.at(-1).slice(1);
  const [a, x, y] = WAY[i],
    [b, u, v] = WAY[i + 1],
    k = (t - a) / (b - a);
  return [lerp(x, u, k), lerp(y, v, k)];
};

export const HELD = noose({ close: CLOSE, sniff: SNIFF, round1: ROUND1, round2: ROUND2, grab: GRAB, dead: DEAD });
export const heartAt = (t) => {
  if (t >= CLOSE) {
    const [x, y] = HELD.heart(t);
    return [320 + x, 400 + y];
  }
  let x = 0,
    y = 0;
  for (let i = -2; i <= 2; i++) {
    const p = walk(t + i * 0.008);
    x += p[0] / 5;
    y += p[1] / 5;
  }
  return [x, y];
};

export const LIFE = [
  [T0, 1],
  [STRIKE[2] + 0.06, 0.62],
  [GRAB, 0.44],
  [DEAD - 0.12, 0.3],
  [DEAD - 0.06, 0.16],
  [DEAD, 0],
];

const EYE = [
    [194, 131],
    [447, 131],
  ],
  HIT = [0, 4, 8, 10, 14];

export const TUNE = { sway: 0.78, first: 6.07, spin: [1.02, 0.49], under: 23.81 };

export const rain = (h) => {
  const L = [];
  for (let n = 0; n < 23; n++)
    for (const e of [0, 1]) {
      const t0 = STARS + n * 0.0789474,
        m = e ? -1 : 1,
        [x, y] = EYE[e],
        turn = HIT.indexOf(n % 16),
        [p, q] = h(t0),
        a = Math.atan2(p - x, q - y) + TUNE.sway * Math.sin(n * 0.52 + e * 1.9 + TUNE.first);
      L.push({
        t0,
        T: 0.92,
        e,
        q: [x + 330 * Math.sin(a), y + 330 * Math.cos(a)],
        kind: 0,
        w: m * (3 + 2 * hash(n + e * 40)),
      });
      if (turn >= 0 && n < 22 && (turn + (n >> 4)) % 2 === e) {
        const s = t0 - 0.03,
          [u, v] = h(s),
          b = Math.atan2(u - x, v - y),
          R = Math.hypot(u - x, v - y);
        for (let j = -5; j <= 5; j++)
          L.push({
            t0: s,
            T: 0.8,
            e,
            q: [x + R * Math.sin(b + j * 0.28), y + R * Math.cos(b + j * 0.28)],
            kind: 0,
            w: -m * 5,
          });
      }
    }
  FIRE.forEach((t0, e) =>
    AREOLES.forEach(([u, v], i) => {
      const r = Math.hypot(u, v);
      if (r < 0.1 || i % 2) return;
      const a = Math.atan2(v, u) + (e ? -1 : 1) * TUNE.spin[e],
        R = 60 + 470 * r,
        c = e ? [392, 250] : [248, 250];
      L.push({
        t0,
        T: 0.6 + 0.05 * hash(i),
        e,
        u,
        v,
        q: [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)],
        kind: 1,
        w: (e ? -1 : 1) * 2.4,
      });
    }),
  );
  return L;
};

const ALL = [
    ...EYE.map(([x, y]) => [x, y, 4, 1]),
    [260, 196, 0, 0.42],
    [381, 196, 0, 0.42],
    ...EYES.filter((q) => !q[5]).map(([x, y, z, s]) => [x, y, z + 1, s * 1.1]),
  ],
  flying = rain(heartAt);
ALL.forEach(([x, y, z, s], k) => {
  const n = s > 0.9 && k < 2 ? 70 : 9;
  for (let i = 0; i < n; i++) {
    const [u, v] = AREOLES[Math.floor(((i + 0.5) / n) * AREOLES.length)],
      j = hash(k * 13 + i);
    flying.push({
      t0: LAST + 0.09 * j * j,
      T: DEAD - LAST - 0.09 * j * j - 0.1 * hash(i * 3 + k),
      from: [x + u * 50 * s, y + v * 50 * s, z],
      u,
      v,
      q: null,
      kind: 2,
      w: 6 * (hash(i + k) - 0.5),
    });
  }
});

export function cross(f, t) {
  const u = (t - f.t0) / f.T,
    [X, Y, Z] = f.from
      ? at0(...f.from)
      : f.kind === 1
        ? at0(EYE[f.e][0] + f.u * 52, EYE[f.e][1] + f.v * 52, 26)
        : at0(EYE[f.e][0], EYE[f.e][1], 6);
  if (f.kind === 2) {
    const [hx, hy] = heartAt(DEAD),
      g = u ** 2.1,
      a = Math.atan2(f.v, f.u),
      b = 190 * Math.sin(Math.min(1, u) * Math.PI) * (0.4 + 0.6 * Math.hypot(f.u, f.v)),
      Q = at(hx + 5 * f.u, hy + 5 * f.v);
    return [lerp(X, Q[0], g) + b * Math.cos(a), lerp(Y, Q[1], g) + b * Math.sin(a), lerp(Z, ZH, g), u];
  }

  const g = f.kind ? (u < 1 ? u * (1.7 - 0.7 * u) : 1 + 0.3 * (u - 1) + 2.4 * (u - 1) ** 2) : u ** 1.45,
    Q = at(f.q[0], f.q[1]);
  if (!f.kind) return [lerp(X, Q[0], g), lerp(Y, Q[1], g), lerp(Z, ZH, g), u];
  const cx = f.e ? at(392, 250)[0] : at(248, 250)[0],
    cy = at(0, 250)[1],
    w = (f.e ? 1 : -1) * TUNE.spin[f.e] * (1 - Math.min(1, g)),
    x = lerp(X, Q[0], g),
    y = lerp(Y, Q[1], g),
    ox = lerp(at0(EYE[f.e][0], 0, 0)[0], cx, g),
    oy = lerp(at0(0, EYE[f.e][1], 0)[1], cy, g),
    dx = x - ox,
    dy = y - oy;
  return [ox + dx * Math.cos(w) - dy * Math.sin(w), oy + dx * Math.sin(w) + dy * Math.cos(w), lerp(Z, ZH, g), u];
}

export const at0 = (x, y, z) => [x * 2, y * 2 - 120, z * 2];

const FANNED = [
  [
    [224, 980, 1380, 70, 196, 640, 22],
    [255, 980, 1400, 190, 122, 560, 16],
    [300, 980, 1420, 300, 92, 520, -12],
    [345, 980, 1400, 410, 126, 560, -18],
    [378, 980, 1380, 540, 204, 640, -20],
  ],
  [
    [-330, 560, 1320, 590, 399, 929, -20],
    [970, 620, 1320, 275, 362, 952, 18],
    [-330, 340, 1240, 392, 510, 940, 22],
    [970, 380, 1240, 300, 531, 940, -22],
    [610, 1020, 1400, 505, 330, 900, 14],
  ],
];

export const looked = (p, e) => {
  const k = (e[2] - ZH) / (e[2] - p[2]);
  return [320 + (e[0] + (p[0] - e[0]) * k - 640) / LIFESIZE, 240 + (e[1] + (p[1] - e[1]) * k - 360) / LIFESIZE, k];
};

export const fans = (h) =>
  FANNED.map((f, k) => {
    const e = eyeAt(WARN[k], h),
      [hx, y0] = h(WARN[k]),
      hy = y0 + TUNE.under * k,
      side = ([x, y, z, u, v, w], dx, dy) => {
        const a = looked(at(x + dx, y + dy, z), e),
          b = looked(at(u + dx, v + dy, w), e),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return ((hx - a[0]) * (b[1] - a[1]) - (hy - a[1]) * (b[0] - a[0])) / l;
      };
    let dx = 0,
      dy = 0;
    for (let i = 0; i < 6; i++) {
      if (!k) {
        const s = side(f[2], dx, 0);
        dx -= s / (side(f[2], dx + 1, 0) - s);
      } else {
        const [p, q] = [f[0], f[1]].map((l) => {
            const s = side(l, dx, dy);
            return [s, side(l, dx + 1, dy) - s, side(l, dx, dy + 1) - s];
          }),
          D = p[1] * q[2] - p[2] * q[1];
        dx -= (p[0] * q[2] - p[2] * q[0]) / D;
        dy -= (p[1] * q[0] - p[0] * q[1]) / D;
      }
    }
    return f.map(([x, y, z, u, v, w, s], i) => {
      const a = dot(x + dx, y + dy, z),
        d = dot(u + dx, v + dy, w),
        l = Math.hypot(d[0] - a[0], d[1] - a[1]),
        n = [-(d[1] - a[1]) / l, (d[0] - a[0]) / l],
        p = (q, m) => [lerp(a[0], d[0], q) + n[0] * m, lerp(a[1], d[1], q) + n[1] * m, lerp(a[2], d[2], q)];
      return { k, i, p: [a, p(0.33, s), p(0.66, -s * 0.8), d], late: 0.016 * [2, 1, 0, 1, 2][i] };
    });
  });
export const along = (p, u) => {
  const v = 1 - u;
  return [0, 1, 2].map(
    (k) => p[0][k] * v * v * v + 3 * p[1][k] * v * v * u + 3 * p[2][k] * v * u * u + p[3][k] * u * u * u,
  );
};

export const SOWN = [
  [320, 418, 0.01],
  [150, 354, 0.34],
  [428, 366, 0.16],
  [118, 452, 0.33],
];

export const thrust = (t, s) => {
  const u = (t - s) / 0.05 + 1;
  return u <= 0 ? 0 : u < 1 ? 0.25 + 0.75 * u * u : 1;
};

const [HX, HY] = at(320, 400);
const cam = rig([
  [T0 - 1, { x: 632, y: 28, z: 0, zoom: 15 }],
  [T0, { x: 640, y: 352, zoom: 0.75 }, 0.44, 0.6],
  [B(0, 10), { zoom: 0.79, y: 360 }, 1.6, 2],
  [STARS, { zoom: 0.86, y: 384 }, 0.34, 0.7],
  [B(2), { zoom: 0.94, y: 402 }, 0.4, 0.75],
  [ROLL - 0.1, { x: 396, y: 140, zoom: 3.2, roll: -6 }, 0.36, 0.86],
  [POP, { zoom: 3.6, roll: -10 }, 0.7, 2],
  [FIRE[0], { x: 640, y: 352, zoom: 0.7, roll: 0 }, 0.4, 0.62],
  [FIRE[1], { zoom: 0.78, y: 372, roll: 2 }, 0.34, 0.6],
  [B(3, 13), { x: 640, y: 412, z: 700, zoom: 1.0, pitch: -5, roll: 0 }, 0.6, 0.9],
  [STRIKE[0], { zoom: 0.95, roll: -2.4 }, 0.26, 0.5],
  [STRIKE[1], { zoom: 1.08, y: 420, roll: 2.2 }, 0.26, 0.5],
  [WARN[2], { x: 640, y: 424, z: 700, zoom: 1.04, pitch: -5, roll: 0 }, 0.5, 0.9],
  [B(5, 13), { x: 640, y: 500, z: 1100, zoom: 1.86, pitch: 0, roll: 0 }, 0.1, 1],
  [BUTTON + 0.1, { zoom: 2.0 }, 1.3, 2],
  [TOUCH + 0.02, { x: 636, y: 0, z: 0, zoom: 1.72, pitch: 0 }, 0.36, 0.8],
  [ONE, { x: 640, y: 236, zoom: 0.62 }, 0.42, 0.62],
  [ONE + 0.2, { y: 214, zoom: 0.72 }, 1.4, 2],
  [DROP + 0.06, { x: HX, y: HY + 2, z: ZH, zoom: 3.3 }, 0.8, 0.95],
  [ROUND1, { zoom: 3.6, roll: 3 }, 1.5, 2],
  [GRAB, { zoom: 4.4, roll: -3 }, 0.14, 0.5],
  [GRAB + 0.14, { x: 640, y: HY - 88, z: ZH, zoom: 2.2, roll: 0 }, 0.62, 0.86],
  [LAST, { x: HX, y: HY - 34, zoom: 4.0 }, 0.95, 0.95],
]);

export const follow = (t, h = heartAt) => {
  const c = { ...cam(t) },
    w = clamp((1.3 - c.zoom) / 0.5) * (t < TOUCH ? 1 : 0),
    d = h(t)[0] - 320;
  c.x += d * 0.34 * w;
  c.roll += d * 0.012 * w;
  const f = sstep(t, CLOSE, CLOSE + 0.3) * (1 - sstep(t, LAST, DEAD - 0.1));
  if (f > 0) {
    let x = 0;
    for (let i = 0; i < 6; i++) x += (heartAt(Math.max(CLOSE, t - i * 0.02))[0] - 320) / 6;
    c.x += 0.22 * x * f;
    c.roll += 0.02 * x * f;
  }
  return c;
};

export const SEEN = (() => {
  const c = follow(DEAD),
    [x, y] = at(...heartAt(DEAD));
  return [640 + (x - c.x) * c.zoom, 360 + (y - c.y) * c.zoom, LIFESIZE * c.zoom];
})();

const placed = (t, h = heartAt(t)) =>
  sunk(at(...h), eyeAt(t), at0(320, 170, 10), 230 * LIFESIZE, 40, [-220, 140], 1 - sstep(t, B(5, 3), B(5, 6)));
export const eyeAt = (t, h = heartAt) => {
  const c = follow(t, h),
    d = 1559.3 / c.zoom,
    p = (c.pitch * Math.PI) / 180;
  return [c.x, c.y - Math.sin(p) * d, c.z + Math.cos(p) * d];
};
const FANS = fans(heartAt);

export const large = (f, u) => {
  const n = Math.min(1, u);
  return f.kind === 1 ? lerp(0.5, 1.15, n) : f.kind === 2 ? lerp(0.5, 0.8, n) : lerp(0.36, 0.98, n);
};

const covers = (f, until) => {
  for (let i = Math.ceil((f.t0 + 0.12 * f.T) * 60); i < Math.min(until, f.t0 + 2.4 * f.T) * 60; i++) {
    const e = eyeAt(i / 60),
      h = placed(i / 60),
      p = cross(f, i / 60);
    if (p[2] > e[2] - 14) return false;
    const k = (e[2] - h[2]) / (e[2] - p[2]),
      x = e[0] + (p[0] - e[0]) * k,
      y = e[1] + (p[1] - e[1]) * k;
    if (Math.hypot(x - h[0], y - h[1]) < 10 + 17 * large(f, p[3]) * k) return true;
  }
  return false;
};
export const CROSSES = flying.filter((f) => f.kind !== 2 || !covers(f, DEAD - 0.13));
const FACES = [
    32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
  ],
  COLOURS = [SOUL.green, SOUL.blue, SOUL.purple, SOUL.orange];
const YOU = EYES.findIndex((e) => e[5]),
  clapped = (t, s, tau) => (t >= s ? Math.exp(-(t - s) / tau) : 0);

async function build(S) {
  HELD.vine(DEAD);
  const him = await giant(S, { line: 300 }),
    deep = abyss(S),
    fly = await shots(S, { n: 640 }),
    thin = lines(S, { n: 48 });
  const plain = (o) =>
      S.add({ frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }', order: 60, over: true, vis: false, ...o }),
    W = 96,
    back = plain({ x: 640 - W / 2, y: 672, w: W, h: 26, v0: [0.47, 0, 0, 0] }),
    life = plain({ x: 640 - W / 2, y: 672, w: W, h: 26, order: 61, v0: [1, 1, 0.02, 0] }),
    saved = text(S, ['FILE 2 SAVED'], { x: 44, y: 644, k: 2.75, color: [1, 1, 0.02], order: 62, over: true });

  const keys = await Promise.all([-1, 1].map((m) => tug(S, { x: 640 + 92 * m, y: 687 })));
  let st = null,
    tf = 0;

  const rolled = (t, side) => {
    const end = t >= GRAB - 0.05,
      go = end ? GRAB + (side === 2 ? 0 : -0.02) : side === 2 ? 1e9 : ROLL + 0.08 * side,
      off = end ? 1e9 : FIRE[side] + 0.62,
      fire = end ? LAST : FIRE[side],
      ring = RINGS[end ? 2 : side];
    if (t < go) return null;
    const over = [0.12, 0.42, 0.74, 1][Math.min(3, Math.floor((t - go) * 22))],
      u = t - off;
    if (u > 0.2) return null;
    const n = ring ? ring.filter((r) => t >= r).length : 0,
      since = n ? t - ring[n - 1] : 9,
      shot = t - fire,
      pop = end ? go + 0.14 : POP + 0.08 * side;
    return {
      over: u > 0 ? 1 - Math.min(1, Math.floor(u * 22 + 1) / 4) : over,
      lit: t < fire ? n * 0.208 : 0,
      bright: (1.12 + 0.12 * Math.exp(-since / 0.05)) * (t < fire ? 1 : 0),
      s:
        (t < pop ? 0.72 : 0.72 + 0.28 * spring(t - pop, 0.22, 0.32)) *
        (1 + 0.03 * n * (t < fire ? 1 : 0)) *
        (shot >= 0 ? 1 - 0.34 * Math.exp(-shot / 0.09) * Math.cos(shot * 26) : 1),
      n,
    };
  };
  const state = (t) => {
    const hits = [T0, ...FIRE, ...STRIKE, SLASH, ONE, GRAB, LAST],
      i = hits.findLastIndex((h) => t >= h),
      h = t - hits[Math.max(0, i)],
      hard = Math.exp(-h / 0.11),
      step = (t - T0) / 0.0789474,
      s16 = Math.floor(step + 1e-6),
      b = ((s16 % 16) + 16) % 16,
      beat = t - (T0 + (s16 - b + (HIT.findLast((q) => q <= b) ?? 0)) * 0.0789474),
      drum = Math.exp(-beat / 0.075);
    return { h, hard, drum, s16, still: t >= ONE - 0.02 && t < CLOSE, near: t > CLOSE - 0.3 && t < GRAB + 0.1 };
  };
  return {
    cuts: [CLUTCH - 0.012, B(5, 13), BUTTON - 0.05, ONE, DEAD],
    dom(t, fx) {
      tf = t;
      const s = (st = state(t)),
        [hx, hy] = heartAt(t),
        here = placed(t),
        heart = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        P = [],
        L = [],
        H = [],
        tick = Math.floor(t * 15),
        front = [];
      const flash = t >= STARS && t < ROLL ? COLOURS[Math.floor((t - STARS) / 0.63158) % 4] : null;
      const balls = [rolled(t, 0), rolled(t, 1), rolled(t, 2)],
        count = t > POP && t < FIRE[0] ? 1 : t > GRAB + 0.12 && t < LAST ? 1 : 0,
        dim = Math.max(
          count * 0.8,
          t >= FIRE[0] && t < FIRE[1] ? 0.8 * (1 - sstep(t, FIRE[0] + 0.02, FIRE[0] + 0.3)) : 0,
          sstep(t, BUTTON - 0.4, BUTTON - 0.2) * (1 - sstep(t, TOUCH, TOUCH + 0.1)) * 0.62,
          s.near ? 0.35 : 0,
        );

      const look = (g, i, you) => {
        if (you) return [0, 0];
        const [ex, ey] = g === 'eye' ? EYE[i] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          a = Math.atan2(heart[1] - ey + (g === 'eyes' ? 0 : 60), heart[0] - ex);
        if (g === 'eyes') {
          const w = a - (EYES[i][4] * Math.PI) / 180;
          return [22 * Math.cos(w), 11 * Math.sin(w)];
        }
        const id = g === 'eye' ? 40 + i : 50 + i,
          d = 0.7 + 0.5 * hash(Math.floor(t * 6 + 9 * hash(id)) + id);
        return g === 'eye' ? [9 * Math.cos(a) * d, 5 * Math.sin(a) * d] : [4 * Math.cos(a) * d, 7 * Math.sin(a) * d];
      };
      const how = (g, i, p) => {
        if (g === 'mon' || g === 'burst') return null;
        const m = p && p.side ? 1 : -1,
          strike = Math.max(...STRIKE.map((q) => clapped(t, q, 0.13)), clapped(t, T0, 0.2));
        if (g === 'eye') {
          if (balls[p.side]) return null;
          const c = flash && p.n !== 'lashl' ? flash : null;
          return c ? { own: p.n === 'balll' ? 0.95 : 0.5, tint: c.map((v) => 0.35 + 1.5 * v) } : {};
        }
        if (g === 'flip') return balls[2] ? null : {};
        if (g === 'eyes') return balls[2] && i !== YOU ? null : {};
        if (g === 'jaw') return { dx: m * (s.still ? 0 : 5 - 13 * s.drum) };
        if (g === 'arm') return { dy: 34 * strike - 10 * s.drum * (s.still ? 0 : 1), dr: -0.16 * strike };
        if (g === 'maw') return { s: 1 + 0.12 * s.drum };
        if (g === 'thorn') return { dr: 0.12 * strike, bend: 0.0008 * strike };
        if (g === 'six') return { glow: 0.16 + 0.5 * s.hard };
        return {};
      };
      const shake =
          s.h < 0.24 && !s.still
            ? [
                (hash(Math.floor(t * 30)) - 0.5) * 12 * (1 - s.h / 0.24),
                (hash(Math.floor(t * 30) + 9) - 0.5) * 12 * (1 - s.h / 0.24),
              ]
            : [0, 0],
        cut = t >= SLASH ? Math.exp(-(t - SLASH) / 0.13) : 0,
        [parts, hoses] = body(t, {
          how,
          wild: s.still ? 0.25 : t < T0 + 0.3 ? 2.4 : 1.35 + 0.8 * s.drum,
          jolt: [shake[0] + 9 * cut * Math.sin((t - SLASH) * 70), shake[1] - 7 * cut],
          look,
          lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.08 && !s.still ? 1 : 3),
        });
      P.push(...parts);
      H.push(...hoses);
      ALL.forEach(([x, y, z, sz], k) => {
        const b = balls[k < 2 ? k : 2];
        if (!b) return;
        P.push({
          n: 'cactus',
          x: x + shake[0],
          y: y + shake[1],
          z: z + 6,
          s: 0.47 * sz * b.s,
          rolled: [b.over, b.lit, b.bright],
          tint: count ? [0.62, 0.62, 0.62] : [0.85, 0.85, 0.85],
          r: k * 1.7,
        });
        if (k < 2 && b.lit > 0) front.push([x, y, z + 62, 1.1 * b.lit * b.bright, [1, 0.94, 0.8], 90]);
      });
      if (flash) EYE.forEach(([x, y]) => front.push([x, y + 6, 44, 1.5 + 2.2 * s.drum, flash, 74]));
      for (const [e, f] of FIRE.entries())
        if (t >= f && t < f + 0.4)
          front.unshift([EYE[e][0], EYE[e][1], 90, 2.6 * clapped(t, f, 0.1), [1, 0.96, 0.88], 170]);

      if (t < STARS + 0.2) {
        const b = B(0, 4),
          up = E.in(norm(t, B(0, 12), STARS + 0.1)),
          a = t < b ? 1 - E.in(norm(t, T0 + 0.06, b)) : 0,
          q = t >= b ? Math.exp(-(t - b) / 0.11) * Math.cos((t - b) * 32) : 0,
          far = Math.max(1, 0.75 / cam(t).zoom) ** 1.5;
        for (const m of [-1, 1])
          P.push({
            n: 'arm',
            f: Math.floor(t * 9 + m) % 6,
            x: 320 + m * (164 + 24 * a + 50 * up),
            y: 116 - 330 * a + 16 * q - 380 * up - 166 * (far - 1),
            z: 640,
            s: 0.62 * (1 + 0.05 * q) * far,
            px: 138,
            py: 40,
            flip: -m,
            r: m * (0.3 * a - 0.12 * q + 0.2 * up),
            tint: [0.8, 0.8, 0.8],
          });
        front.push([320, 120, 1000, 1.0, [0.92, 0.95, 1], 420]);
      }

      const thinned = [];
      for (const v of FANS.flat()) {
        const a = WARN[v.k],
          b = STRIKE[v.k] + v.late,
          end = STRIKE[v.k] + (v.k ? 0.44 : 0.5);
        if (t < b + 0.03) {
          const on = t - a - v.i / 30;
          if (on >= 0)
            for (const m of [-1, 1]) {
              const [p, q] = [v.p[0], v.p[3]],
                l = Math.hypot(q[0] - p[0], q[1] - p[1]),
                nx = (-(q[1] - p[1]) / l) * 7.5 * m,
                ny = ((q[0] - p[0]) / l) * 7.5 * m,
                f = 1.3;
              thinned.push({
                a: at0(p[0] + nx, p[1] + ny, p[2]),
                b: at0(lerp(p[0], q[0], f) + nx * 0.8, lerp(p[1], q[1], f) + ny * 0.8, lerp(p[2], q[2], f)),
                w: 2.4,
                c: warned(on),
                g: 0.95,
              });
            }
        }
        const back = (q) => thrust(q, b) * (1 - E.in(norm(q, end - 0.1, end + 0.12))),
          o = back(t);
        if (o <= 0 || t >= end + 0.12) continue;
        const o2 = back(t + SH),
          stood = t - b,
          qv = 1.6 * Math.exp(-stood / 0.12) * Math.sin(stood * 60),
          p = v.p.map((q, j) => [q[0] + qv * j, q[1], q[2]]),
          e = along(p, o),
          e1 = along(p, o - 0.04),
          e2 = along(p, o2),
          to = [e2[0] - e[0], e2[1] - e[1], e2[2] - e[2]],
          big = v.k ? 1.1 : 1;
        H.push({ p, r: [13 * big, 9.5 * big], kind: 5, out: o, seed: v.i });
        P.push({
          n: 'hand',
          f: stood < 0.09 ? 0 : stood < 0.17 ? 1 : 2,
          x: e[0],
          y: e[1],
          z: e[2] + 1,
          s: 0.36 * big,
          px: 100,
          py: 292,
          r: Math.atan2(e[1] - e1[1], e[0] - e1[0]) + Math.PI / 2,
          flip: (v.i + v.k) % 2 ? 1 : -1,
          to: [...to, 0],
        });
      }

      if (t >= STRIKE[2] - 0.12 && t < BUTTON + 0.24) {
        const s2 = STRIKE[2],
          c = cam(t),
          ez = c.z + 1559.3 / c.zoom,
          u =
            t < s2
              ? 0.5 * E.in(norm(t, s2 - 0.12, s2))
              : t < SHUT
                ? 0.5 + 0.5 * norm(t, s2 + 0.09, CLUTCH) ** 1.4
                : 1 - E.io(norm(t, BUTTON - 0.06, BUTTON + 0.24)),
          way = (q) => {
            const h = heart,
              m = [320, 252, 2],
              l = [
                c.x / 2,
                (c.y + (Math.sin((c.pitch * Math.PI) / 180) * -1559) / c.zoom + 120) / 2 + 4,
                (ez - 95) / 2,
              ];
            if (t >= SHUT) return m.map((v, k) => lerp(v, l[k], q));
            return q < 0.5
              ? m.map((v, k) => lerp(v, h[k] + (k === 2 ? -6 : k === 1 ? 6 : 0), q * 2))
              : h.map((v, k) => lerp(v + (k === 1 ? 6 : 0), l[k], q * 2 - 1));
          },
          a = way(u);
        P.push({
          n: 'palm',
          f: t < s2 + 0.02 ? 0 : t < s2 + 0.09 ? 1 : t < SHUT ? 2 : t < BUTTON ? 2 : t < BUTTON + 0.07 ? 1 : 0,
          x: a[0],
          y: a[1],
          z: a[2],
          s: 0.56,
          px: 100,
          py: 150,
          r: 0.14,
          tint: [1, 1, 1].map((v) => v * (1 - 0.8 * Math.max(0, u * 2 - 1) ** 3)),
        });
        H.push({
          p: [
            [320, 256, -4],
            [320, 300, a[2] * 0.3],
            [a[0], a[1] + 70, a[2] * 0.6],
            [a[0] - 6, a[1] + 48, a[2] - 5],
          ],
          r: [9, 22],
          kind: 5,
          out: 1,
        });
      }
      if (t >= WARN[2] && t < STRIKE[2] - 0.02) {
        const h = at(hx, hy, ZH),
          m = at0(320, 262, 0);
        for (let i = 0; i < 6; i++) {
          const on = t - WARN[2] - i / 30;
          if (on < 0) continue;
          const a = (i / 6) * 6.283 + 0.4,
            r = 34;
          thinned.push({
            a: [m[0] + 8 * Math.cos(a), m[1] + 8 * Math.sin(a), m[2] + 30],
            b: [h[0] + r * Math.cos(a) + (h[0] - m[0]) * 0.5, h[1] + r * Math.sin(a) + (h[1] - m[1]) * 0.5, ZH * 1.5],
            w: 2.4,
            c: warned(on),
            g: 0.95,
          });
        }
      }
      if (t >= WARN[0] && t < BUTTON + 0.3) front.push([150, 130, 900, 1.15 + 0.6 * s.hard, [0.92, 0.95, 1], 520]);

      const dots = 0.94;
      if (t >= BUTTON - 0.05 && t < TOUCH + 0.5) {
        SOWN.forEach(([x, y, turn], i) => {
          const a = BUTTON + 0.1 * i,
            b = BURST[i];
          if (t >= a && t < b) thinned.push({ a: at(x, y, ZH - 4), r: 60 * dots, w: 1.7, ...ringed(t - a, b - a) });
          if (t >= b)
            for (let j = 0; j < 16; j++) {
              const g = (j / 16) * 6.2832 + turn,
                f = (q) => {
                  const r = 12 + 250 * (q - b) + 60 * (q - b) ** 2;
                  return at(x + r * Math.cos(g), y + r * Math.sin(g), ZH + 60 * (q - b));
                },
                p = f(t),
                e = f(t + SH);
              if (t - b < 1.5 && t < TOUCH + 0.09)
                L.push({
                  k: 'seed',
                  x: p[0],
                  y: p[1],
                  z: p[2],
                  s: dots * 1.05 * (1 - norm(t, TOUCH, TOUCH + 0.09)),
                  r: g + (Math.PI / 2) * (j % 2),
                  to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0],
                });
            }
        });
        const u = t - TOUCH,
          on = u >= 0;
        if (u < 0.1) {
          const b = at(320, 418, ZH - 8),
            k = 1 + 0.5 * Math.exp(-(t - BUTTON) / 0.07) * Math.cos((t - BUTTON) * 40) * (t >= BUTTON ? 1 : 0);
          L.push({
            k: 'fight',
            x: b[0],
            y: b[1] + (on ? 7 : 0),
            z: b[2],
            s: dots * 1.12,
            sx: on ? 1.12 : 1 / k ** 0.4,
            sy: on ? 0.72 : k,
            c: [1, 1, 0.1],
            lay: 0,
            bri: on ? 1.25 : 1,
          });
        }
      }

      if (t >= TOUCH && t < SLASH + 0.02) {
        const a = at(320, 410, ZH),
          b = at0(318, 20, 60),
          u = norm(t, TOUCH, SLASH - 0.03);
        thinned.push({ a, b, w: 5, c: [0.95, 0.33, 0.42], from: E.in(u), to: Math.min(1, E.out(u) + 0.02) });
      }
      if (t >= SLASH && t < SLASH + 0.26) {
        const f = Math.floor((t - SLASH) * 30),
          J = [
            [-6, 0, 24],
            [-1, 20, 52],
            [-7, 44, 84],
            [-2, 74, 118],
            [2, 104, 150],
          ];
        J.forEach(([x, a, b], i) => {
          const y0 = Math.max(a, (f - 3) * 34 - 4),
            y1 = Math.min(b, 26 + f * 34);
          if (y1 > y0)
            for (const [w, c, z] of [
              [15, [0, 0, 0], 70],
              [8.5, [0.95, 0.33, 0.42], 72],
            ])
              thinned.push({
                a: at0(322 + x, y0 - 8 - (w > 10 ? 2 : 0), z),
                b: at0(322 + x, y1 - 8 + (w > 10 ? 2 : 0), z),
                w,
                c,
              });
        });
      }
      if (t >= ONE && t < DROP + 0.34) {
        const w = 1500 * E.out(norm(t, ONE - 0.016, ONE + 0.16)),
          y = 160 + 5 * kick(t - ONE, 0.16, 0.2),
          l = 1 - Math.floor(norm(t, DROP + 0.12, DROP + 0.34) * 6) / 6;
        for (const [h, c, z] of [
          [46 * l, [0, 0, 0], 66],
          [38 * l, [0.02, 1, 0.13], 68],
        ])
          thinned.push({ a: at0(320 - w, y, z), b: at0(320 + w, y, z), w: h, c });
      }
      if (t >= ONE && t < CLOSE + 0.24) {
        const f = (q) => {
            const d = Math.max(0, q - DROP),
              u = Math.min(1.35, d / (CLOSE - DROP + 0.05)),
              hop = q < DROP ? 16 * Math.abs(Math.sin(Math.min(1, (q - ONE) / 0.26) * Math.PI)) : 0,
              a = at0(322, 112 - hop, 74),
              b = at(356, 396, ZH + 10),
              g = u * u * 1.1 - 0.1 * u;
            return [lerp(a[0], b[0], g), lerp(a[1], b[1], g) + 420 * Math.max(0, g - 0.9) ** 1.5, lerp(a[2], b[2], g)];
          },
          p = f(t),
          e = f(t + SH),
          d = Math.max(0, t - DROP);
        L.push({
          k: 'n1',
          x: p[0],
          y: p[1],
          z: p[2],
          s: lerp(2.7, 1.1, clamp(d / 0.5)),
          r: d > 0 ? 0.12 + 5 * d * d : 0,
          sy: 1 + 0.4 * Math.exp(-(t - ONE) / 0.06) * Math.cos((t - ONE) * 34),
          to: [e[0] - p[0], e[1] - p[1], e[2] - p[2], 0.1 * Math.min(1, d)],
        });
      }

      const hold = t >= GRAB - 0.012 && t < DEAD;
      if (t >= CLOSE && t < DEAD) {
        const v = HELD.crept(t),
          n = 300,
          pts = [],
          u = (FAR - ZH) / FAR,
          now = HELD.vine(t),
          soon = HELD.vine(Math.min(t + SH, DEAD)),
          mid = dot(320, 400, ZH);
        if (v > 0.02) {
          for (let j = 0; j <= n; j++) {
            const q = (v * j) / n,
              [x, y] = now(q),
              [x1, y1] = soon(q),
              p = dot(320 + x, 400 + y, ZH);
            pts.push([
              p[0],
              p[1],
              p[2] + HELD.deep(q, t),
              HELD.thick(q, t) * lerp(lerp(0.3, 1, norm(t, GRAB - 0.03, GRAB + 0.012)), 1, sstep(v - q, 0, 0.16)),
              (x1 - x) * u,
              (y1 - y) * u,
              0,
            ]);
          }
          const e = pts[n],
            to = [heart[0] - e[0], heart[1] - e[1]],
            d = Math.hypot(...to),
            sn =
              Math.floor(t * 12) % 2 ||
              (t >= SNIFF[0] && t < SNIFF[0] + 0.07) ||
              (t >= SNIFF[1] && t < SNIFF[1] + 0.07),
            jab = sn ? 1.6 : 0;
          if (hold) {
            const [x0] = heartAt(t - 0.03),
              sway = clamp((hx - x0) / 60, -0.6, 0.6);
            P.push({
              n: 'snout',
              f: sn ? 1 : 0,
              x: e[0],
              y: e[1],
              z: heart[2] + 7,
              s: 0.078,
              px: 79,
              py: 6,
              r: Math.PI + 0.62 - sway + 0.1 * kick(t - GRAB, 0.3, 0.15) + (sn ? 0.05 : 0),
              tint: [1.1, 1.05, 1.05],
            });
          } else
            P.push({
              n: 'snout',
              f: sn ? 1 : 0,
              x: e[0] + (to[0] / d) * jab,
              y: e[1] + (to[1] / d) * jab,
              z: e[2] + 2,
              s: 0.122,
              px: 79,
              py: 6,
              r: Math.atan2(to[1], to[0]) - Math.PI / 2,
              tint: [1.1, 1.05, 1.05],
            });
        }
        him.thread(pts, [1.05, 0.95, 0.9]);
        front.push(
          [mid[0] - 70, mid[1] - 80, mid[2] + 120, 1.25, [0.95, 0.96, 1], 190],
          [heart[0], heart[1], heart[2] + 9, 0.9, [1, 0.06, 0.03], 15],
        );
      } else him.thread(null);

      const v = [heartAt(t + 0.012), heartAt(t - 0.012)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = t < CLOSE ? clamp(Math.hypot(...sp) / 7) : 0,
        seen_ = flicker(t, [STRIKE[2] + 0.06, GRAB], { dark: hold ? 0.5 : 0.24 });
      if (t < DEAD) {
        const c = cam(t),
          ez = c.z + 1559.3 / c.zoom,
          u = norm(t, T0, SAVED),
          out = u < 1,
          land = t - SAVED,
          d = Math.min(lerp(60, FAR - ZH, E.out(u)), 0.9 * ez),
          px = (LIFESIZE * 16 * 1559.3) / (FAR - ZH),
          sq = land > 0 ? 0.42 * Math.exp(-land / 0.1) * Math.cos(land * 30) : 0,
          tr = hold || (t > CLOSE && t < GRAB) ? 0.7 : 0;
        let p = placed(t, [hx + tr * (hash(tick * 2.3) - 0.5) * 2, hy + tr * (hash(tick * 3.1 + 5) - 0.5) * 2]),
          k = LIFESIZE,
          r = 0;
        if (out) {
          const y = lerp(360, 360 + (400 - 240) * 1.5, E.io(u)),
            [X, Y] = [c.x, c.y + ((y - 360) * d) / 1559.3];
          p = [X, Y, ez - d];
          k = (lerp(38, px, u) * d) / 1559.3 / 16;
          r = 6.2832 * E.io(u);
        }
        const hv = placed(t + SH),
          h0 = placed(t),
          mv = out ? [0, 0, 0] : hv.map((v, i) => v - h0[i]),
          horizontal = Math.abs(sp[0]) > Math.abs(sp[1]),
          pinch = !hold ? 1 : (t < HELD.SLIP ? 0.84 : 0.92) + 0.07 * kick(t - GRAB, 0.2, 0.15);
        L.push({
          k: 'heart',
          x: p[0],
          y: p[1],
          z: p[2],
          s: k,
          r,
          sx: (1 + (horizontal ? 0.16 : -0.1) * fast) * (1 - sq * 0.6) * pinch,
          sy:
            (1 + (horizontal ? -0.1 : 0.16) * fast) *
            (1 + sq * -0.8) *
            (hold ? 1.05 : 1) *
            (t >= TOUCH && t < TOUCH + 0.2 ? 1 - 0.4 * Math.exp(-(t - TOUCH) / 0.04) : 1),
          to: [...mv, 0],
          bri: seen_,
        });
      }

      const lens = eyeAt(t)[2];
      for (const f of CROSSES) {
        if (t < f.t0 || t > f.t0 + 2.4 * f.T) continue;
        const p = cross(f, t);
        if (p[2] > lens - 14 || (f.kind === 2 && p[3] > 1)) continue;
        const q = cross(f, t + SH),
          n = Math.min(1, p[3]),
          sz = large(f, n),
          own = f.kind ? 0 : 0.85 * (1 - norm(n, 0.02, 0.3));
        L.push({
          k: 'star',
          x: p[0],
          y: p[1],
          z: p[2],
          s: sz,
          c: own ? COLOURS[Math.floor((f.t0 - STARS + 0.031) / 0.63158) % 4].map((v) => 0.25 + 0.75 * v) : undefined,
          lay: own,
          r: f.w * (t - f.t0) + f.t0 * 7,
          to: [q[0] - p[0], q[1] - p[1], q[2] - p[2], f.w * SH],
        });
      }
      fly.set(L);
      thin.set(thinned);
      const g = Math.floor((t - T0) * 11 + 1e-6),
        pic = s.still || s.near ? (t < DROP ? 26 : 7) : FACES[((g % FACES.length) + FACES.length) % FACES.length],
        snow =
          t >= SLASH && t < SLASH + 0.07
            ? 1
            : [B(1, 14), B(3, 6), B(5, 6)].some((q) => t >= q && t < q + 0.05)
              ? 0.9
              : 0.04,
        power =
          (1.55 + 0.9 * s.drum + 1.6 * s.hard) *
          (0.9 + 0.2 * hash(Math.floor(t * 22))) *
          (1 - dim) *
          (s.still ? 0.9 : 1);
      him.set(P, H, {
        lamp: [318, 84, 190, power],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, (0.42 + 0.55 * s.hard) * (1 - 0.5 * dim), 460],
        face: PIC.old - 1 + pic,
        late: PIC.old - 1 + pic,
        bright: 1.25 - 0.5 * count,
        snow,
        torn: 1 + 7 * s.hard + 10 * cut,
        hold: cut > 0.4 ? 0.2 : 0,
        clock: t,
        depth: 640,
        all: 0.022 * (1 - dim),
        front: front.slice(0, 4),
      });

      const now = last(LIFE, t, 1),
        lost = LIFE.findLast(([q]) => t >= q),
        was = LIFE[Math.max(0, LIFE.indexOf(lost) - 1)][1],
        w0 = norm(t, SAVED, SAVED + 0.09);
      life.w0 = Math.round(w0 * 4) / 4;
      life.now = lerp(was, now, E.out(norm(t, lost[0], lost[0] + 0.12)));
      life.lost = t - lost[0];
      fx.vignette = 0.26;
      fx.bloom = 0.15;
      fx.chroma += 0.008 * Math.exp(-s.h / 0.06) + 0.004 * cut;
      if (s.h < 0.05 || (t > STRIKE[2] - 0.1 && t < SHUT)) fx.least = 16;
      fx.black = t >= CLUTCH - 0.012 && t < BUTTON - 0.05 ? 1 : 0;
    },
    pose(t, c) {
      const s = st,
        u = clamp((t - tf) / SH + 0.5),
        q = follow(t);
      Object.assign(c, q);
      const calm = s.still || s.near ? 0.12 : 1;
      c.y +=
        (11 * kick(s.h, 0.14, 0.18) +
          3.2 * kick(s.drum < 1 ? -Math.log(Math.max(1e-6, s.drum)) * 0.075 : 0, 0.12, 0.3) * calm) /
        q.zoom ** 0.6;
      c.roll += 1.1 * kick(s.h, 0.17, 0.16);
      c.x += (5 * wander(t * 1.3, 3)) / q.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / q.zoom;
      c.ap = s.near ? 7 : t > ROLL && t < FIRE[0] ? 5 : 0;
      if (t > POP - 0.1 && t < FIRE[0]) c.yaw = 5;
      for (const z of STRIKE.slice(0, 2)) c.zoom *= 1 + 0.03 * kick(t - z, 0.12, 0.2);
      him.shut(u);
      fly.shut(u);
      thin.show();
      deep.set({
        red: (0.24 + 0.34 * s.hard + 0.1 * s.drum) * (s.still ? 0.6 : 1),
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      const on = t >= SAVED && life.w0 > 0,
        W = 96;
      back.vis = life.vis = on;
      if (on) {
        back.clip = [48 - 48 * life.w0, 0, 48 + 48 * life.w0, 26];
        const w = W * life.now * life.w0;
        life.clip = [48 - 48 * life.w0, 0, Math.max(48 - 48 * life.w0 + 0.01, 48 - 48 * life.w0 + w), 26];
        if (life.lost < 0.35 && t > STRIKE[2]) {
          const j = Math.floor(life.lost * 30) % 2 ? 3 : -3;
          back.x += j;
          life.x += j;
        }
      }
      saved.show(t >= SAVED && t < B(2, 2) ? 99 : 0, {
        a: t < B(1, 14) ? 1 : t < B(2) ? 0.55 : 0.25,
        dy: -7 * kick(t - SAVED, 0.16, 0.3),
      });
      const asked = t >= HELD.PULLS[0] && t < HELD.DRAWN + 0.03;
      keys.forEach((k, i) => {
        const m = i ? 1 : -1;
        k.set(
          asked
            ? {
                only: true,
                way: m < 0 ? 'left' : 'right',
                press: HELD.PRESSES.reduce(
                  (a, [z, x]) => (x === m && t >= z ? Math.max(a, Math.exp(-(((t - z) / 0.035) ** 2))) : a),
                  0,
                ),
                clock: t,
              }
            : null,
        );
      });
    },
  };
}
export const M1 = [{ id: 'm1', name: '主战 1 · 档案 2 已保存 · 只打 1 血 · 初见阵亡', t0: T0, t1: DEAD, build }];
