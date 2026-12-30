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
import { shots } from '../ui/shots.js';
import { text, SOUL } from '../ui/pix.js';
import { at, at0, LIFESIZE } from './m1.js';

export const CALL = [0, 1, 2, 3].map((n) => B(20 + n)),
  SNOW = B(24),
  END = B(25);

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const ONE = B(20, 8),
  GULPS = [0, 2, 4, 6, 8, 10, 12, 14].map((s) => B(21, s)),
  IN = B(22),
  REACH = B(22, 4),
  GRIP = B(23),
  CLICK = B(23, 4),
  GLIMPSE = 0.22,
  STICK = [B(23, 8), B(23, 11)],
  STRAIN = B(23, 12),
  GIVES = B(23, 15),
  FOUND = B(24, 5),
  PULL = B(24, 8),
  THERE = B(24, 12);

const HALF = Object.fromEntries(
    [1, 2, 3].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)]),
  ),
  LEN = (id) => HALF[id][0] + HALF[id][1];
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
    const W = [
      [3, along(3, -245), along(3, -75)],
      [1, along(1, 55), along(1, 262)],
      [2, along(2, 110), LEN(2)],
    ];
    let s = 0;
    return W.map(([id, a, b], i) => {
      const q = { id, a, b, s0: s, s1: s + Math.abs(b - a) };
      const e = on(id, b),
        n = W[i + 1] ? on(W[i + 1][0], W[i + 1][1]) : [300, 62];
      s = q.s1 + Math.hypot(n[0] - e[0], n[1] - e[1]);
      return { ...q, end: e, next: n, s2: s };
    });
  })(),
  TOTAL = WAY.at(-1).s2;

const lightAt = (s) => {
  for (const q of WAY) {
    if (s <= q.s1) return on(q.id, q.a + Math.sign(q.b - q.a) * Math.max(0, s - q.s0));
    if (s <= q.s2) {
      const k = (s - q.s1) / (q.s2 - q.s1);
      return [lerp(q.end[0], q.next[0], k), lerp(q.end[1], q.next[1], k)];
    }
  }
  return [300, 62];
};

const swallowed = (t) => {
  let s = 0;
  for (const g of GULPS) s += (TOTAL / GULPS.length) * spring(t - g, 0.17, 0.62);
  return clamp(s, 0, TOTAL);
};

const MID = [316, 62],
  KNOB = [402.6, 24.4],
  HEART = [316, 80];

const turned = (t) => {
  let a = 0.56 * spring(t - CLICK, 0.12, 0.45);
  for (const q of STICK) {
    const u = t - q;
    if (u > 0) a += 0.2 * Math.min(1, u / 0.07) * (u < 0.15 ? 1 : Math.exp(-(u - 0.15) / 0.03));
  }
  if (t >= STRAIN)
    a +=
      t < GIVES
        ? 0.24 * norm(t, STRAIN, GIVES) ** 0.6 + 0.02 * Math.sin(t * 95)
        : 0.24 + 0.42 * spring(t - GIVES, 0.11, 0.4);
  return a;
};

const FEEL = springs([
    [0, [560, 190, 0.5]],
    [REACH, [500, 128, 0.35], 0.2, 0.7],
    [B(22, 6), [470, 100, 0.15], 0.17, 0.6],
    [B(22, 8), [436, 78, 0], 0.17, 0.6],
    [B(22, 9.5), [405, 53, -0.1], 0.15, 0.55],
    [B(22, 11), [409, 47, 0.12], 0.13, 0.5],
    [B(22, 12), [404, 52, -0.05], 0.13, 0.5],
    [B(22, 14), [404, 30, -0.22], 0.17, 0.55],
    [GRIP, [KNOB[0], KNOB[1], -0.35], 0.12, 0.6],
    [SNOW + 0.1, [430, 60, 0.4], 0.35, 0.9],
  ]),
  POSE = [
    [0, 0],
    [B(22, 9.7), 1],
    [B(22, 10.6), 0],
    [B(22, 11.4), 1],
    [B(22, 12.8), 0],
    [GRIP, 1],
    [STICK[0], 2],
    [SNOW + 0.1, 0],
  ];
const HAND = { s: 0.36, tip: [40.4, 81.6], wrist: [165, 169], axis: 1.09, thick: 4.3 };

