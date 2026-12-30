import { clamp, lerp, norm, hash, SIX } from '../engine/anim.js';
import { KEYS, NAMES, U, WIDE, DEEP, into } from './keys.js';
import { tumble, die, ROUND, CAP } from './marbles.js';
import { qmul } from './voxel.js';

export { ROUND, CAP };
const bounce = (x) => 4 * x * (1 - x),
  room =
    (b, [x0, x1, y0, z0]) =>
    (u, g) =>
      into(b, [clamp(lerp(x0, x1, u / (WIDE * U) + 0.5) + 130 * (g - 0.5), x0, x1), y0, z0]);

export function beans({ b, t0, from, on }) {
  const start = room(b, from);
  return on.map((n) => {
    const i = NAMES.indexOf(n),
      q = KEYS[n],
      g = (k) => hash(i * 7.7 + k),
      c = t0 + 0.4 + 3.4 * g(1);
    return {
      i,
      key: n,
      k: `bean${i % 3}`,
      c,
      d: c + 3.4 + 0.45 * q.row + 0.6 * g(3),
      p0: start(q.u, g(4)),
      p1: [q.u + 6 * (g(5) - 0.5), q.v + 6 * (g(6) - 0.5), CAP + 20],
      up: 40 + 70 * g(7),
      r: 6.28 * g(8),
      w: 7 * (g(9) - 0.5),
      size: 0.5 * (0.93 + 0.12 * g(10)),
    };
  });
}

export function tossed(f, s, blows = []) {
  if (s < f.c) return null;
  const x = (s - f.c) / (f.d - f.c),
    [u, v, w] = f.p1;
  if (x < 1)
    return [
      lerp(f.p0[0], u, x),
      lerp(f.p0[1], v, x),
      lerp(f.p0[2], w, x) + f.up * bounce(x),
      f.r - f.w * (1 - x) * 2.2,
    ];
  const a = s - f.d;
  if (f.goes) {
    const n = Math.floor(a / 2.4),
      y = (a % 2.4) / 2.4,
      go = f.goes.map((g) => g * a * SIX * 2.6),
      V = v + go[1],
      over = Math.max(0, Math.abs(V) - (DEEP / 2) * U - 20);
    return over > 420
      ? null
      : [
          u + go[0],
          V,
          w + (over ? -0.0045 * over * over : (f.hop ?? 58) * 0.62 ** n * bounce(y)),
          f.r + 0.017 * go[1] * (f.w > 0 ? 1 : -1),
        ];
  }
  let up = a < 2.2 ? 32 * bounce(a / 2.2) : a < 3.2 ? 9 * bounce((a - 2.2) / 1) : 0,
    r = f.r + (a < 3.2 ? 0.05 * Math.sin(a * 4) * (1 - a / 3.2) : 0);
  const h = blows.findLast((q) => s >= q && q > f.d + 1);
  if (h !== undefined) {
    const y = ((s - h) * SIX) / (0.1 + 0.05 * hash(f.i + h));
    if (y < 1) {
      up += 5 * bounce(y) * hash(f.i * 1.3 + h);
      r += 0.1 * bounce(y) * (hash(f.i + 2 * h) - 0.5);
    }
  }
  return [u, v, w + up, r];
}

export function crowd({ b, t0, from, seed, stay, more, lane: [lane, clear], on }) {
  const start = room(b, from),
    L = on.map((n) => ({ c: t0 + 3, p: [KEYS[n].u, KEYS[n].v, CAP + 20], still: true, r: 24, key: n }));
  const fly = (g, c, d, p0, up) => {
    const a = g() * 2 - 1,
      e = g() * 2 - 1,
      l = Math.sqrt(a * a + e * e + 0.2);
    return { c, d, p0, up, w: [-(0.9 + 0.5 * g()) * (l > 0 ? 1 : 0), 0.4 * a, 0.4 * e] };
  };
  NAMES.forEach((n, i) => {
    if (!stay.includes(n)) return;
    const q = KEYS[n],
      g = die(seed * 77 + i * 13 + 5),
      c = t0 + 0.4 + 3.0 * g(),
      d = c + 3.4 + 0.45 * q.row + 0.6 * g(),
      v = [70 * (g() - 0.5), 110 + 130 * g(), -(260 + 200 * g())],
      s = start(q.u, g());
    L.push({
      c: d,
      p: [q.u + 8 * (g() - 0.5), q.v - 26 - 0.1 * v[1], CAP + ROUND],
      v,
      drag: 1050 + 500 * g(),
      key: n,
      cap: 0.86 + 0.26 * g(),
      f: fly(g, c, d, s, 40 + 70 * g()),
    });
  });
  for (let i = 0; i < more; i++) {
    const g = die(seed * 311 + i * 29 + 900),
      u1 = (g() - 0.5) * WIDE * U * 0.96,
      u = Math.abs(u1 - lane) < clear ? lane + (u1 < lane ? -1 : 1) * (clear + 0.6 * Math.abs(u1 - lane)) : u1,
      c = t0 + 0.3 + 4.0 * g(),
      d = c + 3.2 + 1.2 * g(),
      s = start(u, g());
    L.push({
      c: d,
      p: [u, (g() - 0.85) * U * 2.3, CAP + ROUND],
      v: [130 * (g() - 0.5), 400 + 380 * g(), -(260 + 260 * g())],
      drag: 60 + 60 * g(),
      pass: i,
      cap: 0.86 + 0.26 * g(),
      f: fly(g, c, d, s, 60 + 90 * g()),
    });
  }
  return L;
}

