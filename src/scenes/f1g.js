import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { bossbar } from '../ui/bossbar.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { giant, FACE, sweats, stares, screams } from '../ui/giant.js';
import { abyss } from '../ui/abyss.js';
import { pane } from '../ui/pane.js';
import { knocks } from '../ui/knocks.js';
import { friends } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { beams, finder, rating } from '../ui/neo.js';
import { vox, on } from '../ui/vox3.js';
import { cones, ribbons, PINK } from '../ui/show.js';
import { text } from '../ui/pix.js';
import { qmul, qx, qz } from '../ui/voxel.js';
import * as TIED from './f1d.js';
import * as WAS from './f1f.js';
import { CUT } from './ringed.js';
import * as MTT from './mtt.js';
import {
  SH,
  HOME,
  LOW,
  stays,
  mix3,
  add,
  FIGHT,
  BOXED,
  place,
  pt,
  seen,
  shift,
  petal,
  WHITE,
  ink,
  colour,
  written,
  lifebar,
} from './end.js';

export const START = 262,
  FROM = 340,
  END = 368,
  when = (s) => bar(START) + s * SIX,
  since = (t) => (t - bar(START)) / SIX;

export const CRACKS = [340, 342, 344, 348],
  FAILS = WAS.FAILS,
  LIGHTS = [360, 362, 364, 366],
  NEAR = 1.5;

export const inner = (s) => 200 + s - FAILS;

const FREE = stays([[FAILS + 0.8, HOME]], when, LOW);
export const heart = (s) => (s < FAILS ? WAS.heart(s) : FREE(s)),
  spin = (s) => TIED.spin(s + TIED.END);

export const HOMES = [
  [5, 354.4],
  [2, 355.8],
  [0, 357.2],
];
export const lens = (s) => (s < FAILS ? WAS.lens(s) : MTT.view(s - END));

const FLIES = 2.2,
  petalAt = (i, s, l) => {
    const q = HOMES.find((o) => o[0] === i);
    if (!q || s < q[1] - FLIES || (i === 5 && s >= APART)) return null;
    const at = q[1],
      home = petal(i, s, l, heart, spin(s)),
      v = (s - at) * SIX;
    if (v >= 0)
      return {
        ...home,
        k: home.k * (1 + 0.8 * Math.exp(-v / 0.07)),
        white: 0.85 * Math.exp(-v / 0.05),
        light: 1 + 1.6 * Math.exp(-v / 0.22),
      };
    const u = norm(s, at - FLIES, at),
      w = u ** 1.7,
      side = 150 * Math.sin(Math.PI * w) * (i === 2 ? -1 : 1) * (i ? 1 : 0.5),
      a = mix3(place(l, 640, 215, 1900), home.at, w);
    return {
      ...home,
      at: [a[0] + side, a[1], a[2]],
      q: qmul(home.q, qmul(qz((1 - w) * 460), qx((1 - w) * 300))),
      k: home.k * (1 + 1.3 * Math.sin(Math.PI * w)),
      light: 1.25,
    };
  };

export const APART = 357.8;
const YELLS = colour('yellow'),
  GOES = 2.3,
  lights = (l, s) => {
    if (s < APART || s > LIGHTS[3]) return [];
    const from = petal(5, s, l, heart, spin(s)).at;
    return Array.from({ length: 56 }, (_, j) => {
      const q = MTT.LAMPS[j % 14],
        there = LIGHTS['LRTB'.indexOf(q.g)] - 0.06 * hash(j * 3.1),
        v = s - APART - 0.012 * j;
      if (v < 0 || s >= there) return null;
      const a = 6.283 * hash(j * 3.7),
        r = (34 + 92 * hash(j * 1.9)) * pt(FIGHT) * E.outs(clamp(v / 1.3)),
        hang = add(from, [r * Math.cos(a + 0.1 * v), r * 0.8 * Math.sin(a + 0.1 * v) - 5 * v * pt(FIGHT), 0]),
        u = norm(s, there - GOES, there),
        k = u * u * (3 - 2 * u),
        p = mix3(hang, q.at, k),
        w = 120 * Math.sin(Math.PI * k) * (hash(j * 5.3) - 0.5);
      return {
        k: 'dot',
        x: p[0] + w,
        y: p[1] - Math.abs(w) * 0.5,
        z: p[2],
        s: (6 + 5 * hash(j)) * pt(l.eye[2] - p[2]) * (1 + 0.5 * k),
        c: k > 0.8 ? WHITE : YELLS,
      };
    }).filter(Boolean);
  };

