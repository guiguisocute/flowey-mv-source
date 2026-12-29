import { hash, lerp } from '../engine/anim.js';

const W = 641;
const both = (o) => [
  { ...o, side: 0 },
  { ...o, side: 1, x: W - o.x, flip: -(o.flip || 1), r: -(o.r || 0), ry: -(o.ry || 0) },
];

export const drawing = (t, fps, seed = 0) => Math.floor(t * fps + hash(seed * 1.37 + 2)) / fps;

export const sway = (t, T, seed = 0, fps = 9) =>
  Math.tanh(2.6 * Math.sin((drawing(t, fps, seed) / T + hash(seed + 11)) * 2 * Math.PI)) / 0.989;

export const PARTS_ = [
  { g: 'mon', n: 'mon', x: 318, y: 62, z: 0, s: 0.356, px: 239.7, py: 139, T: [0.63, 0, 1, 0] },
  { g: 'burst', n: 'burst', x: 318, y: 62, z: 0, s: 0.356, px: 281, py: 176, T: [0.63, 0, 1, 0] },
  { g: 'tv', n: 'tv', x: 316, y: 62, z: 0, s: 0.45, px: 166, py: 307, T: [0.63, 0, 1.4, 0] },
  { g: 'screen', n: 'screen', x: 316, y: 62, z: 0.5, w: 115, h: 89, s: 1, T: [0.63, 0, 1.4, 0] },

  ...both({ g: 'socket', n: 'socket', x: 193, y: 130, z: -23.4, s: 0.565, T: [0.9, 0, 1, 0] }),
  ...both({ g: 'eye', n: 'balll', x: 194, y: 131, z: -7, s: 1.02, T: [0.76, 3.3, 2.6, 0], eye: 1, iris: 1 }),
  ...both({ g: 'eye', n: 'pupl', x: 197, y: 131, z: -6.8, s: 1.05, T: [0.76, 3.3, 2.6, 0], eye: 1, pupil: 1 }),
  ...both({ g: 'eye', n: 'lashl', x: 195, y: 131, z: -6.5, s: 1.02, T: [0.76, 3.3, 2.6, 0], eye: 1 }),
  ...both({ g: 'flip', n: 'pit', x: 259, y: 194, z: -5.6, s: 0.78, T: [0.42, 0, 1.6, 0] }),
  ...both({ g: 'flip', n: 'ballf', x: 260, y: 196, z: -5.4, s: 0.8, T: [0.42, 0, 1.6, 0] }),
  ...both({ g: 'flip', n: 'irisf', x: 260, y: 187, z: -5.2, s: 0.8, T: [0.42, 0, 1.6, 0], pupil: 1 }),
  ...both({ g: 'flip', n: 'pupf', x: 260, y: 187, z: -5.1, s: 0.9, T: [0.42, 0, 1.6, 0], pupil: 1 }),
  ...both({ g: 'flip', n: 'holder', x: 259, y: 194, z: -5, s: 0.78, T: [0.42, 0, 1.6, 0] }),
  { g: 'flesh', n: 'flesh', x: 320.5, y: 177, z: -8, s: 1.02, T: [0.35, 0, 1.5, 0] },
  { g: 'flesh', n: 'nose', x: 321, y: 155, z: -7.6, s: 1, T: [0.35, 0, 4, 0] },
  ...both({ g: 'flesh', n: 'dimple', x: 297, y: 195, z: -7.5, s: 1, T: [0.35, 0, 1.5, 0] }),
  ...both({ g: 'jaw', n: 'gum', x: 296, y: 273, z: -7.2, s: 0.94, T: [0.3, 3.5, 1.8, 0] }),
  ...both({ g: 'jaw', n: 'jaw', x: 309, y: 268, z: -7, s: 0.94, T: [0.3, 3.5, 1.8, 0] }),

  ...both({ g: 'stalk', n: 'stalk', x: -214, y: 152, z: -24, s: 1.18, px: 0, T: [0.63, 0, 1.9, 0.01], film: [30, 8] }),
  ...both({
    g: 'stalk',
    n: 'stalk',
    x: -214,
    y: 152,
    z: -24.5,
    s: 1.18,
    px: 0,
    flip: -1,
    T: [0.63, 0, 1.9, 0],
    film: [30, 8],
  }),
  ...both({ g: 'vines', n: 'vine0', x: 60, y: 252, z: -16, s: 1.05, py: 0, T: [1.47, 0, 2.9, 0.02] }),
  ...both({ g: 'vines', n: 'vine2', x: 120, y: 226, z: -18, s: 0.95, py: 0, T: [1.61, 0, 2.9, 0.02] }),
  ...both({
    g: 'arm',
    n: 'arm',
    x: 98,
    y: 250,
    z: 26,
    s: 1.06,
    px: 170,
    py: 30,
    flip: -1,
    T: [0.52, 4.8, 9, 0.03],
    film: [9, 6],
  }),
  ...both({ g: 'pipe', n: 'pipe', x: 148, y: 72, z: -44, s: 1.02, T: [1.9, 0, 0, 0] }),

  { g: 'arum', n: 'arum', x: 320, y: 176, z: -30, s: 0.88, py: 117, T: [1.31, 0, 2, 0.015] },
  ...both({ g: 'maw', n: 'maw', x: 196, y: 300, z: -20, s: 0.62, r: 0.3, py: 40, T: [0.83, 1.5, 2.5, 0.05] }),
  ...both({ g: 'maw', n: 'maw', x: -118, y: 128, z: -36, s: 0.92, r: 0.62, py: 40, T: [0.97, 1.5, 3, 0.06] }),
  ...both({ g: 'thorn', n: 'thorn', x: -486, y: 366, z: 40, s: 1.02, r: 0.13, px: 0, py: 90, T: [0.71, 0, 0, 0.05] }),
  ...both({ g: 'thorn', n: 'thorn', x: -520, y: -210, z: -20, s: 1.0, r: 0.6, px: 0, py: 90, T: [0.89, 0, 0, 0.05] }),
  ...both({ g: 'trunk', n: 'trunk', x: -96, y: 262, z: -96, s: 1.32, T: [2.9, 0.8, 0, 0] }),
  ...both({ g: 'trunk', n: 'trunk', x: -330, y: 240, z: -150, s: 1.55, T: [3.3, 0.8, 0, 0] }),
  ...both({ g: 'roots', n: 'roots', x: 30, y: -330, z: -84, s: 0.86, py: 0, T: [2.3, 1, 0, 0.01] }),
  { g: 'roots', n: 'roots', x: 320, y: -420, z: -120, s: 1.1, py: 0, T: [2.7, 1, 0, 0.01] },
];

