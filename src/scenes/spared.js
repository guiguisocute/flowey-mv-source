import { E, clamp, lerp, norm, sstep, hash, nudge, spring, springs, rig, wander } from '../engine/anim.js';
import { typing, shown, spread } from '../ui/pix.js';
import {
  START,
  GLOWS,
  ASKS,
  MERCIES,
  HUSH,
  CLEARS,
  BOX,
  FLOOR,
  HIGH,
  DRAWN,
  NEAR,
  CHOSEN,
  box,
  walk,
  press,
} from './offer.js';
export * from './offer.js';

export const WORDS = [519.75, 521.95, 522.8, 523.65, 524.55],
  QUIET = 525.1,
  KEY = 528.7,
  CLICKS = [KEY, KEY + 0.058, KEY + 0.118],
  MOTOR = KEY + 1.55,
  RUSTLES = [MOTOR + 0.75, MOTOR + 1.55, MOTOR + 3.55],
  TAKEN = RUSTLES[2] + 0.95,
  END = TAKEN + 0.7;

export const LINES = [
  ['* 为什么……|你还要饶恕我？', 501.25, 0.105, 0.22, '* Why...| are you still sparing me?'],
  ['* 我杀了你那么多次……', 505.35, 0.105, 0.22, '* I killed you so many times...'],
  ['* ……|我就是不明白。', 513.5, 0.135, 0.28, "* ...|I just can't understand..."],
].map(([zh, t, step, dots, en]) => {
  const s = zh.replace('|', ''),
    times = typing(s, t, step, dots);
  return { s, t, times, en: en.replace('|', ''), shows: spread(en.split('|'), zh.split('|'), times) };
});
export const GONE = [MERCIES[1] - 0.1, MERCIES[2] - 0.1, CLEARS + 0.1];

export const ANSWER = "I'll go back and save all of you",
  [N1, N2, N3, N4, N5] = WORDS,
  LETTERS = [N1, N1 + 0.36, N1 + 0.86, N1 + 1.2, N1 + 1.44, N2, N2 + 0.3, N3, N3 + 0.26, N4, N4 + 0.3, N5],
  WRITES = spread(
    ["I'll go back", ' and save', ' all', ' of', ' you'],
    ['我会回去，', '拯救', '你们', '所有', '人'],
    LETTERS,
  );
export const typed = (t) => shown(WRITES, t);

export const CURSOR = 519.0,
  blinks = (t) => t >= CURSOR && t < KEY && (t < N1 ? t - CURSOR : t > N5 ? t - N5 : 0) % 0.96 < 0.52;

export const RAISE = QUIET + 0.75,
  STARES = RAISE + 1.62,
  PULLS = [RUSTLES[0], RUSTLES[1], MOTOR + 2.45, MOTOR + 3.22],
  EASES = [MOTOR + 1.95, MOTOR + 2.95],
  [M1, M2, M3, M4, M5, M6] = MERCIES,
  FACES = [
    [START, 'w0'],
    [NEAR[0] + 0.24, 'w1'],
    [NEAR[0] + 1.02, 'w0'],
    [CHOSEN + 0.26, 'w1'],
    [M1 + 0.3, 'w2'],
    [M1 + 0.5, 'w3'],
    [M1 + 0.7, 'w8'],
    [LINES[0].t, 'w10'],
    [LINES[0].t + 2.1, 'w8'],
    [M2, 'w9'],
    [LINES[1].t, 'w10'],
    [LINES[1].t + 1.75, 'w9'],
    [M3, 'w11'],
    [M4, 'w12'],
    [M5, 'w13'],
    [M6, 'w14'],
    [HUSH + 0.16, 'w3'],
    [HUSH + 0.42, 'w2'],
    [HUSH + 0.72, 'w1'],
    [HUSH + 1.04, 'w0'],
    [RAISE, 'w1'],
    [RAISE + 0.26, 'w2'],
    [RAISE + 0.48, 'w3'],
    [RAISE + 0.7, 'w8'],
    [RAISE + 1.12, 'w4'],
    [STARES, 'shock'],
    [MOTOR, 'hurt'],
    [RUSTLES[0], 'gonk0'],
    [EASES[0], 'hurt'],
    [PULLS[2], 'gonk0'],
    [EASES[1], 'hurt'],
    [PULLS[3], 'gonk0'],
    [RUSTLES[2] - 0.04, 'shock'],
    [RUSTLES[2], 'hurt'],
    [RUSTLES[2] + 0.18, 'gonk0'],
    [RUSTLES[2] + 0.32, 'gonk1'],
    [RUSTLES[2] + 0.48, 'gonk2'],
  ];
