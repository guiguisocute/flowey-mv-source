import { E, bar as B, clamp, lerp, norm, hash, last, kick, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots } from '../ui/shots.js';
import { text, shown, spread, over } from '../ui/pix.js';
import { at, LIFESIZE } from './m1.js';
import { DARK } from './d1.js';

export const TITTER = { s: '* 嘻嘻嘻。', t: [B(17, 3), B(17, 3), B(17, 4), B(17, 6), B(17, 8), B(17, 9)] },
  ASK = {
    s: ['* ...只杀你一次', '  就满足了吗？'],
    t: [12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 21, 21, 21, 22, 23, 24, 25, 26].map((n) => B(17, n)),
  };
export const HEE = {
    s: '* Hee hee hee.',
    t: [
      TITTER.t[0],
      TITTER.t[1],
      ...[2, 3, 4].flatMap((n) => over(n > 2 ? ' hee' : 'Hee', [TITTER.t[n]], TITTER.t[n] + 0.1)),
      TITTER.t[5],
    ],
  },
  ONCE = { s: ['* Me? Satisfied...', '  ...killing you only ONE time?'] };
ONCE.t = spread(ONCE.s, ASK.s, ASK.t);

export const WIPE = B(17, 11),
  TWO = [
    [B(17, 13), 0.1],
    [B(17, 15), 0.22],
    [B(18, 1), 0.38],
  ],
  OTHERS = B(18, 9),
  FOUND = B(18, 13),
  BACK = B(19),
  SAVED3 = B(19, 4),
  END = B(20);
const HIT = [0, 4, 8, 10, 12, 14].map((s) => B(19, s)),
  AT = [272, 218],
  K = 2.5,
  GAP = 10,
  LEAD = 22;

const pen = (t) => {
  const n = shown(ONCE.t, t);
  let i = 0,
    x = AT[0],
    y = AT[1] + 20;
  for (const l of ONCE.s) {
    x = AT[0];
    for (const c of l) {
      if (++i >= n) return [x, y];
      x += (c.charCodeAt(0) < 127 ? 8 : 16 + GAP) * K;
    }
    y += LEAD * K;
  }
  return [x, y];
};

export const WAKES = EYES.map(
  ([x, y], i) => OTHERS + 0.26 * clamp(Math.hypot(x - 320, y - 120) / 420) + 0.05 * hash(i * 3.3),
);

const cam = rig([
  [DARK, { x: 641, y: 77, z: 0, zoom: 1.72 }],
  [B(17, 12), { y: 54, zoom: 1.22 }, 2.1, 2],
  [BACK - 0.001, { x: 637, y: 40, zoom: 2.7, roll: -4 }, 0.03, 1],
  [BACK + 0.13, { x: 640, y: 350, zoom: 0.73, roll: 0 }, 0.3, 0.6],
  [B(19, 7), { y: 344, zoom: 0.8 }, 1.1, 2],
]);

