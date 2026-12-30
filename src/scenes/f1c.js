import { SIX, bar, E, clamp, lerp, norm, hash, kick, springs } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { qmul, qz } from '../ui/voxel.js';
import { giant, FACE, sweats } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { ours as frame } from '../ui/ours.js';
import { silk } from '../ui/silk.js';
import { smoke, plume } from '../ui/smoke.js';
import { plucked, petalfall } from '../ui/plucked.js';
import { friends, echoes, DRAWING, drawing } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { lines, warned } from '../ui/shots.js';
import { gun } from '../ui/guns.js';
import { bossbar } from '../ui/bossbar.js';
import * as WAS from './f1b.js';
import {
  RAD,
  SH,
  mix3,
  add,
  REST,
  FIGHT,
  BOXED,
  place,
  pt,
  stays,
  HOME,
  petal,
  turned,
  HERE,
  WHITE,
  ink,
  written,
  lifebar,
  looks,
  lamps,
  drummed,
} from './end.js';

export const START = 247,
  END = 128,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const TYPES = [8, 26],
  ENTER = 40,
  BREAKS = 48,
  WEAVES = 64,
  THROWN = 96,
  BITES = 112,
  FREED = END + 36.5;

const DRIFT = springs(
  [
    [0, [0, 0, 0]],
    [0.4, [0, 6, 70], 0.4, 0.9],
    [20, [0, 0, 20], 1.4, 1],
    [38, [0, 6, -70], 0.8, 1],
    [BREAKS, [0, -4, 80], 0.3, 0.9],
    [WEAVES, [-46, 0, 30], 1.6, 1],
    [80, [46, 6, 10], 1.6, 1],
    [THROWN, [0, -40, 70], 0.42, 0.9],
    [BITES - 1.5, [0, -150, 10], 0.42, 1],
    [122, [0, -120, -40], 0.7, 1],
  ].map(([q, ...r]) => [q * SIX, ...r]),
);
const L0 = WAS.lens(WAS.END);

export const based = (s) => ({ eye: add(L0.eye, DRIFT(s * SIX)), fov: 26, focus: REST }),
  lens = (s) => {
    const l = based(s);
    l.eye[1] += follow(s);
    return l;
  };

const DODGES = [
  [10.5, [640, 466]],
  [14.5, [560, 552]],
  [20.5, [694, 556]],
  [26.4, [596, 508]],
  [30.2, [690, 476]],
  [34.4, HOME],
  [66.9, [566, 592]],
  [83.0, [652, 592]],
  [93.5, HOME],
];
export const heart = stays(DODGES, when);
export const spin = (s) => WAS.spin(s + WAS.END);
const hearted = (s) => place(lens(s), ...heart(s), FIGHT);

const RESTING = { eye: L0.eye },
  LOCK = 1.6,
  SIZE = 0.166,
  ROOTS = [
    [20, 100],
    [621, 100],
    [70, 20],
    [571, 20],
    [10, 118],
    [631, 118],
  ];
const hand = (x, y, side, come, line, shot, root, i, o = {}) => ({
  side,
  px: [x, y],
  tip: place(RESTING, x, y, FIGHT).slice(0, 2),
  z: RESTING.eye[2] - FIGHT,
  come: when(come),
  line: when(line),
  t: when(shot),
  lock: when(shot - LOCK),
  s: SIZE,
  far: 1700,
  speed: 2600,
  i,
  kind: 0,
  own: 1.15,
  root: [...ROOTS[root], -40],
  shot,
  ...o,
});

export const FIRST = [
  [140, 500, -1, 0, 2, 12, 0],
  [1140, 560, 1, 2, 4, 16, 1],
  [140, 290, -1, 4, 6, 18, 2],
  [1140, 270, 1, 8, 10, 22, 3],
].map((q, i) => hand(...q, i));

const HITS = 1.3;
const EYE = [
  [194, 131, -6],
  [447, 131, -6],
  [260, 194, -4],
  [381, 194, -4],
  [320, 205, -6],
  [316, 62, 2],
];
export const RING = [
  [142, 415, -1, 24, 26, 50, 0, 0],
  [1138, 415, 1, 26, 28, 52, 1, 1],
  [230, 606, -1, 28, 30, 54, 4, 2],
  [1050, 606, 1, 30, 32, 58, 5, 3],
  [268, 246, -1, 22, 24, 60, 2, 4],
  [1012, 246, 1, 32, 34, 62, 3, 5],
].map(([x, y, side, come, line, shot, root, eye], i) =>
  hand(x, y, side, come, line, shot, root, 4 + i, { eye: EYE[eye], held: true, takes: HITS * SIX }),
);
const HOLDS = BREAKS - LOCK,
  room = ([x, y, z]) => [x * 2, y * 2 - 120, z * 2];

export const HANDS = RING;

const points = (o, s) => {
  const at = (p) => Math.atan2(p[1] - o.tip[1], p[0] - o.tip[0]),
    a = at(hearted(Math.min(s, HOLDS)));
  if (!o.eye || s < BREAKS) return a;
  const l = lens(s),
    e = room(o.eye),
    k = (l.eye[2] - o.z) / (l.eye[2] - e[2]),
    b = at([l.eye[0] + (e[0] - l.eye[0]) * k, l.eye[1] + (e[1] - l.eye[1]) * k]),
    d = Math.atan2(Math.sin(b - a), Math.cos(b - a)),
    v = s - BREAKS - 0.3 - 0.12 * (o.i - 4);
  return (
    a +
    d * (v < 0 ? 0 : 1 - Math.exp(-v / 0.55) * Math.cos(v * 1.5)) +
    (s < o.shot - 1.4 ? 0.1 * Math.sin(s * 2.3 + o.i * 2) * clamp(v / 2) : 0)
  );
};

const reach = (w, side) => {
  const a = side > 0 ? w - Math.PI : w,
    x = -379 * 2 * side,
    y = -199 * 2,
    c = Math.cos(a),
    n = Math.sin(a);
  return [x * c - y * n, x * n + y * c];
};

const LIMP = [
    { by: [-34, -4], w: 130, root: [164, 136, -46] },
    { by: [2, 10], w: 116, root: [170, 146, -44] },
    { by: [36, -2], w: 103, root: [178, 152, -42] },
  ],
  BIG = 0.186;
export const handAt = (o, s, calm = 1) => {
  if (o.eye && s >= THROWN) {
    const j = o.i - 4,
      m = o.side,
      q = LIMP[j >> 1],
      k = E.io(norm(s, THROWN + 0.2 + 0.12 * j, THROWN + 3 + 0.12 * j)),
      f = freed(s),
      sway =
        calm * f * (0.13 * Math.sin(s * 0.42 + 1.9 * j) + 0.05 * Math.sin(s * 1.13 + j)) +
        0.05 * strains(s) * Math.sin(s * 6 + j),
      a0 = points(o, o.shot),
      a1 = (m < 0 ? q.w : 180 - q.w) * RAD + sway,
      a = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * E.io(k);
    const w = palms(s, m),
      to = reach(a1, m).map((v) => v * BIG),
      p = mix3([...o.tip, o.z], [w[0] - m * q.by[0] * (1 + 1.1 * f) + to[0], w[1] + q.by[1] + to[1], w[2] + 3 * j], k);
    return {
      ...o,
      tip: [p[0], p[1]],
      z: p[2],
      s: lerp(SIZE, BIG, k),
      root: ((e) => [...rodes(s, e[0], e[1]), e[2]])(
        mix3(o.root, [m < 0 ? q.root[0] : 641 - q.root[0], ...q.root.slice(1)], k),
      ),
      goal: () => [p[0] + 500 * Math.cos(a), p[1] + 500 * Math.sin(a)],
      into: room(o.eye),
    };
  }
  if (!o.eye) return { ...o, goal: (t) => hearted(Math.min(since(t), o.shot - LOCK)) };
  const goal = (t) => {
    const a = points(o, since(t));
    return [o.tip[0] + 500 * Math.cos(a), o.tip[1] + 500 * Math.sin(a)];
  };
  return {
    ...o,
    goal,
    into: s >= BREAKS + 1 ? room(o.eye) : undefined,
    lock: s < BREAKS + 0.6 ? when(HOLDS) : when(o.shot - LOCK),
    t: o.t,
  };
};

const PURPLE = 3,
  HUB = [640, 300],
  WEB = FIGHT + 60,
  lift = (s) => E.outs(norm(s, ENTER, BREAKS - 1.2));
const petalOf = (i, s, l) => {
  const home = petal(i, s, l, heart, spin(s));
  if (i === 1) return null;
  if (i !== PURPLE || s < ENTER) return home;
  if (s >= BREAKS) return null;
  const v = lift(s),
    at = place(l, HUB[0], HUB[1] + 10 * Math.sin(s), FIGHT - 60),
    k = (112 * pt(FIGHT - 60)) / 160;
  return {
    at: add(mix3(home.at, at, v), [-60 * Math.sin(Math.PI * v), 0, 0]),
    q: turned(home.q, qmul(qz(14 + 24 * Math.sin(s * 1.4)), [0, 0, 0, 1]), v),
    k: lerp(home.k, k, v) * (1 + 0.1 * E.in(norm(s, BREAKS - 1.4, BREAKS))),
    white: 0.9 * E.in(norm(s, BREAKS - 1.2, BREAKS)),
    light: 1 - 0.3 * v,
  };
};

