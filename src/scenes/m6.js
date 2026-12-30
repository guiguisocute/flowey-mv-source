import { actor, DOTS, FL, SOUL, tall } from '../ui/pix.js';
import { E, SIX, bar as B, clamp, lerp, sstep, norm, hash, kick, springs, keys, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines, warned } from '../ui/shots.js';
import { frames } from '../ui/frames.js';
import { pips } from '../ui/pips.js';
import { flames } from '../ui/torch.js';
import { blasts, glare as glow } from '../ui/blasts.js';
import { ray } from '../ui/ray.js';
import { ours } from '../ui/ours.js';
import { readout } from '../ui/readout.js';
import { flicker } from '../ui/hurt.js';
import { THINGS6 } from '../data/things6.js';
import { at, LIFESIZE } from './m1.js';

export const START = B(180),
  OVER = B(198);
const SH = 0.0092,
  ZH = 1100,
  DEG = Math.PI / 180,
  FOCUS = 1559.3,
  FAR = FOCUS / 0.75;

export const when = (s) => START + s * SIX,
  since = (t) => (t - START) / SIX;

export const spot = (x, y, z = ZH) => at(320 + (x - 640) / 1.5, 240 + (y - 360) / 1.5, z),
  pt = (n, z = ZH) => (n * (FAR - z)) / FOCUS;

export const PACE = 36,
  steps = (from, L) => {
    const o = [from];
    for (const [s, ...p] of L) {
      const q = o.at(-1).slice(1),
        s0 = s ?? o.at(-1)[0];
      if (s0 > o.at(-1)[0]) o.push([s0, ...q]);
      o.push([s0 + Math.hypot(p[0] - q[0], p[1] - q[1]) / PACE, ...p]);
    }
    return o;
  };

export const WAY = steps(
  [0, 640, 632],
  [
    [9, 748, 632],
    [16.5, 856, 632],
    [25, 792, 568],
    [28.5, 720, 568],
    [35.5, 720, 433],
    [43.4, 720, 454],
    [46.4, 720, 506],
    [50.4, 720, 596],
    [54.4, 682, 634],
    [58.5, 754, 634],
    [63.5, 754, 562],
    [70.3, 797, 562],
    [72.7, 718, 562],
    [74.9, 746, 518],
    [77.3, 656, 518],
    [84.8, 548, 518],
    [87.8, 548, 410],
    [97.9, 440, 440],
    [106.4, 440, 620],
    [113.5, 420, 548],
    [118, 110, 548],
    [null, 112, 640],
    [null, 640, 634],
  ],
);
const straight = (s) => {
  if (s <= 0) return WAY[0].slice(1);
  const i = WAY.findLastIndex((k) => s >= k[0]);
  if (i >= WAY.length - 1) return WAY.at(-1).slice(1);
  const a = WAY[i],
    b = WAY[i + 1],
    k = (s - a[0]) / (b[0] - a[0]);
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};

export const LOCK = 117,
  SENT = 120,
  RAY = 128,
  CAUGHT = 144,
  LID = 160,
  PILLARS = [164, 170, 174],
  SPENT = 178;

export const RAGE = 192,
  HELP = [224, 232, 240],
  TRUTH = 244,
  OVERFLOW = 256,
  HEARD = 280;

const HELD = [
  [144.5, 640, 632],
  [145.6, 606, 640],
  [147, 636, 604],
  [148, 640, 640],
  [149.3, 684, 640],
  [150.9, 660, 596],
  [152, 652, 638],
  [153.4, 606, 640],
  [155, 628, 590],
  [156, 632, 640],
  [157.4, 680, 640],
  [159, 650, 600],
  [160, 640, 636],
  [161.3, 640, 612],
  [162.3, 616, 638],
  [163.5, 650, 612],
  [164.4, 664, 640],
  [166.5, 700, 572],
  [168.3, 690, 636],
  [170, 660, 574],
  [171.8, 640, 640],
  [173.9, 596, 568],
  [175.3, 640, 540],
  [178, 730, 560],
  [180.4, 700, 636],
  [184, 570, 632],
  [187.2, 480, 560],
  [189.4, 540, 512],
  [192, 632, 524],
  [194.2, 556, 560],
  [197.2, 656, 572],
  [200.6, 764, 588],
  [202.8, 700, 636],
  [204.7, 728, 584],
  [207.2, 660, 636],
  [209.1, 612, 592],
  [210.6, 646, 634],
  [212.6, 580, 604],
  [214.2, 622, 640],
  [216.2, 654, 600],
  [218.0, 596, 630],
  [219.9, 662, 632],
  [221.4, 676, 604],
  [223.4, 608, 624],
  [224, 606, 634],
  [247, 606, 634],
  [249.1, 606, 560],
  [264.7, 606, 560],
  [266.2, 660, 560],
  [274.2, 660, 560],
  [275.7, 714, 560],
  [284.2, 714, 560],
  [285.7, 768, 560],
];
const held = (s) => {
  const i = Math.min(
      HELD.length - 2,
      Math.max(
        0,
        HELD.findLastIndex((k) => s >= k[0]),
      ),
    ),
    a = HELD[i],
    b = HELD[i + 1],
    k = clamp((s - a[0]) / (b[0] - a[0]));
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};
export const heart = (s) => {
  const o = [0, 0];
  for (let i = -2; i <= 2; i++) {
    const q = s + i * 0.12;
    (q < HELD[0][0] ? straight(q) : held(q)).forEach((v, j) => {
      o[j] += v / 5;
    });
  }
  return o;
};

export const COMES = 4,
  ACTS = 8;

export const ORDERS = [
  { k: 1, kind: 'bomb', x: 613, y: 566, n: 0 },
  { k: 2, kind: 'bomb', x: 639, y: 566, n: 1 },
  { k: 3, kind: 'bomb', x: 740, y: 566, n: 2 },
  { k: 4, kind: 'vine', x: 747, y: 633, turn: -26, from: -1 },
  { k: 5, kind: 'vine', x: 852, y: 629, turn: 33, from: 1 },
  { k: 6, kind: 'vine', x: 853, y: 634, turn: -32, from: -1 },
  { k: 7, kind: 'vine', x: 802, y: 572, turn: 23, from: 1 },
  { k: 8, kind: 'bite', x: 746, y: 592 },
  { k: 9, kind: 'bite', x: 704, y: 278, hit: 1, drag: [414, 254] },
  { k: 10, kind: 'bite', x: 476, y: 458 },
  { k: 11, kind: 'gun', x: 640, y: 440, n: 2, side: -1 },
  { k: 12, kind: 'gun', x: 640, y: 490, n: 0, side: 1 },
  { k: 13, kind: 'gun', x: 640, y: 568, n: 1, side: -1 },
  { k: 14, kind: 'torch', x: 330, y: 614, side: -1 },
  { k: 15, kind: 'torch', x: 950, y: 648, side: 1 },
  { k: 16, kind: 'bomb', x: 604, y: 566, n: 3 },
  { k: 16, kind: 'bomb', x: 904, y: 566, n: 0 },
  { k: 17, kind: 'vine', x: 754, y: 512, turn: 0, from: 1, hit: 1 },
  { k: 17, kind: 'vine', x: 640, y: 430, turn: 90, from: -1 },
  { k: 18, kind: 'bite', x: 905, y: 565 },
  { k: 18, kind: 'gun', x: 640, y: 646, n: 3, side: 1 },
  { k: 19, kind: 'vine', x: 741, y: 527, turn: 0, from: 1 },
  { k: 19, kind: 'vine', x: 875, y: 645, turn: 41, from: -1 },
  { k: 20, kind: 'bomb', x: 660, y: 566, n: 1 },
  { k: 20, kind: 'bomb', x: 849, y: 566, n: 2 },
  { k: 21, kind: 'torch', x: 330, y: 523, side: -1 },
  { k: 21, kind: 'vine', x: 799, y: 518, turn: 0, from: -1 },
  { k: 22, kind: 'bite', x: 576, y: 582 },
  { k: 22, kind: 'gun', x: 640, y: 632, n: 0, side: -1 },
  { k: 23, kind: 'vine', x: 559, y: 410, turn: 0, from: 1 },
  { k: 23, kind: 'vine', x: 669, y: 461, turn: 23, from: -1 },
].map((o) => ({ ...o, typed: 4 * o.k, comes: 4 * o.k + COMES, strikes: 4 * o.k + ACTS }));
export const WORDS = { bomb: 'NUKE!', vine: 'VINE!', bite: 'BITE!', gun: 'FIRE!', torch: 'BURN!' },
  TWO = [0, 2, 4, 5],
  LASER = [0, 2, 5, 6],
  SHRED = [0, 3, 5, 10, 12, 12];

