import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { aim } from '../ui/lake.js';
import { souls } from '../ui/souls.js';
import { halves } from '../ui/halves.js';
import { giant, FACE } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { lances, thick } from '../ui/lance.js';
import { shots } from '../ui/shots.js';
import { ray } from '../ui/ray.js';
import { cry } from '../ui/cry.js';
import { bossbar } from '../ui/bossbar.js';
import { text } from '../ui/pix.js';
import { PAUSE as HOLD } from '../ui/light.js';
import { SH, LOW, breath, mix3, FIGHT, place, pt, seen, lifebar, looks, lamps } from './end.js';
import * as RING from './ringed.js';

export const START = 262,
  FROM = 174,
  END = 340,
  when = (s) => bar(START) + s * SIX,
  since = (t) => (t - bar(START)) / SIX;

export const GRINS = 179,
  FOOL = [186, 186, 186, 189, 192, 196, 196.8],
  OPENS = 199.4,
  FIRST = 202.4,
  HALTS = FIRST + 6.965 / SIX,
  FAILS = 352;

const PERIODS = [
    1.05,
    0.9,
    0.78,
    0.68,
    0.58,
    0.48,
    0.4,
    0.33,
    0.27,
    0.22,
    0.18,
    0.15,
    0.13,
    0.115,
    ...Array(7).fill(0.1),
  ],
  KINDS = ['ray', 'vines', 'clap', 'ray', 'vines', 'clap', 'ray', 'vines', 'ray', 'vines'];

export const KILLS = (() => {
  let t = FIRST;
  return PERIODS.map((P, i) => {
    const k = { i, t, load: i ? t - (0.58 * PERIODS[i - 1]) / SIX : OPENS, at: LOW, P, kind: KINDS[i] };
    t += P / SIX;
    return k;
  });
})();
const STORM = KILLS[KINDS.length].load,
  last = (s) => KILLS.findLast((k) => s >= k.t),
  next = (s) => KILLS.find((k) => s < k.t);

const SPARED = HALTS - 0.75,
  dead = (s) => {
    const k = last(s),
      n = next(s);
    return !!k && s < (n ? n.load : SPARED);
  };

export const heart = (s) => {
  const k = 1 - norm(s, FOOL[0] - 5, FOOL[0]),
    b = breath(when(s));
  return [LOW[0] + k * b[0], LOW[1] + k * b[1]];
};

const TV = [632, 4],
  MOUTH = [641, 318, 14],
  level = (d, y) => TV[1] + ((360 - y) * d) / 1559.3,
  LETTERS = [FOOL[0], ...FOOL.slice(3, 6)],
  sum = (L, f) => L.reduce((a, q) => a + f(q), 0);
export const lens = (s) => {
  const n = sum(LETTERS, (q) => E.outs(norm(s, q, q + 1.1))),
    back = E.outs(norm(s, OPENS, OPENS + 2.4)),
    m = sum(KILLS, (k) => (k.i ? E.outs(norm(s, k.t, k.t + Math.min(2, (0.7 * k.P) / SIX))) : 0)) / (KILLS.length - 1),
    away = E.io(norm(s, HALTS + 4.4, RING.DIE[0] + 0.6)),
    near = E.in(norm(s, RING.SHUTS, RING.BLOWN));
  const d = lerp(1949 * 0.894 ** n, lerp(2000 - 330 * m, 2050, away) - 130 * near, back),
    y = lerp(88 + 15.5 * n, lerp(86 - 24 * m, 122, away), back);
  return { eye: [640, level(d, y), d], fov: 26, focus: d };
};

export const HARD = [
  ...LETTERS.map((q, i) => [q, [0.35, 0.35, 0.45, 0.7][i]]),
  [OPENS, 0.7],
  ...KILLS.map((k) => [k.t, lerp(1.25, 0.5, norm(k.i, 0, 14))]),
  [HALTS, 0.8],
  ...RING.STROKES.map(([q, k]) => [q, 0.2 * k]),
  [RING.DIE[0], 0.35],
  [RING.DIE[3], 0.5],
].sort((a, b) => a[0] - b[0]);