export const EYES = [
  [-133, 72, -95, 0.62, 78],
  [-67, 70, -95, 0.58, 96],
  [-92, 246, -95, 0.66, -84],
  [708, 74, -95, 0.6, 94],
  [775, 66, -95, 0.6, 70],
  [735, 250, -95, 0.7, 88],
  [105, 58, -40, 0.46, -24],
  [54, 118, -39, 0.38, 38],
  [538, 50, -40, 0.5, 20],
  [590, 112, -39, 0.36, -46],
  [322, 338, -28, 0.5, 4],
  [250, 330, -27, 0.3, 62],
  [392, 336, -27, 0.32, -58],
  [-374, 150, -148, 0.95, 82],
  [-300, 330, -148, 1.0, -78],
  [1012, 138, -148, 0.95, 98],
  [940, 340, -148, 1.0, 84],
  [170, 214, -14, 0.34, -12],
  [476, 212, -14, 0.34, 16],
  [320.5, 205, -7.4, 0.36, 0, 1],
  [62, -66, -82, 0.52, 12],
  [188, -98, -82, 0.44, -30],
  [322, -150, -82, 0.62, 4],
  [452, -86, -82, 0.5, 28],
  [592, -52, -82, 0.48, -14],
  [-66, -128, -82, 0.66, 42],
  [704, -138, -82, 0.62, -36],
  [256, -58, -81, 0.3, 70],
  [398, -40, -81, 0.32, -62],
];

