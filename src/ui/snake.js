import { TIPS } from '../data/giant.js';
import { hash, lerp, clamp } from '../engine/anim.js';

export function track(K) {
  const n = K.length,
    slope = K.map((k, i) => {
      const a = K[Math.max(0, i - 1)],
        b = K[Math.min(n - 1, i + 1)];
      return [1, 2, 3].map((j) => (b[j] - a[j]) / (b[0] - a[0]));
    });
  return (t) => {
    let i = K.findLastIndex((k) => t >= k[0]);
    if (i < 0) return K[0].slice(1);
    if (i >= n - 1) return [0, 1, 2].map((j) => K[n - 1][j + 1] + slope[n - 1][j] * (t - K[n - 1][0]));
    const d = K[i + 1][0] - K[i][0],
      u = (t - K[i][0]) / d,
      a = 2 * u ** 3 - 3 * u * u + 1,
      b = u ** 3 - 2 * u * u + u,
      c = -2 * u ** 3 + 3 * u * u,
      e = u ** 3 - u * u;
    return [0, 1, 2].map((j) => a * K[i][j + 1] + b * d * slope[i][j] + c * K[i + 1][j + 1] + e * d * slope[i + 1][j]);
  };
}

export const GAP = 0.082,
  sizeOf = (j) => (j ? 0.56 - 0.022 * j : 1);

export const ball = (t, { way, born, s = 0.22, seed = 0, gap = GAP, shape }, j) => {
  const u = t - j * gap;
  if (u < born) return null;
  const out = clamp((u - born) / 0.1);
  return {
    p: shape ? shape(way(u), t, j) : way(u),
    u,
    out,
    k: s * sizeOf(j) * lerp(0.35, 1, out),
    r: (seed % 2 ? 1 : -1) * (j ? 2.6 : 0.5) * u + j * 1.9 + seed,
  };
};

export function snake(P, G, t, o) {
  const {
    way,
    shape,
    n = 9,
    mouth = 1,
    open = 1,
    seed = 0,
    tint = [1, 1, 1],
    light = 0.8,
    shutter = 0.0092,
    gone = 0,
    beads = true,
  } = o;
  for (let j = n - 1; j >= 0; j--) {
    const b = ball(t, o, j);
    if (!b) continue;
    const q = shape ? shape(way(b.u + shutter), t + shutter, j) : way(b.u + shutter);
    one(
      P,
      G,
      { ...b, j, to: [(q[0] - b.p[0]) / 2, (q[1] - b.p[1]) / 2, (q[2] - b.p[2]) / 2, 0], sway: b.u * 5 + seed },
      { mouth, open, tint, light, gone, beads },
    );
  }
}

export function one(
  P,
  G,
  { p, k, r, j, to = [0, 0, 0, 0], sway = 0, flat = 1 },
  { mouth = 1, open = 1, tint = [1, 1, 1], light = 0.8, gone = 0, beads = true },
) {
  const X = p[0] / 2,
    Y = (p[1] + 120) / 2,
    Z = p[2] / 2,
    small = k < 0.13;
  P.push({
    n: 'orb',
    f: small ? 1 : 0,
    x: X,
    y: Y,
    z: Z,
    s: small ? (k * 300) / 110 : k,
    r,
    rx: Math.acos(clamp(flat, 0.12, 1)),
    tint,
    own: 0.12,
    to,
    gone,
  });
  if (!j)
    P.push({
      n: 'gob',
      f: mouth,
      x: X,
      y: Y + 2 * k,
      z: Z + 5,
      s: k * 0.6 * open,
      r: 0.16 * Math.sin(sway),
      rx: Math.acos(clamp(flat, 0.12, 1)),
      own: 2 + light,
      tint: [1, 0.93, 0.88],
      to,
      gone,
    });
  if (beads && !gone) {
    const c = Math.cos(r),
      e = Math.sin(r),
      R = 300 * k;
    for (let i = 0; i < TIPS.length; i++) {
      if (j && i % 2 && i < 24) continue;
      if (!j && i >= 24) continue;
      const [x, y] = TIPS[i],
        w = i < 24 ? 0 : 0.5 * R;
      G.push({
        x: p[0] + (x * c - y * e) * R,
        y: p[1] + (x * e + y * c) * R * flat,
        z: p[2] + 3 + w * 0.6,
        r: Math.max(2.4, R * (0.04 + 0.028 * hash(i * 3.3 + j))),
        to: to.slice(0, 3).map((v) => v * 2),
      });
    }
  }
}