const OPEN = 0.36,
  gape = (s) => {
    if (s >= HALTS)
      return Math.max(
        OPEN * (1 - E.soft(norm(s, HALTS + 2, HALTS + 7))),
        OPEN * E.io(norm(s, RING.SHUTS - 1.5, RING.BLOWN - 2)),
        ...RING.STROKES.map(([q, k]) => {
          const v = (s - q) * SIX;
          return v < 0 ? 0 : 0.22 * k * Math.exp(-v / 0.12) * Math.min(1, v / 0.04);
        }),
      );
    if (s >= STORM) return OPEN;
    const k = KILLS.find((q) => q.kind === 'ray' && s >= q.load && s < q.t + (0.62 * q.P) / SIX);
    return k
      ? OPEN *
          E.outs(norm(s, k.load, k.load + Math.min(1.8, 0.8 * (k.t - k.load)))) *
          (1 - E.io(norm(s, k.t + (0.4 * k.P) / SIX, k.t + (0.62 * k.P) / SIX)))
      : 0;
  };

const clapping = (s) => KILLS.find((q) => q.kind === 'clap' && s >= q.load && s < q.t + q.P / SIX),
  claps = (s) => {
    const k = clapping(s);
    if (!k) return 0;
    const v = (s - k.t) * SIX,
      a = E.io(norm(s, k.load, k.t - 1.1));
    return v < 0
      ? -0.22 * a * (1 - E.in(norm(s, k.t - 1.1, k.t))) + E.in(norm(s, k.t - 1.1, k.t))
      : 1 + 0.05 * Math.exp(-v / 0.03) - E.io(norm(v, 0.36 * k.P, 0.8 * k.P));
  };

export const FAN = [-1, 1].flatMap((m) =>
  [
    [51, 126],
    [38, 108],
    [24.5, 84],
    [9, 80],
  ].map(([a, past], j) => ({
    a: (m * (a + (m > 0 ? 1.7 : 0)) * Math.PI) / 180,
    past: past - (m > 0 ? 6 : 0),
    long: [450, 430, 390, 350][j],
    k: j === 2 ? 'a' : 'c',
    i: j + (m > 0 ? 4 : 0),
  })),
);

const rootOf = (o, s, l) => {
  const b = [LOW[0] + o.long * Math.sin(o.a), LOW[1] - o.long * Math.cos(o.a)];
  if (s <= HALTS) return b;
  const was = lens(HALTS);
  return seen(l, place(was, ...b, was.eye[2] + 27));
};

const BACK = -62,
  TOUCH = -9,
  stabs = (s) => {
    const through = (v) => E.out(clamp(v / 0.034)) + 0.06 * Math.exp(-v / 0.05) * Math.sin(v * 70),
      q = { brown: 0, dark: 0 };
    if (s >= HALTS) {
      const v = (s - HALTS) * SIX,
        u = norm(s, RING.LETS, RING.LETS + 3.6);
      return u >= 1
        ? null
        : {
            to: lerp(TOUCH + 4 * Math.exp(-v / 0.05) * Math.cos(v * 40) + 0.6 * Math.sin(v * 31), -520, E.in(u)),
            brown: norm(u, 0, 0.5),
            dark: norm(u, 0.45, 1),
          };
    }
    if (s >= STORM) {
      const n = next(s),
        k = last(s);
      if (s >= SPARED) return { ...q, to: lerp(BACK, TOUCH, E.in(norm(s, SPARED, HALTS))) };
      if (dead(s)) return { ...q, to: through((s - k.t) * SIX) };
      const m = lerp(n.load, n.t, 0.42),
        had = n.i > KINDS.length;
      return {
        ...q,
        to:
          s < m
            ? had
              ? lerp(20, BACK, E.outs(norm(s, n.load, m)))
              : lerp(-300, BACK, E.outs(norm(s, n.load, m)))
            : BACK * (1 - norm(s, m, n.t) ** 1.6),
      };
    }
    const k = KILLS.find((o) => o.kind === 'vines' && s >= o.t - 1.3 && s < o.t + (0.8 * o.P) / SIX);
    if (!k) return null;
    const v = (s - k.t) * SIX,
      u = norm(s, k.t - 1.3, k.t);
    return {
      to: v < 0 ? -470 * (1 - u ** 1.35) : through(v),
      brown: norm(v, 0.3 * k.P, 0.46 * k.P),
      dark: norm(v, 0.46 * k.P, 0.78 * k.P),
    };
  };

