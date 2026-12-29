import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { stand, between } from '../ui/vox3.js';
import { SEAT, LONG, PART, NEON, mids, spot, nose } from '../ui/trident.js';
import { qmul, qx, qy, qz } from '../ui/voxel.js';
import { where } from '../ui/lone.js';
import * as U from './union.js';
import { F, RAD, mix3, seen, stays, petal, HOME } from './end.js';
export { SEAT, LONG, PART, NEON, mids, spot, nose };

export const START = 290,
  END = 128,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX,
  { less, unit } = U;

export const TYPED = Array.from({ length: 9 }, (_, i) => 0.6 + i / 3.75),
  ERASED = Array.from({ length: 9 }, (_, i) => 4.9 + i / 4.2);

export const TEXT = '把力量借给我',
  GIVES = [16, 24, 32, 40, 48, 56],
  SAYS = GIVES,
  BURSTS = [22, 28, 38, 46, 54, 60],
  FILLS = 1.3,
  WAKES = 1.2;

export const FALLS = [8.5, 12];

export const TIGHT = 20.4,
  FENCE = [24, 24.6, 25.2, 25.8, 26.4, 27],
  FIRES = 34,
  STICKS = [40, 42, 44, 45.6],
  SHOTS = [50, 51, 52],
  HOLDS = 57;

export const ENTERS = 64,
  ARRIVES = 76,
  TURNS = [76.5, 80];

export const OPENS = [98.7, 98, 96, 92, 88, 84, 80],
  WIDE = [98.5, 100.7],
  SHUTS = 101.0,
  SLAM = 102,
  STROKES = [80, 84, 88, 92, 96, 98];

export const DRAWS = 104,
  SPITS = 104.4,
  STILL = 126.73,
  CLAPS = [104, 106, 108, 110, 112, 114, 116, 118, 120, 121, 122, 123, 124, 125, 126],
  LEAVES = [...TEXT].map((_, i) => DRAWS + 1.4 + 2.7 * i),
  RUNS = 1.25;

const spring = (v, hold, more, damp) => (v < 0 ? 0 : clamp(v / 0.036) * (hold + more * Math.exp(-v / damp)));
export const states = (s) =>
  OPENS.map((z, i) => {
    if (s >= STILL) return [0, 0, 0, 1];
    const n = Math.floor(s * SIX * 60 + 0.5);
    if (s >= SLAM) {
      const load = norm(s, DRAWS, STILL);
      return [
        (i < 2 ? 0.22 : 0.44) * Math.max(0, kick((s - SLAM) * SIX - 0.12, 0.17, 0.32)) +
          0.16 * load ** 1.5 +
          CLAPS.reduce((a, q, k) => a + (0.13 + 0.019 * k) * spring((s - q) * SIX, 0, 1, 0.055), 0),
        0,
        0,
        1,
      ];
    }

    if (s < z) {
      const near = 1 - (z - s) / 2.4;
      return near > 0 && s > TURNS[1] - 2.4
        ? [0.13 * near ** 2 * (0.4 + 0.6 * hash(n * 1.3 + i)), 0, 0, 0]
        : [0, 0, 0, 0];
    }
    const wide = E.io(norm(s, ...WIDE)),
      shut = E.in(norm(s, SHUTS, SLAM - 0.12)),
      later = STROKES.filter((q) => q >= z),
      open =
        spring((s - z) * SIX, 0.52, 0.75, 0.085) +
        later.slice(1).reduce((a, q) => a + spring((s - q) * SIX, 0.07, 0.36, 0.09), 0) +
        0.04 * Math.sin(s * 1.3 + i);
    const turn =
      later.reduce((a, q, k) => a + (k ? Math.PI / 2 : Math.PI / 4) * E.outs(norm(s, q, q + 1.5)), 0) +
      0.42 * Math.max(0, s - WIDE[0]) ** 1.5;
    return [lerp(open, 2.5, wide) * (1 - shut), turn, 0.05 * wide * (1 - shut), 0];
  });

export const through = (K) => {
  const n = K.length,
    h = K.map((k, i) => (i < n - 1 ? K[i + 1][0] - k[0] : 0)),
    d = K.map((k, i) => (i < n - 1 ? (K[i + 1][1] - k[1]) / h[i] : 0)),
    m = K.map((_, i) => {
      if (i === 0 || i === n - 1) return 0;
      const a = d[i - 1],
        b = d[i];
      if (a * b <= 0) return 0;
      const w = 2 * h[i] + h[i - 1],
        v = h[i] + 2 * h[i - 1];
      return (w + v) / (w / a + v / b);
    });
  return (s) => {
    if (s <= K[0][0]) return K[0][1];
    if (s >= K[n - 1][0]) return K[n - 1][1];
    let i = 0;
    while (s >= K[i + 1][0]) i++;
    const u = (s - K[i][0]) / h[i],
      a = u * u,
      b = a * u;
    return (
      (2 * b - 3 * a + 1) * K[i][1] +
      (b - 2 * a + u) * h[i] * m[i] +
      (-2 * b + 3 * a) * K[i + 1][1] +
      (b - a) * h[i] * m[i + 1]
    );
  };
};

