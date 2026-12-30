import { E, bar as B, SIX, clamp, lerp, norm, sstep, hash, last, kick, wander } from '../engine/anim.js';
import { table, W, H } from '../ui/table.js';
import * as Z from '../ui/strewn.js';
import { hail, at, gap, thing, DART, GOLD } from '../ui/hail.js';
import {
  curtain,
  eyeAt,
  R,
  GOLDEN,
  FALSE,
  CIRCLE,
  draws,
  WALLS,
  FLOWERS,
  AIMS,
  OPENS as OPENED,
  WIDE,
  CANNON,
  BLOWN,
  FOLDS,
  CLASH,
} from '../ui/curtain.js';
import { SEED, FLIGHT, DASHED } from '../data/flight.js';
import { shots } from '../ui/shots.js';
import { SOUL, text, typing, shown, spread } from '../ui/pix.js';
import { PAUSE, TAPE } from '../ui/light.js';
import { HANDS } from '../data/table.js';
import { LIFE as BEFORE } from './m6.js';

export const START = B(203),
  when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

export const STORM = -16,
  OPENS = 0,
  CATCH = FOLDS,
  BRAKE = 137,
  HELP = 148,
  FULL = 166,
  SET = 180,
  STAR = 184,
  BEATS = 188,
  SNOW = 192,
  END = 208;

const at_ = (L, s) => {
  if (s <= L[0][0]) return L[0][1];
  for (let i = 1; i < L.length; i++)
    if (s < L[i][0]) return lerp(L[i - 1][1], L[i][1], (s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]));
  return L.at(-1)[1];
};
const RUNS = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.44 - BRAKE,
  speed = (s) => (s < BRAKE || s >= HELP ? 1 : at_(RUNS, clamp((s - BRAKE) / HELD)));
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

const STOOD = BRAKE + TAPED[240];

const STANDS = [640, 600],
  RUN = (() => {
    const [w1, x1, y1] = FLIGHT.at(-1),
      near = (w) => clamp((w - w1 + 6) / 6);
    return [
      [-16, 640, 360],
      [-14.6, 640, 360],
      [-14.6 + Math.hypot(FLIGHT[0][1] - 640, FLIGHT[0][2] - 360) / 38, ...FLIGHT[0].slice(1)],
      ...FLIGHT.map(([w, x, y]) => [w, x + (STANDS[0] - x1) * near(w), y + (STANDS[1] - y1) * near(w)]),
    ];
  })();
export const FREE = [
  [HELP, 640, 600],
  [STAR - 1 - 315 / 38, 640, 600],
  [STAR - 1, 640, 285],
  [STAR, 640, 285],
];
const along = (L, s) => {
  if (s <= L[0][0]) return L[0].slice(1);
  const i = Math.min(
      L.length - 2,
      L.findLastIndex((k) => s >= k[0]),
    ),
    k = clamp((s - L[i][0]) / (L[i + 1][0] - L[i][0]));
  return [lerp(L[i][1], L[i + 1][1], k), lerp(L[i][2], L[i + 1][2], k)];
};
const soft = (L, s) => {
  const o = [0, 0];
  for (let i = -2; i <= 2; i++)
    along(L, s + i * 0.1).forEach((v, j) => {
      o[j] += v / 5;
    });
  return o;
};

export const MEETS = [
    [CLASH, 366],
    [CLASH + 0.42, 486],
    [BRAKE + 0.4, 505],
    [138.6, 532],
    [140.4, 546],
    [141.1, 536],
    [142.4, 404],
    [143.2, 384],
    [145.4, 330],
    [HELP - 0.1, 262],
  ],
  front = (s) => at_(MEETS, s),
  rises = (s) => lerp(584, front(s), E.out(norm(s, CLASH, CLASH + 0.42)));
const pressed = (s) =>
  s < CLASH || s >= HELP ? 0 : 15 * sstep(s, CLASH + 0.3, 140) * (1 - 0.8 * sstep(s, 140.8, 142.6));
export const heart = (s) => {
  if (s >= HELP) return soft(FREE, s);
  if (s < CLASH) return soft(RUN, s);
  const j = s < HELP ? 1.6 : 0;
  return [STANDS[0] + j * wander(s * 5.1, 3), STANDS[1] + pressed(s) + j * wander(s * 4.7, 8)];
};

export const size = (s) => lerp(60, 32, sstep(s, -16, -8));

export const GATHERS = [
    [52, CANNON],
    [FOLDS + 0.5, CLASH],
  ],
  gathered = (s) => {
    const g = GATHERS.find(([a, b]) => s >= a && s < b + 0.4);
    return g ? { k: norm(s, g[0], g[1] - 1), u: s - g[0], full: s >= g[1] - 3 } : null;
  };

