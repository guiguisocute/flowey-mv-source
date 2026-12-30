import { E, SIX, bar as B, clamp, lerp, norm, sstep, hash, kick, spring, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES, LOOPS, RINGS } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines } from '../ui/shots.js';
import { pips } from '../ui/pips.js';
import { text, SOUL } from '../ui/pix.js';
import { TAPE } from '../ui/light.js';
import { keys, KEYS, NAMES, out, into, HIGH, FOOT } from '../ui/keys.js';
import { prompt, order } from '../ui/prompt.js';
import { typist, drawn, shade } from '../ui/typist.js';
import { grasp, tip } from '../ui/crumple.js';
import { THINGS } from '../data/desk.js';
import { LIFESIZE } from './m1.js';
import { BUGS, SAID, EN, STALKS, LIFE, WAKE, REST, TORN, BOMBS, lens as BEFORE, watching, boardAt } from './m4.js';
import { FULL } from './a2.js';

export const CALL = [0, 1, 2, 3].map((n) => B(128 + n)),
  START = CALL[0],
  SNOW = B(132),
  when = (q) => START + q * SIX,
  since = (t) => (t - START) / SIX;

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const WIPE = [1.5, 8],
  SNAP = 13,
  GRAB = 16,
  GULP = 26,
  IN = 32,
  BACK = 36.2,
  ENTER = 48,
  SENT = 52,
  SPLIT = [54, 56];
const RAD = Math.PI / 180,
  F = 1559.3,
  CAP = FOOT + HIGH;

const MANY = [...SAID[2].join('')].filter((c) => c === '动').length,
  leaves = (n) => lerp(...WIPE, (MANY - n) / MANY);
export const left = (q) =>
  q < WIPE[0] ? MANY : Math.max(0, MANY - Math.ceil(((q - WIPE[0]) / (WIPE[1] - WIPE[0])) * MANY));

export const ends = (f) => leaves(f.k === 'dong' ? f.i : 10 - f.i) + 0.12;

export const STILL = BUGS.L.flatMap((f) => {
  const q = ends(f),
    p = BUGS.at(f, 320 + q);
  return p ? [{ q, u: p.u, bean: f.k !== 'dong' }] : [];
}).sort((a, b) => a.q - b.q);

const P0 = BEFORE(319.99),
  INTO = [636, 48],
  cam = rig([
    [-1, { x: P0.x, y: P0.y, zoom: P0.zoom }],
    ...[
      [0.2, { x: 690, y: 382, zoom: 0.845 }, 0.45, 0.8],
      [8.5, { x: 742, y: 392, zoom: 0.89 }, 0.6, 1],
      [15.6, { x: 770, y: 398, zoom: 0.97 }, 0.22, 0.7],
      [18.4, { x: 640, y: 318, zoom: 1.0 }, 0.5, 1],
      [22.5, { x: 540, y: 284, zoom: 1.13 }, 0.6, 1],
      [31.6, { x: 520, y: 268, zoom: 1.24 }, 0.2, 0.6],
      [36.5, { x: 580, y: 262, zoom: 1.18 }, 0.9, 1],
      [42, { x: 690, y: 366, zoom: 0.765 }, 0.36, 0.9],
    ].map(([q, v, a, b]) => [q * SIX, v, a, b]),
  ]);
export const lens = (q) => {
  const v = cam(q * SIX),
    c = { x: v.x, y: v.y, z: 0, zoom: v.zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 },
    u = norm(q, ENTER + 1.2, 63.4);
  if (!u) return c;
  const k = u ** 1.9,
    Z = Math.exp(lerp(Math.log(c.zoom), Math.log(FULL), k)),
    w = sstep(u, 0.05, 0.8),
    sx = (INTO[0] - c.x) * c.zoom,
    sy = (INTO[1] - c.y) * c.zoom;
  return { ...c, zoom: Z, x: INTO[0] - (sx * (1 - w)) / Z, y: INTO[1] - (sy * (1 - w)) / Z };
};