const dots = (p) => {
  let l = 0,
    o = p[0];
  for (let j = 1; j <= 10; j++) {
    const u = j / 10,
      v = 1 - u,
      q = [0, 1, 2].map(
        (k) => p[0][k] * v * v * v + 3 * p[1][k] * v * v * u + 3 * p[2][k] * v * u * u + p[3][k] * u * u * u,
      );
    l += Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]);
    o = q;
  }
  return l;
};

const RAD = Math.PI / 180;

const loop = (id, cx, cy, rx, ry, a0, a1, z, r, shells, late) => {
  const P = (a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a), z],
    D = (a) => [-rx * Math.sin(a), ry * Math.cos(a), 0],
    n = 2,
    out = [];
  for (let i = 0; i < n; i++) {
    const a = lerp(a0, a1, i / n),
      b = lerp(a0, a1, (i + 1) / n),
      h = (4 / 3) * Math.tan((b - a) / 4),
      [A, B, U, V] = [P(a), P(b), D(a), D(b)];
    const p = [A, A.map((v, k) => v + U[k] * h), B.map((v, k) => v - V[k] * h), B],
      len = dots(p),
      per = (b - a) / len;
    out.push({
      g: 'loops',
      loop: id,
      half: i,
      len,
      p,
      r: [r, r],
      kind: 0,
      ring: (2 * Math.PI) / shells / Math.abs(per),
      seed: id * 3.7 + 1,
      round: [a, per, late],
    });
  }
  return out;
};
const mirror = (h) => ({ ...h, p: h.p.map(([x, y, z]) => [W - x, y, z]), side: 1 }),
  twice = (l) => [...l.map((h) => ({ ...h, side: 0 })), ...l.map(mirror)];

export const RINGS = {
  1: [193, 130, 48, 40, 0.3, 0.3 + 2 * Math.PI, -10, 12],
  2: [222, 44, 34, 32, 0.9, 0.9 + 1.75 * Math.PI, -13, 12.5],
  3: [242, 236, 38, 44, -1.0, -1.0 - 2 * Math.PI, -13, 12],
};
export const LOOPS = [
  ...twice(loop(1, ...RINGS[1], 28, [-172, 35, 0])),
  ...twice(loop(2, ...RINGS[2], 16, [-205, 21, -185])),
  ...twice(loop(3, ...RINGS[3], 22, [-163, 31, -110])),
];

export const SIXFOLD = [
  [[-420, 640, -60], [-60, 560, -20], [40, 120, -94], [262, 96, -30], 15],
  [[-520, 120, -110], [-220, -140, -60], [90, 150, -90], [262, 60, -9], 16],
  [[-160, -360, -90], [-40, -120, -40], [220, -150, -90], [276, 6, -9], 17],
  [[800, -360, -90], [690, -100, -40], [430, -160, -90], [372, 4, -9], 17],
  [[1160, 100, -110], [860, -160, -60], [560, 150, -90], [402, 58, -9], 16],
  [[1060, 650, -60], [720, 560, -20], [600, 110, -94], [404, 98, -30], 15],
].map(([a, b, c, d, r], i) => ({
  g: 'six',
  p: [a, b, c, d],
  r: [r * 1.25, r],
  kind: 0,
  ring: 11,
  soul: i,
  deep: [200, 2.3 + 0.5 * hash(i + 70), 10, 0.2],
}));

