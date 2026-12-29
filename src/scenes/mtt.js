import { SIX, E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { stand, on, between, MOUTH } from '../ui/vox3.js';
import { MAGENTA, CYAN, LIGHT, PINK, DEEP } from '../ui/show.js';
import { F, RAD, mix3, add, place, shifted } from './end.js';

export const TV = [632, 69, 0],
  TUBE = [632, 69, 16],
  CHIN = [640, 262, 60],
  RAID = -28,
  BREAK = -16,
  STROKES = [-8, -6, -4, -2];
const less = (a, b) => a.map((v, i) => v - b[i]),
  size = (v) => Math.hypot(...v),
  unit = (v) => {
    const n = size(v) || 1;
    return v.map((a) => a / n);
  };

const at = (d, x, y, Y, roll = 0, X = 640 - (8 * F) / d) => [d, x, y, X, Y, roll];

export const KEYS = [
  [-99, 1, E.lin, at(2060, 0, 0, 199)],
  [-16, 8, E.lin, at(1990, 0, 0, 202)],
  [-8, 1.9, E.outs, at(1930, -340, 50, 214, -2.2)],
  [-6, 1.9, E.outs, at(1850, 340, 70, 222, 2.2)],
  [-4, 1.9, E.outs, at(1740, 0, 130, 240)],
  [-2, 1.9, E.outs, at(1580, 0, 150, 252)],

  [0, 2.6, E.outs, at(1720, -430, 130, 236, -2.5), [0, 54, 0, 0, 0, 0.3]],
  [15.2, 3.2, E.outs, at(1680, 150, 420, 270, 3), [-5, 16, -3, 0, 0, -0.25]],
  [31, 3.4, E.io, at(1690, 40, 430, 304, -1.6), [-3, -14, 1, 0, 0, -0.1]],
  [47.2, 2.8, E.outs, at(1430, -480, 120, 246, -4), [0, 62, 0, 0, 0, 0.45]],
  [61.4, 3.2, E.outs, at(1840, 230, 60, 216, 2), [-4, -14, 0, 0, 0, -0.15]],

  [77.2, 8.6, E.io, at(1560, 560, 170, 208, 0, 464), [-3.6, 3, 0, 0, 0, 0]],
  [108, 0.8, E.outs, at(1660, 610, 190, 218, -1.6, 458)],
  [112.8, 10.4, E.io, at(2060, 0, 0, 216)],
];
export const view = (z) => {
  let p = KEYS[0][3];
  for (const [z0, T, ease, to, by] of KEYS) {
    if (z < z0) break;
    const u = ease(norm(z, z0, z0 + T));
    p = p.map((a, i) => lerp(a, to[i] + (by ? by[i] * (z - z0) : 0), u));
  }
  return shifted(TV, [p[3], p[4]], p[0], p[1], p[2], p[5]);
};

const KICK = [
    '#.#...#.....+.+.',
    '......#....++...',
    '......#.....+.+.',
    '++....#.......+.',
    '..+...#.+...+...',
    '.++...#.........',
    '..+...#.....+...',
    '......#.+...#...',
  ].join(''),
  CRACK = [
    '+...........#...',
    '#...#...+...+...',
    '+...+.....+.#...',
    '+.........+.+...',
    '+.+.+.....+.#...',
    '#...#...+...#...',
    '#...+.....+.#...',
    '#...+.....+.+...',
  ].join('');
const strokes = (row) => [...row].flatMap((c, i) => (c === '.' ? [] : [[i, c === '#' ? 1 : 0.6]])),
  KICKS = strokes(KICK),
  CRACKS = strokes(CRACK),
  rings = (L, z, T) => {
    const q = L.findLast((o) => z >= o[0]);
    return q ? q[1] * Math.exp((-(z - q[0]) * SIX) / T) : 0;
  };
export const kicks = (z, T = 0.12) => rings(KICKS, z, T),
  cracks = (z, T = 0.12) => rings(CRACKS, z, T);

const S0 = 3.3,
  HEAD = 2.7,
  FROM_ = { L: STROKES[0], R: STROKES[1], T: STROKES[2], B: STROKES[3], X: -99 };
export const LAMPS = [
  ...[0, 1, 2].map((i) => ({ g: 'L', i, m: -1, at: [-250, -90 + 300 * i, 60], up: [-1, 0, 0] })),
  ...[0, 1, 2].map((i) => ({ g: 'R', i, m: 1, at: [1514, -90 + 300 * i, 60], up: [1, 0, 0] })),
  ...[70, 340, 924, 1194].map((x, i) => ({ g: 'T', i, m: i < 2 ? -1 : 1, at: [x, -400, 190], up: [0, -1, 0] })),
  ...[90, 280, 984, 1174].map((x, i) => ({ g: 'B', i, m: i < 2 ? -1 : 1, at: [x, 860, 60], up: [0, 1, 0] })),
  { g: 'X', i: 0, m: 1, at: [634, -470, 210], up: [0, -1, 0] },
].map((q, j) => ({ ...q, j }));
const FRONT = [0, 0, -1],
  FRAME = [
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [
      { g: 'L', at: [-190, -430 + 211 * i, -240], q: stand([0, 1, 0], FRONT) },
      { g: 'R', at: [1454, -430 + 211 * i, -240], q: stand([0, -1, 0], FRONT) },
    ]),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ g: 'T', at: [-106 + 211 * i, -300, -220], q: stand([-1, 0, 0], FRONT) })),
  ];