const OVER = [
  [263, 0.5, 0.07],
  [275.5, 1.2, -0.03],
  [288, 2.1, 0.05],
  [299, 3.3, 0.12],
];
const cam = rig([
  [B(19), { x: 640, y: 344, zoom: 0.8 }],
  [CALL[0], { zoom: 0.83, y: 350 }, 0.5, 0.7],
  [ONE + 0.1, { x: 470, y: 330, zoom: 2.05, roll: -4 }, 0.85, 0.96],
  [GULPS[1], { x: 424, y: 236, zoom: 2.35, roll: -2 }, 0.6, 0.95],
  [GULPS[3], { x: 420, y: 130, zoom: 2.4, roll: 2 }, 0.6, 0.95],
  [GULPS[5], { x: 500, y: 10, zoom: 2.35, roll: 1 }, 0.6, 0.95],
  [GULPS[7] - 0.05, { x: 662, y: 14, zoom: 2.15, roll: 0 }, 0.7, 0.95],
  [REACH + 0.25, { x: 700, y: -6, zoom: 2.4, roll: -1.5 }, 1.1, 2],
  [GRIP - 0.12, { x: 740, y: -36, zoom: 3.9, roll: -3 }, 0.6, 0.95],
  [B(23, 8), { x: 744, y: -42, zoom: 4.3, roll: -4 }, 1.4, 2],
  [SNOW, { x: 640, y: 360, zoom: 0.75, roll: 0 }, 0.42, 0.72],
]);

const dive = (t, c) => {
  const u = norm(t, PULL + 0.02, END - 0.055);
  if (!u) return;
  const z = c.zoom,
    k = u ** 2.3,
    Z = Math.exp(lerp(Math.log(z), Math.log(8.4), k)),
    P = at0(HEART[0], HEART[1], 0),
    sx = 640 + (P[0] - c.x) * z,
    sy = 360 + (P[1] - c.y) * z,
    w = sstep(u, 0.1, 0.95);
  c.zoom = Z;
  c.x = P[0] - (lerp(sx, 640, w) - 640) / Z;
  c.y = P[1] - (lerp(sy, 360, w) - 360) / Z;
};

