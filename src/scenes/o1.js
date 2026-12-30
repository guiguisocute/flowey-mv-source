import { E, lerp, sstep, norm, on, hash, spring, springs, kick, nudge, rig } from '../engine/anim.js';
import { J as JAR, DOT, KINDS, soulAt, far, deep, seen, hall, burst } from '../ui/hall.js';
import { sprite, text, bubble, frame, typing, shown, spread, SOUL, HALL } from '../ui/pix.js';
import { osc, wob, flower, jelly, skin, breath } from '../ui/rubber.js';
import { ROUND, SHAFTS, pools } from '../ui/light.js';
import { BLACKHOLE, RIPPLE } from '../ui/hole.js';
import { dots, BEHIND } from '../ui/dots.js';
import { SMALL, PARTS, title, pointer, corners, WINDOW } from '../ui/window.js';
import { hud, PLACE } from '../ui/hud.js';
import { steam, REST as LEFT } from '../ui/steam.js';
import { ours } from '../ui/hand.js';
import { HEART as MIDDLE } from '../ui/hole.js';
import { FLOWER, BAR, beat } from './cold.js';
import { shard, REST, SHATTER } from './o0.js';

const at = (u) => FLOWER + u;

export const RUN = [
    [at(0.2), 260],
    [at(0.52), 430],
    [at(0.84), 640],
  ],
  UP = at(1.42);
export const SAY = [
  { s: ['你个', '蠢货。'], en: ['You', 'IDIOT.'], t: at(2.15), step: 0.14, face: 'plain', end: at(3.45) },
  {
    s: ['你还是', '不长记性。'],
    en: ["You haven't", 'learned', 'a thing.'],
    t: at(3.55),
    step: 0.14,
    face: 'pissed',
    end: at(5.35),
  },
  {
    s: ['在这个', '世界中……'],
    en: ['In this', 'world...'],
    t: at(5.45),
    step: 0.14,
    dots: 0.22,
    face: 'sassy',
    end: at(7.1),
  },
  {
    s: ['不是杀人', '就是被杀。'],
    en: ["It's KILL", 'or BE', 'killed.'],
    parts: ["It's KILL", 'or BEkilled.'],
    t: at(7.2),
    step: 0.23,
    face: 'evil',
    end: at(9.35),
    rest: 0.1,
  },
]
  .map((q) => ({ ...q, times: typing(q.s.join(''), q.t, q.step, q.dots).map((x, i) => x + (i > 3 ? q.rest || 0 : 0)) }))
  .map((q) => ({ ...q, shows: spread(q.parts || q.en, q.s, q.times) }));

export const LAUGH = at(9.35),
  DEEP = 0.87,
  OPEN = ['green', 'aqua', 'yellow', 'blue', 'orange', 'purple'],
  BURST = [0.35, 0.55, 0.86, 1.08, 1.25, 1.42].map((x) => LAUGH + x / DEEP),
  HUSH = LAUGH + 1.86;
const OUT = Object.fromEntries(OPEN.map((k, i) => [k, BURST[i]]));

export const GROW = [0, 0.25, 0.5, 0.75, 0.875, 1, 1.125, 1.25].map((x) => beat(-7 + x)),
  JOINT = [3, 3, 4, 3, 3, 4, 3, 3],
  MOUTH = beat(-5.5),
  PULL = beat(-5),
  LOOSE = beat(-4.5),
  GULP = beat(-4);

export const POP = [-3, -2.75, -2.5, -2.25].map(beat),
  GONE = beat(-1.5),
  SHUT = beat(-1),
  SNAP = beat(0),
  END = SNAP;

export const GRIP = [beat(-2.25), beat(-1.75)],
  CLOSE = SNAP - 0.3;
const WHICH = [3, 0, 2, 1];

export const TORN = {
    name: GULP + 0.06,
    life: GULP + 0.12,
    fight: beat(-3.75),
    act: beat(-3.5),
    item: beat(-3.25),
    mercy: beat(-3),
    title: beat(-2.75),
    min: beat(-2.625),
    max: beat(-2.5),
    close: beat(-2.25),
  },
  HIT = beat(-4.25);
const WHOLE = [
  ['name', PLACE.name],
  ['life', PLACE.life],
  ['fight', PLACE.fight],
  ['act', PLACE.act],
  ['item', PLACE.item],
  ['mercy', PLACE.mercy],
  ['title', PARTS.name],
  ['min', PARTS.min],
  ['max', PARTS.max],
  ['close', PARTS.close],
].map(([k, r]) => [...r, TORN[k]]);