const comes = (g, z) => {
  const z0 = FROM_[g],
    u = 1 - E.in(norm(z, z0 - 1.5, z0)),
    v = (z - z0) * SIX,
    b = v < 0 ? 0 : 9 * Math.exp(-v / 0.1) * Math.sin(v * 58);
  return g === 'L'
    ? [-560 * u - b, 0, 0]
    : g === 'R'
      ? [560 * u + b, 0, 0]
      : g === 'T'
        ? [0, -430 * u + b, 0]
        : g === 'B'
          ? [0, 330 * u - b, 0]
          : [0, 0, 0];
};

const HIM = [TUBE[0], TUBE[1], 40],
  M = MAGENTA,
  C = CYAN,
  W = LIGHT;
export const JUDGED = 80,
  CUES = [
    [-99, []],
    [-8, [[1, [960, 420, -80], M]]],
    [
      -6,
      [
        [1, [960, 420, -80], M],
        [4, [300, 420, -80], C],
      ],
    ],
    [
      -4,
      [
        [4, [300, 420, -80], C],
        [8, HIM, W],
        [6, [860, 620, -80], M],
      ],
    ],
    [
      -2,
      [
        [8, HIM, W],
        [10, [820, -620, -80], M],
        [13, [440, -620, -80], C],
      ],
    ],
    [
      0,
      [
        [6, [1000, 640, -80], M],
        [9, [262, 640, -80], C],
        [14, HIM, W],
      ],
    ],
    [
      2,
      [
        [0, [1300, 420, -80], C],
        [5, [-40, 300, -80], M],
      ],
    ],
    [
      6,
      [
        [7, [600, 420, 40], W],
        [3, [120, 560, -80], M],
        [2, [1180, -60, -80], C],
      ],
    ],
    [
      12,
      [
        [6, HIM, M],
        [9, HIM, C],
        [14, HIM, W],
      ],
    ],
    [
      16,
      [
        [10, [330, -700, -80], M],
        [13, [934, -700, -80], C],
      ],
    ],
    [
      20,
      [
        [11, [860, -700, -80], C],
        [12, [404, -700, -80], M],
        [14, HIM, W, 0.7],
      ],
    ],
    [
      22,
      [
        [10, [840, -700, -80], M],
        [13, [424, -700, -80], C],
        [8, HIM, W],
      ],
    ],
    [
      24,
      [
        [0, [1300, 40, -80], M],
        [3, [-40, 40, -80], C],
      ],
    ],
    [
      28,
      [
        [1, HIM, C],
        [4, HIM, M],
        [14, HIM, W, 0.6],
      ],
    ],
    [31, []],
    [
      46.8,
      [
        [7, [640, 420, 40], W],
        [2, [1120, -90, -80], C],
      ],
    ],
    [
      49,
      [
        [7, [560, 330, 40], W],
        [5, [140, -40, -80], M],
      ],
    ],
    [
      54,
      [
        [6, [1010, 560, -80], M],
        [5, [200, 420, -80], C],
        [14, HIM, W, 0.8],
      ],
    ],
    [
      58,
      [
        [9, [250, 560, -80], C],
        [0, [1080, 460, -80], M],
      ],
    ],
    [
      60,
      [
        [7, HIM, W],
        [10, [730, -700, -80], M],
        [13, [534, -700, -80], C],
      ],
    ],
    [
      66,
      [
        [3, [200, 560, -80], M],
        [14, HIM, W, 0.7],
      ],
    ],
    [
      70,
      [
        [8, HIM, W],
        [2, [1160, 60, -80], C],
      ],
    ],
    [
      72,
      [
        [6, [900, 640, -80], M],
        [9, [364, 640, -80], C],
      ],
    ],
    [
      76,
      [
        [6, HIM, M],
        [9, HIM, C],
        [14, HIM, W],
      ],
    ],
    [77.6, []],
    [JUDGED, [[14, HIM, W, 1.25]]],
    [107.5, []],
    [
      112,
      [
        [1, [1200, -60, -80], M],
        [4, [60, -60, -80], C],
      ],
    ],
    [
      115,
      [
        [1, [1040, 420, -80], M],
        [4, [224, 420, -80], C],
      ],
    ],
    [118, [[14, HIM, W, 0.8]]],
    [124, []],
  ];