const burns = (s) => {
  if (s >= STORM && s < HALTS) return [E.outs(norm(s, STORM, STORM + 0.6)), 1, LOW];
  const k = KILLS.find((q) => q.kind === 'ray' && s >= q.t - 0.45 && s < q.t + (0.48 * q.P) / SIX);
  if (!k) return null;
  const v = (s - k.t) * SIX;
  return [
    E.outs(norm(s, k.t - 0.45, k.t + 0.3)) * (1 - E.in(norm(v, 0.3 * k.P, 0.48 * k.P))),
    E.out(norm(s, k.t - 0.45, k.t)),
    LOW,
  ];
};

const SAYS = RING.DIE[0],
  laughs = (t) => FACE.laugh + 16 + (Math.floor(t * 14) % 3);
const faceAt = (s, t) =>
  s < GRINS
    ? 7 + (s > GRINS - 2 ? 1 : 0)
    : s < OPENS
      ? FACE.troll
      : s < HALTS
        ? laughs(t)
        : s < HALTS + 3.6
          ? FACE.laugh + 16
          : s < SAYS - 0.4
            ? FACE.smile
            : s < RING.LAUGHS
              ? RING.DIE.slice(2, 4).some((q) => s >= q && s < q + 1.6)
                ? FACE.g_evil1
                : FACE.g_evil0
              : laughs(t);

const SPOTS = [
    [44, 644],
    [884, 606],
    [96, 566],
    [860, 524],
    [200, 630],
    [912, 652],
    [60, 610],
    [820, 566],
  ],
  spotOf = (k) => (k < 0 ? 0 : [0, 1, 2, 3, 4, 5, 6, 7, 2, 1, 4, 3, 6, 5, 0, 7, 2, 1, 4, 3, 6, 5][k % 22]);