const SHOTS = MTT.SHOTS.map(([z, g, p, T, k]) => ({ s: z + END, g, p, T, k })),
  HARD = [
    [340, 0.55],
    [342, 0.5],
    [344, 0.6],
    [348, 0.9],
    [FAILS, 1.5],
    [LIGHTS[0], 0.7],
    [LIGHTS[1], 0.7],
    [LIGHTS[2], 0.8],
    [LIGHTS[3], 0.9],
  ];

const hears = (s, t) =>
  s < CRACKS[0] + 0.2
    ? undefined
    : s >= CRACKS[3] && s < CRACKS[3] + 1.3
      ? FACE.card
      : s < CRACKS[1] + 0.3
        ? FACE.f_side0
        : s < CRACKS[2] + 0.4
          ? FACE.g_sideshock0
          : s < CRACKS[3]
            ? stares(t)
            : screams(t);

export const PRESS = [
  [364, 70, 610, 60],
  [364.5, 1216, 560, 46],
  [365.1, 176, 676, 40],
  [365.4, 1122, 660, 56],
  [366.3, 60, 520, 38],
  [366.9, 1200, 664, 44],
  [367.4, 150, 600, 50],
];

const LINE1 = 34,
  LINE2 = 11,
  WORDS = [LIGHTS[0], LIGHTS[2], END],
  TWO = (s) => E.outs(norm(s, FAILS + 0.6, FAILS + 2));
export const cried = (s) =>
  WORDS.reduce((n, q) => n + [0, 1, 2].filter((j) => s >= q - 0.9 + 0.45 * j).length, s >= LIGHTS[0] - 1.6 ? 2 : 0);