export const DRAGS = [2, 0.9],
  zone = (o, s = -1) => {
    const u = o.drag ? E.out(norm(s, o.strikes - DRAGS[0], o.strikes - DRAGS[1])) : 0,
      x = o.x,
      y = u ? lerp(o.y, o.drag[0], u) : o.y;
    if (o.kind === 'bomb') return { x, y: 566, w: o.n === 2 ? 84 : 54, h: 126, r: 0, up: true };
    if (o.kind === 'vine') return { x, y, w: 44, h: 900, r: o.turn, up: true };
    if (o.kind === 'bite') return { x, y, w: 206, h: u ? lerp(118, o.drag[1], u) : 118, r: 0 };
    if (o.kind === 'gun') return { x: 640, y, w: 690, h: o.n === 0 || o.n === 3 ? 66 : 30, r: 0 };
    return { x: o.side < 0 ? 330 : 950, y, w: 400, h: 66, r: 0 };
  };

export const SHEETS = [
  [104, 5, 3, 96],
  [112, 7, 4, 104],
  [116, 10, 6, 112],
].map(([q, n, m, from], i) => {
  const w = 1280 / n,
    h = 720 / m,
    [hx, hy] = heart(q + 0.4),
    gap = [Math.floor(hx / w), Math.floor(hy / h)],
    C = [];
  for (let j = 0; j < n * m; j++) {
    const a = j % n,
      b = Math.floor(j / n),
      x = (a + 0.5) * w,
      y = (b + 0.5) * h,
      g = (k) => hash(i * 31.7 + j * 5.3 + k);
    if (a !== gap[0] || b !== gap[1])
      C.push({ x, y, w: w / 2 - 3, h: h / 2 - 3, i: j, g, late: Math.hypot(x - 640, (y - 90) * 1.2) / 900 });
  }
  return { q, from, n, m, gap, C, throws: i === 2 ? gap[0] + 1 + (gap[1] - 1) * n : -1 };
});

export const STRUCK = 116.8;

export const LASTS = { bomb: 4.6, vine: 4.2, bite: 1.6, gun: 3.4, torch: 3.6 };
export const reach = (o, s) => {
  const [x, y] = heart(s),
    z = zone(o),
    dx = x - z.x,
    dy = y - z.y,
    c = Math.cos(z.r * DEG),
    n = Math.sin(z.r * DEG),
    u = dx * c + dy * n,
    v = -dx * n + dy * c;
  if (o.kind === 'bomb') return Math.max(Math.abs(dx) - 80, 418 - y);
  if (o.kind === 'vine') return Math.abs(u) - 46;
  if (o.kind === 'bite') return Math.max(Math.abs(u) - 200, Math.abs(v) - 72);
  if (o.kind === 'gun') return Math.abs(v) - (o.n === 0 || o.n === 3 ? 66 : 20);
  return Math.max(Math.abs(dx) - 400, Math.abs(v) - 60);
};

const KIND = { bomb: 1.1, vine: 0.5, bite: 0.6, gun: 0.35, torch: 0.3 };
export const LIFE = [
  [-1, 1],
  [44, 0.82],
  [76, 0.66],
  [STRUCK, 0.5],
  [144, 0.42],
  [148, 0.33],
  [152, 0.24],
  [156, 0.15],
  [159, 0.05],
];
const HURTS = LIFE.slice(1).map((q) => when(q[0]));

const MORE = { typed: 92, sent: 96, x: 640, y: 92, w: 190, h: 66 };

const LONG = { bomb: 226, bite: 420, gun: 262, torch: 420 },
  sized = (k, px, z) => pt(px, z) / Math.max(THINGS6[k][2], THINGS6[k][3]),
  TIPS = [
    [0, 190],
    [0, 100],
    [0, 128],
    [0, 120],
  ],
  BARRELS = [[-46, -28, -10, 8, 26, 44], [0], [0], [-40, -14, 12, 38]];

const ODD = [
  'bomb0',
  'hand1',
  'fly',
  'shears',
  'bomb2',
  'key',
  'tip',
  'snail',
  'hand0',
  'mirror',
  'bomb1',
  'sunflower',
  'hand2',
  'fork',
  'torch',
  'bomb3',
  'lamp',
  'hand3',
  'upper',
];

const along = (o, a, b = 0) => {
  const r = o.turn * DEG,
    u = o.from > 0 ? -1 : 1;
  return [o.x - Math.sin(r) * a * u + Math.cos(r) * b, o.y + Math.cos(r) * a * u + Math.sin(r) * b];
};

const shoots = (o, s) => {
  const x = s - o.strikes;
  return x < 0.9 ? 1150 * x : x < 3.1 ? 1035 + 18 * Math.sin(x * 5) : 1035 - 2200 * E.in(norm(x, 3.1, 4.9));
};

const mirror = (on, r = 0) => (on ? { r: r + Math.PI, flat: -1 } : { r, flat: 1 });

const burnt = (x, end, fast) =>
  (x < end - fast ? x : lerp(end - fast, 1.37 / SIX, clamp((x - end + fast) / fast))) * SIX;

