import { SIX, bar, E, clamp, lerp, norm, sstep, hash, kick, springs } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { SIXTH } from '../data/souls.js';
import { qmul, qx, qz, qrot } from '../ui/voxel.js';
import { giant, FACE } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { ours as frame } from '../ui/ours.js';
import { order, prompt } from '../ui/prompt.js';
import { pips } from '../ui/pips.js';
import { NINES } from '../data/nines.js';
import { THINGS6 } from '../data/things6.js';
import { road, way, grown } from '../ui/volley.js';
import { flicker } from '../ui/hurt.js';
import { line, sprite } from '../ui/pix.js';
import { shots, lines } from '../ui/shots.js';
import { snowed } from '../ui/snowed.js';

import * as CALM from './ca.js';
import {
  RAD,
  F,
  SH,
  mix3,
  add,
  REST,
  FIGHT,
  BOXED,
  place,
  pt,
  stays,
  breath,
  HOME,
  SMALL,
  TILT,
  turned,
  HERE,
  FLAT,
  WHITE,
  written,
  lifebar,
  looks,
  lamps,
  drummed,
} from './end.js';

export const START = 233,
  END = 112,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX;

export const GLASS = { x: 632, y: 4, z: 1, w: 230, h: 178 },
  UNIT = 0.15625,
  NEAR = (UNIT * F) / 1.0144;

export const back = (s) => E.outs(norm(s, 0, 9));
const DRIFT = springs(
  [
    [0, [0, 0, 0]],
    [8.5, [0, -26, -150], 0.8, 1],
    [26, [0, -34, -190], 0.1, 1],
    [27, [0, 0, 40], 0.24, 0.9],
    [32, [0, 6, -30], 0.9, 1],
    [48, [0, 0, 0], 0.4, 1],
    [54, [0, -40, -260], 0.9, 1],
    [62, [0, 0, 0], 0.22, 0.8],
  ].map(([q, ...r]) => [q * SIX, ...r]),
);
export const lens = (s) => {
  const u = back(s),
    D = NEAR * Math.exp(Math.log((REST - GLASS.z) / NEAR) * u),
    px = lerp(640, 634, u),
    py = lerp(360, 93, u),
    w = DRIFT(s * SIX);
  return {
    eye: [GLASS.x + ((640 - px) * D) / F + w[0], GLASS.y + ((360 - py) * D) / F + w[1], GLASS.z + D + w[2]],
    fov: 26,
    focus: D,
  };
};

const CALMLY = 1660;

export const UP = [640, 500],
  RUNS = [
    [71.5, [532, 540]],
    [78.4, [716, 556]],
    [86, HOME],
    [99.4, UP],
  ];
const stayed = stays(RUNS, when);
export const heart = (s) => {
  const [x, y] = stayed(s),
    b = breath(when(s)),
    u = E.io(norm(s, 0.5, 8));
  return [
    x - (1 - u) * b[0],
    y - (1 - u) * (b[1] + HOME[1] - 498) + 0.22 * pressed(s) * (1 - E.io(norm(s, ZERO, ZERO + 4))),
  ];
};

const LARGE = 150,
  shrunk = (s) => E.io(norm(s, 0.5, 8));
export const turn = (s) => CALM.spun(272) + 5 * Math.max(0, s);

const petalAt = (i, s, l) => {
  const u = shrunk(s),
    far = lerp(CALMLY, FIGHT, u),
    long = Math.exp(lerp(Math.log(LARGE), Math.log(SMALL), u)),
    k = (long * pt(far)) / 160,
    h = heart(s),
    v = heart(s - 0.9),
    drag = [(v[0] - h[0]) * 0.28 * u, (v[1] - h[1]) * 0.28 * u],
    c = place(l, h[0], h[1], far),
    phi = 30 + 60 * i + turn(s),
    q0 = qmul(qx(TILT), qz(phi)),
    q = qmul(q0, qx(-lerp(CALM.shutIn(272), 10 + 5 * Math.sin(s * 0.5 + i), u))),
    arm = qrot(q0, [0, -32 * k * lerp(1, 1.5, u), 0]),
    half = qrot(q, [0, -80 * k, 0]);
  return { at: add(add(c, add(arm, half)), [drag[0] * pt(far), drag[1] * pt(far), -20 * k]), q, k };
};

