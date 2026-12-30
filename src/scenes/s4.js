import { E, bar as B, SIX, clamp, lerp, norm, sstep, hash, last, kick, spring, springs } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { abyss } from '../ui/abyss.js';
import { body, EYES } from '../ui/body.js';
import { sprite, text, typing, shown, SOUL, spread } from '../ui/pix.js';
import { SHOTS } from '../data/shots.js';
import { PAUSE, TAPE } from '../ui/light.js';
import { flicker } from '../ui/hurt.js';
import { sheet, drawn, grasp } from '../ui/crumple.js';
import {
  type,
  letter,
  word,
  slab,
  button,
  dots,
  from,
  stand,
  seenAt,
  LINE,
  WIDE as EM,
  HIGH,
  STEP as WIDE,
  DOT,
} from '../ui/type.js';
import { LIFE as BEFORE } from './m4.js';
import { LAST } from './a4.js';

export const START = B(133),
  when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

export const UP = 4,
  RUNS = 4.6,
  FIRST = 16,
  HOPE = 64,
  STRUCK = 72,
  THROUGH = 120,
  CATCH = 128,
  BRAKE = 137,
  HELP = 148,
  SNOW = 192,
  END = 208;
export const HEALS = [153, 155.4, 157.4, 159, 160.3, 161.4, 162.3, 163, 163.6, 164.2, 164.2, 164.2],
  FULL = 166;