function act(o, s, s2, t, out) {
  const { F, D, T, R, B: booms } = out,
    z = zone(o, s),
    x = s - o.typed,
    after = s - o.strikes,
    seed = o.k * 7 + (o.turn || 0) + (o.n || 0) * 3;
  if (x < 0 || after > 5.4) return;
  const letters = Math.min(3, Math.floor(x + 1e-6)),
    fresh = (x < 4 ? x % 1 : x - 3) * SIX,
    sent = (s - o.comes) * SIX,
    up = z.up,
    open = E.out(clamp(x / 0.7)),
    closing = E.in(norm(after, 0.1, 0.9)),
    Z = ZH - 44,
    at_ = spot(z.x, z.y, Z),
    line = pt(1.5, Z) / 1.5,
    wx = o.kind === 'gun' || o.kind === 'torch' ? z.x + o.side * (o.kind === 'gun' ? 300 : 120) : z.x;
  const base = {
    x: at_[0],
    y: at_[1],
    z: Z - 0.3 * o.k,
    w: pt(z.w, Z),
    h: pt(z.h, Z),
    r: z.r * DEG,
    dot: pt(2, Z),
    line: 1.5,
    open,
    from: [o.k % 2 ? -1 : 1, o.k % 3 ? -1 : 1],
    seed,
    age: fresh,
    white: sent >= 0 ? 0.55 * Math.exp(-sent / 0.04) : 0,
    torn: 0.35 * Math.exp(-fresh / 0.05) + 0.8 * clamp(after / 0.6),
    apart: 0.7 + 2 * Math.exp(-fresh / 0.05),
    word: x < 4.8 ? WORDS[o.kind] : undefined,
    m: TWO[letters],
    up,
    wide: up ? 12 : 9,
    size: pt(o.kind === 'bite' ? 6 : 3.7, Z),
    gone: after > 0 ? closing : 0,
  };
  const grown = clamp((x - 4.5) / 2.3),
    step = 0.04 + 0.96 * grown,
    forming = x >= 4.3 && grown < 1;

  const forms = (k, px, py, S0, flip, z_) => {
    const [, , w, h] = THINGS6[k],
      P = spot(px, py, z_);
    F.push({
      x: P[0],
      y: P[1],
      z: z_,
      w: (w * S0) / 2,
      h: (h * S0) / 2,
      dot: pt(2, z_),
      line: 0,
      fill: 0,
      pic: k,
      step,
      scale: flip ? -S0 : S0,
      seed: seed + 1,
    });
  };
  if (o.kind === 'bomb') {
    const k = `bomb${o.n}`,
      S0 = sized(k, LONG.bomb, Z);
    if (after < 0) F.push({ ...base, pic: x >= 4.3 ? k : undefined, step, scale: S0 });
    else
      booms.push({
        x: at_[0],
        y: spot(z.x, 694, Z)[1],
        z: ZH - 20,
        s: 2.25 * line,
        age: burnt(after, 5.4, 2.2),
        flip: o.k % 2 ? 1 : -1,
      });
    return;
  }
  if (o.kind === 'vine') {
    const warn = s >= o.comes && after < 0.4;
    if (after < 0.8) F.push({ ...base, line: warn ? 0 : 1.5, fill: 0.62 });
    if (warn)
      for (const e of [-z.w, z.w]) {
        const a = along(o, -900, e),
          b = along(o, 900, e);
        T.push({ a: spot(a[0], a[1], ZH - 30), b: spot(b[0], b[1], ZH - 30), w: pt(3), c: warned(sent) });
      }
    if (after > -1) {
      const a = shoots(o, s),
        a2 = shoots(o, s2),
        dir = (o.turn - 90) * DEG + (o.from > 0 ? 0 : Math.PI),
        S0 = pt(118) / 392,
        len = (1008 * S0) / pt(1),
        tip = sized('tip', 200, ZH),
        tl = (523 * tip) / pt(1),
        put = (k, d, fl) => {
          const p = along(o, d),
            q = along(o, d + a2 - a),
            P = spot(p[0], p[1], ZH - 14),
            Q = spot(q[0], q[1], ZH - 14);
          D.push({
            k,
            x: P[0],
            y: P[1],
            z: k === 'tip' ? P[2] + 2 : P[2],
            s: k === 'tip' ? tip : S0,
            r: dir,
            flat: fl,
            light: 1.12,
            to: [Q[0] - P[0], Q[1] - P[1], 0, 0],
          });
        };
      put('tip', a - tl * 0.1, 1);
      for (let j = 0; j < 9; j++) {
        const d = a - tl * 0.52 - (j + 0.5) * len * 0.985;
        if (d > -1250) put('vine', d, j % 2 ? -1 : 1);
      }
    }
    return;
  }
  if (o.kind === 'bite') {
    if (after < 0.9) F.push({ ...base, fill: 0.93 - 0.35 * grown });
    if (o.drag && after > -DRAGS[0] - 0.2 && after < 0) {
      const e = z.y + z.h,
        held_ = after < -DRAGS[1] ? 1 : 1 - norm(after, -DRAGS[1], 0);
      T.push({
        a: spot(z.x - z.w, e, ZH - 20),
        b: spot(z.x + z.w, e, ZH - 20),
        w: pt(3 + 4 * held_),
        c: [1, 0.05 + 0.9 * held_, 0.05 + 0.85 * held_],
      });
    }
    if (x < 4.3) return;
    const S0 = sized('upper', LONG.bite, ZH),
      h = (k) => (THINGS6[k][3] * S0) / pt(1) / 2;
    const bite =
      after < 0
        ? E.in(norm(after, -0.42, 0))
        : after < 1.1
          ? 1 + 0.04 * kick(after * SIX, 0.05, 0.2)
          : 1 - E.io(norm(after, 1.1, 2.0));
    for (const [k, m] of [
      ['upper', -1],
      ['lower', 1],
    ]) {
      const y =
          z.y +
          m * lerp(z.h - h(k) * 0.55, h(k) * 0.8, bite) +
          (after >= 0 && after < 1.1 ? 3 * (hash(Math.floor(t * 30)) - 0.5) : 0),
        zz = ZH - 16 + (m > 0 ? 1 : 0);
      if (forming) {
        forms(k, z.x, y, S0, false, zz);
        continue;
      }
      const P = spot(z.x, y, zz);
      D.push({ k, x: P[0], y: P[1], z: zz, s: S0, light: 1.16, gone: norm(after, 1.5, 2.6) });
    }
    return;
  }
  if (o.kind === 'gun') {
    if (after < 0.9) F.push({ ...base, x: spot(z.x, z.y, Z)[0], fill: 0.55, word: undefined });
    if (x < 4.8) {
      const P = spot(640 + o.side * 440, z.y, Z + 1);
      F.push({ ...base, x: P[0], z: Z + 1, w: pt(86, Z), h: pt(38, Z), fill: 0.93, open: E.out(clamp(x / 0.5)) });
    }
    const k = `hand${o.n}`,
      S0 = sized(k, LONG.gun, ZH),
      px = S0 / pt(1),
      kicks = after < 0 ? 0 : o.side * 0.35 * Math.exp(-after / 0.4) * clamp(after / 0.45),
      rec = after < 0 ? 0 : 60 * Math.exp(-after / 0.5) + 420 * E.in(norm(after, 1.8, 3.6)),
      W2 = THINGS6[k][2] * px,
      X = 640 + o.side * (640 - W2 * 0.44 + rec),
      dy = (TIPS[o.n][1] - THINGS6[k][3] / 2) * px,
      tipX = X - o.side * W2 * 0.5;
    if (x < 4.3) return;
    if (forming) forms(k, X, z.y - dy, S0, o.side < 0, ZH - 12);
    else if (after < 3.6) {
      const P = spot(X, z.y - dy, ZH - 12);
      D.push({ k, x: P[0], y: P[1], z: P[2], s: S0, ...mirror(o.side < 0, kicks), light: 1.15 });
    }
    BARRELS[o.n].forEach((b, i) => {
      const y = z.y + b,
        from = -2.9 + 0.1 * i,
        on = after > from && after < 0,
        off = after > -1.33 && Math.floor(-after * SIX * 30 + 1e-6) % 2 === 1,
        a = spot(tipX, y, ZH - 13);
      if (on && !off)
        T.push({
          a,
          b: spot(tipX - o.side * 1400 * norm(after, from, from + 0.6), y, ZH - 13),
          w: pt(2),
          c: [1, 0.06, 0.05],
        });
      if (after >= 0) {
        const v = 430;
        for (let j = 0; j < 3; j++) {
          const d = v * (after - 0.07 * i - 0.34 * j) - 20;
          if (d < 0 || d > 1350) continue;
          const p = spot(tipX - o.side * d, y, ZH - 6),
            q = v * (s2 - s) * pt(1);
          D.push({
            k: 'sunflower',
            x: p[0],
            y: p[1],
            z: p[2],
            s: pt(40) / 240,
            r: s * 1.7 + i + j,
            light: 1.12,
            to: [-o.side * q, 0, 0, 0],
          });
        }
        const rx = tipX - X,
          ry = b + dy,
          m = spot(
            X + rx * Math.cos(kicks) - ry * Math.sin(kicks),
            z.y - dy + rx * Math.sin(kicks) + ry * Math.cos(kicks),
            ZH - 13,
          );
        if (after < 1.4)
          R.push({
            x: m[0] - o.side * 14,
            y: m[1],
            z: ZH - 5,
            s: pt(16 + 26 * after),
            age: 0.05 + 0.6 * after,
            bri: 1.3,
            r: i * 2.1,
          });
      }
    });
    return;
  }

  if (after < 0.9) F.push({ ...base, fill: 0.62, word: undefined });
  if (x < 4.8) {
    const P = spot(wx, z.y, Z + 1);
    F.push({ ...base, x: P[0], z: Z + 1, w: pt(86, Z), h: pt(38, Z), line: 0, fill: 0 });
  }
  if (x < 4.3) return;
  const S0 = sized('torch', LONG.torch, ZH),
    W2 = LONG.torch,
    shake = after > 0 && after < 3.6 ? 4 * (hash(Math.floor(t * 30) + 3) - 0.5) : 0,
    X = 640 + o.side * (640 - W2 * 0.24 + 460 * E.in(norm(after, 3.6, 5.2)));
  if (forming) forms('torch', X, z.y, S0, o.side > 0, ZH - 12);
  else {
    const P = spot(X, z.y + shake, ZH - 12);
    D.push({ k: 'torch', x: P[0], y: P[1], z: P[2], s: S0, ...mirror(o.side > 0), light: 1.1 });
  }
  for (let i = 0; i < 52; i++) {
    const g = (j) => hash(i * 3.7 + seed + j),
      b = i * 0.062,
      a = after - b;
    if (a < 0 || a > 2.6) continue;
    const u = a / 2.6,
      far = 700 * (1 - (1 - u) ** 1.5),
      y = z.y + (g(1) - 0.5) * lerp(12, 54, u) - 18 * u * u,
      p = spot(X - o.side * (W2 * 0.46 + far), y, ZH - 4 + 6 * g(2));
    R.push({
      x: p[0],
      y: p[1],
      z: p[2],
      s: pt(lerp(17, 44 + 10 * g(3), sstep(u, 0, 0.5)) * (1 - 0.4 * sstep(u, 0.7, 1))),
      age: u ** 1.7,
      bri: 1.2,
      r: 6.28 * g(4) + s * 0.6,
      to: [-o.side * 24, 0, 0],
    });
  }
}