export const SPOKES = Array.from({ length: 16 }, (_, j) => (j * 22.5 + 11 + 7 * (hash(j * 3.7) - 0.5)) * RAD),
  AXES = [600, 338];
const edge = (a) => {
  const c = Math.abs(Math.cos(a)),
    n = Math.abs(Math.sin(a));
  return Math.min(c > 1e-4 ? (640 + 60) / c : 1e9, (a > Math.PI ? HUB[1] + 60 : 480) / Math.max(n, 1e-4));
};

export const RINGS = [1, 0.86, 0.73, 0.61, 0.5, 0.4, 0.31, 0.22],
  RUNS = 3.6,
  FEET = 4,
  begun = (k) => WEAVES + RUNS * k;

export const LUNGES = [
  {
    s0: 68,
    pre: 3.8,
    out: 80,
    far: FIGHT + 34,
    hits: [
      [76, -1],
      [78, 1],
    ],
  },
  {
    s0: 84,
    pre: 2.6,
    out: 92,
    far: FIGHT + 4,
    hits: [
      [86, 1],
      [90, -1],
    ],
  },
].map((o) => {
  const h = heart(o.s0 - 2);
  return { ...o, px: [clamp(h[0], 330, 950), clamp(h[1] - 210, 210, 390)] };
});
const TUBE = [632, 4, 1],
  HALF = [142, 112];

export const head = (s) => {
  const o = LUNGES.findLast((q) => s >= q.s0 - q.pre && s < q.out + 5);
  if (!o) return null;
  const v = (s - o.out) * SIX,
    inn = s >= o.s0 && s < o.out;
  const k =
    s < o.s0 - 1.1
      ? lerp(o.pre < 3 ? -0.13 : 0, -0.08, E.io(norm(s, o.s0 - o.pre, o.s0 - 1.3)))
      : s < o.s0
        ? lerp(-0.08, 1, norm(s, o.s0 - 1.1, o.s0) ** 1.8)
        : s < o.out
          ? 1
          : v < 0.11
            ? lerp(1, -0.13, E.out(v / 0.11))
            : lerp(-0.13, 0, E.io(norm(s, o.out + 1.4, o.out + 5)));
  const hit = o.hits.reduce((a, [z, side]) => a + (s < z ? 0 : -side * Math.exp(-((s - z) * SIX) / 0.13)), 0),
    far = WEB + 10 + (o.far - WEB - 10) * E.out(norm(s, o.s0, o.s0 + 2.4)) * (0.8 + 0.2 * Math.sin(s * 1.25 + 1) ** 2),
    px = [o.px[0] + (inn ? 5 * Math.sin(s * 7.3) : 0) + 58 * hit, o.px[1] + (inn ? 4 * Math.sin(s * 5.9 + 1) : 0)];
  return { at: mix3(TUBE, place(RESTING, ...px, far), k), k, r: 0.17 * hit + (inn ? 0.03 * Math.sin(s * 3.7) : 0), o };
};

const STRUCK = LUNGES.flatMap((o) => [[o.s0, o.px, 26], ...o.hits.map(([z]) => [z, o.px, 15]), [o.out, o.px, 22]]).sort(
  (a, b) => a[0] - b[0],
);

export const node = (s, f, a) => {
  const x = HUB[0] + AXES[0] * f * Math.cos(a),
    y = HUB[1] + AXES[1] * f * Math.sin(a),
    p = place(RESTING, x, y, WEB),
    h = head(s);
  if (h && h.at[2] > p[2] - 30 && h.k > 0.5) {
    const q = Math.hypot(
      Math.max(0, Math.abs(p[0] - h.at[0]) - HALF[0]),
      Math.max(0, Math.abs(p[1] - h.at[1]) - HALF[1]),
    );
    p[2] += Math.max(0, h.at[2] + 9 - p[2]) / (1 + (q / 62) ** 1.7);
  }
  for (const o of LUNGES) {
    const v = (s - o.out) * SIX;
    if (v > 0 && v < 0.8)
      p[2] -=
        120 * Math.exp(-v / 0.13) * Math.sin(v * 26) * Math.exp(-((Math.hypot(x - o.px[0], y - o.px[1]) / 260) ** 2));
  }
  const b = STRUCK.findLast((q) => s >= q[0]),
    v = b ? (s - b[0]) * SIX : 9;
  if (v < 0.4) {
    const dx = x - b[1][0],
      dy = y - b[1][1],
      d = Math.hypot(dx, dy) + 1,
      k = b[2] * (Math.floor(v * 30) % 2 ? -1 : 1) * Math.exp(-v / 0.1) * Math.exp(-((d / 330) ** 2));
    p[0] += (k * dx) / d;
    p[1] += (k * dy) / d;
  }
  return p;
};

export const TEETH = [
    [116, 1],
    [122, -1],
  ],
  CHOPS = [
    [104, 1],
    [106, -1],
  ];

const FALLS = 0.042,
  SPEED = 3900,
  BOUNCE = [0.5, 0.3],
  RESTS = 58,
  PIVOT = [640, 130];
export const swing = (s) => {
  const [a, b] = TEETH.map(([z]) => (s - z) * SIX);
  if (a <= 0) return [0, 0, 0];
  const give = 1 - Math.exp(-a / 0.07) * Math.cos(a * 20),
    x0 = -34 * (1 - Math.exp(-a / 0.12));
  if (b <= 0) return [x0, 16 * give, 0.115 * give];
  const T = 2 * Math.PI,
    y1 = 16 + (SPEED * FALLS) / 2,
    w = T / BOUNCE[0],
    g = 1 / BOUNCE[1],
    v = b - FALLS,
    twitch = 0.03 * Math.exp(-v / 0.45) * Math.sin(v * 71);
  return [
    Math.exp(-b / 0.75) * (-34 * Math.cos((T * b) / 0.85) + 46 * Math.sin((T * b) / 0.85)),
    v < 0
      ? 16 + (SPEED * b * b) / (2 * FALLS)
      : RESTS +
        Math.exp(-g * v) * ((y1 - RESTS) * Math.cos(w * v) + ((SPEED + g * (y1 - RESTS)) / w) * Math.sin(w * v)),
    Math.exp(-b / 0.55) * (0.115 * Math.cos((T * b) / 0.58) + 0.16 * Math.sin((T * b) / 0.58)) + (v > 0 ? twitch : 0),
  ];
};

const rode = (s, p) => {
    const [x, y, r] = swing(s),
      c = Math.cos(r),
      n = Math.sin(r),
      X = p[0] - PIVOT[0],
      Y = p[1] - PIVOT[1];
    return [PIVOT[0] + X * c - Y * n + x, PIVOT[1] + X * n + Y * c + y, ...p.slice(2)];
  },
  rodes = (s, x, y) => {
    const [a, b] = rode(s, [2 * x, 2 * y - 120]);
    return [a / 2, (b + 120) / 2];
  };

export const carried = (s, P, H) => {
  if (s <= TEETH[0][0]) return;
  const r = swing(s)[2],
    held = (x) => Math.min(s, TEETH[x > 320 ? 0 : 1][0]);
  for (const p of P) {
    const pipe = p.n === 'pipe' || (p.key >= 1006 && p.key < 1010),
      z = pipe ? held(p.x) : s;
    [p.x, p.y] = rodes(z, p.x, p.y);
    p.r = (p.r || 0) + (pipe ? swing(z)[2] : r);
  }
  for (const h of H) {
    const pipe = h.g === 'pipe' || h.rides,
      z = pipe ? held(h.p[3][0]) : s;
    h.p = h.p.map(([x, y, d], j) => {
      const q = rodes(z, x, y),
        u = pipe && !h.whole && !h.rides ? j / 3 : 1;
      return [lerp(x, q[0], u), lerp(y, q[1], u), d];
    });
  }
};

export const follow = (s) => {
  let a = 0;
  for (let i = 0; i < 6; i++)
    a += (swing(s - 0.5 - 0.35 * i)[1] - (s - 0.5 - 0.35 * i > TEETH[1][0] ? RESTS : swing(s - 0.5 - 0.35 * i)[1])) / 6;
  return 0.34 * a;
};

export const PULLS = [100, 108];
const freed = (s) => (s < FREED ? 0 : 1 - Math.exp((-(s - FREED) * SIX) / 0.3) * Math.cos((s - FREED) * SIX * 7)),
  pulled = (s, i) => E.outs(norm(s, PULLS[i] - 0.1, PULLS[i] + 0.9)) * (1 - freed(s)),
  strains = (s) => {
    const v = norm(s, 100.8, 103.6),
      w = norm(s, 109, 111.8);
    return (
      0.75 * Math.sin(Math.PI * v) ** 0.7 * (s < 104 ? 1 : 0) +
      Math.sin(Math.PI * w) ** 0.7 +
      (s > 100 && s < 116 ? 0.1 * Math.sin(s * 8.3) : 0)
    );
  };

const drawn = (s, side) => {
  const k = pulled(s, 0) * (1 - 0.35 * strains(s));
  return [side * 9 * k, -3 * k];
};

const palms = (s, side) => {
  const k = pulled(s, 1),
    x = lerp(262, 176, k);
  return rode(s, [side < 0 ? x : 1282 - x, lerp(418, 446, k) - 8 * strains(s), 40]);
};