export const sun = (s) => {
  const up = sstep(s, -15, -4);
  return [640, lerp(360, 236, up) + 26 * sstep(s, 0, 128) + 215 * E.in(norm(s, FULL + 2, SET + 2)), lerp(96, 104, up)];
};
export const ridden = (s) => 0.9 * sstep(s, -14, 0) + 0.125 * clamp(s, 0, 64) + 0.09 * clamp(s - 64, 0, 64);
export const pupil = (s) => {
  if (s < OPENS) return 0;
  const open = 0.21 + 0.24 * kick((s - OPENS) * SIX, 0.16, 0.5),
    wide = E.in(norm(s, CATCH, CATCH + 5));
  return s > HELP + 1 ? 0 : lerp(open * sstep(s, 0, 0.5), 0.975, wide);
};

export const STARS = [
  [572, 455],
  [463, 437],
  [708, 455],
  [817, 437],
  [425, 333],
  [573, 161],
  [855, 333],
  [707, 161],
  [486, 237],
  [640, 69],
  [794, 237],
  [640, 368],
].map(([x, y]) => [x, y, (AIMS.find((a) => a[0] === x && a[1] === y) || [0, 0, 142.4])[2]]);

export const FALSES = FALSE.map(([x, y, hit], i) => ({
    x,
    y,
    hit,
    i,
    wrong: [4, 9, 1, 0, 0, 3, 2][i],
    from: 64.5 + 0.12 * i,
    stands: 67.2 + 0.1 * i,
  })),
  SALVOS = [68, 72, 76, 80, 84, 88, 92];

export const CURTAIN = (() => {
  const L = curtain(SEED, heart);
  for (const b of L)
    if (b.opens) {
      const p = at(b, b.opens),
        h = heart(b.opens),
        dx = Math.abs(p[0] - h[0]);
      if (dx < WIDE && p[1] > eyeAt(b.opens)[1] + 20)
        Object.assign(b, { kind: GOLD, d: b.opens + (0.5 * dx) / WIDE, how: 1, far: 27, gone: true });
    }
  for (const [w0, a, z] of DASHED)
    for (const b of L)
      for (let u = 0; u <= 1; u += 0.05) {
        const w = w0 + 1.5 * u,
          p = at(b, w);
        if (p && gap(b, p, lerp(a[0], z[0], u), lerp(a[1], z[1], u)) < 21) {
          Object.assign(b, { d: w, how: 1, far: 40 });
          break;
        }
      }
  return L;
})();

const SHOT = 150,
  TIP = 16,
  FRONT = 20,
  fires = (w) =>
    w >= 1 &&
    w < FOLDS &&
    !(w >= GATHERS[0][0] && w < CANNON + 3) &&
    !DASHED.some(([d]) => w > d - 0.1 && w < d + 1.55);

export const AIMED = [
  ...AIMS.map(([, y, hit], i) => ({ hit, y: y + FRONT, what: i < GOLDEN.length ? 'golden' : 'false', x: AIMS[i][0] })),
  ...OPENED.map((hit) => ({
    hit,
    y: (() => {
      const h = heart(hit),
        P = CURTAIN.filter((b) => b.gone && b.opens === hit)
          .map((b) => at(b, hit - 0.01))
          .filter((p) => p && p[1] < h[1] - 24);
      return Math.max(
        ...(P.some((p) => Math.abs(p[0] - h[0]) < 24) ? P.filter((p) => Math.abs(p[0] - h[0]) < 24) : P).map(
          (p) => p[1],
        ),
      );
    })(),
    what: 'flower',
  })),
]
  .map((q) => {
    let w = q.hit - 1;
    for (let i = 0; i < 30; i++) w = q.hit - (heart(w)[1] - TIP - q.y) / SHOT;
    return { ...q, w };
  })
  .sort((a, b) => a.hit - b.hit);
export const DARTS = (() => {
  const T = AIMED.map((q) => q.w);
  for (let w = 1; w < FOLDS; w += 0.5) if (fires(w) && !AIMED.some((q) => Math.abs(q.w - w) < 0.3)) T.push(w);
  T.sort((a, b) => a - b);
  const gold = CURTAIN.filter((b) => b.kind === GOLD);
  return T.map((w, i) => {
    const [x, y0] = heart(w),
      mine = AIMED.find((q) => q.w === w);
    let d = mine ? mine.hit : w + 6;
    if (!mine)
      out: for (let u = 0.05; u < 6; u += 0.05) {
        const y = y0 - TIP - SHOT * u,
          v = w + u;
        if (y < -40) {
          d = v;
          break;
        }
        const e = eyeAt(v);
        if (v < 66 || v > 70)
          if (Math.hypot(x - e[0], y - e[1]) < R - 8) {
            d = v;
            break;
          }
        for (const f of FALSES)
          if (v > f.stands && v < f.hit && Math.abs(x - f.x) < 33 && Math.abs(y - f.y) < 26) {
            d = v;
            break out;
          }
        for (const b of gold) {
          const p = v < b.d && at(b, v);
          if (p && Math.abs(p[0] - x) < b.r * p[3] + 3 && Math.abs(p[1] - y) < 14) {
            d = v;
            break out;
          }
        }
      }
    const y1 = y0 - TIP - SHOT * (d - w);
    return thing({
      b: w,
      d,
      kind: DART,
      r: 4,
      how: y1 > -20 ? 1 : 0,
      far: 15,
      seed: hash(i * 3.1),
      f: (u) => [x, y0 - TIP - SHOT * u, -Math.PI / 2, 1],
    });
  });
})();