const STROBE = [102, 103, 103.9, 104.7, 105.4, 106, 106.5, 106.9, 107.2];
const strobe = (z) => {
  const i = STROBE.findLastIndex((v) => z >= v);
  if (i < 0 || z >= 107.5) return 1;
  const T = (STROBE[i + 1] ?? 107.5) - STROBE[i];
  return z - STROBE[i] < 0.5 * T ? 1.5 : 0.1;
};

export const burning = (z) => {
  const n = CUES.findLastIndex((q) => z >= q[0]),
    [z0, L] = CUES[n],
    was = n ? CUES[n - 1][1] : [],
    v = (z - z0) * SIX,
    side = (q) => q.g === 'L' || q.g === 'R';
  const out = L.map(([j, to, c, k = 1]) => {
    const p = was.find((q) => q[0] === j),
      q = LAMPS[j];
    return {
      q,
      to: p ? mix3(p[1], to, E.outs(norm(z, z0, z0 + 1.3))) : to,
      c: v < 0.034 && !p ? [1, 1, 1] : c,
      on: k * (0.74 + 0.4 * (side(q) ? cracks(z) : kicks(z)) + (p ? 0.2 : 0.8) * Math.exp(-v / 0.07)) * strobe(z),
    };
  });
  for (const q of LAMPS) {
    const w = (z - FROM_[q.g]) * SIX;
    if (w < 0 || w > 0.36 || out.some((o) => o.q === q)) continue;
    out.push({
      q,
      to:
        q.g === 'B'
          ? [632 + 0.6 * (q.at[0] - 632), -700, -80]
          : q.g === 'T'
            ? [632 + 0.5 * (q.at[0] - 632), 640, -80]
            : [632 - 500 * q.m, q.at[1] + 40, -80],
      c: w < 0.05 ? [1, 1, 1] : q.i % 2 ? C : M,
      on: 1.7 * Math.exp(-w / 0.1),
    });
  }
  return out.filter((o) => o.on > 0.02);
};

const KEYED = [
    [-99, 1, 0],
    [-8, 0.6, 0.3],
    [31, 0, 0.25],
    [46.8, 0.55, 0.3],
    [77.6, 0.05, 0.3],
    [112, 0.35, 0],
    [118, 0.85, 5],
  ],
  OWN = [
    [-99, 1, 0],
    [-8, 0.72, 0.3],
    [31, 0.035, 0.3],
    [46.8, 0.62, 0.3],
    [77.6, 0.1, 0.4],
    [112, 0.5, 0],
    [118, 0.9, 5],
  ],
  runs = (L, z) => L.reduce((a, [z0, v, T]) => (z < z0 ? a : lerp(a, v, T ? norm(z, z0, z0 + T) : 1)), 1);
export const keyed = (z) => runs(KEYED, z);

export const owned = (z) => runs(OWN, z);

export const rig = (z) => {
  const near = [],
    far = [],
    out = E.in(norm(z, 121, 127.4)),
    on_ = burning(z),
    at = (q) => add(add(q.at, comes(q.g, z)), out ? leaves(q.g, out) : [0, 0, 0]);
  const frame = FRAME.filter((q) => z >= FROM_[q.g] - 1.5).map((q) => ({
    k: 'truss',
    at: at(q),
    q: q.q,
    s: S0,
    charge: -0.6,
    heat: 0,
  }));
  const heads = LAMPS.filter((q) => z >= FROM_[q.g] - 1.5).flatMap((q) => {
    const o = on_.find((b) => b.q === q),
      p = at(q),
      to = o ? o.to : [632, 200, 0],
      d = unit(less(to, p)),
      k = d.reduce((s, v, i) => s + v * q.up[i], 0),
      flat = d.map((v, i) => v - k * q.up[i]),
      head = {
        k: 'head',
        at: p,
        q: stand(d, Math.abs(k) > 0.98 ? [0, 0, 1] : q.up),
        s: HEAD,
        c: o ? o.c : [0.2, 0.2, 0.24],
        heat: o ? 1.1 + 0.5 * o.on : 0.3,
      };
    if (o) {
      const back = to[2] < 0,
        top = q.g === 'X';
      if (top && z < 112)
        far.push({
          a: [HIM[0] - 4, -640, -130],
          b: [HIM[0] - 4, 1180, -130],
          w: [150, 330],
          c: o.c,
          bri: (z < JUDGED ? 0.26 : 0.52) * o.on,
          shaft: true,
          dust: 1.5,
        });
      (back ? far : near).push({
        a: on(head, [12.5, 0, 0]),
        b: top
          ? [HIM[0] + 4, -46, 34]
          : add(
              to,
              d.map((v) => v * (back ? 700 : 200)),
            ),
        w: [HEAD * (top ? 7 : 4.6), back ? 104 : top ? 158 : 150],
        c: o.c,
        bri: (back ? 0.72 : top ? 0.4 : 0.24) * o.on,
        ends: top,
        dust: 1.4,
      });
    }
    return [{ k: 'fork', at: p, q: stand(size(flat) > 0.05 ? flat : [0, 0, 1], q.up), s: HEAD }, head];
  });
  return { frame, heads, near, far };
};