async function build(S) {
  let here = heart(FROM),
    now = FROM,
    tf = 0;
  const [him, deep] = await Promise.all([giant(S), abyss(S)]),
    YELLOW = ink('yellow'),
    K2 = 2 * pt(BOXED);
  const whole = await WAS.build(S, {
      him,
      deep,
      alone: true,
      face: hears,
      eyes: (s) => {
        const q = SHOTS.findLast((o) => s >= o.s + 0.3);
        return q ? q.p : null;
      },
    }),
    from = S.plates.length;
  const past = await TIED.build(S, {
      him,
      deep,
      alone: true,
      here: () => here,
      lens: () => lens(now),
      face: (q, t) => (now < FAILS + 1.2 ? FACE.f_hurt0 : sweats(t)),
      frame: () => null,
      two: () => TWO(now),
      wide: 356,
      seen: () => lerp(1, 0.09, E.outs(norm(now, LIGHTS[0], LIGHTS[0] + 0.6))),
      light: (L) => shine(L, now - END),
    }),
    theirs = S.plates.slice(from);
  const [bloom, Q, fly] = await Promise.all([
      petals(S, { order: 49 }),
      souls(S, { n: 4, order: 50 }),
      friends(S, { n: 330, order: 46.6 }),
    ]),
    was = S.kept(when(FAILS) - 0.004),
    life = lifebar(S),
    boss = bossbar(S),
    wings = await friends(S, { n: 4, order: 35.5 });
  const cracks = SHOTS.filter((q) => q.s < FAILS - 0.5 && q.p !== MTT.FACE_AT),
    glassy = pane(S, was, { at: MTT.FACE_AT, order: 45, rings: [66, 134] }),
    struckAt = knocks(
      S,
      cracks.map((q) => q.p),
    ),
    refused = text(S, ['FILE 3 LOAD FAILED'], { x: 44, y: 540, k: 2.75, over: true, order: 62 });
  const fore = vox(S, { n: 60, order: 46, fresh: true }),
    room = vox(S, { n: 40, order: 20.7 }),
    near = cones(S, { n: 16, order: 35.4 }),
    far = cones(S, { n: 18, order: 20.9 }),
    masts = vox(S, { n: 24, order: 18.9 }),
    tails = ribbons(S, { n: 6, order: 45.8 }),
    rays = beams(S, { n: 24, order: 45.9 }),
    stars = impacts(S, { n: 30, order: 47 }),
    view = finder(S, { thin: true }),
    rated = rating(S, SMALL);
  const said = [
    written(
      S,
      [
        ['> import ', WHITE],
        ['Funnels & Cannon', YELLOW],
        [' // from Mettaton', [0.6, 0.6, 0.64]],
      ],
      K2,
      37,
      [9, 8, 17],
    ),
    written(
      S,
      [
        ['> ', WHITE],
        ['LIGHTS! ', YELLOW],
        ['CAMERA! ', YELLOW],
        ['FIRE!', YELLOW],
      ],
      K2,
      37,
      [2, 3, 3, 3],
    ),
  ];
  const l0 = lens(FROM + 6),
    CHIPS = SHOTS.flatMap((q, i) =>
      squares(q.s, place(q.s < FAILS ? l0 : lens(FAILS), ...q.p, MTT.PANE - 20), q.k > 1.5 ? 26 : 12, {
        v: q.k > 1.5 ? 1900 : 1200,
        by: [0, -260, 160],
        c: [WHITE, WHITE, PINK, [0.62, 0.92, 1]],
        big: q.k > 1.5 ? 5 : 4,
        seed: 40 + i,
        dot: 3 * pt(MTT.PANE),
      }),
    ).concat(
      squares(CRACKS[0], place(l0, ...CUT, FIGHT), 22, {
        v: 900,
        by: [120, -200, 60],
        c: [WHITE, WHITE, PINK],
        big: 4,
        seed: 9,
        dot: 3 * pt(FIGHT),
      }),
    );
  return {
    cuts: [FAILS].map(when),
    async dom(t, fx) {
      const s = since(t),
        z = s - END,
        l = lens(s);
      tf = t;
      now = s;
      here = heart(s);
      const blow = HARD.findLast((q) => s >= q[0]),
        hit = blow ? blow[1] * Math.exp(-((s - blow[0]) * SIX) / 0.11) : 0;
      if (s < FAILS) await whole.dom(t, fx);
      else await past.dom(TIED.when(inner(s)), fx);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
      fx.chroma += 0.006 * hit;

      const G = [],
        R = [],
        B = [],
        I = [];
      for (let g = 0; g < 6; g++) {
        const b = MTT.gunAt(g, z, l);
        if (!b) continue;
        const n = MTT.gunAt(g, z + SH / SIX, l),
          f = SHOTS.find((q) => q.g.includes(g) && s >= q.s && s < q.s + q.T),
          ready = s > LIGHTS[3] ? 0.9 * norm(s, LIGHTS[3], LIGHTS[3] + 1.4) * (0.7 + 0.3 * Math.sin(t * 40 + g)) : 0;
        b.to = MTT.less(n.at, b.at);
        b.white = f && (s - f.s) * SIX < 1 / 30 ? 1 : 0;
        b.heat = 1.05 + ready + (f ? 0.5 : 0);
        (b.at[2] < 40 && s > FAILS ? B : G).push(b);
        const r = MTT.ribbonOf(g, z, l);
        if (r) R.push(r);
        if (ready > 0.05)
          I.push({
            at: on(b, [34, 0, 0]),
            r: 26 * ready * pt(l.eye[2] - b.at[2]) * (0.8 + 0.4 * hash(Math.floor(t * 30) + g)),
            age: 0.034,
            c: PINK,
            dot: 2.4 * pt(l.eye[2] - b.at[2]),
            rays: 0,
            seed: g,
          });
      }
      const A = SHOTS.flatMap((q) =>
        q.g.map((g) => {
          const v = s - q.s;
          if (v < 0 || v > q.T) return null;
          const b = MTT.gunAt(g, z, l),
            w = E.out(clamp(v / 0.22)) * (1 - E.in(norm(v, q.T - 0.7, q.T))),
            wide = (8 + 7 * q.k) * pt(MTT.PANE),
            n = Math.exp((-v * SIX) / 0.05);
          return {
            a: on(b, MTT.MUZZLE),
            b: place(l, ...q.p, MTT.PANE),
            w: [wide * 0.72 * w * (1 + 0.6 * n), wide * w * (1 + 0.9 * n)],
            white: n,
            c: [1, 0.6, 0.94],
            c2: PINK,
            dot: 2.6 * pt(MTT.PANE),
            run: 420,
          };
        }),
      ).filter(Boolean);
      const show = MTT.rig(z);
      fore.set(G, LIT);
      room.set([...B, ...show.heads], LIT);
      masts.set(show.frame, DIM);
      near.set(show.near);
      far.set(show.far);
      tails.set(R);
      rays.set(A, t);
      stars.set([
        ...I,
        {
          at: place(l, ...CUT, FIGHT),
          r: 74 * pt(FIGHT),
          age: (s - CRACKS[0]) * SIX - 0.016,
          c: PINK,
          dot: 3 * pt(FIGHT),
          rays: 9,
          turn: 0.1,
          seed: 3,
        },
        ...PRESS.map(([z, x, y, r], i) => ({
          at: place(l, x, y, 1500),
          r: r * pt(1500),
          age: (s - z) * SIX,
          c: MTT.CYANS,
          dot: 2.4 * pt(1500),
          rays: 0,
          seed: i,
        })),
        ...SHOTS.flatMap((q, i) => [
          {
            at: place(l, ...q.p, MTT.PANE - 24),
            r: (60 + 78 * q.k) * pt(MTT.PANE),
            age: (s - q.s) * SIX,
            c: PINK,
            dot: 3 * pt(MTT.PANE),
            rays: q.k > 1.5 ? 18 : 10,
            turn: hash(i),
            seed: i,
          },
        ]),
      ]);
      fly.set([...flown(CHIPS, s, SIX), ...lights(l, s)]);
      {
        const w = E.outs(norm(s, LIGHTS[3] - 0.2, LIGHTS[3] + 1.1)),
          h = here;
        wings.set(
          w <= 0
            ? []
            : [-1, 1].map((m) => {
                const D = m < 0 ? [97, 78, 94, 28] : [98, 78, 4, 28],
                  p = place(
                    l,
                    h[0] + (D[0] / 2 - D[2]) * WING * w + m * 9,
                    h[1] + (D[1] / 2 - D[3]) * WING,
                    FIGHT + 60,
                  );
                return {
                  k: m < 0 ? 'wing_l' : 'wing_r',
                  x: p[0],
                  y: p[1],
                  z: p[2],
                  s: WING * pt(FIGHT + 60),
                  sx: Math.max(0.05, w),
                  sy: 0.6 + 0.4 * w,
                  m: 'neo',
                  deep: 13,
                  wild: 0.3,
                  flash: (s - LIGHTS[3]) * SIX < 1 / 30 ? 1 : 0,
                };
              }),
        );
      }
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        blow = HARD.findLast((q) => s >= q[0]);
      now = s;
      world.bg = [0, 0, 0, 1];
      const plate = (() => {
        const [x, y, z] = place(l, 0, 0, MTT.PANE);
        return { x, y, z, s: pt(MTT.PANE) };
      })();
      if (s < FAILS) {
        for (const p of theirs) p.vis = false;
        whole.pose(t, c, world);
      } else {
        for (const p of whole.mine) p.vis = false;
        past.pose(TIED.when(inner(s)), c, world);
        shift(c, l);
      }
      if (blow) c.y += 13 * blow[1] * kick((s - blow[0]) * SIX, 0.2, 0.55);

      const broke = (s - FAILS) * SIX,
        whole_ = !S.keeping && broke < 0;
      glassy.put(
        S.keeping || broke >= 1.6
          ? null
          : broke < 0
            ? s >= CRACKS[3]
              ? {
                  ...plate,
                  crack: 0.66 * E.out(norm(s, CRACKS[3], CRACKS[3] + 0.6)) + 0.14 * norm(s, CRACKS[3] + 1, FAILS),
                  fell: null,
                }
              : null
            : { ...plate, fell: broke },
      );
      struckAt.put(
        whole_ ? plate : null,
        cracks.map((q) =>
          s < q.s ? 0 : 0.1 * q.k * E.out(norm(s, q.s, q.s + 0.4)) + 0.05 + 0.05 * norm(s, q.s + 1, FAILS),
        ),
      );

      const free = !S.keeping;
      if (free) {
        fore.shut(u);
        room.shut(u);
        masts.shut(u);
        near.show();
        far.show();
        tails.show();
        rays.show();
        stars.show();
        fly.shut(u);
        wings.shut(u);
      } else for (const p of [fore, room, masts, near, far, tails, rays, stars, fly, wings]) p.p.vis = false;
      const live = s >= FAILS && free;
      bloom.set(live ? [0, 1, 2, 3, 4, 5].map((i) => petalAt(i, s, l)) : [], { clock: t - 320 });
      bloom.show(c);
      const v = (s - LIGHTS[3]) * SIX;
      if (s >= FAILS)
        Q.set(
          live
            ? [
                {
                  at: place(l, ...heart(s), FIGHT),
                  h: 24 * (224 / 256) * 1.14 * pt(FIGHT) * (v < 0 ? 1 : 1 + 0.7 * Math.exp(-v / 0.12)),
                  tile: [0, 0],
                  clock: t,
                },
              ]
            : [],
          c,
        );
      else Q.set([], c);
      life.show(s >= FAILS ? lerp(2 / 96, 1, E.outs(norm(s, FAILS, FAILS + 1.6))) : null);
      boss.show(t);
      refused.show(live && s < LIGHTS[0] ? 99 : 0, {
        dy: 6 * kick(broke, 0.16, 0.3),
        px: 0,
        py: 50,
        s: 1 + 0.5 * Math.exp(-(Math.floor(broke * 30) / 30) / 0.05),
        a: 1 - norm(s, LIGHTS[0] - 2, LIGHTS[0]),
        v1: [1, 0.1, 0.08, 1],
      });
      {
        const [x, y] = seen(l, MTT.TV),
          k = 1559.3 / l.eye[2],
          o = (s - LIGHTS[2]) * SIX;
        view.show(
          live && o >= 0
            ? {
                open: E.outs(norm(s, LIGHTS[2], LIGHTS[2] + 0.9)),
                live: true,
                at: [x, y, 138 * k * (1 + 0.5 * Math.exp(-o / 0.05)), 112 * k * (1 + 0.5 * Math.exp(-o / 0.05))],
                found: s > LIGHTS[2] + 0.8,
              }
            : null,
        );
        rated.show(live && s > LIGHTS[2] + 0.6 ? MTT.rated(s - END) : null, {});
      }
      {
        const two = TWO(s),
          C = place(l, 640, 675 - lerp(27, 45, two), BOXED),
          G = pt(BOXED),
          x = C[0] - 336 * G;
        said[0].show(live ? clamp(Math.floor((s - FAILS - 1.2) * 6.4), 0, LINE1) : 0, x, C[1] - 19 * G * two, C[2] + 1);
        said[1].show(live ? Math.min(LINE2, cried(s)) : 0, x, C[1] + 21 * G * two, C[2] + 1);
      }
    },
  };
}
const WING = 1.35;

