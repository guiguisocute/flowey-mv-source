import { SIX, E, clamp, lerp, norm, sstep, hash } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { qmul } from '../ui/voxel.js';
import { SEAT, LONG, PART, spot } from '../ui/trident.js';
import { where, seated } from '../ui/lone.js';
import * as H from './hurl.js';
import { F, RAD, seen, shifted, place, breath } from './end.js';

export const START = 304,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const END = (463.94 + 24 - bar(START)) / SIX;
const { through } = H,
  keyed = (K) => {
    const f = K[0].slice(1).map((_, i) => through(K.map((k) => [k[0], k[i + 1]])));
    return (s) => f.map((g) => g(s));
  };

const LAST = H.END - 0.01,
  B0 = H.tri(LAST),
  O0 = { ...H.setAt(LAST), k: 0 },
  L0 = H.lens(LAST),
  H0 = H.heart(LAST);

export const T0 = where(O0, [0, 0, 0]);

export const round = through([
  [0, 0],
  [20, 0.6],
  [48, 6],
  [104, 18],
  [160, 30],
  [216, 41],
  [272, 50],
  [330, 57],
  [400, 62],
]);
const M0 = [0, 1, 2].map((r) =>
  [0, 1, 2].map((c) => {
    const e = [0, 0, 0],
      o = where(O0, e);
    e[c] = 1;
    return where(O0, e)[r] - o[r];
  }),
);

const floats = (s) => [2.5 * Math.sin(s * 0.047 + 1), 5 * Math.sin(s * 0.061), 0].map((v) => v * E.io(norm(s, 10, 60)));
export const middle = (s) => T0.map((v, i) => v + floats(s)[i]);
const about = (s, [x, y, z]) => {
  const a = round(s) * RAD,
    c = Math.cos(a),
    n = Math.sin(a);
  return [x * c + z * n, y, z * c - x * n];
};

export const setAt = (s) => {
  const M = [0, 1, 2].map((c) =>
      about(
        s,
        M0.map((r) => r[c]),
      ),
    ),
    ry = -Math.asin(clamp(M[0][2], -1, 1)),
    rx = Math.atan2(M[1][2], M[2][2]),
    rz = Math.atan2(M[0][1], M[0][0]);
  return seated(middle(s), { rx: rx / RAD, ry: ry / RAD, rz: rz / RAD, s: 1 });
};
export const poseAt = (t) => setAt(since(t));
export const tri = (s) => {
  const a = (round(s) * RAD) / 2,
    m = middle(s),
    d = about(
      s,
      B0.at.map((v, i) => v - T0[i]),
    );
  return { at: d.map((v, i) => v + m[i]), q: qmul([0, Math.sin(a), 0, Math.cos(a)], B0.q), s: B0.s };
};

export const axes = (s) => {
  const o = setAt(s),
    T = where(o, [0, 0, 0]),
    a = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ].map((e) => where(o, e).map((v, i) => v - T[i]));
  return [...a[0], 0, ...a[1], 0, ...a[2], 0, ...T, 0];
};

const k0 = F / (L0.eye[2] - T0[2]),
  P0 = seen(L0, T0),
  X0 = L0.eye[0] - T0[0] - (640 - P0[0]) / k0,
  Y0 = L0.eye[1] - T0[1] - (360 - P0[1]) / k0,
  FAR0 = L0.eye[2] - T0[2];

const WAY = keyed([
  [0, FAR0, P0[0], P0[1], X0, Y0, L0.roll],
  [13, 1120, 486, 326, X0 * 0.46, Y0 * 0.46, L0.roll],
  [40, 1170, 480, 322, X0 * 0.22, Y0 * 0.3, -5.4],
  [70, 1400, 462, 308, X0 * 0.06, Y0 * 0.24, -6.8],
  [104, 2040, 428, 282, 0, Y0 * 0.16, -8.8],
  [132, 2580, 402, 256, 0, Y0 * 0.05, -10.8],
  [160, 2880, 388, 236, 0, 0, -12.5],
  [272, 3180, 372, 214, 0, 0, -16],
  [400, 3480, 372, 218, 0, 0, -18],
]);
export const lens = (s) => {
  const [far, X, Y, x, y, roll] = WAY(s);
  return { ...shifted(T0, [X, Y], T0[2] + far, x, y, roll), f: F };
};

export const SINKS = [150, 184],
  REST = [640, 560];