export { CLASH, CANNON, BLOWN, WALLS, DASHED };

const LASTS = 2.5;
export const LANCE = (() => {
    const [x, y0] = heart(CANNON),
      y = heart(CANNON + LASTS)[1] - 14;
    return {
      x,
      y,
      at: (w) => {
        const u = w - CANNON;
        if (u < 0 || u > 6) return null;
        const top = Math.max(sun(w)[1] - 40, y0 - 14 - 640 * u),
          tail = u < LASTS ? heart(w)[1] - 14 : y - 260 * (u - LASTS);
        return tail <= top
          ? null
          : {
              top,
              tail,
              w:
                50 *
                E.out(norm(u, 0, 0.45)) *
                (1 - 0.6 * E.in(norm(u, LASTS - 0.3, LASTS + 1.6))) *
                (1 + 0.05 * Math.sin(u * 19)),
              u,
              k: 1 - norm(u, 1.2, LASTS + 1),
            };
      },
    };
  })(),
  STRUCK = CANNON + 0.5;

export const ACT = [640, 368],
  acts = (s) => {
    const w = taped(s);
    if (w < 129.6 || s >= HELP) return null;
    const u = E.out(norm(w, 129.6, 135.4));
    return { x: 640, y: lerp(sun(w)[1], ACT[1], u), k: lerp(0.25, 1.55, u), lit: s >= STARS[11][2] };
  };

export const HEALS = [150.2, 151.6, 152.9, 154.1, 155.3, 156.5, 157.7, 158.9, 160.1, 161.5, 163, 164.6];
export const CLOVERS = (() => {
  const V = sun(STOOD),
    L = Array.from({ length: 40 }, (_, j) => {
      const u = 0.985 - j * 0.0215,
        k = u ** 2.1,
        a = j * 2.39996 + 0.4,
        far = 0.85 + 0.3 * hash(j * 1.9);
      return { j, a, x: V[0] + Math.cos(a) * 900 * k * far, y: V[1] + Math.sin(a) * 640 * k * far, S: 8 + 150 * k };
    }).filter((q) => q.S > 13),
    free = new Set(L),
    eat = HEALS.map((h) => {
      const p = heart(h);
      let b = null;
      for (const q of free) {
        const d = Math.hypot(q.x - p[0], q.y - p[1]) + 0.6 * Math.abs(q.S - 60);
        if (!b || d < b.d) b = { d, q };
      }
      free.delete(b.q);
      return { ...b.q, eaten: h };
    });
  return [...eat, ...[...free].map((q) => ({ ...q, eaten: null }))];
})();
export const glass = (c, s) => {
  const v = s - HELP,
    V = sun(STOOD),
    a = 0.5 * wander(v * 0.12, c.j) + 0.35 * v * (hash(c.j) - 0.5),
    o = E.out(norm(v, 0, 2.2 + hash(c.j * 5.1))),
    drift = [
      lerp(V[0], c.x, o) + Math.cos(c.a) * 9 * v + 10 * wander(v * 0.2, c.j + 3),
      lerp(V[1], c.y, o) + Math.sin(c.a) * 7 * v + 10 * wander(v * 0.2, c.j + 7),
    ],
    k0 = lerp(0.3, 1.25, o);
  if (c.eaten === null) {
    const k = 1 + 0.1 * v;
    return v > 24
      ? null
      : {
          x: V[0] + (drift[0] - V[0]) * k,
          y: V[1] + (drift[1] - V[1]) * k,
          S: Math.max(c.S, 30) * k * k0,
          a,
          on: 1 - norm(v, 18, 24),
        };
  }
  if (s >= c.eaten) return null;
  const u = E.in(norm(s, Math.max(HELP + 0.6, c.eaten - 5), c.eaten)),
    h = heart(s);
  return {
    x: lerp(drift[0], h[0], u),
    y: lerp(drift[1], h[1], u),
    S: lerp(Math.max(c.S, 44) * k0, 34, u),
    a: a + 2.4 * u,
    on: 1,
  };
};

const TOP = (side) => draws(side, CIRCLE.from),
  LOW = (side) => draws(side, CIRCLE.to);