export const UPWARDS = twice([
  ...[
    [95, 14.5, 0.62, -40, 6],
    [121, 7, 0.55, 30, 5],
    [144, 13.5, 0.9, 120, 12],
    [173, 14.5, 0.55, 20, 0],
  ].map(([x, r, v, over, lean], i) => ({
    g: 'pipe',
    p: [
      [x + over, -560, -90],
      [x + over * 0.6, -330, -64],
      [x + lean * 4, -150, -50],
      [x, -22, -45],
    ],
    r: [r * 1.35, r],
    kind: 0,
    ring: 9 + 1.5 * (i % 2),
    tint: [v, v, v].map((x) => 1.35 * x),
    deep: [150, 2.0 + 0.7 * hash(i + 80), 6, 0.18],
  })),
  ...[
    [76, 12.5, 0.75, [-600, 330, -90], [-330, 60, -60], [-120, 112, -50]],
    [100, 11, 1.1, [-620, -160, -90], [-320, 190, -60], [-110, 100, -50]],
    [122, 15.5, 0.6, [-560, 480, -80], [-280, 330, -50], [-130, 132, -47]],
  ].map(([y, r, v, a, b, c], i) => ({
    g: 'pipe',
    p: [a, b, c, [8, y, -44.6 + 0.2 * i]],
    r: [r * 1.4, r],
    kind: 0,
    ring: 9 + i,
    tint: [v, v, v].map((x) => 1.35 * x),
    deep: [150, 2.0 + 0.7 * hash(i + 90), 6, 0.18],
  })),
]);

export const CUFFS = twice(
  [
    [
      [-252, 124, -19],
      [-236, 128, -19],
      [-206, 134, -19],
      [-176, 140, -19],
    ],
  ].map((p) => ({ g: 'stalk', p, r: [66, 66], kind: 0, ring: 13, tint: [0.36, 0.36, 0.36], T: [0.63, 0, 1.9, 0] })),
);

export const SLEEVES = twice(
  [
    ...[
      [76, 15, -20, 4],
      [97, 12.5, -14, 14],
      [124, 22, -23, 8],
    ].map(([y, r, a, b], i) => [[a, y], [b, y], r, i]),
    ...[
      [94.5, 17, 2, 1],
      [120.5, 12.5, 3, -5],
      [144, 17, 6, 4],
      [172, 17.5, 1, -2],
    ].map(([x, r, lean, d], i) => [[x + lean, -48.5 + d], [x - lean, -24.5 + d], r, i + 3]),
  ].map(([a, b, r, i]) => ({
    g: 'pipe',
    p: [0, 1, 2, 3].map((k) => [lerp(a[0], b[0], k / 3), lerp(a[1], b[1], k / 3), -43.6 + 0.08 * i]),
    r: [r, r],
    kind: 0,
    ring: 6,
    tint: [0.5, 0.5, 0.5],
    whole: true,
  })),
);

const PIPES = [0, 1].map((side) => {
  const i = PARTS_.findIndex((p) => p.g === 'pipe' && p.side === side);
  return [i, PARTS_[i]];
});
const far = (n, seed, f) => Array.from({ length: n }, (_, i) => f(i, (k) => hash(seed + i * 17.3 + k * 3.1)));

export const TAILS = far(8, 40, (i, h) => {
  const s = i % 2 ? 1 : -1,
    y = lerp(-60, 460, h(1));
  return {
    g: 'tails',
    p: [
      [320 + s * 620, y + 120 * (h(2) - 0.5), -120 + 60 * h(3)],
      [320 + s * 420, y - 160 * (h(4) - 0.3), -70],
      [320 + s * lerp(230, 330, h(5)), y + 220 * (h(6) - 0.4), -34],
      [320 + s * lerp(120, 250, h(7)), y + 130 * (h(8) - 0.5), [2, 5, 7].includes(i) ? -30 : -26 + 20 * h(9)],
    ],
    r: [lerp(20, 30, h(10)), 7],
    kind: 1,
    wind: 4,
    T: [lerp(0.7, 1.4, h(11)), 7, 6, 0],
  };
});
export const DODDER = far(14, 90, (i, h) => {
  const s = i % 2 ? 1 : -1,
    a = lerp(-0.4, 3.5, h(1));
  return {
    g: 'dodder',
    p: [
      [320 + s * lerp(60, 330, h(2)), lerp(60, 330, h(3)), -30],
      [320 + s * lerp(140, 420, h(4)), lerp(-40, 460, h(5)), 20],
      [320 + s * lerp(60, 300, h(6)), lerp(60, 420, h(7)), 120],
      [320 + 300 * Math.cos(a) * (0.5 + 0.5 * h(8)), 230 + 170 * Math.sin(a), lerp(150, 330, h(9))],
    ],
    r: [3.4, 1.7],
    kind: 2,
    wind: lerp(3, 8, h(10)),
    T: [lerp(0.5, 1.1, h(11)), 9, 8, 0],
  };
});
export const BARK = far(10, 150, (i, h) => {
  const s = i % 2 ? 1 : -1,
    x = 320 + s * lerp(120, 640, h(1));
  return {
    g: 'bark',
    p: [
      [x, -420, -150],
      [x + 90 * (h(2) - 0.5), -60, -130],
      [x + 160 * (h(3) - 0.5), 260, -120],
      [x + 220 * (h(4) - 0.5), 700, -110],
    ],
    r: [lerp(12, 24, h(5)), lerp(8, 16, h(6))],
    kind: 3,
    wind: 6,
    T: [3, 1, 0, 0],
  };
});