export const LIT = {
  lamps: [
    [[-300, -200, 700], [0.85, 0.08, 0.62], 1500],
    [[1580, -200, 700], [0.03, 0.55, 0.85], 1500],
  ],
  all: [0.94, 0.94, 0.97],
  low: 0.4,
};

export const DIM = { all: [0.3, 0.3, 0.36], low: 0.12 };

export const SMALL = { x: 28, y: 46, k: 1.25, k2: 1.75 };

export const shine = (L, z) => {
  if (z < MTT.STROKES[0]) return;
  const k = MTT.keyed(z);
  const front = MTT.burning(z)
    .map(({ q, to, c, on: n }) => {
      const x = q.at[0] / 2,
        y = (q.at[1] + 120) / 2;
      return to[2] < 0
        ? [clamp(x, -20, 660), clamp(y, -90, 470), -16, 2.6 * n, c, 300]
        : q.g === 'X'
          ? [318, -70, 150, 5.5 * n, c, 120]
          : q.g === 'T'
            ? [320 + 0.3 * (x - 320), 6, 290, 1.7 * n, c, 250]
            : q.g === 'B'
              ? [320 + 0.5 * (x - 320), 440, 230, 1.5 * n, c, 300]
              : [320 + 240 * q.m, 150, 220, 1.7 * n, c, 300];
    })
    .sort((a, b) => b[3] - a[3])
    .slice(0, 3);
  L.front = [[320, 180, 380, 1.0 * k, [1, 0.96, 0.9], 260], ...front];
  L.lamp = [...L.lamp];
  L.lamp[3] *= MTT.owned(z);
  L.red = [...L.red];
  L.red[2] *= k;
  L.all *= lerp(0.1, 1, k);
};
export const F1G = [{ id: 'f1g', name: '终局 · 假档被轰碎', t0: when(FROM), t1: when(END), build }];