export const face = (t) => {
  let f = FACES[0];
  for (const q of FACES) if (t >= q[0] - 1e-6) f = q;
  return f;
};

const TURNS = Array.from({ length: 30 }, (_, i) => RUSTLES[2] + i / 30);
export const CUTS = [...FACES.slice(1).map((q) => q[0]), ...CLICKS, ...TURNS];

const cam = rig([
  [0, { x: 640, y: 338, zoom: 1.1 }],
  [490.3, { zoom: 1.22, y: 352 }, 5.0, 2],
  [499.7, { zoom: 1.32, y: 357 }, 7.0, 2],
  [508.2, { zoom: 1.42, y: 362 }, 6.0, 2],
  [QUIET + 0.3, { zoom: 1.66, y: 350 }, 2.4, 2],
  [KEY + 0.12, { x: 858, y: 330, zoom: 1.0 }, 1.75, 2],
]);
export const lens = (t) => {
  const c = cam(t),
    k = sstep(t, MOTOR, MOTOR + 0.4) * (1 - sstep(t, TAKEN - 0.2, TAKEN + 0.2)) * 2.6;
  c.x += wander(t * 7, 3) * k;
  c.y += wander(t * 7, 5) * k;
  c.roll = 0.35 * wander(t * 3, 8) * k * 0.4;
  for (const [i, r] of RUSTLES.entries()) {
    c.x += 9 * nudge(t - r, 0.05);
    c.y -= (4 + 2 * i) * nudge(t - r, 0.05);
  }
  return c;
};
export const world = (c, x, y) => [c.x + (x - 640) / c.zoom, c.y + (y - 360) / c.zoom],
  picture = (c, x, y) => [640 + (x - c.x) * c.zoom, 360 + (y - c.y) * c.zoom];

export const lamp = (t) => {
  let v = 0.66 * E.slow(norm(t, ...GLOWS));
  v = lerp(v, 0.27, sstep(t, NEAR[0], NEAR[0] + 1.2));
  v = lerp(v, 0.62, sstep(t, NEAR[1] + 0.3, CHOSEN + 0.3));
  v = lerp(v, 0.82, sstep(t, M1 + 0.05, M1 + 0.9));
  v = lerp(v, 0.34, sstep(t, HUSH, HUSH + 1.6));
  v = lerp(v, 0.5, sstep(t, N1, N5));
  v = lerp(v, 1.0, sstep(t, RAISE, STARES + 0.1));
  return v * (1 - 0.1 * sstep(t, MOTOR, MOTOR + 0.2) * (0.5 + 0.5 * Math.sin(t * 43) * Math.sin(t * 17)));
};

export const warmth = (t) =>
  MERCIES.reduce((a, n) => a + 0.05 * sstep(t, n, n + 0.5), 0) +
  WORDS.reduce((a, n) => a + 0.09 * sstep(t, n, n + 0.45), 0);

export const shiver = (t) => {
  for (const n of [NEAR[0], ...MERCIES]) {
    const u = t - n;
    if (u >= 0 && u < 0.24) return [[1, -1, 1, -1, 1, 0, -1, 0][Math.floor(u * 30)] || 0, u < 0.05 ? 1 : 0];
  }
  const r = t - STARES;
  return r >= 0 && r < 0.2 ? [0, r < 0.12 ? -2 : -1] : [0, 0];
};
export const shuts = (t) => E.in(norm(t, CLICKS[2], CLICKS[2] + 0.46));

const FROM = [640, FLOOR - BOX[1]],
  PLACE = [968, 236],
  DIVE = [TAKEN - 0.1, END - 0.06];
export { FROM };
export const dive = (t) => norm(t, ...DIVE);
export function hole(t) {
  if (t < CLICKS[1]) return null;
  const up = E.soft(norm(t, KEY + 0.28, MOTOR + 0.1)),
    d = dive(t),
    into = E.io(norm(t, DIVE[0] - 0.25, DIVE[1] - 0.12));
  let x = lerp(FROM[0], PLACE[0], up),
    y = lerp(FROM[1], PLACE[1], up) - 40 * Math.sin(Math.PI * up);
  let r =
    21 * spring(t - CLICKS[1] + 0.012, 0.18, 0.5) +
    37 * spring(t - CLICKS[2], 0.4, 0.42) +
    8 * sstep(t, MOTOR, MOTOR + 0.3);
  for (const q of RUSTLES) r *= 1 + 0.16 * nudge(t - q, 0.07);
  r *= 1 + 0.1 * nudge(t - TAKEN, 0.08);
  return {
    x: lerp(x, 640, into),
    y: lerp(y, 360, into),
    r: r * Math.exp(3.1 * d ** 1.35),
    open: spring(t - CLICKS[2], 0.56, 0.6),
    pulls: sstep(t, MOTOR - 0.03, MOTOR + 0.12),
  };
}