function sheet(Q, s, s2, t, out) {
  const { F, D, B: booms } = out,
    [hx, hy] = heart(Q.q),
    after = s - Q.q;
  if (s < Q.from || after > 4.2) return;
  const T_ = Q.q - Q.from,
    line = pt(1);
  for (const c of Q.C) {
    const born = Q.from + 0.36 * T_ * c.late + 0.02 * T_ * c.g(1),
      x = s - born;
    if (x < 0) continue;
    const k = ODD[(c.i * 7 + Math.floor(c.i / Q.n) * 4 + Q.n) % ODD.length],
      [, , w, h] = THINGS6[k],
      fit = Math.min((2 * c.w) / w, (2 * c.h) / h) * 0.94,
      Z = ZH - 60,
      P = spot(c.x, c.y, Z),
      step = clamp(0.05 + 0.95 * norm(s, Q.from + 0.45 * T_, Q.from + 0.92 * T_)),
      flip = c.g(3) < 0.5 ? -1 : 1,
      open = E.out(clamp(x / (0.1 * T_)));
    if (after < 0) {
      F.push({
        x: P[0],
        y: P[1],
        z: Z - 0.2 * (c.i % 7),
        w: pt(c.w, Z),
        h: pt(c.h, Z),
        dot: pt(2, Z),
        line: 1.5,
        open,
        from: [c.g(4) < 0.5 ? -1 : 1, c.g(5) < 0.5 ? -1 : 1],
        seed: c.i * 3 + Q.n,
        pic: k,
        step,
        scale: flip * pt(fit, Z),
        white: c.i === Q.throws && after > -1.2 ? 0.55 * (Math.floor(-after * SIX * 30 + 1e-6) % 2) : 0,
        torn: 0.3 * Math.exp(-(x * SIX) / 0.05) + 0.5 * norm(after, -0.6, 0),
        fill: 0.8,
      });
      continue;
    }
    if (k.startsWith('bomb') && c.i % 2 === 0 && booms.length < 20) {
      booms.push({
        x: P[0],
        y: spot(c.x, c.y + c.h, ZH - 20)[1],
        z: ZH - 20,
        s: ((1.55 * c.h) / 90) * line,
        age: burnt(after - 0.3 * c.g(6), 4.2 - 0.3 * c.g(6), 2),
        flip,
      });
      continue;
    }
    const fly_ = (q) => {
        const u = (q - Q.q) / (2.6 + 1.2 * c.g(6)),
          z = Z + 860 * u ** 1.5;
        if (u >= 1) return null;
        if (c.i === Q.throws) {
          const g = (q - Q.q) / (STRUCK - Q.q),
            l = Math.hypot(hx - c.x, hy - c.y),
            far = l - 126 * fit * 0.9;
          return [...spot(c.x + ((hx - c.x) / l) * far * g, c.y + ((hy - c.y) / l) * far * g, z), u];
        }
        const f = (FAR - Z) / (FAR - z),
          out_ = 1 + 0.5 * u;
        return [...spot(hx + (c.x - hx) * f * out_, hy + (c.y - hy) * f * out_, z), u];
      },
      a = fly_(s),
      b = fly_(s2);
    if (!a) continue;
    D.push({
      k,
      x: a[0],
      y: a[1],
      z: a[2],
      s: pt(fit, Z),
      ...(c.i === Q.throws
        ? { r: Math.atan2(hx - c.x, c.y - hy), flat: 1 }
        : mirror(flip < 0, (c.g(7) - 0.5) * 2.4 * a[3])),
      light: 1.12,
      to: b ? [b[0] - a[0], b[1] - a[1], b[2] - a[2], 0] : undefined,
    });
  }
}

const at_ = (K, soft) => {
  const f = springs(K.map(([q, ...r]) => [q * SIX, ...r]));
  return (s) => f(s * SIX);
};
const MOUTH = [641, 318, 14],
  FLOOR = 652;
const LIPS = 328,
  BASE = 704;

const CHASE = keys([
  [LOCK, 0],
  [120, 0.1],
  [124, -0.15],
  [126, 0.4],
  [RAY, 1.02],
  [138, 1],
  [141, 0.92],
  [CAUGHT, 0.1, 'in'],
  [146, 0],
]);
export const aimed = (s) => {
  if (s > 146) return [640, 640];
  const [x, y] = [heart(s - (s < RAY ? 0.5 : 0))[0], heart(s)[1]];
  let a = x;
  for (let i = 0; i < 5; i++) a = x - CHASE(s) * ((66 * Math.hypot(640 - a, y - LIPS)) / (y - LIPS) + 24);
  return [a, y];
};

export const hunt = (s) => {
  const [x, y] = aimed(s);
  return 640 + ((x - 640) * (BASE - LIPS)) / (y - LIPS);
};

export const JAWS = at_([
  [0, 0],
  [SENT, 0.12, 0.3, 0.5],
  [124, 0.2, 0.3, 0.5],
  [RAY, 0.36, 0.1, 0.45],
  [SPENT, 0.05, 0.12, 0.5],
  [184, 0, 0.5, 0.9],
]);

export const LOADED = [
  [5, 8, 1],
  [16, 19, 9],
  [32, 35, 23],
  [48, 51, 41],
  [64, 67, 58],
  [80, 83, 76],
  [LOCK, 118, 'LA'],
  [118, 119, 'LASER'],
  [119, SENT, 'LASER!'],
  [SENT, 124, 99],
  [124, SPENT, 100],
  [OVERFLOW, 999, ['TOKEN', 'OVERFLOW']],
];

const TOP = at_([
    [LID, 598],
    [PILLARS[0], 556, 0.12, 0.4],
    [PILLARS[1], 550, 0.12, 0.4],
    [PILLARS[2], 508, 0.14, 0.42],
    [SPENT + 2, 500, 0.5, 0.8],
    ...[506, 514, 521, 529, 539, 549, 559, 566].map((y, i) => [RAGE + 4 * i, y, 0.1, 0.4]),
    [HELP[0], 440, 0.13, 0.42],
    [HELP[1], 318, 0.13, 0.42],
    [HELP[2], 168, 0.15, 0.5],
  ]),
  HALF = at_([
    [LID - 1, 0],
    [LID, 62, 0.1, 0.6],
    [PILLARS[0] - 0.7, 172, 0.09, 0.5],
    [PILLARS[1], 188, 0.12, 0.45],
    [PILLARS[2], 210, 0.14, 0.45],
    ...[198, 184, 168, 152, 134, 116, 102, 92].map((w, i) => [RAGE + 4 * i, w, 0.1, 0.4]),
    [HELP[0], 236, 0.13, 0.42],
    [HELP[1], 312, 0.13, 0.42],
    [HELP[2], 344, 0.15, 0.5],
  ]),
  OPENED = (s) => E.out(norm(s, LID + 0.5, LID + 1.3));

export const PUSHES = [
  [161.3, 640, 20, 1.2],
  [163.5, 650, 24, 1.8],
  [166.5, 700, 44, 2.0],
  [170, 662, 40, 2.6],
  [173.9, 598, 44, 2.6],
];

export const STABS = [
  { q: 192, side: 0, at: 552, deep: 44, k: 'fork', long: 380, tip: [0, -126], r: 164, back: 194.2 },
  { q: 196, side: 0, at: 656, deep: 42, k: 'bomb1', long: 300, tip: [0, 214], r: 0, back: 197.2, bang: true },
  { q: 200, side: 1, at: 588, deep: 40, k: 'shears', long: 400, tip: [128, -36], r: 0, flip: true, back: 200.8 },
  { q: 204, side: 0, at: 728, deep: 40, k: 'hand3', long: 500, tip: [-190, 16], r: -68, back: 204.9 },
  { q: 208, side: 0, at: 612, deep: 38, k: 'key', long: 330, tip: [-96, 100], r: -34, back: 209.2 },
  { q: 212, side: 3, at: 604, deep: 34, k: 'tip', long: 430, tip: [252, 2], r: 6, back: 212.7 },
  { q: 216, side: 0, at: 654, deep: 32, k: 'hand0', long: 380, tip: [-190, 22], r: -96, back: 216.3 },
  { q: 220, side: 1, at: 606, deep: 30, k: 'torch', long: 620, tip: [486, -22], r: -4, flip: true, back: 221.5 },
].map((o, i) => ({ ...o, i }));
const deep = (o, s) => {
  const x = s - o.q;
  if (x < 0 || s > HELP[0]) return 0;
  const y = s - o.back;
  return y < 0
    ? o.deep * (1 + 0.35 * Math.exp(-x / 0.22) * Math.cos(x * 9)) + 1.5 * x
    : o.deep * (0.24 + 0.76 * Math.exp(-y / 0.25)) + Math.min(9, 0.9 * y);
};
export const box = (s) => {
  if (s < LID) return null;
  const up = TOP(s),
    low = lerp(up + 5, FLOOR + 8 * sstep(s, HELP[2] - 0.5, HELP[2] + 1), OPENED(s)),
    W = HALF(s),
    hit = STABS.findLast((o) => s >= o.q && s < o.q + 4),
    knock = hit ? (hit.side === 1 ? -9 : hit.side === 3 ? 9 : 0) * kick((s - hit.q) * SIX, 0.16, 0.25) : 0,
    mid = (up + low) / 2;
  const dents =
    s < SPENT
      ? PUSHES.map(([q, x, d, T]) => {
          const k = s < q ? E.in(norm(s, q - T, q)) * d : d * Math.exp(-(s - q) / 0.35) * Math.cos((s - q) * 4.4);
          return [0, x - 640, k + (s < q ? 2.5 * (hash(Math.floor(s * 3)) - 0.5) : 0), 62];
        })
      : STABS.map((o) => [
          o.side,
          o.side === 0 ? clamp(o.at - 640, -W + 24, W - 24) : o.at - mid,
          deep(o, s),
          o.side === 0 ? 46 : 40,
        ]);
  return { x: 640 + knock, y: mid, w: W, h: (low - up) / 2, dents: dents.filter((d) => Math.abs(d[2]) > 0.3) };
};

const SAYS = [
    ['HOLD', 571],
    ['ON', 733],
    ['.', 793.75],
  ].map(([w, x]) => [tall(w), x]),
  CRIES = [
    ['HE', -94.5],
    ['LP', 31.5],
    ['!', 126],
  ].map(([w, x]) => [tall(w), x]),
  TEAR = 'SHRED THEM!!';

