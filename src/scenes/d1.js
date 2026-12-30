import { E, bar as B, lerp, sstep, norm, hash, last, kick, nudge, spring, rig } from '../engine/anim.js';
import { laugh, NEAR, JAW } from '../ui/laugh.js';
import { shots } from '../ui/shots.js';
import { text, typing, shown, sprite, frame, spread } from '../ui/pix.js';
import { steam } from '../ui/steam.js';
import { his, mark } from '../ui/hand.js';
import { title } from '../ui/window.js';
import { SEEN } from './m1.js';
import { TO, FACE, STROKES } from './o2.js';

const S16 = 0.0789474;

export const CRACK = B(11),
  PART = B(11, 4),
  BURST = B(11, 8),
  OVER = B(12),
  NOBODY = B(13, 1),
  RISE = B(14),
  FULL = B(14, 4),
  TWICE = B(14, 10),
  FOUR = B(15),
  STUCK = B(16),
  LOOSE = B(16, 2),
  DUMB = B(16, 4),
  GONE = B(16, 8),
  CLICK = B(17),
  DARK = 70.25;

export const NIGHTMARE = ['这一切都只是一场噩梦...'],
  NEVER = ['而你永远也', '不会醒来！'],
  WRITES = [typing(NIGHTMARE[0], B(12, 2), S16), typing(NEVER.join(''), B(13, 2), S16)],
  EN = [['This is all just a bad dream...'], ["And you're NEVER", 'waking up!']],
  SHOWS = [NIGHTMARE, NEVER].map((l, i) => spread(EN[i], l, WRITES[i]));

export const MOUTH = [
  [FOUR, 0],
  [B(15, 4), 1],
  [B(15, 6), 0],
  [B(15, 8), 2],
  [B(15, 9), 1],
  [B(15, 10), 3],
  [B(15, 12), 1],
  [B(15, 14), 3],
];
const HITS = [4, 8, 10, 14].map((s) => B(15, s)),
  DIES = [
    [OVER - 0.37, 0.1],
    [OVER - 0.3, 0.22],
    [OVER - 0.22, 0.4],
    [OVER - 0.15, 0.62],
    [OVER - 0.07, 0.84],
    [OVER, 1],
  ];
const SHARDS = [0, 1, 2, 3, 4, 5].map((i) => {
  const a = -Math.PI / 2 + ((i + 0.5) / 6) * 2 * Math.PI + 0.5 * (hash(i + 2) - 0.5),
    v = 330 + 190 * hash(i + 11);
  return { x: v * Math.cos(a), y: v * Math.sin(a) - 240, f: i };
});

const near = (t) =>
  NEAR ** (0.09 * E.io(norm(t, B(13, 2), RISE + 0.1)) + 0.91 * (1 - (1 - norm(t, RISE, FULL)) ** 2.3));
const since = (t, l) => {
  const h = l.findLast((q) => t >= q);
  return h === undefined ? 9 : t - h;
};

const WIN = { x: 640, y: 372, s: 0.72 },
  INSIDE = { x: WIN.x, y: WIN.y, zoom: 1.004 / WIN.s },
  inWin = (x, y) => [WIN.x + (x - 640) * WIN.s, WIN.y + (y - 360) * WIN.s];
const cam = rig([
  [CRACK, INSIDE],
  [BURST + 0.02, { x: 640, y: 362, zoom: 1 }, 0.4, 1],
  [B(12, 6), { x: 652, y: 356, zoom: 1.1 }, 2.2, 2],
  [RISE, INSIDE, 0.13, 1],
  [LOOSE, { x: 640, y: 360, zoom: 1 }, 0.22, 0.72],
  [B(16, 7), { x: 470, y: 330, zoom: 1.36 }, 0.75, 2],
  [CLICK, { x: 452, y: 326, zoom: 1.42 }, 0.2, 1],
]);

