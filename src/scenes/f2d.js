import { SIX, E, clamp, lerp, norm, kick } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { bossbar } from '../ui/bossbar.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { lone, where, chips } from '../ui/lone.js';
import { wall } from '../ui/earth.js';
import { rubble } from '../ui/rubble.js';
import { rush, rings } from '../ui/rush.js';
import { friends, drawing } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { silk } from '../ui/silk.js';
import { spears } from '../ui/spears.js';
import { bones } from '../ui/bones.js';
import { beams } from '../ui/neo.js';
import { vox } from '../ui/vox3.js';
import { blades, halos } from '../ui/skulls.js';
import { ribbons, IMPACT, GLARE } from '../ui/show.js';
import { slash, slipped } from '../ui/slash.js';
import { whirl } from '../ui/whirl.js';
import { sea } from '../ui/blaze.js';
import { burning } from '../ui/burning.js';
import { target } from '../ui/target.js';
import { order, prompt } from '../ui/prompt.js';
import * as SET from './f2a.js';
import * as LAST from './f2c.js';
import { SH, FIGHT, place, pt, seen, shift, WHITE, lifebar } from './end.js';
import * as U from './union.js';
import { W, RAD, PIC, INKS, by, past } from './union_kit.js';
import { LANDS, hitAt, quick, behind, light, flower, FACES } from './union_him.js';
import { ring } from './union_a.js';
import { net, fuses, pins } from './union_b.js';
import { cage, fire, CLANKS, WHEEL } from './union_c.js';
import { volley, TORN, OWN, PASSES } from './union_d.js';
import { blows } from './union_e.js';
import { wide, seaAt, groundAt, comes, SHEDS } from './union_f.js';
import { panel, SLIDES } from './union_bar.js';
import { lights, HERE } from './union_g.js';
export * from './union.js';
export { behind, light, lights, HERE, CLANKS, WHEEL, PASSES, SLIDES };
const {
  END,
  when,
  since,
  L0,
  FIRST,
  BREAKS,
  SHUT,
  BOX,
  NET,
  PINS,
  VOLLEY,
  ALL,
  SWELLS,
  HUSH,
  CUT,
  HITS,
  THRUST,
  way,
  setAt,
  poseAt,
  lens,
  heart,
} = U;

const PARTS = [ring, net, fuses, pins, cage, fire, volley, blows, wide, (D, s, d) => lights(D, s, d, lens)];

const EARTH = { at: [640, 300], z: -230, wide: 900, hole: { at: [640, 322], r: 440, deep: 1, ran: 1 } },
  STRUCK = (() => {
    const p = W(...way(BREAKS).slice(0, 2), 1290 + 230);
    return [p[0] - 640, p[1] - 300];
  })();

const SOFT = [NET, ALL, ...SWELLS],
  inksOf = (h) => INKS[h.who < 0 ? 6 : h.who];

const JOLTS = [
  [U.RING, 0.4, 0, 1],
  ...U.SQUEEZE.map(([z]) => [z, 0.25, 0, 1]),
  ...HITS.map((h) => [
    h.z,
    (quick(h.z) && h.z < 84 ? 0.3 : h.z > PINS[0] && h.z < VOLLEY ? 0.6 : 1.1) * h.hard,
    h.w[0],
    h.w[1] || 0.3,
  ]),
  [13.6, 0.5, 0, 1],
  [14.4, 0.6, 1, 0.4],
  [15.2, 0.7, -1, 0.5],
  [BREAKS, 1.8, 0.2, 1],
  [SHUT, 0.6, 0, 1],
].sort((a, b) => a[0] - b[0]);

const inked = (s) => {
    const f = Math.floor((s - CUT) / PIC + 1e-3);
    return f >= 0 && f < 3 ? f : -1;
  },
  TURN = Math.atan2(THRUST[1][1] - THRUST[0][1], THRUST[1][0] - THRUST[0][0]) / RAD;