const leaves = (g, k) =>
  g === 'L' ? [-560 * k, 0, 0] : g === 'R' ? [560 * k, 0, 0] : g === 'B' ? [0, 330 * k, 0] : [0, -430 * k, 0];

export const CYANS = [0.55, 0.92, 1],
  THROUGH = 112,
  RATED = [
    [-99, 9022],
    [-4, 9022],
    [-2, 9184],
    [0, 9460],
    [2.2, 9580],
    [6, 9672],
    [8.4, 9788],
    [12, 10066],
    [16, 10185],
    [20, 10303],
    [22, 10470],
    [27, 10582],
    [32, 10660],
    [38, 10828],
    [44, 10996],
    [54, 11174],
    [60, 11228],
    [76, 11390],
    [92, 11460],
    [108, 11600],
    [THROUGH, 12000],
  ];
export const rated = (z) => {
  const i = RATED.findLastIndex((q) => z >= q[0]),
    a = RATED[Math.max(0, i - 1)][1],
    b = RATED[i][1];
  return lerp(a, b, E.outs(norm(z, RATED[i][0], RATED[i][0] + 2.2)));
};

export const GUN = 2.7,
  MUZZLE = [31, 0, 0],
  TAIL = [-19, 0, 0],
  where = (p, z) => (typeof p === 'function' ? p(z) : p);

const flown = (L, z) => {
  const i = Math.max(
      0,
      L.findLastIndex((q) => z >= q[0]),
    ),
    a = L[i],
    b = L[i + 1];
  if (!b || z <= b[0] - b[2]) return { p: where(a[1], z), roll: 0, to: where(a[5], z) };
  const u = norm(z, b[0] - b[2], b[0]),
    k = E.io(u),
    w = Math.sin(Math.PI * k);
  return {
    p: mix3(where(a[1], z), where(b[1], z), k).map((v, j) => v + (b[4] ? b[4][j] * w : 0)),
    roll: 360 * (b[3] || 0) * E.soft(u),
    to: a[5] && b[5] ? mix3(where(a[5], z), where(b[5], z), k) : where(u > 0.5 ? b[5] || a[5] : a[5] || b[5], z),
  };
};
const HUM = (g, z) => [5 * Math.sin(z * 0.55 + g * 2.1), 6 * Math.sin(z * 0.43 + g * 1.3), 7 * Math.sin(z * 0.37 + g)];

export const RAIDS = [
  [
    [-30.4, [-260, 1010, 240]],
    [-28.1, [372, 668, 780], 2.3, 0],
    [-24.3, [1120, 560, 900], 2.6, 1, [0, 60, -160]],
    [-20.2, [938, 392, 800], 2.4, -1, [60, -40, -120]],
    [-16.4, [1010, 470, 760], 2.6, 1],
  ],
  [
    [-28.4, [1580, -160, 240]],
    [-26.1, [1098, 236, 780], 2.3, 0],
    [-22.6, [240, 180, 900], 2.6, -1, [0, -80, -170]],
    [-20.2, [420, 560, 800], 2.0, 0],
    [-16.4, [270, 470, 760], 2.6, -1],
  ],
  [
    [-26.4, [250, -300, 260]],
    [-24.1, [330, 150, 800], 2.3, 0.5],
    [-20.9, [620, 640, 860], 2.4, 1, [-80, 0, -140]],
    [-16.4, [640, 652, 760], 2.6, 1],
  ],
  [
    [-26.2, [1080, -300, 260]],
    [-24.1, [900, 118, 860], 2.1, -0.5],
    [-20.4, [1130, 300, 800], 2.4, -1, [80, 0, -120]],
    [-16.4, [1010, 200, 760], 2.6, -1],
  ],
  [
    [-22.8, [-300, 420, 240]],
    [-20.5, [236, 330, 780], 2.3, 1],
    [-16.4, [270, 200, 760], 2.6, 1, [0, 0, -140]],
  ],
  [
    [-22.6, [1580, 560, 240]],
    [-20.4, [1080, 600, 800], 2.2, -1],
    [-16.4, [640, 60, 760], 2.8, -1, [80, 0, -160]],
  ],
];

const P = (z, x, y, far) => place(view(z), x, y, far);

const round = (g) => (z) => {
  const m = g % 2 ? -1 : 1,
    a = ((g >> 1) * 120 + m * 14 * (z - 15) + (m < 0 ? 40 : 0)) * RAD,
    c = Math.cos(a),
    s = Math.sin(a);
  return [632 + 385 * c, 150 + m * 205 * c - 50 * s, 80 + 270 * s];
};

export const SLOT = [2, 3, 1, 4, 0, 5];

