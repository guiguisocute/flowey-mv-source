import { SIX, E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import * as LAST from './f2c.js';
import { F, LOW, HOME, FIGHT, stays, breath, place, pt, seen } from './end.js';

export const START = 282,
  END = 128,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;
export const less = (a, b) => a.map((v, i) => v - b[i]),
  unit = (v) => {
    const n = Math.hypot(...v) || 1;
    return v.map((x) => x / n);
  };

export const RING = 2,
  SQUEEZE = [
    [6, 134],
    [8, 116],
    [9, 101],
  ],
  FIRE = 7.2,
  ROUND = [8.9, 10.7],
  FIRST = 12,
  BREAKS = 16;

export const BOX = {
  says: '> 档案 3 已读取',
  opens: 17,
  letters: [17.5, 17.9, 17.9, 18.4, 18.4, 19, 19.5, 20],
  ends: 28,
};

export const NET = 22,
  PINS = [26, 26.7, 27.4, 28],
  BARS = 28.8,
  SHUT = 32;

export const FUSES = 32.4,
  LIT = 36,
  BLAZE = 38,
  GRIPS = [44, 46, 48];

export const FLEET = 46.4,
  SHOTS = [
    [49, 0],
    [50, 1],
    [50.7, 0],
    [51.3, 1],
    [52, 0],
    [52.6, 1],
    [53.2, 0],
    [56, 1],
    [57, 0],
    [58, 1],
    [59, 0],
    [60, 1],
    [61, 0],
    [62, 1],
  ],
  VOLLEY = 54,
  SURGE = 60,
  ENDS = 63.4;

export const BACK = [84.4, 89.4],
  ALL = 92,
  SWELLS = [100, 102, 108, 112, 116],
  HUSH = 117.3,
  CUT = 118;

export const GATHER = [118.7, 121.4];

export const BLOWS = [
  [64, 0, 205, 1.1],
  [66, 1, 340, 1],
  [68, 2, 270, 1.1],
  [70, 3, 160, 1.1],
  [72, 4, 18, 1],
  [73, 5, 225, 0.9],
  [74, 0, 315, 0.9],
  [75, 1, 180, 0.8],
  [76, 2, 10, 1],
  [77, 3, 250, 0.8],
  [78, 4, 158, 0.9],
  [79, 5, 330, 0.8],
  [80, 0, 270, 0.9],
  [80.5, 1, 30, 0.7],
  [81, 2, 200, 0.8],
  [81.5, 3, 300, 0.7],
  [82, 4, 164, 0.8],
  [82.5, 5, 0, 0.8],
  [83, 0, 240, 0.8],
  [83.5, 2, 45, 0.8],
  [84, 6, 270, 1.5],
].map(([z, who, from, hard], i, L) => {
  const a = (from * Math.PI) / 180,
    way = who === 6 ? [0, 0, 1] : unit([-Math.cos(a), -Math.sin(a), 0.5]);
  return { z, who, from: a, hard, way, i, gap: (L[i + 1]?.[0] ?? z + 2) - z };
});

export const L0 = LAST.lens(LAST.END);
const FROM = (() => {
  const o = LAST.setAt(LAST.END),
    q = seen(L0, [o.x, o.y, o.z]);
  return [q[0], q[1], ((((o.rz + 180) % 360) + 360) % 360) - 180, -o.rx, o.ry, q[2]];
})();

export const stops = (hard) => (hard > 1 ? 3 : 2) / 60 / SIX;
const WAY = [
  [0, FROM],
  [2, [640, 262, -5, -10, 5, 1400], E.io],
  [6, [640, 256, 3, -5, -7, 1404], E.io],
  [9, [640, 258, -5, -3, 4, 1408], E.io],
  [11.3, [646, 258, -9, 0, 17, 1410], E.io],
  [FIRST, [640, 256, -7, 3, 14, 1404]],
  [FIRST + stops(1.3), [640, 256, -7, 3, 14, 1404]],
  [13.4, [634, 288, -14, 9, -7, 1530], E.outs],
  [BREAKS, [636, 290, -12, 11, -5, 1536]],
  [BREAKS + 0.42, [636, 290, -12, 11, -5, 1536]],

  [17.7, [640, 304, 170, 26, 20, 2700], E.out],
  [19.5, [640, 306, 346, -6, -8, 1590], E.io],
  [21, [640, 306, 356, -2, 4, 1580], E.io],
  [NET, [640, 306, 358, -4, 2, 1700], E.in],
  [23, [640, 311, 361, 9, -4, 1900], E.outs],
  [24.7, [640, 304, 359, -6, 3, 1650], E.io],
  [PINS[0], [640, 306, 360, 0, 0, 1700], E.io],

  [PINS[3] + 0.4, [640, 306, 360, 0, 0, 1696]],
  [SHUT, [640, 306, 360, -2, -4, 1670], E.io],
  [GRIPS[2], [640, 306, 360, 1, 4, 1640]],
  [VOLLEY, [640, 306, 360, 1, 2, 1620]],
  [64, [640, 306, 360, 0, 0, 1560]],
  [84, [640, 306, 360, 0, 0, 1300]],
  [BACK[0], [640, 306, 360, 0, 0, 1296]],
  [BACK[1], [640, 322, 360, -2, 3, 2600], E.io],
  [ALL, [640, 322, 360, -2, 3, 2596]],
  [HUSH, [640, 322, 360, -1, -2, 2430]],
  [CUT, [640, 322, 360, -1, -2, 2426]],
  [CUT + 0.95, [640, 322, 360, -1, -2, 2426]],
  [121, [652, 300, 334, -20, 16, 4600], E.out],
  [124, [648, 306, 348, -8, 10, 4150], E.io],
  [END, [640, 306, 355, -3, 7, 3900], E.io],
];
const along = (R, s) => {
  const i = R.findIndex((q) => s < q[0]);
  if (i < 0) return R.at(-1)[1];
  if (!i) return R[0][1];
  const a = R[i - 1],
    b = R[i],
    u = (b[2] || E.lin)(norm(s, a[0], b[0]));
  return b[1].map((v, j) => lerp(a[1][j], v, u));
};

export const way = (s) => along(WAY, s),
  JUMPS = [];

export const calmAt = (s) => {
  const q = way(s),
    p = place(L0, q[0], q[1], q[5]);
  return { x: p[0], y: p[1], z: p[2], rx: -q[3], ry: q[4], rz: q[2], s: 1, along: 0, k: 0 };
};

export const HITS = [
  [FIRST, 1.3, [-0.45, 0.2], 0],
  [NET, 0.6, [0, 0.4], 1],
  ...PINS.map((z, i) => [
    z,
    [0.8, 0.8, 0.9, 1.2][i],
    [
      [0.5, 0.6],
      [-0.5, 0.6],
      [0.6, -0.4],
      [0, -0.7],
    ][i],
    2,
  ]),
  [LIT, 0.7, [0, -0.6], 0],
  [BLAZE, 0.9, [0, -0.6], 0],
  ...GRIPS.map((z, i) => [z, 0.8 + 0.2 * i, [1, 0], 4]),
  ...SHOTS.filter(([z]) => z < VOLLEY).map(([z, w], i) => [
    z,
    0.55,
    [i % 2 ? 0.8 : -0.8, i % 3 ? 0.4 : -0.5],
    w ? 2 : 3,
  ]),
  [VOLLEY, 1.5, [1, 0], 5],
  ...SHOTS.filter(([z]) => z > VOLLEY && z !== SURGE).map(([z, w], i) => [
    z,
    0.5,
    [i % 2 ? 0.7 : -0.7, i % 3 ? -0.5 : 0.4],
    w ? 2 : 3,
  ]),
  [SURGE, 1.1, [1, 0], 5],
  ...BLOWS.map((b) => [b.z, b.hard, [b.way[0], b.way[1]], b.who]),
  [ALL, 1.2, [1, 0], -1],
  ...SWELLS.map((z, i) => [z, 0.5 + 0.08 * i, [i % 2 ? 1 : -1, 0.3], -1]),
  [CUT, 2, [0.94, -0.33], 7],
]
  .map(([z, hard, w, who]) => ({ z, hard, w, who }))
  .sort((a, b) => a.z - b.z);

const SHAKEN = [
  [FIRST + 1.4, BREAKS, 7],
  [BLAZE, GRIPS[0], 3],
  [GRIPS[0], VOLLEY, 6],
  [VOLLEY + 0.7, ENDS, 9],
  [ALL, HUSH, 6],
  [CUT + 1, CUT + 6, 5],
];
export const setAt = (s) => {
  const q = way(s),
    n = Math.floor(s * SIX * 60 + 1e-4),
    h = (k) => hash(n * 1.7 + k) - 0.5,
    near = 1350 / q[5],
    z = HITS.findLast((b) => s >= b.z - 1e-6),
    held = s >= PINS[0] && s < CUT ? 0.45 : 1;
  let k = 0,
    a = 0,
    dx = 0,
    dy = 0;
  if (z) {
    const v = (s - z.z) * SIX,
      stand = stops(z.hard) * SIX,
      w = Math.max(0, v - stand),
      hard = Math.min(1.5, z.hard);
    a = (Math.atan2(z.w[1], z.w[0]) * 180) / Math.PI;
    k = -0.22 * hard * Math.exp(-w / 0.05) + 0.08 * hard * Math.exp(-v / 0.17) * Math.sin(w * 46);
    const j = (v < stand ? 15 : 10 * Math.exp(-w / 0.07)) * hard * held,
      out = 34 * hard * held * (v < stand ? 0.5 : Math.exp(-w / 0.1));
    dx += j * h(1) + out * z.w[0];
    dy += j * h(2) + out * z.w[1];
  }
  for (const [from, to, m] of SHAKEN)
    if (s >= from && s < to) {
      dx += m * h(3);
      dy += m * h(4);
    }
  {
    const v = (s - BREAKS) * SIX;
    if (v >= 0 && v < 0.2) {
      k = -0.2 * Math.exp(-Math.max(0, v - 0.033) / 0.05);
      a = 90;
      dx += (v < 0.033 ? 16 : 0) * h(5);
      dy += (v < 0.033 ? 16 : 0) * h(6);
    }
  }
  const p = place(L0, q[0] + dx * near, q[1] + dy * near, q[5]);
  return { x: p[0], y: p[1], z: p[2], rx: -q[3], ry: q[4], rz: q[2], s: 1, along: a, k };
};
export const poseAt = (t) => {
  const s = since(t);
  return s < 0 ? LAST.poseAt(t) : setAt(s);
};

const ROLLS = [
  [0, 0],
  [FIRST, -2.2],
  [BREAKS, 3],
  [20, -1.5],
  [NET, 1.6],
  [PINS[3], -1.4],
  [SHUT, 0.8],
  [BLAZE, -1.4],
  [GRIPS[2], 1.2],
  [VOLLEY, -1],
  [ENDS, 0],
  [CUT, 2.2],
  [124, 0],
];

const GOES = [
  [BACK[0], [0, 0]],
  [BACK[1] + 1, [150, -70], E.io],
  [HUSH - 0.2, [0, 0], E.io],
];
export const lens = (s) => {
  let r = 0;
  for (const [z, v] of ROLLS) {
    if (s < z) break;
    r = lerp(r, v, E.outs(norm(s, z, z + 2.2)));
  }
  const [x, y] = along(GOES, s);
  if (!x && !y) return { ...L0, roll: r };
  const k = F / way(s)[5],
    a = (r * Math.PI) / 180,
    c = Math.cos(a),
    n = Math.sin(a);
  return {
    ...L0,
    eye: [L0.eye[0] + x, L0.eye[1] + y, L0.eye[2]],
    sh: [k * (x * c + y * n), k * (y * c - x * n)],
    roll: r,
  };
};

export const point = (s) =>
  along(
    [
      [0, [636, 290]],
      [18, [640, 306], E.io],
    ],
    s,
  );
const PACE = [
  [0, 0],
  [BREAKS, 0],
  [BREAKS + 0.5, 3.4],
  [19, 3.0],
  [21, 2.2],
  [NET, 1.2],
  [23, 0],
];
const STEP = 0.05,
  pace = (s) => {
    const i = PACE.findLastIndex((q) => s >= q[0]),
      a = PACE[Math.max(0, i)],
      b = PACE[Math.min(PACE.length - 1, i + 1)];
    return a === b ? a[1] : lerp(a[1], b[1], (s - a[0]) / (b[0] - a[0]));
  },
  FLOWN = (() => {
    const L = [0];
    for (let i = 0; i * STEP < END + 8; i++) L.push(L[i] + pace((i + 0.5) * STEP) * STEP);
    return L;
  })();
export const flown = (s) => {
    const u = clamp(s / STEP, 0, FLOWN.length - 1.001),
      i = Math.floor(u);
    return lerp(FLOWN[i], FLOWN[i + 1], u - i);
  },
  speed = pace;

export const CAGE = [640, 548],
  THRUST = [
    [450, 440],
    [824, 312],
  ];
const stands = stays(
    [
      [0.5, CAGE],
      [4.3, [606, 566]],
      [6.2, [672, 536]],
      [8.3, CAGE],
      [FIRST + 1, LOW],
      [109.7, THRUST[0]],
    ],
    when,
    LAST.BELOW,
  ),
  home = stays([[CUT + 0.7, HOME]], when, THRUST[1]),
  DASH = [HUSH + 0.35, CUT + 0.25];

export const heart = (s) => {
  if (s < HUSH) return stands(s);
  if (s >= DASH[1]) return home(s);
  const u = norm(s, ...DASH),
    k = u * u * (3 - 2 * u),
    d = -0.045 * Math.sin(Math.PI * norm(s, HUSH, DASH[0])) + k,
    b = breath(when(s));
  return [lerp(THRUST[0][0], THRUST[1][0], d) + b[0], lerp(THRUST[0][1], THRUST[1][1], d) + b[1]];
};

export const spin = (s) => {
  const u = clamp(s - 105, 0, 13),
    v = clamp(s - CUT, 0, 10);
  return LAST.spin(LAST.END + s) + 5.2 * u * u + (s > CUT ? 135 * (1 - Math.exp(-v / 2.2)) : 0);
};

export const PETALS = [
  [1, 96, 0],
  [3, 98, 1],
  [4, 100, 2],
  [2, 102, 4],
  [5, 104, 3],
  [0, 106, 5],
];

export const MANY = 16,
  radius = (s) => {
    let r = 168;
    for (const [z, to] of SQUEEZE) r = lerp(r, to, E.outs(norm(s, z, z + 0.9)));
    return r;
  };
export const pelletAt = (i, s) => {
  const r = radius(s),
    a = -Math.PI / 2 + (i / MANY) * 2 * Math.PI + 0.03 * s;
  return [CAGE[0] + r * Math.cos(a), CAGE[1] + r * Math.sin(a)];
};

const EATS = 101,
  IN = 0.42,
  OUT = IN + 2 * Math.PI - 0.1,
  onRing = (a) => [CAGE[0] + EATS * Math.cos(a), CAGE[1] + EATS * Math.sin(a)];
export const ball = (s) => {
  if (s < ROUND[0]) {
    const u = norm(s, FIRE, ROUND[0]),
      e = onRing(IN),
      k = 1 - (1 - u) ** 1.4;
    return {
      p: [lerp(1560, e[0], k), lerp(980, e[1], k) - 60 * Math.sin(Math.PI * k)],
      far: lerp(300, FIGHT, k),
      a: IN,
    };
  }
  if (s < ROUND[1]) {
    const a = lerp(IN, OUT, norm(s, ...ROUND));
    return { p: onRing(a), far: FIGHT, a };
  }
  const u = norm(s, ROUND[1], FIRST),
    e = onRing(OUT),
    q = way(FIRST),
    to = [q[0] + 26, q[1] + 8, q[5] - 90],
    v = [-Math.sin(OUT) * 250, Math.cos(OUT) * 250],
    m = (1 - u) ** 2,
    n = 2 * u * (1 - u),
    w = u * u;
  return { p: [0, 1].map((j) => m * e[j] + n * (e[j] + v[j]) + w * to[j]), far: lerp(FIGHT, to[2], u ** 1.2), a: OUT };
};
export const EATEN = Array.from({ length: MANY }, (_, i) => {
  const a =
    (((-Math.PI / 2 + (i / MANY) * 2 * Math.PI + 0.03 * ROUND[0] - IN) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return lerp(ROUND[0], ROUND[1], a / (OUT - IN));
});

export const dotAt = (s) => pt(way(s)[5]);
