import { SIX, bar, E, clamp, lerp, norm, sstep, hash, last, wander } from '../engine/anim.js';
import { SHARDS, PETAL, THICK, aim, lake } from '../ui/lake.js';
import { souls } from '../ui/souls.js';
import { SIXTH } from '../data/souls.js';
import { qmul, qx, qy, qz, qrot } from '../ui/voxel.js';
import { giant, FACE } from '../ui/giant.js';
import { body, SIXFOLD } from '../ui/body.js';
import { ours as frame } from '../ui/ours.js';
import { order, prompt } from '../ui/prompt.js';
import { line, sprite } from '../ui/pix.js';
import { lines } from '../ui/shots.js';
import { snowed } from '../ui/snowed.js';

export const START = 216,
  END = 272,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;
const RAD = Math.PI / 180,
  mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)),
  add = (a, b) => a.map((v, i) => v + b[i]);
const slerp = (a, b, k) => {
  let d = a.reduce((m, v, i) => m + v * b[i], 0),
    q = b;
  if (d < 0) {
    d = -d;
    q = b.map((v) => -v);
  }
  if (d > 0.9995) {
    const r = mix3(a, q, k),
      n = Math.hypot(...r);
    return r.map((v) => v / n);
  }
  const w = Math.acos(d),
    x = Math.sin((1 - k) * w) / Math.sin(w),
    y = Math.sin(k * w) / Math.sin(w);
  return a.map((v, i) => v * x + q[i] * y);
};

export const WATER = 560,
  O = [640, 500, 300],
  RING = 640,
  WAY = 330,
  BEHIND = 170,
  TOUR = 32,
  STEP = 16,
  SHEET = O[2] + 620,
  EYE = 1559.3;

const round = (deg, far, up) => [O[0] + far * Math.sin(deg * RAD), WATER - up, O[2] - far * Math.cos(deg * RAD)];

export const LANDS = [21, 22.5, 24.5, 25.5, 23.5, 22];
const STANDS = [
    [5, -7, 70],
    [-9, 6, 60],
    [4, -8, 40],
    [-5, 7, 45],
    [8, -6, 65],
    [-6, -8, 75],
  ],
  lowest = (i) => {
    const r = STANDS[i][0] * RAD;
    return Math.max(...SHARDS[i].pts.map(([x, y]) => x * Math.sin(r) + y * Math.cos(r)));
  };
const HOME = SHARDS.map((s, i) => ({
  at: round(60 * i, RING, lowest(i) - STANDS[i][2]),
  q: qmul(qy(-60 * i), qmul(qx(STANDS[i][1]), qz(STANDS[i][0]))),
}));

const RISES = [224, 240],
  CALYX = 20;
export const FLOWER = [640, 445, 300],
  bloomAt = (s) => [FLOWER[0], FLOWER[1] - 62 * E.io(norm(s, ...RISES)) + 2.5 * Math.sin(s * 0.16), FLOWER[2]],
  GATHER = [126.5, 143],
  OPENS = [140, 158],
  spun = (s) => 0.95 * Math.max(0, s - GATHER[0]) + (s > 224 ? 0.085 * (s - 224) ** 2 : 0);

export const shutIn = (s) =>
  lerp(lerp(74, 20, E.io(norm(s, ...OPENS))), 2, E.io(norm(s, 224, 242))) + 1.4 * wander(s * 0.05, 3);
const TILT = 16,
  petalAt = (i, s) => {
    const phi = 30 + 60 * i + spun(s),
      q0 = qmul(qx(TILT), qz(phi)),
      q = qmul(q0, qx(-shutIn(s))),
      arm = qrot(q0, [0, -CALYX - 12 * sstep(s, 226, 242), 0]),
      half = qrot(q, [0, -PETAL.long, 0]);
    return { at: add(bloomAt(s), add(arm, half)), q };
  };