export const ROPES = [
  {
    of: [9, 10, 11],
    from: [-400, -210, -20],
    ring: -128,
    half: 31,
    pull: PULLS[0],
    forks: [
      [0.17, [-400, -640, 30]],
      [0.33, [-170, -860, -40]],
      [0.47, [-400, 60, 70]],
      [0.64, [-400, -420, 0]],
    ],
  },
  {
    of: [7, 8],
    from: [-400, 400, 60],
    ring: 172,
    half: 31,
    pull: PULLS[0],
    forks: [
      [0.2, [-400, 650, 100]],
      [0.4, [-400, 210, 0]],
    ],
  },
  {
    of: [4, 5, 6],
    from: [-360, 840, 120],
    half: 48,
    lean: 120,
    pull: PULLS[1],
    forks: [
      [0.18, [-400, 610, 160]],
      [0.36, [40, 1160, 60]],
      [0.55, [-120, 1120, 90]],
    ],
  },
].flatMap((r, i) =>
  [-1, 1].map((side) => {
    const m = side < 0,
      over = ([x, y, z]) => [m ? x : 1282 - x, y, z],
      a = (r.ring || 0) * RAD,
      w = r.ring === undefined ? r.lean * RAD : Math.atan2(40 * Math.cos(a), -48 * Math.sin(a));
    return {
      ...r,
      i,
      side,
      n: r.forks.length + 1,
      no: 2 * i + (m ? 0 : 1),
      of: m ? r.of : r.of.map((j) => (23 - j) % 16),
      from: over(r.from),
      forks: r.forks.map(([u, q]) => [m ? u : u * 0.94, over(q)]),
      along: m ? [Math.cos(w), Math.sin(w)] : [-Math.cos(w), Math.sin(w)],
    };
  }),
);

const LINKS = [
  [[0, 2], 0.1, 0.92, [0, 1], 0.16, 0.94, 5],
  [[0, 1], 0.3, 0.95, [0, 4], 0.06, 0.92, 4],
  [[0, 4], 0.18, 0.92, [0, 0], 0.7, 0.97, 3],
  [[0, 0], 0.55, 0.96, [0, 3], 0.16, 0.92, 4],
  [[0, 3], 0.22, 0.9, [1, 2], 0.2, 0.9, 4],
  [[1, 2], 0.16, 0.92, [1, 0], 0.46, 0.96, 4],
  [[1, 0], 0.3, 0.95, [1, 1], 0.12, 0.92, 5],
  [[2, 1], 0.24, 0.92, [2, 0], 0.32, 0.94, 5],
  [[2, 0], 0.48, 0.95, [2, 3], 0.14, 0.9, 4],
  [[2, 3], 0.2, 0.9, [2, 2], 0.34, 0.92, 4],
].flatMap(([a, a0, a1, b, b0, b1, n], j) =>
  [0, 1].flatMap((side) =>
    Array.from({ length: n }, (_, i) => {
      const h = (k) => hash(j * 13.7 + i * 5.3 + k * 1.9 + side * 7),
        u = (i + 0.25 + 0.5 * h(0)) / n;
      return {
        a: [2 * a[0] + side, a[1]],
        za: lerp(a0, a1, u),
        b: [2 * b[0] + side, b[1]],
        zb: lerp(b0, b1, clamp(u + 0.12 * (h(1) - 0.5))),
        sag: lerp(0.05, 0.2, h(2)),
        s0: PULLS[a[0] > 1 ? 1 : 0] - 1.6 + 2.6 * u,
        seed: j * 7 + i + side * 3,
      };
    }),
  ),
);

export const SNAPS = [
    [1, 4, 116.7],
    [0, 2, 122.75],
    [1, 2, 123.1],
    [3, 1, 123.35],
    [0, 4, 123.65],
    [2, 1, 124.0],
    [5, 3, 124.3],
    [4, 3, 124.6],
  ],
  snapped = (i, m) => SNAPS.find((q) => q[0] === i && q[1] === m)?.[2] ?? Infinity;

export const grip = (s, r) => {
  if (r.ring === undefined) return palms(s, r.side);
  const a = r.ring * RAD,
    d = drawn(s, r.side),
    x = 193 + 48 * Math.cos(a);
  return rode(s, [2 * ((r.side < 0 ? x : 641 - x) + d[0]), 2 * (130 + 40 * Math.sin(a) + d[1]) - 120, 12]);
};
const tremble = (s) =>
    [...PULLS, ...CHOPS.map((q) => q[0]), ...TEETH.map((q) => q[0]), ...SNAPS.map((q) => q[2])].reduce((a, z) => {
      const v = (s - z) * SIX;
      return v < 0 || v > 0.6 ? a : a + 7 * Math.exp(-v / 0.1) * Math.sin(v * 95);
    }, 0),
  TIGHT = 112;

export const strand = (s, r, m, push = 0) => {
  const j = r.of[m % r.of.length],
    a = SPOKES[j],
    e0 = 1 / Math.hypot(Math.cos(a) / AXES[0], Math.sin(a) / AXES[1]),
    b = Math.atan2(Math.sin(a) / AXES[1], Math.cos(a) / AXES[0]),
    far = edge(a) / e0,
    v = norm(s, THROWN + 0.3 * r.i, THROWN + 2.1 + 0.3 * r.i),
    k = v * v * (2.2 - 1.2 * v),
    fork = m ? r.forks[m - 1] : null;
  const ends = (z) => {
      const B = grip(z, r),
        Q = [r.from[0], r.from[1], r.from[2] + push],
        d = Q.map((x, i) => x - B[i]),
        l = Math.hypot(d[0], d[1]),
        A = B.map((x, i) => x + (d[i] * r.half * 1.7) / l);
      return fork ? [mix3(A, Q, fork[0]), [fork[1][0], fork[1][1], fork[1][2] + push]] : [A, Q];
    },
    [A, Q] = ends(s),
    d = [Q[0] - A[0], Q[1] - A[1]],
    l = Math.hypot(...d),
    n = [-d[1] / l, d[0] / l];
  const l0 = s > TEETH[0][0] ? Math.hypot(...((p) => [p[1][0] - p[0][0], p[1][1] - p[0][1]])(ends(TIGHT))) : 0,
    loose = Math.min(170, Math.sqrt(Math.max(0, 0.375 * l * (l0 - l)))) * (1 - 0.9 * E.io(norm(s, 127, 133))),
    slack = 52 * (1 - E.outs(norm(s, r.pull - 0.15, r.pull + 0.35))) + loose + (m ? 5 : 0),
    w = tremble(s) * (m % 2 ? 1 : -0.7) * (m ? 1.2 : 0.7);
  return (z) => {
    const q = mix3(A, Q, z),
      x = w * Math.sin(Math.PI * z * 3);
    q[0] += n[0] * x;
    q[1] += n[1] * x + slack * 4 * z * (1 - z);
    return k < 1 ? mix3(node(s, lerp(0.03, far, z), b), q, k) : q;
  };
};

const shot = (s, j) => E.out(norm(s, BREAKS + 0.02 * j, BREAKS + 1.3 + 0.03 * j)),
  trembles = (s, j) =>
    9 * Math.exp((-Math.max(0, s - BREAKS - 1) * SIX) / 0.16) * Math.sin((s - BREAKS) * SIX * 62 + j * 2);

const BRIGHT = [0.97, 0.93, 1],
  PALE = [0.86, 0.72, 1],
  HAIR = [0.72, 0.5, 1],
  LILAC = [0.76, 0.52, 1];

const BAKED = [
  ...LUNGES.flatMap((o) =>
    o.hits.map(([z, side], i) => {
      const T = 9,
        h = place(RESTING, o.px[0] + side * 205, o.px[1] + 6, WEB - 20),
        p = place(RESTING, 640 + side * 860, i ? 620 : 60, 470),
        q = place(RESTING, 640 + side * 900, i ? 90 : 640, 430);
      return { s0: z - 4.2, z, T, turn: side, p, q, h };
    }),
  ),
  ...CHOPS.map(([z, side]) => ({
    s0: z - 4.4,
    z,
    T: 9,
    turn: side,
    p: place(RESTING, 640 + side * 820, 690, 470),
    q: place(RESTING, 640 + side * 330, -330, 620),
    h: [side < 0 ? -58 : 1340, 74, 40],
  })),
];
const along = (b, s) => {
  const u = norm(s, b.s0, b.z),
    w = norm(s, b.z, b.s0 + b.T),
    a = s < b.z ? [b.p, b.h, E.lin(u)] : [b.h, b.q, w],
    k = a[2],
    m = mix3(a[0], a[1], k),
    n = Math.sin(Math.PI * k);
  return [m[0], m[1] + (s < b.z ? -70 : 70) * n * Math.sign(b.p[1] - b.q[1] || 1), m[2] - 60 * n];
};

const HERS = [0.58, 0.13, 0.96],
  TONES = [[1, 1, 1], [0.84, 0.62, 1], HERS],
  CRUMBS = BAKED.flatMap((b, j) =>
    squares(b.z, b.h, 24, { v: 1500, by: [b.turn * 520, -300, 0], c: TONES, big: 4, seed: j * 41, dot: 3 * pt(WEB) }),
  );

const TRAIL = [HERS, [0.36, 0.05, 0.66], [0.19, 0.02, 0.36]];

const PETFAR = 1500,
  PETS = TEETH.map(([z, side]) => ({ z, side, at: [640 + side * 451, 241] }));