const petalOf = (i, s, l) => {
  const home = petalAt(i, s, l),
    M = MARKS[i],
    out = E.io(norm(s, M - 3.6, M)),
    back_ = E.io(norm(s, ZERO + 0.4 + 0.25 * i, ZERO + 5 + 0.25 * i)),
    v = out * (1 - back_);
  if (v <= 0) return home;
  const m = marked(i, s),
    at = place(l, m.x1 + 6, m.y + 46 + 5 * Math.sin(s * 0.8 + i), WALL.far - 90),
    up = Math.sin(Math.PI * v),
    q = qmul(qx(8), qz(12 * Math.sin(s * 0.5 + i * 2)));
  return {
    at: add(mix3(home.at, at, v), [0, -60 * up, 40 * up]),
    q: turned(home.q, q, v),
    k: lerp(home.k, (96 * pt(WALL.far - 90)) / 160, v),
  };
};

const WAS = { x: 640, y: 650.6, w: 265, h: 38.5 },
  boxAt = (s) => {
    const u = E.io(norm(s, 3, 9));
    return Object.fromEntries(Object.keys(WAS).map((k) => [k, lerp(WAS[k], HERE[k], u)]));
  };
const KD = 2.38 * pt(BOXED),
  wiped = (s, n) => Math.max(0, n - Math.floor(Math.max(0, s - 1) * 3));

export const TORN = 8,
  TYPED = [12, 13, 14, 14, 14, 16, 17, 18, 21, 22, 23, 24, 25],
  SENT = 27,
  LANDS = [29, 30],
  PRESSES = [32, 33, 34, 35, 36.5, 38, 39],
  MARKS = [40, 41, 43, 44, 45, 46],
  ZERO = 48,
  THROWN = 51,
  STRUCK = 53,
  SMASHED = 62;
const EACH = [
    [0, 1],
    [1, 2],
    [2, 4],
    [4, 5],
    [5, 6],
    [6, 8],
  ],
  HIS = [640, 232, 420],
  HISDOT = 3 * pt(REST - 420),
  WALL = { y: 288, h: 236, step: 146, far: 1250 };

const BLOWS = [
  [0, 1],
  ...TYPED.slice(0, 3).map((q) => [q, 0.3]),
  ...TYPED.slice(5).map((q) => [q, 0.4]),
  [SENT, 0.6],
  [LANDS[0], 0.8],
  [LANDS[1], 0.9],
  ...PRESSES.map((q) => [q, 0.22]),
  [ZERO, 0.4],
  [STRUCK, 1],
  [54, 0.6],
  [SMASHED, 0.8],
  ...[71, 85.5].map((q) => [q, 0.9]),
  [96, 0.5],
  [103, 0.6],
  [104, 0.6],
].sort((a, b) => a[0] - b[0]);

const pressed = (s) =>
  PRESSES.reduce((a, q) => a + 11 * E.out(norm(s, q, q + 0.7)), 0) - 7 * E.out(norm(s, 46.6, 47.6));

const roomy = (what, n) => ((n ? what.at[n - 1][2] : 0) + 26) * HISDOT + 52;

const lettered = (what, n, j) => [
  HIS[0] - roomy(what, n) / 2 + 26 + (8 + (what.at[j][1] + what.at[j][2]) / 2) * HISDOT,
  HIS[1],
  HIS[2],
];

const nineAt = (i, s, l, his) => {
  const L = LANDS[i > 3 ? 1 : 0],
    g = norm(s, SENT + 0.05 * (i % 4), L) ** 2,
    a = (s - L) * SIX,
    press = pressed(s),
    to = place(
      l,
      640 + (i - 3.5) * WALL.step,
      WALL.y + press + 14 * (hash(i * 3.3) - 0.5) + 10 * kick(a, 0.16, 0.4),
      WALL.far - 40 * Math.sin(i * 2),
    ),
    from = lettered(his, 13, 5 + i);
  return {
    at: mix3(from, to, g),
    h: lerp(12 * HISDOT, WALL.h * pt(WALL.far) * (1 + 0.05 * kick(a, 0.16, 0.4)) * (0.94 + 0.12 * hash(i * 5.7)), g),
    g,
  };
};

const marked = (i, s) => {
  const [a, b] = EACH[i],
    x0 = 640 + (a - 4) * WALL.step,
    x1 = 640 + (b - 4) * WALL.step,
    k = E.out(norm(s, MARKS[i], MARKS[i] + 0.9 * (b - a)));
  return { x0, x1: lerp(x0, x1, k), k, y: WALL.y + pressed(s) };
};