export async function build(S, own = {}) {
  const [him, deep] = await Promise.all([own.him || giant(S), own.deep || abyss(S)]),
    from = S.plates.length;
  const [vines, tips, pellets, beam, broken, Q] = await Promise.all([
    lances(S, { n: 8, order: 20.5, deep: true }),
    lances(S, { n: 8, order: 39.5 }),
    shots(S, { n: RING.MANY, order: 41 }),
    ray(S, {
      says: ['> ', 'FI', 'LE', ' 3', ' L', 'OA', 'DE', 'D ', 'YO', 'U ', 'ID', 'IO', 'T.'],
      bits: 'FILE3LOADEDYOUIDIOT',
      n: 1,
      crumbs: 1,
      dot: 3,
      order: 27,
    }),
    halves(S, { n: 1, order: 40 }),
    souls(S, { n: 2, order: 50 }),
  ]);
  const [q0, , , q1, q2, q3, q4] = FOOL,
    [d0, , , d1, d2] = RING.DIE,
    says = [
      [FOOL, cry(S, '* You IDIOT.'), 5, 0.6, [q0, q0, q0, q0, q0, q1, q1, q1, q2, q3, q3, q4]],
      [RING.DIE, cry(S, '* Die.'), 6.5, 0.6, [d0, d0, d0, d1, d1, d2]],
    ],
    loaded = SPOTS.map(([x, y]) => text(S, ['FILE 3 LOADED'], { x, y, k: 2.75, over: true, order: 62 })),
    life = lifebar(S),
    boss = own.alone ? null : bossbar(S),
    mine = S.plates.slice(from);
  let tf = 0;
  return {
    him,
    deep,
    mine,
    async dom(t, fx) {
      tf = t;
      const s = since(t),
        l = lens(s),
        here = heart(s),
        blow = HARD.findLast((q) => s >= q[0]) || [-99, 0],
        hit = blow[1] * Math.exp(-((s - blow[0]) * SIX) / 0.1),
        beat = Math.min(1, hit * 1.3),
        a = gape(s),
        c = claps(s),
        { h, look } = looks(...(own.eyes?.(s) || here)),
        stiff = s >= HALTS && s < HALTS + 3.6;
      const how = (g, i, o) => {
        const m = o && o.side ? -1 : 1;
        if (g === 'mon' || g === 'burst') return null;
        if (g === 'jaw') {
          const q = o.n === 'jaw' ? 68 : 60;
          return { dx: -m * q * Math.sin(a), dy: 7 * beat - q * (1 - Math.cos(a)), dr: a + 0.05 * beat };
        }
        if (g === 'arm')
          return {
            dx: m * 112 * c,
            dy: 20 * beat * (1 - Math.abs(c)) - 34 * c,
            dr: -0.08 * beat * (1 - Math.abs(c)) - 0.62 * c,
          };
        if (g === 'maw') return { s: 1 + 0.14 * beat };
        if (g === 'six') return { glow: 0.24 + 0.5 * beat };
        if (g === 'tv' || g === 'screen') return { dy: 7 * beat };
        return {};
      };
      const [P, H] = body(t, {
          how,
          wild: stiff ? 0.5 : 1.2 + 0.9 * beat,
          creep: 1,
          jolt: [(hash(Math.floor(t * 30)) - 0.5) * 9 * hit, 5 * hit],
          look,
          lid: (i) => (!stiff && hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.06 ? 1 : 3),
        }),
        face = own.face?.(s, t) ?? faceAt(s, t),
        L_ = lamps(t, h, {
          hit: Math.min(0.8, hit),
          face,
          late: face,
          bright: 1.1,
          snow:
            0.04 +
            [GRINS, SAYS - 0.4, RING.LAUGHS].reduce(
              (a, q) => a + (s >= q - 0.8 && s < q + 4 ? 1.9 * Math.exp((-Math.max(0, s - q) * SIX) / 0.05) : 0),
              0,
            ),
        });

      const b = burns(s),
        R = [];
      if (b) {
        const w = b[0] * (0.95 + 0.1 * hash(Math.floor(t * 30)));
        R.push({ a: MOUTH, c: mix3(MOUTH, place(l, ...b[2], FIGHT), 1.5), w: [17 * w, 33 * w], to: b[1] });
        L_.front = [...L_.front, [320, 270, 120, 1.5 * b[0], [0.7, 0.86, 1], 210]];
      }
      beam.set(R, [], { time: t });
      const v = stabs(s),
        V = [],
        N = [],
        BEHIND = l.eye[2] + 27;
      if (v)
        for (const o of FAN) {
          const base = rootOf(o, s, l),
            a = Math.atan2(base[0] - LOW[0], LOW[1] - base[1]),
            long = Math.hypot(base[0] - LOW[0], base[1] - LOW[1]),
            end = v.to > 0 ? v.to * o.past : v.to,
            len = long + end;
          if (len < 4) continue;
          const on = (d) => [base[0] - d * Math.sin(a), base[1] + d * Math.cos(a)],
            piece = (d, far, root = far) => ({
              k: o.k,
              a: place(l, ...on(len), far),
              b: place(l, ...on(len - d), root),
              x: [0, (d * 82) / 11.5],
              s: thick(11.5 * pt(far)),
              flip: o.i % 3 ? 1 : -1,
              seed: o.i,
              singed: v.brown,
              bri: 1.08 * (1 - v.dark),
              taper: 1 + (0.55 * d) / 520,
            });
          V.push(piece(len, BEHIND + 0.1 * o.i, BEHIND + 34 * clamp(len / long)));
          const near = Math.min(len, end + 10);
          if (near > 4) N.push(piece(near, FIGHT + 6 + o.i));
        }
      vines.set(V);
      tips.set(N);

      {
        const L = [],
          s2 = s + SH / SIX;
        for (let i = 0; i < RING.MANY; i++) {
          const p = RING.pellet(i, s, here),
            q = RING.pellet(i, s2, here);
          if (!p || p[1] > 800) continue;
          const a = place(l, p[0], p[1], FIGHT - 3),
            b = place(l, q[0], q[1], FIGHT - 3);
          L.push({
            k: 'pellet',
            x: a[0],
            y: a[1],
            z: a[2],
            s: RING.DOT * p[3] * pt(FIGHT - 3),
            r: p[2],
            c: [1, 0.55, 0.92],
            lay: p[4],
            to: [b[0] - a[0], b[1] - a[1], 0, q[2] - p[2]],
          });
        }
        pellets.set(L);
      }
      him.set(P, H, L_);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
      fx.chroma += 0.005 * hit;
      const hold = 1 - norm(s, FROM, FROM + 2.6);
      if (hold > 0) fx.trip = [{ frag: HOLD, v0: [hold, t, 0, 0], v1: [here[0] / 1280, here[1] / 720, 0.055, 0] }];
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        blow = HARD.findLast((q) => s >= q[0]);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      if (blow) c.y += 12 * blow[1] * kick((s - blow[0]) * SIX, 0.18, 0.55);
      him.shut(u);
      vines.shut(u);
      tips.shut(u);
      beam.shut(u);
      pellets.shut(u);
      deep.set({ red: 0.3, at: [640, 560], time: t, breath: 1, stars: 0, rings: 0.3 * t, full: 0.5 });

      for (const [T, o, k, shake, TE] of says) {
        const n = s >= (T === FOOL ? OPENS - 0.6 : RING.BLOWN) ? 0 : TE.filter((q) => s >= q - 1e-6).length,
          v = (s - (T.findLast((q) => s >= q) ?? 0)) * SIX;
        o.show(n, {
          x: T === FOOL ? 640 - (o.w * k) / 2 : 446 - o.w * k,
          y: T === FOOL ? 474 : 552,
          k,
          time: t,
          shake: shake * (0.35 + 1.4 * Math.exp(-v / 0.1)),
        });
      }
      {
        const k = KILLS.findLast((q) => s >= q.load),
          q = s >= SPARED ? [21, SPARED] : k ? [k.i, k.load] : [-1, FROM - 40],
          v = (s - q[1]) * SIX,
          on = s < HALTS + 5;
        loaded.forEach((o, i) =>
          o.show(on && i === spotOf(q[0]) ? 99 : 0, {
            dy: 6 * kick(v, 0.12, 0.3),
            px: SPOTS[i][0] > 640 ? 310 : 0,
            py: 50,
            s: 1 + 0.5 * Math.exp(-(Math.floor(v * 30) / 30) / 0.05),
            a: q[0] < 0 ? 0.6 : 1 - norm(s, HALTS + 1, HALTS + 5),
            v1: v < 0.1 ? [1, 1, 0.02, 1] : [1, 1, 1, 1],
          }),
        );
      }

      const size = 24 * (224 / 256) * 1.14,
        gone = dead(s),
        k0 = last(s),
        n0 = next(s),
        born = (s - (s >= SPARED ? SPARED : n0 ? n0.load : -99)) * SIX;
      Q.set(
        gone || S.keeping
          ? []
          : [
              {
                at: place(l, ...heart(s), FIGHT),
                h: size * pt(FIGHT) * (1 + 0.16 * RING.beaten(s)),
                tile: [0, 0],
                clock: t,
                c: [1, 1, 1],
                lay: s > OPENS + 1 && born < 0.05 ? 1 : 0,
              },
            ],
        c,
      );
      {
        const v = k0 ? (s - k0.t) * SIX : 9,
          w = Math.max(0, v - 0.05);
        broken.set(
          gone && !S.keeping
            ? [
                {
                  at: place(l, ...LOW, FIGHT + 3),
                  h: size * pt(FIGHT + 3),
                  apart: 2.3 * (1 - Math.exp(-w / 0.03)),
                  lean: 0.24 * (1 - Math.exp(-w / 0.05)),
                  bri: 1,
                  c: [1, 1, 1],
                  lay: v < 0.034 ? 1 : 0,
                },
              ]
            : [],
          c,
        );
      }
      {
        const v = k0 ? (s - k0.t) * SIX : 9;
        life.show(
          s >= HALTS ? lerp(1, 2 / 96, norm(s, HALTS, HALTS + 1.2)) : gone ? 1e-3 : 1,
          gone ? v : s >= HALTS ? (s - HALTS) * SIX : 9,
        );
        boss?.show(t);
      }
    },
  };
}
export const F1F = [{ id: 'f1f', name: '终局 · 鞭尸', t0: when(FROM), t1: when(END), build }];