export const per = (c, z) => F / (F / c.zoom - z),
  seen = (p, c) => {
    const k = per(c, p[2]);
    return [640 + (p[0] - c.x) * k, 360 + (p[1] - c.y) * k, k];
  },
  place = (X, Y, z, c) => {
    const k = per(c, z);
    return [c.x + (X - 640) / k, c.y + (Y - 360) / k, z];
  };

const RUN = [
    [0, 90, 36],
    [1.2, 108, -6],
    [2.2, 92, -24],
    [3.3, 74, 4],
    [4.4, 92, -30],
    [5.5, 110, -38],
    [12.4, 227, -38],
    [GRAB, 166, -38],
  ],
  PACE = 32;
const walk = (q) => {
  const i = RUN.findLastIndex((k) => q >= k[0]);
  if (i < 0) return RUN[0].slice(1);
  if (i >= RUN.length - 1) return RUN.at(-1).slice(1);
  const a = RUN[i],
    b = RUN[i + 1],
    k = (q - a[0]) / (b[0] - a[0]);
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};
export const onBoard = (q) => {
  let u = 0,
    v = 0;
  for (let i = -2; i <= 2; i++) {
    const p = walk(q + i * 0.1);
    u += p[0] / 5;
    v += p[1] / 5;
  }
  return [u, v, CAP + 24];
};

export const TUGS = [
    [16.6, -1, 2.3],
    [20.4, 1, 2.6],
    [24.4, -1, 2.6],
  ],
  PULL = 34;
export const tugged = (q) => {
  let x = 0;
  for (const [s, m, holds] of TUGS) {
    const a = q - s;
    if (a <= 0) continue;
    x += m * (a < holds ? PULL * a : PULL * holds * Math.exp(-(a - holds) / 0.6) * Math.cos((a - holds) * 2.8));
  }
  return [x, 0.34 * Math.abs(x), (0.55 * x) / 88];
};

export const SIGN = 322,
  LINE_Y = 268,
  first = [343, LINE_Y, 206];
export const line = (q) => {
  const k = E.io(norm(q, ENTER + 0.7, SENT));
  return {
    x: lerp(q < ENTER ? (SIGN + 1056) / 2 : 640, INTO[0], k),
    y: lerp(LINE_Y, 55.455, k),
    z: lerp(206, 4, k),
    half: lerp(q < ENTER ? (1056 - SIGN) / 2 : 419, 104, k),
  };
};

export const bent = (q) =>
  q < 33.2
    ? 0
    : q < BACK
      ? 58 * (1 - Math.exp(-(q - 33.2) / 1.7))
      : 48 * Math.exp(-(q - BACK) / 1.1) * Math.cos((q - BACK) * 3.4);
const RAN = (() => {
  const a = [first[0]],
    c = 0.1;
  for (let q = 33.2; q < ENTER; q += c) a.push(a.at(-1) + (c * PACE * (q < BACK ? 0.35 : 1)) / per(lens(q), 206));
  return a;
})();

const mid = (q) => {
    const c = lens(q);
    return 640 + (INTO[0] - c.x) * per(c, 4);
  },
  FRO = (() => {
    const a = [[ENTER, seen([RAN.at(-1), LINE_Y, 206], lens(ENTER))[0] - mid(ENTER)]];
    [
      [50.8, -1],
      [53.4, 1],
      [56.4, -1],
      [70, 1],
    ].forEach(([q, m]) => a.push([q, a.at(-1)[1] + m * PACE * (q - a.at(-1)[0])]));
    return a;
  })();
const along = (q) => {
  const i = Math.max(
      0,
      FRO.findLastIndex((k) => q >= k[0]),
    ),
    a = FRO[i],
    b = FRO[i + 1] || a;
  return mid(q) + lerp(a[1], b[1], norm(q, a[0], b[0]));
};

export const LAST = along(64);