export const piece = (i, s) => {
  if (s <= GATHER[0]) return stood(i, s);
  const u = norm(s, GATHER[0] + 0.55 * i, GATHER[1] - 0.4 * (5 - i)),
    a = stood(i, s),
    b = petalAt(i, s),
    k = E.io(u),
    up = Math.sin(Math.PI * u);
  return { at: add(mix3(a.at, b.at, k), [0, -190 * up * up, i === 3 ? 60 * up : 0]), q: slerp(a.q, b.q, k) };
};
const stood = (i, s) => {
  const P = SHARDS[i].at,
    from = [P[0], P[1], SHEET],
    L = LANDS[i],
    to = HOME[i],
    u = norm(s, 0.6, L),
    out = E.io(u) * 0.55 + 0.45 * u,
    a = s - L,
    side = P[0] < 640 ? -1 : 1;
  if (s <= 0.6) return { at: from, q: [0, 0, 0, 1] };
  const over = Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 1.2,
    at = [
      i === 3
        ? lerp(from[0], to.at[0], E.io(norm(s, 20.8, L))) - 470 * over
        : lerp(from[0], to.at[0], out) + side * 150 * over,
      lerp(from[1], to.at[1], u ** 2.6) + (P[1] - 340) * 0.22 * over,
      lerp(SHEET, to.at[2], out),
    ];
  const dip = a > 0 ? 26 * Math.exp(-a * 0.16) * Math.sin(a * 0.55) + 3.5 * wander(s * 0.05, i * 3) : 0,
    sway = a > 0 ? 5 * Math.exp(-a * 0.12) * Math.sin(a * 0.42 + i) + 0.9 * wander(s * 0.04, i * 5 + 1) : 0;
  at[1] += dip;
  return {
    at,
    q: qmul(
      slerp([0, 0, 0, 1], to.q, E.io(u)),
      qmul(qx(sway - 34 * over * (P[1] < 340 ? 1 : -1)), qy(side * 30 * over)),
    ),
  };
};

const turned = (s) => {
  const x = clamp((s - TOUR) / STEP, 0, 6),
    n = Math.min(5, Math.floor(x)),
    u = x - n;
  return 60 * (n + 0.36 * u + 0.64 * E.io(norm(u, 0.22, 1)));
};
const BACK = [128, 147],
  HOMEWARD = [158, 178],
  FAR = [640, 236, 1960];
export const lens = (s) => {
  if (s > BACK[0]) {
    const u = E.io(norm(s, ...BACK)),
      v = E.io(norm(s, ...HOMEWARD)),
      a = [640, lerp(500, 452, u), lerp(O[2] + BEHIND, FLOWER[2] + 640, u) + 14 * norm(s, 146, 164)],
      b = FAR;
    return {
      eye: mix3(a, b, v),
      yaw: 0,
      pitch: 0,
      roll: 0,
      fov: lerp(40, 26, v),
      focus: lerp(lerp(560, 640, u), FAR[2] - FLOWER[2], v),
    };
  }
  const u = norm(s, 0, 30),
    e = 0.07 * u + 0.93 * u * u * (3 - 2 * u),
    th = turned(s),
    here = add(round(th + 180, BEHIND, WATER - 500), [0, 0, 0]),
    start = [640, 360, SHEET + EYE];
  const eye = [
    lerp(start[0], here[0], sstep(s, 12, 32)),
    lerp(start[1], 500, E.io(norm(s, 8, 30))),
    lerp(start[2], O[2] + BEHIND, e),
  ];
  if (s >= TOUR) for (const k of [0, 1, 2]) eye[k] = here[k];
  return {
    eye,
    yaw: -th,
    pitch: 0,
    roll: 0,
    fov: lerp(26, 40, sstep(s, 5, 28)),
    focus: lerp(EYE, 560, sstep(s, 8, 30)),
  };
};

const LEAD = 9,
  GAP = 8.6,
  orbit = (s, back = 0) => {
    const a = LEAD + (60 * (s - TOUR)) / STEP - back;
    return round(a, WAY + 16 * Math.sin(a * 0.05 + 1), 50 + 20 * Math.sin(a * 0.062));
  };
const NEST = [130, 146],
  heartOf = (s) => add(bloomAt(s), [0, -4 + 3 * Math.sin(s * 0.2), 34]),
  ring = (i, s) => {
    const phi = (60 * i + spun(s)) * RAD,
      r = 88,
      p = qrot(qx(TILT), [r * Math.sin(phi), -r * Math.cos(phi), 46]);
    return add(bloomAt(s), p);
  };