async function build(S) {
  const fly = await shots(S, { n: 12, order: 4, clip: [...inWin(0, 0), ...inWin(1280, 720)] }),
    W = await laugh(S, { order: 3 }),
    words = S.add({
      html: '<div style="width:1280px;height:720px"></div>',
      wrap: false,
      w: 1280,
      h: 720,
      k: 0.05,
      px: 0,
      py: 0,
      parent: W.p,
      order: 3.1,
      vis: false,
    });
  const say = EN.map((l) => text(S, l, { x: 373, y: 470, k: 2.5, gap: 10, lead: 22, parent: words, order: 3.2 }));

  const P = await steam(S, {
      order: 1,
      name: 'FLOWEYTALE',
      other: [
        ["You've played for 504 hours", "You've died 1 time"],
        ['Would you recommend this game to other players?', 'Do you want to try again?'],
        ['>No<', '>Yes<'],
        ['>Maybe Later<', '>Yes<'],
      ],
    }),
    F = await mark(S, { ...FACE, ...STROKES, order: 1.015 }),
    Q = his(S, { order: 8 });
  const tb = title(S, 0, 'FLOWEYTALE'),
    bar = sprite(S, tb, { rect: [0, 0, 2560, 80], k: 0.5, y: -40, parent: W.p, order: 3.3, vis: false }),
    veil = S.add({
      html: '<div style="width:1280px;height:720px;background:#fff"></div>',
      wrap: false,
      w: 1280,
      h: 720,
      k: 0.1,
      parent: W.p,
      order: 3.25,
      vis: false,
    });
  const shade = (o) =>
      S.add({
        html: '<div style="position:relative;width:1600px;height:1100px"><div style="position:absolute;left:160px;top:120px;width:1280px;height:760px;box-shadow:0 26px 90px rgba(0,0,0,.8),0 0 3px rgba(0,0,0,.8)"></div></div>',
        wrap: false,
        w: 1600,
        h: 1100,
        k: 0.4,
        x: -160,
        y: -160,
        vis: false,
        ...o,
      }),
    soft = shade({ parent: W.p, order: 2.9 });
  const again = S.add({
      html: '<div style="width:1280px;height:720px;background:#000"></div>',
      wrap: false,
      w: 1280,
      h: 720,
      k: 0.1,
      px: 640,
      py: 360,
      order: 5,
      vis: false,
    }),
    bar2 = sprite(S, tb, { rect: [0, 0, 2560, 80], k: 0.5, y: -40, parent: again, order: 5.1, vis: false }),
    soft2 = shade({ parent: again, order: 4.9 });
  let fs = 0;
  return {
    cuts: [CRACK, RISE, FULL, TWICE, FOUR, STUCK, GONE, CLICK],
    dom(t, fx) {
      const [x, y] = inWin(SEEN[0], SEEN[1]),
        k = SEEN[2] * WIN.s,
        u = Math.floor((t - CRACK) * 15 + 1e-6),
        L = [];
      if (t < PART) {
        const e = t - CRACK,
          q = 0.34 * Math.exp(-e / 0.07) * Math.cos(e * 34),
          j = [hash(u * 3.1) - 0.5, hash(u * 1.7 + 4) - 0.5];
        L.push({ k: 'cracked', x: x + j[0] * k * 0.7, y: y + j[1] * k * 0.7, z: 0, s: k, sx: 1 + q, sy: 1 - q });
      } else if (t < BURST) {
        const a = 1 + 0.4 * Math.floor((t - PART) * 12),
          j = hash(u) - 0.5;
        for (const m of [-1, 1])
          L.push({
            k: m < 0 ? 'left' : 'right',
            x: x + m * a * k + j * 2,
            y: y + (m > 0 ? 0.4 * a * k : 0),
            z: 0,
            s: k,
            r: m * 0.05 * a,
          });
      } else if (t < BURST + 1.4)
        for (const s of SHARDS) {
          const at = (q) => [x + s.x * q * WIN.s, y + (s.y * q + 780 * q * q) * WIN.s, 0],
            e = t - BURST,
            p = at(e),
            n = at(e + 0.0092);
          L.push({
            k: 'shard' + ((Math.floor(e * 11) + s.f) % 4),
            x: p[0],
            y: p[1],
            z: p[2],
            s: k,
            to: [n[0] - p[0], n[1] - p[1], n[2] - p[2], 0],
          });
        }
      fly.set(L);
      fs = Math.floor(t * 24);
      const nasty = sstep(t, B(13, 2), RISE),
        hit = Math.exp(-since(t, [RISE, FULL, TWICE, FOUR, ...HITS]) / 0.07) * (t < STUCK ? 1 : 0);
      fx.vignette = 0.16 + 0.1 * nasty;
      fx.bloom = 0.1;
      fx.chroma += 0.006 * hit + 0.004 * nasty * (t < STUCK ? 1 : 0);
      if (t > RISE - 0.02 && t < FULL + 0.05) fx.least = 14;
      if (t >= BURST - 0.02) P.each((bx, by, i) => [1, t < GONE ? 0 : frame(t + 0.3 * hash(i), 9, 2), 0.95, 0]);
    },
    pose(t, c) {
      const T = Math.min(t, STUCK - 1e-3),
        n = near(T),
        loose = t >= LOOSE;
      Object.assign(c, cam(t));
      fly.shut(0);

      const full = T - FULL,
        times = T < TWICE ? 0 : T < FOUR ? 1 : 2,
        age = T - [FULL, TWICE, FOUR][times],
        hit = since(T, HITS),
        s = Math.max(0, full);
      if (t < GONE + 0.09) {
        W.set({
          near: n,
          eaten: sstep(T, B(13, 7), RISE - 0.06),
          tide: full >= 0 ? -9 : T < RISE ? 99 : W.row(n, lerp(700, -90, norm(T, RISE, FULL))),
          shiver: T < B(13, 13) ? 0 : full < 0 ? 0.03 : [0.085, 0.1, 0.12][times],
          n: t >= STUCK ? 7 : fs,
          times,
          apart: times ? spring(age + 0.012, 0.17, 0.42) : 1,
          run: 1.5 * s + 1.1 * s * s,
          size: full < 0 ? 1 : 1 + (times ? 0.1 : 0.26) * Math.exp(-age / 0.045) * Math.cos(age * 40),
          face: last(MOUTH, T, 0),
          seen: times < 2 ? 0 : norm(age, 0, 0.1),
          k:
            last(
              [
                [FOUR, 0.92],
                [HITS[0], 0.99],
                [HITS[1], 1.05],
                [HITS[2], 1.12],
              ],
              T,
              0.92,
            ) +
            0.07 * Math.exp(-hit / 0.06),
          slip: times === 2 && hit < 0.07 && t < STUCK ? 5 : 0,
          ring: [hit * 190, 0.7 * Math.exp(-hit / 0.13), 5],
          up: [0, 1 - 0.45 * JAW[last(MOUTH, T, 0)] - 2.2 * kick(hit, 0.16, 0.2)],
          light: last(DIES, T, 0) * (t >= STUCK ? 0.62 : full > 0 ? 0.92 : 1),
        });

        const g = norm(t, GONE, GONE + 0.09);
        Object.assign(W.p, { s: WIN.s * (1 - 0.12 * g), x: WIN.x - 640, y: WIN.y - 360, a: 1 - g });
        bar.vis = soft.vis = true;
        bar.a = 1 - g;
        soft.a = 0.9 * (1 - g);
        bar.v0 = [0, t < DUMB ? 0 : 160, 2560, 80];
        if (t >= DUMB) {
          veil.vis = true;
          veil.a = 0.16 * (1 - g);
        }
      }
      if (t >= WRITES[0][0] && t < RISE + 0.05) {
        const [x, y, k] = W.on(n, [0, 0]);
        Object.assign(words, { vis: true, x, y, s: k, a: 1 });
        if (t < NOBODY) say[0].show(shown(SHOWS[0], t));
        else say[1].show(shown(SHOWS[1], t), { a: 1 - norm(t, RISE, RISE + 0.05) });
      }

      if (t < BURST - 0.02) for (const p of [P.root, P.hero, P.go, P.stop, P.task]) p.vis = false;
      else {
        P.pose(t, { running: t < GONE || t >= CLICK, pop: t < GONE ? 9 : t < CLICK ? t - GONE : t - CLICK });
        F.set(9);
        P.hero.v0 = [0, t, 1, 0];
        const press = nudge(t - CLICK + 0.045, 0.045),
          up = t - GONE;
        if (loose)
          Q.set({
            at: TO,
            s: 1.9 * (1 - 0.18 * press),
            form: 1,
            clock: t,
            heat: 0.3 + 0.6 * Math.exp(-Math.max(0, up) / 0.12) + 0.5 * press,
            pull: 3 + 5 * press,
            reach: 16,
          });
        if (t >= CLICK) {
          const v = cam(t),
            e = E.out(norm(t, CLICK - 0.005, CLICK + 0.165));
          Object.assign(again, {
            vis: true,
            x: lerp(TO[0], v.x, e) - 640,
            y: lerp(TO[1], v.y, e) - 360,
            s: lerp(0.03, 1.02 / v.zoom, e),
          });
          bar2.vis = soft2.vis = e < 0.999;
          Q.vis = e < 0.6;
        }
      }
    },
  };
}
export const D1 = [{ id: 'd1', name: '假 GAME OVER · 哈哈哈哈 · 闪退 · 又自己打开', t0: CRACK, t1: DARK, build }];