export const heart = (q) => {
  if (q < GRAB) return out(REST, ...onBoard(q));
  const c = lens(q),
    l = line(q);
  if (q >= ENTER) {
    const p = place(along(q), 0, l.z, c);
    return [p[0], l.y, l.z + 1];
  }
  if (q >= 33.2) {
    const i = (q - 33.2) * 10,
      j = Math.min(RAN.length - 2, Math.floor(i));
    return [lerp(RAN[j], RAN[j + 1], Math.min(1, i - j)), l.y - bent(q) / per(c, l.z), l.z + 1];
  }
  if (q >= IN) return [first[0], l.y, l.z + 1];
  const a = out(REST, ...onBoard(GRAB)),
    k = sstep(q, 18.2, 29),
    b = [first[0], 256, 330],
    h = E.io(norm(q, 28.8, 30.8)),
    d = E.in(norm(q, 30.9, IN)),
    p = [0, 1, 2].map((i) => lerp(a[i], b[i], k));
  p[2] += 95 * h;
  p[1] -= 26 * h;
  for (let i = 0; i < 3; i++) p[i] = lerp(p[i], first[i], d);
  const g = tugged(q),
    n = per(c, p[2]),
    w = 1 - d;
  return [p[0] + (w * g[0]) / n, p[1] + (w * g[1]) / n, p[2]];
};

const HALF = Object.fromEntries(
    [1, 2].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)]),
  ),
  LEN = (id) => HALF[id][0] + HALF[id][1],
  W = 641;
const on = (id, l) => {
    const [cx, cy, rx, ry, a, b] = RINGS[id],
      w = lerp(a, b, l / LEN(id));
    return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
  },
  turned = (id, deg) => {
    const [, , , , a, b] = RINGS[id];
    return ((deg * RAD - a) / (b - a)) * LEN(id);
  };
const WAY = (() => {
    const Q = [
      [1, turned(1, 55), turned(1, 262)],
      [2, turned(2, 110), LEN(2)],
    ];
    let s = 0;
    return Q.map(([id, a, b], i) => {
      const q = { id, a, b, s0: s, s1: s + Math.abs(b - a) },
        e = on(id, b),
        n = Q[i + 1] ? on(Q[i + 1][0], Q[i + 1][1]) : [309, 62];
      s = q.s1 + Math.hypot(n[0] - e[0], n[1] - e[1]);
      return { ...q, end: e, next: n, s2: s };
    });
  })(),
  TOTAL = WAY.at(-1).s2;
const lightAt = (s) => {
  const p = (() => {
    for (const q of WAY) {
      if (s <= q.s1) return on(q.id, q.a + Math.sign(q.b - q.a) * Math.max(0, s - q.s0));
      if (s <= q.s2) {
        const k = (s - q.s1) / (q.s2 - q.s1);
        return [lerp(q.end[0], q.next[0], k), lerp(q.end[1], q.next[1], k)];
      }
    }
    return [309, 62];
  })();
  return [W - p[0], p[1]];
};

const swallowed = (q) => TOTAL * E.io(norm(q, GULP, IN - 0.2)),
  VIOLET = [0.6, 0.07, 0.95],
  BURST = 0.6;

const TIPS = [
    [0.093, 0.415],
    [0.082, 0.5],
  ],
  SIZE = 620,
  FROM = (q) => lerp(-40, -58, sstep(q, 16, 28)) * RAD;

const COMES = [
  [8.6, 420, -120, 760],
  [12.2, 286, -38, 190],
  [SNAP, 270, -38, 74],
  [13.8, 268, -38, 80],
  [15.0, 222, -38, 150],
  [GRAB, 166, -38, CAP + 24],
];

export const tweezers = (q) => {
  if (q < 8.6 || q > 38) return null;
  const pose =
    q < SNAP
      ? E.in(norm(q, SNAP - 0.5, SNAP))
      : q < GRAB - 1
        ? 1 - E.out(norm(q, 13.7, 14.5))
        : q < IN + 0.7
          ? E.in(norm(q, GRAB - 0.5, GRAB))
          : 1 - E.out(norm(q, IN + 0.7, IN + 1.6));
  if (q < GRAB) {
    const i = COMES.findLastIndex((k) => q >= k[0]),
      a = COMES[i],
      b = COMES[i + 1],
      x = norm(q, a[0], b[0]),
      k = i === 1 || i === 4 ? E.in(x) : i === 0 ? E.out(x) : sstep(x, 0, 1),
      P = seen(out(REST, ...[1, 2, 3].map((j) => lerp(a[j], b[j], k))), lens(q));
    return { at: P, pose, from: FROM(q) };
  }
  const P = seen(heart(Math.min(q, IN + 0.7)), lens(q)),
    g = tugged(q),
    up = E.in(norm(q, IN + 1, 38));
  return { at: [P[0] + 60 * up, P[1] - 900 * up], pose, from: FROM(q) - (q < IN ? g[0] / 330 : 0) };
};