const petAt = (p, s) => {
  const u = E.out(norm(s, p.z - 4.6, p.z - 0.2)),
    v = Math.max(0, s - p.z),
    pull = 34 * E.outs(norm(v, 0.1, 1.2)),
    w = Math.max(0, v - 1.3) * SIX;
  return [
    p.at[0] + p.side * (150 * (1 - u) + 0.6 * pull + 210 * w),
    lerp(1150, p.at[1], u) + pull + 5200 * w * w,
    0.16 * (1 - u) - 0.05 + 0.1 * E.out(norm(v, 0, 1)) + 1.2 * w,
  ];
};

const BITTEN = PETS.flatMap((p, j) =>
  squares(p.z, place(lens(p.z), p.at[0], p.at[1] + 16, PETFAR - 60), 44, {
    v: 2500,
    by: [-p.side * 300, -500, 0],
    c: TONES,
    big: 6,
    seed: 300 + j * 53,
    dot: 3.4 * pt(PETFAR),
    T: [0.28, 0.7],
  }),
);

const SHARDS = squares(BREAKS, place(RESTING, ...HUB, FIGHT + 20), 64, {
  v: 2600,
  deep: 900,
  c: TONES,
  big: 4,
  seed: 700,
  dot: 3 * pt(FIGHT),
  T: [0.2, 0.55],
});

const RIPPLES = [
  [BREAKS, ...place(RESTING, ...HUB, WEB), 1.2],
  ...LUNGES.flatMap((o) => [
    [o.s0, ...place(RESTING, ...o.px, WEB), 1.6],
    ...o.hits.map(([z]) => [z, ...place(RESTING, ...o.px, WEB), 1.1]),
    [o.out, ...place(RESTING, ...o.px, WEB), 1.4],
  ]),
  ...ROPES.map((r) => [r.pull, ...grip(r.pull + 0.5, r), 1.5]),
  ...TEETH.map(([z, side]) => [
    z,
    ...grip(
      z,
      ROPES.find((r) => r.side === side),
    ),
    1.8,
  ]),
];
const lights = (s) => {
  const L = RIPPLES.filter((q) => s >= q[0] && s < q[0] + 12).map(([z, x, y, , k]) => {
    const v = (s - z) * SIX;
    return [x, y, 60 + 1700 * v, k * Math.exp(-v / 0.26)];
  });
  return (p) =>
    L.reduce((a, [x, y, r, k]) => a + k * Math.exp(-(((Math.hypot(p[0] - x, p[1] - y) - r) / 62) ** 2)), 0.85);
};

const KNOTS = RIPPLES.filter((q) => q[0] < THROWN).map(([z, x, y, , k]) => {
    const L = [];
    RINGS.forEach((f, i) =>
      SPOKES.forEach((a, j) => {
        const b = Math.atan2(Math.sin(a) / AXES[1], Math.cos(a) / AXES[0]),
          p = node(z + 0.5, f, b),
          d = Math.hypot(p[0] - x, p[1] - y);
        if (hash(z * 1.3 + i * 7.1 + j * 3.7) < 0.3 && d > 60 && d < 560)
          L.push({ f, b, d, r: lerp(20, 40, hash(z + i * 3.3 + j)) * k });
      }),
    );
    return { z, L: L.sort((p, q) => p.d - q.d).slice(0, 14) };
  }),
  glints = (s) =>
    KNOTS.flatMap(({ z, L }) =>
      s < z || s > z + 9
        ? []
        : L.flatMap((o) => {
            const age = (s - z) * SIX - 0.03 - o.d / 1700;
            if (age < 0 || age >= 0.2) return [];
            const p = node(s, o.f, o.b);
            return [{ at: [p[0], p[1], p[2] + 8], r: o.r * pt(WEB), age, c: HERS, dot: 2.4 * pt(WEB) }];
          }),
    );

const runner = (p, way, big, n) => ({
  k: 'spider',
  m: 'sweet',
  x: p[0],
  y: p[1],
  z: p[2],
  s: (big / 26) * pt(WEB),
  r: (way === null ? 0 : way) + (n % 2 ? 0.16 : -0.16),
  ink: [0.06, 0.01, 0.12],
});

const mistress = (s) => {
  const r = ROPES.find((q) => q.side > 0),
    up = E.in(norm(s, 123.2, 127.6)),
    k = E.io(norm(s, THROWN + 0.2, THROWN + 3)),
    q = strand(s, r, 0)(0.02 + 0.62 * up),
    hop = [...PULLS, ...CHOPS.map((z) => z[0]), ...TEETH.map((z) => z[0])].reduce((a, z) => {
      const v = (s - z) * SIX;
      return v < 0 || v > 0.3 ? a : a + 20 * Math.sin(Math.PI * clamp(v / 0.16));
    }, 0),
    run = k > 0.02 && k < 0.98;
  return {
    p: add(mix3(node(Math.min(s, THROWN), 0, 0), q, k), [0, -hop, 8]),
    way: run ? -0.42 : up > 0.01 ? Math.atan2(r.from[1] - q[1], r.from[0] - q[0]) : null,
  };
};

export const wound = (s, t, r, W, A, burst = 0) => {
  const ring = r.ring !== undefined,
    n = ring ? 19 : 26,
    u = norm(s, r.pull - 2.6, r.pull + 0.4) * n,
    B = grip(s, r),
    z = swing(s)[2],
    c = Math.cos(z),
    k = Math.sin(z),
    on = [r.along[0] * c - r.along[1] * k, r.along[0] * k + r.along[1] * c],
    v = [-on[1], on[0]],
    long = ring ? 36 : 44,
    h = (ring ? 27 : r.half + 3) * (1.32 - 0.32 * E.outs(norm(s, r.pull - 0.1, r.pull + 0.4))),
    e = (j) => hash(j * 3.7 + r.no * 11.3),
    at = (x, y, up = 0) => {
      const q = 1 + 2.4 * burst;
      return [
        B[0] + (v[0] * h * x + on[0] * y) * q,
        B[1] + (v[1] * h * x + on[1] * y) * q + 30 * burst * burst,
        B[2] + 8 + up,
      ];
    },
    gone = [burst, burst];
  const turn = (j) => long * (j % 2 ? 1 : -1) * (0.1 + 0.9 * e(j)) * (e(j + 40) < 0.22 ? -0.7 : 1);
  for (let i = 0; i < n && u > i; i++) {
    const a = turn(i),
      b = turn(i + 1),
      to = Math.min(1, u - i),
      bow = 7 * (e(i + 80) - 0.5),
      over = (x) =>
        at((2 * x - 1) * (1 + 0.1 * (e(i + 60) - 0.4)), lerp(a, b, x) + bow * 4 * x * (1 - x), 10 * 4 * x * (1 - x)),
      p = (x) => over(i % 2 ? 1 - x : x);
    for (let j = 0; j < 3; j++) {
      const [x, y] = [j / 3, Math.min(to, (j + 1) / 3)];
      if (y > x)
        W.push({
          a: p(x),
          b: p(y),
          w: i % 4 ? 1 : 2,
          c: i % 4 ? HAIR : PALE,
          gone,
          u: [x, y],
          seed: i + r.no * 30,
          lit: 0.86,
        });
    }
    if (to < 1) {
      const q = p(to),
        o = p(Math.min(1, to + 0.1));
      A.push(runner([q[0], q[1], q[2] + 6], Math.atan2(o[1] - q[1], o[0] - q[0]), 46, Math.floor(t * 15 + r.i)));
    }
  }
  const full = norm(s, r.pull - 0.4, r.pull + 0.6);
  if (full <= 0) return;
  const K = strand(s, r, 0)(0);
  for (let i = 0; i < 6; i++) {
    const q = at((i - 2.5) / 2.7, long * 0.5 * (e(i + 100) - 0.5), 6);
    W.push({ a: q, b: mix3(q, K, full), w: i % 2 ? 1 : 2, c: PALE, gone, seed: i + r.no * 9 });
  }
  for (let i = 0; i < 6; i++) {
    const x = i % 2 ? 1.02 : -1.02,
      y = long * 1.6 * (e(i + 120) - 0.5),
      q = at(x, y),
      l = (16 + 30 * e(i + 130)) * full,
      a = Math.atan2(v[1] * x, v[0] * x) + 1.3 * (e(i + 140) - 0.5),
      m = [q[0] + 0.55 * l * Math.cos(a), q[1] + 0.55 * l * Math.sin(a), q[2]],
      o = [m[0] + 0.5 * l * Math.cos(a) + 3 * Math.sin(t * 2 + i), m[1] + 0.5 * l * Math.sin(a) + 0.34 * l, q[2]];
    W.push(
      { a: q, b: m, w: 1, c: HAIR, gone, u: [0, 0.3], seed: i },
      { a: m, b: o, w: 1, c: HAIR, gone: [burst, 0.6], u: [0.3, 0.6], seed: i },
    );
  }
};