export const ours = (s) => (s < NEST[0] ? went(s) : mix3(went(s), heartOf(s), E.io(norm(s, ...NEST))));
const went = (s) => {
  const line = [640, lerp(320.5, 510, sstep(s, 2, 26)), SHEET - 29 * s];
  return s < 20 ? line : mix3(line, orbit(s), sstep(s, 20, 34));
};

export const COMES = SIXTH.map((_, i) => TOUR + STEP * i);
export const follower = (i, s) =>
  s > CLIMBS
    ? { v: 1, at: mix3(flown(i, s), home(i, s), E.io(norm(s, CLIMBS + 0.5 * i, CLIMBS + 7 + 0.5 * i))) }
    : s > GOES[i].from
      ? { v: 1, at: flown(i, s) }
      : s < NEST[0]
        ? followed(i, s)
        : { v: 1, at: mix3(followed(i, s).at, ring(i, s), E.io(norm(s, NEST[0] + 0.7 * i, NEST[1] + 0.9 * i))) };
const WIDE = SIXTH.map((_, i) => (i - 2.5) * 70),
  flown = (i, s) =>
    s < TAKES - 5 + 0.4 * i
      ? tugs(i, s)
      : mix3(tugs(i, s), seat(i, s, WIDE), E.io(norm(s, TAKES - 5 + 0.4 * i, TAKES + 0.4)));
const tugs = (i, s) => {
  const g = GOES[i],
    a = ring(i, s),
    b = stageOf(HOLD[i]),
    u = E.io(norm(s, g.from, g.there)),
    o = Math.sin(Math.PI * u),
    k = pull(i, s),
    after = s > g.off ? E.out(norm(s, g.off, g.off + 3)) : 0;
  return add(mix3(a, b, u), [
    side(i) * (120 * o + 2 * k + 46 * after),
    -40 * o - 0.8 * k + 14 * after,
    90 * o + 60 * after,
  ]);
};
const followed = (i, s) => {
  const v = norm(s, COMES[i] - 1.5, COMES[i] + 10),
    k = E.io(v),
    p = piece(i, s).at,
    th = 60 * i,
    deep = [
      O[0] + (RING + 230) * Math.sin(th * RAD),
      Math.min(p[1], WATER - 130),
      O[2] - (RING + 230) * Math.cos(th * RAD),
    ],
    b = Math.sin(Math.PI * v);
  return {
    v,
    at: add(mix3(deep, orbit(s, GAP * (i + 1)), k), [
      -60 * b * Math.sin(th * RAD),
      -46 * b,
      60 * b * Math.cos(th * RAD),
    ]),
  };
};

const HOSE = [3, 0, 4, 5, 2, 1],
  dotsOf = ([x, y, z]) => [x / 2, (y + 120) / 2, z / 2],
  stageOf = ([x, y, z]) => [2 * x, 2 * y - 120, 2 * z],
  on4 = (p, u) => {
    const v = 1 - u;
    return [0, 1, 2].map(
      (k) => p[0][k] * v * v * v + 3 * p[1][k] * v * v * u + 3 * p[2][k] * v * u * u + p[3][k] * u * u * u,
    );
  };

export const GOES = SIXTH.map((_, i) => ({
    from: 159 + 0.7 * i,
    there: 170 + 0.6 * i,
    off: [176, 178, 180, 181.5, 183, 184][i],
  })),
  HOLD = SIXTH.map((_, i) => {
    const p = on4(SIXFOLD[HOSE[i]].p, [0.99, 0.9, 0.9, 0.9, 0.99, 0.9][i]);
    return [p[0] + (p[0] < 320 ? -6 : 6), Math.max(p[1], -2), 34];
  });
const pull = (i, s) => {
    const g = GOES[i],
      u = norm(s, g.there + 0.5, g.off);
    return s < g.off ? 9 * u * u + 1.6 * u * Math.sin(s * 5.3 + i) : 0;
  },
  side = (i) => (HOLD[i][0] < 320 ? -1 : 1);