export const hands = (w) =>
  w < 28.4 || w > CANNON + 4
    ? []
    : [1, -1].map((side) => {
        const wall = WALLS.find((q) => q[1] === side),
          home = [640 + side * 860, 300],
          rest = [wall[2][0], wall[2][1]];
        let at,
          up = 0,
          rz = side * (7 + 3 * wander(w * 0.09, 5 + side));
        if (w < CIRCLE.from) {
          const u = E.io(norm(w, 28.4, CIRCLE.from)),
            T = TOP(side);
          at = [lerp(home[0], T[0] + side * 7, u), lerp(home[1], T[1], u)];
          up = 1 - u * u;
        } else if (w < CIRCLE.to) {
          at = draws(side, w);
          at[0] += side * 7 * Math.abs(Math.cos(Math.PI * norm(w, CIRCLE.from, CIRCLE.to)));
          rz -=
            side *
            26 *
            Math.sin(Math.PI * norm(w, CIRCLE.from, CIRCLE.to)) *
            Math.cos(Math.PI * norm(w, CIRCLE.from, CIRCLE.to));
        } else {
          const u = E.io(norm(w, CIRCLE.to, 45.4)),
            T = LOW(side);
          at = [lerp(T[0] + side * 7, rest[0], u), lerp(T[1], rest[1], u)];
          up = Math.sin(Math.PI * u) * 0.6;
          const k = kick(Math.max(0, w - wall[0]) * SIX, 0.18, 0.5) * (w >= wall[0] ? 1 : 0);
          at[0] += side * (84 * k + 700 * E.in(norm(w, CANNON + 0.4, CANNON + 3.6)));
          at[1] += -20 * k + 8 * wander(w * 0.13, side + 2) - 120 * E.in(norm(w, CANNON + 0.4, CANNON + 3.6));
          rz -= side * 13 * k;
        }
        return { side, at, up, rz };
      });

export const LEAVES = [
  0,
  4,
  8,
  12,
  16,
  20,
  24,
  28,
  46,
  50,
  54,
  58,
  76,
  80,
  84,
  88,
  92,
  BLOWN,
  ...FLOWERS.slice(1).map((f) => f[0]),
].sort((a, b) => a - b);

export const TURNS = [184.5, 188],
  turned = (s) => {
    const u = norm(s, ...TURNS);
    return 180 * (u < 1 ? u * u * (3 - 2 * u) * (0.55 + 0.45 * u) : 1);
  };

export const shut = (w) =>
  Math.max(
    sstep(w, STRUCK, STRUCK + 0.4) * (1 - sstep(w, 69.4, 72.4)),
    ...AIMS.map((a) => 0.42 * sstep(w, a[2], a[2] + 0.35) * (1 - sstep(w, a[2] + 0.8, a[2] + 1.9))),
  );

export const EDGES = (() => {
  const L = [9, 5, 8, 4, 1, 0, 11],
    Q = [9, 7, 10, 6, 3, 2, 11],
    o = [];
  for (const P of [L, Q])
    for (let i = 0; i < 6; i++)
      o.push([STARS[P[i]], STARS[P[i + 1]], lerp(179, STAR, i / 6), lerp(179, STAR, (i + 1) / 6)]);
  return o;
})();

const LIFE = [[-17, BEFORE.at(-1)[1]]],
  RISE = HEALS.map((h, i) => [h, 0.05 + (0.95 * (i + 1)) / HEALS.length]),
  blood = (s) => (s < HELP ? last(LIFE, s, 1) : last(RISE, s, 0.05)),
  fed = (s) => HEALS.reduce((k, h) => k + (s >= h ? 0.6 * Math.exp(-((s - h) * SIX) / 0.1) : 0), 0);

export const SAYS = [
    ...typing('你大声呼救', when(CATCH + 5) + 0.05, 0.05),
    when(BRAKE) + 0.16,
    when(BRAKE) + 0.36,
    when(BRAKE) + 0.58,
  ],
  HELPS = ['You', 'called', 'for', 'help...'],
  TYPES = spread(HELPS, ['你大声呼救...'], SAYS);
const WARM = 'o.r > .16 && o.g > o.r*.08 && o.b < o.r*.62',
  PAUSE_ = PAUSE.replace('o.r > .25 && o.g < o.r*.35 && o.b < o.r*.35', WARM),
  TAPE_ = TAPE.replace('o.r > .30 && o.g < o.r*.35 && o.b < o.r*.35', WARM);
if (!PAUSE_.includes(WARM) || !TAPE_.includes(WARM)) throw new Error('s6: the passes of light.js have changed');

const JOLTS = [
    [STRUCK, 15],
    [BLOWN, 9],
    [CLASH, 12],
    ...DASHED.map(([w]) => [w, 2.5]),
    ...OPENED.map((w) => [w, 4]),
    ...AIMS.map((a) => [a[2], 3]),
  ],
  GOLDS = [1, 0.91, 0.36],
  EMBER = [1, 0.42, 0.05];