const parted = (at, v, W, o, stays = 1) => {
  const from = W.length,
    z = 0.52,
    whip = Math.exp(-v / 0.16),
    A = at(0),
    Z = at(1),
    full = at(z),
    k = E.out(clamp(v / 0.2)),
    long = Math.hypot(full[0] - A[0], full[1] - A[1]),
    down = [A[0] + (full[0] - A[0]) * 0.1, A[1] + 0.26 * long, A[2]],
    N = 6,
    line = (P, Q, bend, h0, h1) => {
      let q = P;
      for (let i = 1; i <= N; i++) {
        const x = i / N,
          p = mix3(P, Q, x),
          w = bend * Math.sin(x * 6.5 + v * 46 + o.seed) * x,
          d = [Q[1] - P[1], P[0] - Q[0]],
          n = Math.hypot(...d) + 1e-3;
        p[0] += (d[0] / n) * w;
        p[1] += (d[1] / n) * w;
        W.push({
          ...o,
          a: q,
          b: p,
          gone: [lerp(h0, h1, (i - 1) / N), lerp(h0, h1, x)],
          u: [(x * long) / 100 - 0.1, (x * long) / 100],
        });
        q = p;
      }
    };
  if (stays > 0) line(A, mix3(full, down, k), 46 * whip + 5, 0, 1 - stays + 0.35 * k);
  if (v < 0.2) line(Z, mix3(full, Z, E.out(clamp(v / 0.2))), 60 * whip, 0, 0.2);
  return from;
};

export const HANGING = [
  [56, 168, 34, 97.6, 26],
  [150, 322, 54, 99.4, 0],
  [262, 118, 27, 102.4, 40],
  [1002, 96, 30, 98.6, 30],
  [1112, 286, 60, 100.6, 0],
  [1204, 150, 36, 103.4, 44],
  [1052, 438, 25, 107.2, 60],
];

export const hangers = (s, l, W, A, up = 0) =>
  HANGING.forEach(([x, y, big, z, climbs], i) => {
    const u = E.outs(norm(s, z, z + 5)),
      far = FIGHT + 130 + 60 * (i % 3),
      hit = [...PULLS, ...TEETH.map((q) => q[0]), 123.4, 124.2].reduce((a, q) => {
        const v = (s - q) * SIX;
        return v < 0 || v > 1.6 ? a : a + Math.exp(-v / 0.4) * Math.sin(v * 15 + i);
      }, 0),
      k = Math.sin(s * 0.16 + i * 2.1),
      step = Math.tanh(3 * k) * climbs * 0.5,
      long = (lerp(-40, y + step + 13 * hit, u) + 60) * (1 - up) - 90 * up,
      a = (0.045 * Math.sin(s * SIX * 2.1 + i * 1.7) + 0.075 * hit) * (1 - up);
    if (u <= 0 || long < 8) return;
    const top = [x, -64],
      end = [top[0] + long * Math.sin(a), top[1] + long * Math.cos(a)],
      p = (q) => place(l, top[0] + (end[0] - top[0]) * q, top[1] + (end[1] - top[1]) * q, far),
      N = 4;
    for (let j = 0; j < N; j++)
      W.push({
        a: p(j / N),
        b: p((j + 1) / N),
        w: big > 40 ? 2 : 1,
        c: PALE,
        u: [(j / N) * 4, ((j + 1) / N) * 4],
        seed: i * 3 + 1,
        lit: 1,
      });
    const q = p(1),
      runs = Math.abs(Math.cos(s * 0.16 + i * 2.1)) * climbs > 24 ? 10 : 2.4;
    A.push({
      ...runner([q[0], q[1] + 0.32 * big * pt(far), q[2] + 2], Math.PI - a, big, Math.floor(s * SIX * runs + i)),
      s: (big / 26) * pt(far),
    });
  });

export const strands = (s, t, W, A, { late = () => -1, push = 0 } = {}) => {
  const from_ = W.length,
    tied_ = s >= THROWN;
  if (!tied_)
    SPOKES.forEach((a, j) => {
      const u = shot(s, j),
        R = edge(a),
        q = trembles(s, j),
        e0 = 1 / Math.hypot(Math.cos(a) / AXES[0], Math.sin(a) / AXES[1]),
        k0 = [0.03, ...[...RINGS].reverse(), R / e0],
        b = Math.atan2(Math.sin(a) / AXES[1], Math.cos(a) / AXES[0]),
        at = (f) => {
          const p = node(s, f, b),
            w = q * Math.sin(Math.PI * Math.min(1, (f * e0) / R));
          return [p[0] - w * Math.sin(a), p[1] + w * Math.cos(a), p[2]];
        };
      for (let k = 1; k < k0.length; k++) {
        const f = (u * R) / e0;
        if (f > k0[k - 1])
          W.push({
            a: at(k0[k - 1]),
            b: at(Math.min(k0[k], f)),
            w: 2,
            c: PALE,
            u: [4 * k0[k - 1], 4 * Math.min(k0[k], f)],
            seed: j,
          });
      }
    });
  else {
    const gone = (i, m) => Math.max(late(i), (s - snapped(i, m)) * SIX),
      T = ROPES.map((r) => Array.from({ length: r.n }, (_, m) => strand(s, r, m, push))),
      taut = clamp((swing(s)[1] - 120) / 140);
    ROPES.forEach((r, i) => {
      const off = late(i);
      T[i].forEach((at, m) => {
        const v = off >= 0 ? off - 0.012 * m : gone(i, m),
          o = { w: m ? 2 : 3, c: m ? PALE : BRIGHT, seed: i * 7 + m, lit: 1 + (m ? 0.3 : 0.9) * taut };
        if (v >= 0) {
          if (off < 0 || v < 0.4) parted(at, v, W, o, off < 0 ? 0.9 : 0.9 * (1 - norm(v, 0.1, 0.4)));
          return;
        }
        const N = m ? 8 : 12,
          l = Math.hypot(at(1)[0] - at(0)[0], at(1)[1] - at(0)[1]) / 100;
        for (let j = 0; j < N; j++)
          W.push({ ...o, a: at(j / N), b: at((j + 1) / N), u: [(j / N) * l, ((j + 1) / N) * l] });
      });
      if (off < 0.1) wound(s, t, r, W, A, clamp(off / 0.1));
    });
    for (const q of LINKS) {
      const v = Math.max(gone(...q.a), gone(...q.b)),
        u = E.outs(norm(s, q.s0, q.s0 + 1.2));
      if (u <= 0 || v > 0.16) continue;
      const a = T[q.a[0]][q.a[1]](q.za),
        b = T[q.b[0]][q.b[1]](q.zb),
        l = Math.hypot(a[0] - b[0], a[1] - b[1]),
        sag = q.sag * l * (1 + 0.5 * Math.sin(s * SIX * 1.7 + q.seed) * 0.3) + (v > 0 ? 500 * v : 0),
        N = 5,
        at = (z) => {
          const p = mix3(a, b, z * u);
          p[1] += sag * 4 * z * u * (1 - z * u);
          return p;
        },
        off = v > 0 ? v / 0.16 : 0;
      for (let j = 0; j < N; j++)
        W.push({
          a: at(j / N),
          b: at((j + 1) / N),
          w: 1,
          c: HAIR,
          gone: [off, off],
          u: [(j / N) * l * 0.01, ((j + 1) / N) * l * 0.01],
          seed: q.seed,
          lit: 0.85,
        });
    }

    for (const [i, z0, z1, T0, big] of [
      [0, 0.16, 0.62, 21, 30],
      [1, 0.3, 0.72, 17, 24],
      [3, 0.12, 0.5, 26, 27],
      [4, 0.2, 0.7, 23, 32],
    ]) {
      if (late(i) >= 0 || s < PULLS[i > 3 ? 1 : 0] + 2) continue;
      const u = ((s - 90) / T0) % 2,
        z = lerp(z0, z1, E.soft(u < 1 ? u : 2 - u)),
        p = T[i][0](z),
        q = T[i][0](z + (u < 1 ? 0.02 : -0.02));
      A.push(runner([p[0], p[1], p[2] + 6], Math.atan2(q[1] - p[1], q[0] - p[0]), big, Math.floor(t * 9 + i)));
    }
  }

  if (s < THROWN + 2.4)
    RINGS.forEach((f, k) => {
      const u =
        norm(s, begun(k), begun(k) + RUNS) *
        (1 - E.in(norm(s, THROWN + 0.09 * (7 - k), THROWN + 1.5 + 0.09 * (7 - k))));
      if (u <= 0) return;
      const n = SPOKES.length,
        per = n / FEET,
        dir = k % 2 ? -1 : 1,
        spoke = (j) => {
          const a = SPOKES[((j % n) + n) % n];
          return Math.atan2(Math.sin(a) / AXES[1], Math.cos(a) / AXES[0]);
        },
        at = (v) => {
          const j = Math.floor(v),
            z = v - j,
            [a, b] = [spoke(j), spoke(j + 1)],
            d = Math.atan2(Math.sin(b - a), Math.cos(b - a));
          return node(s, f * (1 - 0.1 * 4 * z * (1 - z)), a + d * z);
        };
      for (let m = 0; m < FEET; m++) {
        const from = m * per + k * 1.5,
          to = u * per;
        for (let i = 0; i < per * 3; i++) {
          const p = i / 3,
            q = Math.min(to, (i + 1) / 3);
          if (q > p)
            W.push({ a: at(from + dir * p), b: at(from + dir * q), w: 1, c: LILAC, u: [p, q], seed: k * 4 + m });
        }
        if (u < 1 && !tied_) {
          const p = at(from + dir * to),
            e = at(from + dir * (to + 0.1)),
            r = Math.atan2(e[1] - p[1], e[0] - p[0]);
          A.push(runner([p[0], p[1], p[2] + 5], r, 58, Math.floor(t * 15 + m)));
        }
      }
    });
  const light = lights(s);
  for (let i = from_; i < W.length; i++) W[i].lit = (W[i].lit ?? 1) * light(W[i].a);
};