const HIGH = [
  [232, 372, 1230, -30],
  [1016, 126, 1540, 24],
  [262, 132, 1520, -24],
  [1072, 356, 1250, 30],
  [116, 240, 1350, -28],
  [1186, 214, 1370, 28],
];
export const CROSS = [
  [716, 372, 90],
  [560, 356, 90],
  [800, 196, 80],
  [470, 208, 80],
  [908, 300, 80],
  [372, 310, 80],
];
const dives = (g) => {
    const p = P(37, ...HIGH[g].slice(0, 3)),
      d = unit(less(CROSS[g], p));
    return (z) => p.map((v, i) => v + d[i] * 6.5 * (z - 39));
  },
  STORM = [31.2, 47.2],
  stormy = (g, z) =>
    HIGH[g][3] * E.io(norm(z, STORM[0], STORM[0] + 2.2)) * (1 - E.io(norm(z, STORM[1] - 1.2, STORM[1] + 0.8)));

const beside = (z) => P(z, 968 + 24 * Math.sin(z * 0.5), 470 + 16 * Math.sin(z * 0.77), 560);

export const ARM = 3.0,
  COMES = 77.8,
  STANDS = 84,
  FIRE = 108,
  GOES = 118.4;

const ELBOW = [
    [COMES, 2040, 560, 640],
    [81.2, 1560, 690, 590],
    [STANDS, 1218, 690, 480],
  ],
  shoved = (z) =>
    40 * E.io(norm(z, 96, 107)) * (z < FIRE ? 1 : 0) +
    (z >= FIRE ? 86 * Math.exp((-(z - FIRE) * SIX) / 0.3) + 26 : 0) +
    900 * E.in(norm(z, GOES, GOES + 5));

export const slid = (z) =>
    z < FIRE ? 9 * E.io(norm(z, 96, 107.4)) : 21 * Math.exp((-Math.max(0, z - FIRE - 2) * SIX) / 0.34),
  opened = (z) =>
    40 *
      (1 - Math.exp((-Math.max(0, z - STANDS) * SIX) / 0.05) * Math.cos((z - STANDS) * SIX * 42)) *
      (z < STANDS ? 0 : 1) +
    (z >= FIRE ? 20 * Math.exp((-(z - FIRE) * SIX) / 0.25) : 0) -
    40 * E.io(norm(z, 116.5, 118.5));

export const armAt = (z) => {
  const i = Math.max(
      0,
      ELBOW.findLastIndex((q) => z >= q[0]),
    ),
    a = ELBOW[i],
    b = ELBOW[Math.min(i + 1, 2)],
    u = b === a ? 0 : i ? E.outs(norm(z, a[0], b[0])) : norm(z, a[0], b[0]) ** 0.8,
    e = [1, 2, 3].map((k) => lerp(a[k], b[k], u)),
    l = view(z),
    full = E.io(norm(z, 92, 107)) * (z < FIRE ? 1 : 0),
    n = Math.floor(z * 2.4),
    wild = (k) => 5 * full * (hash(n + k * 9.1) - 0.5);
  const at = place(l, e[0] + wild(1), e[1] + wild(2), e[2]),
    to = unit(less(TUBE, at)),
    side = unit([-0.8, -0.56, 0.22]),
    k = E.io(norm(z, 80, STANDS)),
    q = between(stand(side, [0, -1, 0], 28), stand(to, [0, -1, 0], 0), k),
    back = shoved(z);
  return { at: at.map((v, j) => v - to[j] * back), q, s: ARM };
};

const RINGS = [
  [86, 3],
  [88, 5],
  [90, 6],
  [92, 9],
  [94, 10],
  [96, 12],
  [98, 13],
  [100, 14],
  [102, 15],
];
export const charged = (z) => (z >= FIRE + 9 ? -0.4 : RINGS.reduce((a, [z0, v]) => (z < z0 ? a : v), 0));

export const mouth = (z, d = 0) => on(armAt(z), [MOUTH[0] - slid(z) + d, 0, 0]);

export const PLACE = [0, 5, 1, 4, 2, 3];
const COIL = { x: 67, r: 35, w: [13, 44] },
  SMALL = 0.62,
  docks = (g) => 82.4 + 0.45 * g,
  burst = (z) => (z < FIRE ? 0 : 1 - Math.exp((-(z - FIRE) * SIX) / 0.075));

const inRing = (g, z) =>
  E.io(norm(z, docks(g) - 2.4, docks(g))) * (1 - E.io(norm(z, 117.4 + 0.4 * SLOT[g], 119.4 + 0.4 * SLOT[g])));
const PHASE = 21,
  turning = (g, z) => {
    const v = Math.min(z, FIRE) - STANDS,
      n = FIRE - STANDS,
      late = Math.max(0, z - FIRE);
    return (
      (60 * PLACE[g] +
        PHASE +
        COIL.w[0] * v +
        ((COIL.w[1] - COIL.w[0]) * Math.max(0, v) ** 3) / (3 * n * n) +
        26 * (1 - Math.exp((-late * SIX) / 0.16)) +
        0.8 * late) *
      RAD
    );
  };

