import {
  E,
  bar as B,
  clamp,
  lerp,
  norm,
  sstep,
  hash,
  last,
  kick,
  spring,
  springs,
  rig,
  wander,
} from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES, LOOPS, RINGS } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { bed } from '../ui/bed.js';
import { shots, lines, edged } from '../ui/shots.js';
import { traps, stalk } from '../ui/trap.js';
import { gun } from '../ui/guns.js';
import { text, SOUL } from '../ui/pix.js';
import { EMBER } from '../ui/light.js';
import { at, at0, LIFESIZE } from './m1.js';
import { RING, LIFE, jail, windows, daisies, heartIn, sized } from './m2.js';

export const CALL = [0, 1, 2, 3].map((n) => B(56 + n)),
  SNOW = B(60),
  END = B(61);

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const BURST = CALL[0] + 0.07,
  TURN = [CALL[0] + 0.2, CALL[0] + 0.47],
  ONE = B(56, 7.5),
  OUT = B(56, 13),
  GULPS = [0, 4, 8, 12].map((s) => B(57, s)),
  IN = B(58),
  STUCK = B(58, 2),
  SLAPS = [B(58, 8), B(59)],
  POUND = B(59, 8),
  FOUND = B(60, 2.5),
  DRAWN = B(60, 3.5),
  SHOT = B(60, 8.5),
  HIT = B(60, 11);

const HALF = Object.fromEntries(
    [1, 2, 3].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)]),
  ),
  LEN = (id) => HALF[id][0] + HALF[id][1],
  W = 641;
const on = (id, l) => {
    const [cx, cy, rx, ry, a, b] = RINGS[id],
      w = lerp(a, b, l / LEN(id));
    return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
  },
  along = (id, deg) => {
    const [, , , , a, b] = RINGS[id];
    return (((deg * Math.PI) / 180 - a) / (b - a)) * LEN(id);
  };