const drawn = springs([
    [MOTOR, 0],
    [MOTOR, 62, 0.46, 0.4],
    [PULLS[0], 128, 0.38, 0.42],
    [PULLS[1], 214, 0.38, 0.42],
    [EASES[0], 70, 0.52, 0.55],
    [PULLS[2], 286, 0.42, 0.42],
    [EASES[1], 150, 0.42, 0.55],
    [PULLS[3], 338, 0.38, 0.45],
  ]),
  slid = springs([
    [PULLS[0], 0],
    [PULLS[0], 3, 0.2, 0.8],
    [PULLS[1], 7, 0.2, 0.8],
    [PULLS[2], 10, 0.24, 0.9],
    [PULLS[3], 14, 0.24, 0.9],
  ]);
export const FOOT = [640, 430],
  K = 3.75,
  REST = [0.5, -30];

export function held(t, h) {
  const e = drawn(t),
    a = [FOOT[0] + REST[0] * K, FOOT[1] + REST[1] * K],
    dx = h[0] - a[0],
    dy = h[1] - a[1],
    n = Math.hypot(dx, dy),
    dir = [dx / n, dy / n],
    j = Math.floor(t * 30),
    sh = Math.min(1.1, e / 338);
  return {
    x: REST[0] + (dir[0] * e) / K + (hash(j) - 0.5) * 1.6 * sh,
    y: REST[1] + (dir[1] * e) / K + 5 * Math.sin(Math.PI * clamp(e / 338)) + (hash(j + 40) - 0.5) * 1.6 * sh,
    turn: 0.95 * Math.max(0, sh) ** 0.7,
    long: 1 + 0.4 * sh,
    dir,
    blow: 4.2 * sh + 0.8 * Math.sin(t * 31) * sh,
    foot: Math.round(slid(t)),
  };
}

export const beside = (p, h) => [lerp(p[0], h[0], 0.28), lerp(p[1], h[1], 0.28)];

export function flies(t, h, from) {
  const u = norm(t, RUSTLES[2], TAKEN),
    turned = norm(TURNS.findLast((q) => t >= q - 1e-6) ?? t, RUSTLES[2], TAKEN),
    dx = from[0] - h[0],
    dy = from[1] - h[1],
    r0 = Math.hypot(dx, dy),
    a0 = Math.atan2(dy, dx),
    r = r0 * (1 - E.in(u) * 0.985) * (1 + 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.6))),
    a = a0 + 6.6 * u ** 1.5;
  return {
    x: h[0] + r * Math.cos(a),
    y: h[1] + r * Math.sin(a) * lerp(1, 0.56, sstep(u, 0, 0.34)),
    turn: 0.95 + 10 * turned ** 1.25,
    size: lerp(1, 0.34, E.in(norm(u, 0.35, 1))),
    u,
  };
}

export const ANCHORS = [
  [-15, 3.5],
  [-25, -1.5],
  [-36, 4.5],
];
export const roots = (t) =>
  ANCHORS.map(([x, y], i) => {
    const torn = t - RUSTLES[i],
      g = E.outs(norm(t, MOTOR - 0.05 + 0.03 * i, MOTOR + 0.13 + 0.03 * i)),
      f = slid(t),
      tight = sstep(t, MOTOR + 0.1, MOTOR + 0.3),
      j = Math.floor(t * 30) + i * 9;
    if (t < MOTOR - 0.05) return { end: [x, y], by: [x, y], holds: 0, grown: 0 };
    if (torn < 0)
      return {
        end: [x, y],
        by: [
          (x + f) / 2 + (hash(j) - 0.5) * 1.4 * tight,
          y / 2 - (1 - tight) * 7 - 1.2 + (hash(j + 5) - 0.5) * 1.6 * tight,
        ],
        holds: 1,
        grown: g,
      };
    const u = norm(torn, 0, 0.34),
      e = E.outs(u);
    return {
      end: [lerp(x, f + 9 + 3 * i, e), lerp(y, -9 - 4 * i, e) - 9 * Math.sin(Math.PI * u)],
      by: [lerp((x + f) / 2, f - 2, e), lerp(y / 2, -12, e)],
      holds: 0,
      grown: 1 - E.in(norm(torn, 0.1, 0.42)),
    };
  });