export const LIFE = Array.from({ length: 15 }, (_, i) => beat(-5 + (i + 1) / 16));

const FK = 4.3,
  FOOT = [640, 640],
  low = (z) => 640 - 273.4 / z;
export const NECK = JOINT.reduce((a, b) => a + b, 0),
  MID = [640, FOOT[1] - (26 + NECK) * FK];
const neck = springs([
  [FLOWER, 0],
  ...GROW.map((t, i) => [t, JOINT.slice(0, i + 1).reduce((a, b) => a + b, 0), 0.1, 0.42]),
]);
const cam = rig([
  [FLOWER, { x: REST.x, y: REST.y, zoom: REST.zoom }],
  [UP, { zoom: 1.4, y: low(1.4) }, 0.24, 0.55],
  [SAY[0].t - 0.25, { x: 706, zoom: 1.44, y: low(1.44) }, 1.0, 2],
  [SAY[1].t, { zoom: 1.5, y: low(1.5) }, 1.4, 2],
  [SAY[2].t, { zoom: 1.4, y: low(1.4) }, 1.4, 2],
  [SAY[3].t, { x: 700, zoom: 1.62, y: low(1.62) }, 0.9, 2],
  [SAY[3].times[4] - 0.03, { x: 676, zoom: 2.05, y: low(2.05) }, 0.3, 0.8],
  [LAUGH + 0.08, { x: 640, zoom: 1.0, y: low(1) }, 0.55, 1],
  [HUSH - 0.1, { zoom: 1.2, y: low(1.2) }, 1.5, 2],
  [MOUTH, { zoom: 1.27, y: low(1.27) }, 1.2, 2],
  [LOOSE, { zoom: 1.32, y: low(1.32) }, 0.35, 0.9],
]);
const jolt = (t, at, a, r = 0.1) => (t > at ? kick(t - at, r, 0.16) * a : 0);

const seenAt = (x, y, t) => {
  const c = cam(t);
  return [640 + (x - c.x) * c.zoom, 360 + (y - c.y) * c.zoom, c.zoom];
};

const frameAt = (t) => {
    const a = t < PULL ? 0 : t >= GULP ? 1 : spring(t - PULL, 0.3, 0.45);
    return { x: 640, y: 360, s: 1 - (1 - SMALL) * a };
  },
  inside = ([x, y], f) => [f.x + (x - 640) * f.s, f.y + (y - 360) * f.s];
const HOME = seenAt(...MID, GULP).slice(0, 2);

export const H0 = inside(HOME, frameAt(GULP));
const LEAN = 0.03;

export const SLOT = { green: -30, yellow: -90, orange: -150, aqua: 30, blue: 90, purple: 150 },
  RAD = 195,
  SK = 2 * JAR;
const place = (k) => {
  const a = (SLOT[k] * Math.PI) / 180;
  return [MID[0] + Math.sin(a) * RAD, MID[1] - Math.cos(a) * RAD];
};

function drawn(n, t) {
  if (t < PULL) return { r: 1, a: 0, e: 0 };
  const p = 0.24 * spring(t - PULL, 0.42, 0.42) + 0.05 * norm(t, PULL, LOOSE),
    e = norm(t, LOOSE, GULP + 0.02);
  return {
    r: (1 - p) * (1 + 0.05 * Math.sin(Math.PI * Math.min(1, e * 2))) * (1 - e ** 2.3),
    a: 0.1 * wob(t - PULL, 0.42, 0.3) + 3.5 * e ** 1.9,
    e,
  };
}

const clock = (t) => {
  const v = Math.max(0, Math.min(t, SHUT) - GULP),
    u = Math.max(0, t - SHUT),
    w = 1.5 + SHUT - GULP;
  return 1.5 * v + 0.5 * v * v + 0.5 * u + 0.2 * (w - 0.5) * (1 - Math.exp(-u / 0.2));
};