async function build(S) {
  const him = await giant(S),
    deep = abyss(S),
    fly = await shots(S, { n: 4 }),
    glass = { k: K, order: 62, over: true },
    one = text(S, [HEE.s], { x: AT[0], y: AT[1], gap: GAP, ...glass }),
    two = text(S, ONCE.s, { x: AT[0], y: AT[1], gap: GAP, lead: LEAD, ...glass });
  const plain = (o) =>
      S.add({
        frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
        order: 60,
        over: true,
        vis: false,
        x: 592,
        y: 672,
        w: 96,
        h: 26,
        ...o,
      }),
    life = plain({ v0: [1, 1, 0.02, 0] }),
    saved = text(S, ['FILE 3 SAVED'], { x: 44, y: 644, color: [1, 1, 0.02], ...glass, k: 2.75 });
  let st = null;
  return {
    cuts: [BACK],
    dom(t, fx) {
      const lit = t >= BACK,
        i = HIT.findLastIndex((h) => t >= h),
        beat = i < 0 ? 9 : t - HIT[i],
        hard = lit ? Math.exp(-(t - BACK) / 0.13) : 0,
        drum = Math.exp(-beat / 0.075),
        c = cam(t),
        see = (x, y) => [640 + (x * 2 - c.x) * c.zoom, 360 + (y * 2 - 120 - c.y) * c.zoom];
      st = { lit, hard, drum, beat };
      const glow = last(TWO, t, 0),
        found = t >= FOUND,
        look = (g, k, you) => {
          if (you || (found && !lit)) return [0, 0];
          const [ex, ey] = g === 'eye' ? [k ? 447 : 194, 131] : g === 'flip' ? [k ? 381 : 260, 196] : EYES[k];
          if (lit) {
            const id = g === 'eye' ? 40 + k : k,
              a = hash(Math.floor(t * (5 + 5 * hash(id)) + 9 * hash(id + 3)) * 5.7 + id) * 6.283;
            return g === 'eye'
              ? [10 * Math.cos(a), 6 * Math.sin(a)]
              : g === 'flip'
                ? [5 * Math.cos(a), 7 * Math.sin(a)]
                : [27 * Math.cos(a), 12 * Math.sin(a)];
          }
          const [sx, sy] = see(ex, ey),
            [px, py] = pen(t),
            a = Math.atan2(py - sy, px - sx);
          if (g === 'eyes') {
            const w = a - (EYES[k][4] * Math.PI) / 180;
            return [24 * Math.cos(w), 12 * Math.sin(w)];
          }
          return g === 'eye' ? [22 * Math.cos(a), 11 * Math.sin(a)] : [5 * Math.cos(a), 7 * Math.sin(a)];
        };
      const how = (g, k, p) => {
        if (g === 'mon' || g === 'burst') return null;
        const m = p && p.side ? 1 : -1;
        if (!lit) {
          if (g === 'eye')
            return glow ? { own: glow * (p.n === 'lashl' ? 0.35 : 1), s: p.n === 'pupl' && found ? 0.62 : 1 } : null;
          if (g === 'eyes') return t >= WAKES[k] ? { own: 0.34, pupil: found ? 0.7 : 1 } : null;
          return null;
        }
        if (g === 'jaw') return { dx: m * (6 - 16 * drum) };
        if (g === 'arm') return { dy: 30 * hard - 14 * drum, dr: -0.12 * drum };
        if (g === 'maw') return { s: 1 + 0.18 * drum };
        if (g === 'thorn') return { dr: 0.08 * drum, bend: 0.0005 * drum };
        if (g === 'six') return { glow: 0.2 + 0.5 * drum };
        return {};
      };
      const shake =
        lit && beat < 0.2
          ? [
              (hash(Math.floor(t * 30)) - 0.5) * 11 * (1 - beat / 0.2) * (i ? 0.6 : 1.4),
              (hash(Math.floor(t * 30) + 9) - 0.5) * 11 * (1 - beat / 0.2) * (i ? 0.6 : 1.4),
            ]
          : [0, 0];
      const [parts, hoses] = body(t, {
        how,
        wild: lit ? 1.5 + 1.2 * drum : 0.12,
        jolt: shake,
        look,
        lid: (k, you) =>
          you
            ? 3
            : lit
              ? hash(Math.floor(t * 9) * 1.7 + k * 5.1) < 0.08
                ? 1
                : 3
              : t < WAKES[k] + 0.045
                ? 1
                : t < WAKES[k] + 0.09
                  ? 2
                  : 3,
      });
      const pic = PIC.laugh + (drum > 0.45 ? [19, 18, 19, 23, 18, 19][Math.max(0, i)] : 16);
      him.set(
        parts,
        hoses,
        lit
          ? {
              lamp: [318, 84, 190, (1.5 + 0.9 * drum + 1.5 * hard) * (0.9 + 0.2 * hash(Math.floor(t * 22)))],
              colour: [0.84, 0.93, 1],
              reach: 330,
              red: [320, 200, 0.42 + 0.5 * hard, 460],
              face: pic,
              late: pic,
              bright: 0.92,
              snow: 0.03,
              torn: 6 * hard,
              clock: t,
              depth: 640,
              all: 0.022,
            }
          : { lamp: [320, 84, 90, 0], red: [320, 240, 0, 300], face: 0, bright: 0, clock: t, depth: 640 },
      );
      const e = t - SAVED3;
      fly.set(
        e >= 0
          ? [
              (() => {
                const q = 0.42 * Math.exp(-e / 0.1) * Math.cos(e * 30),
                  off = norm(t, B(19, 9), B(19, 11)),
                  y = lerp(330, 400, E.in(norm(e, 0, 0.05))) - 12 * off,
                  p = at(320 - 26 * off, y);
                return {
                  k: 'heart',
                  x: p[0],
                  y: p[1],
                  z: p[2],
                  s: LIFESIZE,
                  sx: 1 + (e > 0.05 ? 0.6 * q : -0.12),
                  sy: 1 - (e > 0.05 ? 0.8 * q : -0.2),
                };
              })(),
            ]
          : [],
      );
      fx.vignette = 0.26;
      fx.bloom = 0.13;
      fx.chroma += 0.01 * hard;
      if (hard > 0.5) fx.least = 14;
    },
    pose(t, c) {
      const s = st,
        q = cam(t);
      Object.assign(c, q);
      if (s.lit) {
        c.y += (12 * kick(t - BACK, 0.14, 0.2) + 4 * kick(s.beat, 0.12, 0.2)) / q.zoom ** 0.6;
        c.roll += 1.3 * kick(t - BACK, 0.17, 0.16);
        c.x += (5 * wander(t * 1.3, 3)) / q.zoom;
        c.y += (4 * wander(t * 1.1, 8)) / q.zoom;
      }
      him.shut(0);
      fly.shut(0);
      deep.set({
        red: s.lit ? 0.24 + 0.34 * s.hard + 0.1 * s.drum : 0,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      if (!s.lit) for (const p of him.all) p.vis = t >= TWO[0][0];
      if (t < WIPE) one.show(shown(HEE.t, t));
      else if (t < BACK) two.show(shown(ONCE.t, t));
      const w = norm(t, SAVED3, SAVED3 + 0.09),
        e = Math.round(w * 4) / 4;
      life.vis = e > 0;
      if (e > 0) life.clip = [48 - 48 * e, 0, 48 + 48 * e, 26];
      saved.show(t >= SAVED3 ? 99 : 0, { dy: -7 * kick(t - SAVED3, 0.16, 0.3) });
    },
  };
}
export const D2 = [{ id: 'd2', name: '黑屏里的眼睛 · 档案 3 已保存', t0: DARK, t1: END, build }];