export const beats = (s) => {
    const u = (((s - FIRST_BEAT) % 16) + 16) % 16,
      b = (x, w) => (x < 0 ? 0 : (x / w) ** 2 * Math.exp(2 - (2 * x) / w));
    return 0.085 * b(u, 1) + 0.055 * b(u - 2.15, 1);
  },
  FIRST_BEAT = 2;
export const heart = (s) => {
  const l = lens(s),
    b = tri(s),
    v = seen(l, spot(b, SEAT)),
    own = (6.6 * b.s * F) / v[2],
    u = sstep(s, ...SINKS),
    w = breath(when(s)),
    h = Math.max(lerp(own, 28, E.io(norm(s, 60, 150))), 27);
  return {
    at: [lerp(v[0], REST[0] + w[0], u) - 10 * Math.sin(Math.PI * u), lerp(v[1], REST[1] + w[1], u)],
    h: h * (1 + beats(s) * E.io(norm(s, 20, 60))),
    far: v[2],
  };
};
export { H0, SEAT, LONG, PART, spot, place, seen };

export const SIX_ = [
  { part: 5, by: 64, c: [1.0, 0.52, 0.1] },
  { part: 0, by: 0, c: [0.72, 0.26, 0.98] },
  { part: 3, by: -6, c: [0.1, 0.8, 0.3] },
  { part: 4, by: -46, c: [0.98, 0.8, 0.08] },
  { part: 1, by: 0, c: [0.15, 0.36, 1.0] },
  { part: 2, by: 0, c: [0.1, 0.8, 0.92] },
];
export const LEAVES = SIX_.map((_, i) => 160 + 6 * i),
  LASTS = 98,
  OUT = LEAVES.map((z) => z + LASTS);

export const LIGHT = [1130, -40];
const ROUND = 1.16,
  MIDX = 638,
  [V0, V1, SOFT] = [25, 86, 12],
  along = (v) => {
    const x = Math.max(0, Math.min(v, V1) - V0);
    return (x < SOFT ? (x * x) / (2 * SOFT) : x - SOFT / 2) / (V1 - V0 - SOFT / 2);
  };

const spiral = (i, u) => {
  const a = 2.45 - 2 * Math.PI * ROUND * u,
    r = lerp(100, 232, u ** 0.9) + 5 * (i - 2.5),
    y = lerp(581, 232, u ** 1.22);
  return [MIDX + r * Math.cos(a), y + 0.47 * r * Math.sin(a) + 5 * (i - 2.5), r * Math.sin(a)];
};

export const flies = (i, v) => {
  const s0 = LEAVES[i],
    s = s0 + v,
    l = lens(s),
    b = tri(s),
    g = seen(l, spot(b, LONG - PART * (SIX_[i].part + 0.5))),
    out = [g[0] + 8 * Math.sin(v * 0.22 + i), g[1] - 26 * E.out(norm(v, 0, 20)), 34 * sstep(v, 0, 10)],
    w = sstep(v, 3, 36),
    a = spiral(i, along(v)),
    k = Math.max(0, v - V1),
    e = spiral(i, 1),
    e0 = spiral(i, along(V1 - 0.5)),
    on = [0, 1, 2].map(
      (c) =>
        e[c] +
        ((e[c] - e0[c]) / 0.5) * k * (1 - 0.018 * k) -
        (c === 1 ? 0.1 * k * k + 0.24 * (i - 2.5) * k * k * 0.16 * 5 : 0) +
        (c ? 0 : -0.1 * (i - 2.5) * k * k),
    ),
    p = v > V1 ? on : a;
  return out.map(
    (x, c) =>
      lerp(x, p[c], w) +
      (c === 1 ? SIX_[i].by * Math.sin(Math.PI * w) : 0) +
      (c < 2 ? 3.2 * Math.sin(v * (0.31 + 0.02 * i) + i * 2 + c * 1.7) * norm(v, 4, 14) : 0),
  );
};

export const PALES = (i) => 280 + 3.6 * (6 - i),
  PALING = 13,
  MELTS = [313, 352];

export const white = through([
  [0, 1],
  [298, 1],
  [312, 0.965],
  [324, 0.885],
  [336, 0.755],
  [348, 0.59],
  [360, 0.405],
  [372, 0.235],
  [383, 0.098],
  [392, 0.022],
  [396.6, 0],
]);
export const dims = (s) => 1 - sstep(s, 366, 395);
export { hash, F };