const fallen = (h, i, s) => {
  const a = (s - GOES[i].off) * SIX,
    d = side(i),
    k = pull(i, s);
  if (a < 0)
    return {
      ...h,
      p: h.p.map((q, j) => [q[0] + (j > 1 ? d * k * (j - 1) * 0.6 : 0), q[1] - (j > 1 ? k * 0.25 : 0), q[2]]),
      glow: 0.9 + 0.7 * norm(s, GOES[i].there, GOES[i].off),
    };
  const g = 620 * a * a,
    w = 30 * Math.sin(a * 5 + i) * Math.min(1, a * 2);
  return {
    ...h,
    p: h.p.map((q, j) => [
      q[0] + d * [0, 40, 130, 190][j] * E.out(norm(a, 0, 0.7)) + w * [0, 0.2, 0.6, 1][j],
      q[1] + g * [0, 0.25, 0.75, 1.15][j],
      q[2] + [0, 0, 20, 40][j] * Math.min(1, a * 3),
    ]),
    glow: 1.6 * Math.exp(-a / 0.16),
  };
};

export const TAKES = 187,
  BROUGHT = 197,
  WRITES = SIXTH.map((_, k) => 199 + 2 * k),
  WHITE = 214,
  SAYING = "* Flowey's DEFENSE dropped to 0!",
  PAIRS = [
    [0, 6],
    [6, 11],
    [11, 15],
    [15, 19],
    [19, 27],
    [27, 32],
  ];
const HALF = [345, 38],
  BOXZ = 420,
  THERE = [640, 292],
  HERE = [640, 523],
  boxAt = (s) => {
    const u = E.io(norm(s, TAKES + 1.5, BROUGHT)),
      k = norm(s, TAKES, TAKES + 1.5) * (1 - u);
    return [lerp(THERE[0], HERE[0], u), lerp(THERE[1], HERE[1], u) + 5 * k, BOXZ];
  },
  KD = 2.35;

const seat = (i, s, wide) => {
  const B = boxAt(s),
    u = E.io(norm(s, BROUGHT - 2 + 0.3 * i, BROUGHT + 1.5 + 0.3 * i)),
    a = [B[0] + (i - 2.5) * 88, B[1] + HALF[1] + 19, B[2] + 6],
    b = [B[0] + wide[i], B[1] - HALF[1] - 19, B[2] + 6],
    q = s - WRITES[i];
  return add(mix3(a, b, u), [
    0,
    (q > -0.4 && q < 1.6 ? 9 * Math.sin((Math.PI * (q + 0.4)) / 2) : 0) - 30 * Math.sin(Math.PI * u),
    0,
  ]);
};

export const CLIMBS = 224,
  WAKES = 240,
  SNOW = 256;

export const BREATHS = [
    [1.05, 1.35, 0.3, 0.85],
    [1.15, 1.45, 0.3, 1],
    [0.75, 0, 0, 1.15],
  ],
  CONTACT = [
    [0, 0.16],
    [3.1, 0.05],
    [3.9, 0.24],
    [6.2, 0.1],
    [6.8, 0.34],
    [8.7, 0.3],
    [10.1, 0.12],
    [10.7, 0.52],
    [12.2, 0.46],
    [13.6, 0.2],
    [14.1, 0.8],
    [15, 1],
  ];
const breath = (s) => {
  let q = (s - 159) * SIX - 0.15;
  for (const [a, b, gap, h] of BREATHS) {
    if (q < 0) return 0;
    if (q < a) return h * E.io(q / a);
    if (!b) return h * Math.exp(-Math.max(0, s - WAKES) / 0.8);
    q -= a + 0.08;
    if (q < 0) return h;
    if (q < b) return h * (1 - E.io(q / b));
    q -= b + gap;
  }
  return 0;
};
const awake = (s) => norm(s, WAKES, WAKES + 1.2),
  home = (i, s) => {
    const phi = (60 * i + spun(s)) * RAD,
      r = 92,
      p = qrot(qx(TILT), [r * Math.sin(phi), -r * Math.cos(phi), 60]);
    return add(bloomAt(s), p);
  };

const RAIN = [132, 176],
  FALL = 44;
export const DROPS = Array.from({ length: 96 }, (_, i) => {
  const s = RAIN[0] + 4 + (RAIN[1] - RAIN[0]) * ((i + hash(i * 3.1)) / 96),
    z = 300 + 520 * (hash(i * 7.7) - 0.35),
    far = 160 + 560 * hash(i * 5.3);
  return { i, s, z, x: 640 + (i % 2 ? 1 : -1) * far, c: SIXTH[i % 6].c };
});