export const squeezed = (q) =>
  q < GRAB || q > IN + 0.7
    ? 0
    : 0.5 +
      0.5 *
        Math.max(
          kick((q - GRAB) * SIX, 0.12, 0.2),
          ...TUGS.map(([s, , holds]) => kick((q - s - holds) * SIX, 0.12, 0.2)),
        );

const RIGHT = typist(
    [
      [-1, 'O', 0.7, 1.0],
      [WIPE[0], 'back', 1, WIPE[1] - WIPE[0] + 0.3],
      [35, 'enter', 0, 11.6],
      [ENTER, 'enter', 1.4, 3],
    ],
    1,
    { away: [560, -20, 130], from: -9, till: 58 },
  ),
  LEFT = typist([[-2, 'D', 0.7, 1.0]], 0, { away: [-560, -20, 130], from: -10, till: 5 });

const GONE = Object.fromEntries(
  [...TORN.map((q) => q[1]), ...BOMBS.filter((q) => q.n).map((q) => q.n)].map((n) => [n, null]),
);

const dots = (q, z) =>
  lerp(LIFESIZE * per(lens(Math.min(q, GRAB)), q < GRAB ? z : heart(GRAB)[2]), 2.6, sstep(q, GRAB, 27));
const SH = 0.0092,
  BLOWS = [
    [0, 0.7, 0],
    [WIPE[0], 0.6, 1],
    [SNAP, 0.35, 1],
    [GRAB, 1.0, 1],
    [IN, 1.6, -1],
    [ENTER, 1.9, 1],
    [SENT, 1.2, 0],
    [SPLIT[0], 0.6, 0],
    [SPLIT[1], 0.8, 0],
  ];

