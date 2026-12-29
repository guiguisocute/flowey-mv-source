import { E, clamp, lerp, sstep, norm, hash, last, kick, rig, round } from '../engine/anim.js';
import { SOUL } from '../ui/pix.js';
import { ROUND } from '../ui/light.js';
import { giant } from '../ui/giant.js';
import { frame, SIXFOLD, EYES, drawing } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { CLAWS, CAM, FLAT, END as FROM } from './o5.js';

const at = (r, b) => round(r, b);
export const TO = round(8),
  BLOWS = [5, 6, 7].flatMap((r) => [0, 1, 2].map((b) => at(r, b)));

export const GULP = [0, 1, 2, 3, 4, 5].map((i) => at(6, 0) - 0.37 * (5 - i));
const LEN = SIXFOLD.map(({ p }) => {
  let l = 0,
    o = p[0];
  for (let i = 1; i <= 40; i++) {
    const u = i / 40,
      v = 1 - u,
      q = [0, 1, 2].map(
        (k) => p[0][k] * v * v * v + 3 * p[1][k] * v * v * u + 3 * p[2][k] * v * u * u + p[3][k] * u * u * u,
      );
    l += Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]);
    o = q;
  }
  return l;
});

const RAM = [2, 1, 0, 0, 1, 2];

const slam = (q, s, T = 0.085) => {
  const u = (q - s) / T + 1;
  if (u < 0) return null;
  if (u < 1) return 1 - u * u * (1.6 - 0.6 * u);
  const v = q - s;
  return -0.1 * Math.exp(-v / 0.055) * Math.sin(v * 38);
};

const jerks = (t, a, b, n) => Math.floor(E.out(norm(t, a, b)) * n + 1e-6) / n;

const cam = rig([
  [FROM, { ...CAM, yaw: 0, pitch: 0 }],
  [at(5, 0), { ...CAM, y: 26, zoom: 1.24 }, 0.12, 0.6],
  [at(5, 1), { x: 640, y: 30, zoom: 1.1 }, 0.12, 0.6],
  [at(5, 2), { x: 640, y: 34, zoom: 0.98 }, 0.12, 0.6],
  [at(5, 3), { x: 640, y: 40, zoom: 1.12, yaw: 3 }, 2.2, 2],
  [at(6, 0), { x: 640, y: 90, zoom: 0.86, yaw: 0 }, 0.13, 0.6],
  [at(6, 1), { x: 640, y: 170, zoom: 0.72 }, 0.14, 0.6],
  [at(6, 2), { x: 640, y: 150, zoom: 0.8 }, 0.14, 0.6],

  [at(6, 2) + 0.62, { x: 330, y: 548, zoom: 2.6, yaw: 9, pitch: -4, roll: -6 }, 0.62, 0.9],
  [at(6, 3) + 0.72, { x: 170, y: 124, zoom: 2.3, yaw: -8, pitch: 3, roll: 5 }, 0.62, 0.9],
  [at(6, 3) + 1.52, { x: 388, y: 142, zoom: 4.4, yaw: 0, pitch: 0, roll: 0 }, 0.72, 1],
  [at(7, 0), { x: 388, y: 142, zoom: 4.9 }, 0.12, 0.5],
  [at(7, 1), { x: 640, y: 214, zoom: 1.45 }, 0.15, 0.7],
  [at(7, 2), { x: 640, y: 236, zoom: 0.43 }, 0.24, 0.8],
  [at(7, 3), { x: 640, y: 136, zoom: 0.62, yaw: -4, pitch: 2 }, 2.4, 2],
]);
const drift = (t, c) => {
  const u = t - at(7, 3);
  c.yaw = (c.yaw || 0) + 1.6 * Math.sin(t * 0.8);
  c.pitch = (c.pitch || 0) + 1.2 * Math.sin(t * 0.63 + 1);
  if (u > 0) c.roll = (c.roll || 0) + 1.4 * Math.sin(u * 0.9) * sstep(u, 0, 1);
  return c;
};

export const LAST = drift(TO, { ...cam(TO) });

