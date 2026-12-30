import { clamp, norm, sstep, hash, E } from '../engine/anim.js';
import { thing, LUMP, NEEDLE, PETAL, GOLD } from './hail.js';

const TAU = 2 * Math.PI,
  DOWN = Math.PI / 2;

export const eyeAt = (w) => [640, 236 + 26 * sstep(w, 0, 128)],
  R = 104;

export const GOLDEN = [
  [463, 437, 12],
  [572, 455, 16],
  [817, 437, 24],
  [708, 455, 32],
];

export const FALSE = [
  [855, 333, 72],
  [794, 237, 76],
  [707, 161, 80],
  [640, 69, 84],
  [573, 161, 86],
  [486, 237, 92],
  [425, 333, 96],
];

export const CIRCLE = { x: 640, y: 508, r: 158, from: 33, to: 39.4 };

export const draws = (side, w) => {
  const a = -DOWN + side * Math.PI * E.io(norm(w, CIRCLE.from, CIRCLE.to));
  return [CIRCLE.x + CIRCLE.r * Math.cos(a), CIRCLE.y + CIRCLE.r * Math.sin(a)];
};

export const WALLS = [
  [48, 1, [1126, 500], 55, 56],
  [52, -1, [154, 500], 55, 60],
];

const LEAF = (() => {
  const f = (p) => {
      const x = 0.61 - 0.39 * Math.cos(p);
      return [x, 0.235 * Math.sin(p) * (0.62 + 0.38 * x)];
    },
    P = Array.from({ length: 721 }, (_, i) => f((i / 720) * TAU)),
    S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return Array.from({ length: 17 }, (_, i) => P[S.findIndex((s) => s >= ((i + 0.5) / 17) * S.at(-1))]);
})();

export const FLOWERS = [
    [96.6, 1, 0, 104, 1],
    [100, 0, 0.5, 108, 0],
    [104, 0, 0, 112, 1],
    [108, 0, 0.5, 116, 0],
    [110, 0, 0, 118, 1],
    [112, 0, 0.5, 120, 1],
    [116, 0, 0, 124, 0],
    [120, 0, 0.5, 0, 0],
    [124, 0, 0, 0, 0],
  ],
  GROWS = 41;

export const DASHES = [44, 56, 60, 100, 108, 116, 124],
  OPENS = FLOWERS.filter((f) => f[4]).map((f) => f[3]),
  WIDE = 64;

export const RINGS = [
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [4 * k, k < 4 ? 24 : 18, 35, LUMP, 12.5, 1]),
  ...[0, 1, 2, 3].map((k) => [4 * k + 2, 24, 40.5, NEEDLE, 8, 0]),
  ...[0, 1, 2, 3].map((k) => [46 + 4 * k, 16, 36, NEEDLE, 8, 1]),
  ...[0, 1, 2, 3, 4].map((k) => [76 + 4 * k, 16, 33, LUMP, 12, 1]),
];

export const FANS = FALSE.flatMap(([x, y, hit], j) =>
  [68, 72, 76, 80, 84, 88, 92].flatMap((w, k) => (w < hit ? [[w, x, y, (k + j) % 2 ? 3 : 4]] : [])),
);

export const BEGINS = 22,
  FAN = { from: 36, v: 36, r: 8.5, apart: 0.36 };

export const AIMS = [...GOLDEN, ...FALSE];

export const TRAP = 40,
  SHUTS = 48,
  CANNON = 64,
  BLOWN = 96,
  FOLDS = 128,
  FOLDED = 135.4,
  CLASH = 136;