const per = (c, z) => 1559.3 / (1559.3 / c.zoom - z),
  seenAt = (p, c) => {
    const k = per(c, p[2]);
    return [640 + (p[0] - c.x) * k, 360 + (p[1] - c.y) * k, k];
  },
  pointAt = (X, Y, z, c) => {
    const k = per(c, z);
    return [c.x + (X - 640) / k, c.y + (Y - 360) / k, z, k];
  };

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 4 }),
    glass = { order: 62, over: true };
  const life = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
      order: 60,
      over: true,
      vis: false,
      x: 592,
      y: 672,
      w: 96,
      h: 26,
      v0: [1, 1, 0.02, 0],
    }),
    saved = text(S, ['FILE 3 SAVED'], { x: 44, y: 644, k: 2.75, color: [1, 1, 0.02], ...glass }),
    chan = text(S, ['CH 01'], { x: 660, y: -72, z: 3, k: 2, color: [0.55, 1, 0.62], order: 13 }),
    box_ = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(0., .012, .004, 1.); }',
      order: 12.9,
      vis: false,
      x: 654,
      y: -71,
      z: 2.8,
      w: chan.w + 11,
      h: 28,
    });
  let st = null;
  const state = (t) => {
    const i = CALL.findLastIndex((c) => t >= c),
      u = t - CALL[Math.max(0, i)],
      s = swallowed(t),
      g = GULPS.findLastIndex((q) => t >= q),
      gulp = g < 0 ? 0 : Math.exp(-(t - GULPS[g]) / 0.07),
      snow = t >= SNOW;

    const jolt = [
        [GRIP, 0.5],
        [CLICK, 1],
        [STICK[0], 0.6],
        [STICK[1], 0.8],
        [GIVES, 2.4],
      ].reduce((a, [q, k]) => a + k * kick(t - q, 0.11, 0.22), 0),
      strain = t < GIVES ? norm(t, STRAIN, GIVES) : 0,
      slip = t >= GIVES && !snow ? norm(t, GIVES - 0.02, SNOW) : 0,
      dark = snow ? 1 - Math.floor(norm(t, B(24, 1.5), B(24, 6)) * 5 + 1e-6) / 5 : 1;
    return {
      i,
      u,
      s,
      gulp,
      snow,
      jolt,
      strain,
      slip,
      dark,
      light: siren(t),
      blink: i < 2 ? (Math.floor(u / 0.21053) % 2 ? 0.3 : 1) : 1,
    };
  };
  return {
    cuts: [CALL[0]],
    dom(t, fx) {
      const s = (st = state(t)),
        L = lightAt(s.s),
        tick = Math.floor(t * 30),
        box = [
          1.6 * s.jolt + 0.5 * s.strain * (hash(tick) - 0.5),
          1.1 * s.jolt * 0.6 + 0.8 * s.strain * (hash(tick + 9) - 0.5),
          0.01 * s.jolt + 0.02 * s.strain,
        ],
        front = [];
      const onSet = (x, y) => {
        const c = Math.cos(box[2]),
          n = Math.sin(box[2]),
          a = x - MID[0],
          b = y - MID[1];
        return [MID[0] + a * c - b * n + box[0], MID[1] + a * n + b * c + box[1]];
      };

      const target = (id) => {
        const q = Math.floor(t * 9 + hash(id * 1.3)) / 9;
        if (q < B(20, 3)) return null;
        if (q < ONE)
          return [
            [242, 236],
            [402, 236],
            [193, 130],
            [448, 130],
            [222, 20],
            [420, 20],
          ][Math.floor(hash(id * 7.7 + Math.floor((q - B(20, 3)) / 0.2)) * 6)];
        if (q < IN) return lightAt(swallowed(q));
        if (q < REACH + 0.2) return [316, 62];
        if (q < SNOW + 0.1) return KNOB;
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
        } else a = hash(Math.floor((CALL[0] - 0.01) * (5 + 5 * hash(id)) + 9 * hash(id + 3)) * 5.7 + id) * 6.283;
        if (g === 'eyes') a -= (EYES[i][4] * Math.PI) / 180;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const jaw = last(
          [
            [0, -9],
            [B(20, 9), -5],
            [B(20, 11), 1],
            [B(20, 13), 5],
          ],
          t,
          -9,
        ),
        all = s.dark,
        tint = all < 1 ? [all, all, all] : undefined;
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst') return null;
        const m = o && o.side ? 1 : -1;
        if (g === 'tv' || g === 'screen') return { dx: box[0], dy: box[1], dr: box[2] };
        if (all <= 0) return null;
        if (g === 'jaw') return { dx: m * jaw, tint };
        if (g === 'dodder') {
          const a = s.snow
            ? 0
            : 1 - Math.floor(norm(t, B(20, 5) + 0.012 * (i % 7), B(20, 11) + 0.012 * (i % 7)) * 6) / 6;
          return a > 0 ? { a } : null;
        }
        if (g === 'six') return { glow: 0.1, tint: tint && o.tint ? o.tint.map((v) => v * all) : tint };
        if (g === 'loops' && !o.side) {
          const q = WAY.find((w) => w.id === o.loop),
            l = q.a + Math.sign(q.b - q.a) * (s.s - q.s0),
            off = Math.max(0, q.s0 - s.s, s.s - q.s1),
            run = t >= GULPS[0] - 0.02 && t < IN + 0.1,
            near = run ? clamp(1 - off / 26) : 0,
            all_ = o.loop === 3 ? s.light * sstep(t, B(20, 4), B(20, 7)) * (1 - sstep(t, GULPS[0], GULPS[1])) : 0;
          return {
            soul: 3,
            glow: near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: Math.sign(q.b - q.a) * 46,
            base: 0.85 * all_,
            through: 0.8,
            tint,
            fat: 1 + 0.04 * all_,
          };
        }
        if (g === 'flip' && !o.side && (o.n === 'ballf' || o.n === 'irisf')) {
          const q = WAY[0],
            v = clamp(1 - Math.max(0, q.s1 - s.s, s.s - q.s2) / 16) * (t < IN ? 1 : 0);
          if (v > 0) return { own: (o.n === 'ballf' ? 1 : 0.7) * v, tint: [lerp(1, 0.25, v), 1, 1] };
        }
        const v = o && o.tint;
        return tint ? { tint: v ? v.map((x) => x * all) : tint } : {};
      };
      const [P, H] = body(t, {
        how,
        wild: s.i < 1 ? 0.12 : 0.4,
        look,
        lid: (i, you) =>
          you ? 3 : t > ONE - 0.1 && t < ONE ? 1 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.03 ? 1 : 3,
      });

      const k = onSet(...KNOB),
        a = turned(t),
        skin = (s.snow ? [0.94, 0.97, 1] : [1, 1 - 0.1 * s.light, 1 - 0.13 * s.light]).map((v) => v * all),
        flash = s.snow ? 0.9 : 0.42 + 0.56 * s.light;
      P.push({ n: 'knob', x: k[0], y: k[1], z: 0.6, s: 0.45, r: a + box[2] });
      if (t >= REACH && all > 0) {
        const [hx, hy, hr] = FEEL(t),
          held = t >= GRIP && t < SNOW + 0.1,
          f = last(POSE, t, 0),
          c = held ? k : [hx, hy],
          r = hr + (t >= GRIP ? a * (1 - sstep(t, SNOW + 0.1, SNOW + 0.45)) : 0) + 0.02 * s.strain * Math.sin(t * 95),
          tip = HAND.tip,
          q = [(HAND.wrist[0] - tip[0]) * HAND.s, (HAND.wrist[1] - tip[1]) * HAND.s],
          W = [c[0] + q[0] * Math.cos(r) - q[1] * Math.sin(r), c[1] + q[0] * Math.sin(r) + q[1] * Math.cos(r)],
          d = [Math.cos(r + HAND.axis), Math.sin(r + HAND.axis)];
        for (const [z, dx, dy, sh] of [
          [1.2, 3.6, 3.2, -1],
          [9, 0, 0, 0],
        ])
          P.push({
            n: 'turn',
            f,
            x: c[0] + dx,
            y: c[1] + dy,
            z,
            s: HAND.s,
            px: tip[0],
            py: tip[1],
            r,
            tint: skin,
            own: 2 + flash,
            gone: sh,
          });
        const j = Math.floor(t * 8),
          sway = [6 * wander((j / 8) * 1.7, 5), 5 * wander((j / 8) * 1.9, 6)];
        H.push({
          p: [
            [740, 250, -20],
            [600, 232 + sway[1], 6],
            [W[0] + d[0] * 62 + sway[0], W[1] + d[1] * 62 + sway[1], 9],
            [W[0], W[1], 8],
          ],
          r: [6.4, HAND.thick],
          kind: 7,
          out: 1,
          tint: skin,
          own: flash,
          seed: 4,
        });
      }
      if (all > 0)
        OVER.forEach(([x, s0, bent], i) => {
          const u = t - B(22, s0);
          if (u < 0) return;
          const [ex, ey] = onSet(x, -2.2),
            tap = 0.32 * Math.max(0, kick(t - B(22, 9 + 1.3 * i), 0.09, 0.2));
          P.push({
            n: 'edge',
            f: i,
            x: ex,
            y: ey,
            z: 5,
            s: 0.232,
            py: 0,
            rx: 1.75 * (1 - spring(u, 0.085, 0.45)) + tap,
            r: bent + box[2],
            tint: skin,
            own: 2 + flash,
          });
        });

      const w = s.light,
        lamp = s.snow
          ? [318, 84, 190, (1.9 + 1.4 * Math.exp(-(t - SNOW) / 0.12)) * (0.85 + 0.3 * hash(Math.floor(t * 22)))]
          : [318, 84, 190, 0.1 + 2.7 * w * (0.8 + 0.2 * s.blink)],
        colour = s.snow ? [0.84, 0.93, 1] : [1, 0.075, 0.05],
        aqua = SOUL.aqua;
      if (!s.snow) {
        const c0 = s.i === 0 ? 0.9 * w * sstep(t, B(20, 4), B(20, 7)) : s.i === 1 ? 0.75 + 0.5 * s.gulp : 0;
        if (c0 > 0) front.push(s.i === 0 ? [246, 240, 2, 2.6 * c0, aqua, 46] : [L[0], L[1], 24, 2.2 * c0, aqua, 60]);
        if (s.i >= 2)
          front.push(
            [330, 78, 60, 0.9 * Math.exp(-(t - IN) / 0.5), aqua, 90],
            [450, -60, 190, 0.85, [0.86, 0.93, 1], 210],
          );
        else if (s.i === 1) front.push([170, 60, 220, 0.3, [0.86, 0.93, 1], 260]);
      }

      const big = s.snow ? 0 : spring(t - GRIP, 0.22, 0.55),
        beat =
          1 +
          0.42 * kick(t - IN, 0.24, 0.25) +
          big * (1.05 + 0.55 * Math.max(s.strain, s.slip > 0 ? 1 : 0)) +
          (s.i >= 2 && !s.snow ? (0.16 + 0.12 * big) * Math.exp(-(((t - IN) % 0.63158) / 0.09)) : 0),
        flip = Math.max(0, t - CLICK),
        glimpse = t >= CLICK && t < CLICK + GLIMPSE,
        tear =
          7 * Math.exp(-flip / 0.06) * (t >= CLICK ? 1 : 0) +
          STICK.reduce((q, z) => q + (t >= z ? 4 * Math.exp(-(t - z) / 0.08) : 0), 0) +
          3 * s.strain +
          14 * s.slip,
        hold =
          t >= CLICK + GLIMPSE && t < CLICK + GLIMPSE + 0.16
            ? Math.floor((1 - norm(t, CLICK + GLIMPSE, CLICK + GLIMPSE + 0.16)) ** 2 * 6) / 6
            : 0;
      const wave = t >= THERE ? 620 * E.out(norm(t, THERE, END)) : 0,
        seen = s.snow
          ? last(
              [
                [FOUND, 0.35],
                [FOUND + 0.07, 0.1],
                [FOUND + 0.12, 0.6],
                [FOUND + 0.2, 0.45],
                [FOUND + 0.26, 0.85],
              ],
              t,
              0,
            )
          : 0,
        pic = glimpse ? PIC.laugh + (t < CLICK + 0.09 ? 17 : 18) : PIC.alarm;
      him.set(P, H, {
        lamp,
        colour,
        reach: 330,
        red: [320, 200, 0.4 * all, 460],
        face: pic,
        late: pic,
        bright: s.snow ? 1.05 : glimpse ? 1.07 : 1.25,
        snow: s.snow
          ? 1
          : t >= CLICK && t < CLICK + 0.05
            ? 0.35
            : s.slip
              ? 0.3 + 0.45 * s.slip
              : 0.03 + 0.25 * s.strain,
        torn: tear,
        hold,
        alarm: {
          red: s.snow ? 0 : w * s.blink,
          up: glimpse ? 0 : 13 * big,
          words: t < GRIP,
          heart: beat,
          light: 1.15 + 0.7 * Math.exp(-Math.max(0, t - IN) / 0.2) * (t >= IN ? 1 : 0),
          seen,
          wave,
        },
        clock: t,
        depth: 640,
        all: 0.022 * all,
        front: front.slice(0, 4),
      });

      const h0 = [294, 388],
        go = norm(t, B(20), B(20, 3)),
        here = at(lerp(h0[0], 320, go), s.snow ? 400 : h0[1] - 26 * go),
        u = norm(t, PULL, THERE),
        pre = t >= PULL - 0.16 && t < PULL ? 1 : 0,
        tr = pre * (hash(tick) - 0.5) * 3,
        to = at0(HEART[0], HEART[1], 1.5);
      let p = here,
        size = LIFESIZE,
        e = 0;
      if (u > 0) {
        const c = { ...cam(t) };
        dive(t, c);
        const A = seenAt(here, cam(PULL)),
          Z = seenAt(to, c);
        e = 0.25 * u + 0.75 * u ** 2.6;
        p = pointAt(lerp(A[0], Z[0], e), lerp(A[1], Z[1], e), lerp(here[2], to[2], e), c);
        size = lerp(LIFESIZE * A[2], 2 * Z[2], e) / p[3];
      }
      fly.set(
        t < THERE
          ? [
              {
                k: 'heart',
                x: p[0] + tr,
                y: p[1] - pre * 6,
                z: p[2],
                s: size,
                sx: 1 - 0.22 * pre - 0.35 * u * (1 - u) * 4 * 0.5,
                sy: 1 + 0.3 * pre + 0.9 * u * (1 - u) * 4 * 0.5,
              },
            ]
          : [{ k: 'heart', x: to[0], y: to[1], z: to[2], s: 2 * (1 + 0.35 * kick(t - THERE, 0.2, 0.25)) }],
      );
      fx.vignette = 0.26;
      fx.bloom = 0.14 + 0.05 * w;
      fx.chroma += 0.006 * Math.abs(s.jolt);
      if (s.snow && t < SNOW + 0.1) fx.least = 14;
    },
    pose(t, c) {
      const s = st,
        q = cam(t);
      Object.assign(c, q);
      dive(t, c);
      c.x += (5 * wander(t * 1.3, 3)) / c.zoom;
      c.y +=
        (4 * wander(t * 1.1, 8) +
          5 * kick(t - CALL[Math.max(0, s.i)], 0.16, 0.25) * (s.i < 2 ? 1 : 0.4) +
          9 * kick(t - SNOW, 0.13, 0.2)) /
        c.zoom ** 0.6;
      c.roll += 0.9 * kick(t - SNOW, 0.16, 0.16);
      him.shut(0);
      fly.shut(0);
      deep.set({
        red: (0.16 + 0.22 * s.light) * s.dark,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      life.vis = true;
      const a = last(
        [
          [B(20, 5), 0.55],
          [B(20, 9), 0.25],
          [B(20, 11), 0],
        ],
        t,
        1,
      );
      saved.show(a ? 99 : 0, { a });
      chan.show(t >= SNOW + 0.05 && t < PULL + 0.35 ? 99 : 0, { a: 1 });
      box_.vis = t >= SNOW + 0.05 && t < PULL + 0.35;
    },
  };
}
export const A1 = [{ id: 'a1', name: '警报 · 藤蔓拧旋钮换台', t0: CALL[0], t1: END, build }];