export const THRUST = 3100;

export function spill({ ours, way, brakes, strikes, flicks, caught, off, gust = 0, jolts, seed, s1, ...o }) {
  const L = [{ ...ours, drag: 170, cap: 1, ours: true }, ...crowd({ seed, ...o })],
    a0 = way[0][0],
    limit = (x) => (x > THRUST ? THRUST : x < -THRUST ? -THRUST : x),
    spot = (i) => way[i < 0 ? 0 : i >= way.length ? way.length - 1 : i];
  const wish = (s) => {
    const x = s - a0,
      i = Math.floor(x),
      k = x - i,
      [a, b, c, d] = [-1, 0, 1, 2].map((j) => spot(i + j));
    return [1, 2].map((j) => {
      const v1 = (c[j] - a[j]) / (2 * SIX),
        v2 = (d[j] - b[j]) / (2 * SIX),
        a1 = (c[j] - 2 * b[j] + a[j]) / (SIX * SIX),
        a2 = (d[j] - 2 * c[j] + b[j]) / (SIX * SIX);
      return [b[j] + (c[j] - b[j]) * k, v1 + (v2 - v1) * k, a1 + (a2 - a1) * k];
    });
  };
  const play = (s, p, v) => {
    let a = [0, 0];
    if (s >= brakes) a = [0, 1].map((j) => (v[j] > 40 ? -THRUST : v[j] < -40 ? THRUST : 0));
    else if (s >= a0 - 0.6) {
      const w = wish(s);
      a = [0, 1].map((j) => limit(w[j][2] + 130 * (w[j][0] - p[j]) + 17 * (w[j][1] - v[j])));
    }
    return a;
  };
  const nearest =
    ([u, v]) =>
    (M) => {
      let k = -1,
        m = 1e9;
      for (const q of M) {
        const d = (q.u - u) * (q.u - u) + (q.v - v) * (q.v - v);
        if (q.i > 0 && !L[q.i].still && d < m) {
          m = d;
          k = q.i;
        }
      }
      return k;
    };
  const R = tumble({
    s0: ours.c - 0.4,
    s1,
    L,
    play,
    seed,
    blows: jolts.map(([s, hard]) => [s, null, hard]),
    takes: [...strikes.map(([s, at]) => [s, nearest(at)]), [caught, () => 0]],
    flicks: flicks.map(([s, v]) => [s, () => [...v, 60]]),
    off: [
      off,
      (_, i) => {
        const g = die(gust * 7919 + i * 101 + 3);
        return [500 * (g() - 0.5), 560 + 460 * g(), 560 + 480 * g()];
      },
    ],
  });

  const at = (i, s) => {
    const f = L[i].f;
    if (!f || s >= f.d) return R.at(i, f ? Math.max(s, f.d + 0.1) : s);
    if (s < f.c || L[i].still) return null;
    const x = (s - f.c) / (f.d - f.c),
      p = L[i].p,
      e = R.at(i, f.d + 0.1),
      a = f.d - s,
      l = Math.hypot(...f.w),
      h = (-a * l) / 2,
      k = Math.sin(h) / l;
    return {
      p: [lerp(f.p0[0], p[0], x), lerp(f.p0[1], p[1], x), lerp(f.p0[2], p[2], x) + f.up * bounce(x)],
      q: qmul([f.w[0] * k, f.w[1] * k, f.w[2] * k, Math.cos(h)], e ? e.q : [0, 0, 0, 1]),
    };
  };
  return { ...R, at, wish };
}

export function splinters(v, n, away, { many = 11, hard = 1 } = {}) {
  if (v < 0 || v > 0.5) return [];
  const slow = (1 - Math.exp(-4.2 * v)) / 4.2;
  return Array.from({ length: many }, (_, i) => {
    const g = (k) => hash(n * 11.3 + i * 5.7 + k),
      a = away + 0.95 + (2 * Math.PI - 1.9) * ((i + 0.9 * g(1)) / many),
      q = hard * (260 + 420 * g(2));
    return {
      k: `shell${i % 5}`,
      u: Math.cos(a) * q * slow,
      v: Math.sin(a) * q * slow * 0.9,
      w: ROUND + (330 + 330 * g(3)) * v - 1450 * v * v,
      r: 6.28 * g(4) + 26 * (g(5) - 0.5) * v,
      s: (0.34 + 0.34 * g(6)) * (1 - norm(v, 0.32, 0.5)),
    };
  }).filter((q) => q.s > 0.02);
}
