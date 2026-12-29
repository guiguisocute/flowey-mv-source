import { SIX, E, hash } from '../engine/anim.js';
import { DRAWING } from '../ui/friends.js';
import { place, seen } from './end.js';
import * as U from './union.js';

export const RAD = Math.PI / 180,
  PIC = 1 / 60 / SIX,
  W = (x, y, far) => place(U.L0, x, y, far),
  put = (k, m, p, s, r = 0, o = {}) => ({ k, m, x: p[0], y: p[1], z: p[2], s, r, ...o });
export const before = (s, j) => s - (j * DRAWING) / SIX,
  mul = (a, k) => a.map((v) => v * k),
  past = (s, z) => (s - z) * SIX,
  new_ = (s, z, n = 2) => (past(s, z) >= -1e-6 && past(s, z) < n * DRAWING - 1e-4 ? 1 : 0);

export const INKS = [
  [
    [1, 0.42, 0.05],
    [1, 0.8, 0.08],
  ],
  [
    [0.62, 0.2, 1],
    [0.8, 0.55, 1],
  ],
  [
    [0.04, 0.95, 0.42],
    [0.55, 1, 0.75],
  ],
  [
    [1, 0.31, 0.85],
    [1, 0.84, 0.1],
  ],
  [
    [0.16, 0.62, 1],
    [0.6, 0.85, 1],
  ],
  [
    [0.1, 0.8, 1],
    [0.52, 1, 0.95],
  ],
  [
    [1, 1, 1],
    [1, 0.84, 0.3],
  ],
  [
    [1, 0.2, 0.36],
    [1, 0.62, 0.72],
  ],
];
export const HOT = [
    [1, 0.42, 0.05],
    [0.86, 0.16, 0.02],
    [0.46, 0.05, 0.02],
  ],
  VIOLET = [0.62, 0.2, 1],
  SILK = [0.8, 0.55, 1],
  DARKER = [
    [0.58, 0.13, 0.96],
    [0.36, 0.05, 0.66],
  ],
  GOLD = [1, 0.84, 0.1],
  TEAL = [0.06, 0.34, 0.46];

export const flame = (c, d, i, p, s, r = 0) =>
  put('fire' + (((d >> 1) + i) & 1), ['fire', 'sweet', 'bone'][c], p, s, r, { deep: 4, low: 4, wild: 0.4, light: 1 });

export const flames = (D, p, s, z, n, far, size, T, d, seed, c = 0) => {
  const v = s - z;
  if (v < 0 || v > T) return;
  for (let i = 0; i < n; i++) {
    const h = (k) => hash(seed * 7.1 + i * 3.3 + k),
      a = 6.283 * ((i + 0.7 * h(1)) / n),
      r = far * (0.35 + 0.65 * h(2)) * E.out(v / T),
      u = v / (T * (0.6 + 0.4 * h(3)));
    if (u >= 1) continue;
    D.F.push(
      flame(
        c < 0 ? i % 3 : c,
        d,
        i,
        [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a), p[2] + 90 * (h(4) - 0.3) * v],
        size * (1 - u) ** 0.6 * (0.6 + 0.7 * h(5)),
        a - Math.PI / 2,
      ),
    );
  }
};

export const mid = (s) => {
    const o = U.calmAt(s);
    return [o.x, o.y, o.z];
  },
  by = (s, x, y, z) => {
    const c = mid(s);
    return [c[0] + x, c[1] + y, c[2] + z];
  };

export const free = (s, l, p, r = 74) => {
  const h = U.heart(s),
    q = seen(l, p);
  return q[2] < 60 || Math.hypot(q[0] - h[0], q[1] - h[1]) > r;
};

export const MIDDLE = [640, 322, 2596],
  CENTER = W(...MIDDLE),
  form = (s, x, y, far) => {
    const c = mid(s),
      p = W(x, y, far);
    return p.map((v, i) => c[i] + v - CENTER[i]);
  };

export const near = (p) => U.L0.eye[2] - p[2] > 230;