const KINDS = {
  bomb1: [136, 90],
  bomb3: [136, 90],
  bomb0: [136, 90],
  fly: [86, 90],
  shears: [108, 0],
  hand1: [124, 180],
  hand2: [124, 180],
  sunflower: [94, null],
  fork: [120, -90],
  key: [108, 135],
  lamp: [108, -90],
  tip: [136, 0],
};
export const RINGS = [
    [63, 'sunflower'],
    [66, 'hand1'],
    [69, 'tip'],
    [72, 'bomb1'],
    [75, 'lamp'],
    [77.5, 'fork'],
    [80, 'fly'],
    [82.5, 'shears'],
    [85, 'hand2'],
    [87.5, 'bomb3'],
    [90, 'key'],
    [92, 'tip'],
    [94, 'bomb0'],
  ],
  FLIES = 8,
  MOUTH = [640, 290],
  HITS = [71, 85.5];

export const ORDER = 80,
  FOUND = 88,
  SEND = 96,
  WAVE = 112;
const RESTING = lens(70),
  room = (x, y, far = FIGHT) => place(RESTING, x, y, far),
  hearted = (s) => {
    const h = heart(s);
    return room(h[0], h[1]);
  };
const VOLLEY = (() => {
  const way_ = road({
      heart: hearted,
      lens: (s) => {
        const l = lens(s);
        return { x: l.eye[0], y: l.eye[1], zoom: 0.75, z: l.eye[2] - REST };
      },
      half: (f) => f.half,
      reach: 44 * pt(FIGHT),
      a: 60,
      b: 112,
    }),
    out = [];
  RINGS.forEach(([s0, k], j) => {
    const n = k.startsWith('bomb') || k === 'fork' ? 16 : 13,
      box = THINGS6[k],
      [long, front] = KINDS[k],
      size = (long * pt(FIGHT)) / Math.max(box[2], box[3]),
      h = heart(s0 + FLIES),
      far = Math.max(150, Math.hypot(h[0] - MOUTH[0], h[1] - MOUTH[1])),
      aim_ = Math.atan2(h[1] - MOUTH[1], h[0] - MOUTH[0]),
      hit = HITS.findIndex((q) => Math.abs(q - s0 - FLIES) < 1),
      first = hit >= 0 ? aim_ : aim_ + Math.PI / n;
    for (let i = 0; i < n; i++) {
      const born = s0 + ((0.05 * i) % 0.4),
        make = (d) => {
          const a = first + (2 * Math.PI * i) / n + d * 0.035,
            r = far * (1 + 0.1 * (hash(j * 13 + i) - 0.5));
          return {
            s0: born,
            T: FLIES,
            o: place(RESTING, MOUTH[0] + 14 * Math.cos(a), MOUTH[1] + 22 * Math.sin(a), REST - 90),
            q: room(MOUTH[0] + r * Math.cos(a), MOUTH[1] + r * Math.sin(a)),
            size,
            young: 0.5,
            soft: 1.25,
            k,
            a,
            half: ((box[2] + box[3]) / 4) * size,
            r: front === null ? i + 0.12 * (hash(i + j) - 0.5) : a - front * RAD,
            spin: front === null ? 0.16 : 0,
            gone: born + 1.7 * FLIES,
          };
        };
      if (hit >= 0 && i === 0) {
        const S_ = HITS[hit],
          f = make(0);
        out.push({ ...f, s0: S_ - FLIES, q: hearted(S_), gone: S_, hit: 1 });
        continue;
      }
      const f = way_.aside(make, 3, 5, 14);
      if (f) out.push(f);
    }
  });

  const l = RESTING,
    seen = (p) => [
      640 + ((p[0] - l.eye[0]) * F) / (l.eye[2] - p[2]),
      360 + ((p[1] - l.eye[1]) * F) / (l.eye[2] - p[2]),
    ];
  out.forEach((f, i) => {
    if (f.gone < SEND) return;
    for (let s = Math.max(SEND, f.s0); s < SEND + 8; s += 0.05) {
      const p = way(f, s);
      if (l.eye[2] - p[2] < 60) return;
      if (seen(p)[1] >= 625 - WAVE * (s - SEND)) {
        Object.assign(f, { flips: s, to: 1 + (i % 6), there: s + 5.2 + 1.6 * hash(i * 3.7) });
        return;
      }
    }
  });
  return out;
})();
const HEALS = VOLLEY.filter((f) => f.flips)
    .map((f) => f.there)
    .sort((a, b) => a - b),
  GREENS = Object.fromEntries([1, 2, 3, 4, 5, 6].map((i) => [`green${i}`, [i * 256 + 16, 256 + 16, 224, 224]]));