export const tied = (s, shut, g, i, o) => {
  const side = o && o.side ? 1 : 0;
  if (g !== 'tv' && g !== 'screen') {
    const m = side ? 1 : -1,
      q = strains(s),
      d = drawn(s, m),
      piped = g === 'pipe' || (g === 'eyes' && i > 5 && i < 10),
      left = g === 'eyes' ? i < 8 : !side,
      pet = PETS.find((p) => p.side < 0 === left);
    if (piped && o && o.p && o.p[0][1] > -400) {
      const v = s - CHOPS[side ? 0 : 1][0];
      return v > 4.5
        ? null
        : v < 0
          ? { dx: 0.4 * d[0] }
          : {
              a: lerp(0.91, 0.3, E.in(norm(v, 0.2, 4.5))),
              dx: 26 * m * E.outs(norm(v, 0, 1)),
              dy: -9 * Math.exp((-v * SIX) / 0.12) * Math.cos(v * SIX * 40),
            };
    }
    if (piped && o && o.p) {
      const v = (s - pet.z) * SIX;
      return s >= FREED
        ? null
        : v < 0
          ? { dx: 0.4 * d[0] }
          : {
              a: 0.95,
              dx: 13 * Math.exp(-v / 0.7) * Math.sin(v * 8 + i),
              dy: -15 * E.outs(clamp(v / 0.1)) + 6 * Math.exp(-v / 0.4) * Math.sin(v * 13 + i),
            };
    }
    if (piped) {
      const v = s - pet.z;
      if (v > 6) return null;
      const p = v > 0 ? petAt(pet, s) : null;
      return p ? { dx: (p[0] - pet.at[0]) / 1.5, dy: (p[1] - pet.at[1]) / 1.5, dr: 0.05 * v } : { dx: 0.4 * d[0] };
    }
    if ((g === 'eye' && shut.includes(side)) || (g === 'flip' && shut.includes(2 + side) && !/pit|holder/.test(o.n)))
      return null;
    const w = g === 'loops' || g === 'socket' ? 1 : g === 'flip' ? 0.25 : 0;
    return { dx: w * d[0], dy: w * d[1] + (g === 'jaw' ? 5 * q : 0), dr: g === 'jaw' ? 0.04 * q : 0 };
  }
  return { dx: 0, dy: 4 * pulled(s, 0), dr: 0.05 * strains(s) * Math.sin(s * 3.1) };
};

const STUBS = [
  [
    [
      [200, 86, -30],
      [180, 66, -36],
      [160, 44, -40],
      [150, 16, -42],
    ],
    13.5,
  ],
  [
    [
      [186, 62, -34],
      [166, 34, -40],
      [178, 6, -44],
      [194, -22, -46],
    ],
    12,
  ],
  [
    [
      [176, 118, -34],
      [150, 104, -40],
      [128, 92, -42],
      [106, 82, -44],
    ],
    12.5,
  ],
];

const ENDS = [
  [
    [
      [44, 74, -42],
      [22, 76, -42],
      [2, 72, -42],
      [-22, 64, -42],
    ],
    13.5,
  ],
  [
    [
      [44, 99, -41.6],
      [20, 99, -41.6],
      [0, 100, -41.6],
      [-30, 97, -41.6],
    ],
    12.5,
  ],
  [
    [
      [44, 121, -41.8],
      [22, 122, -41.8],
      [0, 125, -41.8],
      [-17, 131, -41.8],
    ],
    16,
  ],
];

export const torn = (s, H) => {
  for (const h of H) if (h.g === 'pipe' && h.out < 0.96) h.own = -0.12;
  for (const [z, side] of CHOPS) {
    const v = (s - z) * SIX,
      o = tied(s, [], 'pipe', -1, { side: side > 0 ? 1 : 0 });
    if (v < 0 || !o) continue;
    const k = 0.5 * Math.exp(-v / 0.1) * Math.sin(v * 50);
    ENDS.forEach(([p, r], i) =>
      H.push({
        g: 'stub',
        rides: 1,
        p: p.map(([x, y, d], j) => [(side < 0 ? x : 641 - x) + o.dx, y + o.dy + 9 * k * j * (i - 1), d]),
        r: [r, r],
        kind: 0,
        ring: 9 + i,
        out: 1,
        seed: 60 + i + 3 * side,
        own: -0.12,
        tint: [0.95, 0.95, 0.95],
      }),
    );
  }
  for (const { z, side } of PETS) {
    const v = (s - z) * SIX;
    if (v < 0) continue;
    const k = 0.2 * Math.exp(-v / 0.14) * Math.sin(v * 46);
    STUBS.forEach(([p, r], i) =>
      H.push({
        g: 'stub',
        p: p.map(([x, y, d], j) => [(side < 0 ? x : 641 - x) + side * 20 * k * j, y - 14 * k * j, d]),
        r: [r, r],
        kind: 0,
        ring: 9 + i,
        out: 1,
        seed: 80 + i + 3 * side,
        own: -0.12,
        tint: [1.05, 1.05, 1.05],
      }),
    );
  }
};

const strings = (s, W, got) => {
  if (s > THROWN + 2) return;
  const gone = E.in(norm(s, THROWN, THROWN + 2));
  for (const o of RING) {
    const g = got[o.i];
    if (!g) continue;
    const u = E.out(norm(s, BREAKS + 0.1, BREAKS + 0.9)),
      c = node(s, 0, 0);
    const e = g.stump,
      tugs = (s - o.shot) * SIX,
      m = tugs > 0 && tugs < 0.5 ? 7 * Math.exp(-tugs / 0.12) * Math.sin(tugs * 70) : 0;
    for (let k = 0; k < 4; k++) {
      const at = (z) => {
        const p = mix3(c, [e[0], e[1], WEB_Z + 4], z),
          n = [e[1] - c[1], c[0] - e[0]],
          d = Math.hypot(...n),
          w = m * Math.sin(Math.PI * z);
        return [p[0] + (n[0] / d) * w, p[1] + (n[1] / d) * w, p[2]];
      };
      const z0 = Math.max(gone, k / 4),
        z1 = Math.min(u, (k + 1) / 4);
      if (z1 > z0) W.push({ a: at(z0), b: at(z1), w: 2, c: PALE, u: [2.5 * z0, 2.5 * z1], seed: o.i });
    }
  }
};

export const HURT = RING.map((o) => ({ i: EYE.indexOf(o.eye), s0: o.shot + HITS, at: room(o.eye), side: o.side })).sort(
  (a, b) => a.s0 - b.s0,
);
const BLOODY = [1, 0.08, 0.05],
  SPARKS = HURT.flatMap((q) => [
    ...squares(q.s0, [q.at[0], q.at[1], q.at[2] + 50], q.i === 5 ? 26 : 20, {
      v: 1700,
      by: [-q.side * 260, -220, 380],
      c: [WHITE, WHITE, BLOODY, [0.62, 0.03, 0.03]],
      big: 3.4,
      seed: 520 + q.i,
      dot: 3 * pt(REST),
      T: [0.18, 0.55],
    }),
  ]),
  PETALS = HURT.flatMap((q) =>
    plucked(q.s0, [q.at[0], q.at[1], q.at[2] + 60], q.i === 5 ? 6 : 5, {
      seed: 31 + q.i,
      side: q.i > 3 ? (q.i > 4 ? 1 : -1) : -q.side,
    }),
  );

const HOLES = [
    [193, 130, 48, 40, 1],
    [448, 130, 48, 40, 1],
    [259, 194, 20, 33, 0.25],
    [382, 194, 20, 33, 0.25],
  ],
  holed = (p) => {
    const m = p.x > 320 ? 1 : 0;
    return p.n === 'socket' ? m : p.n === 'pit' || p.n === 'holder' ? 2 + m : -1;
  },
  when_ = (i) => HURT.find((q) => q.i === i).s0;

export const charred = (s, P) => {
  const more = [];
  for (const p of P) {
    const i = p.key === 1019 ? 4 : holed(p);
    if (i < 0 || s < when_(i)) continue;
    const v = (s - when_(i)) * SIX,
      hot = Math.exp(-v / 0.13),
      cold = 1 - Math.exp(-v / 0.3),
      burnt = { flip: p.flip, own: 3, tint: [0.03, 0.024, 0.026] };
    if (p.n !== 'pit') {
      p.tint =
        i < 2
          ? [1.15 + 2.4 * hot, lerp(1, 0.62, cold) + 0.5 * hot, lerp(1, 0.6, cold) + 0.2 * hot]
          : [lerp(1, 0.6, cold) + 2.4 * hot, lerp(1, 0.46, cold) + 0.5 * hot, lerp(1, 0.46, cold) + 0.2 * hot];
      p.own = Math.max(p.own || 0, 0.85 * hot, i < 2 ? 0.2 : 0);
    }
    if (i < 2) {
      p.s *= lerp(1, 0.77, cold);
      more.push({
        ...burnt,
        n: 'puff',
        of: 'ring',
        x: p.x,
        y: p.y + 1,
        z: p.z + 0.1,
        s: 0.415 * E.out(clamp(v / 0.12)),
        r: 1.3 * i + 0.4,
        gone: 0.26,
      });
    } else if (p.n === 'holder')
      more.push({
        ...burnt,
        n: 'pit',
        of: 'pit',
        x: p.x,
        y: p.y,
        z: p.z + 0.1,
        s: 0.7 * E.out(clamp(v / 0.12)),
        r: 0,
        gone: 0.16,
      });
    else if (i === 4)
      more.push({
        ...burnt,
        n: 'puff',
        x: p.x,
        y: p.y,
        z: p.z - 0.2,
        s: 0.42 * E.out(clamp(v / 0.12)),
        r: 0.9,
        gone: 0.52,
      });
  }
  P.push(...more);
};