const NEAR = [
  [at(6, 2) + 0.6, at(6, 3) + 0.86, 0, 206, 262, 74, 25],
  [at(6, 2) + 0.6, at(6, 3) + 0.86, 1, 246, 330, 60, 9],
  [at(6, 3) + 0.72, at(6, 3) + 1.72, 2, 60, 10, 130, 26],
  [at(6, 3) + 0.72, at(6, 3) + 1.72, 1, 190, 150, 120, 6],
];

const FOUND = at(7, 0) + 0.42;

const YOU = EYES.findIndex((e) => e[5]),
  opens = (i) => at(7, 2) + (i === YOU ? -0.02 : 0.03 + 0.5 * hash(i * 3.3) ** 2);
export const OPENED = EYES.map((_, i) => opens(i));

const GO = at(7, 3) + 0.12,
  TURN = TO - 1.0,
  OUT = GO + 0.62;

const HEADS = [
    7, 7, 7, 8, 8, 8, 6, 5, 5, 5, 5, 12, 11, 10, 10, 10, 10, 27, 26, 26, 28, 28, 28, 28, 29, 30, 30, 30, 30, 30, 31, 31,
    31, 4, 3, 2, 1, 1, 1,
  ],
  WIDE = [18, 19, 33];

async function build(S) {
  const him = await giant(S),
    deep = abyss(S);
  let st = null,
    tf = 0;
  const state = (t) => {
    const n = BLOWS.findLastIndex((b) => t >= b),
      h = t - BLOWS[Math.max(0, n)],
      hard = Math.exp(-h / 0.12),
      g = GULP.findLastIndex((s) => t >= s),
      since = g < 0 ? 9 : t - GULP[g],
      gulp = Math.exp(-since / 0.1),
      r = n < 3 ? 5 : n < 6 ? 6 : 7;
    const mouth = (g >= 0 && since < 0.16) || GULP.some((s) => t > s - 0.06 && t < s) || h < 0.14,
      k = Math.floor((t - FROM) * 9),
      pic = mouth ? WIDE[(n + Math.max(0, g)) % 3] : HEADS[k % HEADS.length],
      shake =
        h < 0.22
          ? [
              (hash(Math.floor(t * 30)) - 0.5) * 9 * (1 - h / 0.22),
              (hash(Math.floor(t * 30) + 9) - 0.5) * 9 * (1 - h / 0.22),
            ]
          : [0, 0];
    const night = last(
      [
        [0, 0],
        [GO, 0.55],
        [GO + 0.07, 0.15],
        [GO + 0.23, 0.8],
        [GO + 0.3, 0.45],
        [GO + 0.42, 0.92],
        [GO + 0.47, 0.7],
        [GO + 0.62, 1],
      ],
      t,
      0,
    );
    return { n, h, hard, g, since, gulp, r, mouth, pic, shake, night };
  };

  const how =
    (t, s) =>
    (g, i, p, q = t) => {
      const m = p && p.side ? 1 : -1,
        out = (a) => (a === null ? null : a),
        b5 = [0, 1, 2].map((b) => at(5, b)),
        swell = (x) =>
          1 +
          0.1 * E.in(norm(t, x - 0.1, x)) * (t < x ? 1 : 0) +
          (t > x ? 0.13 * Math.exp(-(t - x) / 0.09) * Math.cos((t - x) * 34) : 0),
        sw = b5.reduce((a, x) => a * swell(x), 1) * (1 + 0.05 * s.gulp);
      switch (g) {
        case 'mon':
          return t < b5[0] ? { s: sw } : null;
        case 'burst':
          return t >= b5[0] && t < b5[2]
            ? { s: sw * (t < b5[1] ? 1 : 1.05), tint: t < b5[1] ? [1, 1, 1] : [1.25, 0.86, 0.62] }
            : null;
        case 'tv':
          return t >= b5[2] ? { s: sw } : null;
        case 'screen':
          return t < b5[0]
            ? { ...FLAT, s: FLAT.s * sw }
            : t < b5[2]
              ? { w: 115, h: 71, s: 1.387 * sw * (t < b5[1] ? 1 : 1.05), square: 7, pic: 0.98 }
              : { s: sw, square: 5, pic: 1 };
        case 'six': {
          const k = p.soul,
            x = b5[RAM[k]],
            a = E.in(norm(q, x - 0.13, x));
          if (a <= 0) return null;
          const u = norm(t, GULP[k] - 0.62, GULP[k]),
            run = u > 0 && u < 1;
          return {
            a,
            gulp: run ? LEN[k] * lerp(0.22, 1, u ** 1.25) : -1,
            glow: run
              ? 1
              : t >= GULP[k]
                ? 0.2 + 0.5 * Math.exp(-(t - GULP[k]) / 0.5) + 0.1 * Math.sin(t * 5 + k * 2)
                : 0,
          };
        }
        case 'arm': {
          const x = at(6, 1),
            a = slam(q, x);
          if (t < at(6, 0)) return CLAWS(g, i, p, 1 - 1.3 * jerks(t, at(5, 1), at(5, 3), 6));
          if (a === null) return null;
          const bare = 1 - E.out(norm(q, at(6, 2), at(6, 2) + 0.12));
          return { dy: -520 * a - 30 * bare, dx: m * 40 * a, dz: -52 * bare, dr: -0.25 * a };
        }
        case 'bark':
          return t < at(7, 2) - 0.4 ? CLAWS(g, i, p, 1) : {};
        case 'stalk': {
          const a = slam(q, at(6, 0));
          return out(a) && { dx: m * 460 * a, dr: 0.12 * a };
        }
        case 'pipe': {
          const a = slam(q, at(6, 0), 0.12);
          return a === null ? null : p.p ? { dy: -340 * a } : { dy: -340 * a, dx: m * 40 * a };
        }
        case 'flesh':
        case 'jaw': {
          const a = slam(q, at(6, 2));
          if (a === null) return null;
          const bite =
            g === 'jaw' ? m * (t < at(6, 2) + 0.07 ? -9 : 5 * ((drawing(t, 7, 3) * 7) % 5 < 1 ? -1 : 0.6)) : 0;
          return { dy: -210 * a, dz: -30 * a, dx: bite };
        }
        case 'socket': {
          const a = slam(q, at(6, 2) + 0.02);
          return a === null ? null : { dy: -210 * a, s: 1 - 0.3 * clamp(a) };
        }
        case 'loops': {
          const a = slam(q, at(6, 2) + 0.03 * (i % 6), 0.1);
          return a === null ? null : { a: clamp(1 - a), dy: -60 * a };
        }
        case 'vines': {
          const a = slam(q, at(6, 2), 0.12);
          return a === null ? null : { dy: -260 * a, dr: 0.3 * a };
        }
        case 'arum': {
          const a = jerks(t, at(6, 3) - 0.3, at(6, 3) + 0.9, 7);
          return a <= 0 ? null : { s: 0.25 + 0.75 * a, dy: 30 * (1 - a) };
        }
        case 'maw': {
          const o = p.y < 200 ? 0.5 : -0.06,
            a = jerks(t, at(6, 3) + o, at(6, 3) + o + (p.y < 200 ? 1.1 : 0.8), 8);
          return a <= 0 ? null : { s: 0.3 + 0.7 * a, dr: 0.9 * (1 - a), dx: m * 60 * (1 - a) };
        }
        case 'thorn': {
          const a =
            p.y < 0 ? jerks(t, at(6, 3) + 0.8, at(6, 3) + 1.62, 9) : jerks(t, at(6, 3) + 0.2, at(6, 3) + 2.1, 12);
          return a <= 0 ? null : { dx: m * 420 * (1 - a), bend: 0.0028 * (1 - a), dr: -0.4 * (1 - a) };
        }
        case 'tails': {
          const a = jerks(t, at(6, 3) + 0.1 * (i % 8), at(6, 3) + 1.4 + 0.1 * (i % 8), 9);
          return a <= 0 ? null : { a };
        }
        case 'dodder': {
          const a = jerks(t, at(6, 3) + 0.12 * (i % 14), at(6, 3) + 1.5 + 0.07 * (i % 14), 14);
          return a <= 0 ? null : { a };
        }
        case 'eye': {
          const x = at(7, 0);
          if (t < x - 0.02) return null;
          const a = 1 - jerks(t, x - 0.02, x + 0.09, 3);
          return {
            rx: 1.45 * a,
            s:
              (1 + 0.12 * Math.exp(-(t - x) / 0.1)) *
              (p.n === 'pupl' && t < at(7, 1) ? (t < FOUND ? 1.12 : t < FOUND + 0.07 ? 0.8 : 0.56) : 1),
            own: s.night * (p.n === 'lashl' ? 0.09 : 0.62),
          };
        }
        case 'flip': {
          const x = at(7, 1);
          if (t < x - 0.02) return null;
          const a = 1 - jerks(t, x - 0.02, x + 0.09, 3);
          return {
            ry: 1.45 * a,
            s: 1 + 0.12 * Math.exp(-(t - x) / 0.1),
            own: s.night * (p.n === 'holder' || p.n === 'pit' ? 0.09 : 0.62),
          };
        }
        case 'eyes': {
          const you = i === YOU,
            x = opens(i);
          return t < at(7, 2) - 0.6
            ? null
            : { own: Math.max(t > x ? 0.75 * Math.exp(-(t - x) / 0.35) : 0, (you ? 0.86 : 0.58) * s.night) };
        }
        case 'trunk':
        case 'roots':
          return t < at(6, 0) ? null : {};
        default:
          return {};
      }
    };
  return {
    cuts: [...BLOWS, ...GULP],
    dom(t, fx) {
      tf = t;
      const s = (st = state(t)),
        flick = 0.86 + 0.28 * hash(Math.floor(t * 22)),
        c5 = at(5, 0),
        all = at(7, 2),
        late = t < FROM + 0.4 ? s.pic : HEADS[Math.max(0, Math.floor((t - FROM - 0.034) * 9)) % HEADS.length],
        soul = s.since < 0.34 && s.g < 6 ? SOUL[ROUND[s.g]] : null,
        w = soul ? E.out(1 - s.since / 0.34) : 0,
        white = [0.8, 0.92, 1];

      const look = (g, i, you) => {
        if (you) return [0, 0];
        if (g === 'eye' && !i && t < at(7, 1)) return t < FOUND ? [9, -4] : [0, 0];
        const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          turned = t > TURN + 0.055 * ((((ex * 0.37 + ey * 1.3 + i * 5) % 13) + 13) % 13);
        if (turned) {
          const a = Math.atan2(84 - ey, 318 - ex);
          return g === 'eye'
            ? [10 * Math.cos(a), 6 * Math.sin(a)]
            : g === 'flip'
              ? [5 * Math.cos(a), 7 * Math.sin(a)]
              : [28 * Math.cos(a - (EYES[i][4] * Math.PI) / 180), 13 * Math.sin(a - (EYES[i][4] * Math.PI) / 180)];
        }
        const id = g === 'eye' ? 40 + i : g === 'flip' ? 50 + i : i,
          T = 0.5 + 0.9 * hash(id * 3.1 + 1),
          k = Math.floor(t / T + hash(id) * 7),
          a = hash(k * 5.7 + id) * 6.283,
          d = hash(k * 2.3 + id * 1.9) > 0.25 ? 1 : 0;
        return g === 'eye'
          ? [9 * Math.cos(a) * d, 5 * Math.sin(a) * d]
          : g === 'flip'
            ? [4 * Math.cos(a) * d, 7 * Math.sin(a) * d]
            : [26 * Math.cos(a) * d, 11 * Math.sin(a) * d];
      };
      const lid = (i, you) => {
        const u = t - opens(i);
        if (u < 0) return 0;
        const open = Math.min(3, 1 + Math.floor(u / (you ? 0.04 : 0.09)));
        if (you) return 3;
        const B = 1.7 + 2.2 * hash(i + 33),
          v = (t / B + hash(i * 7.7)) % 1;
        return u > 0.6 && v < 0.05 ? (v < 0.015 || v > 0.035 ? 1 : 0) : open;
      };
      const [parts, hoses] = frame(t, {
        how: how(t, s),
        wild: t < at(6, 0) ? 0.6 : t > at(7, 0) - 0.4 && t < at(7, 1) ? 0.55 + 0.5 * s.hard : 1.15 + 1.4 * s.hard,
        jolt: s.shake,
        look,
        lid,
      });
      const reach =
          t < at(6, 0)
            ? lerp(70, 120, sstep(t, c5, at(5, 3)))
            : t < at(7, 0)
              ? 165
              : t < all
                ? 185
                : lerp(185, 330, E.out(norm(t, all, all + 0.25))),
        power =
          (t < at(6, 0) ? 0.8 : t < at(7, 0) ? 1.35 : t < all ? 1.6 : 2.0) *
            (0.72 + 0.28 * flick) *
            (1 + 1.1 * s.hard) *
            (1 - s.night) +
          0.9 * w;
      const souls = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ];
      for (const [a, b, k, x, y, z, v] of NEAR) {
        const u = Math.min(sstep(t, a, a + 0.25), 1 - sstep(t, b - 0.2, b)) * (0.75 + 0.25 * Math.sin(t * 9 + k * 2));
        if (v * u > souls[k][3]) souls[k] = [x, y, z, v * u];
      }
      him.set(parts, hoses, {
        souls,
        lamp: [318, 84, t < at(6, 0) ? 100 : 125, power],
        colour: white.map((v, k) => lerp(v, soul ? Math.max(0.06, soul[k]) : v, w)),
        reach,
        red: [320, 200, t < at(6, 0) ? 0.25 + 0.7 * s.hard : (0.55 + 0.7 * s.hard) * (1 - 0.7 * s.night), 460],
        face: s.pic,
        late,
        bright: t > OUT ? 0.05 : (0.95 + 0.25 * s.hard + 0.3 * w) * (1 - 0.72 * s.night),
        snow: t > OUT ? 1 : 0.05 + 0.3 * s.night + 0.5 * s.hard + (hash(Math.floor(t * 7) + 3) > 0.86 ? 0.35 : 0),
        hold: hash(Math.floor(t * 9) + 70) > 0.9 ? 0.12 : 0,
        torn: 1.2 + 9 * s.hard,
        clock: t,
        depth: t < at(7, 0) ? 420 : 640,
      });
      fx.vignette = 0.26;
      fx.bloom = 0.16;
      fx.chroma += 0.01 * Math.exp(-s.h / 0.06);
      if (s.h < 0.05) fx.least = 16;
    },
    pose(t, c) {
      const s = st,
        q = cam(t);
      Object.assign(c, q);
      c.y += (15 * kick(s.h, 0.12, 0.17)) / c.zoom ** 0.5;
      c.roll += (s.n % 2 ? 1 : -1) * 1.3 * kick(s.h, 0.16, 0.16);
      if (s.g >= 0 && s.since < 0.5) {
        const [a, b] = SIXFOLD[s.g].p[3];
        c.x += (318 - a) * 0.12 * kick(s.since, 0.12, 0.12);
        c.y += (62 - b) * 0.12 * kick(s.since, 0.12, 0.12);
      }
      drift(t, c);
      him.shut(clamp((t - tf) / 0.0092 + 0.5));
      deep.set({
        red: ((t < at(6, 0) ? 0.1 : 0.3) + 0.62 * s.hard) * (1 - 0.8 * s.night),
        at: [640, t < at(7, 2) ? 330 : lerp(330, 640, E.out(norm(t, at(7, 2), at(7, 2) + 0.3)))],
        time: t,
        breath: 1,
        stars: t < at(7, 2) ? 0.9 : 0,
        rings: 0.25 * t,
        full: t < at(6, 0) ? 1 : 0.5,
      });
    },
  };
}
export const O6 = [{ id: 'o6', name: '显示器长成了头 · 身体 · 眼睛', t0: FROM, t1: TO, build }];