export const alive = (s) =>
  s < HITS[0]
    ? 1
    : s < HITS[1]
      ? 0.62
      : 0.26 + 0.74 * clamp(HEALS.filter((q) => s >= q).length / Math.max(1, HEALS.length * 0.86));

const thrown = (f, s) => {
  if (!f.flips || s < f.flips) {
    const p = way(f, s);
    return { at: p, size: grown(f, p[3]), r: f.r + f.spin * (s - f.s0), flat: 1, mine: false, u: p[3] };
  }
  const a = s - f.flips,
    w = norm(a, 0, 1.8),
    stay = way(f, f.flips + 1.4 * (1 - Math.exp(-a / 1.4))),
    g = E.in(norm(s, f.flips + 1.2, f.there)),
    H = hearted(s),
    size = (Math.max(THINGS6[f.k][2], THINGS6[f.k][3]) * grown(f, stay[3])) / 224,
    bow = Math.sin(Math.PI * g) * 60 * (f.to % 2 ? 1 : -1),
    at = mix3(stay, H, g);
  return {
    at: [at[0] + bow, at[1], at[2]],
    size: w < 0.5 ? grown(f, stay[3]) : lerp(size, (22 * pt(FIGHT)) / 224, g),
    r: w < 0.5 ? f.r + f.spin * (f.flips - f.s0) : 0.25 * Math.sin(s * 0.7 + f.to),
    flat: Math.max(0.04, Math.abs(Math.cos(Math.PI * w))),
    mine: w >= 0.5,
    u: 1,
    w,
  };
};
async function build(S) {
  const [him, deep, bloom, Q, snow, fly] = await Promise.all([
      giant(S),
      abyss(S),
      petals(S, { order: 34 }),
      souls(S, { order: 40 }),
      snowed(S, { order: 20 }),
      shots(S, { n: 16, order: 41 }),
    ]),
    wall = await pips(S, { n: 8, order: 20.5, file: 'assets/end/nines.png', names: NINES }),
    his = prompt(S, { w: 700, h: 72 * pt(REST - 420) + 52, dot: HISDOT, order: 20.2 }),
    typed = order(S, ['防御 = 99999999']),
    none = order(S, ['防御 = 0']),
    marks = SIXTH.flatMap((q, i) =>
      [20.4, 20.6].map((o, k) => ({
        i,
        k,
        p: S.add({ frag: FLAT, w: 10, h: 10, x: 0, y: 0, z: 0, order: o, vis: false, v0: [...q.c, k ? 0.26 : 0.92] }),
      })),
    ),
    zero = sprite(S, line(S, '0').tex, { k: 1, x: 0, y: 0, z: 0, order: 42, vis: false, v1: [1, 1, 1, 1] }),
    life = lifebar(S),
    K2 = 2 * pt(BOXED),
    ordered = [
      written(
        S,
        [
          ['* ', WHITE],
          ['防', SIXTH[0].ink],
          ['御', SIXTH[1].ink],
          [' =', SIXTH[2].ink],
          [' 0', WHITE],
        ],
        K2,
        37,
      ),
      written(
        S,
        [
          ['* ', WHITE],
          ['查找：', WHITE],
          ['杀招', [1, 0.16, 0.16]],
          [' → ', WHITE],
          ['替换：', WHITE],
          ['治愈', [0.2, 0.95, 0.3]],
        ],
        K2,
        37,
      ),
    ],
    things = await pips(S, {
      n: 200,
      order: 20.7,
      file: 'assets/fight6/things.png',
      names: THINGS6,
      cut: 7,
      rim: [0.92, 0.86, 0.74],
    }),
    heal = await pips(S, { n: 200, order: 20.71, file: 'assets/calm/souls.png', names: GREENS, cut: 0 }),
    found = lines(S, { n: 480, order: 20.72 }),
    box = frame(S, { order: 36 }),
    said = line(S, CALM.SAYING),
    saying = sprite(S, said.tex, { k: KD, x: 0, y: 0, z: 0, order: 37, vis: false, v1: [1, 1, 1, 1] });
  fly.p.fresh = box.p.fresh = true;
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
        blow = BLOWS.findLast((q) => s >= q[0]) || [0, 0],
        ago = (s - blow[0]) * SIX,
        hit = blow[1] * Math.exp(-ago / 0.11),
        stares = norm(s, STRUCK + 0.5, STRUCK + 1.2) * (1 - norm(s, SMASHED - 0.6, SMASHED)),
        still = stares > 0.5,
        gaze = mix3([...here, 0], [640, 232, 0], stares),
        types = s >= TYPED[0] && s < SENT + 1 ? kick((s - (TYPED.findLast((q) => s >= q) ?? 0)) * SIX, 0.12, 0.35) : 0,
        wound = norm(s, SENT - 1, SENT - 0.1) * (1 - norm(s, SENT, SENT + 0.3));

      const { h, look } = looks(gaze[0], gaze[1]);
      const face =
          s >= STRUCK && s < STRUCK + 1.4
            ? FACE.card
            : still
              ? s < 58
                ? 30
                : 31
              : FACE.laugh + 16 + (Math.floor(t * 14) % 3),
        how = (g, i, o) => {
          if (g === 'mon' || g === 'burst' || g === 'dodder' || g === 'six' || (g === 'loops' && o.loop === 3))
            return null;
          if (g === 'arm') return { dy: 30 * drum - 10, dr: -0.1 * drum };
          if (g === 'jaw') return { dy: 8 * drum, dr: 0.05 * drum };
          if (g === 'thorn') return { dr: 0.08 * drum };
          if (g === 'tv' || g === 'screen') return { dy: 9 * types - 12 * wound };
          return {};
        };
      const [P, H] = body(t, {
        how,
        wild: still ? 0.3 : 1.3 + 0.8 * drum,
        jolt: [(hash(tick) - 0.5) * 10 * hit, still ? 5 * hit : 6 * drum + 5 * hit],
        look,
        lid: (i) => (hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.06 ? 1 : 3),
      });
      him.set(
        P,
        H,
        lamps(t, h, {
          drum,
          hit,
          face,
          late: face,
          bright: lerp(0.35, 1.25, sstep(s, 2, 6)),
          snow: 0.05 + 0.5 * (1 - sstep(s, 3, 9)),
        }),
      );

      wall.set(
        s < SENT || s >= ZERO
          ? []
          : Array.from({ length: 8 }, (_, i) => {
              const n = nineAt(i, s, l, typed),
                k = `nine${i}`,
                tick2 = Math.floor(t * 20),
                m = MARKS[EACH.findIndex(([a, b]) => i >= a && i < b)];
              return {
                k,
                x: n.at[0],
                y: n.at[1],
                z: n.at[2],
                s: n.h / NINES[k][3],
                r: 0.05 * (hash(i * 9.1) - 0.5) + 0.012 * (hash(tick2 + i * 7) - 0.5),
                light: s > m ? 1.12 : 1,
                gone: 1 - norm(s, SENT - 0.2, SENT + 0.9),
              };
            }),
      );

      {
        const A = [],
          G = [],
          R = [],
          s2 = s + SH / SIX;
        for (const f of VOLLEY) {
          if (s < f.s0 || (f.flips ? s >= f.there : s >= f.gone)) continue;
          const q = thrown(f, s),
            e = thrown(f, s2),
            p = q.at,
            near = l.eye[2] - p[2];
          if (near < 60) continue;
          const X = 640 + ((p[0] - l.eye[0]) * F) / near,
            Y = 360 + ((p[1] - l.eye[1]) * F) / near;
          if (X < -260 || X > 1540 || Y < -260 || Y > 980) continue;
          const o = {
            x: p[0],
            y: p[1],
            z: p[2],
            s: q.size,
            r: q.r,
            flat: q.flat,
            to: [e.at[0] - p[0], e.at[1] - p[1], e.at[2] - p[2], 0],
            gone: s < f.s0 + 1 ? 0.6 * (1 - (s - f.s0)) : 0,
          };
          if (q.mine) G.push({ ...o, k: `green${f.to}`, light: 1.15 });
          else A.push({ ...o, k: f.k, light: 1 });
          if (s >= FOUND + 1.6 * hash(f.a * 9) && q.u > 0.34 && (!f.flips || s < f.flips + 0.9)) {
            const b = THINGS6[f.k],
              c = Math.abs(Math.cos(q.r)),
              n = Math.abs(Math.sin(q.r)),
              w = (b[2] * c + b[3] * n) * 0.5 * q.size + 5 * pt(near),
              h = (b[2] * n + b[3] * c) * 0.5 * q.size + 5 * pt(near),
              k = 2 * pt(near),
              C = [1, 0.92, 0.1],
              z = p[2] + 2,
              L_ = [
                [-w, -h, w, -h],
                [w, -h, w, h],
                [w, h, -w, h],
                [-w, h, -w, -h],
              ];
            for (const [a, b2, c2, d2] of L_)
              R.push({ a: [p[0] + a, p[1] + b2, z], b: [p[0] + c2, p[1] + d2, z], w: k, c: C });
          }
        }
        things.set(A);
        heal.set(G);
        found.set(R);
      }
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = shrunk(s),
        B = boxAt(s),
        C = place(l, B.x, B.y, BOXED);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      {
        const b = BLOWS.findLast((q) => s >= q[0]);
        if (b && b[0] > 0) c.y += 11 * b[1] * kick((s - b[0]) * SIX, 0.2, 0.55);
      }
      him.shut(clamp((t - tf) / SH + 0.5));
      wall.shut(clamp((t - tf) / SH + 0.5));
      things.shut(clamp((t - tf) / SH + 0.5));
      heal.shut(clamp((t - tf) / SH + 0.5));
      found.show();
      bloom.set(
        SIXTH.map((_, i) => petalOf(i, s, l)),
        { clock: t - 320 },
      );
      bloom.show(c);
      box.set({ x: C[0], y: C[1], z: C[2], w: B.w * pt(BOXED), h: B.h * pt(BOXED), dot: 1.5, line: 4 });
      box.show();
      deep.set({
        red: 0.24 + 0.2 * Math.exp(-Math.max(0, s) / 3),
        at: [640, 420],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      {
        const w = norm(s, 0, 3);
        snow.show(
          s < 5
            ? {
                x: GLASS.x,
                y: GLASS.y,
                z: GLASS.z + 1,
                k: UNIT,
                wide: GLASS.w / UNIT,
                tall: GLASS.h / UNIT,
                tube: 1,
                broad: lerp(1, 1.52, w),
                low: 55 * w,
                a: 1 - norm(s, 2.5, 5),
                clock: t - CALM.when(CALM.SNOW),
                ...CALM.grins(16 + s, t),
                dot: lerp(10.8, 12.8, w),
              }
            : null,
        );
      }

      if (s >= TORN && s < SMASHED + 2) {
        const zeroed = s >= STRUCK,
          what = zeroed ? none : typed,
          n = zeroed ? 6 : TYPED.filter((q) => s >= q - 1e-6).length,
          f = zeroed ? s - STRUCK : s - (TYPED.findLast((q) => s >= q) ?? TORN),
          before = zeroed ? typed.n : TYPED.filter((q) => s - f - 0.01 >= q).length,
          wide = lerp(
            roomy(zeroed ? typed : what, before),
            roomy(what, n),
            zeroed ? 1 - Math.exp(-f / 0.5) * Math.cos(f * 2.2) : E.outs(norm(f, 0, 0.6)),
          ),
          sent = (s - SENT) * SIX,
          white = (sent >= 0 ? 0.8 * Math.exp(-sent / 0.05) : 0) + (zeroed ? 0.9 * Math.exp((-f * SIX) / 0.06) : 0),
          x = (s - TORN) / 0.8;
        his.show({
          what,
          n,
          x: HIS[0],
          y: HIS[1],
          z: HIS[2],
          wide,
          open: E.out(clamp(x)),
          hard: Math.exp(-(f * SIX) / 0.05),
          time: t,
          cursor: s < SENT ? 1 : 0,
          age: f * SIX,
          white,
          apart: 0.7 + 2.4 * Math.exp(-(f * SIX) / 0.05),
          torn: 0.5 * Math.exp(-(f * SIX) / 0.06) + (zeroed ? 0.1 : 0),
          left: 1 - norm(s, SMASHED, SMASHED + 1.6),
          red: 0.4,
        });
      } else his.show(null);

      for (const { i, k, p } of marks) {
        const m = marked(i, s);
        p.vis = s >= MARKS[i] && s < ZERO + 0.9 && m.k > 0;
        if (!p.vis) continue;
        const j = E.outs(norm(s, ZERO, ZERO + 0.9)),
          x0 = lerp(m.x0 + 2, 604, j),
          x1 = lerp(m.x1 - 2, 676, j),
          y0 = m.y - (WALL.h / 2 + 16) * (1 - 0.6 * j),
          y1 = m.y + (WALL.h / 2 + 16) * (1 - 0.6 * j),
          A = place(l, x0, y0, WALL.far + (k ? -60 : 60)),
          g = pt(WALL.far + (k ? -60 : 60));
        Object.assign(p, {
          x: A[0],
          y: A[1],
          z: A[2],
          w: Math.max(1, (x1 - x0) * g),
          h: Math.max(1, (y1 - y0) * g),
          px: 0,
          py: 0,
        });
      }
      {
        const g = E.in(norm(s, THROWN, STRUCK)),
          a = (s - ZERO) * SIX,
          on = s >= ZERO && s < STRUCK,
          y = WALL.y + pressed(s);
        zero.vis = on;
        if (on) {
          const A = mix3(place(l, 640, y, WALL.far), lettered(none, 6, 5), g),
            d = lerp(15 * pt(WALL.far) * (1 + 0.25 * kick(a, 0.16, 0.4)), HISDOT, g);
          Object.assign(zero, { x: A[0] - 4, y: A[1] - 9.5, z: A[2] + 2, s: d, px: 4, py: 9.5 });
        }
      }
      {
        const x = C[0] - (B.w - 20) * pt(BOXED),
          one = s < MARKS[0] ? 0 : s < MARKS[1] ? 3 : s < MARKS[2] ? 4 : s < ZERO ? 6 : 8,
          two = s < ORDER ? 0 : 2 + Math.floor((s - ORDER) * 1.32);
        ordered[0].show(s < 62 ? one : Math.max(0, 8 - Math.floor((s - 62) * 3)), x, C[1], C[2] + 1);
        ordered[1].show(s < 106 ? two : Math.max(0, 15 - Math.floor((s - 106) * 4)), x, C[1], C[2] + 1);
      }
      {
        const h = HITS.findLast((q) => s >= q);
        life.show(s > 7 ? alive(s) : null, h ? (s - h) * SIX : 9);
      }

      const h = heart(s),
        D = lerp(CALMLY - 34, FIGHT, u),
        at = place(l, h[0], h[1], D),
        A = [
          {
            at,
            h: lerp(31 * 0.94, ((24 * 224) / 256) * 1.14, u) * pt(D),
            tile: [0, 0],
            clock: t,
            bri: flicker(t, HITS.map(when)),
          },
        ];
      SIXTH.forEach((q, i) => {
        const phi = (60 * i + turn(s)) * RAD,
          v = E.io(norm(s, 1 + 0.6 * i, 5 + 0.6 * i)),
          p = petalAt(i, s, l),
          k = p.k,
          a = add(
            place(l, h[0], h[1], lerp(CALMLY, FIGHT, u)),
            qrot(qx(TILT), [92 * k * Math.sin(phi), -92 * k * Math.cos(phi), 60 * k]),
          );
        if (v < 1)
          A.push({
            at: mix3(a, p.at, v),
            h: 42 * k * (1 - 0.5 * v),
            tile: [i + 1, 0],
            bri: [1.05, 1.1, 1.5, 1.45, 1.15, 1.15][i],
            c: q.c,
            lay: v,
            a: 1 - sstep(v, 0.8, 1),
            clock: t + i,
          });
      });
      Q.set(A, c);
      fly.set([]);
      fly.shut(0);
      {
        const n = wiped(s, said.n);
        saying.vis = n > 0;
        Object.assign(saying, {
          x: C[0] - (said.w * KD) / 2,
          y: C[1] - 10 * KD,
          z: C[2] + 1,
          clip: [0, 0, said.ends[n] * KD, 20 * KD],
        });
      }
    },
  };
}
export const F1 = [{ id: 'f1', name: '终局 · 我们写的，立刻成真', t0: when(0), t1: when(END), build }];