export function frame(t, o = {}, shutter = 0.0092) {
  const at = (q) => body(t, { ...o, how: (g, i, p) => o.how(g, i, p, q) }),
    [a, b] = [at(t), at(t + shutter)],
    old = b.map((l) => new Map(l.map((p) => [p.key, p])));
  for (const p of a[0]) {
    const q = old[0].get(p.key);
    if (q && (q.x !== p.x || q.y !== p.y || q.z !== p.z || q.r !== p.r))
      p.to = [q.x - p.x, q.y - p.y, q.z - p.z, q.r - p.r];
  }
  for (const h of a[1]) {
    const q = old[1].get(h.key);
    if (q) {
      const [u, v] = [h.p[3], q.p[3]];
      h.to = [v[0] - u[0], v[1] - u[1], v[2] - u[2]];
    }
  }
  return a;
}

const through = (t, seed, [len, T, far, fat], c) => {
  const w = (2 * Math.PI) / T,
    u = w * t + 0.8 * Math.sin(0.41 * w * t + seed) + 9 * seed,
    k = (2 * Math.PI) / len;
  return [
    [u, k, far * c, 0],
    [fat * c, (0.35 / (1.7 * k)) * c, (w * (1 + 0.33 * Math.cos(0.41 * w * t + seed))) / 8, 8 * t],
    [5 * seed + 0.63 * u, 1.6 * k, 0.45 * far * c, 0],
  ];
};

const round = (t, side, [a, per, late], c) => [
  [5 * t - late[0] * RAD + 0.35 * side, late[2] * RAD, 9.5 * c, 1],
  [0.19 * c, 0, 5 / 8, 8 * t],
  [a, per, 1.4 * late[1] * RAD, 1.6 * c],
];

const drift = (t, side) => [
  2.3 * Math.cos((10 / 3) * t - (side ? -120 : 125) * RAD),
  1.1 * Math.cos((10 / 3) * t - (side ? 63 : 83) * RAD),
];