const COMES = [RUSTLES[2] - 0.8, RUSTLES[2] - 0.1];
export function heart(t, mate) {
  const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 6.5)) ** 4;
  let x = walk(t),
    y = box(t).y;
  const a = E.soft(norm(t, ASKS + 0.55, ASKS + 1.05));
  y += t < KEY ? 3.2 * press(t) : 0;
  const h = hole(t);
  if (t >= KEY && h) {
    const e = E.soft(norm(t, KEY + 0.12, KEY + 1.1));
    x = lerp(DRAWN, h.x, e);
    y = lerp(FROM[1], h.y, e) - 34 * Math.sin(Math.PI * e);
  }
  if (h && mate && t > COMES[0] && t < TAKEN) {
    const k = E.soft(norm(t, ...COMES));
    x = lerp(h.x, mate[0], k);
    y = lerp(h.y, mate[1], k);
  }
  return { x, y, h: HIGH * lerp(1, 1.3, sstep(t, KEY + 0.2, KEY + 1.0)) * beat, a };
}

export const LOST = [
    [-112, 14, 0.5, 0, 0.45],
    [-58, 32, 2.4, 1, 0.05],
    [74, 21, 3.5, 2, 0.2],
    [133, 34, 1.2, 0, 0.55],
    [22, 45, 5.9, 0, 0.3],
  ],
  AFTER = [MOTOR + 0.15, MOTOR + 0.38, MOTOR + 0.08, MOTOR + 0.7, RUSTLES[2] + 0.26];
export function lost(t, h) {
  return LOST.map(([x, y, turn, which, black], i) => {
    const u = norm(t, AFTER[i], AFTER[i] + (i === 4 ? 0.8 : 1.1));
    if (u >= 1) return null;
    if (u <= 0) return { x, y, turn, which, black, u, size: 0.86 };
    const X = h[0] - FOOT[0],
      Y = h[1] - FOOT[1],
      e = E.in(u) * 0.6 + 0.4 * u * u,
      s = Math.sin(Math.PI * u);
    return {
      x: lerp(x, X, e) + 18 * Math.sin(u * 9 + i),
      y: lerp(y, Y, e) - (46 + 14 * i) * s,
      turn: turn + 13 * u ** 1.4 * (i % 2 ? 1 : -1),
      which,
      black,
      u,
      size: lerp(0.86, 0.5, E.in(u)),
    };
  }).filter(Boolean);
}

const PART = 12 / ANSWER.length,
  HALFWAY = (ANSWER.length - 1) / 2;
export const EATEN = Array.from(ANSWER, (_, i) => CLICKS[1] + 0.03 + 0.032 * PART * Math.abs(i - HALFWAY)),
  BORN = Array.from(ANSWER, (_, i) => KEY + 0.78 + 0.062 * PART * i),
  INTO = Array.from(ANSWER, (_, i) => MOTOR + 1.3 + 0.2 * PART * i);

export function letter(t, i, x, y) {
  const h = hole(t),
    v = t - BORN[i];
  if (!h) return { x, y, size: 1, dyed: 0, a: 1, off: false };
  if (v <= 0) {
    const e = E.in(norm(t, EATEN[i], EATEN[i] + 0.34)),
      wall = Math.max(0, BOX[0] * (1 - shuts(t)) - 16);
    return {
      x: h.x + clamp((x - FROM[0]) * (1 - e), -wall, wall),
      y: lerp(y, h.y, e),
      size: lerp(1, 0.45, e),
      dyed: 0,
      a: e < 1 ? 1 : 0,
      off: false,
    };
  }
  const k = E.outs(norm(v, 0, 0.6)),
    end = E.in(norm(t, INTO[i], INTO[i] + 0.6)),
    w = t - MOTOR,
    a = 1.5 * Math.PI + (i - HALFWAY) * 0.485 * PART + 0.46 * w + 0.13 * Math.max(0, w) ** 2 + 3.6 * end,
    X = 218 * Math.cos(a),
    Y = 140 * Math.sin(a),
    far = 0.5 - 0.5 * Math.sin(a),
    r = lerp((1.18 * h.r) / Math.hypot(X, Y), 1, k) * (1 - 0.97 * end),
    q = -0.3;
  return {
    x: h.x + r * (X * Math.cos(q) - Y * Math.sin(q)),
    y: h.y + r * (X * Math.sin(q) + Y * Math.cos(q)),
    size: lerp(0.5, 1.35 * lerp(0.92, 0.76, far), k) * (1 - 0.5 * end),
    dyed: 0.62 * sstep(v, 0.15, 0.7),
    hot: Math.exp(-v / 0.16),
    a: sstep(v, 0, 0.09) * (1 - norm(end, 0.72, 1)) * lerp(1, 0.66, far),
    hue: a / 6.2832,
    off: true,
  };
}