export function curtain(seed, way) {
  const L = [],
    die = (k) => hash(seed * 7.31 + k * 1.93),
    out = (x, y, m = 50) => x < -m || y < -m || x > 1280 + m || y > 720 + m;

  function shoot(w0, a, v, { kind = LUMP, r = 12, from = 22, grows = 1.6, till = 1e9, at = eyeAt(w0), ...o } = {}) {
    const c = Math.cos(a),
      s = Math.sin(a),
      f = (u) => [at[0] + c * (from + v * u), at[1] + s * (from + v * u), a, clamp(0.35 + (0.65 * u) / grows)];
    let u = 0;
    while (!out(...f(u)) && u < 60) u += 0.25;
    const b = thing({ b: w0, d: Math.min(w0 + u, till), kind, r, seed: hash(L.length * 1.37), f, ...o });
    L.push(b);
    return b;
  }
  const ring = (w0, n, v, turn, o) => {
      for (let i = 0; i < n; i++) shoot(w0, DOWN + ((i + turn) * TAU) / n, v, o);
    },
    bearing = (w, [x, y]) => {
      const h = way(w);
      return Math.atan2(h[1] - y, h[0] - x);
    };
  if (way)
    for (const [w0, n, v, kind, r, odd] of RINGS)
      ring(w0, n, v, ((bearing(w0, eyeAt(w0)) - DOWN) * n) / TAU + (odd ? 0 : 0.5), {
        kind,
        r,
        ...(w0 > 40 && w0 < CANNON ? { till: CANNON + 2 } : {}),
      });
  if (way)
    for (const [w0, x, y, n] of FANS) {
      const a = bearing(w0, [x, y]);
      for (let i = 0; i < n; i++)
        shoot(w0, a + (i - (n - 1) / 2) * FAN.apart, FAN.v, { kind: NEEDLE, r: FAN.r, at: [x, y], from: FAN.from });
    }

  {
    const [c, d] = [3, 4].map(die);
    for (let k = 0; k < 32; k++)
      for (let j = 0; j < 3; j++) {
        shoot(16 + k / 2, 0.14 * k + ((j + c) * TAU) / 3, 38, { kind: NEEDLE, r: 7.5 });
        if (k >= 16) shoot(16 + k / 2, -0.14 * k + ((j + d) * TAU) / 3, 38, { kind: NEEDLE, r: 7.5 });
      }
  }
  for (const [x, y, hit] of GOLDEN) {
    const at = eyeAt(hit - 8),
      dx = x - at[0],
      dy = y - at[1],
      far = Math.hypot(dx, dy);
    shoot(hit - 8, Math.atan2(dy, dx), (far - 22) / 8, { kind: GOLD, r: 17, till: hit, how: 1, far: 78, aim: true });
  }

  {
    const n = 32;
    for (let i = 0; i < n; i++) {
      const a = -DOWN + ((i + 0.5) * TAU) / n,
        far = (i + 0.5 < n / 2 ? i + 0.5 : n - i - 0.5) / (n / 2);
      let b = CIRCLE.from;
      while (E.io(norm(b, CIRCLE.from, CIRCLE.to)) < far) b += 0.05;
      L.push(
        thing({
          b,
          d: SHUTS,
          kind: LUMP,
          r: 14,
          how: 1,
          far: 46,
          seed: hash(i * 2.1),
          wall: 44,
          f: (u) => {
            const w = b + u,
              q = CIRCLE.r * (1 - norm(w, TRAP, SHUTS));
            return [CIRCLE.x + q * Math.cos(a), CIRCLE.y + q * Math.sin(a), a, clamp(0.4 + u)];
          },
        }),
      );
    }
  }

  for (const [w0, side, at, v, wall] of WALLS) {
    const n = 19,
      S = 46;
    for (let i = 0; i < n; i++) {
      const vy = ((i - (n - 1) / 2) * S) / 8.4,
        a = Math.atan2(vy, -side * v);
      shoot(w0, a, Math.hypot(v, vy), { r: 13, at, from: 0, wall });
    }
  }

  ring(BLOWN, 84, 84, 0, { r: 12, wall: 100 });
  FLOWERS.forEach(([w0, gold, turn, wall, opens], k) => {
    const round = [1, 0, 1, 0, 1, 1, 0, 1, 0][k];
    for (let j = 0; j < 6; j++)
      for (const [x, y] of LEAF) {
        const a = DOWN + ((j + turn) * TAU) / 6,
          q = Math.atan2(y, x),
          m = Math.hypot(x, y),
          at = eyeAt(w0),
          c = Math.cos(a + q),
          s = Math.sin(a + q),
          time = (w) => (w <= FOLDS ? w - w0 : (FOLDS - w0) * (1 - E.in(norm(w, FOLDS, FOLDED)))),
          f = (u) => {
            const g = 14 + GROWS * m * time(w0 + u);
            return [at[0] + c * g, at[1] + s * g, a + q * 0.7, clamp(0.3 + 0.115 * time(w0 + u), 0.3, 1.15)];
          };
        const reach = 14 + GROWS * m * (FOLDS - w0),
          far = reach > 285;
        L.push(
          thing({
            b: w0,
            d: far ? FOLDS + (reach - 285) / 260 : FOLDED,
            how: far ? 1 : 0,
            far: 26,
            kind: gold ? GOLD : [LUMP, PETAL][round],
            r: round ? 11.5 : 10.5,
            seed: hash(L.length * 0.77),
            f: far
              ? (u) => {
                  const g = 14 + GROWS * m * u;
                  return [at[0] + c * g, at[1] + s * g, a + q * 0.7, clamp(0.3 + 0.115 * u, 0.3, 1.15)];
                }
              : f,
            flower: k,
            ...(opens ? { opens: wall } : wall ? { wall } : {}),
          }),
        );
      }
  });

  for (const b of L) {
    const go = (w0, f) => {
      if (b.b >= w0 || b.d <= w0 || b.wall === 100) return;
      for (let w = w0; w < Math.min(b.d, w0 + 14); w += 0.05) {
        const j = w - b.b,
          i = Math.floor(j),
          k = j - i,
          x = b.way[4 * i] + (b.way[4 * i + 4] - b.way[4 * i]) * k,
          y = b.way[4 * i + 1] + (b.way[4 * i + 5] - b.way[4 * i + 1]) * k;
        if (f(w, x, y)) {
          b.d = w;
          b.how = 1;
          b.far = 34;
          return;
        }
      }
    };
    go(CANNON, (w, x, y) => Math.hypot(x - 640, 0.8 * (y - 420)) < 330 * (w - CANNON));
    go(BLOWN, (w, x, y) => Math.hypot(x - eyeAt(BLOWN)[0], y - eyeAt(BLOWN)[1]) < 22 + 84 * (w - BLOWN));
  }
  return L;
}