const coiled = (z, x, r, a) => on(armAt(z), [x, -r * Math.cos(a), r * Math.sin(a)]),
  docked = (g) => (z) => {
    const k = burst(z),
      h = (n) => hash(g * 7.3 + n * 2.9);
    return coiled(z, COIL.x - k * (26 + 20 * h(1)), COIL.r * (1 + k * (0.42 + 0.3 * h(2))), turning(g, z));
  };

export const spiral = (g, z, u, d) =>
  coiled(
    z,
    lerp(COIL.x + (MUZZLE[0] * GUN * scale(z)) / ARM, MOUTH[0] - slid(z) + d, u),
    COIL.r * (1 - u ** 3.2),
    turning(g, z) - 2.0 * u,
  );

const FAR_LEFT = [1, 2, 4];

const AWAY = [
  [900, 1240, 760],
  [1240, 1330, 700],
  [960, -360, 900],
  [1800, 960, 700],
  [1720, 60, 760],
  [1840, 520, 720],
];

const STAGED = [
    [
      [-11.4, P(-11.4, 1096, 150, 1050), 3.6, 1, [0, 0, 260]],
      [-2, P(-0.2, 828, 520, 900), 3.4, 1, [60, 120, 160]],
    ],
    [
      [-11.0, P(-11.0, 176, 160, 1050), 3.8, -1, [0, 0, 260]],
      [-2.1, P(-0.2, 452, 520, 900), 3.4, -1, [-60, 120, 160]],
    ],
    [
      [-12.2, P(-12.2, 930, 520, 900), 2.6, 0.5],
      [-2.2, P(-0.2, 966, 446, 960), 3.2, 1, [120, 0, 200]],
    ],
    [
      [-12.6, P(-12.6, 350, 520, 900), 2.6, -0.5],
      [-2.2, P(-0.2, 314, 446, 960), 3.2, -1, [-120, 0, 200]],
    ],
    [
      [-13, [120, 60, 260], 2.4, 0],
      [-9.6, [700, -60, -260], 3.2, 1, [0, -60, -200]],
      [-6.4, [1290, 200, 200], 2.8, 1],
      [-2.3, P(-0.2, 1092, 362, 1040), 3.2, 1],
    ],
    [
      [-13, [1150, 60, 260], 2.4, 0],
      [-9.2, [560, 330, -260], 3.4, -1, [0, 60, -200]],
      [-6.2, [-20, 200, 200], 2.8, -1],
      [-2.3, P(-0.2, 188, 362, 1040), 3.2, -1],
    ],
  ],
  DASHES = [
    [[4.8, P(4.8, 236, 150, 1240), 3.6, 1, [0, -150, 140]]],
    [[5.6, P(5.6, 1072, 132, 1240), 3.7, -1, [0, 170, 200]]],
    [[8.8, P(8.8, 196, 440, 1010), 3.6, 1, [0, 70, 220]]],
    [[9.4, P(9.4, 1096, 420, 1010), 3.6, -1, [0, -130, 180]]],
    [[11.0, P(11.0, 150, 640, 800), 3.6, -1, [0, -60, 60]]],
    [[11.4, P(11.4, 1150, 628, 800), 3.6, 1, [0, -190, 120]]],
  ],
  CHASED = [
    [[50, beside, 3.2, 1, [40, -280, 60]]],
    [
      [50.4, [1010, -30, 230], 3.2, 1, [0, -160, 60]],
      [54.4, [820, 430, 420], 3, -1, [220, 40, 60]],
      [58.4, [180, 330, 260], 3.2, 1, [0, 150, 120]],
    ],
    [
      [50.9, [270, 390, 260], 3.4, -1, [-160, 0, 60]],
      [55, [110, -30, 130], 3, 1, [-160, 0, 0]],
      [59.2, [700, -190, 230], 3.2, 1, [0, -120, 60]],
    ],
    [
      [50.1, [1090, 340, 160], 3, -1, [160, 0, 60]],
      [53.6, [1130, 20, 60], 2.6, 1, [120, 0, 120]],
      [57.6, [560, -170, 220], 3.2, 1, [0, -90, 60]],
    ],
    [
      [51.2, [150, 110, 60], 3.4, 1, [-60, -100, 0]],
      [55.4, [420, -170, 190], 3, -1, [0, -80, 0]],
      [59.6, [1100, 130, 130], 3.4, 1, [0, -140, 120]],
    ],
    [
      [50.7, [540, -180, 120], 3.2, 1],
      [54.8, [1060, 430, 300], 3.2, -1, [200, 0, 60]],
      [58.9, [440, 450, 380], 3.2, 1, [0, 120, 120]],
    ],
  ],
  AROUND = [
    [1056, 500, 900],
    [238, 486, 900],
    [176, 214, 1200],
    [1108, 196, 1200],
    [392, 74, 1400],
    [900, 64, 1400],
  ];