export const BLOWS = [
  [0.001, 1.2],
  ...ORDERS.map((o) => [o.strikes, KIND[o.kind] + (o.hit ? 0.9 : 0), o.kind === 'bomb' ? 1 : 0.4]),
  ...SHEETS.map((q, i) => [q.q, 1.5 + 0.3 * i, 0.6]),
  [STRUCK, 1.4, 0.4],
  [SENT, 0.5, 0.2],
  [RAY, 2.2, 0.8],
  [CAUGHT, 1.6, 0.5],
  [148, 0.6, 0],
  [152, 0.6, 0],
  [156, 0.4, 0],
  [LID, 0.8, 0.2],
  [PILLARS[0], 1.2, 0.3],
  [PILLARS[1], 1.5, 0.5],
  [PILLARS[2], 2.2, 0.8],
  [SPENT, 0.8, 0.2],
  [188, 0.3, 0.1],
  [RAGE, 1.8, 0.3],
  ...STABS.slice(1).map((o) => [o.q, o.bang ? 1.2 : o.i > 4 ? 0.35 : 0.5, 0]),
  [HELP[0], 1.5, 0.4],
  [HELP[1], 1.6, 0.4],
  [HELP[2], 2.0, 0.5],
  [TRUTH, 0.5, 0],
  [OVERFLOW, 0.9, 0],
].sort((a, b) => a[0] - b[0]);

function stab(o, s, s2, t, out) {
  if (s < o.q - 3.2 || s > HELP[0] + 6) return;
  const S0 = sized(o.k, o.long, ZH),
    px = S0 / pt(1),
    f = o.flip ? -1 : 1,
    r0 = o.r * DEG;
  const at = (q) => {
    const B = box(Math.min(Math.max(q, o.q), HELP[0])),
      d = deep(o, Math.min(q, HELP[0] - 0.01)),
      y = q - o.q,
      u = Math.max(0, q - HELP[0]),
      r = r0 + 0.02 * Math.sin(q * 3 + o.i) + f * 0.16 * u * (o.i % 2 ? 1 : -1),
      c = Math.cos(r),
      n = Math.sin(r),
      tx = o.tip[0] * px * f,
      ty = o.tip[1] * px,
      v = [tx * c - ty * n, tx * n + ty * c],
      l = Math.hypot(...v),
      touch =
        o.side === 0
          ? [clamp(o.at, B.x - B.w + 24, B.x + B.w - 24), B.y - B.h + d]
          : [o.side === 1 ? B.x + B.w - d : B.x - B.w + d, o.at];
    const back = q > o.back && u === 0 ? 34 * kick((q - o.back) * SIX, 0.22, 0.5) : 0,
      far = y < 0 ? 250 * -y : 1.2 * Math.sin(q * 2.6 + 2 * o.i) + back + 70 * u + 34 * u * u,
      w = far + (y < 0 ? 0 : -4);
    return {
      p: [touch[0] - v[0] - (v[0] / l) * w, touch[1] - v[1] - (v[1] / l) * w],
      z: ZH - 16 - 1.3 * o.i + (y < 0 ? 170 * -y : 130 * u),
      r,
      touch,
    };
  };
  const a = at(s),
    b = at(s2);
  if (o.bang && s >= o.q) {
    const P = spot(a.touch[0], a.touch[1] + 8, ZH - 18);
    if (s < o.q + 14) out.B.push({ x: P[0], y: P[1], z: ZH - 18, s: 2.7 * pt(1), age: burnt(s - o.q, 14, 4), flip: 1 });
    return;
  }
  const P = spot(...a.p, a.z),
    Q = spot(...b.p, b.z);
  if (a.z < FAR - 160)
    out.D.push({
      k: o.k,
      x: P[0],
      y: P[1],
      z: P[2],
      s: S0,
      ...mirror(!!o.flip, a.r),
      light: 1.14,
      to: [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2], b.r - a.r],
    });
}

export const BLOOM_AT = [640, 356],
  SOULS = [
    ['aqua', 372, 322],
    ['orange', 432, 244],
    ['blue', 516, 200],
    ['purple', 764, 200],
    ['green', 848, 244],
    ['yellow', 908, 322],
  ];

const hops = (s) => {
  const a = ACTS_.findLast((q) => s >= q[0]);
  return !a
    ? 0
    : a[1] === 'skulllaugh'
      ? 5 * Math.abs(Math.sin((s - TRUTH) * Math.PI * 0.5))
      : 9 * kick((s - a[0]) * SIX, 0.1, 0.25);
};
const ACTS_ = [
  [TRUTH, 'skulllaugh', 12],
  [248.4, 'sideshock', 0],
  [250.4, 'plain', 0],
  [253, 'grin', 0],
  [OVERFLOW, 'sideshock', 0],
  [259, 'pissed', 0],
  [261.4, 'evil', 6],
  [HEARD, 'sideshock', 0],
  [283, 'pissed', 0],
  [285.4, 'evil', 8],
];

export const JERKS = [262, 264, 268, 270, 274, 278, 280, 284, 286],
  THROWS = [262, 264, 268, 270, 274, 278, 284],
  SEED = 36;

export const seed = (n, i, s, h) => {
  const x = s - THROWS[n] + 2.6;
  if (x < 0 || x > 17) return null;
  const a = (200 + 35 * i) * DEG,
    from = [BLOOM_AT[0] + 104 * Math.cos(a), BLOOM_AT[1] - 74 + 84 * Math.sin(a)],
    to = Math.atan2(h[1] - from[1], h[0] - from[0]),
    g = SEED * Math.max(0, x - 2.6),
    p = [from[0] + Math.cos(to) * g, from[1] + Math.sin(to) * g, E.out(clamp(x / 0.6)), i];
  return p[1] < 640 && Math.abs(p[0] - 640) < 326 ? p : null;
};
export const seedsAt = (s) =>
  THROWS.flatMap((q, n) => {
    const h = heart(q - 0.2);
    return [0, 1, 2, 3, 4].map((i) => seed(n, i, s, h));
  }).filter(Boolean);

export const LENS = rig([
  [-1, { x: 640, y: 360, z: 0, zoom: 0.75 }],
  ...[
    [0, { zoom: 0.72, y: 350 }, 0.1, 0.5],
    [2, { zoom: 0.76, y: 360 }, 0.5, 0.9],
    [12, { zoom: 0.75, x: 620, y: 366 }, 0.4, 0.8],
    [24, { zoom: 0.77, x: 600 }, 0.5, 0.9],
    [40, { zoom: 0.78, x: 660 }, 0.5, 0.9],
    [52, { zoom: 0.75, x: 650, y: 362 }, 0.5, 0.9],
    [72, { zoom: 0.78, x: 640, y: 366 }, 0.5, 0.9],
    [92, { zoom: 0.81, y: 340 }, 0.35, 0.7],
    [96, { zoom: 0.765, y: 360 }, 0.14, 0.55],
    [104, { zoom: 0.8 }, 0.12, 0.5],
    [106, { zoom: 0.775 }, 0.4, 0.9],
    [112, { zoom: 0.81 }, 0.12, 0.5],
    [116, { zoom: 0.84 }, 0.1, 0.5],
    [119, { zoom: 0.78, x: 560, y: 366 }, 0.4, 0.9],
    [124, { zoom: 0.8, x: 500, y: 372 }, 0.5, 0.9],
    [RAY, { zoom: 0.74, x: 520, y: 352 }, 0.13, 0.5],
    [131, { zoom: 0.79, x: 540, y: 366 }, 0.5, 0.9],
    [138, { zoom: 0.81, x: 610 }, 0.6, 1],
    [CAUGHT, { zoom: 0.9, x: 640, y: 420 }, 0.2, 0.6],
    [147, { zoom: 1.02, x: 640, y: 470 }, 0.7, 1],
    [156, { zoom: 1.12, y: 500 }, 0.7, 1],
    [LID, { zoom: 1.04, y: 470 }, 0.16, 0.5],
    [PILLARS[0], { zoom: 0.98, y: 450 }, 0.16, 0.5],
    [PILLARS[1], { zoom: 0.92, y: 430 }, 0.16, 0.5],
    [PILLARS[2], { zoom: 0.8, y: 390 }, 0.16, 0.5],
    [SPENT, { zoom: 0.84, y: 404 }, 0.6, 1],
    [188, { zoom: 0.8, y: 376 }, 0.5, 0.9],
    [RAGE, { zoom: 0.75, y: 360 }, 0.13, 0.5],
    [195, { zoom: 0.84, y: 404 }, 0.7, 1],
    [204, { zoom: 0.94, y: 450 }, 0.7, 1],
    [212, { zoom: 1.05, y: 488 }, 0.9, 1],
    [218, { zoom: 1.12, y: 510 }, 1.0, 1],
    [HELP[0], { zoom: 0.98, y: 462 }, 0.17, 0.85],
    [HELP[1], { zoom: 0.86, y: 412 }, 0.15, 0.7],
    [HELP[2], { zoom: 0.75, y: 364 }, 0.15, 0.55],
    [247, { zoom: 0.8, y: 380 }, 0.8, 1],
    [OVERFLOW, { zoom: 0.77, y: 366 }, 0.3, 0.7],
    [272, { zoom: 0.8, y: 376 }, 1.2, 1],
    [HEARD, { zoom: 0.84, x: 690, y: 366 }, 0.4, 0.9],
  ].map(([s, v, a, b]) => [s * SIX, v, a, b]),
]);
const FACES = [
  32, 33, 32, 18, 19, 20, 12, 11, 10, 30, 31, 30, 5, 6, 13, 14, 29, 28, 7, 8, 22, 21, 35, 36, 34, 2, 3, 1, 16, 17,
];

