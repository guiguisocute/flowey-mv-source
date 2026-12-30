import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { aim } from '../ui/lake.js';
import { bossbar } from '../ui/bossbar.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { lone, where, chips, BODY, CENTRE } from '../ui/lone.js';
import { friends, DRAWING } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { bones, BLUE, BONE, spelt } from '../ui/bones.js';
import { ours } from '../ui/ours.js';
import { wall } from '../ui/earth.js';
import * as LAST from './f2a.js';
import {
  F,
  SH,
  mix3,
  add,
  FIGHT,
  BOXED,
  HOME,
  place,
  pt,
  seen,
  stays,
  petal,
  WHITE,
  ink,
  colour,
  written,
  lifebar,
} from './end.js';

export const START = 274,
  END = 64,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const TYPES = [0.8, 33.4],
  PETAL = 6,
  OPENS = 9.6,
  TURNS = 12,
  PEEPS = 42,
  SEA = 46,
  HIGH = 54,
  SPELLS = 57,
  LIFTED = 0.7;

export const SLAMS = [
    [16, 2, 1],
    [22, 1, 1.15],
    [38, 3, 1.4],
    [HIGH + LIFTED, 0, 1.3],
  ],
  KNOCKS = [
    [20, 0, 0.75],
    [34, 2, 0.8],
  ],
  BLOWS = [...SLAMS, ...KNOCKS].sort((a, b) => a[0] - b[0]);

export const STABS = [
  [25.7, 1, 120, BLUE, 0, 32],
  [27.7, 1, 250, BONE, 1, 32.4],
  [43.7, 3, 290, BONE, 0, 47.5],
];

export const SPLASHES = [48, 50, 52];

const FAR = 1630,
  UP = 250;
export const lens = (s) => {
  const u = E.io(norm(s, 0.6, 11.4)),
    d = lerp(2060, FAR, u),
    y = lerp(216, UP, u);
  return { eye: [640, 69 + ((360 - y) * d) / F, d], fov: 26, focus: d };
};
const L1 = lens(END);

export const BIG = [50, 58, 1230, 572];
const boxAt = (s) => {
    const u = E.outs(norm(s, OPENS, TURNS + 0.4));
    return [lerp(248, BIG[0], u), lerp(BIG[3] - 8, BIG[1], u), lerp(1032, BIG[2], u), BIG[3]];
  },
  BEHIND = FAR + 260,
  LINES = [BIG[1], BIG[2], BIG[3], BIG[0]];

const CORNERS = [BODY[0], BODY[2]].flatMap((x) =>
    [BODY[1], BODY[3]].flatMap((y) => [
      [x, y, 0],
      [x, y, -128],
    ]),
  ),
  BACK = FAR - CENTRE[2],
  DEEPER = BACK / FAR;
const put = ([x, y, turn, rx = 0, ry = 0]) => {
  const c = place(L1, x, y, BACK);
  return { x: c[0], y: c[1], z: c[2], rx, ry, rz: turn, s: 1 };
};

const reach = (q, side) => {
  const o = put(q),
    P = CORNERS.map((p) => seen(L1, where(o, p))[side & 1 ? 0 : 1]);
  return side === 1 || side === 2 ? Math.max(...P) : Math.min(...P);
};

const against = (side, u, turn, line = LINES[side]) => {
  const q = side & 1 ? [side === 1 ? 1095 : 185, u, turn] : [u, side === 2 ? 451 : 190, turn];
  for (let i = 0; i < 3; i++) q[side & 1 ? 0 : 1] += (line - reach(q, side)) * DEEPER * 0.96;
  return q;
};