const PACE = [
    [0, 0],
    [RUNS, 0],
    [8.6, 118],
    [53, 118],
    [58, 56],
    [HOPE, 36],
    [68, 36],
    [69.5, 100],
    [STRUCK, 118],
    [112, 118],
    [114, 132],
    [CATCH, 132],
    [CATCH + 0.001, 0],
  ],
  at_ = (L, s) => {
    if (s <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++)
      if (s < L[i][0]) return lerp(L[i - 1][1], L[i][1], (s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
    return L.at(-1)[1];
  };
export const pace = (s) => at_(PACE, s);
const RAN = (() => {
  const a = [0];
  for (let i = 1; i <= CATCH * 32; i++) a.push(a[i - 1] + pace((i - 0.5) / 32) / 32);
  return a;
})();
export const ran = (s) => {
  const u = clamp(s, 0, CATCH) * 32,
    i = Math.min(CATCH * 32 - 1, Math.floor(u));
  return lerp(RAN[i], RAN[i + 1], u - i);
};

export const GOAL = 116,
  ALONG = 34,
  ACROSS = 2.6,
  WAY = [
    [0, 0, 0],
    [21.3, 0, 0],
    [23.9, 0, -1],
    [28.8, 0, -1],
    [31.4, 0, 0],
    [33.0, 0, 0],
    [35.6, 0, 1],
    [41.2, 0, 1],
    [43.8, 0, 0],
    [45.4, 0, 0],
    [48.0, 0, -1],
    [48.9, 0, -1],
    [51.5, 0, 0],

    [59.2, 0, 0],
    [61.8, 88, 0],
    [68.1, 88, 0],
    [STRUCK, -44.6, 0],
    [74.4, -170, 1],

    [77.8, -170, 1],
    [80.4, -82, 0],
    [82.0, -82, 0],
    [84.6, -82, -1],
    [85.7, -82, -1],
    [88.3, -82, 0],

    [89.4, -82, 0],
    [92.0, 6, -1],
    [92.7, 30, -1],
    [95.3, 118, 0],
    [97.6, 118, 0],
    [100.2, 30, 1],
    [100.8, 30, 1],
    [103.4, -58, 0],

    [111.3, -58, 0],
    [113.7, 24, 0],
    [117.3, 24, 0],
    [THROUGH, GOAL, 0],
    [THROUGH + 0.85, GOAL, 0],
    [THROUGH + 1.9, 32, 0],
    [125.5, 32, 0],
    [CATCH, GOAL, 0],

    [170.4, GOAL, 0],
    [173.9, GOAL + 119, 0],
    [SNOW, GOAL - 496, 0],
  ];
export const REST = 19,
  DEEP = 20;
const walk = (s) => {
  const i = WAY.findLastIndex((q) => s >= q[0]);
  if (i < 0) return WAY[0].slice(1);
  if (i >= WAY.length - 1) return WAY.at(-1).slice(1);
  const [a, x, y] = WAY[i],
    [b, u, v] = WAY[i + 1],
    k = (s - a) / (b - a);
  return [lerp(x, u, k), lerp(y, v, k)];
};
export const heart = (s) => {
  let x = 0,
    y = 0;
  for (let i = -2; i <= 2; i++) {
    const p = walk(s + i * 0.1);
    x += p[0] / 5;
    y += p[1] / 5;
  }
  const f = norm(s, STRUCK, 74.4),
    hop = norm(s, CATCH - 1.9, CATCH);
  return [
    x,
    y * LINE,
    REST +
      4 * 86 * f * (1 - f) +
      (s >= FULL
        ? DEEP * Math.max(0, 1 - ((s - FULL) / 1.6) ** 2) +
          9 * Math.abs(Math.sin(Math.PI * norm(s, FULL + 1.6, FULL + 2.8)))
        : s >= CATCH
          ? DEEP
          : DEEP * hop + 4 * 34 * hop * (1 - hop)),
  ];
};

const RUN = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.44 - BRAKE,
  speed = (s) => (s < BRAKE || s >= HELP ? 1 : at_(RUN, clamp((s - BRAKE) / HELD)));
const TAPED = (() => {
  const a = [0];
  for (let i = 1; i <= 240; i++)
    a.push(a[i - 1] + (speed(BRAKE + ((i - 0.5) / 240) * (HELP - BRAKE)) * (HELP - BRAKE)) / 240);
  return a;
})();
export const taped = (s) => {
    if (s < BRAKE) return s;
    const u = norm(s, BRAKE, HELP) * 240,
      i = Math.min(239, Math.floor(u));
    return BRAKE + lerp(TAPED[i], TAPED[i + 1], u - i) + Math.max(0, s - HELP);
  },
  slowed = (s) => 1 - speed(s);

const PASS = { [STRUCK]: 103, 80: -37.5, 84: 10.5, 88: -29.5 };

export const EDITS = [
  ['LIGHT', 'FIGHT', 0, STRUCK, 64, 65.3, 67.2, 68],
  ['WARM', 'HARM', 1, 80, 75.3, 76, 76.9, 77.2],
  ['PLAY', 'SLAY', 0, 84, 79.6, 80.2, 81, 81.3],
  ['MATE', 'HATE', -1, 88, 83.7, 84.3, 85, 85.3],
].map(([was, now, line, hit, a, b, c, d]) => ({ was, now, line, hit, a, b, c, d, at: ran(hit) + PASS[hit] }));

export const ACTS = [
  [-1, 94, 290],
  [1, 100, 498],
  [0, CATCH, GOAL + 76],
].map(([line, s, x]) => ({ line, s, at: ran(s) + x }));

export const WIPES = [
  [
    [90.4, -1100],
    [91.3, -560],
    [94.0, -20],
    [94.9, 150],
    [95.6, 420],
    [97.2, 3400],
  ],
  [
    [98.2, 3400],
    [100.2, 467],
    [102.4, 100],
    [103.4, -75],
    [105.0, -1500],
  ],
];

export const CHASE = [
    [105.6, -1400],
    [110, -430],
    [113, -230],
    [116.2, -78],
    [118, -40],
    [121.7, -6],
    [123.4, -2],
    [CATCH, -188],
  ],
  EDGE = -430;
const wiped = (s) => (s < WIPES[0][0][0] ? -1e6 : s > WIPES[0].at(-1)[0] ? 1e6 : at_(WIPES[0], s)),
  wiping = (s) => (s < WIPES[1][0][0] ? 1e6 : s > WIPES[1].at(-1)[0] ? -1e6 : at_(WIPES[1], s)),
  chase = (s) => (s < CHASE[0][0] ? -1e6 : at_(CHASE, s));

const pen = (q, s) =>
  s < q.a + 0.35 ? 1 : s < q.b ? 1 - norm(s, q.a + 0.35, q.b) : s < q.b + 0.35 ? 0 : norm(s, q.b + 0.35, q.c);

export const PENNED = 0.62,
  WRITTEN = [
    [-3, '█ CARRIED █████ TO THE VILLAGE.'],
    [-2, 'THEY SCREAMED: ███████! ██████!'],
    [-1, '███████████. THEY KILLED ██.'],
    [0, 'I HATE THEM'],
  ],
  CREED = 'KILL OR BE KILLED. ';

export const WAYS = {
  16: [0, ['SCREAMS', -101], ['MONSTER', 101]],
  20: [0, ['KILLER', -73], ['BLOWS', 30]],
  24: [-1, ['WOUNDED', 101], ["DIDN'T ██", 0]],
  28: [-1, ['████', 0], ['DUST', 0]],
  32: [0, ['HUMANS', 40], ['LIAR', -17]],
  36: [1, ['BLOOD', 0], ['DEBT', 17]],
  40: [1, ['SLAUGHTER', 0], ['GRAVES', -30]],
  44: [0, ['KILL', -17], ['KILLED', 73]],
  48: [-1, ['WRATH', 45], ['DESERVED', 60]],
  52: [0, ['KILL ALL', 130], ['HUMANS', 73]],
};
const WORDS = (() => {
  const L = [],
    put = (w, line, at, o = {}) => L.push({ w, line, at, ...o }),
    begins = (w, line, x, o = {}) => put(w, line, x + ((w.length - 1) / 2) * WIDE * (o.small ?? 1), o),
    LEFT = EDGE + 14;
  for (const [k, [free, ...two]] of Object.entries(WAYS))
    [-1, 0, 1]
      .filter((j) => j !== free)
      .forEach((j, i) => put(two[i][0], j, ran(+k) + 24 * i + two[i][1], { beat: +k }));
  for (const [line, w] of WRITTEN) begins(w, line, LEFT, { small: PENNED });

  for (let r = 3; r <= 7; r++)
    for (
      let i = 0, n = CREED.length, from = r === 3 ? 22 : 0, w = CREED.slice((r * 7) % n) + CREED.slice(0, (r * 7) % n);
      i < 13;
      i++
    )
      begins(w, -r, LEFT + (from + n * i) * WIDE, { far: r });
  return L;
})();
export { WORDS };

export const RING = [
  ['DREAD', 'DREAM', -2, -190, 1, 130.2],
  ['BLOOD', 'BLOOM', -2, 330, 1, 131.0],
  ['FIGHT', 'LIGHT', 2, -70, -1, 131.6],
  ['SLAY', 'PLAY', 2, 230, 1, 132.2],
  ['HARM', 'WARM', -1, -194, -1, 132.8],
  ['HOLE', 'HOME', -1, 76, 1, 133.4],
  ['CAGE', 'CARE', -1, 346, 1, 134.0],
  ['HATE', 'MATE', 1, -194, -1, 134.6],
  ['HELL', 'HELP', 1, 76, 1, 135.1],
  ['LOSE', 'LOVE', 1, 346, 1, 135.6],
  ['FLEE', 'FREE', 0, -172, -1, 139.5],
  ['SCAR', 'STAR', 0, 324, 1, 139.55],
].map(([bad, good, line, x, side, at]) => ({
  bad,
  good,
  line,
  x,
  side,
  at,
  turns: [...bad].findIndex((c, i) => c !== [...good][i]),
}));

export const TURNED = RING.map((q, i) => [i, Math.hypot(q.x - 76, q.line * 170)])
  .sort((a, b) => a[1] - b[1])
  .reduce((o, [i], n) => ((o[i] = HELP + 0.5 + 0.27 * n), o), []);

const LOVE = [
  'LIGHT',
  'BLOOM',
  'HOME',
  'HUGS',
  'CHILD',
  'DREAM',
  'WARM',
  'GIFT',
  'MERCY',
  'SMILE',
  'KIND',
  'SAVE',
  'LIFE',
  'TRUST',
  'MATE',
  'HOPE',
];
export const CITY = [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4].flatMap((r) =>
  Array.from({ length: 10 }, (_, i) => {
    const x = GOAL + 76 + (i - 4.5) * 336 + 90 * (hash(r * 7.3) - 0.5) + 30 * (hash(i * 3.1 + r) - 0.5),
      y = r * LINE;
    return {
      w: LOVE[Math.floor(hash(r * 11.9 + i * 5.7) * LOVE.length)],
      x,
      y,
      s: FULL + Math.hypot(x - GOAL, y) / 190,
    };
  }),
);

export const TAKEN = [
  'FREE',
  'STAR',
  'HOME',
  'HELP',
  'WARM',
  'CARE',
  'MATE',
  'LOVE',
  'PLAY',
  'DREAM',
  'BLOOM',
  'LIGHT',
].map((w, i) => [RING.findIndex((q) => q.good === w), HEALS[i]]);

const GREEN = [0.018, 0.3, 0.07],
  LEAF = [0.13, 0.5, 0.19],
  RED = [0.8, 0.012, 0.025],
  PLUM = [0.66, 0.033, 0.69],
  BLACK = [0.01, 0.007, 0.016],
  WALL = [0.3, 0.235, 0.48],
  mixed = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)),
  about = (ax, a) => {
    const l = Math.hypot(...ax),
      k = Math.sin(a / 2) / l;
    return [ax[0] * k, ax[1] * k, ax[2] * k, Math.cos(a / 2)];
  };

export const tall = (s) => (s < UP ? 1.2 : lerp(1.2, DEEP, spring((s - UP) * SIX, 0.26, 0.42)));

export const BROKEN = [
    ['DE', THROUGH, GOAL + 63.05],
    ['AD', THROUGH + 0.85, GOAL + 175.25],
  ].map(([w, s, x]) => ({ w, s, at: ran(THROUGH) + x })),
  PAIR = (i) => (i - 0.5) * 56.1;