const THINGS = SIXTH.flatMap((_, i) =>
  Array.from({ length: 6 }, (_, j) => ({
    i,
    j,
    s: COMES[i] - 1 + 0.9 * j,
    h: 17 + 9 * hash(i * 6 + j),
    a: (hash(i * 11 + j * 3) - 0.5) * 46,
    up: 70 + 190 * hash(i * 5 + j * 9),
    far: 470 - 110 * hash(i * 3 + j * 4),
    spin: 2.5 * (hash(i + j * 7) - 0.5),
  })),
);
const thingAt = (q, s) => {
  const v = norm(s, q.s, q.s + 9),
    k = E.out(v),
    th = 60 * q.i,
    P = round(th + q.a * 0.35, RING + 160, 150),
    T = round(th + q.a + 0.5 * (s - q.s), q.far, q.up + 8 * Math.sin(s * 0.13 + q.j * 2));
  return { at: mix3(P, T, k), v, r: q.spin * 0.12 * (s - q.s) + q.j };
};

export const grins = (u, t) => ({
  tick: Math.floor(t * 30) % 997,
  face: sstep(u, 0.5, 6),
  dot: lerp(8.2, 10.8, E.in(norm(u, 0, 16))),
  pic:
    FACE.laugh +
    last(
      [
        [0, 0],
        [5, 2],
        [6.5, 4],
        [8, 6],
        [10, 8],
        [12, 10],
        [13, 13],
        [14, 15],
        [15, 16],
      ],
      u,
      0,
    ),
});