async function build(S) {
  const F_ = F,
    him = await giant(S),
    deep = abyss(S),
    desk = await keys(S, him),
    fly = await shots(S, { n: 4, order: 51 }),
    thin = lines(S, { n: 80 }),
    hand = await pips(S, { n: 4, order: 20.6, cut: 0 }),
    seeds = await pips(S, { n: 64, file: 'assets/desk/things.png', names: THINGS }),
    box = prompt(S, { w: 890, h: 204 }),
    grip = await grasp(S, { order: 50, file: 'assets/type/tweezers.png', of: 2 }),
    TEXT = [order(S, EN[2], SAID[2]), order(S, ['> '])];
  fly.p.fresh = thin.p.fresh = true;
  const wide = 96,
    plain = (o) =>
      S.add({
        frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
        order: 60,
        over: true,
        vis: false,
        x: 640 - wide / 2,
        y: 672,
        w: wide,
        h: 26,
        ...o,
      }),
    was = plain({ v0: [0.47, 0, 0, 0] }),
    life = plain({ order: 61, v0: [1, 1, 0.02, 0] });
  const chan = text(S, ['CH 04'], { x: 660, y: -72, z: 3, k: 2, color: [0.55, 1, 0.62], order: 13 }),
    back_ = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(0., .012, .004, 1.); }',
      order: 12.9,
      vis: false,
      x: 654,
      y: -71,
      z: 2.8,
      w: chan.w + 11,
      h: 28,
    });
  let tf = 0,
    st = null;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const q = since(t),
        q2 = q + SH / SIX,
        v = t - START,
        tick = Math.floor(t * 30),
        c = lens(q),
        here = heart(q),
        h3 = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        i = Math.min(3, Math.floor(q / 16)),
        light = siren(t),
        blink = i < 2 ? (Math.floor(((q % 16) * SIX) / 0.21053) % 2 ? 0.3 : 1) : 1,
        blow = BLOWS.findLast((b) => q >= b[0]) || [0, 0, 0],
        ago = (q - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        hit = BLOWS[5][0] <= q ? 1.1 * kick((q - ENTER) * SIX, 0.15, 0.22) : 0,
        b = q < 0.5 ? boardAt(320 + q) : { ...REST, at: [REST.at[0], REST.at[1] + 9 * hit, REST.at[2]] };
      const P = [],
        H = [],
        D = [],
        T = [],
        F = [],
        front = [],
        lies = {},
        s = swallowed(q),
        L = lightAt(s),
        burst = q >= BURST ? Math.exp((-(q - BURST) * SIX) / 0.16) : 0,
        inLine = q >= IN,
        sent = q >= SENT;

      const target = (id) => {
        const z = Math.floor(t * 9 + hash(id * 1.3)) / 9,
          x = since(z);
        if (x < BURST + 0.6) return [325, 390];
        if (x < 5) return [448, 130];
        const h = heart(clamp(x, 0, 63));
        return [h[0] / 2, (h[1] + 120) / 2];
      };
      const look = (g, i) => {
        const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          G = target(g === 'eye' ? 40 + i : g === 'flip' ? 50 + i : i),
          size = g === 'eye' ? [17, 9] : g === 'flip' ? [5, 7] : [24, 12],
          m = Math.min(1, Math.hypot(G[0] - ex, G[1] - ey) / 60);
        let a = Math.atan2(G[1] - ey, G[0] - ex);
        if (g === 'eyes') a -= EYES[i][4] * RAD;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst' || g === 'jaw') return null;
        if (g === 'arm') return { dy: -12 };
        if (g === 'six') return { glow: 0.1 };
        if (g === 'loops' && o.side && o.loop < 3) {
          const w = WAY.find((x) => x.id === o.loop),
            l = w.a + Math.sign(w.b - w.a) * (s - w.s0),
            off = Math.max(0, w.s0 - s, s - w.s1),
            run = q >= GULP && q < IN + 1.2,
            near = run ? clamp(1 - off / 40) : 0,
            first_ =
              o.loop === 1
                ? Math.max(0.55, light) *
                  sstep(q, BURST - 0.1, BURST + 0.6) *
                  (inLine ? 0.62 : 1) *
                  (burst > 0.35 ? 0.55 + 0.75 * (tick % 2) : 1)
                : inLine
                  ? 0.34 * light
                  : 0,
            jump = o.loop === 1 ? burst : 0;
          return {
            soul: 5,
            glow: 2.4 * near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: Math.sign(w.b - w.a) * 90,
            base: 2.3 * first_,
            through: 0.9,
            fat: 1 + 0.06 * first_ + 0.4 * jump,
            dx: 9 * jump * (hash(tick) - 0.3),
            dy: 9 * jump * (hash(tick + 3) - 0.5),
          };
        }
        return {};
      };
      const [parts, hoses] = body(t, {
        how,
        wild: v < 0.1 ? 1.2 : 0.25,
        look,
        lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.03 ? 1 : 3),
      });
      P.push(...parts);
      H.push(...hoses);
      for (const [x, y, z, r, i] of [
        [...STALKS[0], -0.2, 0],
        [...STALKS[1], 0.2, 1],
      ])
        D.push({ k: 'stem', x, y, z, s: 0.4, r: r + 0.03 * Math.sin(t * 1.7 + i), flat: 1, light: 0.86 });

      const now = [LEFT(q), RIGHT(q)],
        then = [LEFT(q2), RIGHT(q2)],
        press = {};
      now.forEach((g, i) => {
        if (!g || F_ / c.zoom < 1560) return;
        F.push(drawn(g, then[i], b, i, c, { size: 0.64 }).thing);
        for (const [n, d] of g.press) if (typeof n === 'string' && Math.abs(d) > 0.01) press[n] = [d, 0, 0];
      });
      const under = into(REST, here),
        spot = (u, v, dark, w) => {
          const n = NAMES.find((n) => Math.abs(KEYS[n].u - u) < KEYS[n].w / 2 && Math.abs(KEYS[n].v - v) < 35);
          if (n && !lies[n]) lies[n] = [dark, w, u - KEYS[n].u, v - KEYS[n].v + 5];
        };
      if (q < 40)
        for (const f of BUGS.L) {
          const e = ends(f),
            p = BUGS.at(f, 320 + Math.min(q, e));
          if (!p) continue;
          const x = out(b, p.u, p.v, p.w),
            a = (q - e) * SIX,
            h = onBoard(Math.min(q, e)),
            turn = Math.atan2(h[0] - p.u, -(h[1] - p.v)) + 0.1 * Math.sin(f.i * 5.1);
          if (a < 0) {
            D.push({
              k: `${f.k}${p.n % 2}`,
              x: x[0],
              y: x[1],
              z: x[2],
              s: 0.45 * p.size,
              r: p.w > CAP + 14 ? p.turn : turn,
              lean: 0.95,
              light: 0.95,
            });
            spot(p.u, p.v, 0.55, 30);
            continue;
          }
          if (f.k === 'dong') {
            if (a < 0.066)
              for (const [d, col] of [
                [-4, [1, 0.1, 0.13]],
                [4, [0.02, 0.9, 0.92]],
                [0, [1, 0.97, 0.94]],
              ])
                T.push({
                  a: [x[0] + d, x[1] - 15, x[2] + 6 + (d ? 0 : 1)],
                  b: [x[0] + d, x[1] + 15, x[2] + 6 + (d ? 0 : 1)],
                  w: 44,
                  c: col,
                  g: 0.96,
                });
            continue;
          }
          const y = E.out(clamp(a / 0.16)),
            cap = NAMES.find((n) => Math.abs(KEYS[n].u - p.u) < KEYS[n].w / 2 && Math.abs(KEYS[n].v - p.v) < 35),
            drop = lerp(p.w, (cap && !(cap in GONE) ? CAP : FOOT) + 13, clamp(a / 0.07) ** 2),
            z = out(b, p.u, p.v, drop);
          D.push({
            k: `bean${f.i % 3}`,
            x: z[0],
            y: z[1],
            z: z[2],
            s: 0.49,
            r: turn + 0.9 * (hash(f.i * 3.3) - 0.5) * y + 0.12 * Math.sin(a * 21) * Math.exp(-a / 0.13),
            lean: 0.95,
            light: 0.95,
          });
          spot(p.u, p.v, 0.6, 27);
        }
      if (q < GRAB + 2) spot(under[0], under[1], 0.6 * (1 - norm(q, GRAB, GRAB + 2)), 17);
      const g = q > 8.6 && q < GRAB + 5 ? into(REST, place(...tweezers(q).at.slice(0, 2), 1085, c)) : null,
        grips = g
          ? [...out(b, g[0], g[1], CAP), 0.62 * clamp(1 - (g[2] - CAP) / 330) * (1 - norm(q, GRAB + 1, GRAB + 5)), 62]
          : [0, 0, 0, 0, 1];
      const red = [1, 0.075, 0.05],
        w = light,
        lamp = v < 0.05 ? 1.6 : 0.12 + 1.9 * w * (0.8 + 0.2 * blink),
        colour = v < 0.05 ? [0.84, 0.93, 1] : red;
      desk.set({
        board: b,
        press,
        gone: GONE,
        struck: {},
        grey: {},
        light: {},
        white: {},
        eyes: watching(Math.max(WAKE + 9, 320 + q), t, under, GONE),
        lies,
        lamp: {
          at: [640, 60, 620],
          strength: v < 0.05 ? 2.5 : 0.35 + 2.9 * w * (0.8 + 0.2 * blink),
          colour: v < 0.05 ? [0.84, 0.93, 1] : [1, 0.16, 0.11],
          reach: 700,
        },
        shades: [g ? grips : now[0] ? shade(now[0], b) : [0, 0, 0, 0, 1], now[1] ? shade(now[1], b) : [0, 0, 0, 0, 1]],
        clock: t,
      });

      if (inLine) {
        const l = line(q),
          k = per(c, l.z),
          col = SOUL.purple,
          wide_ = 4.2 / k,
          y = q < ENTER ? here[1] : l.y,
          x0 = l.x - l.half,
          x1 = l.x + l.half,
          put = (a, e, g = 1) => T.push({ a, b: e, w: wide_, c: col, g }),
          grow = E.out(norm(q, IN, IN + 1.1));
        if (q < ENTER) {
          put([lerp(first[0], x0, grow), l.y, l.z], [here[0], y, l.z]);
          put([here[0], y, l.z], [lerp(first[0], x1, grow), l.y, l.z]);
        } else {
          put([x0, l.y, l.z], [x1, l.y, l.z]);
          SPLIT.forEach((z, i) => {
            if (q >= z) {
              const far = (i ? 13.98 : -13.98) * spring((q - z) * SIX, 0.17, 0.5);
              put([x0, l.y + far, l.z], [x1, l.y + far, l.z]);
            }
          });
        }
      }

      if (!sent) {
        const ring = w * sstep(q, BURST - 0.1, BURST + 0.6) * (1 + 1.6 * burst);
        if (ring > 0) front.push([W - 194, 131, 14 + 60 * burst, (inLine ? 2.6 : 4.2) * ring, VIOLET, 62 + 70 * burst]);
        if (q >= GULP && q < IN) front.push([L[0], L[1], 24, 4.6, VIOLET, 76]);
        if (inLine) front.push([h3[0], h3[1], h3[2] + 40, 1.2 + 2.4 * Math.exp((-(q - IN) * SIX) / 0.2), VIOLET, 110]);
      }
      front.push(
        [h3[0], h3[1] - 130, Math.min(h3[2] + 120, 620), 0.5, [0.92, 0.95, 1], 200],
        [320, 150, 420, 0.35, [0.92, 0.95, 1], 300],
      );

      const beat = 1 + 0.5 * kick((q - IN) * SIX, 0.2, 0.3),
        near = Math.min(inLine ? (q - IN) * SIX : 9, sent ? (q - SENT) * SIX : 9);
      him.set(P, H, {
        lamp: [
          318,
          84,
          190,
          sent ? (1.5 + 1.4 * Math.exp((-(q - SENT) * SIX) / 0.12)) * (0.85 + 0.3 * hash(Math.floor(t * 22))) : lamp,
        ],
        colour: sent ? [1, 0.52, 0.62] : colour,
        reach: 330,
        red: [320, 200, 0.42, 460],
        face: v < 0.05 ? PIC.laugh + 17 : PIC.alarm + 3,
        late: PIC.alarm + 3,
        bright: sent ? 1.05 : 1.25,
        snow: sent ? (q < 60 ? 1 : 2) : 0.03 + (inLine ? 0.6 * Math.exp(-near / 0.05) : 0),
        torn: 14 * Math.exp(-near / 0.07) + (v < 0.12 ? 8 : 0),
        alarm: {
          red: sent ? 0 : w * blink,
          up: 7 * (inLine ? spring((q - IN) * SIX, 0.16, 0.5) : 0),
          words: !inLine,
          heart: beat,
          light: 1.25,
          seen: 0,
          wave: 0,
        },
        clock: t,
        depth: 640,
        all: 0.022,
        front: front.slice(0, 4),
      });
      thin.set(T);
      seeds.set(D);
      hand.set(F);
      Object.assign(fx, { vignette: 0.26, bloom: 0.15 });
      fx.chroma += 0.006 * Math.exp(-ago / 0.06) * Math.min(1, hard);
      fx.least = q > ENTER ? 16 : ago < 0.05 ? 16 : 13;
      if (v < 0.16)
        fx.trip = [
          {
            frag: TAPE,
            v0: [0.6 * (1 - v / 0.16), t, hash(Math.floor(t * 24)), 0.07],
            v1: [0, 0, 0, 0],
            v2: [0, 0, 0, 0],
          },
        ];
      else delete fx.trip;
      st = { q, c, here, blow, ago, hard };
    },
    pose(t, c) {
      const { q, blow, ago } = st,
        qs = since(t),
        u = clamp((t - tf) / SH + 0.5),
        z = lens(qs);
      Object.assign(c, z);
      const calm = (1 / z.zoom ** 0.6) * (1 - norm(q, 56, 62));
      c.y += 12 * blow[1] * kick(ago, 0.14, 0.18) * calm;
      c.roll += 0.6 * blow[1] * blow[2] * kick(ago, 0.17, 0.16);
      c.x += ((5 * wander(t * 1.3, 3)) / z.zoom) * (1 - norm(q, 54, 62));
      c.y += ((4 * wander(t * 1.1, 8)) / z.zoom) * (1 - norm(q, 54, 62));
      him.shut(u);
      seeds.shut(u);
      hand.shut(u);
      thin.show();
      desk.show();
      deep.set({
        red: 0.16 + 0.22 * siren(t),
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });

      const n = left(q),
        empty = q >= WIPE[1] + 0.4,
        flash = [
          [IN, 0.75],
          [ENTER, 0.95],
        ].findLast((f) => q >= f[0]),
        h = heart(qs),
        shut = norm(q, ENTER, ENTER + 0.75),
        eaten = q > WIPE[0] && q < WIPE[1] + 0.3;
      box.show(
        q > ENTER + 0.85
          ? null
          : {
              what: TEXT[empty ? 1 : 0],
              n: empty ? 2 : n + (n > 13 ? 4 : 2),
              open:
                q < WIPE[1]
                  ? 1
                  : q < ENTER
                    ? lerp(1, 0.66, E.io(norm(q, WIPE[1], WIPE[1] + 1.6)))
                    : lerp(0.66, 0.02, E.in(shut)),
              white: flash ? flash[1] * Math.exp((-(q - flash[0]) * SIX) / 0.05) : 0,
              time: t,
              age: 9,
              apart: 0.9 + (eaten ? 1.6 : 0) + 3.4 * (flash ? Math.exp((-(q - flash[0]) * SIX) / 0.07) : 0),
              torn: 0.03 + (eaten ? 0.25 : 0) + (flash ? 0.7 * Math.exp((-(q - flash[0]) * SIX) / 0.07) : 0),
              cursor: eaten || q >= IN || Math.floor(t * 6) % 2 ? 1 : 0,
              red: 0.8 * (flash ? Math.exp((-(q - flash[0]) * SIX) / 0.1) : 0),
              y: LINE_Y,
              ...(q >= IN ? { upto: (h[0] + 26 - 249.8) / 3.6 - 2 } : {}),
            },
      );

      const k = per(c, h[2]),
        H = place(...seen(h, z).slice(0, 2), h[2], z),
        size = dots(qs, h[2]) / k,
        flat = squeezed(qs),
        age = (qs - IN) * SIX,
        purple = q >= IN,
        r = q < IN ? tugged(qs)[2] : 0,
        one = (dx, col, o) => ({
          k: 'heart',
          x: H[0] + dx / k,
          y: H[1],
          z: H[2] + o,
          s: size,
          r,
          sx: 1 - 0.26 * flat,
          sy: 1 + 0.16 * flat,
          c: col,
          lay: 1,
          bri: 1.1,
        }),
        L = [];
      if (purple && age < 0.13) {
        const d = 26 * Math.exp(-age / 0.05);
        L.push(one(-d, [1, 0.1, 0.13], 0), one(d, [0.02, 0.9, 0.92], 0));
      }
      L.push(one(0, purple ? (age < 0.034 ? [1, 1, 1] : SOUL.purple) : [1, 0, 0], 1));
      fly.set(L);
      fly.shut(0);
      const g = tweezers(qs);
      if (g) {
        const m = tip(
          [0, 1].map((i) => lerp(TIPS[0][i], TIPS[1][i], g.pose)),
          g.from,
          SIZE,
        );
        grip.hold({ at: [g.at[0] - m[0], g.at[1] - m[1]], from: g.from, size: SIZE, pose: g.pose }, null, {
          at: [z.x, z.y, 0],
          zoom: z.zoom,
        });
      } else grip.hold(null);
      was.vis = life.vis = true;
      life.clip = [0, 0, wide * LIFE.at(-1)[1], 26];
      const named = q >= SENT;
      chan.show(named ? 99 : 0);
      back_.vis = named;
    },
  };
}
export const A4 = [{ id: 'a4', name: '警报 4 · 他把你的心打进输入框', t0: START, t1: SNOW, build }];