export const tide = (x, s) => {
  const z = SEA + Math.max(0, x - 440) / 110,
    down = 1 - E.io(norm(s, HIGH + 1.6, SPELLS + 1)),
    w = s - SEA,
    k = hash(Math.round(x) * 0.37),
    tips = (13 + 7 * k) * E.outs(norm(s, PEEPS + 0.35 * k, PEEPS + 0.7 + 0.35 * k));
  return (
    down *
    Math.max(
      tips,
      E.outs(norm(s, z, z + 3.4)) *
        Math.max(26, 96 + 46 * Math.sin(x / 118 - 0.55 * w) + 20 * Math.sin(x / 51 + 0.8 * w)),
    )
  );
};

const RIDES = [...SPLASHES, HIGH],
  ROLLS = [478, 562, 640, 700],
  ACROSS = [474, 546, 602, 640],
  riding = (s) => {
    const i = clamp(
        RIDES.findLastIndex((q) => s >= q),
        0,
        2,
      ),
      u = norm(s, RIDES[i], RIDES[i + 1]),
      x = lerp(ACROSS[i], ACROSS[i + 1], u),
      turn = lerp(ROLLS[i], ROLLS[i + 1], E.out(u)),
      q = against(2, x, turn, BIG[3] - tide(x, s) + 16);
    q[1] -= [74, 60, 26][i] * 4 * u * (1 - u);
    return q;
  };
const HOLDS = (hard) => (hard > 1 ? 3 : 2) / 60 / SIX,
  FLOOR = against(2, 860, -7),
  CEIL = against(0, 975, 180),
  RIGHT = against(1, 300, 270),
  LANDS = against(2, 884, 363),
  LEFT = against(3, 268, 450),
  TOP = against(0, 640, 714);
const beyond = (q, dx = 0, dy = 0, turn = 0) => [q[0] + dx, q[1] + dy, q[2] + turn, q[3] || 0, q[4] || 0];

const WAY = [
  [13.5, [700, 196, 10, -14, 26], E.out],
  [16, FLOOR, E.in],
  [16 + HOLDS(1), FLOOR],
  [20, CEIL, (u) => u ** 1.25],
  [20 + HOLDS(1), CEIL],
  [22, RIGHT, (u) => u ** 1.6],
  [22 + HOLDS(2), RIGHT],
  [23.1, beyond(RIGHT, -34, 6, -5), E.out],
  [24, beyond(RIGHT, 0, 12), E.in],
  [25.7, beyond(RIGHT, 0, 16), E.io],
  [26.5, beyond(RIGHT, -40, 10, -6), E.outs],
  [27.7, beyond(RIGHT, -40, 12, -5), E.io],
  [28.7, [892, 292, 274, 0, -16], E.outs],
  [32.1, [884, 300, 269, 0, -12], E.io],
  [34, LANDS, E.in],
  [34 + HOLDS(1), LANDS],
  [36, [872, 236, 388, 10, -28], E.out],
  [38, LEFT, (u) => u ** 1.9],
  [38 + HOLDS(2), LEFT],
  [39.6, beyond(LEFT, 44, 8, -7), E.out],
  [41, beyond(LEFT, 0, 14), E.in],
  [43.7, beyond(LEFT, 0, 18), E.io],
  [44.7, [432, 276, 459, 0, 14], E.outs],
  [46.2, [440, 270, 463, 0, 8], E.io],
  [48, riding(48), E.in],
];
export const bodyAt = (s) => {
  if (s >= 48 && s < HIGH) return riding(s);
  if (s >= HIGH) return mix3(riding(HIGH), TOP, E.in(norm(s, HIGH, HIGH + LIFTED))).concat(0, 0);
  const i = WAY.findIndex((q) => s < q[0]),
    b = WAY[i],
    a = i ? WAY[i - 1] : null,
    from = a ? a[1] : HUNG,
    u = (b[2] || E.lin)(norm(s, a ? a[0] : TURNS, b[0]));
  return [0, 1, 2, 3, 4].map((j) => lerp(from[j] || 0, b[1][j] || 0, u));
};