const grip = springs([
    [GRIP[0] - 0.01, LEFT],
    [GRIP[0], [1012, 244], 0.22, 0.42],
    [GRIP[0] + 0.17, [1046, 214], 0.3, 0.9],
    [GRIP[1], [838, 250], 0.22, 0.42],
    [GRIP[1] + 0.13, [884, 220], 0.26, 0.9],
    [GRIP[1] + 0.27, [842, 250], 0.17, 0.42],
    [GRIP[1] + 0.35, [876, 226], 0.26, 0.9],
  ]),
  long = springs([
    [GRIP[0] - 0.01, 0],
    [GRIP[0], 16, 0.16, 0.3],
    [GRIP[0] + 0.17, 24, 0.3, 1],
    [GRIP[1], 36, 0.16, 0.3],
    [GRIP[1] + 0.13, 50, 0.26, 0.9],
    [GRIP[1] + 0.27, 38, 0.17, 0.35],
    [GRIP[1] + 0.35, 56, 0.26, 0.9],
  ]),
  grown = springs([
    [GRIP[0] - 0.01, 1],
    [GRIP[0], 2.0, 0.3, 0.7],
    [GRIP[1], 3.0, 0.3, 0.6],
  ]);

async function build(S) {
  const H = await hall(S),
    W = await flower(S, { k: FK }),
    J = await jelly(S),
    pool = pools(S, {
      x: 640 - 640 * far(-420),
      y: 360 - 360 * far(-420),
      z: -420,
      s: far(-420),
      px: 0,
      py: 0,
      order: 0.5,
    }),
    shop = S.kept(PULL),
    was = S.kept(GULP),
    page = await steam(S, { order: 30 }),
    tb = title(S),
    D = dots(S, was, tb, { whole: WHOLE }),
    Q = pointer(S),
    U = ours(S),
    I = await hud(S);
  const st = await S.image(HALL + 'soul_white.png', true),
    bits = Array.from({ length: 9 }, (_, i) =>
      sprite(S, st, { rect: [16 * (3 + (i % 4)), 0, 16, 16], k: DOT, order: 10, vis: false }),
    );
  burst(S, 80, {
    order: 15,
    v0: [FOOT[0], FOOT[1] - 4, UP - 0.02, 190],
    v1: [DOT, 5, 820, 0.7],
    v2: [0.36, 0.29, 0.38, 0.7],
    v3: [0, -170, 90, 10],
  });
  const glass = KINDS.map((k) => {
    const { x, y } = deep(...soulAt(k), -120);
    return burst(S, 64, {
      order: 12,
      v0: [x, y, OUT[k], 175],
      v1: [DOT, -120, 620, 0.85],
      v2: [...SOUL[k], 0.45],
      v3: [x < 640 ? 60 : -60, -40, 26, 70],
    });
  });
  const upper = S.add({
      html: '<div style="background:#000;width:1280px;height:90px"></div>',
      wrap: false,
      w: 1280,
      h: 90,
      k: 1,
      x: 0,
      y: BAR - 90,
      over: true,
      order: 50,
    }),
    lower = skin(S);
  const TK = FK / 2,
    says = SAY.map((q, i) => {
      const w = [72, 114, 90, 98][i],
        h = [54, 74, 54, 74][i],
        x = FOOT[0] + 24.5 * FK,
        up = i % 2 ? 15 : 0,
        y = FOOT[1] - 36 * FK - up * TK;
      return {
        ...q,
        up,
        b: bubble(S, w, h, { k: TK, order: 16, beak: 17 + up, x, y, vis: false }),
        w: text(S, q.en, { k: TK, x: x + 17 * TK, y: y + 8 * TK, color: [0, 0, 0], order: 17 }),
      };
    });
  const wind = breath(S, 190),
    front = Object.values(page),
    runAt = springs([[FLOWER, 90], ...RUN.map(([a, x]) => [a, x, 0.26, 0.8])]);

  const drag = (t) =>
      LEAN * sstep(t, PULL + 0.1, GULP) + 0.06 * spring(t - GULP, 0.36, 0.34) + 0.05 * sstep(t, GULP + 0.3, POP[0]),
    pageLight = (t) =>
      t < GULP
        ? lerp(0.62, 0.5, sstep(t, PULL, GULP))
        : lerp(0.5, 0.26, sstep(t, GULP, GULP + 0.12)) + 0.74 * sstep(t, POP[0], SHUT),
    burstAt = [0, 1, 2, 3].map((i) => POP[WHICH.indexOf(i)]),
    holds = (t) => burstAt.map((p) => (t < p ? 1 : 0.9 * osc(t - p, 0.3, 0.13)));
  const shuts = (t) => E.in(norm(t, CLOSE, SNAP)),
    turned = (t) => spring(t - SHUT - 0.12, 0.26, 0.5);
  const state = (t) => {
    const hit = eats.findLast((e) => t >= e),
      h = t - hit,
      big = hit === GULP ? 1 : hit === SHUT ? 0.8 : 0.45,
      end = shuts(t),
      face = turned(t);
    return {
      h,
      big,
      end,
      face,
      turn: clock(t) * 0.55,
      light:
        1.2 *
        sstep(t, GULP, GULP + 0.07) *
        (1 + 0.9 * Math.exp(-h / 0.1)) *
        (1 - 0.6 * sstep(t, GONE, SHUT + 0.1)) *
        (1 - end),
      roll:
        -0.16 -
        0.3 * osc(t - GULP, 0.9, 0.5) +
        0.5 * E.io(norm(t, POP[0], GONE)) +
        POP.reduce((a, p, i) => a + (i % 2 ? 0.08 : -0.08) * wob(t - p, 0.27, 0.2), 0),
      lean: (0.35 + 0.87 * spring(t - GULP, 0.5, 0.4) + 0.12 * osc(h, 0.23, 0.17)) * (1 - face),
    };
  };
  const eats = [GULP, ...POP, GONE - 0.1, SHUT],
    rad = (t) =>
      (Math.max(0.044, 0.098 * spring(t - GULP + 0.015, 0.3, 0.36)) + 0.034 * sstep(t, GULP + 0.2, POP[3] + 0.2)) *
      (1 +
        POP.reduce((a, p) => a + 0.1 * wob(t - p, 0.24, 0.14), 0) +
        0.15 * wob(t - SHUT, 0.3, 0.17) +
        0.06 * sstep(t, SHUT + 0.15, SNAP - 0.28)) *
      (1 - 0.92 * shuts(t)),
    first = (t) => 0.012 * sstep(t, PULL, PULL + 0.2) + 0.03 * norm(t, LOOSE, GULP) ** 1.5;

  let joints = [0, 0];

  const hand = (t) => {
    if (t < PULL + 0.06) return;
    if (t >= GRIP[0]) {
      if (t >= SHUT) return;
      const e = E.in(norm(t, SHUT - 0.2, SHUT)),
        g = grip(t),
        z = grown(t),
        j = Math.floor(t * 30),
        k = 2.6 * sstep(t, GRIP[1] + 0.05, GRIP[1] + 0.3) * (1 - e);
      U.set({
        at: [0, 1].map((i) => lerp(g[i], H0[i] - MIDDLE[i] * z, e) + (hash(j + 300 * i) - 0.5) * k),
        s: z,
        hole: [...H0, rad(t) * 720],
        long: lerp(long(t), 24, e),
      });
      return;
    }
    const a = E.io(norm(t, PULL + 0.12, HIT - 0.05)),
      x = lerp(884, LEFT[0], a) + 26 * Math.sin(Math.PI * a),
      y = lerp(248, LEFT[1], a);
    Q.set(x, y, { wait: t > GULP + 0.1, turn: t * 1.15, press: nudge(t - HIT, 0.05) + nudge(t - HIT - 0.2, 0.05) });
  };
  return {
    cuts: [UP, ...BURST, PULL, GULP, ...POP, GRIP[1], SHUT],
    dom(t, fx) {
      const q = SAY.findLast((x) => t >= x.t - 0.12),
        typingNow = q && t < q.times.at(-1) + 0.08,
        n = q ? shown(q.times, t) : 0;
      let f = null;
      if (t >= UP - 0.03) f = 'rise' + Math.min(8, Math.floor((t - UP + 0.03) / 0.032));
      if (t >= UP + 0.3) f = 'plain0';
      if (q) f = (q === SAY[3] && n > 4 ? 'grin' : q.face) + (typingNow ? n % 2 : 0);
      if (t >= LAUGH) f = 'grin' + (BURST.some((b) => on(t, b - 0.05, b + 0.06)) || t < LAUGH + 0.2 ? 1 : 0);
      if (t > HUSH) f = 'nice0';
      if (t >= MOUTH) f = 'toskull' + Math.min(4, 1 + Math.floor((t - MOUTH) / 0.06));
      if (t >= MOUTH + 0.24) f = 'maw' + (t < MOUTH + 0.3 ? 0 : [1, 2, 3, 2][frame(t, 12, 4)]);
      if (t >= LOOSE) f = 'maw2';
      joints = [
        Math.round(neck(t)),
        GROW.reduce((a, g, i) => a + (t > g ? (i % 2 ? -1 : 1) * (1.4 + 0.25 * i) * osc(t - g, 0.34, 0.13) : 0), 0),
      ];
      W.face(f);
      I.life(LIFE.filter((x) => t < x).length);
      fx.bloom = 0.14;
      if (S.keeping) return;
      const pulls = sstep(t, PULL, LOOSE) * (t < GULP ? 1 : 0),
        trip = [];
      if (t < GULP) {
        fx.vignette += 0.2 - 0.14 * sstep(t, LAUGH, LAUGH + 0.5) + 0.16 * sstep(t, HUSH, MOUTH) + 0.1 * pulls;
        fx.chroma += 0.004 * pulls + 0.006 * norm(t, LOOSE, GULP);
        if (t < PULL) return;
        fx.least = 10;
        const [X, Y, z] = seenAt(...MID, t),
          u = X / 1280,
          v = Y / 720;
        trip.push({
          frag: BLACKHOLE,
          v0: [u, v, first(t) * z, 4 / 720],
          v1: [1.22, 0, 0, 3],
          v2: [0, 0, 0, 0],
          v3: [15, 5, 0.35, 1],
        });
        trip.push({
          frag: RIPPLE,
          v0: [u, v, 0.01 * osc(t - PULL + 0.0001, 0.4, 0.3), 0.1 + 0.5 * (t - PULL)],
          v1: [0.2, 0.3, 0, 0],
        });
        const f = frameAt(t),
          j = Math.floor(t * 30),
          k = 1.5 * pulls + 4 * norm(t, LOOSE, GULP);
        f.x += (hash(j + 900) - 0.5) * k;
        f.y += (hash(j + 950) - 0.5) * k;
        const m = inside([X, Y], f);
        trip.push({
          frag: WINDOW,
          texs: [shop, tb],
          v0: [f.x, f.y, f.s, drag(t) * 518400],
          v1: [...m, 200, t > HIT - 0.07 ? 1 : 0],
          v2: [pageLight(t), 0.62, BAR * (1 - E.out(norm(t, PULL, PULL + 0.13))), 0],
          more: corners(new Float32Array(68), m, [f.x, f.y], f.s, [1, 1, 1, 1]),
        });
        fx.trip = trip;
        return;
      }
      const [X, Y] = H0,
        u = X / 1280,
        v = Y / 720,
        { h, big, end, face, turn, light, roll, lean } = state(t),
        w = sstep(t, GULP, GULP + 0.07),
        T = clock(t),
        r = rad(t);
      fx.least = 10;
      fx.bloom = 0.16 - 0.1 * sstep(t, GONE, SHUT);
      fx.vignette += 0.06 * (1 - end);
      fx.chroma += 0.01 * big * Math.exp(-h / 0.1);
      trip.push({
        frag: BEHIND,
        texs: [shop],
        v0: [X, Y, 0, light],
        v1: [turn, lean, roll, 330],
        v2: [pageLight(t), 0, 0, 0.6],
        v3: [4 / 720, 0, 0, 0],
      });
      if (r > 0.004)
        trip.push({
          frag: BLACKHOLE,
          v0: [u, v, r, 4 / 720],
          v1: [lean, roll, T, 3],
          v2: [
            lerp(3.2, 8.2, spring(t - GULP, 0.4, 0.4)) * (1 + 0.1 * osc(h, 0.2, 0.15)) * lerp(1, 0.6, end),
            w,
            lerp(0.6, 1, face),
            0.55,
          ],
          v3: [15, 5, 0.6 * (1 - end), 1],
        });
      trip.push({
        frag: SHAFTS,
        v0: [u, v, 0.2 * w * (1 - end) * (1 + 0.8 * Math.exp(-h / 0.12)), 0.8],
        v1: [0.5, 0.955, 1, t - GULP],
        v2: [1, 1, 1, 9],
        v3: [4 / 720, 0, 0, 0],
      });
      if (h < 0.7)
        trip.push({
          frag: RIPPLE,
          v0: [u, v, 0.024 * big * Math.exp(-h / 0.26) * Math.min(1, h / 0.02), 0.08 + 1.7 * h],
          v1: [0.24, 0.35, 0, 0],
        });
      fx.trip = trip;
    },
    pose(t, c, w) {
      const only = (list) => {
          for (const p of S.plates) if (!list.includes(p)) p.vis = false;
        },
        keep = S.keeping?.tex;
      if (keep === shop) {
        only(front);
        page.pose(t, { running: true });
        return;
      }
      for (const p of front) if (p.vis !== undefined) p.vis = false;
      D.vis = false;
      if (t >= GULP && !keep) {
        only([D]);
        hand(t);
        w.bg = [0, 0, 0, 0];
        const { h, big, turn, light, roll, lean } = state(t);
        D.set({
          t,
          hole: H0,
          home: HOME,
          at: [640, 360],
          s: SMALL,
          white: 0.115 * sstep(t, GULP, GULP + 0.14),
          core: 200 * (1 - sstep(t, GULP, GULP + 0.12)),
          gone: GONE,
          light,
          pull: drag(t),
          twist: 0.5 * spring(t - GULP, 0.5, 0.5),
          reach: 330,
          shake: 5 * Math.exp(-h / 0.12) * big + 1.6 * sstep(t, GULP + 0.2, POP[0]),
          first: GULP + 0.05,
          span: 0.62,
          flight: 0.78,
          turn,
          lean,
          roll,
          wide: 235,
          hold: holds(t),
          burst: burstAt,
          wave: [15 * big * Math.exp(-h / 0.24) * Math.min(1, h / 0.02), 36 + 1370 * h, 216],
        });
        return;
      }

      Object.assign(c, cam(t));
      BURST.forEach((b, i) => {
        c.x += jolt(t, b, i % 2 ? -7 : 7);
        c.y += jolt(t, b + 0.01, -5, 0.09);
      });
      c.y += jolt(t, UP, 11, 0.12);
      c.roll += jolt(t, UP, 0.6, 0.16);
      for (const [x] of RUN) c.y += jolt(t, x + 0.05, 2.5, 0.09);
      for (const x of SAY[3].times.slice(4, 8)) c.y += jolt(t, x, 5, 0.1);
      GROW.forEach((g, i) => {
        c.y += jolt(t, g, -2.2, 0.08);
        c.roll += jolt(t, g, i % 2 ? 0.16 : -0.16, 0.1);
      });
      const jit = Math.floor(t * 24),
        pull = sstep(t, PULL, LOOSE),
        sh = 2.6 * pull + 5 * norm(t, LOOSE, GULP);
      c.x += (hash(jit) - 0.5) * sh;
      c.y += (hash(jit + 500) - 0.5) * sh;
      const lit = 0.5 + 0.5 * sstep(t, UP - 0.1, UP + 0.15),
        dusk = 1 - 0.45 * sstep(t, HUSH, MOUTH),
        dim = lit * dusk,
        Z = c.zoom,
        sx = (x) => 640 + (x - c.x) * Z;

      const u = t - UP,
        runX = runAt(t),
        hop = RUN.reduce((a, [x]) => a + nudge(t - x, 0.09), 0),
        crouch = sstep(t, RUN[2][0] + 0.26, RUN[2][0] + 0.4),
        hill =
          u < 0
            ? (13 * sstep(t, at(0.05), at(0.25)) + 26 * hop) * (1 - 0.8 * crouch) + 46 * E.in(norm(t, UP - 0.09, UP))
            : 0,
        wide = u < 0 ? lerp(58, 40, crouch) : 50;
      const wave = u > 0 ? 19 * Math.exp(-u / 0.2) : 0,
        run = 40 + 820 * u,
        hug = u > 0 ? 6 * (1 + 1.4 * osc(u, 0.24, 0.16)) + GROW.reduce((a, g) => a + 5 * nudge(t - g, 0.05), 0) : 0;
      lower.v0 = [wave, run, 150, 1 - 0.6 * sstep(u, 0, 0.4)];
      lower.more.set([runX, hill, wide, 1.7, sx(FOOT[0]), hug, 62 * Z, 1.6]);
      const win = t >= PULL,
        c0 = { ...c, roll: 0 },
        stick = (x, y) => seen(c0, x, y);
      upper.vis = !win;
      lower.over = !win;
      if (win) {
        const [x, y, m] = stick(640, lower.y + lower.h / 2);
        Object.assign(lower, { x: x - lower.w / 2, y: y - lower.h / 2, s: 1 / m, order: 51 });
        hand(t);
      }
      const lift = (x) =>
        hill / Math.pow(1 + ((x - runX) / wide) ** 2, 1.7) +
        wave *
          Math.cos(((Math.abs(x - 640) - run) / 150) * 6.28318) *
          Math.exp((-Math.abs(Math.abs(x - 640) - run) / 150) * 0.8);
      I.put(t, {
        since: (x) => t - UP - Math.max(0, (Math.abs(x - 640) - 40) / 820),
        lift: (x) =>
          lift(x) +
          (u > 0 ? 9 * nudge(t - UP - Math.max(0, (Math.abs(x - 640) - 40) / 820) - 0.02, 0.09) : 0) +
          BURST.reduce((a, b, i) => a + jolt(t, b + (0.02 * Math.abs(x - 640)) / 400, 4 + 3 * hash(i + x), 0.08), 0),
        at: win ? stick : null,
      });
      bits.forEach((p, i) => {
        let [x, y, rz] = shard(i, t - SHATTER);
        const X = sx(x),
          near = 1 - Math.min(1, Math.abs(x - 640) / 420);
        y -= Math.max(0, lift(X)) / Z;
        rz += (lift(X + 8) - lift(X - 8)) * -3.2;
        if (u > 0) {
          const vy = -(230 + 260 * hash(i + 31)) * (0.45 + near),
            vx = Math.sign(x - 640 || 1) * (60 + 150 * hash(i + 32));
          x += vx * u;
          y += vy * u + 750 * u * u;
          rz += 700 * (hash(i + 33) - 0.5) * u;
        }
        if (u >= 1.5) return;
        Object.assign(p, { vis: true, over: false, x: x - p.w / 2, y: y - p.h / 2, rz });
        if (u > 0) {
          const q = (c.roll * Math.PI) / 180,
            dx = (x - c.x) * Z,
            dy = (y - c.y) * Z;
          Object.assign(p, {
            over: true,
            order: 54,
            s: Z,
            x: 640 + dx * Math.cos(q) + dy * Math.sin(q) - p.w / 2,
            y: 360 + dy * Math.cos(q) - dx * Math.sin(q) - p.h / 2,
            rz: rz - c.roll,
          });
        }
      });

      const t6 = UP + 0.17,
        nods = SAY.flatMap((q) => q.times)
          .filter((x) => t > x && t < x + 0.4)
          .reduce((a, x) => a - 0.05 * wob(t - x, 0.17, 0.08), 0),
        laugh = on(t, LAUGH, HUSH),
        ha = BURST.reduce((a, b) => a + 0.13 * wob(t - b + 0.05, 0.19, 0.11), 0),
        [nk, bend] = joints,
        slip = norm(t, LOOSE, GULP);
      const sq = 1 + (t > t6 ? 0.24 * osc(t - t6, 0.3, 0.2) : 0) + (nods + ha) * (t < HUSH ? 1 : 0);
      W.put(
        FOOT[0] + (laugh ? (hash(Math.floor(t * 20)) - 0.5) * 6 : 0) + (hash(jit + 40) - 0.5) * (3 * pull + 4 * slip),
        FOOT[1],
        {
          neck: nk,
          bend,
          sq: nk > 0 ? 1 : sq,
          swell: 1 + 0.07 * pull + 0.12 * slip,
          two: [0.1 * wob(t - MOUTH - 0.24, 0.3, 0.2), 0],
          petals: 1 - 0.2 * slip,
          dye: ROUND.map((k) => [...SOUL[k], 0.3 * sstep(t, OUT[k], OUT[k] + 0.4)]),
        },
      );

      says.forEach((q, i) => {
        const s = t - q.t + 0.1,
          go = sstep(t, q.end - 0.06, q.end);
        if (s <= 0 || go >= 1) return;
        const by = (17 + q.up) * TK,
          k = spring(s, 0.2, 0.55),
          loud = i === 3 && t > q.times[4],
          jx = loud ? (hash(Math.floor(t * 18)) - 0.5) * 5 : 0,
          jy = loud ? (hash(Math.floor(t * 18) + 90) - 0.5) * 5 : 0;
        Object.assign(q.b, {
          vis: true,
          px: 0,
          py: by,
          s: k * (1 - 0.5 * go) * (loud ? 1 + 0.05 * wob(t - q.times[4], 0.2, 0.15) : 1),
          a: 1 - go,
        });
        if (go <= 0 && s > 0.08) q.w.show(shown(q.shows, t), { dx: jx, dy: jy });
      });

      H.light.v0 = [dim, dim, dim, 0];
      for (const k in H.columns) H.columns[k].v0 = [0.76 * lerp(1, dim, 0.8), 1, 0, 0];
      Object.keys(H.jars).forEach((k) => {
        const b = OUT[k],
          p = H.jars[k],
          top = b !== undefined && t >= b;
        p.v2 = [0, 0, 0, 0.8 * lerp(dim, 1, 0.3 * dusk)];
        if (top) {
          p.clip = [0, p.h * 0.76, p.w, p.h];
          p.x += jolt(t, b, 5, 0.12);
        }
      });
      glass.forEach((p, i) => {
        const b = OUT[KINDS[i]];
        p.vis = t >= b && t < b + 1;
      });

      pool.vis = t >= BURST[0];
      pool.v0 = [DOT, 0.34 * lerp(0.75, 1, dusk), 7, 0];
      pool.more.fill(0);
      ROUND.forEach((k, n) => {
        const b = OUT[k],
          s = t - b;
        if (s < 0 || t >= GULP + 0.02) return;
        const [x0, y0] = soulAt(k),
          [x1, y1] = place(k),
          a = spring(s, 0.62, 0.5),
          av = spring(s + 0.01, 0.62, 0.5) - a,
          land = s - 0.24,
          dx = x1 - x0,
          dy = y1 - y0,
          calm = sstep(s, 0.4, 0.9) * (1 - sstep(t, PULL, PULL + 0.1));
        let x = lerp(x0, x1, a) + 2.4 * calm * Math.sin(t * 1.7 + n),
          y =
            lerp(y0, y1, a) -
            (s < 0.42 ? 52 * Math.sin((Math.PI * s) / 0.42) : 0) +
            3 * calm * Math.sin(t * 2.1 + n * 1.7),
          q = 1 + (land > 0 ? 0.26 * osc(land, 0.27, 0.22) : 0) + 0.03 * calm * Math.sin(t * 5.2 + n * 1.3);
        for (const o of BURST) if (o > b) q += 0.06 * wob(t - o - 0.2, 0.25, 0.18);
        const vx = x - MID[0],
          vy = y - MID[1],
          R0 = Math.hypot(vx, vy),
          A0 = Math.atan2(vy, vx);
        let fear = 0.5 * sstep(t, HUSH, GROW[0]) + 0.5 * sstep(t, MOUTH, MOUTH + 0.2),
          R = R0,
          X = x,
          Y = y,
          dir = Math.atan2(dy, dx),
          vel = Math.hypot(dx, dy) * av * 4.2,
          tip = vel * 0.55,
          tail = -vel * 0.45,
          thin = 0,
          light = lerp(0.8, 1.05, sstep(s, 0, 0.12)),
          size = 1;
        for (const g of GROW) {
          const j = nudge(t - g, 0.06);
          R += 5 * j;
          q += 0.12 * wob(t - g, 0.2, 0.09);
        }
        const d = drawn(n, t),
          d1 = drawn(n, t - 0.006);
        R *= d.r;
        X = MID[0] + Math.cos(A0 + d.a) * R;
        Y = MID[1] + Math.sin(A0 + d.a) * R;
        if (t > PULL) {
          const R1 = R0 * d1.r,
            X1 = MID[0] + Math.cos(A0 + d1.a) * R1,
            Y1 = MID[1] + Math.sin(A0 + d1.a) * R1,
            sp = Math.hypot(X - X1, Y - Y1) / 0.006,
            sl = sstep(d.e, 0.02, 0.2),
            hold = pull * (1 - sl);
          dir = Math.atan2(
            lerp(-Math.sin(A0 + d.a), (Y - Y1) / (sp * 0.006 + 1e-6), sl),
            lerp(-Math.cos(A0 + d.a), (X - X1) / (sp * 0.006 + 1e-6), sl),
          );
          const long = Math.min(74, sp * 0.028) * sl;
          tip = 15 * hold * (1 + 0.14 * Math.sin(t * 70 + n)) + long * 0.5;
          tail = -3 * hold - long * 0.5;
          thin = 0.55 * hold + 0.4 * sl;
          size = 1 - 0.45 * sstep(d.e, 0.8, 1);
          light += 0.3 * pull;
        }
        const tr = 3.4 * fear * (1 + pull);
        X += (hash(jit * 3 + n) - 0.5) * tr;
        Y += (hash(jit * 3 + n + 50) - 0.5) * tr;
        J.set(n, { x: X, y: Y, k: SK, dir, tip, tail, thin, sq: q, size, light });
        pool.more.set([X, Y, 74, spring(s, 0.34, 0.5) * (1 + 0.5 * pull)], n * 4);
      });

      const air = sstep(t, PULL - 0.05, PULL + 0.3);
      wind.vis = air > 0.01;
      wind.v0 = [...MID, 0.9 * air, 620];
      wind.v1 = [DOT, 30, lerp(0.75, 0.42, slip), 0.25];
      wind.v2 = [0.7 + 1.5 * slip, 0, 0, 0];
    },
  };
}
export const O1 = [{ id: 'o1', name: '冷开场 · 小花', t0: FLOWER, t1: END, build }];