const HANGS = U.setAt(U.END),
  FEARS = [...STROKES.map((z) => z + 0.5), SLAM + 0.3],
  drawn = (s) => (s > DRAWS ? E.in(norm(s, DRAWS + 4, STILL)) : 0);

export const LOOKS = [13, 13.8],
  BOLTS = 14.5;

const FLED = through([
    [BOLTS, 0],
    [15.4, 0.16],
    [16.5, 0.55],
    [18, 1.08],
    [20, 1.62],
    [22, 2.02],
    [26, 2.48],
    [32, 2.8],
    [46, 3.04],
    [62, 3.2],
    [78, 3.26],
  ]),
  fled = (s) =>
    FLED(s) +
    [...BURSTS.map((z) => [z, 0.05]), ...FEARS.map((z, i) => [z, i < 6 ? 0.025 : 0.1])].reduce(
      (a, [z, k]) => a + (s > z ? k * E.outs(norm(s, z, z + 2.6)) : 0),
      0,
    ) -
    0.42 * drawn(s);

export const farther = (s) => 2 ** fled(s);
const NEAR = U.L0.eye[2] - HANGS.z,
  backs = (s) => NEAR * (farther(s) - 1);

export const setAt = (s, calm = false) => {
  const own = E.io(norm(s, 0.5, 9)),
    n = Math.floor(s * SIX * 60 + 0.5),
    h = (k) => hash(n * 1.7 + k) - 0.5;
  let { x, y, z, rx, ry, rz } = HANGS,
    k = 0,
    a = 0;
  x += own * 14 * Math.sin(s * 0.16);
  y += own * 12 * Math.sin(s * 0.23 + 1);
  rx += own * 5 * Math.sin(s * 0.19);
  ry += own * 9 * Math.sin(s * 0.13 + 0.5);
  rz += own * 4 * Math.sin(s * 0.21 + 2);
  z -= backs(s);
  const q = farther(s);
  if (!calm) {
    for (const [q, m, w] of [
      [FALLS[1], 0.5, -1],
      ...BURSTS.map((z, i) => [z, 0.14 + 0.02 * i, i % 2 ? 1 : -1]),
      ...FEARS.map((z, i) => [z, i < 6 ? 0.3 + 0.04 * i : 0.95, i % 2 ? -1 : 1]),
    ]) {
      const v = (s - q) * SIX;
      if (v < 0 || v > 3) continue;
      x += q * w * 46 * m * kick(v, 0.34, 0.4);
      y -= q * 40 * m * kick(v, 0.28, 0.4);
      rz += w * 17 * m * kick(v, 0.42, 0.3);
      rx -= 14 * m * kick(v, 0.36, 0.35);
      const e = Math.exp(-v / 0.05);
      x += q * 14 * m * e * h(1);
      y += q * 14 * m * e * h(2);
    }

    if (s > BOLTS) {
      const run = E.io(norm(s, BOLTS, 16.5)),
        w = lerp(58, 8, E.io(norm(s, 18, 32))),
        a = 0.92 * (s - BOLTS) + 0.6 * Math.sin(0.5 * (s - BOLTS));
      x += q * run * w * Math.sin(a);
      y += q * run * 0.42 * w * Math.sin(1.7 * a);
      rz += run * (20 * Math.cos(a) + 5 * h(6));
      rx -= 9 * run;
    }
    const pull = s > DRAWS ? norm(s, DRAWS, STILL) ** 1.6 : 0;
    if (pull > 0 && s < STILL) {
      x += q * 20 * pull * h(3);
      y += q * 20 * pull * h(4);
      rz += 5 * pull * h(5);
    }
    if (pull > 0) {
      k += 0.15 * pull;
      a = 24;
    }
  }
  return { ...HANGS, x, y, z, rx, ry, rz, k, along: a };
};
export const poseAt = (t) => {
  const s = since(t);
  return s < 0 ? U.poseAt(t) : setAt(s);
};

export const tube = (s, calm = false) => where({ ...setAt(s, calm), k: 0 }, [0, 0, 0]);

export const DOT = 2.4,
  PLACE = [742, 404, 260],
  AIMS = [772, 398, -410];