const HUNG = (() => {
  const o = LAST.setAt(LAST.END + TURNS),
    q = seen(lens(TURNS), [o.x, o.y, o.z]);
  return [q[0], q[1], o.rz, o.rx, o.ry];
})();

export const setAt = (s) => {
  if (s <= TURNS) return LAST.setAt(LAST.END + s);
  const q = bodyAt(s),
    n = Math.floor(s * SIX * 60 + 1e-4),
    h = (k) => hash(n * 1.7 + k) - 0.5;
  let k = 0,
    along = 90,
    dx = 0,
    dy = 0;
  const z = BLOWS.findLast((b) => s >= b[0]),
    next = BLOWS.find((b) => s < b[0]);
  if (z) {
    const v = (s - z[0]) * SIX,
      stands = HOLDS(z[2]) * SIX,
      w = Math.max(0, v - stands),
      [side, hard] = [z[1], z[2]];
    along = side & 1 ? 0 : 90;
    k = -0.24 * hard * Math.exp(-w / 0.05) + 0.09 * hard * Math.exp(-v / 0.17) * Math.sin(w * 46);
    if (z[0] > HIGH) k -= 0.1 * E.out(clamp(v / 0.2));
    const to = (side === 1 || side === 2 ? 1 : -1) * 119 * Math.max(0, -k);
    if (side & 1) dx += to;
    else dy += to;
    const j = (v < stands ? 11 : 9 * Math.exp(-w / 0.07)) * hard;
    dx += j * h(1);
    dy += j * h(2);
  }
  if (next) {
    const v = clamp(1 - ((next[0] - s) * SIX) / 0.09),
      m = next[0] > HIGH && s < HIGH ? 0 : 0.17 * next[2] * v * v;
    if (m > 0.004) {
      k = m;
      along = next[1] & 1 ? 0 : 90;
    }
  }
  for (const [y, side] of STABS) {
    const v = (s - y) * SIX;
    if (v > 0 && v < 0.5) dx += (side === 1 ? -1 : 1) * 12 * kick(v, 0.1, 0.5);
  }
  if (s > 28.7 && s < 32.1) {
    dx += 5 * h(3);
    dy += 4 * h(4);
  }
  if (s > HIGH + LIFTED + 1) {
    dx += 4 * h(5) * Math.exp(-(s - HIGH - LIFTED) / 7);
    dy += 2 * h(6) * Math.exp(-(s - HIGH) / 9);
  }
  for (const z_ of SPLASHES) {
    const v = (s - z_) * SIX;
    if (v >= 0 && v < 0.2) {
      k -= 0.15 * Math.exp(-v / 0.05);
      along = 90;
    }
  }
  return { ...put([q[0] + dx, q[1] + dy, ...q.slice(2)]), along, k };
};
export const poseAt = (t) => {
  const s = since(t);
  return s < 0 ? LAST.poseAt(t) : setAt(s);
};