async function build(S) {
  const [earth, slabs, set, bloom, Q, fly, spear, bone] = await Promise.all([
    wall(S, { order: 1 }),
    rubble(S, { order: 1.1, hit: STRUCK }),
    lone(S, { order: 19, faces: FACES }),
    petals(S, { order: 49 }),
    souls(S, { n: 4, order: 50 }),
    friends(S, { n: 1500, order: 46 }),
    spears(S, { n: 300, order: 22 }),
    bones(S, { n: 260, order: 21, edge: [0.28, 0.62, 1] }),
  ]);
  const deep = rush(S, { order: 0.5 }),
    air = rings(S, { n: 16, order: 18.6 }),
    web = silk(S, { n: 760, order: 23.5 }),
    tails = ribbons(S, { n: 16, seg: 24, order: 45.2 }),
    wheel = whirl(S, { n: 24, order: 45.25 }),
    rays = beams(S, { n: 260, order: 45.6 }),
    fleet = vox(S, { n: 24, order: 45.4 }),
    broad = blades(S, { n: 8, order: 45.5 }),
    glow = halos(S, { n: 24, order: 45.55 }),
    stars = impacts(S, { n: 40, order: 47 }),
    blade = slash(S, { order: 47.6 }),
    embers = burning(S, { order: 17.3 }),
    hearth = [17.4, 17.5, 46.4, 46.5, 46.6].map((order) => sea(S, { order })),
    board = await target(S, { order: 48.4 }),
    life = lifebar(S),
    boss = bossbar(S);
  const said = order(S, ['> FILE 3 LOADED'], [[1, 2, 4, 6, 7, 8, 9, 11, 13, 15]]),
    red = prompt(S, { w: 560, h: 122, dot: 3.4, order: 24.6 }),
    BIG = 1.2;
  let tf = 0,
    here = [0, 0],
    D = null;
  set.ride(poseAt, SET.when(SET.THROUGH) - 0.02, when(END) + 0.1, {
    seed: 3,
    cuts: [when(0) + (LAST.DARK - LAST.END) * SIX],
  });
  const boxAt = (s) => by(s, 0, 198, 92),
    nearer = (s) => way(s)[5] / 1350;
  const BITS = [
    ...HITS.flatMap((h, i) =>
      SOFT.includes(h.z)
        ? []
        : squares(h.z, LANDS[i], Math.round((quick(h.z) ? 22 : 34) * h.hard), {
            v: 3900 * nearer(h.z),
            by: [-1500 * h.w[0], -1500 * h.w[1] - 200, 0],
            deep: 700,
            c: [WHITE, ...inksOf(h)],
            big: 6,
            seed: 500 + i,
            dot: 3.2 * nearer(h.z),
          }),
    ),
    ...TORN.flatMap((q) =>
      squares(q.z, q.at, 7, {
        v: 2600,
        by: q.by,
        deep: 500,
        c: [WHITE, ...INKS[5]],
        big: 5,
        seed: q.seed,
        dot: 3.4,
        T: [0.2, 0.5],
      }),
    ),
    ...SHEDS.flatMap((q) =>
      squares(q.z, q.at, 8, {
        v: 2600,
        by: q.by,
        deep: 500,
        c: [WHITE, ...INKS[q.who]],
        big: 6,
        seed: q.seed,
        dot: 5,
        T: [0.25, 0.6],
      }),
    ),
    ...[0, 1, 2, 3, 4, 5, 6].flatMap((j) => {
      const p = boxAt(BOX.ends);
      return squares(BOX.ends, [p[0] + (j - 3) * 92, p[1], p[2] + 16], 26, {
        v: 3400,
        by: [420 * (j - 3), -900, 500],
        deep: 1500,
        c: [
          [1, 0.06, 0.1],
          [0.72, 0.02, 0.06],
          [1, 0.3, 0.32],
          [0.42, 0.01, 0.04],
          [1, 0.92, 0.9],
        ],
        big: 9,
        seed: 300 + j,
        dot: 3.6,
        T: [0.35, 1.0],
      });
    }),
  ];
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t),
        l = lens(s),
        d = drawing(t),
        o = poseAt(t),
        i = hitAt(s),
        h = HITS[i],
        v = h ? past(s, h.z) : 9,
        hurt = h ? Math.min(1.2, h.hard) * Math.exp(-v / 0.13) : 0;
      tf = t;
      here = heart(s);
      D = { F: [], S: [], B: [], W: [], A: [], L: [], K: [], H: [], G: [], R: [], I: [], T: [] };
      for (const part of PARTS) part(D, s, d, l);

      HITS.forEach((q, j) => {
        const w = past(s, q.z);
        if (w < 0 || w > 0.5 || SOFT.includes(q.z)) return;
        const n = nearer(q.z),
          p = LANDS[j],
          c = inksOf(q)[0],
          fast = quick(q.z);
        if (!OWN.includes(q.z))
          D.I.push({
            at: p,
            r: (fast ? 84 : 92) * q.hard * n,
            age: w,
            c,
            dot: 3 * n * pt(1350),
            rays: 14,
            turn: (j * 0.37) % 1,
            seed: j,
          });
        const T = fast ? 0.24 : 0.34,
          go = E.out(clamp(w / T));
        if (w < T && q.hard > 0.6)
          D.R.push({
            at: p,
            out: [q.w[0], q.w[1], 0.55],
            r: (70 + 520 * q.hard * go) * n,
            w: (34 * (1 - go) + 8) * n,
            gone: clamp((w - 0.08) / (T - 0.1)),
            c,
            seed: j,
          });
      });
      const bits = HITS.flatMap((q, j) =>
        s < q.z || s > q.z + 14 || SOFT.includes(q.z)
          ? []
          : chips(t, when(q.z), LANDS[j], [-1100 * q.w[0], -1100 * q.w[1] - 200, 700], {
              hard: q.hard * nearer(q.z) ** 0.7,
              seed: 41 + 7 * j,
              n: quick(q.z) ? 13 : 24,
            }),
      ).slice(0, 330);
      if (s >= BREAKS)
        bits.push(
          ...chips(t, when(BREAKS), where(setAt(BREAKS), [20, 0, 0]), [0, -200, 900], { hard: 1.2, seed: 77, n: 20 }),
        );
      set.set(t, {
        stumps: false,
        rack: false,
        light: light(s, t, o),
        soot: 0.44 + 0.14 * norm(s, FIRST, CUT),
        glow: 0.12 + 0.55 * hurt,
        white:
          inked(s) >= 0 || (h && !SOFT.includes(h.z) && v < 1 / 60 - 1e-4 && !(h.z > 80 && h.z < 84 && h.z % 1 === 0))
            ? 1
            : 0,
        noise: {
          flash: 0,
          c: WHITE,
          snow: clamp(0.04 + (quick(s) ? 0.2 : 0.34) * hurt),
          bars: quick(s) ? (v < 1 / 30 - 1e-4 ? 0.5 : 0) : (Math.floor(t * 20) * 0.618) % 1 < 0.62 * hurt ? 0.55 : 0,
        },
        face: flower(s, t),
        smoke: 1,
        smokes: [0.31, 0.32, 0.36],
        sparks: 1.5,
        bits,
      });

      D.F.push(
        ...flown(BITS, s, SIX, 1500).filter((q) => {
          const p = seen(l, [q.x, q.y, q.z]);
          return p[2] > 120 && Math.hypot(p[0] - here[0], p[1] - here[1]) > 58;
        }),
      );

      if (s > FIRST + 1 && s < CUT)
        D.F = D.F.map((q) => {
          const p = seen(l, [q.x, q.y, q.z]),
            k = p[2] < 60 ? 1 : clamp((Math.hypot(p[0] - here[0], p[1] - here[1]) - 40) / 44);
          return k >= 1 ? q : { ...q, s: q.s * k };
        }).filter((q) => q.s > 0.02);
      fly.set(D.F);
      spear.set(D.S);
      bone.set(D.B);
      tails.set(D.W);
      wheel.set(D.T);
      rays.set(D.A, t);
      web.set(D.L);
      broad.set(D.K);
      glow.set(D.H);
      air.set(D.R);
      stars.set(D.I);
      fleet.set(D.G, {
        lamps: [
          [[640, -400, 900], [1.4, 1.3, 1.5], 2600],
          [[-300, 500, 500], [0.9, 0.2, 0.7], 1500],
          [[1500, 300, 300], [0.7, 0.6, 0.2], 1500],
          [[640, 306, 400], [0.5, 0.5, 0.6], 900],
        ],
        all: [0.42, 0.38, 0.46],
        low: 0.55,
      });

      const v2 = [here[0] / 1280, here[1] / 720, 0.055, -1],
        f = inked(s),
        shine = [
          [FIRST, 0.5],
          [VOLLEY, 0.4],
          [ALL, 0.35],
          [CUT + 3 * PIC, 1.2],
        ].reduce((a, [z, k]) => (s >= z ? Math.max(a, k * Math.exp(-past(s, z) / 0.05)) : a), 0);
      if (f >= 0) {
        const p = seen(l, LANDS[HITS.findIndex((q) => q.z === CUT)]);
        fx.trip = [{ frag: IMPACT, v0: [f % 2, 1, 3 + f + CUT, 0.34], v1: [p[0] / 1280, p[1] / 720, 0.3, 84], v2 }];
      } else if (shine > 0.03) fx.trip = [{ frag: GLARE, v0: [0, shine, 0, 0], v2 }];
      const cu = past(s, CUT),
        mid_ = place(L0, (THRUST[0][0] + THRUST[1][0]) / 2, (THRUST[0][1] + THRUST[1][1]) / 2, 900);
      if (slipped(cu) && f < 0) fx.cut = [0.5, 0.52, TURN * RAD, slipped(cu)];
      blade.set(
        cu >= 0 && cu < 0.4
          ? { at: mid_, turn: TURN, u: cu, glint: [0, 0], shine: 0 }
          : s > HUSH - 0.6 && s < CUT
            ? {
                at: mid_,
                turn: TURN,
                u: null,
                glint: place(l, ...here, 900).slice(0, 2),
                shine: E.out(norm(s, HUSH - 0.6, HUSH + 0.3)),
                gain: 1.5,
              }
            : null,
      );
      if (s > HUSH && s < CUT) fx.exposure *= 1 - 0.5 * E.out(norm(s, HUSH, HUSH + 0.35));
      fx.chroma += HITS.reduce(
        (a, q) => a + (s >= q.z ? (quick(q.z) ? 0.004 : 0.007) * q.hard * Math.exp(-past(s, q.z) / 0.08) : 0),
        0,
      );
      Object.assign(fx, { vignette: 0.22, bloom: 0.16 });
      fx.least = 12;
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      shift(c, l);
      for (const [z, hard, x, y] of JOLTS) {
        const v = (s - z) * SIX;
        if (v < 0 || v > 1) continue;
        const k = 23 * hard * kick(v, 0.17, 0.5);
        c.x -= k * x;
        c.y -= k * y;
      }

      const open = s >= FIRST + 0.6,
        run = open
          ? [
              [12.6, 330],
              [13.6, 520],
              [14.4, 780],
              [15.2, 1080],
              [15.8, 1500],
            ].reduce((a, [z, r]) => lerp(a, r, E.outs(norm(s, z, z + 0.55))), 0)
          : 0,
        age = s >= BREAKS + 0.42 ? (s - BREAKS - 0.42) * SIX : -1,
        bright =
          lerp(0.12, 0.3, E.io(norm(s, 0, 9))) *
          (1 + 1.2 * Math.exp(-Math.max(0, past(s, FIRST)) / 0.12) * (s >= FIRST ? 1 : 0));
      if (!open) earth.show({ ...EARTH, seen: bright, there: 1 });
      else
        slabs.show({
          ...EARTH,
          seen: bright,
          open: 5 + 5 * norm(s, 13.4, BREAKS),
          ran: run,
          age,
          flown: age > 0 ? (9500 * age * age) / (age + 0.05) : 0,
          bright: 3.4,
        });
      if (open) {
        const q = behind(s);
        deep.show({ ...q, bri: q.bri * (age < 0 ? 0.8 : 1) });
      }
      set.show(t, u);
      embers.show(groundAt(s));
      hearth.forEach((p, i) => p.show(seaAt(i, s)));
      fly.shut(u);
      spear.shut(u);
      bone.shut(u);
      tails.show();
      wheel.show();
      rays.show();
      web.show();
      broad.show();
      glow.show();
      fleet.shut(u);
      air.show();
      stars.show();
      blade.show();
      board.show(panel(s, l));

      if (s < BOX.opens || s >= BOX.ends + 0.45) red.show(null);
      else {
        const n = BOX.letters.filter((z) => s >= z - 1e-6).length,
          last = n ? BOX.letters[n - 1] : BOX.opens,
          p = boxAt(s),
          e = past(s, last),
          broken = s >= BOX.ends;
        red.show({
          what: said,
          n: n + 2,
          x: p[0],
          y: p[1],
          z: p[2],
          s: BIG,
          r: -2.5 + 1.2 * Math.sin(s * 0.7),
          open: E.outs(norm(s, BOX.opens, BOX.opens + 0.7)),
          hard: Math.exp(-e / 0.05),
          time: t,
          cursor: 1,
          age: e,
          apart: 1 + 3 * Math.exp(-e / 0.05) + (broken ? 7 : 0),
          torn: broken ? 1 : 0.1,
          left: broken ? 1 - norm(s, BOX.ends + 0.1, BOX.ends + 0.45) : 1,
          white: broken && past(s, BOX.ends) < 1 / 60 ? 1 : 0,
        });
      }
      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => comes(i, s, l)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);
      life.show(1);
      boss.show(t, { ink: inked(s) >= 0 ? 1 + (inked(s) % 2) : 0 });
    },
  };
}
export const F2D = [{ id: 'f2d', name: '终局 · 六友齐攻', t0: when(0), t1: when(END), build }];