export const FLIGHTS = RAIDS.map((L, g) => [
  [BREAK, P(BREAK, ...L.at(-1)[1]), 0, 0, null, CHIN],
  ...STAGED[g],
  ...DASHES[g],
  [14.8 + 0.12 * g, round(g), 2.6, g % 2 ? -1 : 1, [0, -40, 120], CHIN],
  [31.4 + 0.1 * SLOT[g], dives(g), 2.8, 1, [0, -90, 120], CROSS[g]],
  ...CHASED[g].map(([z, p, T, roll = 0, bow = null]) => [z, p, T, roll, bow, CHIN]),
  [64.6 + 0.15 * g, P(68, ...AROUND[g]), 3.2, g % 2 ? -1 : 1, [0, 60, 160]],

  [docks(g), docked(g), 3.6, g % 2 ? -1 : 1, FAR_LEFT.includes(g) ? [-60, -120, -1150] : [60, -60, 40], CHIN],
  [121 + 0.4 * SLOT[g], P(121, ...AWAY[g]), 3.4, 2, [0, -60, 120], CHIN],
]);

const ALONG = (a, b) => (u) => mix3(a, b, u);

export const FIRES = [
  [0, [0, 1, 2, 3, 4, 5], TUBE, 1.8, 1.7],
  [2.4, [0], ALONG([960, 330, 40], [470, -20, 40]), 2.3, 1],
  [3.2, [1], ALONG([330, 300, 40], [820, 0, 40]), 2.3, 1],
  [6, [2, 3], TUBE, 0.9, 1.1],
  [6.9, [2], ALONG([900, 40, 40], [420, 330, 40]), 1.8, 1],
  [7.4, [3], ALONG([380, 20, 40], [880, 350, 40]), 1.8, 1],
  [9.2, [4], ALONG([420, 380, 40], [760, 200, 40]), 1.6, 1],
  [9.8, [5], ALONG([880, 380, 40], [500, 200, 40]), 1.5, 1],
  [12, [0, 1, 2, 3, 4, 5], TUBE, 2.0, 1.9],

  [16, [0, 2, 4], CHIN, 1.1, 1.1],
  [20, [1, 3, 5], CHIN, 1.1, 1.1],
  [22, [0, 1, 2, 3, 4, 5], TUBE, 1.9, 1.6],
  [24.6, [1, 4], [520, 330, 60], 0.9, 0.9],
  [26, [0, 5], [760, 320, 60], 0.9, 0.9],
  [27, [2, 3], CHIN, 0.8, 1],
  [28, [0, 1, 4, 5], TUBE, 1.3, 1.2],

  [48, [3, 4], CHIN, 1.0, 1],
  [50.6, [0], TUBE, 1.5, 1.3],
  [52.3, [5], ALONG([214, 262, 60], [440, 196, 60]), 1.5, 1.1],
  [54, [0, 2], CHIN, 1.7, 1.5],
  [55.7, [3], [780, 60, 60], 0.8, 0.8],
  [56.6, [4], [520, 60, 60], 0.8, 0.8],
  [57.4, [1], ALONG([1050, 262, 60], [824, 196, 60]), 1.5, 1.1],
  [58, [0], TUBE, 1.2, 1.2],
  [60, [0, 2, 3], CHIN, 1.3, 1.3],
  [61.2, [4], TUBE, 0.8, 0.9],

  [64, [2, 5], [560, 60, 60], 0.9, 0.9],
  [68, [3, 4], CHIN, 1, 1.1],
  [72, [0, 1], ALONG([440, 236, 60], [830, 236, 60]), 1.3, 1.4],
  [74, [2, 3], TUBE, 1.1, 1.2],
  [76, [0, 1, 2, 3, 4, 5], TUBE, 2.2, 2],
];

export const struckAt = (f, z) => (typeof f[2] === 'function' ? f[2](norm(z, f[0], f[0] + f[3])) : f[2]);

const aims = (g, z, to) => {
  let p = to,
    m = 0;
  for (const f of FIRES) {
    if (z < f[0] - 1.5) break;
    if (!f[1].includes(g)) continue;
    const k = E.io(norm(z, f[0] - 1.5, f[0] - 0.2)) * (1 - E.io(norm(z, f[0] + f[3], f[0] + f[3] + 1.3)));
    if (k <= 0) continue;
    p = mix3(p, struckAt(f, Math.max(z, f[0])), k);
    m = Math.max(m, k);
  }
  return [p, m];
};

export const FACE_AT = [633, 150],
  PANE = 1000,
  SHOTS = [
    [-28, [0], [1010, 322], 1.5, 1.6],
    [-26, [1], [236, 300], 1.2, 1.2],
    [-24, [2], [452, 520], 1.2, 1.1],
    [-24, [3], [836, 470], 1.2, 1.1],
    [-23.9, [0], [1180, 180], 0.9, 0.8],
    [-22.3, [1], [130, 486], 0.8, 0.8],
    [-20.9, [2], [600, 330], 0.8, 0.8],
    [-20, [0, 1, 4, 5], FACE_AT, 1.5, 1.7],
    [-19.9, [3], [1196, 420], 0.9, 0.8],
    [-18.4, [2], [330, 110], 0.7, 0.8],
    [-17.7, [3], [960, 96], 0.7, 0.8],
    [-16, [0, 1, 2, 3, 4, 5], FACE_AT, 2.0, 2.4],
  ];