async function build(S) {
  const [L, Q, him] = await Promise.all([
    lake(S, { behind: 1, before: 30 }),
    souls(S, { order: 40 }),
    giant(S, { order: 10 }),
  ]);
  const letters = line(S, SAYING),
    wide = PAIRS.map(([a, b]) => ((letters.ends[a] + letters.ends[b]) / 2 - letters.w / 2) * KD),
    box = frame(S, { order: 36 }),
    his = prompt(S, { w: 2 * HALF[0] + 52, h: 2 * HALF[1] + 52, dot: 2.35, order: 36.1 }),
    nothing = order(S, [' ']),
    rain = lines(S, { n: 96, order: 33 }),
    words = PAIRS.map((_, i) =>
      [0, 1].map((w) =>
        sprite(S, letters.tex, {
          k: KD,
          x: 0,
          y: 0,
          z: BOXZ + 2,
          order: 37 + 0.1 * w,
          vis: false,
          v1: [...(w ? [1, 1, 1] : SIXTH[i].ink), 1],
        }),
      ),
    );
  WIDE.splice(0, 6, ...wide);
  box.p.fresh = rain.p.fresh = true;
  const snow = await snowed(S, { order: 20 });
  let st = null;
  const sleeper = (s, t, H) => {
    const seen = sstep(s, 158, 172);
    if (seen <= 0) return him.off();
    const [parts, hoses] = body(t, {
      wild: lerp(0.1, 1, awake(s)),
      creep: lerp(0.3, 1.2, sstep(s, 228, 242)),
      look: (g) => {
        const k = 1 - awake(s),
          j = k > 0 ? 0 : 1.2 * (hash(Math.floor(t * 24)) - 0.5);
        return g === 'eye'
          ? [j, -17 * k + 5 * (1 - k)]
          : g === 'flip'
            ? [j, -9 * k + 4 * (1 - k)]
            : [j, -10 * k + 6 * (1 - k)];
      },
      lid: () => (s < WAKES ? 0 : s < WAKES + 0.45 ? 1 : s < WAKES + 0.9 ? 2 : 3),
      jolt:
        s > WAKES
          ? [
              (hash(Math.floor(t * 30)) - 0.5) * (1 + 5 * norm(s, 246, 256) + 7 * Math.exp(-(s - WAKES) / 1.5)),
              3 * Math.exp(-(s - WAKES) / 1.2) - 6 * breath(s),
            ]
          : [0, -6 * breath(s)],
    });
    const L = hoses.map((h) => (h.g === 'six' ? fallen(h, HOSE.indexOf(h.soul), s) : h)),
      lamps = [];
    SIXTH.forEach((_, i) => {
      lamps[HOSE[i]] = [...dotsOf(H[i]), 3.4 * seen];
    });
    const lit = s < WAKES ? 0 : (0.45 + 0.8 * last(CONTACT, s - WAKES, 0)) * (0.9 + 0.1 * hash(Math.floor(t * 30)));
    him.set(parts, L, {
      lamp: [320, 66, 90, 1.7 * lit],
      colour: [0.8, 0.9, 1],
      face: 0,
      bright: 1.15 * lit,
      snow: 1,
      all: 0.066 * seen,
      depth: 620,
      reach: 200,
      souls: lamps,
      front: [[...dotsOf([FLOWER[0], FLOWER[1] - 60, FLOWER[2] + 40]), 2.7 * seen, [0.98, 0.9, 0.8], 460]],
      clock: t,
    });
  };
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t),
        tick = Math.floor(t * 30) % 997;
      Object.assign(fx, { vignette: 0.22, bloom: 0.16, grain: 0.012 });
      fx.least = 10;
      st = { s };
      const P = SHARDS.map((_, i) => {
          const p = piece(i, s),
            a = s - COMES[i],
            on = a < -3 ? 0 : sstep(a, -3, 0) * (1 - 0.35 * sstep(a, 14, 22));
          return {
            ...p,
            on,
            open: E.out(norm(a, -3, 1.5)),
            old: 1 - sstep(s, 3 + 0.8 * i, 13 + 0.8 * i),
            white: a > 0 ? 0.35 * Math.exp(-a / 2.2) : 0,
            run: 240 + 900 * norm(s, 0, 1.3),
          };
        }),
        bloom = sstep(s, 131, 146);
      const hearts = [
          [...ours(s), 1],
          ...SIXTH.map((_, i) => {
            const f = follower(i, s);
            return [...f.at, 0.9 * sstep(f.v, 0.25, 0.6)];
          }),
        ],
        rings = [
          ...DROPS.filter((q) => s > q.s && s < q.s + 9)
            .slice(-6)
            .map((q) => [q.x, q.z, (s - q.s) * SIX, 0.13 * Math.exp((-(s - q.s) * SIX) / 0.5)]),
          ...GOES.flatMap((g, i) => {
            const a = (s - g.off) * SIX - 0.72;
            return a < 0 || a > 3
              ? []
              : [[640 + side(i) * [430, 330, 470, 380, 420, 300][i], 90 + 20 * i, a, 0.3 * Math.exp(-a / 0.9)]];
          }),
          ...SHARDS.flatMap((_, i) => {
            const a = (s - GATHER[0] - 0.55 * i - 3) * SIX,
              h = HOME[i].at;
            return a < 0 || a > 3 ? [] : [[h[0], h[2], a, 0.26 * Math.exp(-a / 0.8)]];
          }),
          ...LANDS.flatMap((l, i) => {
            const a = (s - l) * SIX;
            if (a < 0 || a > 5) return [];
            const h = HOME[i].at;
            return [
              [h[0], h[2], a, 0.34 * Math.exp(-a / 1.5)],
              [h[0], h[2], Math.max(0, a - 0.32), a > 0.32 ? 0.22 * Math.exp(-a / 1.7) : 0],
            ];
          }),
        ];
      rain.set(
        DROPS.filter((q) => s > q.s - 7 && s < q.s).map((q) => {
          const y = WATER - FALL * (q.s - s) * 1.9;
          return { a: [q.x, y - 46, q.z], b: [q.x, y, q.z], w: 2.6, c: q.c, g: 0.75 };
        }),
      );
      {
        const B = boxAt(s);
        box.set(s > 169 ? { x: B[0], y: B[1], z: B[2], w: HALF[0], h: HALF[1], dot: 1.5, line: 4 } : null);
      }
      const off = s >= SNOW,
        split = s > 158;
      if (split && !off)
        sleeper(
          s,
          t,
          SIXTH.map((_, i) => follower(i, s).at),
        );
      else him.off();
      st.him = split;
      L.set({
        him: split ? { z: 0, light: 0.55 * awake(s), y: 12 } : null,
        panes: P,
        clock: t - 320,
        water: off ? 1e7 : WATER + 620 * (1 - sstep(s, 1, 21)),
        crack: s < 0 ? 0 : 0.9 * Math.exp(-s / 2.6),
        tick: s < 0.4 ? -1 : tick,
        night: sstep(s, 0, 6) * (s < 158.5 ? 1 - 0.95 * sstep(s, 144, 158) : 0.05 + 0.4 * sstep(s, 164, 184)),
        lights: hearts,
        rings,
        petals: { k: bloom, bent: bloom, light: sstep(s, 134, 150) + 0.45 * sstep(s, CLIMBS, 250) },
        thick: lerp(THICK, PETAL.thick, bloom),
      });
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      L.show(c);
      if (st.him && s < SNOW) him.shut(0);
      snow.show(
        s >= SNOW ? { x: 640, y: FAR[1], z: 100, k: 1.21, clock: t - when(SNOW), ...grins(s - SNOW, t) } : null,
      );
      const A = [],
        both = (q, up = 0) => {
          A.push(q);
          if (s < SNOW)
            A.push({
              ...q,
              at: [q.at[0], 2 * WATER - q.at[1], q.at[2]],
              wave: 1,
              a: (q.a ?? 1) * 0.5 * up,
              bri: (q.bri ?? 1) * 0.8,
            });
        },
        seen = sstep(s, 14, 24);
      both({ at: ours(s), h: lerp(35, 21, sstep(s, 0, 26)) + 10 * sstep(s, 150, 176), tile: [0, 0], clock: t }, seen);
      for (const q of THINGS) {
        if (s < q.s || s > q.s + 26) continue;
        const p = thingAt(q, s);
        both(
          {
            at: p.at,
            h: q.h,
            tile: [q.i + 1, 1],
            r: p.r,
            a: sstep(p.v, 0, 0.2) * (1 - sstep(s, q.s + 19, q.s + 26)),
            bri: 1.05,
            c: [0.45, 1, 0.5],
            lay: 0.45 * (1 - sstep(p.v, 0.2, 0.55)),
            clock: t + q.j,
          },
          0.8,
        );
      }
      SIXTH.forEach((q, i) => {
        const f = follower(i, s);
        if (f.v <= 0) return;
        both(
          {
            at: f.at,
            h: 25 + 17 * sstep(s, GOES[i].from, GOES[i].there),
            tile: [i + 1, 0],
            a: sstep(f.v, 0, 0.16),
            bri: [1.05, 1.1, 1.5, 1.45, 1.15, 1.15][i],
            c: q.c,
            lay: 1 - sstep(f.v, 0.34, 0.62),
            clock: t + i,
            r: 0.1 * wander(s * 0.09, i * 7),
          },
          sstep(f.v, 0.5, 0.9),
        );
      });
      Q.set(A, c);
      rain.p.vis = s > RAIN[0] && s < RAIN[1] + 6;

      const B = boxAt(s),
        there = sstep(s, 170, 176),
        w = sstep(s, TAKES + 3, BROUGHT - 1),
        dim = s < TAKES ? (0.55 + 0.25 * (hash(Math.floor(t * 9)) > 0.35 ? 1 : 0)) * there : lerp(1, 1, w);
      box.show({ colour: mix3([1, 0.06, 0.09], [1, 1, 1], w) });
      box.p.vis = s >= TAKES + 0.5;
      his.show(
        there > 0 && s < TAKES + 0.5
          ? {
              what: nothing,
              n: 0,
              open: there,
              x: B[0],
              y: B[1],
              z: B[2],
              time: t,
              cursor: Math.floor((s - 170) / 4) % 2 ? 1 : 0,
              apart: 0.8,
              torn: 0.1 + 0.5 * Math.exp(-Math.max(0, s - 170) / 1.5),
              red: dim,
            }
          : null,
      );
      words.forEach((two, i) =>
        two.forEach((p, k) => {
          const on = s >= WRITES[i],
            x = letters.ends[PAIRS[i][0]] * KD,
            x1 = letters.ends[PAIRS[i][1]] * KD;
          p.vis = on && (k ? s >= WHITE : true);
          p.x = B[0] - (letters.w * KD) / 2;
          p.y = B[1] - 10 * KD;
          p.clip = [x, 0, x1, 20 * KD];
          if (k) p.a = sstep(s, WHITE, WHITE + 3);
        }),
      );
    },
  };
}
export const CA = [{ id: 'ca', name: '安静 · 六片玻璃，一片静水', t0: when(0), t1: when(END), build }];