export function body(
  t,
  { how = () => ({}), wild = 1, creep = 1, jolt = [0, 0], look = () => [0, 0], lid = () => 3 } = {},
) {
  const parts = [],
    hoses = [],
    live = drawing(t, 30);
  PARTS_.forEach((p, i) => {
    const h = how(p.g, i, p);
    if (!h) return;
    const [T, ax, ay, ar] = p.T,
      sd = i * 1.7 + (p.side || 0),
      m = p.side ? -1 : 1,
      eye = p.eye || p.g === 'flip',
      L = eye ? look(p.g, p.side || 0) : [0, 0],
      q = p.pupil ? 1 : 0,
      D = p.g === 'pipe' ? drift(live, p.side) : [0, 0];
    parts.push({
      n: p.n,
      f: p.film
        ? Math.abs(Math.floor(t * p.film[0] + 3 * (p.side || 0))) % p.film[1]
        : p.n === 'nose'
          ? Math.floor(t / 0.35) % 2
          : 0,
      x:
        p.x +
        m * ax * sway(t, T, p.eye || p.g === 'screen' || p.g === 'tv' ? 3 : sd) * wild +
        D[0] * creep +
        (h.dx || 0) +
        jolt[0] +
        q * L[0],
      y:
        p.y +
        ay *
          sway(
            t + 0.09,
            T,
            p.eye
              ? 10.2 + 2.7 * p.side
              : p.g === 'flip'
                ? 5 + p.side
                : p.g === 'jaw'
                  ? 7
                  : p.g === 'screen' || p.g === 'tv'
                    ? 3
                    : sd,
          ) *
          wild +
        D[1] * creep +
        (h.dy || 0) +
        jolt[1] +
        q * L[1],
      z: p.z + (h.dz || 0),
      s: p.s * (h.s ?? 1),
      r: (p.r || 0) + m * ar * sway(t, T * 1.3, sd + 4) * wild + m * (h.dr || 0),
      flip: p.flip || 1,
      px: p.px,
      py: p.py,
      ry: (p.ry || 0) + m * (h.ry || 0),
      rx: h.rx || 0,
      bend: m * (h.bend || 0),
      w: h.w ?? p.w,
      h: h.h ?? p.h,
      key: i,
      own: h.own,
      tint: h.tint,
      gone: h.gone,
      to: h.to,
      square: h.square,
      pic: h.pic,
      top: h.top,
      squirm: p.g === 'pipe' ? [2.6 * live + 2 * p.side, 3 * creep] : null,
      iris: p.iris,
      look: p.iris ? [((p.flip || 1) * L[0]) / (p.s * (h.s ?? 1)), L[1] / (p.s * (h.s ?? 1))] : null,
    });
  });
  EYES.forEach(([x, y, z, s, r, you], i) => {
    const h = how('eyes', i);
    if (!h) return;
    const l = lid(i, you);
    parts.push({
      n: `lid${l}`,
      lids: 1,
      key: 1000 + i,
      x: x + (h.dx || 0) + jolt[0],
      y: y + 1.2 * sway(t, 0.7 + hash(i) * 0.9, i + 60) * wild + (h.dy || 0) + jolt[1],
      z: z + (h.dz || 0),
      s: s * (h.s ?? 1),
      r: (r * Math.PI) / 180,
      look: look('eyes', i, you),
      pupil: h.pupil || 1,
      own: h.own,
      tint: h.tint,
      gone: h.gone,
    });
  });
  [...LOOPS, ...UPWARDS, ...CUFFS, ...SIXFOLD, ...TAILS, ...DODDER, ...BARK, ...SLEEVES].forEach((o, i) => {
    const [n, q] = o.whole ? PIPES[o.side] : [i, o],
      h = how(o.g, n, q);
    if (!h) return;
    const T = o.T || [1, 0, 0, 0],
      m = o.side ? -1 : 1,
      tc = Math.cos(m * (h.dr || 0)),
      ts = Math.sin(m * (h.dr || 0)),
      D = o.g === 'pipe' ? drift(live, o.side) : [0, 0],
      x = m * T[1] * sway(t, T[0], i + 80) * wild + D[0] * creep,
      y = T[2] * sway(t + 0.2, T[0], i + 90) * wild + D[1] * creep;
    hoses.push({
      ...o,
      key: i,
      p: o.p.map(([a, b, c], k) => {
        if (o.whole) [a, b] = [q.x + (a - q.x) * tc - (b - q.y) * ts, q.y + (a - q.x) * ts + (b - q.y) * tc];
        const u = o.whole ? 1 : (k / 3) ** 1.5;
        return [a + x * u + (h.dx || 0) + jolt[0], b + y * u + (h.dy || 0) + jolt[1], c + (h.dz || 0)];
      }),
      out: h.a ?? 1,
      seed: o.seed ?? i * 3.7,
      creep: o.round ? round(live, o.side, o.round, creep) : o.deep ? through(live, i * 1.7, o.deep, creep) : null,
      soul: h.soul ?? o.soul,
      glow: h.glow || 0,
      gulp: h.gulp ?? -1,
      tail: h.tail,
      base: h.base,
      through: h.through,
      to: h.to,
      tint: h.tint || o.tint,
      r: h.fat ? o.r.map((v) => v * h.fat) : o.r,
    });
  });
  return [parts, hoses];
}