const turned = (yaw, tilt, roll) => qmul(qmul(qy(-yaw), qz(tilt)), qx(roll)),
  RESTS = [5, -7, 0];

const calm = (s) => {
  const u = (s - 16) / 46,
    w = E.io(norm(s, 14.6, 19)),
    look = [lerp(38, -34, u), lerp(-4, -9, u), lerp(-34, 30, u)].map((v, i) => lerp(RESTS[i], v, w)),
    float = E.io(norm(s, 12.5, 16)) * 5 * Math.sin((s - 12.5) * 0.3);
  let at = [PLACE[0], PLACE[1] + float, PLACE[2]],
    q = turned(...look);
  if (s > TURNS[0]) {
    const v = E.io(norm(s, TURNS[0], TURNS[1] + 0.4)),
      goes = mix3(at, AIMS, v),
      to = unit(less(tube(s, true), goes));
    q = between(q, stand(to, [0, -1, 0], lerp(-14, -34, norm(s, 80, STILL))), v);
    q = qmul(qz(-360 * (1 - E.io(norm(s, TURNS[0], TURNS[1])))), q);
    at = goes;
  }
  return { at, q, s: DOT };
};

const KNOCKS = [
  [TIGHT, 0.6, [5, 2, 0]],
  ...FENCE.map((z, i) => [z, 0.35, [0, i % 2 ? 6 : -6, 0]]),
  [BURSTS[1], 1, [0, 8, 0]],
  [FIRES, 0.8, [7, 0, -4]],
  [BURSTS[2], 1, [8, 3, 0]],
  ...STICKS.map((z, i) => [
    z,
    0.9,
    [
      [7, 5, -6],
      [-7, -5, -6],
      [7, -6, -6],
      [-7, 6, -6],
    ][i],
  ]),
  [BURSTS[3], 0.8, [0, 6, 0]],
  ...SHOTS.map((z, i) => [
    z,
    0.6,
    [
      [4, 5, -5],
      [-5, 5, -5],
      [0, -7, -5],
    ][i],
  ]),
  [BURSTS[4], 1.1, [0, -8, -6]],
  [HOLDS, 0.7, [0, -9, 0]],
  [BURSTS[5], 0.9, [0, -7, 0]],
  [ENTERS, 0.9, [9, 0, 0]],
  [ARRIVES, 0.8, [12, -3, 0]],
];

export const tri = (s) => {
  if (s < FALLS[0]) return null;
  let { at, q } = calm(s);
  const down = 1 - norm(s, ...FALLS),
    v = (s - FALLS[1]) * SIX;
  if (down > 0) {
    at = [at[0] + 700 * down, at[1] - 1750 * down, at[2] - 9500 * down];
    q = qmul(qz(-470 * down), q);
  } else {
    at = [at[0], at[1] + 36 * kick(v, 0.3, 0.34), at[2] - 70 * kick(v, 0.32, 0.4)];
    q = qmul(qz(6 * kick(v, 0.36, 0.3)), q);
  }
  for (const [z, hard, way] of KNOCKS)
    if (s > z && s < z + 6) {
      const k = 1.5 * hard * kick((s - z) * SIX, 0.15, 0.4);
      at = at.map((x, i) => x + way[i] * k);
    }
  if (s > TURNS[1] - 0.1) {
    let k = 0;
    for (const [z, hard] of [...STROKES.map((z) => [z, 13]), [SLAM + 1.15, 34]])
      if (s > z) k += hard * kick((s - z) * SIX, 0.18, 0.42);
    const m =
        s >= STILL
          ? 0
          : s >= SLAM
            ? 4 * norm(s, DRAWS, STILL) ** 2
            : 0.5 * STROKES.filter((z) => s >= z).length + 2.5 * norm(s, ...WIDE),
      n = Math.floor(s * SIX * 60 + 0.5),
      dir = nose({ q });
    at = at.map((x, i) => x - dir[i] * k + m * (hash(n + 7 * i) - 0.5));
  }
  return { at, q, s: DOT };
};

export const parts = (s) =>
  NEON.map((c, i) => [...c, 1.02 * norm(s, i < 6 ? BURSTS[i] : ENTERS, (i < 6 ? BURSTS[i] : ENTERS) + FILLS)]);

export const ride = (s) => lerp(1, SEAT, norm(s, ENTERS, ARRIVES) ** 1.25);

export const passes = (x) => ENTERS + (ARRIVES - ENTERS) * clamp((x - 1) / (SEAT - 1)) ** (1 / 1.25);

export const EDGES = [1, 2, 3, 4].map((k) => passes(PART * k));