const WAY = (() => {
    const Q = [
      [1, along(1, 55), along(1, 262)],
      [2, along(2, 110), LEN(2)],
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

const swallowed = (t) => {
  let s = 0;
  for (const g of GULPS) s += (TOTAL / GULPS.length) * spring(t - g, 0.2, 0.6);
  return clamp(s, 0, TOTAL);
};

const MID = [316, 62],
  HEART = [316, 80];
export const box = springs([
  [0, [0, 0, 0]],
  [SLAPS[0], [-5, 0, -0.05], 0.17, 0.26],
  [SLAPS[1], [-10, 1, -0.095], 0.17, 0.24],
  [POUND, [-6, 4, -0.018], 0.14, 0.3],
  [SNOW + 0.05, [0, 0, 0], 0.5, 1],
]);

const K_ = 330 / 1024,
  SKIN = { slap: { s: 0.46, tip: [400 * K_, 430 * K_] }, pound: { s: 0.47, tip: [206 * K_, 340 * K_] } },
  WRIST = [741 * K_, 759 * K_],
  AXIS = 1.09;
const FLAT = springs([
  [0, [660, 190, 0.5, 0]],
  [B(58, 2.5), [540, 92, 0.12, 0], 0.24, 0.8],
  [B(58, 5.5), [566, 74, -0.2, -0.35], 0.17, 0.75],
  [SLAPS[0] - 0.055, [429, 70, 0.74, 0.82], 0.075, 1],
  [SLAPS[0] + 0.045, [474, 84, 0.52, 0.45], 0.16, 0.65],
  [B(58, 12.5), [580, 62, -0.28, -0.4], 0.2, 0.8],
  [SLAPS[1] - 0.055, [423, 60, 0.8, 0.86], 0.072, 1],
  [SLAPS[1] + 0.05, [470, 40, 0.3, 0.2], 0.13, 0.7],
]);
const FIST = springs([
    [0, [454, 18, 0.32]],
    [B(59, 1.6), [408, -66, -2.0], 0.13, 0.8],
    [B(59, 3.2), [352, -74, -2.26], 0.17, 0.7],
    [B(59, 6), [346, -92, -2.34], 0.25, 1],
    [POUND - 0.058, [334, 0, -2.4], 0.072, 1],
    [POUND + 0.07, [340, -18, -2.34], 0.17, 0.6],
    [B(59, 13), [420, -190, -2.0], 0.34, 1],
  ]),
  CLOSES = B(59, 1.6);

const OVER = [
  [258, 0.3, 0.07],
  [270.5, 0.8, -0.03],
  [283, 1.4, 0.05],
  [294, 2.0, 0.12],
];
const cam = rig([
  [0, { x: 640, y: 334, z: 900, zoom: 1.2, roll: -1 }],
  [CALL[0] + 0.05, { x: 640, y: 346, z: 0, zoom: 0.84, roll: 0 }, 0.5, 0.85],
  [ONE, { x: 880, y: 150, zoom: 2.3, roll: 4 }, 0.62, 0.95],
  [GULPS[0], { x: 900, y: 118, zoom: 2.45, roll: 1 }, 0.45, 0.95],
  [GULPS[1], { x: 846, y: 62, zoom: 2.4, roll: -2 }, 0.45, 0.95],
  [GULPS[2], { x: 776, y: 6, zoom: 2.25, roll: -1 }, 0.45, 0.95],
  [GULPS[3], { x: 668, y: 6, zoom: 2.25, roll: 0 }, 0.5, 0.95],
  [B(58, 2), { x: 752, y: -4, zoom: 1.85, roll: 1.5 }, 0.55, 1],
  [SLAPS[0], { x: 700, y: -2, zoom: 2.1, roll: 0 }, 0.35, 0.9],
  [B(58, 12), { x: 744, y: -10, zoom: 1.8, roll: 1.5 }, 0.45, 1],
  [SLAPS[1] + 0.05, { x: 676, y: -150, zoom: 1.3, roll: -1.5 }, 0.42, 0.95],
  [POUND - 0.02, { x: 660, y: 8, zoom: 2.35, roll: -2 }, 0.26, 0.72],
  [POUND + 0.2, { x: 652, y: 20, zoom: 2.75, roll: -2.5 }, 1.1, 2],
  [SNOW, { x: 640, y: 360, zoom: 0.75, roll: 0 }, 0.4, 0.72],
]);

const per = (c, z) => 1559.3 / (1559.3 / c.zoom - z),
  seenAt = (p, c) => {
    const k = per(c, p[2]);
    return [640 + (p[0] - c.x) * k, 360 + (p[1] - c.y) * k, k];
  },
  pointAt = (X, Y, z, c) => {
    const k = per(c, z);
    return [c.x + (X - 640) / k, c.y + (Y - 360) / k, z, k];
  };

export const FULL = 8.4;
const dive = (t, c) => {
  const u = norm(t, SHOT + 0.05, END - 0.05);
  if (!u) return;
  const z = c.zoom,
    k = u ** 2.1,
    Z = Math.exp(lerp(Math.log(z), Math.log(FULL), k)),
    P = at0(HEART[0], HEART[1], 0),
    sx = 640 + (P[0] - c.x) * z,
    sy = 360 + (P[1] - c.y) * z,
    w = sstep(u, 0.05, 0.85);
  c.zoom = Z;
  c.x = P[0] - (lerp(sx, 640, w) - 640) / Z;
  c.y = P[1] - (lerp(sy, 360, w) - 360) / Z;
};

export const SMALL = 1.25;

const NEAR = 11;

const RINGED = RING.map((g, i) => {
    const [cx, cy, rx, ry] = RINGS[1],
      a = i * 1.0472 + 0.4;
    return at0(W - cx + 0.92 * rx * Math.cos(a), cy + 0.92 * ry * Math.sin(a), -4);
  }),
  RED = [1, 0.06, 0.05];
const low = (z) => at(0, 474, Math.min(z, 1100))[1],
  AT_END = heartIn(CALL[0] - 1e-4),
  HOMES = [at(320, 362), at(320, 396)];

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 12 }),
    thin = lines(S, { n: 24 }),
    cell = await traps(S, him, { n: 1, panes: 'out', order: 10.036 }),
    earth = await bed(S, him, low, 1100),
    wide = 96;
  const plain = (o) =>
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
  const chan = [1, 2].map((n) =>
      text(S, [`CH 0${n}`], { x: 660, y: -72, z: 3, k: 2, color: [0.55, 1, 0.62], order: 13 }),
    ),
    back_ = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(0., .012, .004, 1.); }',
      order: 12.9,
      vis: false,
      x: 654,
      y: -71,
      z: 2.8,
      w: chan[0].w + 11,
      h: 28,
    });
  let st = null;
  const state = (t) => {
    const i = CALL.findLastIndex((c) => t >= c),
      u = t - CALL[Math.max(0, i)],
      s = swallowed(t),
      g = GULPS.findLastIndex((q) => t >= q),
      gulp = g < 0 ? 0 : Math.exp(-(t - GULPS[g]) / 0.09),
      snow = t >= SNOW,
      blow = [...SLAPS, POUND].reduce((a, q, k) => a + [0.8, 1, 1.5][k] * kick(t - q, 0.12, 0.24), 0),
      since = Math.min(...[...SLAPS, POUND].map((q) => (t >= q ? t - q : 9)));
    return {
      i,
      u,
      s,
      gulp,
      snow,
      blow,
      since,
      dark: snow ? 1 - Math.floor(norm(t, B(60, 1), B(60, 4)) * 5 + 1e-6) / 5 : 1,
      light: siren(t),
      blink: i < 2 ? (Math.floor(u / 0.21053) % 2 ? 0.3 : 1) : 1,
    };
  };

  const shows = (t) => {
    if (t < STUCK) return 1;
    if (t >= POUND) return 1;
    const a = t - SLAPS[0],
      b = t - SLAPS[1];
    if (b >= 0) return b < 0.13 ? 1 : b < 0.34 ? Math.floor(b * 30) % 2 : Math.floor(b * 24) % 5 === 0 ? 1 : 0;
    if (a >= 0) return a < 0.15 ? 1 : a < 0.24 ? Math.floor(a * 30) % 2 : 0;
    return t < STUCK + 0.16 ? Math.floor((t - STUCK) * 30) % 2 : 0;
  };
  return {
    cuts: [CALL[0]],
    dom(t, fx) {
      const s = (st = state(t)),
        L = lightAt(s.s),
        tick = Math.floor(t * 30),
        bx = box(t),
        P = [],
        H = [],
        front = [],
        thinned = [],
        v = t - CALL[0],
        all = s.dark,
        tint = all < 1 ? [all, all, all] : undefined,
        orange = EMBER;
      const onSet = (x, y) => {
        const c = Math.cos(bx[2]),
          n = Math.sin(bx[2]),
          a = x - MID[0],
          b = y - MID[1];
        return [MID[0] + a * c - b * n + bx[0], MID[1] + a * n + b * c + bx[1]];
      };

      const flat = FLAT(t),
        fist = FIST(t),
        palm = t < CLOSES ? flat : fist;
      const target = (id) => {
        const q = Math.floor(t * 9 + hash(id * 1.3)) / 9;
        if (q < BURST + 0.06) return [325, 390];
        if (q < GULPS[0]) return [448, 130];
        if (q < IN) return lightAt(swallowed(q));
        if (q < B(58, 4)) return [316, 62];
        if (q < SNOW + 0.1) {
          const f = q < CLOSES ? FLAT(q) : FIST(q);
          return [f[0], f[1]];
        }
        return [320, 420];
      };
      const look = (g, i) => {
        const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          id = g === 'eye' ? 40 + i : g === 'flip' ? 50 + i : i,
          T = target(id),
          size = g === 'eye' ? [17, 9] : g === 'flip' ? [5, 7] : [24, 12];
        let a,
          m = 1;
        if (T) {
          a = Math.atan2(T[1] - ey, T[0] - ex);
          m = Math.min(1, Math.hypot(T[0] - ex, T[1] - ey) / 60);
        } else a = 6.283 * hash(id * 3.1 + Math.floor(t * 14));
        if (g === 'eyes') a -= (EYES[i][4] * Math.PI) / 180;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const jaw = last(
          [
            [0, -9],
            [B(56, 3), -4],
            [B(56, 4), 1],
            [B(56, 5), 5],
          ],
          t,
          -9,
        ),
        burst = t >= BURST ? Math.exp(-(t - BURST) / 0.16) : 0;
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst') return null;
        const m = o && o.side ? 1 : -1;
        if (g === 'tv' || g === 'screen') return { dx: bx[0], dy: bx[1], dr: bx[2] };
        if (all <= 0) return null;
        if (g === 'jaw') return { dx: m * jaw, tint };
        if (g === 'dodder') {
          const a = s.snow
            ? 0
            : 1 - Math.floor(norm(t, B(56, 2) + 0.012 * (i % 7), B(56, 6) + 0.012 * (i % 7)) * 6) / 6;
          return a > 0 ? { a } : null;
        }
        if (g === 'arm') return { dy: 420 * (1 - E.out(norm(v, 0.15, 0.65))), tint };
        if (g === 'six') return { glow: 0.1, tint: tint && o.tint ? o.tint.map((x) => x * all) : tint };
        if (g === 'loops' && o.side && o.loop < 3) {
          const q = WAY.find((w) => w.id === o.loop),
            l = q.a + Math.sign(q.b - q.a) * (s.s - q.s0),
            off = Math.max(0, q.s0 - s.s, s.s - q.s1),
            run = t >= GULPS[0] - 0.02 && t < IN + 0.1,
            near = run ? clamp(1 - off / 26) : 0,
            all_ =
              o.loop === 1
                ? Math.max(0.6, s.light) *
                  sstep(t, BURST - 0.01, BURST + 0.05) *
                  (1 - sstep(t, GULPS[0], GULPS[1])) *
                  (burst > 0.35 ? 0.55 + 0.75 * (tick % 2) : 1)
                : 0,
            jump = o.loop === 1 ? burst : 0;
          return {
            soul: 6,
            glow: 1.7 * near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: Math.sign(q.b - q.a) * 60,
            base: 1.9 * all_,
            through: 0.9,
            tint,
            fat: 1 + 0.06 * all_ + 0.34 * jump,
            dx: 9 * jump * (hash(tick) - 0.3),
            dy: 9 * jump * (hash(tick + 3) - 0.5),
          };
        }
        const x = o && o.tint;
        return tint ? { tint: x ? x.map((y) => y * all) : tint } : {};
      };
      const [P0, H0] = body(t, {
        how,
        wild: v < 0.1 ? 1.2 : s.i < 1 ? 0.12 : 0.4 + 0.5 * (s.since < 0.2 ? 1 : 0),
        look,
        lid: (i, you) =>
          you
            ? 3
            : (t > ONE - 0.1 && t < ONE) || s.since < 0.1
              ? 1
              : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.03
                ? 1
                : 3,
      });
      P.push(...P0);
      H.push(...H0);

      const u = norm(v, 0.1, 0.44),
        cells = [];
      if (u < 1) {
        const q = jail(CALL[0] - 1e-4),
          k = u * u,
          c = {
            ...q,
            open: q.open + 0.1 * E.out(norm(v, 0.05, 0.2)),
            x: q.x - 60 * k,
            y: q.y + 760 * k,
            roll: q.roll - 24 * k,
            pitch: q.pitch - 16 * k,
          };
        cell.lamps(windows(CALL[0] - 1e-4));
        cells.push(c);
        P.push(
          ...daisies(CALL[0] - 1e-4, c).map((p) => ({ ...p, own: p.own * all, tint: p.tint.map((x) => x * all) })),
        );
        H.push(stalk(c, [1010, -90, -30], { r: [52, 26], end: 1, bow: [10, 40, 60], seed: 3 }));
      }
      cell.set(cells);

      const view = cam(t),
        eye = view.z + 1559.3 / view.zoom;
      RING.forEach((g, i) => {
        const e = E.io(norm(t, TURN[0] + 0.012 * i, TURN[1] + 0.012 * i)),
          z = g.z - 4,
          Q = [0, 1, 2].map((k) => lerp(AT_END[k], RINGED[i][k], e)),
          k = (eye - z) / (eye - Q[2]),
          goal = [view.x + (Q[0] - view.x) * k, view.y + (Q[1] - view.y) * k],
          a = Math.atan2(goal[1] - g.tip[1], goal[0] - g.tip[0]),
          d = [Math.cos(a), Math.sin(a)],
          off = OUT + 0.035 * i,
          on_ = t < off && !(off - t < 0.1 && Math.floor((off - t) * 30) % 2 === 1);
        if (t < OUT && eye - z > 140)
          gun({ ...g, goal, t: 1e9, line: 1e9 }, CALL[0] - 1e-4, { P, H, lines: thinned, front: [] });
        if (on_) {
          const thick = 1.35 + 1.7 * Math.exp(-Math.max(0, t - TURN[1]) / 0.05) * (t > TURN[1] ? 1 : 0),
            A = [g.tip[0] + 5 * d[0], g.tip[1] + 5 * d[1], z],
            l = Math.hypot(Q[0] - A[0], Q[1] - A[1], Q[2] - A[2]),
            cutoff = 1 - (NEAR * (1 - e)) / l;
          thinned.push({ a: A, b: [0, 1, 2].map((m) => lerp(A[m], Q[m], cutoff)), w: 2 * thick, c: RED, g: 1 });
          const on2 = 1 - norm(t, TURN[0] - 0.03, TURN[0] + 0.05);
          if (on2 > 0)
            thinned.push({
              a: [Q[0] + NEAR * d[0], Q[1] + NEAR * d[1], z],
              b: [Q[0] + (NEAR + 900 * on2) * d[0], Q[1] + (NEAR + 900 * on2) * d[1], z],
              w: 2 * thick,
              c: RED,
              g: 1,
            });
        }
      });
      thin.set(thinned);

      const own = s.snow ? 0.9 : 0.46 + 0.52 * s.light,
        skin = (s.snow ? [0.94, 0.97, 1] : [1, 1 - 0.1 * s.light, 1 - 0.13 * s.light]).map((x) => x * all),
        strike = t >= CLOSES;
      if (t >= B(58, 2.5) && all > 0) {
        const n = strike ? 'pound' : 'slap',
          q = SKIN[n],
          [x, y, r] = palm,
          ry = strike ? 0 : flat[3],
          d = [(WRIST[0] - q.tip[0]) * q.s, (WRIST[1] - q.tip[1]) * q.s],
          a = d[0] * Math.cos(r) - d[1] * Math.sin(r),
          b = d[0] * Math.sin(r) + d[1] * Math.cos(r),
          w = [x + a * Math.cos(ry), y + b, 9 - a * Math.sin(ry)],
          e = [Math.cos(r + AXIS) * Math.cos(ry), Math.sin(r + AXIS)],
          over = strike ? norm(t, CLOSES, CLOSES + 0.22) : 0,
          far = lerp(70, 90, over);
        for (const [z, dx, dy, sh] of [
          [1.4, 4, 3.4, -1],
          [9, 0, 0, 0],
        ])
          P.push({
            n,
            x: x + dx,
            y: y + dy,
            z,
            s: q.s,
            px: q.tip[0],
            py: q.tip[1],
            r,
            ry,
            tint: skin,
            own: 2 + own,
            gone: sh,
          });
        const root = [
          lerp(760, 560, norm(t, CLOSES, CLOSES + 0.3)),
          lerp(330, -330, E.io(norm(t, CLOSES, CLOSES + 0.34))),
          lerp(-10, 4, over),
        ];
        H.push({
          p: [
            root,
            [lerp(root[0], w[0], 0.42) + lerp(10, 34, over), lerp(root[1], w[1], 0.42) + lerp(46, -20, over), 6],
            [w[0] + e[0] * far, w[1] + e[1] * far, w[2]],
            [w[0], w[1], w[2] - 1],
          ],
          r: [9, 16.5 * q.s],
          kind: 7,
          out: 1,
          tint: skin,
          own,
          seed: 4,
        });
      }
      if (all > 0)
        OVER.forEach(([x, s0, bent], i) => {
          const q = t - B(58, s0);
          if (q < 0) return;
          const [ex, ey] = onSet(x, -2.2),
            tap = 0.55 * Math.max(0, kick(s.since - 0.02 * i, 0.12, 0.25));
          P.push({
            n: 'edge',
            f: i,
            x: ex,
            y: ey,
            z: 5,
            s: 0.232,
            py: 0,
            rx: 1.75 * (1 - spring(q, 0.085, 0.45)) + tap,
            r: bent + bx[2],
            tint: skin,
            own: 2 + own,
          });
        });

      const new_ = shows(t),
        w = s.light,
        lamp = s.snow
          ? [318, 84, 190, (1.9 + 1.4 * Math.exp(-(t - SNOW) / 0.12)) * (0.85 + 0.3 * hash(Math.floor(t * 22)))]
          : [
              318,
              84,
              190,
              v < 0.05
                ? 1.6
                : 0.1 +
                  lerp(2.7, 1.25, sstep(t, BURST - 0.02, BURST + 0.06) * (1 - sstep(t, IN - 0.1, IN + 0.1))) *
                    w *
                    (0.8 + 0.2 * s.blink),
            ],
        colour = s.snow ? [0.84, 0.93, 1] : v < 0.05 ? [0.84, 0.93, 1] : [1, 0.075, 0.05];
      if (!s.snow) {
        const c0 =
          s.i === 0
            ? 1.1 * w * sstep(t, BURST - 0.01, BURST + 0.05) * (1 + 1.6 * burst)
            : s.i === 1
              ? 0.75 + 0.7 * s.gulp
              : 0;
        if (c0 > 0)
          front.push(
            s.i === 0
              ? [W - 194, 131, 14 + 60 * burst, 4.4 * c0, orange, 62 + 70 * burst]
              : [L[0], L[1], 24, 4.2 * c0, orange, 70],
          );
        if (s.i >= 2)
          front.push(
            [
              316,
              78,
              60,
              0.8 * Math.exp(-(t - IN) / 0.5) + 0.9 * Math.exp(-s.since / 0.12),
              new_ ? orange : SOUL.aqua,
              90,
            ],
            [450, -60, 190, 0.85, [0.86, 0.93, 1], 210],
          );
        else if (s.i === 1) front.push([470, 60, 220, 0.3, [0.86, 0.93, 1], 260]);
        if (v < 0.4) front.push([AT_END[0] / 2, (AT_END[1] + 120) / 2, 550, 1.0, [1, 0.12, 0.07], 54]);
      }

      const big = s.snow ? 0 : spring(t - POUND, 0.2, 0.5),
        stuck = t >= STUCK && t < POUND,
        beat =
          1 +
          0.46 * kick(t - IN, 0.24, 0.25) +
          big * 1.25 +
          (stuck ? 0.12 * Math.max(0, kick(s.since, 0.16, 0.3)) : 0) +
          (t >= POUND && !s.snow ? 0.3 * Math.exp(-(((t - POUND) % 0.31579) / 0.09)) : 0),
        slip = t >= B(59, 14) && !s.snow ? norm(t, B(59, 14), SNOW) : 0,
        tear =
          (stuck ? 2.2 + 11 * Math.exp(-s.since / 0.1) : 0) +
          14 * slip +
          (t >= POUND && t < POUND + 0.4 ? 9 * Math.exp(-(t - POUND) / 0.05) : 0),
        roll_ = stuck
          ? t < SLAPS[0]
            ? (((t - STUCK) * 0.55) % 1) * (t > STUCK + 0.2 ? 1 : 0)
            : s.since < 0.3
              ? Math.floor((1 - norm(s.since, 0.02, 0.3)) ** 2 * 7) / 7
              : 0
          : 0;
      const wave = t >= HIT ? 620 * E.out(norm(t, HIT, END)) : 0,
        seen = s.snow
          ? last(
              [
                [FOUND, 0.35],
                [FOUND + 0.05, 0.1],
                [FOUND + 0.09, 0.6],
                [FOUND + 0.15, 0.85],
              ],
              t,
              0,
            )
          : 0,
        card = v < 0.05 ? PIC.laugh + 17 : PIC.alarm + (new_ ? 1 : 0),
        ghost = stuck && s.since < 0.3 ? PIC.alarm + (new_ ? 0 : 1) : card;
      him.set(P, H, {
        lamp,
        colour,
        reach: 330,
        red: [320, 200, 0.4 * all, 460],
        face: card,
        late: ghost,
        bright: s.snow ? 1.05 : 1.25,
        snow: s.snow
          ? 1
          : t >= POUND && t < POUND + 0.04
            ? 0.8
            : slip
              ? 0.3 + 0.45 * slip
              : stuck
                ? 0.05 + 0.3 * Math.exp(-s.since / 0.07)
                : 0.03,
        torn: tear,
        hold: roll_,
        alarm: {
          red: s.snow ? 0 : w * s.blink,
          up: 13 * big,
          words: t < IN,
          heart: beat,
          light: 0.98 + 0.5 * Math.exp(-Math.max(0, t - IN) / 0.2) * (t >= IN ? 1 : 0),
          seen,
          wave,
        },
        clock: t,
        depth: 640,
        all: 0.022 * all,
        front: front.slice(0, 4),
      });

      const fall = E.io(norm(v, 0.3, 0.72)),
        [h0, h1] = HOMES,
        down = E.out(norm(t, DRAWN, SHOT - 0.06)),
        pull = norm(t, DRAWN, SHOT),
        go = norm(t, SHOT, HIT);
      let p, size;
      if (t < SNOW) {
        p = [0, 1, 2].map((k) => lerp(AT_END[k], h0[k], fall));
        size = lerp(sized(CALL[0] - 1e-4), LIFESIZE, fall);
      } else {
        const near = [0, 1, 2].map((k) => lerp(h0[k], h1[k], sstep(t, SNOW, SNOW + 0.2))),
          tr = pull > 0 && t < SHOT ? 2.6 * pull * pull * (hash(tick * 1.3) - 0.5) : 0;
        p = [near[0] + tr, near[1] + 44 * down * (t < SHOT ? 1 : 1), near[2]];
        size = LIFESIZE;
        if (t >= SHOT) {
          const c = { ...cam(t) };
          dive(t, c);
          const c0 = { ...cam(SHOT) },
            A = seenAt(p, c0),
            to = at0(HEART[0], HEART[1], 1.5),
            Z = seenAt(to, c),
            k = go;
          p = pointAt(lerp(A[0], Z[0], k), lerp(A[1], Z[1], k), lerp(p[2], to[2], k), c);
          size = lerp(LIFESIZE * A[2], SMALL * Z[2] * lerp(1.6, 1, norm(t, HIT, END)), E.out(k)) / p[3];
          if (t >= HIT) p = [...to, 0];
        }
      }
      const vel = t >= SHOT && t < HIT ? 1 : 0;
      const ours = {
        k: 'heart',
        x: p[0],
        y: p[1],
        z: p[2],
        s: size,
        sx: 1 - 0.1 * vel - 0.06 * down * (t < SHOT ? 1 : 0),
        sy: 1 + 0.16 * vel + 0.05 * down * (t < SHOT ? 1 : 0),
      };
      fly.set(t < TURN[1] ? [...edged(ours), ours] : [ours]);
      fx.vignette = 0.26;
      fx.bloom = 0.14 + 0.05 * w;
      fx.chroma += 0.007 * Math.abs(s.blow);
      if ((s.snow && t < SNOW + 0.1) || (t >= SHOT && t < END) || v < 0.4) fx.least = 14;
    },
    pose(t, c) {
      const s = st,
        q = cam(t),
        v = t - CALL[0];
      Object.assign(c, q);
      if (t > CALL[1]) c.z = 0;
      dive(t, c);
      c.x += (5 * wander(t * 1.3, 3)) / c.zoom;
      c.y +=
        (4 * wander(t * 1.1, 8) +
          5 * kick(t - CALL[Math.max(0, s.i)], 0.16, 0.25) * (s.i < 2 ? 1 : 0.4) +
          9 * kick(t - SNOW, 0.13, 0.2)) /
        c.zoom ** 0.6;
      c.roll += 0.9 * kick(t - SNOW, 0.16, 0.16);
      SLAPS.forEach((z, i) => {
        c.x -= (9 + 5 * i) * kick(t - z, 0.13, 0.22);
        c.roll -= (0.7 + 0.5 * i) * kick(t - z, 0.15, 0.2);
      });
      c.y += 20 * kick(t - POUND, 0.13, 0.22) + (12 * kick(t - HIT, 0.1, 0.3)) / c.zoom;
      him.shut(0);
      fly.shut(0);
      thin.show();
      deep.set({
        red: (0.16 + 0.22 * s.light) * s.dark,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      earth.vis = v < 0.5;
      earth.y = 330 * E.in(norm(v, 0.1, 0.5));
      const k = LIFE.at(-1)[1];
      was.vis = life.vis = true;
      life.clip = [0, 0, wide * k, 26];
      const [bx, by, br] = box(t),
        deg = (br * 180) / Math.PI,
        tag = (p) => {
          const a = p[0] - MID[0],
            b = p[1] - MID[1],
            n = Math.cos(br),
            m = Math.sin(br);
          return [2 * (a * n - b * m + bx - a), 2 * (a * m + b * n + by - b)];
        },
        [dx, dy] = tag([344, 32]),
        one = t >= STUCK && t < POUND && !(s.since < 0.1),
        two = t >= POUND + 0.04 && t < SHOT + 0.18;
      chan[0].show(one ? 99 : 0, { dx, dy, rz: deg });
      chan[1].show(two ? 99 : 0, { dx, dy, rz: deg });
      back_.vis = one || two;
      back_.x += dx;
      back_.y += dy;
      back_.rz = deg;
    },
  };
}
export const A2 = [{ id: 'a2', name: '警报 2 · 真手拍机壳', t0: CALL[0], t1: END, build }];