const FLATS = [
  ...BLOWS.map(([z, side, hard]) => [z, side === 0 && z > HIGH ? -1 : 1, hard]),
  ...STABS.map(([z]) => [z, 1, 0.55]),
  ...SPLASHES.map((z) => [z, 1, 0.6]),
].sort((a, b) => a[0] - b[0]);
export const flower = (s, t) => {
  const q = FLATS.findLast((o) => s >= o[0]),
    next = FLATS.find((o) => s < o[0]),
    v = q ? (s - q[0]) * SIX : 9,
    hard = q ? q[2] : 0,
    a = clamp(hard * 1.1 * Math.exp(-v / 0.17) * Math.cos(24 * v), -0.35, 1),
    u = next ? clamp(1 - ((next[0] - s) * SIX) / 0.2) ** 2 * next[2] : 0,
    near = 1 + 0.42 * hard * Math.exp(-v / 0.14),
    sy = 1 - 0.5 * a + 0.1 * u,
    sx = 1 + 0.3 * a - 0.06 * u,
    tick = Math.floor(t * 15),
    stuck = s > HIGH + LIFTED ? 0.3 * E.out(clamp(v / 0.3)) : 0;
  const n =
      s < TURNS
        ? 'spr_floweypissed_0'
        : s < 14.6
          ? 'spr_floweysideshock_0'
          : v < 0.17
            ? 'spr_floweygonk_0'
            : v < 0.42 || u > 0.05
              ? `spr_floweygonk_${1 + (tick % 2)}`
              : s > 58
                ? 'spr_floweyhurt_0'
                : s > 29 && s < 32
                  ? 'spr_floweysideshock_0'
                  : 'spr_floweyhurt_0',
    e = q && q[1] < 0 ? -1 : 1,
    k = 0.94 * near;
  return {
    n,
    k,
    sx: sx + 0.12 * stuck,
    sy: sy - stuck,
    x: 3 * (hash(tick) - 0.5) * (s < TURNS ? 0.4 : 1),
    y: (e < 0 ? -185 * k * (1 - sy + stuck) * 0.9 : 0) - 5 - 15 * u + (near - 1) * 78,
    far: 2.4 * hard * Math.exp(-v / 0.12),
    torn: 9 * hard * Math.exp(-v / 0.11),
  };
};

export const heart = stays(
    [
      [13.6, [584, 540]],
      [43.9, [900, 326]],
    ],
    when,
    HOME,
  ),
  spin = (s) => LAST.spin(s + LAST.END);

const PAPER = [0.28, 0.62, 1],
  SEAS = colour('blue'),
  KING = ink('blue'),
  NEAR = 150,
  DIRS = [
    [0, 1, 0],
    [-1, 0, 0],
    [0, -1, 0],
    [1, 0, 0],
  ];

const spot = (z, side) => {
    const q = bodyAt(z);
    return [side === 1 ? BIG[2] : side === 3 ? BIG[0] : q[0], side === 2 ? BIG[3] : side === 0 ? BIG[1] : q[1]];
  },
  HITS = [
    ...BLOWS.map(([z, side, hard]) => [z, place(L1, ...spot(z, side), FAR - NEAR), 185 * hard, 16]),
    [HIGH, place(L1, 640, reach(riding(HIGH), 2), FAR - NEAR), 150, 12],
  ],
  CHIPS = [
    ...squares(TURNS, place(lens(TURNS), 640, UP, FAR - NEAR), 34, {
      v: 2100,
      by: [300, -500, 0],
      deep: 300,
      c: [WHITE, PAPER, BLUE],
      big: 5,
      seed: 9,
      dot: 3 * pt(FAR - NEAR),
    }),
    ...BLOWS.flatMap(([z, side, hard], i) =>
      squares(z, HITS[i][1], Math.round(44 * hard), {
        v: 3700,
        by: DIRS[side].map((v) => 1650 * v),
        deep: 360,
        c: [WHITE, PAPER, BLUE],
        big: 6,
        seed: 20 + i,
        dot: 3 * pt(FAR - NEAR),
      }),
    ),
    ...SPLASHES.flatMap((z, i) =>
      squares(z, place(L1, riding(z)[0], reach(riding(z), 2), FAR - NEAR), 16, {
        v: 1900,
        by: [0, -900, 0],
        deep: 300,
        c: [WHITE, WHITE, BLUE],
        big: 5,
        seed: 70 + i,
        dot: 3 * pt(FAR - NEAR),
      }),
    ),
  ];
const HARD = [
  ...BLOWS.map(([z, side, hard]) => [z, side, hard]),
  ...STABS.map(([z, side]) => [z, side === 1 ? 3 : 1, 0.35]),
  ...SPLASHES.map((z) => [z, 2, 0.3]),
  [HIGH, 0, 0.6],
];