const holeAt = (i, s, off) => {
    const [x, y, , , k] = HOLES[i],
      d = drawn(s, i % 2 ? 1 : -1),
      [a, b] = rodes(s, x + k * d[0], y + k * d[1]),
      o = off(s);
    return [2 * a + o[0], 2 * b - 120 + o[1], 4];
  },
  STILL = () => [0, 0],
  ALL = () => 1;

export const fumes = (t, off = STILL, left = ALL) =>
  HURT.filter((q) => q.i < 4 && since(t) >= q.s0 && left(q.i) > 0).flatMap(({ i, s0 }) => {
    const at = (z, h) => {
        const p = holeAt(i, since(z), off),
          r = HOLES[i];
        return [p[0] + r[2] * (h(6) - 0.5), p[1] + 0.5 * r[3] * (h(7) - 0.7), p[2]];
      },
      o = { from: when(s0), seed: 40 + 7 * i };
    return [
      ...(since(t) < s0 + 24
        ? plume(t, at, {
            ...o,
            to: when(s0 + 7),
            rate: 26,
            T: 1.1,
            up: 190,
            big: 0.62,
            k: 0.9 * left(i),
            c: [0.3, 0.285, 0.29],
            hot: 0.6,
            wide: 70,
          })
        : []),
      ...plume(
        t,
        (z, h) => {
          const p = at(z, h),
            q = holeAt(i, since(z), off);
          return [lerp(q[0], p[0], 0.35), p[1], p[2]];
        },
        {
          ...o,
          rate: 25,
          T: 2.1,
          up: 128,
          big: i < 2 ? 0.3 : 0.24,
          k: 0.62 * left(i),
          wide: 18,
          wind: [i % 2 ? 20 : -20, 0, 0],
        },
      ).map((q) => {
        const u = q.age / 2.1,
          g = lerp(0.45, 0.13, norm(u, 0.16, 0.42));
        return { ...q, c: [g, 0.97 * g, 1.02 * g], k: Math.min(0.95, q.k * (1 + 1.5 * u)) };
      }),
    ];
  });

export const embers = (s, off = STILL, left = ALL) =>
  HURT.filter((q) => q.i < 4 && s >= q.s0 && left(q.i) > 0.3).flatMap(({ i, s0 }) => {
    const per = 17 + 3 * i,
      n = Math.floor((s - s0) / per),
      L = [];
    for (const m of [n - 1, n]) {
      const h = (k) => hash(i * 31.7 + m * 7.3 + k * 1.9),
        z = s0 + per * (m + 0.15 + 0.6 * h(0));
      if (m < 0 || h(1) < 0.2 || z > s) continue;
      const p = holeAt(i, z, off);
      for (let j = 0; j < (h(2) < 0.55 ? 1 : 2); j++)
        L.push({
          s0: z + 0.5 * j,
          at: [p[0], p[1], p[2] + 40],
          v: [420 * (h(3 + j) - 0.5) * 6, -1900 - 900 * h(5 + j), 500],
          T: 0.42 + 0.3 * h(7 + j),
          s: 2.6 * pt(REST) * (j ? 1 : 1.5),
          c: h(9 + j) < 0.6 ? [0.66, 0.06, 0.03] : [0.66, 0.64, 0.62],
        });
    }
    return flown(L, s, SIX, 1100);
  });

const STITCHES = [
    [
      [222, 40],
      [322, 142],
      [262, 66],
    ],
    [
      [318, 140],
      [216, 38],
      [280, 112],
    ],
    [
      [238, 52],
      [306, 124],
      [200, 18],
    ],
    [
      [302, 128],
      [234, 56],
      [340, 162],
    ],
  ],
  SEWS = [62.6, 63.6, 64.6, 65.6],
  STITCH = 1.1,
  DARKER = [0.5, 0.25, 0.8];

export const sewn = (s, t, P, W, A, torn = () => -1) => {
  for (const p of P) {
    const i = p.n === 'holder' || p.n === 'socket' ? holed(p) : -1,
      v = torn(i);
    if (i < 0 || p.of || s < SEWS[i] || v > 0.14) continue;
    const [, , w, h] = HOLES[i],
      c = Math.cos(p.r || 0),
      n = Math.sin(p.r || 0),
      at = (a) => {
        const x = w * 1.06 * Math.cos(a * RAD),
          y = h * 1.06 * Math.sin(a * RAD);
        return [2 * (p.x + x * c - y * n), 2 * (p.y + x * n + y * c) - 120, i < 2 ? -12 : 2 * p.z + 6];
      };
    STITCHES[i].forEach(([a, b], j) => {
      const u = norm(s, SEWS[i] + 0.55 * j, SEWS[i] + 0.55 * j + STITCH),
        [q, e] = [at(a), at(b)];
      if (u <= 0) return;
      const o = { c: DARKER, w: 1, lit: 0.95, seed: i * 5 + j };
      if (v < 0) {
        W.push({ ...o, a: q, b: mix3(q, e, u), u: [0, 0.6 * u] });
        if (u < 1) {
          const m = mix3(q, e, u);
          A.push(runner([m[0], m[1], m[2] + 6], Math.atan2(e[1] - q[1], e[0] - q[0]), 34, Math.floor(t * 15 + j)));
        }
      } else {
        const k = 0.5 * (1 - E.out(clamp(v / 0.14)));
        W.push({ ...o, a: q, b: mix3(q, e, k), gone: [0, 0.7] }, { ...o, a: e, b: mix3(e, q, k), gone: [0, 0.7] });
      }
    });
  }
};