async function build(S) {
  const [T, fly, clover, buttons, photo] = await Promise.all([
    table(S),
    shots(S, { n: 24, order: 56 }),
    S.image('assets/sand/clover.jpg'),
    S.image('assets/hall/buttons.png', true),
    S.image('assets/sand/draw.png', true),
  ]);
  fly.p.fresh = true;
  let st = null;
  const flat = { px: 0, py: 0 },
    storms = hail(S, [...CURTAIN, ...DARTS]),
    bursts = Z.several(T, 8, { frag: Z.BURST, w: 560, h: 560, order: 18, ...flat }),
    lines = Z.several(T, 6, { frag: Z.LINE, w: 60, h: 100, order: 16, ...flat }),
    false_ = Z.several(T, 7, { frag: Z.FALSE, w: 178, h: 178, order: 16, ...flat }),
    leaves = Z.several(T, 40, { frag: Z.CLOVER, texs: [clover], w: 100, h: 100, order: 16, ...flat }),
    echoes = Z.several(T, 14, { frag: Z.ECHO, w: 52, h: 52, order: 19, ...flat }),
    edges = Z.several(T, 12, { frag: Z.LINE, w: 24, h: 100, order: 19, ...flat });
  const holes = T.lay({ frag: Z.HOLES, w: W, h: H, ...flat, x: 0, y: 0, order: 20 }),
    button = T.lay({ frag: Z.BUTTON, texs: [buttons], w: 420, h: 200, order: 15, ...flat }),
    gather = T.lay({ frag: Z.GATHER, w: 520, h: 520, order: 19, ...flat }),
    beam = T.lay({ frag: Z.BEAM, w: 760, h: 760, y: -20, order: 21, ...flat }),
    black = T.lay({ frag: Z.BLACK, w: 300, h: 760, y: -20, order: 14, ...flat }),
    meet = T.lay({ frag: Z.MEET, w: 900, h: 420, order: 22, ...flat });
  const [hw, hh, hx0, hy0, long] = HANDS.draw,
    HANDS_ = [1, -1].map((side) =>
      S.add({
        frag: Z.HAND,
        texs: [photo],
        w: hw + 1700,
        h: hh,
        px: hx0 + 20,
        py: hy0,
        sx: side,
        order: 50,
        vis: false,
        v0: [hw, hh, long, 1.0],
      }),
    );
  const over = { over: true, order: 60 },
    bar = { frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }', ...over, vis: false, x: 592, y: 672, w: 96, h: 26 },
    under = S.add({ ...bar, x: 584, y: 664, w: 112, h: 42, order: 59, v0: [0, 0, 0, 0] }),
    was = S.add({ ...bar, v0: [0.47, 0, 0, 0] }),
    life = S.add({ ...bar, order: 61, v0: [1, 1, 0.02, 0] });
  const box = S.add({
      frag: 'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return min(e.x, e.y) < 5. ? vec4(1.) : vec4(0., 0., 0., 1.); }',
      ...over,
      order: 64,
      vis: false,
      x: 62,
      y: 132,
      w: 188,
      h: 240,
    }),
    says = text(S, HELPS, { x: 86, y: 152, k: 2.5, ...over, order: 65 });
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t);
      st = { s, says: shown(TYPES, t) };
      Object.assign(fx, {
        vignette: 0.2,
        bloom:
          0.17 +
          (s >= STRUCK - 0.4 && s < CANNON + 4 ? 0.1 * (1 - norm(s, CANNON + 1, CANNON + 4)) : 0) +
          (s >= CLASH && s < HELP ? 0.09 : 0),
        grain: 0.012,
      });
      fx.least = 8;
      if (DASHED.some(([d]) => s > d - 0.3 && s < d + 1.8)) fx.shutter = 0.14;
      const helped = s >= HELP,
        slow = s >= BRAKE && !helped ? slowed(s) : 0,
        still = slow > 0.25 ? sstep(slow, 0.25, 0.95) : 0,
        rolls =
          s >= BRAKE && !helped
            ? 0.75 * Math.sin(Math.PI * clamp(((s - BRAKE) * SIX) / 0.4))
            : helped
              ? 0.8 * Math.exp(-((s - HELP) * SIX) / 0.05)
              : 0;
      fx.trip = [];
      if (still > 0.01) fx.trip.push({ frag: PAUSE_, v0: [still, t, 0, 0], v1: [0.5, 0.5, 3, 0] });
      if (rolls > 0.02)
        fx.trip.push({
          frag: TAPE_,
          v0: [rolls, t, 1.05 - 1.15 * norm(s, BRAKE, HELP + 0.6) ** 0.7, 0.05],
          v1: [0, 0, 0, 0],
          v2: [0, 0, 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
    },
    pose(t, c, world) {
      const s = since(t),
        helped = s >= HELP,
        w = helped ? s : taped(s),
        O = [],
        [hx, hy] = heart(s),
        D = sun(w),
        k = size(s) / 16,
        tick = Math.floor(t * 30),
        slowT = Math.floor(s * 0.5),
        ago = (q) => (s - q) * SIX;
      world.bg = [0, 0, 0, 0];
      Object.assign(c, { x: 640, y: 360, z: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0, fov: 26 });

      const look = [clamp((hx - D[0]) / 900, -0.3, 0.3), clamp((hy - D[1]) / 1100, -0.25, 0.3)],
        storm = s < -4 ? (1 - sstep(s, -9, -4)) * sstep(s, -16, -15.2) : 0,
        dusk = helped ? sstep(s, FULL, 176) + sstep(s, 175, STAR) : 0,
        dark = helped ? 0 : 0.9 * sstep(w, CATCH, CATCH + 6),
        A = acts(s),
        rec =
          LEAVES.reduce((m, q) => m + (w >= q && w < q + 8 ? kick((w - q) * SIX, 0.15, 0.5) : 0), 0) * (helped ? 0 : 1),
        P0 = [640, 285],
        G_ = gathered(s),
        lance = helped ? null : LANCE.at(w),
        fights = s >= CLASH && !helped;
      if (!helped)
        for (const [q, a] of JOLTS) {
          const u = (w - q) * SIX;
          if (u > 0 && u < 0.6) {
            c.y += a * kick(u, 0.13, 0.4);
            c.x += 0.5 * a * kick(u, 0.1, 0.4) * (hash(q) > 0.5 ? 1 : -1);
          }
        }
      if (!helped && w >= STRUCK) c.zoom *= 1 + 0.035 * kick((w - STRUCK) * SIX, 0.22, 0.4);
      if (fights) {
        c.x += 3.2 * wander(s * 3.7, 1);
        c.y += 3.2 * wander(s * 3.3, 6);
        c.zoom *= 1 + 0.05 * sstep(s, CLASH, 142);
      }
      if (s >= SET) {
        const th = turned(s),
          off = lerp(-75, -36, th / 180),
          r = (th * Math.PI) / 180;
        c.roll = th;
        c.x = P0[0] + off * Math.sin(r);
        c.y = P0[1] - off * Math.cos(r);
        c.zoom =
          1 + 0.045 * kick(ago(BEATS), 0.3, 0.4) * (s >= BEATS ? 1 : 0) + 0.13 * norm(s, BEATS + 1, END + 4) ** 1.6;
      }
      const lamps = [];
      if (A) lamps.push([640, A.y, 90 * A.k, 0.96, A.lit ? [1, 1, 0.12] : EMBER]);
      if (G_ && !fights) lamps.push([hx, hy, 26 + 74 * G_.k, 0.92 * G_.k, GOLDS, 1]);
      if (fights)
        lamps.push([640, front(s), 120 + 24 * wander(s * 6, 2), 0.95, GOLDS, 1.3], [hx, hy, 74, 0.8, GOLDS, 1]);
      const mine = fights
          ? {
              w: s < 142.4 ? lerp(30, 25, sstep(s, BRAKE, 140)) : lerp(30, 92, E.in(norm(s, 142.4, HELP))),
              y: rises(s),
            }
          : null,
        light = lance
          ? [LANCE.x, lance.w, lance.top, lance.tail, ...GOLDS, 1]
          : mine
            ? [640, mine.w, mine.y, hy - 12, ...GOLDS, 1]
            : null;
      T.show({
        ride: ridden(w),
        horizon: lerp(470, 304, sstep(s, -15, -3)),
        clock: t,
        storm,
        sun: D,
        lid: helped ? 0 : shut(w),
        eye: helped ? 0 : sstep(s, OPENS, OPENS + 0.6),
        pupil: pupil(w) + 0.1 * rec - 0.07 * (G_ && w < CANNON ? G_.k : 0),
        gaze: look,
        heap: 1 - sstep(s, -15, -6),
        sky: sstep(s, -14, 0),
        dark,
        day: dusk,
        green: helped ? 0.42 * (1 - sstep(s, 158, 172)) : 0,
        night: helped ? sstep(s, FULL + 3, STAR - 1) : 0,
        sunk: 620 * E.in(norm(s, FULL + 6, STAR + 2)),
        pic: storm > 0 || s >= SNOW ? tick % 997 : 0,
        snow: sstep(s, SNOW - 0.2, SNOW + 0.6),
        bright: helped ? 1 + 0.5 * Math.exp(-ago(HELP) / 0.12) : 1,
        blown: helped || w < BLOWN ? 0 : 22 + 84 * (w - BLOWN),
        thin: helped ? 0 : sstep(w, -2, 6),
        lamps,
        beam: light,
      });

      storms.show(helped || s < -1 ? null : w);
      const bad = [];
      if (!helped)
        for (const f of FALSES)
          if (w > f.from && w < f.hit) {
            const u = norm(w, f.from, f.stands),
              o = E.out(u),
              jump = SALVOS.reduce((m, q) => m + (w >= q && w < q + 4 ? kick((w - q) * SIX, 0.09, 0.4) : 0), 0),
              j = w > f.stands ? 7 : 3;
            if (w > f.stands && hash(slowT * 3.1 + f.i) < 0.1) continue;
            bad.push({
              S: lerp(20, 72, o),
              x: lerp(D[0], f.x, o) + j * (hash(slowT + f.i * 7) - 0.5),
              y: lerp(D[1], f.y, o) - 9 * jump + j * (hash(slowT * 1.7 + f.i * 5) - 0.5),
              wrong:
                f.wrong > 4 || (w > f.stands && hash(slowT * 2.3 + f.i) < 0.3)
                  ? Math.floor(5 * hash(slowT * 5.9 + f.i))
                  : f.wrong,
              rz: 16 * (hash(slowT * 2.9 + f.i * 3) - 0.5) + 300 * (1 - o) * (f.i % 2 ? 1 : -1),
            });
          }
      false_.put(bad, (p, q) => {
        Z.mid(p, q.x, q.y, 1, q.rz);
        p.v0 = [q.S, q.wrong, slowT % 97, 1];
      });

      const Q = helped
        ? []
        : AIMED.filter((o) => ago(o.hit) >= 0 && ago(o.hit) < 0.6).map((o) => ({
            x: o.x ?? heart(o.hit)[0],
            y: o.y - (o.what === 'flower' ? 34 : FRONT),
            t: ago(o.hit),
            r: o.what === 'flower' ? 0 : 11,
            y6: 1,
            far: { golden: 130, false: 175, flower: 95 }[o.what],
            seed: o.hit * 1.7,
          }));
      if (!helped && w >= STRUCK && w < STRUCK + 9)
        Q.push({
          x: LANCE.x * 0.5 + 320,
          y: D[1] + 20,
          t: (w - STRUCK) * SIX,
          r: 60,
          y6: 0,
          far: 620,
          seed: 4,
          S: 1700,
        });
      if (helped && ago(HELP) < 0.8)
        Q.push({ x: 640, y: sun(STOOD)[1], t: ago(HELP), r: 96, y6: 0, far: 720, seed: 9, S: 1800 });
      bursts.put(Q, (p, q) => {
        p.w = p.h = q.S || 560;
        Z.mid(p, q.x, q.y);
        p.v0 = [q.r, q.t, q.seed, q.y6];
        p.v1 = [q.far, 0, 0, 0];
      });
      const beat = s >= BEATS ? kick(ago(BEATS), 0.35, 0.35) : 0,
        M = [];
      for (const [x, y, z] of STARS)
        if (s >= z)
          M.push(x, y, (11 + 9 * Math.exp(-ago(z) / 0.05)) * (1 - 0.35 * sstep(s, 172, 180)) * (1 + 0.8 * beat), 1);
      while (M.length < 68) M.push(0, 0, 0, 0);
      holes.vis = true;
      holes.more = M;
      const line = (p, a, b, wide, back) => {
        const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
        Object.assign(p, {
          h: Math.max(3, n),
          px: p.w / 2,
          py: 0,
          x: a[0] - p.w / 2,
          y: a[1],
          rz: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90,
        });
        p.v0 = [back, wide, 0, 0];
      };
      edges.put(
        EDGES.filter((e) => s > e[2]),
        (p, [a, b, from, to]) => {
          const u = norm(s, from, to);
          line(p, a, [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], 1.7 + 1.6 * beat, 0);
        },
      );

      const D_ = helped ? [] : DASHED.filter(([q]) => w >= q && w < q + 6);
      lines.put(
        [
          ...D_.map(([q, a, b]) => ({
            a,
            b: [lerp(a[0], b[0], norm(w, q, q + 1.5)), lerp(a[1], b[1], norm(w, q, q + 1.5))],
            wide: 4,
            back: norm(w, q + 1, q + 6),
          })),
          ...(!helped && w >= CANNON + LASTS && w < CANNON + 10
            ? [
                {
                  a: [LANCE.x, LANCE.y + 14],
                  b: [LANCE.x, D[1] + R - 8],
                  wide: 26,
                  back: norm(w, CANNON + LASTS, CANNON + 10),
                  ends: 70,
                },
              ]
            : []),
        ],
        (p, q) => {
          line(p, q.a, q.b, q.wide, q.back);
          p.v0[2] = q.ends || 0;
        },
      );
      echoes.put(
        D_.flatMap(([q, a, b]) =>
          Array.from({ length: 4 }, (_, i) => {
            const u = (i + 0.15) / 4,
              v = w - (q + 1.5 * u);
            return v < 0.12 || v > 3.6
              ? null
              : { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), k: (0.7 + 0.3 * u) * (1 - v / 3.6), seed: i + q };
          }),
        ).filter(Boolean),
        (p, q) => {
          Z.mid(p, q.x, q.y);
          p.v0 = [2, q.k, q.seed, 0];
        },
      );

      gather.vis = !!G_ && !fights;
      if (gather.vis) {
        Z.mid(gather, hx, hy);
        gather.v0 = [G_.k, G_.u, G_.u > 9 ? 3 : 1, 230];
      }
      beam.vis = !!lance || !!mine;
      if (lance) {
        beam.x = LANCE.x - 380;
        beam.v0 = [lance.w, lance.u, 5, lance.k];
        beam.v1 = [lance.top + 20, lance.tail + 20, 1, lerp(1.5, 4.2, norm(lance.u, LASTS, LASTS + 1))];
      } else if (mine) {
        beam.x = 640 - 380;
        beam.v0 = [mine.w, s - CLASH, 8, 0.35 + 0.5 * sstep(s, 142.4, HELP)];
        beam.v1 = [mine.y + 20, hy + 6, 0, 1.7];
      }
      black.vis = fights;
      if (fights) {
        black.x = 640 - 150;
        black.v0 = [
          lerp(46, 50, sstep(s, BRAKE, 140)) * (1 - 0.45 * sstep(s, 142.4, HELP)) * E.out(norm(s, CLASH, CLASH + 0.4)),
          s - CLASH,
          2,
          0,
        ];
        black.v1 = [sun(w)[1] + 20, lerp(366, front(s), E.out(norm(s, CLASH, CLASH + 0.42))) + 20, 0, 0];
      }
      meet.vis = fights && s > CLASH + 0.38;
      if (meet.vis) {
        Z.mid(meet, 640, front(s));
        meet.v0 = [0.8 + 0.2 * Math.sin(s * 9) + 0.6 * Math.exp(-(s - CLASH - 0.38) / 0.4), s, 3, mine.w];
      }

      button.vis = !!A;
      if (A) {
        button.w = 110 * A.k + 60;
        button.h = 42 * A.k + 60;
        Z.mid(button, A.x, A.y);
        button.v0 = [A.lit ? 1 : 0, A.k, 1, 0];
      }
      leaves.put(helped ? CLOVERS.map((q) => ({ q, g: glass(q, s) })).filter((e) => e.g) : [], (p, { q, g }) => {
        p.w = p.h = g.S * 1.6;
        Z.mid(p, g.x, g.y, 1, (g.a * 180) / Math.PI);
        p.v0 = [q.j % 4, g.on, 0, 0];
      });

      const G = helped ? [] : hands(w);
      HANDS_.forEach((p, i) => {
        const g = G.find((q) => q.side === (i ? -1 : 1));
        p.vis = !!g;
        if (g) {
          Object.assign(p, { x: g.at[0] - hx0 - 20, y: g.at[1] - hy0, s: 0.56 * (1 + 0.05 * g.up), rz: g.rz });
          p.v1 = [1, 0.66, 0.24, 0];
        }
      });
      const shot = helped
          ? 0
          : AIMED.reduce((m, o) => Math.max(m, w >= o.w ? Math.exp(-((w - o.w) * SIX) / 0.05) : 0), 0),
        ready = G_ && G_.full && !fights && Math.floor(t * 30) % 2 ? 1 : 0,
        K = k * (1 + 0.13 * shot + 0.1 * (G_ ? G_.k : 0) + 0.25 * Math.min(1, fed(s)) + 0.35 * beat);
      for (const [a, b] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
        [-0.8, -0.8],
        [0.8, -0.8],
        [-0.8, 0.8],
        [0.8, 0.8],
      ])
        O.push({
          k: 'heart',
          x: hx + a * 1.35 * K,
          y: hy + b * 1.35 * K,
          z: 1,
          s: K,
          r: Math.PI,
          c: [0.2, 0.085, 0.02],
          lay: 1,
          bri: 1,
        });
      O.push({
        k: 'heart',
        x: hx,
        y: hy,
        z: 2,
        s: K,
        r: Math.PI,
        c:
          s < BEATS
            ? ready
              ? [1, 1, 0.72]
              : SOUL.yellow
            : SOUL.red.map((v, i) => lerp(v, SOUL.yellow[i], Math.exp(-ago(BEATS) / 0.05))),
        lay: 1,
        bri: 1,
      });
      fly.set(O);
      fly.shut(0);
      under.vis = was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(s)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * Math.min(1, fed(s)), 0];
      box.vis = t >= SAYS[0] - 0.02 && !helped;
      says.show(box.vis ? st.says : 0);
    },
  };
}
export const S6 = [{ id: 's6', name: '黄 · 正义 · 沙与灯', t0: when(STORM), t1: when(END), build }];