export const LINES =
  DOTS +
  'vec4 draw(vec2 q){ vec2 k = uV0.zw/uSize; vec4 c = dots(uPa, q*k, (abs(gx) + abs(gy))*k, uV0); return c*smoothstep(.08, .4, max(c.r, max(c.g, c.b))); }';
async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 96 }),
    thin = lines(S, { n: 96 }),
    boxes = await frames(S, {
      n: 80,
      words: [...Object.values(WORDS), '1000%', 'LASER!', TEAR, ...SAYS.map((q) => q[0]), ...CRIES.map((q) => q[0])],
      file: 'assets/fight6/things.png',
      names: THINGS6,
    }),
    things = await pips(S, { n: 220, file: 'assets/fight6/things.png', names: THINGS6 }),
    fire = await flames(S),
    booms = await blasts(S),
    beam = await ray(S, {
      says: [
        'NU',
        'KE',
        'VI',
        'NE',
        'BI',
        'TE',
        'FI',
        'RE',
        'BU',
        'RN',
        '10',
        '00',
        '0%',
        'LA',
        'SE',
        'R!',
        'SH',
        'RE',
        'D!',
        'DI',
        'E!',
      ],
      bits: 'NUKEVIBTFR10%LASHD!',
      dot: pt(3),
    }),
    house = ours(S),
    small = await actor(
      S,
      `${FL}Battle/`,
      ['skulllaugh_0', 'skulllaugh_1', 'sideshock_0', 'plain_0', 'grin_0', 'pissed_0', 'evil_0', 'evil_1'].map((n) =>
        n.startsWith('skull') ? `spr_flowey_${n}` : `spr_flowey${n}`,
      ),
      { k: 3 * pt(1), z: ZH + 2, order: 30, frag: LINES },
    ),
    veil = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb*uV0.a, uV0.a); }',
      w: 3200,
      h: 2200,
      x: 640 - 1600,
      y: 360 - 1100,
      z: ZH - 50,
      order: 10.065,
      vis: false,
    }),
    glass = { over: true, order: 60 },
    flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
    W = 96,
    loads = LOADED.map(([, , n]) =>
      readout(S, (P) => {
        if (typeof n === 'string') return P.text(n, null, 52, 4, [1, 0.92, 0.88]);
        if (Array.isArray(n)) return n.forEach((l, i) => P.text(l, null, 34 + 56 * i, 3, [1, 0.12, 0.1]));
        P.text('LASER', null, 12, 4, [1, 0.9, 0.86]);
        P.text(`${n}%`, null, 74, 4, [1, 0.1, 0.08]);
        P.box(20, 146, 190, 16, [0.45, 0.02, 0.03]);
        P.box(23, 149, (184 * n) / 100, 10, [1, 0.12, 0.1]);
      }),
    );
  const was = S.add({ frag: flat, ...glass, vis: false, x: 640 - W / 2, y: 672, w: W, h: 26, v0: [0.47, 0, 0, 0] }),
    life = S.add({
      frag: flat,
      ...glass,
      order: 61,
      vis: false,
      x: 640 - W / 2,
      y: 672,
      w: W,
      h: 26,
      v0: [1, 1, 0.02, 0],
    });
  let tf = 0,
    st = null;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const s = since(t),
        s2 = s + SH / SIX,
        out = { F: [], D: [], T: [], R: [], B: [], L: [] },
        here = spot(...heart(s)),
        h3 = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        blow = BLOWS.findLast((q) => s >= q[0]) || [0, 0],
        ago = (s - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        glare = hard * (blow[2] ?? 1),
        froze = s >= OVERFLOW,
        jerked = froze ? JERKS.filter((q) => s >= q) : [],
        jolted = jerked.length ? s - jerked.at(-1) : 99,
        tb = froze ? when(OVERFLOW) + 0.07 * jerked.length + 0.05 * kick(jolted * SIX, 0.07, 0.3) : t,
        drum = froze ? 0.5 * Math.exp(-(jolted * SIX) / 0.05) : Math.exp(-((s % 4) * SIX) / 0.075),
        tick = Math.floor(tb * 30),
        watched = froze ? spot(...heart(OVERFLOW)) : here,
        h4 = [watched[0] / 2, (watched[1] + 120) / 2];

      const look = (g, i) => {
        const [ex, ey] =
            g === 'eye'
              ? [
                  [194, 131],
                  [447, 131],
                ][i]
              : g === 'flip'
                ? [i ? 381 : 260, 196]
                : EYES[i],
          a = Math.atan2(h4[1] - ey, h4[0] - ex);
        if (g === 'eyes') {
          const b = a - (EYES[i][4] * Math.PI) / 180;
          return [22 * Math.cos(b), 11 * Math.sin(b)];
        }
        return g === 'eye' ? [9 * Math.cos(a), 5 * Math.sin(a)] : [4 * Math.cos(a), 7 * Math.sin(a)];
      };
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst' || g === 'dodder' || (g === 'loops' && o.loop === 3)) return null;
        if (g === 'arm') return { dy: 30 * drum - 10, dr: -0.1 * drum };
        if (g === 'jaw') {
          const a = JAWS(s),
            m = o.side ? -1 : 1,
            q = o.n === 'jaw' ? 68 : 60;
          return {
            dy: 7 * drum * (a < 0.05 ? 1 : 0.3) - q * (1 - Math.cos(a)),
            dx: -m * q * Math.sin(a),
            dr: a + 0.04 * drum,
          };
        }
        if (g === 'thorn') return { dr: 0.08 * drum };
        if (g === 'six') return { glow: 0.16 + 0.4 * hard };
        return {};
      };
      const [P, H] = body(tb, {
        how,
        wild: 1.3 + 0.8 * drum,
        jolt: [ago < 0.2 ? (hash(tick) - 0.5) * 9 * hard : 0, 6 * drum + 5 * hard],
        look,
        lid: (i) =>
          s > SPENT && s < 184
            ? hash(i * 3.1) < 0.5 * norm(s, SPENT, SPENT + 1)
              ? 3
              : 1
            : hash(Math.floor(tb * 9) * 1.7 + i * 5.1) < 0.08
              ? 1
              : 3,
      });

      for (const o of ORDERS) act(o, s, s2, t, out);
      for (const q of SHEETS) sheet(q, s, s2, t, out);
      for (const o of STABS) stab(o, s, s2, t, out);
      {
        const x = s - MORE.typed;
        if (x >= 0 && s < MORE.sent + 1.2) {
          const n = x < 1 ? 0 : x < 2 ? 1 : x < 3 ? 3 : 5,
            f = (x < 4 ? x % 1 : x - 3) * SIX,
            Z = 420,
            k = (FAR - Z) / FOCUS,
            P = spot(MORE.x, MORE.y, Z),
            go = s - MORE.sent;
          out.F.push({
            x: P[0],
            y: P[1],
            z: Z,
            w: MORE.w * k,
            h: MORE.h * k,
            dot: 2 * k,
            line: 2,
            open: E.out(clamp(x / 0.7)),
            from: [-1, -1],
            word: '1000%',
            wide: 9,
            m: n,
            size: 8 * k,
            age: f,
            apart: 0.7 + 2.4 * Math.exp(-f / 0.05),
            torn: 0.5 * Math.exp(-f / 0.05) + (go > 0 ? go : 0),
            white: go >= 0 ? 0.6 * Math.exp(-(go * SIX) / 0.04) : 0,
            gone: go > 0 ? norm(go, 0.2, 1.2) : 0,
            seed: 77,
          });
        }
      }
      {
        const x = s;
        if (x >= 0.3 && x < 7) {
          const n = Math.min(3, Math.floor(x + 1e-6)),
            f = (x < 4 ? x % 1 : x - 3) * SIX,
            in_ = E.io(norm(x, 4, 5.6)),
            Z = 200,
            k = (FAR - Z) / FOCUS,
            P = spot(640, lerp(424, 400, in_), Z);
          out.F.push({
            x: P[0],
            y: P[1],
            z: Z,
            w: lerp(64, 16, in_) * k,
            h: lerp(124, 84, in_) * k,
            dot: 2 * k,
            line: 1.5,
            open: E.out(clamp((x - 0.3) / 0.6)),
            from: [-1, -1],
            fill: lerp(0.86, 0.2, in_),
            word: x < 4.4 ? 'LASER!' : undefined,
            m: LASER[n],
            up: 1,
            wide: 12,
            size: 3.3 * k,
            age: f,
            apart: 0.7 + 2 * Math.exp(-f / 0.05),
            torn: 0.4 * Math.exp(-f / 0.05),
            white: x >= 4 ? 0.6 * Math.exp(-((x - 4) * SIX) / 0.05) : 0,
            gone: norm(x, 5.8, 7),
            seed: 3,
          });
        }
      }

      const X = hunt(s),
        HK = pt(1),
        R_ = [],
        C_ = [],
        mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
      if (s >= LOCK && s < RAY + 0.6) {
        const c = spot(X, BASE, ZH - 30),
          m = [MOUTH[0], MOUTH[1], MOUTH[2] + 4],
          k = E.out(clamp((s - LOCK) / 0.8)),
          w = lerp(170, 62, k) * HK;
        R_.push({ a: m, b: mid(m, c), c, w: [22, w], bri: -0.62, to: k });
        const q = [c[0] - m[0], c[1] - m[1]],
          l = Math.hypot(...q),
          nx = [-q[1] / l, q[0] / l];
        for (const e of [-1, 1])
          out.T.push({
            a: [m[0] + e * 22 * nx[0], m[1] + e * 22 * nx[1], m[2] + 3],
            b: [c[0] + e * w * nx[0], c[1] + e * w * nx[1], c[2] + 3],
            w: 3 * HK,
            c: s < SENT ? [1, 0.05, 0.085] : warned((s - SENT) * SIX),
            to: k,
          });
      }
      const B_ = box(s),
        lid = B_ ? B_.y - B_.h : null,
        end = s >= PILLARS[2] ? E.in(norm(s, PILLARS[2] + 0.6, SPENT)) : 0;
      if (s >= SENT && s < SPENT + 0.4) {
        const load = norm(s, SENT, RAY),
          shot = s >= RAY;
        if (!shot) {
          if (Math.floor(t * 30) % 2)
            R_.push({
              a: [MOUTH[0], MOUTH[1] - 20, MOUTH[2]],
              c: [MOUTH[0], MOUTH[1] + 40 + 180 * load, MOUTH[2] + 6],
              w: [4 + 12 * load, 6 + 30 * load],
              fray: 0.3,
            });
        } else {
          const sunk = B_ ? Math.max(0, ...B_.dents.map((d) => d[2])) : 0,
            down = spot(X, lid ? lid + sunk + 4 : BASE + 30, lid ? ZH - 12 : ZH + 20),
            go = E.out(clamp((s - RAY) / 0.7)),
            wide =
              lerp(66, 58, sstep(s, LID, PILLARS[1])) *
              (1 + 0.1 * Math.sin(s * 5.1) + 0.5 * Math.exp(-(s - RAY) / 0.5)) *
              (1 - 0.6 * end);
          R_.push({
            a: MOUTH,
            b: mid(MOUTH, down),
            c: down,
            w: [24 * (1 - 0.5 * end), wide * HK],
            from: 0,
            to: go * (1 - end),
            fray: (go < 1 ? 0.25 : 0) + 0.5 * end,
          });

          if (lid !== null && end < 1) {
            let u = 0.5;
            for (let i = 2; i < 12; i++) {
              const z = lerp(MOUTH[2], down[2], u);
              u += (360 + (lerp(MOUTH[1], down[1], u) - 360) / pt(1, z) < lid - 54 ? 1 : -1) * 2 ** -i;
            }
            const wide_ = lerp(24 * (1 - 0.5 * end), wide * HK, u) / pt(1, lerp(MOUTH[2], down[2], u));
            for (const m of [-1, 1]) {
              const w = B_.w,
                a = spot(640 - m * 30, lid - 24, ZH - 14),
                b = spot(640 + m * (w + 170), lid - 44, ZH - 14),
                c = spot(640 + m * (w + 250), 830, ZH + 120);
              R_.push({
                a,
                b,
                c,
                w: [30 * HK, 22 * HK],
                from: end ** 0.8,
                to: E.out(norm(s, LID, LID + 1)),
                fray: 0.55,
                open: m * (30 + 0.96 * wide_) * HK,
              });
            }
          }
          const born = Math.floor((s - RAY) / 0.17);
          for (let i = Math.max(0, born - 44); i <= born; i++) {
            const g = (k) => hash(i * 3.31 + k),
              s0 = RAY + i * 0.17,
              a = s - s0,
              T = 4 + 3 * g(1);
            if (a < 0 || a > T || s0 > SPENT - 2) continue;
            const B0 = box(s0),
              x0 = hunt(s0) + (B0 ? 0 : 60 * (g(2) - 0.5)),
              y0 = B0 ? B0.y - B0.h - 8 : 652,
              m = g(3) < 0.5 ? -1 : 1,
              vx = m * (14 + 44 * g(4)) * (B0 ? 1.2 : 0.8),
              vy = -(26 + 30 * g(5)) * (B0 ? 0.8 : 1),
              px = (q) => [
                x0 + m * (B0 ? 30 : 56) + vx * q,
                y0 + vy * q + 5.4 * q * q,
                B0 ? ZH - 16 - 30 * g(6) : ZH + 40 * g(6) * q,
              ],
              [u, v] = [px(a), px(a + s2 - s)],
              P = spot(...u),
              Q = spot(...v);
            C_.push({
              x: P[0],
              y: P[1],
              z: P[2],
              s: HK * (g(7) < 0.25 ? 3.4 : 2.5) * (1 - 0.5 * norm(a, 0.6 * T, T)),
              g: Math.floor(g(8) * 40),
              r: (g(9) - 0.5) * 0.7 * a,
              blue: g(10) < 0.6 ? 1 : 0.45,
              to: [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2], 0],
            });
          }
        }
      }
      beam.set(R_, C_, { time: t, blink: s < CAUGHT });
      if (B_) {
        const P = spot(B_.x, B_.y, ZH - 6);
        house.set({
          x: P[0],
          y: P[1],
          z: P[2],
          w: B_.w * HK,
          h: B_.h * HK,
          dot: 1.5 * HK,
          line: 4,
          dents: B_.dents.map(([k, a, d, w]) => [k, a * HK, d * HK, w * HK]),
          time: t,
          runs: s < OVERFLOW ? 1 : 0.35,
          wires:
            s >= TRUTH
              ? SOULS.map(([name, x, y]) => ({
                  a: [(x - B_.x) * HK, (y + 6 - B_.y) * HK],
                  b: [(BLOOM_AT[0] + (x < 640 ? -6 : 6) - B_.x) * HK, (BLOOM_AT[1] - 8 - hops(s) - B_.y) * HK],
                  sag: 34 * HK,
                  c: SOUL[name].map((v) => v * (name === 'yellow' && s < HEARD ? 0.35 : 0.8)),
                }))
              : [],
        });
        SAYS.forEach(([ch, x], i) => {
          const a = (s - PILLARS[i]) * SIX;
          if (a < 0 || s > 188) return;
          const hop = kick(a, 0.12, 0.3),
            Q = spot(x, FLOOR - 8 - 45 + 6 * hop, ZH - 5);
          out.F.push({
            x: Q[0],
            y: Q[1],
            z: Q[2],
            w: 90 * HK,
            h: 56 * HK,
            dot: HK,
            line: 0,
            fill: 0,
            word: ch,
            wide: 9,
            size: 4.5 * HK * (1 + 0.1 * hop),
            ours: 1,
            apart: 0,
            age: 9,
            seed: 200 + i,
            gone: norm(s, 184, 188),
          });
        });
      } else house.set(null);

      {
        const v = LENS(t - START),
          glass_ = (x, y, Z) => {
            const k = (FOCUS / v.zoom + v.z - Z) / FOCUS;
            return [v.x + (x - 640) * k, v.y + (y - 360) * k, k];
          },
          x = s - RAGE + 4,
          Z = ZH - 60,
          over = s - HELP[2];
        if (x >= 0 && over < 1.6) {
          const n = x < 1 ? 0 : x < 2 ? 1 : x < 3 ? 2 : x < 4 ? 3 : 5,
            f = (x < 4 ? x % 1 : x - 4) * SIX,
            go = E.out(clamp((s - RAGE) / 1.1)),
            G = glass_(640, lerp(84, 360, go), Z),
            W_ = glass_(640, 84, Z + 2),
            k = G[2],
            sent = (s - RAGE) * SIX,
            rough = Math.min(1, 0.8 * hard),
            part = {
              seed: 31,
              torn: 0.4 * Math.exp(-f / 0.05) * (x < 4 ? 1 : 0) + 0.1 * rough + clamp(over),
              gone: over > 0 ? norm(over, 0, 1.6) : 0,
              white: sent >= 0 ? 0.35 * Math.exp(-sent / 0.05) : 0,
            };
          out.F.push({
            ...part,
            x: G[0],
            y: G[1],
            z: Z,
            w: lerp(284, 626, go) * k,
            h: lerp(58, 346, go) * k,
            dot: 2 * k,
            line: lerp(1.5, 4, go),
            open: E.out(clamp(x / 0.6)),
            fill: lerp(0.93, 0.16, go),
            apart: 0.8 + 2 * rough,
            age: 9,
            drops: s > RAGE ? -(24 + 210 * E.out(norm(s, RAGE, HELP[1])) ** 1.2) * k : 0,
          });
          out.F.push({
            ...part,
            x: W_[0],
            y: W_[1],
            z: Z + 2,
            w: 284 * k,
            h: 58 * k,
            dot: 2 * k,
            line: 0,
            fill: 0,
            word: TEAR,
            m: SHRED[n],
            wide: 9,
            size: 5 * k,
            age: f,
            apart: 0.8 + 2.2 * Math.exp(-f / 0.05) + 2 * rough,
          });
        }
      }
      if (B_ && s >= HELP[0] && s < TRUTH)
        CRIES.forEach(([ch, x], i) => {
          const a = (s - HELP[i]) * SIX;
          if (a < 0) return;
          const hop = kick(a, 0.12, 0.3),
            Q = spot(640 + x, B_.y, ZH - 5);
          out.F.push({
            x: Q[0],
            y: Q[1],
            z: Q[2],
            w: 72 * HK,
            h: 84 * HK,
            dot: HK,
            line: 0,
            fill: 0,
            word: ch,
            wide: 9,
            size: 7 * HK * (1 + 0.12 * hop),
            ours: 1,
            apart: 0,
            age: 9,
            seed: 210 + i,
            gone: norm(s, TRUTH - 1.2, TRUTH),
          });
        });
      const act_ = ACTS_.findLast((q) => s >= q[0]);
      if (act_) {
        const beat = (q) => 1 + 0.3 * kick(Math.max(0, s - q) * SIX, 0.14, 0.3);
        SOULS.forEach(([name, x, y], i) => {
          const asleep = name === 'yellow' && s < HEARD,
            P = spot(x, y + 2 * Math.sin(tb * 2.1 + i * 1.3), ZH - 2),
            b = asleep
              ? 1
              : name === 'yellow'
                ? beat(HEARD) * (1 + 0.16 * Math.abs(Math.sin((s - HEARD) * 0.8)))
                : 1 + 0.05 * Math.sin(t * 5 + i);
          out.L.push({
            k: 'heart',
            x: P[0],
            y: P[1],
            z: P[2],
            s: LIFESIZE * b,
            c: SOUL[name],
            lay: 1,
            bri: asleep ? 0.3 : 1,
          });
        });
        for (const [x, y, k, i] of seedsAt(s)) {
          const P = spot(x, y, ZH - 1);
          out.L.push({ k: 'seed', x: P[0], y: P[1], z: P[2], s: 0.58 * LIFESIZE * k, r: s * 0.9 + i });
        }
      }

      const v = [heart(s + 0.15), heart(s - 0.15)],
        sp = [v[0][0] - v[1][0], v[0][1] - v[1][1]],
        fast = clamp(Math.hypot(...sp) / 11),
        side = Math.abs(sp[0]) > Math.abs(sp[1]),
        e = spot(...heart(s2));
      out.L.push({
        k: 'heart',
        x: here[0],
        y: here[1],
        z: here[2],
        s: LIFESIZE,
        bri: s < LID ? flicker(t, HURTS) : 1,
        sx: 1 + (side ? 0.12 : -0.08) * fast,
        sy: 1 + (side ? -0.08 : 0.12) * fast,
        to: [e[0] - here[0], e[1] - here[1], 0, 0],
      });
      fly.set(out.L);
      thin.set(out.T);
      boxes.set(out.F, { time: t });
      things.set(out.D);
      fire.set(out.R);
      booms.set(out.B);
      const g = Math.floor(tb * 11 + 1e-6),
        pic =
          s < 4 || (s >= 96 && s < 100) || (s >= RAGE - 4 && s < 248.4)
            ? PIC.laugh + [16, 17, 18][Math.floor(tb * 14) % 3]
            : PIC.old - 1 + FACES[((g % FACES.length) + FACES.length) % FACES.length],
        lights = out.B.filter((q) => q.age >= 0)
          .map((q) => [q, glow(q.age) * q.s])
          .sort((a, b) => b[1] - a[1])
          .slice(0, 2)
          .map(([q, k]) => [q.x / 2, (q.y + 40) / 2, q.z / 2 + 20, Math.min(2.4, 1.5 * k), [1, 0.72, 0.36], 230]);
      const nth = LOADED.findLastIndex((q) => s >= q[0]),
        showing = nth >= 0 && s < LOADED[nth][1] ? 1 : 0;
      if (nth >= 0) him.behind(loads[nth]);
      if (s >= SENT && s < SPENT + 1) {
        const shot = s >= RAY,
          k = (shot ? 1.5 + 0.06 * Math.sin(t * 9) : 0.8 * norm(s, SENT, RAY)) * (1 - norm(s, SPENT - 1, SPENT + 1));
        lights.unshift([320, 215, 90, 1.6 * k, [0.62, 0.8, 1], 190]);
        if (shot) {
          const e = spot(X, lid ?? 640);
          lights.unshift([e[0] / 2, (e[1] + 40) / 2, e[2] / 2, 1.7 * k, [0.66, 0.82, 1], 240]);
        }
        lights.length = Math.min(lights.length, 2);
      }
      him.set(P, H, {
        lamp: [318, 100, 190, (1.9 + 0.5 * drum + 0.8 * glare) * (0.92 + 0.16 * hash(Math.floor(tb * 22)))],
        colour: [0.84, 0.93, 1],
        reach: 330,
        red: [320, 200, 0.42 + 0.4 * glare, 460],
        face: pic,
        late: pic,
        desk: showing,
        bright: froze ? 2.1 : 1.25,
        snow: s < 0.4 ? 0.7 : 0.04,
        torn: 1 + 6 * hard + (froze ? 5 * Math.exp(-(jolted * SIX) / 0.06) : 0),
        clock: tb,
        depth: 640,
        all: 0.026,
        front: [
          [320, 180, 380, 1.1, [1, 0.96, 0.88], 260],
          [h3[0], h3[1] - 130, h3[2] + 120, 0.5, [0.92, 0.95, 1], 200],
          ...lights,
        ],
      });
      Object.assign(fx, { vignette: 0.24, bloom: 0.13 });
      fx.chroma += 0.006 * Math.exp(-ago / 0.06) * Math.min(1, hard);
      fx.least = ago < 0.05 ? 16 : 13;
      if (act_)
        small.at(
          (act_[1].startsWith('skull') ? 'spr_flowey_' : 'spr_flowey') +
            act_[1] +
            '_' +
            (act_[2] ? Math.floor((t - when(act_[0])) * act_[2] + 1e-6) % 2 : 0),
        );
      st = { s, hard, glare, ago, blow, froze, act: act_ };
    },
    pose(t, c) {
      const { s, glare, ago, blow, froze, act: act_ } = st,
        u = clamp((t - tf) / SH + 0.5),
        v = LENS(t - START);
      Object.assign(c, { fov: 26, ...v });
      c.y +=
        (blow[0] < RAY ? 12 * blow[1] * kick(ago, 0.14, 0.18) : 15 * blow[1] * kick(ago, 0.2, 0.55)) / v.zoom ** 0.6;
      c.x += (5 * wander(t * 1.3, 3)) / v.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / v.zoom;
      him.shut(u);
      fly.shut(u);
      things.shut(u);
      fire.shut(u);
      boxes.shut(u);
      beam.shut(u);
      house.show();
      thin.show();
      if (act_) {
        const P = spot(BLOOM_AT[0], BLOOM_AT[1] - hops(s), ZH + 2);
        small.put(P[0], P[1]);
      }
      veil.vis = froze;
      veil.v0 = [0.82, 0.82, 0.86, 0.42 * E.out(norm(s, OVERFLOW + 0.4, OVERFLOW + 2.4))];
      deep.set({ red: 0.24 + 0.34 * glare, at: [640, 420], time: t, breath: 1, stars: 0, rings: 0.3 * t, full: 0.5 });
      was.vis = life.vis = true;
      {
        const L = LIFE.findLast(([z]) => s >= z) || LIFE[0],
          before = LIFE[Math.max(0, LIFE.indexOf(L) - 1)][1],
          lost = (s - L[0]) * SIX;
        life.clip = [0, 0, W * lerp(before, L[1], E.out(norm(lost, 0, 0.12))), 26];
        was.x = life.x = 640 - W / 2 + (lost < 0.35 && s > 0 && L[0] > 0 ? (Math.floor(lost * 30) % 2 ? 3 : -3) : 0);
      }
    },
  };
}
export const M6 = [{ id: 'm6', name: '主战 6 · 借来的身体', t0: START, t1: OVER, build }];