export const both = (T, [X, Y], P, [X2, Y2], d, roll = 0) => {
  const k = F / (d - T[2]),
    m = F / (d - P[2]),
    c = Math.cos(roll * RAD),
    n = Math.sin(roll * RAD),
    x = X - X2,
    y = Y - Y2,
    e = [(T[0] * k - P[0] * m - (x * c - y * n)) / (k - m), (T[1] * k - P[1] * m - (x * n + y * c)) / (k - m), d],
    a = (T[0] - e[0]) * k,
    b = (T[1] - e[1]) * k;
  return { eye: e, sh: [X - 640 - a * c - b * n, Y - 360 + a * n - b * c], roll, fov: 26, focus: d };
};

const track = (s) => mids(0) - (PART * (s - 19.4)) / 8,
  MIDDLE = LONG / 2,
  FIRST = (() => {
    const P = spot({ at: PLACE, q: turned(...RESTS), s: DOT }, MIDDLE),
      a = seen(U.L0, tube(0, true)),
      b = seen(U.L0, P);
    return [MIDDLE, b[2], a[0], a[1], b[0], b[1], 0];
  })();

const NEARER = CLAPS.map((_, i) => 1 + 0.12 * i),
  ALL = NEARER.reduce((a, v) => a + v, 0),
  nears = (s) => CLAPS.reduce((a, z, i) => a + (NEARER[i] / ALL) * E.outs(norm(s, z, z + 1.3)), 0);

const aims = (s) => {
  const n = nears(s),
    a = E.soft(norm(s, 80, 104)),
    hit = s > SLAM + 0.86 ? 70 * kick((s - SLAM - 0.86) * SIX, 0.34, 0.4) : 0;
  return [
    lerp(SEAT, 203, n),
    lerp(lerp(1030, 640, a) - hit, 430, n),
    lerp(lerp(330, 306, a), 236, n),
    lerp(lerp(214, 200, a), 196, n),
    lerp(lerp(800, 884, a), 776, n),
    lerp(lerp(436, 458, a), 440, n),
    lerp(lerp(-5, -2, a), 4, n) + 7 * E.io(norm(s, ...WIDE)) * (1 - E.in(norm(s, SHUTS, SLAM))),
  ];
};

const KEYS = [
  [-99, 1, E.lin, () => FIRST],
  [0.5, 10.5, E.io, () => [MIDDLE, 1030, 640, 214, 640, 424, 0]],
  [14.4, 4.4, E.io, (s) => [track(s), 425, 452 + 7.2 * (s - 16), 148, 640, 400, -4 + 0.13 * (s - 16)]],

  [61.8, 2.8, E.io, (s) => [ride(s) + 4, 560, 800 - 12 * (s - 62), 152, 640, 410, 3]],
  [TURNS[0], 4, E.io, aims],
];
const params = (s) => {
  let p = null;
  for (const [z, T, how, to] of KEYS) {
    if (s < z) break;
    const w = to(s),
      u = how(norm(s, z, z + T));
    p = p ? p.map((a, i) => lerp(a, w[i], u)) : w;
  }
  return p;
};
export const lens = (s) => {
  if (s <= 0.5) return U.L0;
  const [u, far, X, Y, X2, Y2, roll] = params(s),
    P = spot(calm(s), u);
  return both(tube(s, true), [X, Y], P, [X2, Y2], P[2] + far, roll);
};

const BUTT = seen(lens(ENTERS), spot(tri(ENTERS), ride(ENTERS))).slice(0, 2),
  outside = stays([[ENTERS - Math.hypot(BUTT[0] - HOME[0], BUTT[1] - HOME[1]) / 36 - 0.55, BUTT]], when, HOME);
export const heart = (s) => (s < ENTERS ? outside(s) : seen(lens(s), spot(tri(s), ride(s))).slice(0, 2)),
  spin = (s) => U.spin(U.END + s);

export const PETAL = [3, 2, 0, 4, 5, 1];
export const bloom = (s, l) =>
  [0, 1, 2, 3, 4, 5].map((j) => {
    const i = PETAL.indexOf(j),
      z = BURSTS[i],
      u = norm(s, z - 1.2, z),
      v = (s - GIVES[i] - WAKES) * SIX,
      p = petal(j, s, l, heart, spin(s));
    return s >= z
      ? null
      : v < 0
        ? p
        : {
            ...p,
            k: p.k * (1.3 + 0.75 * Math.exp(-v / 0.07)),
            light: 1.7 + 0.5 * Math.sin(s * 2.1),
            white: Math.max(E.in(u), 0.95 * Math.exp(-v / 0.06)),
          };
  });