const EDGES = [
  place(L1, BIG[0] + 16, 0, BACK)[0],
  place(L1, BIG[2] - 16, 0, BACK)[0],
  place(L1, 0, BIG[3] - 14, BACK)[1],
];
export const SHED = [
  ['stump', 0, 16, [-1500, -1200, 500], 11, 2],
  ['stump', 1, 20, [-1300, 900, 700], 10, 2],
  ['stump', 2, 22, [2600, -900, 500], 14, 2],
  ['stump', 3, 38, [-2900, 300, 600], 13, 3],
].map(([k, i, s, v, w, n]) => ({ k, i, t: when(s), v, w, n, hold: EDGES }));

export async function build(S, own = {}) {
  let tf = 0;
  const [earth, set, bloom, Q, fly, rack] = await Promise.all([
      wall(S, { order: 1 }),
      lone(S, { order: 19, faces: own.alone ? ['spr_floweyface_l3_4', 'spr_floweyface_end_15'] : [] }),
      own.alone ? null : petals(S, { order: 49 }),
      own.alone ? null : souls(S, { n: 4, order: 50 }),
      friends(S, { n: 420, order: 46 }),
      bones(S, { n: 260, order: 11, edge: PAPER }),
    ]),
    stars = impacts(S, { n: 24, order: 47 }),
    big = ours(S, { order: 5 }),
    small = ours(S, { order: 36 }),
    K2 = 2 * pt(BOXED),
    life = own.alone ? null : lifebar(S),
    boss = own.alone ? null : bossbar(S);
  const said = [
      written(
        S,
        [
          ['> import ', WHITE],
          ['Blue Attack & Bones', KING],
          [' // from Papyrus', [0.6, 0.6, 0.64]],
        ],
        K2,
        37,
        [9, 9, 16],
      ),
      written(
        S,
        [
          ['> ', WHITE],
          ['BEHOLD MY COOLEST SPECIAL ATTACK!', WHITE],
        ],
        K2,
        37,
        [2, 11],
      ),
    ],
    WORD = spelt('COOL DUDE');
  small.p.fresh = true;
  set.ride(own.ride?.[0] || poseAt, LAST.when(LAST.THROUGH) - 0.02, own.ride?.[1] || when(END) + 0.1, {
    seed: 3,
    ...own.ride?.[2],
  });
  set.tears([...SHED, ...(own.shed || [])]);

  const light = (t, o) => {
    const s = since(t),
      T = where(o, [0, 0, 0]),
      blue = norm(s, TURNS, TURNS + 0.7),
      rides = norm(s, TURNS - 2, TURNS + 1),
      z = BLOWS.findLast((b) => s >= b[0] - 1.4),
      d = z ? DIRS[z[1]].map((v) => -v) : [0, 0, 0],
      w = z ? (s - z[0]) * SIX : 9,
      bell = s < TURNS ? 0 : Math.exp((-(s - TURNS) * SIX) / 0.25);
    return {
      lamp: [
        lerp(636, T[0], rides),
        lerp(80, T[1] + 18, rides),
        T[2] + 380,
        1.72 *
          (0.92 + 0.16 * hash(Math.floor(t * 22))) *
          lerp(hash(Math.floor(t * 14)) > 0.72 ? 0.47 : 0.12, 0.62, blue),
      ],
      colour: mix3([0.84, 0.93, 1], [0.3, 0.52, 1], blue),
      reach: 660,
      depth: 1280,
      all: lerp(0.0225, 0.05, rides),
      red: [640, 280, 0.36 * (1 - norm(s, 8, TURNS)), 920],
      front: [
        [
          lerp(640, T[0] - 40, rides),
          lerp(240, T[1] - 40, rides),
          760,
          lerp(0.85, 1.75, rides),
          [1, 0.96, 0.9],
          lerp(520, 760, rides),
        ],
        ...(blue > 0
          ? [
              [
                T[0] + 330 * d[0] - 60 * bell,
                T[1] + 300 * d[1] - 60,
                170,
                1.5 * blue + 2.6 * bell + (w > 0 ? 2.4 * Math.exp(-w / 0.1) : 0),
                [0.14, 0.4, 1],
                420,
              ],
            ]
          : []),
      ],
    };
  };
  return {
    cuts: [],
    set,
    light,
    earth,
    dom(t, fx) {
      const s = since(t),
        l = lens(s);
      tf = t;
      const F_ = [],
        B = [],
        b = bodyAt(Math.max(s, TURNS)),
        at = (x, y, z) => place(l, x, y, FAR - z),
        dot = 2.4,
        o = poseAt(t);

      {
        const z = BLOWS.findLast((q) => s >= q[0]),
          v = z ? (s - z[0]) * SIX : 9,
          blue = s >= TURNS ? 1 : 0,
          bell = s < TURNS ? 9 : (s - TURNS) * SIX,
          hurt = (z ? z[2] : 0) * Math.exp(-v / 0.13),
          here = heart(s),
          bits = BLOWS.flatMap(([q, side, hard], i) =>
            chips(
              t,
              when(q),
              where(setAt(q + 0.01), [20, 0, 10]).map((x, j) => x - 105 * DIRS[side][j]),
              [...DIRS[side].slice(0, 2).map((x) => 900 * x), 420],
              { hard: 0.9 * hard, seed: 31 + 7 * i, n: 24 },
            ),
          ).concat(
            SPLASHES.flatMap((q, i) =>
              chips(t, when(q), where(setAt(q), [20, 60, 10]), [120, -700, 300], { hard: 0.5, seed: 90 + i, n: 16 }),
            ),
          );
        set.set(t, {
          light: light(t, o),
          soot: 0.28 + 0.08 * norm(s, TURNS, END),
          glow: 0.1 + 0.3 * blue + 0.35 * hurt,
          white: bell < 1 / 60 || (v < 1 / 60 && z[2] > 0.9) ? 1 : 0,
          noise: {
            flash: 0.94 * blue,
            c: bell < 0.05 ? [0.55, 0.8, 1] : [0.015, 0.1, 0.7],
            snow: clamp(0.03 + 0.5 * hurt),
            bars: hash(Math.floor(t * 20)) < 0.9 * hurt ? 0.6 : 0,
          },
          face: flower(s, t),
          smoke: 1,
          smokeFrom: LAST.when(LAST.THROUGH),
          sparks: 1.3,
          bits,
          rattle: clamp(hurt * 1.3 + (s > 28.7 && s < 32 ? 0.25 : 0)),
          room: (p) => {
            const [x, y, d] = seen(l, p),
              a = [x - here[0], y - here[1]],
              r = Math.hypot(...a) || 1,
              R = 120;
            if (r >= R || d < 200) return p;
            const m = ((R * (0.62 + 0.38 * (r / R) ** 2) - r) * pt(d)) / r;
            return add(p, [a[0] * m, a[1] * m, 0]);
          },
        });
      }

      if (s >= PETAL && s < TURNS + 1) {
        const p0 = petal(2, PETAL, lens(PETAL), heart, spin(PETAL)).at,
          T = where(o, [0, 0, 30]);
        for (let i = 0; i < 42; i++) {
          const u = norm(s, PETAL + 0.05 * i, TURNS - 1.2 + 0.03 * i),
            k = u * u * (3 - 2 * u);
          if (u <= 0 && i > 8 && s > PETAL + 0.4) continue;
          if (u >= 1) continue;
          const a = 6.28 * hash(i * 3.7),
            r = 120 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (0.3 + 0.7 * hash(i * 1.9)),
            p = mix3(p0, T, k),
            far = l.eye[2] - p[2];
          F_.push({
            k: 'dot',
            x: p[0] + r * Math.cos(a) * pt(far),
            y: p[1] + r * Math.sin(a) * pt(far),
            z: p[2],
            s: (8 + 6 * hash(i)) * pt(far),
            c: SEAS,
          });
        }
      }

      for (const [z, side, out, c, odd, gone] of STABS) {
        if (s < z - 0.4 || s > gone + 1.2) continue;
        const u = E.outs(norm(s, z - 0.25, z + 0.55)) * (1 - E.in(norm(s, gone, gone + 1.1))),
          L = out * u;
        for (let i = 0; i < 6; i++) {
          const y = BIG[1] + 40 + 78 * i + (odd ? 39 : 0),
            front = (i + odd) % 2,
            d = front ? 140 : -90,
            e = side === 1 ? BIG[2] + 4 : BIG[0] - 4,
            m = side === 1 ? -1 : 1;
          if (y > BIG[3] - 24 || L < 4) continue;
          const far = FAR - d;
          B.push({
            a: at(e - m * (out - L), y, d),
            b: at(e + m * L, y, d),
            s: dot * pt(far),
            c,
            in: 1 - u,
            flash: s >= z && (s - z) * SIX < DRAWING ? 1 : 0,
          });
        }
      }

      if (s > PEEPS - 0.1 && s < SPELLS + 1.4)
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 38; i++) {
            const x = BIG[0] + 30 + 30.6 * i + (j ? 15 : 0),
              h = tide(x + (j ? 160 : 0), s) * (j ? 0.72 : 1.12),
              d = j ? 150 : -110,
              far = FAR - d;
            if (h < 6 || x > BIG[2] - 16) continue;
            const full = 210,
              g = Math.min(h, full - 1);
            B.push({
              a: at(x, BIG[3] + (full - g), d),
              b: at(x, BIG[3] - g, d),
              s: dot * pt(far),
              c: (i + j) % 5 === 2 ? BLUE : BONE,
              in: 1 - g / full,
            });
          }

      if (s >= HIGH - 0.35) {
        const under = reach(b, 2) - 34,
          tip = s < HIGH ? lerp(BIG[3], under, E.in(norm(s, HIGH - 0.35, HIGH))) : under,
          full = BIG[3] - BIG[1];
        B.push({
          a: at(640, BIG[3] + full - (BIG[3] - tip), -40),
          b: at(640, tip, -40),
          s: 6.4 * pt(FAR + 40),
          c: BONE,
          in: 1 - (BIG[3] - tip) / full,
          flash: s >= HIGH && (s - HIGH) * SIX < DRAWING ? 1 : 0,
        });
      }

      if (s > SPELLS) {
        const U = 20,
          x0 = 640 - (WORD.wide * U) / 2,
          D = 190,
          far = FAR - D;
        WORD.strokes.forEach(([x, y, x1, y1], i) => {
          const up = 170 * (1 - E.outs(norm(s, SPELLS + (0.5 * i) / 9, SPELLS + 1.8 + (0.5 * i) / 9))),
            p = (x_, y_) => at(x0 + x_ * U, BIG[3] - 146 + y_ * U + up, D);
          if (up > 168) return;
          const vert = x === x1,
            e = 0.62;
          B.push({
            a: vert ? p(x, y1 + e) : p(x - e, y),
            b: vert ? p(x, y - e) : p(x1 + e, y),
            s: 1.9 * pt(far),
            c: i % 7 === 3 ? BLUE : BONE,
          });
        });
      }
      F_.push(...flown(CHIPS, s, SIX, 3500));
      fly.set(F_);
      rack.set(B);
      stars.set([
        ...STABS.flatMap(([z, side, , , odd], j) =>
          [0, 1, 2].map((i) => {
            const h = (k) => hash(i * 5.3 + j * 7.7 + k),
              y = b[1] + [-64, 20, 78][i] + 34 * (h(1) - 0.5);
            return {
              at: at(b[0] + (side === 1 ? 1 : -1) * (30 + 90 * h(2)), y, 190),
              r: [96, 50, 68][(i + j) % 3] * pt(FAR - 190),
              age: (s - z - [0, 0.5, 0.25][i]) * SIX,
              c: BLUE,
              dot: 2.6 * pt(FAR - 190),
              rays: 8,
              turn: hash(i * 3 + j),
              seed: 40 + i + 5 * j,
            };
          }),
        ),
        ...HITS.map(([z, p, r, rays], i) => ({
          at: p,
          r: r * pt(FAR - NEAR),
          age: (s - z) * SIX,
          c: BLUE,
          dot: 3 * pt(FAR - NEAR),
          rays,
          turn: hash(i),
          seed: i,
        })),
      ]);
      {
        const q = boxAt(s),
          m = pt(BEHIND),
          c = place(l, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2, BEHIND),
          D = BLOWS.flatMap(([z, side, hard]) => {
            const v = (s - z) * SIX;
            if (v < 0 || v > 1.4) return [];
            const w = spot(z, side);
            return [
              [
                side,
                (side & 1 ? w[1] - (q[1] + q[3]) / 2 : w[0] - (q[0] + q[2]) / 2) * m,
                -50 * hard * m * kick(v + 0.02, 0.26, 0.4),
                280 * m,
              ],
            ];
          });
        big.set(
          s < OPENS
            ? null
            : {
                x: c[0],
                y: c[1],
                z: c[2],
                w: ((q[2] - q[0]) / 2) * m,
                h: ((q[3] - q[1]) / 2) * m,
                dot: 2 * m,
                line: 4,
                dents: D,
              },
        );
      }
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
      fx.chroma += BLOWS.reduce(
        (a, [z, , hard]) => a + (s >= z ? 0.0075 * hard * Math.exp((-(s - z) * SIX) / 0.09) : 0),
        0,
      );
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      for (const [z, side, hard] of HARD) {
        const v = (s - z) * SIX;
        if (v < 0) continue;
        const k = 16 * hard * kick(v, 0.19, 0.5);
        if (side & 1) c.x += side === 1 ? -k : k;
        else c.y += side === 2 ? -k : k;
      }
      earth.show({
        at: [640, 300],
        z: -230,
        seen: 0.36,
        there: 1,
        wide: 1050,
        hole: { at: [640, 322], r: 440, deep: 1, ran: 1 },
      });
      set.show(t, u);
      fly.shut(u);
      rack.shut(u);
      stars.show();
      big.show();
      if (s < END || !own.alone) {
        const two = E.outs(norm(s, 0.3, 1.5)) * (1 - E.io(norm(s, 61, 63))),
          C = place(l, 640, 675 - lerp(27, 45, two), BOXED),
          G = pt(BOXED),
          x = C[0] - 374 * G,
          W = lerp(160, 392, two) * E.outs(norm(s, 0.1, 1.4));
        small.set(W > 12 ? { x: C[0], y: C[1], z: C[2], w: W * G, h: lerp(27, 45, two) * G, dot: 1.5, line: 4 } : null);
        small.show();
        said[0].show(
          Math.max(0, Math.min(34, Math.floor((s - TYPES[0]) * 4.2)) - Math.max(0, Math.floor((s - 58.6) * 14))),
          x,
          C[1] - 19 * G * two,
          C[2] + 1,
        );
        said[1].show(
          Math.max(0, Math.min(13, Math.floor((s - TYPES[1]) * 1.05)) - Math.max(0, Math.floor((s - 59.6) * 8))),
          x,
          C[1] + 21 * G * two,
          C[2] + 1,
        );
      }
      if (own.alone) return;
      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => (i === 0 || (i === 2 && s < PETAL) ? petal(i, s, l, heart, spin(s)) : null)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);
      life.show(1);
      boss.show(t);
    },
  };
}
export const F2B = [{ id: 'f2b', name: '终局 · 蓝心与骨海', t0: when(0), t1: when(END), build }];