const HEAVY_ = 2600,
  flown = (d, w) => {
    const T = (d.v[2] + Math.sqrt(d.v[2] * d.v[2] + 2 * HEAVY_ * (d.z - 4))) / HEAVY_,
      f = Math.min(w, T),
      g = f + (w > T ? 0.45 * 0.11 * (1 - Math.exp(-(w - T) / 0.11)) : 0),
      go = w < T ? 1 : 0.45 * Math.exp(-(w - T) / 0.11);
    return {
      c: [d.a + d.v[0] * g, d.b + d.v[1] * g, Math.max(4, d.z + d.v[2] * f - 0.5 * HEAVY_ * f * f)],
      f,
      v: [d.v[0] * go, d.v[1] * go, w < T ? d.v[2] - HEAVY_ * w : 0],
    };
  };
const DUST = new Map(),
  dust = (q) => {
    if (DUST.has(q)) return DUST.get(q);
    const seen = Array.from({ length: 70 }, (_, i) => {
      const u = 0.004 + 0.008 * i,
        s = q.s + u / SIX,
        v = view(s),
        h = heart(s);
      return { u, v, h: [h[0] - q.at + ran(s), h[1], h[2]] };
    });
    DUST.set(
      q,
      [...q.w]
        .flatMap((c, j) => dots(c).map(([a, b]) => [a + PAIR(j), b]))
        .flatMap(([a, b], i) =>
          [0, 1].map((n) => {
            const fast = pace(q.s) / SIX,
              off = Math.abs(b),
              near = Math.exp(-off / 46),
              late = (a + 49) / fast + Math.max(0, off - 16) / 4200;
            let best = null;
            for (let k = 0; k < 160; k++) {
              const r = (j) => hash(i * 7.3 + n * 3.7 + q.s * 3.1 + k * 0.83 + j),
                more = 1 + k / 90,
                d = {
                  a,
                  b,
                  z: 5 + 10 * n,
                  late,
                  v: [
                    fast * (0.2 + 0.75 * near * (0.6 + 0.6 * r(1))),
                    ((b || r(9) - 0.5) < 0 ? -1 : 1) * (110 + 520 * r(2)) * (0.5 + 0.7 * near) * more + 2.2 * b,
                    ((240 + 760 * r(3)) * (0.55 + 0.6 * near) + 190 * n) / more,
                  ],
                  ax: [r(6) - 0.5, r(7) - 0.5, 0.7 * r(8)],
                  w: (r(4) < 0.5 ? -1 : 1) * (7 + 13 * r(5)),
                };
              let in_ = 0;
              for (const { u, v, h } of seen) {
                if (u < late + 0.004) continue;
                const c = flown(d, u - late).c,
                  p = [c[0] - h[0], c[1] - h[1], c[2] - h[2]],
                  [X, Y, Z] = [v.r, v.d, v.o].map((e) => e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
                if (Z > -9 && Math.hypot(X, Y) < 25) in_++;
              }
              if (!best || in_ < best[0]) best = [in_, d];
              if (!in_) break;
            }
            return best[1];
          }),
        ),
    );
    return DUST.get(q);
  };

const broken = (q, s, V) => {
  const u = (s - q.s) * SIX,
    x0 = q.at - ran(s);
  return dust(q).map((d) => {
    const w = u - d.late;
    if (w <= 0) return slab([x0 + d.a, d.b, d.z], [DOT[0], DOT[1], 10], { v: V });
    const p = flown(d, w);
    return slab([x0 + p.c[0], p.c[1], p.c[2]], [DOT[0], DOT[1], 9], {
      q: about(d.ax, d.w * p.f),
      v: [V[0] + p.v[0], p.v[1], p.v[2]],
    });
  });
};

export function red(s) {
  const X = ran(s),
    L = [],
    flat = (x) => L.push({ x, y: 0, wide: 5200, h: 2.2 }),
    bar = (x, y, up = 1) => L.push({ x, y, wide: 114, h: 60 * up }),
    first = EDITS[0],
    at = (q, k) => q.at - X - ((q.now.length - 1) / 2) * WIDE + (k - 0.5) * EM;
  if (s < 62) {
    if (s < 1.7 || s >= 2.8) flat(EDGE - X);
    return L;
  }
  if (s < first.a) {
    flat(lerp(-1500, at(first, 1), E.in(norm(s, 62, first.a)) ** 0.8));
    return L;
  }
  if (s < WIPES[0][0][0]) {
    const i = EDITS.findLastIndex((q) => s >= q.a),
      q = EDITS[i],
      n = EDITS[i + 1],
      end = q.c + 0.45,
      k = n ? E.io(norm(s, end, n.a)) : 0,
      x = lerp(at(q, pen(q, s)), n ? at(n, 1) : 0, k),
      y = lerp(q.line, n ? n.line : 0, k) * LINE;
    flat(x);
    if (x > -900) bar(x, y, n || s < end + 1 ? 1 : 1 - norm(s, end + 1, end + 2));
    return L;
  }
  if (s < 97.7) L.push({ x: wiped(s), y: -60 - 1300, wide: 2600, h: 60 });
  else if (s < CHASE[0][0]) L.push({ x: wiping(s), y: 60 + 1300, wide: 2600, h: 60 });
  else if (s < HELP) L.push({ x: chase(s), y: 0, wide: 5200, h: 60 });
  return L.filter((q) => Math.abs(q.x) < 1e5);
}

export const lines = (s) => {
  if (s < HELP) return { lines: [wiped(s), chase(s), -1e6], ends: [1e6, 1e6, wiping(s)] };
  const k = (i) => 4200 * E.in(norm(s, HELP + 1 + i, HELP + 9 + i));
  const m = GOAL + 76;
  return { lines: [m - k(1.5), m - k(0), m - k(1.5)], ends: [m + k(1.5), m + k(0), m + k(1.5)] };
};

export function pieces(s, view, { bright = 1, ours = true } = {}) {
  const X = ran(s),
    v = [-pace(s) / SIX, 0, 0],
    h = tall(s),
    L = [],
    up = wiped(s),
    low = wiping(s),
    after = chase(s),
    here = heart(s),
    faint = 0.62 + 0.16 * norm(s, 116, 126),
    print = (l) => ({
      ...l,
      c: [l.c[0], l.c[1], 0.3],
      z: [l.z[0], l.z[1], 0.6],
      ink: [faint, faint, faint * 1.02],
      metal: [faint, faint, faint],
      own: 0.25,
    });

  const quick = sstep(pace(s), 58, 112),
    paled = [0, 1, 2, 3, 4, 5, 6, 7].map((r) => {
      const k = quick * clamp(0.72 + 0.2 * (r - 3));
      return r < 3
        ? null
        : { ink: mixed(BLACK, [0.73, 0.7, 0.83], k), metal: mixed(WALL, [0.79, 0.77, 0.89], k), pale: k };
    });
  for (const q of WORDS) {
    const x = q.at - X;
    if (x < -1300 || x > (q.far ? 3600 : 3300)) continue;
    for (const l of word(q.w, x, q.line * LINE, {
      h,
      v,
      ...(q.small ? { em: HIGH * q.small } : null),
      ...(q.far ? paled[q.far] : null),
    })) {
      const from = q.line < 0 ? up - l.c[0] : q.line === 0 ? after - l.c[0] : -1e4,
        to = q.line > 0 ? low - l.c[0] : 1e4;
      if (from > 30 || to < -30) {
        if (s < 126) L.push(print(l));
        continue;
      }
      if (from > -30) Object.assign(l, { from, hot: 1 });
      if (to < 30) Object.assign(l, { to, hot: 1 });
      L.push(l);
    }
  }

  for (const q of EDITS) {
    const x = q.at - X;
    if (x < -1300 || x > 3300 || s < q.a - 34) continue;
    const [a, ...rest] = [...q.was],
      n = [...q.now][0],
      x1 = x - (rest.length / 2) * WIDE,
      k = norm(s, q.d - 0.4, q.d + 0.25),
      hard = s >= q.d ? spring((s - q.d) * SIX, 0.2, 0.34) : 0,
      H = DEEP * (1 + 0.42 * hard),
      p = (pen(q, s) - 0.5) * EM,
      y = q.line * LINE,
      green = { ink: GREEN, own: 0.3, metal: LEAF, v };
    if (s < q.b) L.push(letter(a, x1, y, { h: DEEP, ...green, ...(s >= q.a + 0.35 ? { to: p, hot: 1 } : {}) }));
    else if (s >= q.b + 0.35) L.push(letter(n, x1, y, { h: H, v, ...(s < q.c ? { to: p, hot: 1 } : {}) }));
    rest.forEach((b, i) =>
      L.push(
        letter(b, x1 + (i + 1) * WIDE, y, {
          h: H,
          v,
          ink: mixed(GREEN, BLACK, k),
          own: 0.3 * (1 - k),
          metal: mixed(LEAF, WALL, k),
        }),
      ),
    );
  }

  for (const [i, q] of ACTS.entries()) {
    const x = q.at - X;
    if (x > 3300 || x < -1300) continue;
    let a = x - 110,
      b = x + 110;
    if (q.line < 0) a = Math.max(a, up);
    if (q.line > 0) b = Math.min(b, low);
    if (b - a < 1) continue;
    const lit = i === 2 && s >= CATCH,
      sunk =
        i === 2 && s >= CATCH
          ? 12 * spring((s - CATCH) * SIX, 0.12, 0.6) -
            (s >= HELP ? 12 * spring((s - HELP) * SIX, 0.22, 0.4) : 0) +
            DEEP * norm(s, FULL, FULL + 1.6) ** 2
          : 0,
      p = button((a + b) / 2, q.line * LINE, { h: DEEP, lit, sunk, v });
    p.z[0] = b - a;
    p.ink = [110 + (a - x + 110) / 2, p.ink[1], (b - a) / 2];
    if (i !== 2 || s < FULL + 1.6) L.push(p);
  }

  for (const q of BROKEN) {
    const x = q.at - X;
    if (s < 104 || x > 3300 || x < -1500 || s > CATCH + 6) continue;
    if (s < q.s) [...q.w].forEach((c, i) => L.push(letter(c, x + PAIR(i), 0, { v })));
    else L.push(...broken(q, s, v));
  }

  if (s >= CATCH - 6)
    RING.forEach((q, i) => {
      const w = Math.min(taped(s), taped(HELP - 0.01)),
        x = GOAL + q.x + q.side * 190 * Math.max(0, q.at - w) + ran(CATCH) - X,
        y = q.line * LINE,
        moving = (s < HELP && w < q.at ? (-q.side * 190 * (1 - slowed(s))) / SIX : 0) + v[0],
        k = norm(s, TURNED[i], TURNED[i] + 1.5),
        good = k >= 0.5,
        tk = TAKEN.find((z) => z[0] === i),
        f = tk ? norm(s, tk[1] - 2.6, tk[1]) ** 2.1 : 0;
      if (x > 3300 || x < -1500 || f >= 1) return;
      const lock = s >= CATCH && w >= q.at ? 7 * kick((w - q.at) * SIX, 0.13, 0.3) : 0;
      [...(good ? q.good : q.bad)].forEach((c, j) => {
        const mine = j === q.turns,
          dx = (j - (q.bad.length - 1) / 2) * WIDE,
          a = mine ? (good ? (k - 1) * Math.PI : k * Math.PI) : 0,
          hop = mine ? 46 * Math.sin(Math.PI * k) : 16 * Math.sin(Math.PI * k),
          size = 1 - 0.8 * f,
          p = [x + dx, y, 0],
          c0 = [here[0] - 20 * view.o[0] + dx * size, here[1] - 20 * view.o[1], here[2] - 20 * view.o[2]],
          l = letter(c, 0, 0, {
            em: HIGH * size,
            h: DEEP * size,
            v: [moving, 0, 0],
            ...(good ? { ink: GREEN, own: 0.32, metal: LEAF } : {}),
          });
        l.c = [
          lerp(p[0], c0[0], f),
          lerp(p[1], c0[1], f),
          (DEEP * size) / 2 + lerp(0, c0[2], f) + 150 * Math.sin(Math.PI * f) * (1 - f) + hop + Math.max(0, lock),
        ];
        if (a) l.q = about([1, 0, 0], a);
        L.push(l);
      });
    });

  if (s >= FULL)
    for (const q of CITY) {
      const u = (s - q.s) * SIX;
      if (u <= 0) continue;
      const h = lerp(1.2, DEEP, spring(u, 0.24, 0.42));
      for (const l of word(q.w, q.x, q.y, { h, ink: GREEN, own: 0.32, metal: LEAF, white: 0.9 * Math.exp(-u / 0.09) }))
        L.push(l);
    }

  for (const q of red(s))
    L.push(slab([q.x, q.y, q.h / 2], [q.h > 4 ? 9 : 5, q.wide, q.h], { ink: RED, metal: RED, own: 0.62 }));
  if (!ours) return L;
  const e = heart(s + 0.1),
    w = [0, 1, 2].map((i) => (e[i] - here[i]) / (0.1 * SIX));
  L.push(
    letter('♥', 0, 0, {
      em: 32,
      h: 9,
      ink: PLUM.map((c) => c * bright),
      metal: PLUM.map((c) => c * 0.55 * bright),
      own: 0.86,
      q: stand(view.r, view.d, view.o),
      v: Math.abs(s - CATCH) < 0.12 ? [0, 0, 0] : w,
    }),
  );
  L.at(-1).c = here;
  return L;
}

const VIEW = springs(
    [
      [0, [90, 90, 100, -64, 0, 1, 12]],
      [4, [80, 50, 150, -20, 6, 1, 38], 0.66, 1],
      [56, [83, 53, 230, -10, 6, 1.12, 36], 1.1, 1],
      [STRUCK, [76, 46, 170, -20, 6, 1, 42], 0.3, 0.8],
      [89, [80, 54, 200, -10, 6, 0.9, 40], 0.9, 1],
      [104, [64, 36, 200, 0, 8, 1.08, 48], 1.0, 1],
      [CATCH, [79, 52, GOAL + 76, -10, 6, 1, 38], 0.45, 0.9],
      [BRAKE, [84, 58, GOAL + 76, -6, 6, 1.12, 34], 0.9, 1],
      [HELP, [88, 66, GOAL + 76, -14, 0, 0.94, 32], 1.0, 1],
      [FULL - 0.4, [76, 50, GOAL + 150, -30, 6, 0.76, 42], 0.75, 1],
    ].map(([s, v, r, d]) => [s * SIX, v.map((x, i) => (i === 5 ? Math.log(x) : x)), r, d]),
  ),
  RAD = Math.PI / 180;
const drift = (s, i, wide) => {
  let a = 0;
  for (let k = -4; k <= 4; k++) a += heart(Math.max(0, s + (k / 4) * wide))[i] / 9;
  return a;
};

export const view = (s) => {
  const [along, up, x, y, z, zoom, fov] = VIEW(s * SIX),
    free = s < CATCH ? sstep(s, UP, UP + 5) * (1 - sstep(s, 121, CATCH)) : 0;
  return {
    ...from(along, up),
    up,
    look: [x + 0.3 * free * drift(s, 0, 3), y + 0.42 * free * drift(s, 1, 2.2), z],
    fov,
    zoom: Math.exp(zoom),
  };
};

export const seenIn = (v, p) => {
  const F = 360 / Math.tan((v.fov / 2) * RAD),
    q = seenAt({ ...v, at: [0, 0, 0] }, p),
    k = F / (F / v.zoom - q[2]);
  return [640 + q[0] * k, 360 + q[1] * k, k];
};

const SET = springs(
  [
    [0, [640, -300, 0.42]],
    [UP + 0.8, [640, 92, 0.44], 0.5, 1],
    [FULL + 1.8, [640, 60, 0.44], 0.14, 0.5],
    [FULL + 3.4, [640, -330, 0.44], 0.62, 1],
  ].map(([s, ...o]) => [s * SIX, ...o]),
);

const LEGS = {
    0: [-1, [262, 96, -30], -372, -40, 0],
    1: [-1, [262, 62, -9], -610, 170, 0.5],
    4: [1, [402, 60, -9], 170, 1010, 0.75],
    5: [1, [404, 98, -30], 330, 880, 0.25],
  },
  ROUND = 944,
  STANDS = 0.4,
  dot = ([x, y, z]) => [x / 2, (y + 120) / 2, z / 2];

const off = (y, a) => FULL + 0.6 + Math.hypot(a + 40, y) / 190;

const foot = ([, , y, a, first], s, v) => {
  const u = (((ran(s) / ROUND + first) % 1) + 1) % 1,
    k = clamp((u - STANDS) / (1 - STANDS)),
    down = 5.6 + 3 * ((first + 0.5) % 1);
  return [
    v.look[0] + a - Math.min(u, STANDS) * ROUND + E.io(k) * STANDS * ROUND,
    y,
    130 * Math.sin(Math.PI * k) +
      1100 * (1 - E.in(norm(s, down - 1.6, down))) +
      1500 * E.in(norm(s, off(y, a), off(y, a) + 5)),
  ];
};
const leg = (q, s, v) => {
  const [m, hip] = q,
    f = foot(q, s, v),
    T = dot(seenAt(v, [f[0], f[1], f[2] + 2])),
    knee = [lerp(hip[0], T[0], 0.62) + m * 30, Math.min(hip[1], T[1]) - 215, lerp(hip[2], T[2], 0.5)],
    over = (p) => {
      const h =
        v.look[2] + v.r[2] * (2 * p[0] - v.at[0]) + v.d[2] * (2 * p[1] - 120 - v.at[1]) + v.o[2] * (2 * p[2] - v.at[2]);
      return [p[0], p[1], p[2] + Math.max(0, 150 - h) / v.o[2] / 2];
    };
  return {
    p: [T, over(T.map((c, i) => lerp(c, knee[i], 0.82))), over(hip.map((c, i) => lerp(c, knee[i], 0.88))), hip],
    r: [2.2, 16],
  };
};

const MIEN = [
  [-1, 0],
  [HOPE - 0.6, PIC.f_side0],
  [68, PIC.f_evil0],
  [STRUCK, 'laughs'],
  [STRUCK + 3.4, PIC.f_side0],
  [77.2, PIC.f_grin0],
  [79.4, PIC.f_side0],
  [81.3, PIC.f_grin1],
  [83.6, PIC.f_side0],
  [85.3, PIC.f_grin0],
  [88.4, 0],
  [90.6, PIC.f_evil0],
  [94.2, 'laughs'],
  [97.6, 0],
  [98.4, PIC.f_evil0],
  [101.2, 'laughs'],
  [105, PIC.f_grin1],
  [THROUGH, PIC.f_side0],
  [CATCH, 0],
  [FULL + 1.2, PIC.f_hurt0],
];

const LIFE = [
    [-1, BEFORE.at(-1)[1]],
    [STRUCK, 0.3],
    [THROUGH, 0.16],
    [THROUGH + 0.87, 0.06],
  ],
  HURT = LIFE.slice(1).map((q) => when(q[0])),
  RISE = HEALS.map((h, i) => [h, 0.06 + (0.94 * (i + 1)) / HEALS.length]);
const blood = (s) => (s < HELP ? last(LIFE, s, 1) : last(RISE, s, 0.06)),
  fed = (s) => HEALS.reduce((k, h) => k + (s >= h ? 0.6 * Math.exp(-((s - h) * SIX) / 0.1) : 0), 0);

export const SAYS = [
    ...typing('你大声呼救', when(CATCH) + 0.05, 0.05),
    when(BRAKE) + 0.16,
    when(BRAKE) + 0.36,
    when(BRAKE) + 0.58,
  ],
  HELPS = ['You called', 'for help...'],
  TYPES = spread(HELPS, ['你大声呼救...'], SAYS);

export const SLAM = 180,
  FIST = [850, 296],
  PULLS = [
    [SLAM + 0.3, 110, 0.1],
    [181.8, 205, 0.12],
    [184.3, 350, 0.14],
    [185.7, 530, 0.13],
    [188.1, 750, 0.15],
    [189.5, 960, 0.14],
  ];
const PULLED = springs([[0, 0], ...PULLS.map(([s, k, r]) => [s * SIX, k, r, 0.75])]),
  TWIST = springs([[0, 0], ...PULLS.map(([s, k, r], i) => [s * SIX, 0.1 + 0.13 * i, r + 0.04, 0.7])]);

const SHADE = 172.6,
  FROM = -50 * RAD,
  AWAY = [Math.cos(FROM), Math.sin(FROM)],
  LARGE = 760;
const POSE = [
    [SLAM - 9, 0],
    [PULLS[0][0], 1],
    [183.1, 0],
    [PULLS[2][0], 1],
    [PULLS[3][0], 2],
  ],
  bent = (s) => {
    const i = POSE.findLastIndex(([a]) => s >= a);
    if (i < 0) return 0;
    const was = i ? POSE[i - 1][1] : 0;
    return lerp(was, POSE[i][1], sstep(s, POSE[i][0], POSE[i][0] + 0.34));
  };
export function his(s) {
  if (s < SHADE) return [null, null];
  const k = norm(s, SLAM - 2.2, SLAM),
    high = s < SLAM ? 1 - k ** 2.4 : 0,
    tug = PULLS.reduce(
      (a, [z], i) =>
        a + (s >= z ? (0.6 + 0.12 * i) * Math.exp(-((s - z) * SIX) / 0.1) * Math.min(1, ((s - z) * SIX) / 0.02) : 0),
      0,
    ),
    d = -16 * tug,
    at = [FIST[0] + AWAY[0] * d, FIST[1] + AWAY[1] * d],
    from = FROM - 0.9 * TWIST(s * SIX) * 0.55,
    pose = s < SLAM ? 0 : Math.round(bent(s));
  const near = 1 - norm(s, SHADE, SLAM),
    fall = 880 * near ** 1.7,
    hand =
      s > SLAM - 2.2
        ? {
            at: [at[0] + AWAY[0] * 860 * high, at[1] + AWAY[1] * 860 * high],
            from,
            size: LARGE * (1 + 0.34 * high + 0.05 * tug),
            pose,
          }
        : null;
  return [
    hand,
    {
      at: [at[0] + AWAY[0] * fall - 14 - 40 * near, at[1] + AWAY[1] * fall + 17 + 50 * near],
      from,
      size: LARGE * (1 + 0.1 * near),
      pose,
      dark: lerp(0.58, 0.3, near ** 0.6),
      soft: 12 + 130 * near,
    },
  ];
}

export const caught = (s) => {
  const p = seenIn(view(SLAM), heart(s)),
    k = PULLED(s * SIX),
    q = drawn(p, FIST, k, TWIST(s * SIX)),
    r = Math.hypot(q[0] - FIST[0], q[1] - FIST[1]);
  return [q[0], q[1], p[2], s < PULLS[4][0] && r > 60 ? 1 : 0];
};

export const LETS = 197.4;
const BACK = [SNOW - 1, SNOW + 11.5],
  ASIDE = [SNOW - 0.4, 197.2],
  HOLDS = [836, 250],
  SMALL = 0.52,
  TOSS = [-210, -130],
  HEAVY = 3400,
  FREE = 200.4,
  HOP = 200,
  HOME = [640, 632],
  thrown = (s) => {
    const u = Math.max(0, s - LETS) * SIX;
    return [HOLDS[0] - 20 + TOSS[0] * u, HOLDS[1] + 26 + TOSS[1] * u + 0.5 * HEAVY * u * u, -4.2 * u];
  };

const FALLS = (() => {
    const y = HOME[1] - thrown(FREE)[1];
    return (HOP + Math.sqrt(HOP * HOP + 2 * HEAVY * y)) / HEAVY;
  })(),
  freed = (s) => {
    const [x, y] = thrown(FREE),
      u = Math.min(FALLS, (s - FREE) * SIX);
    return [lerp(x, HOME[0], u / FALLS), y - HOP * u + 0.5 * HEAVY * u * u];
  };

const PAUSE_ = PAUSE.replace(
    'o.r > .25 && o.g < o.r*.35 && o.b < o.r*.35',
    'o.b > .25 && o.r > .25 && o.g < o.r*.45',
  ).replace('vec3(.50, .96, 1.10)', 'vec3(.70, .93, 1.02)'),
  TAPE_ = TAPE.replace('o.r > .30 && o.g < o.r*.35 && o.b < o.r*.35', 'o.b > .30 && o.r > .30 && o.g < o.r*.45');
if (PAUSE_.includes('o.b < o.r') || PAUSE_.includes('vec3(.50') || TAPE_.includes('o.b < o.r'))
  throw new Error('s4: the passes of light.js have changed');

const STROKES = [-16, -12, -8, -4],
  BLOCKS = [
    [0, 30],
    [0.45, 14],
    [0.9, 7],
    [1.5, 3],
    [2.1, 1.5],
  ],
  LINES_Y = [-1, 0, 1].map((n) => seenIn(view(0), [0, n * LINE, 0])[1]).sort((a, b) => a - b),
  HERE = seenIn(view(0), heart(0));

const grownBy = (s) =>
  STROKES.map((a) =>
    s < a
      ? 0
      : 0.8 * E.out(norm(s, a, a + 1.2)) + 0.14 * norm(s, a + 1.2, a + 4) + 0.05 * norm(s, Math.min(-2, a + 4), 0),
  );

const FAR = (16 * 32 + LAST + HERE[0]) / 2,
  runs = (s) => {
    const x = LAST + 32 * (s + 16);
    return x < FAR ? x : 2 * FAR - x;
  };

const GROWN = `vec3 page(vec2 q, float B){ vec2 u = (floor(q/B) + .5)*B/uSize; return pow(textureLod(uPa, vec2(u.x, 1. - u.y), log2(B*float(textureSize(uPa, 0).x)/uSize.x)).rgb, vec3(1./2.2)); }
vec4 draw(vec2 q){ vec3 d = abs(vec3(q.y) - uV1.xyz); if(min(d.x, min(d.y, d.z)) < 2.1) return vec4(${SOUL.purple.map((v) => v.toFixed(4)).join(', ')}, 1.); int i = int(clamp(floor(q.y/120.), 0., 3.)); float n = h12(floor(q/vec2(17., 8.)) + 7.3); return n < uV0[i] ? vec4(page(q, uV2[i]), 1.) : vec4(0.); }`;

async function build(S) {
  const deep = abyss(S),
    first = S.kept(START + 0.001, when(-16)),
    grown = S.add({ frag: GROWN, texs: [first], w: 1280, h: 720, order: 30, vis: false });
  const was_ = S.kept(when(SLAM) - 0.004),
    paper = sheet(S, was_, { order: 30 });
  const [him, W, G, dots] = await Promise.all([
      giant(S, { order: 11 }),
      type(S, { n: 900, order: 10 }),
      grasp(S, { order: 50 }),
      S.image('assets/fight/shots.png', true),
    ]),
    small = sprite(S, dots, { rect: SHOTS.heart, k: 2, order: 40, vis: false }),
    flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
    glass = { over: true, order: 60 },
    bar = { ...glass, frag: flat, vis: false, x: 592, y: 672, w: 96, h: 26 };
  const under = S.add({ ...bar, x: 584, y: 664, w: 112, h: 42, order: 59, v0: [0, 0, 0, 0] }),
    was = S.add({ ...bar, v0: [0.42, 0, 0, 0] }),
    life = S.add({ ...bar, order: 61, v0: [1, 1, 0.02, 0] });
  const box = S.add({
      frag: 'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return min(e.x, e.y) < 5. ? vec4(1.) : vec4(0., 0., 0., 1.); }',
      ...glass,
      order: 64,
      vis: false,
      x: 40,
      y: 26,
      w: 248,
      h: 136,
    }),
    says = text(S, HELPS, { x: 64, y: 46, k: 2.5, ...glass, order: 65 });
  let st = null,
    tf = 0;
  return {
    cuts: [START, when(SLAM)],
    dom(t, fx) {
      if (t < START) {
        const s = since(t);
        tf = t;
        st = { s };
        W.set([]);
        him.set(...body(t, { how: (g) => (g === 'tv' || g === 'screen' ? {} : null) }), {
          lamp: [318, 84, 190, 1],
          colour: [0.84, 0.93, 1],
          reach: 330,
          red: [320, 200, 0, 460],
          face: PIC.alarm + 3,
          late: PIC.alarm + 3,
          bright: 1.05,
          snow: 2,
          torn: 2,
          alarm: { red: 0, up: 9, words: false, heart: 1, light: 0, seen: 0, wave: 0 },
          clock: t,
          depth: 640,
          all: 0.022,
        });
        Object.assign(fx, { vignette: 0.26 * (1 - norm(s, -8, 0)) + 0.06 * norm(s, -8, 0), bloom: 0.12 });
        says.n_ = 0;
        delete fx.trip;
        return;
      }
      tf = t;
      const s = since(t),
        out = s >= SLAM,
        v = view(Math.min(s, SLAM)),
        helped = s >= HELP,
        F = 360 / Math.tan((v.fov / 2) * RAD),
        [X, Y, f] = SET(t - START),
        at = [636 - (X - 640) / f, 15 - (Y - 360) / f, F * (1 / f - 1 / v.zoom)],
        H = out ? [640, 700] : seenIn(v, heart(s));
      st = {
        s,
        out,
        v: { ...v, at },
        at,
        H,
        helped,
        D: F / v.zoom,
        open:
          (F / v.zoom) * Math.min(5, Math.sin(v.up * RAD) / Math.max(0.05, Math.sin(v.up * RAD - Math.atan(150 / F)))),
      };
      if (out) {
        W.set([]);
        const [bx, by] = s < LETS ? HOLDS : s < FREE ? thrown(s) : freed(s),
          look = (g, i, you) => {
            if (you) return [0, 0];
            const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
              sx = 640 + (2 * ex - 632) * 0.75,
              sy = 360 + (2 * ey - 120 - 360) * 0.75,
              a = Math.atan2(by - sy, bx - sx),
              k = Math.min(1, Math.hypot(bx - sx, by - sy) / 90),
              m = g === 'eye' ? [16, 9] : g === 'flip' ? [5, 7] : [22, 11],
              b = g === 'eyes' ? a - EYES[i][4] * RAD : a;
            return [k * m[0] * Math.cos(b), k * m[1] * Math.sin(b)];
          };
        const [P, hoses] = body(t, {
          how: (g) =>
            g === 'mon' || g === 'burst'
              ? null
              : g === 'arm'
                ? { dy: -10 }
                : g === 'dodder'
                  ? { a: E.io(norm(s, 199, END)) }
                  : g === 'six'
                    ? { glow: 0.1 }
                    : {},
          wild: 0.9,
          look,
          lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.04 ? 1 : 3),
        });
        him.set(P, hoses, {
          lamp: [318, 84, 190, 1.7],
          colour: [0.84, 0.9, 1],
          reach: 330,
          red: [320, 200, 0, 460],
          face: PIC.alarm + 4,
          late: PIC.alarm + 4,
          bright: 0.66,
          snow: 1,
          torn: 2,
          alarm: { red: 0, up: 9, words: false, heart: 1.5, light: 1, seen: 0, wave: 0 },
          clock: t,
          depth: 640,
          all: 0.16,
          front: [
            [330, -40, 220, 1.2, [0.86, 0.93, 1], 260],
            [316, 330, 150, 0.8, [1, 0.7, 0.42], 200],
          ],
        });
        Object.assign(fx, { vignette: 0.24 * norm(s, SLAM, SNOW + 6), bloom: 0.12, grain: 0.012 });
        says.n_ = 0;
        return;
      }

      const [P, hoses] = body(t, {
          how: (g) => (s > 4.6 && (g === 'tv' || g === 'screen' || g === 'six' || g === 'eye') ? {} : null),
          wild: 0.5,
          look: (g, i) => {
            const e = g === 'eye' ? [i ? 447 : 194, 131] : [320, 60],
              a = Math.atan2(H[1] - (360 + (2 * e[1] - 120 - at[1]) * f), H[0] - (640 + (2 * e[0] - at[0]) * f));
            return [16 * Math.cos(a), 9 * Math.sin(a)];
          },
          lid: () => 3,
        }),
        legs = hoses.forEach((h) => {
          if (LEGS[h.soul]) Object.assign(h, leg(LEGS[h.soul], s, { ...v, at }));
        }),
        mien = last(MIEN, s, 0),
        laughs = mien === 'laughs' ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3] : mien,
        soul = helped ? SOUL.green : SOUL.purple;
      him.set(P, hoses, {
        lamp: [318, 84, 190, 0.7],
        colour: laughs ? [0.84, 0.9, 1] : soul.map((c) => 0.35 + 0.65 * c),
        reach: 330,
        red: [320, 200, 0, 460],
        face: laughs || PIC.alarm + (helped ? 4 : 3),
        late: laughs || PIC.alarm + (helped ? 4 : 3),
        bright: 1.2,
        snow: 0,
        torn: 0,
        alarm: laughs ? null : { red: 0, up: 9, words: false, heart: 1.5, light: 1.1, seen: 0, wave: 0 },
        clock: t,
        depth: 640,
        all: 0.42,
        front: [[120, -260, 420, 2.4, [1, 0.98, 0.94], 700]],
      });
      void legs;
      W.set(pieces(s, v, { bright: flicker(t, HURT), ours: !S.keeping }));
      const hit = [STRUCK, THROUGH, THROUGH + 0.87, CATCH].reduce(
        (k, z) => k + (s >= z ? Math.exp(-((s - z) * SIX) / 0.08) : 0),
        0,
      );
      Object.assign(fx, { vignette: 0.06, bloom: 0.1, grain: 0.012, shutter: 0.22 });
      fx.chroma += 0.006 * hit;
      if (s > UP) fx.least = 10;
      says.n_ = shown(TYPES, t);
      const slow = s >= BRAKE && !helped ? slowed(s) : 0,
        still = slow > 0.25 ? sstep(slow, 0.25, 0.95) : 0,
        rolls =
          s >= BRAKE && !helped
            ? 0.75 * Math.sin(Math.PI * clamp(((s - BRAKE) * SIX) / 0.4))
            : helped
              ? 0.8 * Math.exp(-((s - HELP) * SIX) / 0.05)
              : 0,
        pane = [H[0] / 1280, H[1] / 720];
      fx.trip = [];
      if (still > 0.01) fx.trip.push({ frag: PAUSE_, v0: [still, t, 0, 0], v1: [...pane, 0.07, 0] });
      if (rolls > 0.02)
        fx.trip.push({
          frag: TAPE_,
          v0: [rolls, t, 1.05 - 1.15 * norm(s, BRAKE, HELP + 0.6) ** 0.7, 0.05],
          v1: [0, 0, 0, 0],
          v2: [0, 0, 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
    },
    pose(t, c, w) {
      if (st.out)
        deep.set({
          red: 0.24 * sstep(st.s, 198, END),
          at: [640, 420],
          time: t,
          breath: 1,
          stars: 0,
          rings: 0.3 * t,
          full: 0.5,
        });
      else deep.vis = false;
      if (st.s < 0) {
        const s = since(t),
          zoom = 8.4,
          X = 636,
          Y = 48,
          put = (q, x, y, k, px, py) =>
            Object.assign(q, {
              vis: true,
              px,
              py,
              x: X + (x - 640) / zoom - px,
              y: Y + (y - 360) / zoom - py,
              z: 0,
              s: k / zoom,
            }),
          beat = kick((s - (STROKES.findLast((a) => s >= a) ?? -16)) * SIX, 0.11, 0.2);
        Object.assign(c, { x: X, y: Y - (5 * beat) / zoom, z: 0, zoom, yaw: 0, pitch: 0, roll: 0, fov: 26, ap: 0 });
        w.bg = [0, 0, 0];
        him.shut(0);
        W.hide();
        paper.vis = false;
        G.hold(null, null, {});
        put(grown, 640, 360, 1, 640, 360);
        grown.v0 = grownBy(s);
        grown.v1 = [...LINES_Y, 0];
        grown.v2 = STROKES.map((a) => (BLOCKS.findLast((b) => s - a >= b[0]) || BLOCKS[0])[1]);
        put(small, runs(s), HERE[1], lerp(1.3, 1.125, norm(s, -16, 0)), 16, 16);
        Object.assign(small, { a: 1, v1: [...SOUL.purple, 1] });
        under.vis = was.vis = life.vis = true;
        life.w = Math.max(1, Math.round((96 * blood(0)) / 2) * 2);
        life.v0 = [1, 1, 0.02, 0];
        box.vis = false;
        says.show(0);
        return;
      }
      grown.vis = false;
      const { s, v } = st;
      him.shut(0);
      w.bg = [1, 1, 1];
      paper.vis = small.vis = false;
      const [hand, shade] = S.keeping ? [null, null] : his(s);
      if (st.out) {
        const u = E.io(norm(s, ...BACK)),
          zoom = Math.exp(lerp(Math.log(8.4), Math.log(0.75), u)),
          on = { at: [632, 40 + (240 * u) / zoom, 0], zoom },
          put = (q, x, y, k, px, py) =>
            Object.assign(q, {
              vis: true,
              px,
              py,
              x: on.at[0] + (x - 640) / zoom - px,
              y: on.at[1] + (y - 360) / zoom - py,
              z: 0,
              s: k / zoom,
            });
        const jolt = PULLS.reduce((k, [z]) => k + kick((s - z) * SIX, 0.11, 0.2), 0);
        Object.assign(c, {
          x: on.at[0] + (5 * jolt) / zoom,
          y: on.at[1] - (8 * jolt) / zoom,
          z: 0,
          zoom,
          yaw: 0,
          pitch: 0,
          roll: 0.5 * jolt,
          fov: 26,
          ap: 0,
        });
        w.bg = [0, 0, 0];
        W.hide();
        const aside = E.io(norm(s, ...ASIDE)),
          open = sstep(s, LETS - 0.15, LETS + 0.25),
          off = 760 * E.in(norm(s, LETS + 1.4, LETS + 7.5)),
          g = {
            ...hand,
            at: [lerp(hand.at[0], HOLDS[0], aside) + AWAY[0] * off, lerp(hand.at[1], HOLDS[1], aside) + AWAY[1] * off],
            size: lerp(hand.size, 400, aside),
            pose: Math.min(hand.pose, Math.round(2 - 2 * open)),
          };
        G.hold(s < LETS + 7.5 ? g : null, s < SNOW ? shade : null, on);
        const ball = sstep(s, 187.2, 190.6),
          [x, y, r] =
            s < LETS
              ? [lerp(FIST[0] - 22 * ball, HOLDS[0] - 20, aside), lerp(FIST[1] + 26 * ball, HOLDS[1] + 26, aside), 0]
              : thrown(s);
        if (y < 860) {
          paper.crush(PULLED(s * SIX), { at: FIST, twist: TWIST(s * SIX), ball });
          put(paper, x, y, lerp(1 + 0.26 * ball, SMALL, aside), ...FIST);
          paper.rz = (r * 180) / Math.PI;
        }
        if (s < FREE) {
          const e = caught(s);
          Object.assign(small, { a: e[3], v1: [...SOUL.purple, 1] });
          if (e[3] > 0) put(small, e[0], e[1], e[2], 16, 16);
        } else {
          put(small, ...freed(s), 1, 16, 16);
          Object.assign(small, { a: 1, v1: [0, 0, 0, 0] });
        }
        under.vis = s < SNOW;
        was.vis = life.vis = true;
        box.vis = false;
        says.show(0);
        return;
      }
      const shake =
        1.6 * kick((s - STRUCK) * SIX, 0.13, 0.2) +
        1.8 * kick((s - THROUGH) * SIX, 0.13, 0.2) +
        1.4 * kick((s - THROUGH - 0.87) * SIX, 0.12, 0.2) +
        1.2 * kick((s - CATCH) * SIX, 0.12, 0.2);
      W.show(
        c,
        { ...v, ap: 4 * sstep(s, UP, UP + 4) },
        {
          ran: ran(s) + ((t - tf) / SIX) * pace(s),
          later: t - tf,
          nth: S.nth,
          ...lines(s),
          clock: t,
          start: st.D - 72 + 340 * (1 - sstep(s, UP, UP + 6)),
          open: st.open,
          feet: s < 5 ? [] : Object.values(LEGS).map((q) => [...foot(q, s, v), 9]),
        },
      );
      G.hold(hand, shade, { at: [c.x, c.y, c.z], zoom: c.zoom });
      c.y += 7 * shake;
      c.x += 3 * shake;
      under.vis = was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(s)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * Math.min(1, fed(s)), 0];
      box.vis = t >= SAYS[0] - 0.02 && s < HELP;
      says.show(box.vis ? says.n_ : 0);
    },
  };
}
export const S4 = [{ id: 's4', name: '紫 · 毅力 · 只改一个字', t0: when(-16), t1: when(END), build }];