async function build(S) {
  const [him, deep, bloom, Q, fly, leaves] = await Promise.all([
      giant(S),
      abyss(S),
      petals(S, { order: 34 }),
      souls(S, { order: 40 }),
      friends(S, { n: 620, order: 24 }),
      petalfall(S, { n: 40, order: 23, low: L0.eye[1] + 700 }),
    ]),
    haze = smoke(S, { n: 340, order: 19.4 }),
    red = lines(S, { n: 96, order: 21 }),
    web = silk(S, { n: 3200, order: 20 }),
    stars = impacts(S, { n: 72 }),
    box = frame(S, { order: 36 }),
    life = lifebar(S),
    boss = bossbar(S),
    K2 = 2 * pt(BOXED),
    VIOLET = ink('purple'),
    said = [
      written(
        S,
        [
          ['> import ', WHITE],
          ['Web Trap', VIOLET],
          [' // from Muffet', [0.6, 0.6, 0.64]],
        ],
        K2,
        37,
        [9, 4, 15],
      ),
      written(
        S,
        [
          ['> ', WHITE],
          ['TIE HIM UP TIGHT!', WHITE],
        ],
        K2,
        37,
        [2, 7],
      ),
    ];
  box.p.fresh = fly.p.fresh = web.p.fresh = true;
  let tf = 0;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        l = lens(s),
        drum = drummed(s),
        tick = Math.floor(t * 30),
        here = heart(s),
        blow = BLOWS.findLast((q) => s >= q),
        hit = 0.7 * Math.exp(-((s - blow) * SIX) / 0.11),
        { h, look } = looks(...here),
        A = [],
        T = [],
        W = [],
        X = [],
        G3 = 3 * pt(FIGHT),
        shut = HURT.filter((q) => s >= q.s0).map((q) => q.i),
        hd = head(s),
        taken = TEETH.findLast(([z]) => s >= z),
        jerk = taken ? 1.5 * Math.exp(-Math.max(0, (s - taken[0]) * SIX - (taken[0] > 120 ? 0.14 : 0)) / 0.16) : 0;
      const how = (g, i, o) => {
        if (!WAS.bare(g, i, o)) return null;
        const side = o && o.side ? 1 : 0;
        if ((g === 'tv' || g === 'screen') && hd)
          return { dx: (hd.at[0] - TUBE[0]) / 2, dy: (hd.at[1] - TUBE[1]) / 2, dz: (hd.at[2] - TUBE[2]) / 2, dr: hd.r };
        if (s >= THROWN) return tied(s, shut, g, i, o);
        if (g === 'eye' && shut.includes(side)) return null;
        if (g === 'flip' && shut.includes(2 + side) && !/pit|holder/.test(o.n)) return null;
        if (g === 'jaw') return { dy: 8 * drum + (s >= BREAKS ? 6 : 0), dr: 0.05 * drum };
        return {};
      };
      const [P, H] = body(t, {
          how,
          wild: 1.3 + 0.8 * drum + 1.4 * jerk,
          jolt: [(hash(tick) - 0.5) * (10 * hit + 7 * jerk), 6 * drum + 5 * hit + 6 * jerk * (hash(tick + 9) - 0.5)],
          look,
          lid: (i) => (i === 19 && shut.includes(4) ? 0 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.06 ? 1 : 3),
        }),
        front = [];
      charred(s, P);
      torn(s, H);
      carried(s, P, H);

      const got = [];
      for (const o of [...FIRST, ...RING]) {
        if (s < o.shot + (o.held ? 200 : 9)) got[o.i] = gun(handAt(o, s), t, { P, H, lines: T, front });
      }

      if (s >= BREAKS) {
        strands(s, t, W, A);
        if (s >= THROWN) hangers(s, l, W, A);
        strings(s, W, got);

        {
          let d = [0, 0];
          for (const o of RING) {
            const v = (s - o.shot) * SIX,
              k = v < 0 ? E.in(norm(s, o.shot - 1.2, o.shot)) : Math.exp(-v / 0.09),
              a = Math.atan2(o.px[1] - HUB[1], o.px[0] - HUB[0]);
            d = [d[0] - 22 * k * Math.cos(a), d[1] - 22 * k * Math.sin(a)];
          }
          const own =
              s < THROWN ? { p: place(RESTING, HUB[0] + d[0], HUB[1] + d[1], WEB - 6), way: null } : mistress(s),
            k = E.outs(norm(s, BREAKS + 0.4, BREAKS + 1.8));
          if (k > 0.02) A.push(runner(own.p, own.way, 74 * k, Math.floor(t * (own.way === null ? 8 : 18))));
        }
      }

      if (hd) {
        const c = hd.at,
          back = [c[0] / 2, (c[1] + 120) / 2, c[2] / 2 - 14],
          root = [320, 96, -34];
        if (hd.k > 0.02)
          H.push({
            p: [
              root,
              [mixed(root[0], back[0], 0.2), root[1] + 60, lerp(root[2], back[2], 0.36)],
              [mixed(root[0], back[0], 0.8), back[1] + 46 * hd.k, lerp(root[2], back[2], 0.72)],
              back,
            ],
            r: [17, 15],
            kind: 0,
            ring: 13,
            out: 1,
            seed: 71,
          });
      }
      for (const o of LUNGES) {
        const w = s - (o.s0 - 0.8 - o.pre);
        if (w < 0 || s >= o.s0 - 0.7) continue;
        const q = place(l, ...o.px, WEB);
        for (const k of [-1, 1])
          T.push({
            a: [TUBE[0] + 112 * k, TUBE[1] + 20, 8],
            b: [q[0] + 112 * k, q[1] + 40, q[2]],
            w: 3.2,
            c: warned(w * SIX + (k + 1) / 120),
            g: 0.95,
          });
      }

      for (const b of BAKED) {
        if (s < b.s0 || s >= b.s0 + b.T) continue;
        const turn = (z) => drawing(when(z) - when(0)) * 0.8 * (Math.PI / 4) * b.turn,
          was = (i) => {
            const z = s - (i * DRAWING) / SIX;
            return z < b.s0 || (s >= b.z && z < b.z) ? null : [...along(b, z), turn(z)];
          },
          p = along(b, s),
          q = {
            k: 'crois0',
            m: 'sweet',
            x: p[0],
            y: p[1],
            z: p[2],
            s: 3.4 * 1.5 * pt(FIGHT),
            r: turn(s),
            flash: s >= b.z && (s - b.z) * SIX < 2 * DRAWING ? 1 : 0,
          };
        A.push(...echoes(q, was, TRAIL, l.eye), q);
        X.push({
          at: [b.h[0], b.h[1], b.h[2] + 30],
          r: 150 * pt(WEB),
          age: (s - b.z) * SIX,
          c: HERS,
          dot: 3 * pt(WEB),
          rays: 11,
          turn: hash(b.z),
          seed: b.z,
        });
      }

      for (const p of PETS) {
        if (s < p.z - 4.6 || s > p.z + 6.4) continue;
        const at = (z) => {
            const q = petAt(p, z),
              a = place(l, q[0], q[1], PETFAR);
            return [...a, q[2] * p.side];
          },
          a = at(s),
          wide = s > p.z - 3.4 && s < p.z - 0.25,
          n = s < p.z ? -1 : drawing((s - p.z) * SIX),
          fast = s < p.z - 2.6 || s > p.z + 1.4,
          q = {
            k: wide ? 'pet1' : 'pet0',
            m: 'sweet',
            low: 76,
            x: a[0],
            y: a[1],
            z: a[2],
            s: 4.2 * pt(PETFAR),
            sx: -p.side < 0 ? 1 : -1,
            r: a[3],
            flash: n === 0 ? 1 : n === 1 ? 2 : 0,
          };
        if (fast) A.push(...echoes(q, (i) => at(s - (i * DRAWING) / SIX), TRAIL, l.eye));
        A.push(q);
        X.push({
          at: place(l, p.at[0] - p.side * 96, p.at[1] - 6, PETFAR - 60),
          r: 190 * pt(PETFAR),
          age: (s - p.z) * SIX,
          c: HERS,
          dot: 4.2 * pt(PETFAR),
          rays: 15,
          turn: 0.13 * p.side,
          seed: p.z,
        });
      }
      if (s >= BREAKS)
        X.push(
          {
            at: place(l, ...HUB, FIGHT + 10),
            r: 230 * pt(FIGHT),
            age: (s - BREAKS) * SIX,
            c: HERS,
            dot: G3,
            rays: 16,
            seed: 3,
          },
          ...glints(s),
        );
      A.push(...flown([...CRUMBS, ...BITTEN, ...SHARDS, ...SPARKS], s, SIX), ...embers(s));
      sewn(s, t, P, W, A);
      haze.set(fumes(t));
      leaves.set(PETALS, (b) => (s - b.s0) * SIX);
      for (const q of HURT) {
        const v = (s - q.s0) * SIX;
        if (v < 0 || v > 0.4) continue;
        X.push({
          at: [q.at[0], q.at[1], q.at[2] + 70],
          r: (q.i === 5 ? 120 : 92) * pt(REST),
          age: v,
          c: BLOODY,
          dot: 3 * pt(REST),
          rays: 9,
          turn: hash(q.i),
          seed: 60 + q.i,
        });
        front.push([q.at[0] / 2, (q.at[1] + 120) / 2, 90, 2.6 * Math.exp(-v / 0.07), [1, 0.42, 0.26], 130]);
      }
      const face =
          (shut.includes(5) && s < 65.6) || TEETH.some(([z]) => s >= z && s < z + 2.4)
            ? FACE.f_hurt0
            : s < 4
              ? FACE.f_side0
              : s > 109
                ? sweats(t)
                : 61 + (Math.floor(t * 9) % 6),
        L_ = lamps(t, h, { drum, hit, face, late: face });
      if (hd && hd.k > 0.05)
        front.push([
          hd.at[0] / 2 - 40,
          (hd.at[1] + 120) / 2 - 60,
          hd.at[2] / 2 + 190,
          2.6 * hd.k,
          [1, 0.97, 0.92],
          260,
        ]);
      L_.front = [...L_.front, ...front.sort((a, b) => b[3] - a[3])].slice(0, 4);
      him.set(
        P,
        H.filter((h) => !(h.out < 0.003)),
        L_,
      );
      red.set(T);
      web.set(W);
      fly.set(A);
      stars.set(X);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        two = E.outs(norm(s, 24.5, 26)) * (1 - E.io(norm(s, 64, 67))),
        B = { ...HERE, w: lerp(HERE.w, 318, two), h: lerp(HERE.h, 45, two) };
      B.y = 675 - B.h;
      const C = place(l, B.x, B.y, BOXED),
        G = pt(BOXED),
        blow = BLOWS.findLast((q) => s >= q);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      if (blow > 0) c.y += (blow === BREAKS ? 11 : 6) * kick((s - blow) * SIX, 0.2, 0.55);
      him.shut(u);
      fly.shut(u);
      leaves.shut(u);
      haze.show();
      stars.show();
      red.show();
      web.show();
      deep.set({ red: 0.62, at: [640, 420], time: t, breath: 1, stars: 0, rings: 0.3 * t, full: 0.5 });
      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => petalOf(i, s, l)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);
      box.set({ x: C[0], y: C[1], z: C[2], w: B.w * G, h: B.h * G, dot: 1.5, line: 4 });
      box.show();
      life.show(1);
      boss.show(t);
      {
        const x = C[0] - (B.w - 20) * G,
          cut = Math.max(0, Math.floor((s - 58) * 9)),
          n = [Math.min(28, 1 + Math.floor((s - TYPES[0]) * 2.0)), Math.min(9, 1 + Math.floor((s - TYPES[1]) * 1.4))],
          y = [lerp(0, -19 * G, two), 21 * G];
        said[0].show(s < TYPES[0] ? 0 : Math.max(0, n[0] - Math.max(0, cut - 9)), x, C[1] + y[0], C[2] + 1);
        said[1].show(s < TYPES[1] ? 0 : Math.max(0, n[1] - cut), x, C[1] + y[1], C[2] + 1);
      }
    },
  };
}
const mixed = lerp,
  WEB_Z = L0.eye[2] - WEB,
  BLOWS = [
    0,
    ...FIRST.map((o) => o.shot),
    ENTER,
    BREAKS,
    ...RING.map((o) => o.shot + 1.4),
    ...LUNGES.flatMap((o) => [o.s0, ...o.hits.map((q) => q[0]), o.out]),
    98.2,
    ...PULLS,
    ...CHOPS.map((q) => q[0]),
    ...TEETH.map((q) => q[0]),
  ].sort((a, b) => a - b);
export const F1C = [{ id: 'f1c', name: '终局 · 网', t0: when(0), t1: when(END), build }];