const SCALE = [
    [-99, 1, 0],
    [1, 1.28, 4],
    [13, 1.5, 3],
    [28.6, 1.28, 3],
    [79.4, SMALL, 5],
    [117.6, 1.28, 4],
  ],
  scale = (z) => SCALE.reduce((a, [z0, v, T]) => (z < z0 ? a : lerp(a, v, T ? E.io(norm(z, z0, z0 + T)) : 1)), 1);
const nose = (p, to, v, k) => {
  const a = unit(less(to, p)),
    s = size(v);
  if (s < 1e-3) return a;
  return unit(mix3(a, unit(v), k * clamp(s / 150)));
};
const kickback = (g, z, list) =>
  list.reduce(
    (m, f) =>
      f[1].includes(g) && z >= f[0] ? Math.max(m, (26 + 20 * (f[4] ?? 1)) * Math.exp((-(z - f[0]) * SIX) / 0.075)) : m,
    0,
  );

export const gunAt = (g, z, l, bare = false) => {
  let p,
    roll,
    to,
    v,
    held = 0;
  if (z < BREAK) {
    const L = RAIDS[g];
    if (z < L[0][0]) return null;
    const f = (q) => {
        const o = flown(L, q);
        return { ...o, p: place(l, ...o.p) };
      },
      o = f(z),
      n = f(z + 0.15),
      m = f(z - 0.15),
      shot = SHOTS.find((q) => q[1].includes(g) && z < q[0] + q[3]);
    p = o.p;
    roll = o.roll;
    v = less(n.p, m.p).map((a) => a / 0.3);
    to = place(l, ...(shot ? shot[2] : [640, 200]), PANE);
  } else {
    const o = flown(FLIGHTS[g], z),
      n = flown(FLIGHTS[g], z + 0.15),
      m = flown(FLIGHTS[g], z - 0.15);
    p = add(
      o.p,
      HUM(g, z).map((q) => q * (z > 79 && z < 121 ? 1 - 0.85 * inRing(g, z) : 1)),
    );
    roll = o.roll;
    v = less(n.p, m.p).map((a) => a / 0.3);
    [to, held] = aims(g, z, o.to || CHIN);
  }
  let d = nose(p, to, v, 0.85 * (1 - held)),
    up = [0, -1, 0];
  const ring = z < 79 ? 0 : inRing(g, z),
    bank = clamp((v[0] * d[2] - v[2] * d[0]) * 0.2, -48, 48);
  roll = (roll + bank) * (1 - ring) + stormy(g, z);
  if (ring > 0) {
    const arm = armAt(z),
      a = turning(g, z),
      out = unit(less(on(arm, [0, -Math.cos(a), Math.sin(a)]), arm.at)),
      k = burst(z),
      t = (z - FIRE) * SIX,
      tips = k * (0.35 + 0.45 * hash(g * 3.1)) * (1 - 0.6 * E.io(norm(z, FIRE + 3, FIRE + 9)));
    d = unit(
      mix3(
        d,
        unit(less(on(arm, [1, 0, 0]), arm.at)).map((q, i) => q + out[i] * tips),
        ring,
      ),
    );
    up = unit(mix3(up, out, ring));
    if (t > 0) roll += ring * 46 * Math.exp(-t / 0.3) * Math.sin(t * 19 + g * 2);
  }
  const b = { k: 'funnel', q: stand(d, up, roll), s: GUN * scale(z), at: p };
  if (!bare)
    b.at = add(
      p,
      d.map((a) => -a * kickback(g, z, z < BREAK ? SHOTS : FIRES)),
    );
  b.fast = size(v);
  b.nose = d;
  return b;
};

export const ribbonOf = (g, z, l, seg = 14) => {
  const b = gunAt(g, z, l);
  if (!b) return null;
  const L = [b],
    way = [on(b, TAIL)];
  for (let i = 1; i <= seg; i++) L.push(gunAt(g, z - i * 0.17, l, true) || L.at(-1));
  const d = less(way[0], b.at);
  let most = 0;
  for (let i = 1; i <= seg; i++) {
    most = Math.max(most, L[i].fast * (1 - i / seg));
    const k = Math.exp(-i * 0.5);
    way.push(L[i].at.map((v, j) => v + d[j] * k));
  }
  const w = 8 * clamp((most - 34) / 100) * (z > 79 ? Math.min(1, scale(z)) : 1);
  return w > 0.6 ? { way, w, c: PINK, c2: DEEP } : null;
};
export { less, size, unit };
