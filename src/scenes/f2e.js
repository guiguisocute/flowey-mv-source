import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { bossbar } from '../ui/bossbar.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { pulled } from '../ui/pulled.js';
import { lone, where } from '../ui/lone.js';
import { rush } from '../ui/rush.js';
import { friends, echoes, DRAWING, drawing } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { silk } from '../ui/silk.js';
import { spears } from '../ui/spears.js';
import { bones, BONE, BLUE } from '../ui/bones.js';
import { beams } from '../ui/neo.js';
import { vox, on, stand } from '../ui/vox3.js';
import { blades, halos, head } from '../ui/skulls.js';
import { ribbons, IMPACT, PINK, DEEP } from '../ui/show.js';
import { trident, hoops } from '../ui/trident.js';
import { booms } from '../ui/flight.js';
import { ours } from '../ui/ours.js';
import { sprite, glyph } from '../ui/pix.js';
import * as SET from './f2a.js';
import * as LAST from './f2c.js';
import * as F2 from './f2d.js';
import * as U from './union.js';
import { SH, FIGHT, mix3, add, place, pt, seen, shift, petal, WHITE, written, lifebar } from './end.js';
import * as L from './lend.js';
import { strain } from './strain.js';
export * from './lend.js';
const {
  END,
  when,
  since,
  less,
  unit,
  NEON: C,
  SEAT,
  LONG,
  mids,
  spot,
  nose,
  DOT,
  TYPED,
  ERASED,
  TEXT,
  SAYS,
  FALLS,
  GIVES,
  BURSTS,
  TIGHT,
  FENCE,
  FIRES,
  STICKS,
  SHOTS,
  HOLDS,
  ENTERS,
  ARRIVES,
  TURNS,
  OPENS,
  WIDE,
  SHUTS,
  SLAM,
  STROKES,
  RUNS,
  DRAWS,
  SPITS,
  STILL,
  CLAPS,
  LEAVES,
  LOOKS,
  BOLTS,
  farther,
  setAt,
  poseAt,
  tube,
  tri,
  parts,
  ride,
  passes,
  lens,
  heart,
  spin,
  PETAL,
} = L;

const past = (s, z) => (s - z) * SIX,
  before = (s, n) => s - (n * DRAWING) / SIX,
  mul = (a, k) => a.map((v) => v * k),
  new_ = (s, z, n = 2) => (past(s, z) >= -1e-6 && past(s, z) < n * DRAWING - 1e-4 ? 1 : 0);

const put = (l, k, m, [x, y, far], size, r = 0, o = {}) => {
  const p = place(l, x, y, far);
  return { k, m, x: p[0], y: p[1], z: p[2], s: size * pt(far), r, ...o };
};
const SILK = [0.8, 0.55, 1],
  HOT = [
    [1, 0.42, 0.05],
    [0.86, 0.16, 0.02],
  ];

const STARS = [],
  CHIPS = [],
  strike = (z, at, c, r, { n = 14, v = 2600, rays = 10 } = {}) => {
    const f = seen(lens(z), at)[2],
      k = pt(f);
    STARS.push({ z, at: add(at, [0, 0, 14]), r: r * k, c, dot: 2.6 * k, rays, turn: hash(z), seed: Math.floor(z * 7) });
    if (n)
      CHIPS.push(
        ...squares(z, at, n, {
          v: v * k * 1.6,
          by: [0, -200, 0],
          deep: 220,
          c: [WHITE, c, c],
          big: 4,
          seed: 300 + z,
          dot: 2.6 * k,
        }),
      );
  };

const pour = (D, s, i, from, a, b, n = 50, big = 3.4) => {
  if (s < a || s > b + 3) return;
  const q = tri(s),
    l = lens(s);
  for (let k = 0; k < n; k++) {
    const h = (j) => hash(k * 3.71 + i * 11.3 + j * 1.93),
      z = lerp(a, b, h(0)),
      T = 1.3 + 1.1 * h(1),
      u = (s - z) / T;
    if (u < 0 || u >= 1) continue;
    const p = mix3(from(k, h), spot(q, mids(i) + 26 * (h(4) - 0.5), 4 * (h(5) - 0.5), 3), u ** 1.8),
      f = l.eye[2] - p[2],
      r = 46 * Math.sin(Math.PI * u) * (0.4 + h(6)) * pt(f),
      w = 6.28 * h(7) + 5 * u;
    D.F.push({
      k: 'dot',
      x: p[0] + r * Math.cos(w),
      y: p[1] + r * Math.sin(w),
      z: p[2],
      s: (h(8) < 0.25 ? 2 : 1) * big * pt(f) * (1 - 0.5 * u),
      c: h(9) < 0.35 ? WHITE : C[i],
    });
  }
};

const PRONGS = [
    [-9.9, 221],
    [0, 229.5],
    [9.9, 221],
  ],
  ENDS = [
    [1130, -90],
    [1440, 330],
    [1260, 820],
  ];
const web_ = (D, s, l) => {
  const z = GIVES[0],
    burst = BURSTS[0];
  if (s < z - 2.4 || s > burst + 2.6) return;
  const b = tri(s),
    tight = E.outs(norm(s, TIGHT, TIGHT + 0.6)),
    off = E.in(norm(s, burst + 0.2, burst + 2)),
    lit = 1.12 + (s < TIGHT ? 0 : 0.75 * Math.exp(-past(s, TIGHT) / 0.1)) + 0.8 * E.in(norm(s, burst - 1.2, burst)),
    turns = (x, j) => (PRONGS[j][1] - x) * 1.02 + 2 * j,
    at = (x, j) => {
      const a = turns(x, j),
        r = lerp(3.5, 2.3, tight);
      return spot(b, x, PRONGS[j][0] + r * Math.cos(a), r * Math.sin(a));
    };
  PRONGS.forEach(([, tip], j) => {
    const u = E.io(norm(s, z - 0.8 + 0.4 * j, z + 3.5 + 0.3 * j)),
      to = lerp(tip, 196, u),
      N = 44,
      front = at(to, j),
      end = place(l, ...ENDS[j], 330),
      come = E.outs(norm(s, z - 2.3 + 0.3 * j, z - 0.8 + 0.4 * j)),
      go = E.in(norm(s, TIGHT + 0.5 + 0.2 * j, TIGHT + 2.4 + 0.2 * j)),
      p = go > 0 ? mix3(front, end, go) : come < 1 ? mix3(end, front, come) : front;
    if (u > 0 && off < 1)
      for (let i = 0; i < N; i++) {
        const x0 = lerp(tip, 196, i / N),
          x1 = lerp(tip, 196, (i + 1) / N);
        if (x0 < to || (i + 0.5) / N < off) continue;
        D.L.push({
          a: at(x0, j),
          b: at(Math.max(x1, to), j),
          w: 2,
          fine: 0.95,
          c: SILK,
          lit,
          u: [i * 0.05, i * 0.05 + 0.05],
          seed: j,
        });
      }
    D.L.push({ a: end, b: p, w: 3, fine: 1.05, c: SILK, lit, u: [0, 5], seed: 5 + j });
    if (go < 1)
      D.F.push({
        k: 'spider',
        m: 'sweet',
        x: p[0],
        y: p[1],
        z: p[2] + 5,
        s: 2.6 * pt(l.eye[2] - p[2]),
        r: u > 0 && u < 1 ? 0.5 * Math.sin(s * 7 + j) : 0.12 * Math.sin(s * 3 + j),
      });
  });

  for (const [m, x] of [199, 205, 211, 217].entries())
    for (const j of [0, 1]) {
      const k = E.outs(norm(s, z + 2.2 + 0.4 * m, z + 3.3 + 0.4 * m)) - off;
      if (k <= 0) continue;
      const p = spot(b, x, PRONGS[j][0], 1.5),
        q = spot(b, x + (j ? 3 : -3), PRONGS[j + 1][0], 1.5),
        c = add(mix3(p, q, 0.5), mul(nose(b), -4 * (1 - tight)));
      D.L.push(
        { a: p, b: c, w: 1, fine: 0.75, c: SILK, lit, seed: 20 + m, to: clamp(2 * k) },
        { a: c, b: q, w: 1, fine: 0.75, c: SILK, lit, seed: 20 + m, to: clamp(2 * k - 1) },
      );
    }
  pour(
    D,
    s,
    0,
    (k, h) => mix3(place(l, ...ENDS[k % 3], 330), spot(b, PRONGS[k % 3][1], PRONGS[k % 3][0]), 0.35 + 0.5 * h(2)),
    TIGHT,
    burst + 0.3,
    40,
    3,
  );
};
strike(BURSTS[0], spot(tri(BURSTS[0]), 214, 0, 3), C[0], 96, { n: 26, rays: 14 });

const fence = (D, s) => {
  const z = GIVES[1],
    burst = BURSTS[1];
  if (s < z - 1.2 || s > burst + 2.6) return;
  const b = tri(s),
    shut = E.outs(norm(s, burst - 0.05, burst + 0.4)),
    thin = 1 - E.in(norm(s, burst + 0.6, burst + 2.2));
  if (thin > 0.02)
    FENCE.forEach((t0, k) => {
      const u = E.outs(norm(s, t0 - 0.8, t0 + 0.2)),
        up = k % 2 ? -1 : 1;
      if (u <= 0) return;
      const x = mids(1) + 5.9 * ([0, 5, 1, 4, 2, 3][k] - 2.5),
        w = (k % 4 < 2 ? 1 : -1) * lerp(9.5, 5.6, shut),
        v = up * 170 * (1 - u),
        long = 30 * thin;
      D.B.push({
        a: spot(b, x, v + long, w),
        b: spot(b, x, v - long, w),
        s: 1.02,
        c: k % 3 === 1 ? BONE : BLUE,
        flash: new_(s, t0) || new_(s, burst),
      });
    });
  pour(
    D,
    s,
    1,
    (k, h) => spot(b, mids(1) + 5.9 * ((k % 6) - 2.5), 60 * (h(2) - 0.5), (k % 2 ? -1 : 1) * 6),
    burst + 0.2,
    burst + 1.6,
    60,
  );
};
FENCE.forEach((z, k) =>
  strike(z, spot(tri(z), mids(1) + 5.9 * ([0, 5, 1, 4, 2, 3][k] - 2.5), 0, 9), BLUE, 30, { n: 5, rays: 0 }),
);
strike(BURSTS[1], spot(tri(BURSTS[1]), mids(1), 0, 8), C[1], 104, { n: 28, rays: 14 });

const DRAGONS = [
  [
    [176, 226, 400],
    [-420, -80, 380],
  ],
  [
    [176, 566, 400],
    [-420, 860, 380],
  ],
];
const jaws = (D, s, l, d) => {
  const z = GIVES[2],
    burst = BURSTS[2];
  if (s < z - 2 || s > burst + 2.4) return;
  const b = tri(s),
    to = spot(b, mids(2), 0, 2),
    gone = burst + 0.5;
  DRAGONS.forEach(([rest, out], j) => {
    const at = (q) => {
        const u = E.outs(norm(q, z - 1.9 + 0.35 * j, z + 0.1 + 0.35 * j)),
          back = q >= FIRES ? 22 * Math.exp(-past(q, FIRES) / 0.09) + 5 * (hash(Math.floor(q * 2.4) + j) - 0.5) : 0;
        return [
          lerp(out[0], rest[0], u) - back,
          lerp(out[1], rest[1], u) + (j ? 0.4 : -0.4) * back,
          lerp(out[2], rest[2], u),
        ];
      },
      p = at(s),
      fires = s >= FIRES && s < burst + 0.2;
    if (s >= gone) return;
    const h = head(place(l, ...p), to, fires ? 0.95 : s > z + 1.2 ? 0.55 : s > z ? 0.3 : 0, 4.9 * pt(p[2]), {
      flash: new_(s, z + 0.35 * j) || s > burst + 0.2 ? 1 : 0,
      ink: mul([0.06, 0.34, 0.46], fires ? 1 : 0.5),
    });
    if (s < z + 0.6)
      for (let n = 1; n < 3; n++) {
        const o = at(before(s, n)),
          q = head(place(l, ...o), to, 0, 4.9 * pt(o[2])).q;
        D.F.push({ ...q, m: undefined, light: 0, dark: undefined, c: [[0.52, 1, 0.95], C[2]][n - 1], z: q.z - 3 * n });
      }
    D.F.push(h.q);
    const load = s > z + 0.6 && s < FIRES ? norm(s, z + 0.6, FIRES) : 0;
    if (load > 0)
      D.H.push({
        a: h.mouth,
        b: h.mouth.map((x, i) => x + 2 * h.dir[i]),
        w: 10 + 26 * load,
        c: [0.85, 0.98, 1],
        k: 0.9 * load,
      });
    if (fires) {
      const v = past(s, FIRES),
        f = (1 + 0.8 * Math.exp(-v / 0.05) + 0.35 * norm(s, FIRES + 2, burst)) * (1 - norm(s, burst, burst + 0.2));
      D.K.push({ a: h.mouth, b: to, w: [7 * f, 10 * f], dot: 1.1, tip: 6, to: clamp(v / 0.03 + 0.3) });
      D.H.push({ a: h.mouth, b: to, w: 22 * f, k: 0.3 });
      D.I.push({
        at: add(to, [0, 0, 14]),
        r: (24 + 14 * hash(d + j)) * 0.4,
        age: 0.034,
        c: C[2],
        dot: 0.8,
        rays: 0,
        seed: j,
      });
    }
  });
  pour(
    D,
    s,
    2,
    (k, h) => {
      const q = DRAGONS[k % 2][0];
      return place(l, q[0] + 190 * (h(2) - 0.5), q[1] + 170 * (h(3) - 0.5), q[2]);
    },
    burst + 0.2,
    burst + 1.3,
    70,
  );
};
strike(FIRES, spot(tri(FIRES), mids(2), 0, 6), C[2], 80, { n: 20, rays: 12 });
strike(BURSTS[2], spot(tri(BURSTS[2]), mids(2), 0, 6), C[2], 110, { n: 30, rays: 14 });

const STUCK = STICKS.map((z, i) => {
  const [x, from] = [
      [-10, [-180, -90, 300]],
      [4, [1500, 860, 300]],
      [-4, [-260, 860, 310]],
      [11, [1500, -110, 310]],
    ][i],
    at = spot(tri(z), mids(3) + x),
    a = place(lens(z), ...from);
  return { z, x, a, dir: unit(less(a, at)) };
});
const lances = (D, s) => {
  const burst = BURSTS[3];
  if (s < STICKS[0] - 2 || s > burst + 3) return;
  const b = tri(s),
    long = 150,
    size = 1.75;
  for (const q of STUCK) {
    const T = 1.6,
      u = (s - q.z + T) / T,
      to = spot(b, mids(3) + q.x);
    if (u < 0) continue;
    const fly = (w) => ({ tip: mix3(q.a, to, w), from: q.dir, long, s: size });
    if (u < 1) {
      D.S.push({
        ...fly(u),
        was: (n) => {
          const w = u - (n * DRAWING) / SIX / T;
          return w > 0 ? fly(w) : null;
        },
      });
      continue;
    }
    const inn = 9 + E.in(norm(s, burst, burst + 1.5)) * 82,
      wag = 0.05 * Math.sin((s - q.z) * 9) * Math.exp(-(s - q.z) / 1.4),
      c = Math.cos(wag),
      n = Math.sin(wag),
      dir = [q.dir[0] * c - q.dir[1] * n, q.dir[0] * n + q.dir[1] * c, q.dir[2]];
    if (inn < 84)
      D.S.push({
        tip: to.map((v, i) => v - dir[i] * inn * size),
        from: dir,
        long,
        s: size,
        cut: inn,
        white: new_(s, q.z) || s > burst + 0.6 ? 1 : 0,
      });
  }
  pour(
    D,
    s,
    3,
    (k, h) => {
      const q = STUCK[k % 4],
        to = spot(b, mids(3) + q.x);
      return to.map((v, i) => v + q.dir[i] * (20 + 110 * h(2)));
    },
    burst,
    burst + 1.2,
    56,
    3,
  );
};
for (const q of STUCK) strike(q.z, spot(tri(q.z), mids(3) + q.x, 0, 4), C[3], 56, { n: 12 });
strike(BURSTS[3], spot(tri(BURSTS[3]), mids(3), 0, 6), C[3], 104, { n: 28, rays: 14 });

const GUNS = [
  [-11, [236, 250, 430], [-420, 80, 340]],
  [11, [1070, 262, 430], [1720, 20, 340]],
  [0, [1010, 556, 410], [1560, 980, 340]],
];
const guns = (D, s, l) => {
  const z0 = GIVES[4],
    burst = BURSTS[4];
  if (s < z0 - 2 || s > burst + 2.8) return;
  const b = tri(s);
  GUNS.forEach(([x, rest, out], g) => {
    const t0 = z0 - 1.8 + 0.4 * g,
      at = (q) => {
        const u = E.outs(norm(q, t0, t0 + 1.9));
        return place(
          l,
          lerp(out[0], rest[0], u),
          lerp(out[1], rest[1], u) - 110 * Math.sin(Math.PI * u) + 6 * Math.sin(q * 0.8 + g),
          lerp(out[2], rest[2], u),
        );
      },
      p = at(s),
      to = spot(b, mids(4) + x);
    if (s < t0 || s > burst + 1.2) return;
    const last = [SHOTS[g], burst].findLast((q) => s >= q - 1e-6) ?? -9,
      v = s - last,
      back = v < 9 ? 11 * Math.exp((-v * SIX) / 0.08) : 0,
      dir = unit(less(to, p)),
      k = pt(l.eye[2] - p[2]),
      me = {
        k: 'funnel',
        at: p.map((q, i) => q - dir[i] * back),
        q: stand(dir, [0, -1, 0], 720 * (1 - E.out(norm(s, t0, t0 + 2.3))) * (g % 2 ? 1 : -1)),
        s: 4.1 * k,
        heat: 1.2 + (v < 1 ? 0.5 : 0),
        white: new_(s, last) || s > burst + 0.95 ? 1 : 0,
      };
    D.G.push(me);
    if (s < t0 + 1.9)
      D.W.push({ way: Array.from({ length: 25 }, (_, i) => at(s - 0.06 * i)), w: 9 * k, c: PINK, c2: DEEP });
    if (v >= 0 && v < 1.15) {
      const w = E.out(clamp(v / 0.2)) * (1 - E.in(norm(v, 0.6, 1.15))) * (last === burst ? 1.7 : 1);
      D.A.push({
        a: on(me, [31, 0, 0]),
        b: to,
        w: [2.2 * w, 3.4 * w],
        white: Math.exp((-v * SIX) / 0.06),
        c: [1, 0.97, 0.62],
        c2: C[4],
        dot: 1.0,
        run: 420,
      });
      D.H.push({ a: on(me, [31, 0, 0]), b: to, w: 12 * w, c: C[4], k: 0.4 });
    }
  });
  pour(
    D,
    s,
    4,
    (k, h) => {
      const q = GUNS[k % 3][1];
      return place(l, q[0] + 170 * (h(2) - 0.5), q[1] + 90 * (h(3) - 0.5), q[2]);
    },
    burst + 0.8,
    burst + 1.8,
    64,
  );
};
SHOTS.forEach((z, g) => strike(z, spot(tri(z), mids(4) + GUNS[g][0], 0, 5), C[4], 56, { n: 12 }));
strike(BURSTS[4], spot(tri(BURSTS[4]), mids(4), 0, 6), C[4], 108, { n: 30, rays: 14 });

const hands = (D, s, l, d) => {
  const burst = BURSTS[5];
  if (s < GIVES[5] - 2 || s > burst + 2.6) return;
  const b = tri(s),
    k = pt(425);
  [-1, 1].forEach((m, j) => {
    const at = (q) => {
        const u = E.outs(norm(q, GIVES[5] - 1.6 + 0.2 * j, HOLDS + 0.2 * j)),
          p = spot(tri(q), mids(5) + 13.5 * m);
        return [p[0] + 46 * k * m * (1 - u), p[1] + (92 + 420 * (1 - u) + 3 * Math.sin(q * 0.7 + j)) * k, p[2] + 7];
      },
      p = at(s),
      r = -m * 0.15;
    if (s > burst + 0.8) return;
    const q = {
      k: 'hand_u',
      m: 'fire',
      x: p[0],
      y: p[1],
      z: p[2],
      s: 4.5 * k,
      r,
      sx: -m,
      deep: 5,
      flash: s > burst + 0.4 ? 1 : 0,
    };
    if (s < HOLDS + 0.6)
      D.F.push(
        ...echoes(
          q,
          (n) => {
            const o = before(s, n);
            return o > GIVES[5] - 1.6 ? [...at(o), r] : null;
          },
          HOT,
          l.eye,
        ),
      );
    D.F.push(q);
  });
  const up = E.outs(norm(s, HOLDS - 0.6, HOLDS + 0.8)) * (1 - E.in(norm(s, burst + 0.6, burst + 2.4)));
  if (up > 0)
    for (let i = 0; i < 14; i++) {
      const h = (j) => hash(i * 4.9 + j * 2.3),
        u = (s * (0.24 + 0.1 * h(0)) + h(1)) % 1,
        p = spot(b, mids(5) + 31 * ((i + 0.5) / 14 - 0.5), 0, i % 2 ? 6 : -7);
      D.F.push({
        k: 'fire' + (((d >> 1) + i) % 2),
        m: 'fire',
        deep: 4,
        x: p[0],
        y: p[1] - (3 + 12 * u) * DOT,
        z: p[2],
        s: (1.0 + 0.9 * h(2)) * up * (1 - u) ** 0.6,
        r: 0.4 * (h(3) - 0.5),
      });
    }
  pour(
    D,
    s,
    5,
    (n, h) => add(spot(b, mids(5) + (n % 2 ? 13 : -13)), [44 * (h(2) - 0.5), 20 + 60 * h(3), 4]),
    burst,
    burst + 1.2,
    80,
  );
};
strike(HOLDS, spot(tri(HOLDS), mids(5), 0, 8), C[5], 70, { n: 14 });
strike(BURSTS[5], spot(tri(BURSTS[5]), mids(5), 0, 8), C[5], 108, { n: 30, rays: 14 });

const through = (D, s, l) => {
  if (s < ENTERS || s > ARRIVES + 2) return;
  const b = tri(s);
  for (let k = 0; k < 110; k++) {
    const h = (j) => hash(k * 5.3 + j * 1.7),
      z = lerp(ENTERS + 0.2, ARRIVES, (k + h(0)) / 110),
      T = 1.4 + 1.5 * h(1),
      u = (s - z) / T;
    if (u < 0 || u >= 1) continue;
    const x = ride(z),
      i = clamp(Math.floor((LONG - x) / L.PART), 0, 6),
      a = 6.28 * h(2),
      r = 3 + (10 + 26 * h(3)) * (1 - (1 - u) ** 2),
      p = spot(b, x - 12 * u * h(4), r * Math.cos(a), r * Math.sin(a));
    D.F.push({
      k: 'dot',
      x: p[0],
      y: p[1],
      z: p[2],
      s: (h(5) < 0.3 ? 2 : 1) * 3.0 * pt(l.eye[2] - p[2]) * (1 - 0.5 * u),
      c: h(6) < 0.4 ? WHITE : C[i],
    });
  }
  if (s < ARRIVES + 0.5)
    D.W.push({
      way: Array.from({ length: 25 }, (_, i) => spot(b, ride(Math.max(ENTERS, s - 0.09 * i)) + 0.02 * (24 - i), 0, 5)),
      w: 5.2 * DOT * (1 - norm(s, ARRIVES, ARRIVES + 0.5)),
      c: [1, 0.1, 0.16],
      c2: [0.9, 0, 0.06],
    });
};
strike(ENTERS, spot(tri(ENTERS), 2, 0, 6), C[6], 90, { n: 26, rays: 14 });
strike(ARRIVES, spot(tri(ARRIVES), SEAT, 0, 12), WHITE, 118, { n: 54, v: 4000, rays: 20 });

STARS.at(-1).on = (s, l) => {
  const p = seen(l, spot(tri(s), SEAT));
  return place(l, p[0], p[1], p[2] - 40);
};
const RIDING = CHIPS.splice(CHIPS.findIndex((q) => q.s0 === ARRIVES)),
  FROM = lens(ARRIVES),
  riding = (s) => {
    const a = lens(s - (0.5 * SH) / SIX),
      e = lens(s + (0.5 * SH) / SIX);
    return flown(RIDING, s, SIX, 1400).map((q) => {
      const v = seen(FROM, [q.x, q.y, q.z]),
        p = place(a, ...v);
      return { ...q, x: p[0], y: p[1], z: p[2], to: [...less(place(e, ...v), p), 0] };
    });
  };
const turning = (s) => s > TURNS[0] - 0.1 && s < TURNS[1] + 1;

const wakes = (D, s, l) => {
  const go = (x, c, w, step, to = D.W) =>
    to.push({
      way: Array.from({ length: 25 }, (_, i) => spot(tri(Math.max(FALLS[0], s - step * i)), x)),
      w,
      c,
      c2: mul(c, 0.45),
    });
  if (s > FALLS[0] + 0.2 && s < FALLS[1]) {
    go(226, C[6], 9, 0.05);
    go(6, C[6], 9, 0.05);
  }
  if (s > TURNS[0] + 0.2 && s < TURNS[1] + 0.7) {
    const w = 1 - norm(s, TURNS[1] - 0.2, TURNS[1] + 0.7),
      was = Array.from({ length: 25 }, (_, i) => {
        const q = Math.max(TURNS[0], s - 0.055 * i);
        return [lens(q), tri(q)];
      });
    [228, 205, 10, 44, 76, 108].forEach((x, i) => {
      const c = [C[0], C[1], C[6], C[5], C[4], C[3]][i];
      D.R.push({
        way: was.map(([a, b]) => {
          const p = seen(a, spot(b, x));
          return place(l, p[0], p[1], Math.max(p[2], 160));
        }),
        w: [9, 8, 12, 10, 9, 8][i] * w,
        c,
        c2: mul(c, 0.45),
      });
    });
  }
};

const TILTED = (i, s, k = 1) => {
    const a = (i / 6) * 6.283 + 0.06 * s * (i % 2 ? 1 : -1),
      e = 0.6 * k;
    return unit([e * Math.cos(a), e * Math.sin(a), 0.8]);
  },
  BORN = GIVES.map((_, i) => {
    const z = BURSTS[i],
      l = lens(z),
      c = place(l, ...heart(z), FIGHT),
      p = petal(PETAL[i], z, l, heart, spin(z)).at;
    return (Math.atan2(p[1] - c[1], p[0] - c[0]) / 6.283 + 1) % 1;
  }),
  STAYS = GIVES.map((_, i) => (i > 1 ? passes(mids(i)) : ARRIVES - 0.25 * (2 - i))),
  WIDE_ = [21, 28, 15, 15, 15, 15],
  GOES = [9, 11, 13, 15, 17, 19].map((v) => DRAWS + v);
const flare = (s, x) =>
  [...STROKES, SLAM, ...CLAPS].reduce((a, z) => {
    const v = past(s, z + RUNS * (x / LONG) ** 0.9);
    return v > 0 && v < 0.6 ? a + (z === SLAM ? 0.4 : 1) * Math.exp(-v / 0.07) : a;
  }, 0);
const circles = (D, s, l, b) =>
  BURSTS.forEach((z, i) => {
    if (s < z) return;
    const v = s - z,
      u = i > 1 ? E.outs(norm(s, STAYS[i], STAYS[i] + 0.8)) : E.io(norm(s, STAYS[i], STAYS[i] + 1.3)),
      R = 31 + 3.7 * i,
      run = (s * (0.1 + 0.012 * i) * (i % 2 ? 1 : -1) + BORN[i] + 8) % 1,
      base = {
        c: C[i],
        lit: 1.25 + 2.6 * Math.exp(-(v * SIX) / 0.12),
        run,
        tail: 0.3,
        core: 0.45,
        from: BORN[i],
        arc: E.outs(norm(v, 0, 2.6)),
      };
    if (u <= 0) {
      D.Q.push({
        ...base,
        at: place(l, ...heart(s), FIGHT),
        out: TILTED(i, s, E.io(norm(v, 0.4, 4))),
        r: R * pt(FIGHT) * (1 + 0.5 * Math.exp(-(v * SIX) / 0.1)),
        w: 1.25 * pt(FIGHT),
      });
      return;
    }
    const off = E.in(norm(s, GOES[i] - 4, GOES[i]));
    if (off >= 1) return;
    const x = lerp(lerp(ride(Math.min(s, ARRIVES)), mids(i), u), LONG + 4, off),
      at = spot(b, x),
      far = l.eye[2] - at[2],
      f = flare(s, x);
    D.O.push({
      ...base,
      at,
      out: unit(mix3(TILTED(i, s), nose(b), u)),
      r: lerp(R * pt(far), WIDE_[i] * DOT * (1 + 0.16 * f + 0.42 * L.states(s)[i][0]), u) * (1 - 0.94 * off),
      w: lerp(1.15 * pt(far), 0.72 * DOT, u) * (1 + 0.7 * f),
      lit: lerp(base.lit, 0.42, E.io(norm(s, STAYS[i] + 0.6, STAYS[i] + 3))) + (s < SLAM ? 1.8 : 0.9) * f + 2 * off,
      from: 0,
      arc: 1,
    });
  });

const LAY = nose(tri(ARRIVES)),
  opens = (D, s, b) => {
    for (const [i, z] of [...BURSTS, ENTERS, ARRIVES].entries())
      for (const [m, T, w] of i > 6
        ? [
            [34, 2.2, 3.4],
            [62, 3.6, 2.0],
          ]
        : [[19, 1.7, 2.2]]) {
        const u = (s - z) / T;
        if (u < 0 || u >= 1) continue;
        const big = i > 6 ? 2 : 1;
        D.O.push({
          at: spot(b, i > 6 ? SEAT : i > 5 ? 4 : mids(i)),
          out: i > 6 ? LAY : nose(b),
          r: (6 + m * big * E.out(u)) * DOT,
          w: w * (1 - u) + 0.6,
          c: i > 6 ? C[m > 40 ? 2 : 6] : C[Math.min(i, 6)],
          lit: (i > 6 ? 1.7 : 1.2) * (1 - u) ** 1.3,
          core: 1 - u,
        });
      }
  };

const lends = (D, s, l) =>
  GIVES.forEach((z, i) => {
    const burst = BURSTS[i];
    if (s < z || s > burst + 1) return;
    const own = petal(PETAL[i], s, l, heart, spin(s)).at,
      to = seen(l, own);
    for (let k = 0; k < 40; k++) {
      const h = (j) => hash(k * 3.9 + i * 17.3 + j * 1.7),
        u = (s - z - 1.3 * h(0)) / (1.1 + 0.8 * h(1));
      if (u < 0 || u >= 1) continue;
      const w = u ** 1.5,
        side = 34 * Math.sin(Math.PI * u) * (h(4) - 0.5) * 2;
      if (k < 22)
        D.P.push(
          put(
            l,
            'dot',
            undefined,
            [
              lerp(letterX(i) + 8 * WORDS[i].length * K * (h(2) - 0.5), to[0], w) + side,
              lerp(BOX.y + 13 * K * (h(3) - 0.6), to[1], w),
              FAR - 4,
            ],
            (h(5) < 0.35 ? 5 : 2.5) * (1 - 0.3 * u),
            0,
            { c: h(6) < 0.4 ? WHITE : C[i] },
          ),
        );
    }
    if (s < z + L.WAKES + 1) {
      const from = place(l, letterX(i), BOX.y - 8, FAR - 4),
        side = (to[0] < letterX(i) ? 1 : -1) * 34 * pt(FAR),
        a = (q) => {
          const u = clamp((q - z) / L.WAKES),
            m = mix3(from, own, u ** 1.4);
          return [m[0] + side * Math.sin(Math.PI * u), m[1], m[2]];
        };
      D.T.push({
        way: Array.from({ length: 25 }, (_, n) => a(s - 0.045 * n)),
        w: 6 * (1 - norm(s, z + L.WAKES, z + L.WAKES + 0.9)),
        c: mix3(C[i], WHITE, 0.5),
        c2: C[i],
      });
    }
    if (s < burst - 1.7) return;
    const a = (q) => {
      const u = clamp((q - burst + 1.5) / 1.5),
        e = spot(tri(q), mids(i)),
        f = l.eye[2] - lerp(own[2], e[2], u ** 1.6),
        m = mix3(own, e, u ** 1.6);
      return [m[0] + 60 * pt(f) * Math.sin(Math.PI * u) * (i % 2 ? 1 : -1), m[1], m[2]];
    };
    if (s > burst - 1.5)
      D.V.push({
        way: Array.from({ length: 25 }, (_, n) => a(s - 0.05 * n)),
        w: 7 * (1 - norm(s, burst, burst + 0.9)),
        c: mix3(C[i], WHITE, 0.2),
        c2: C[i],
      });
  });

const AT = [212, 178, 145, 114, 82, 49, 16],
  PLACES = OPENS.map((z, i) => spot(tri(z), AT[i])),
  bursts = (D, s, b) =>
    OPENS.forEach((z, i) => {
      for (const [m, T, w, late] of [[32, 1.8, 3.0, 0]]) {
        const u = (s - z - late) / T;
        if (u >= 0 && u < 1 && s < SLAM)
          D.O.push({
            at: spot(b, AT[i]),
            out: nose(b),
            r: (7 + m * E.out(u)) * DOT,
            w: w * (1 - u) + 0.5,
            c: C[i],
            lit: 1.9 * (1 - u) ** 1.2,
            core: 1 - u,
          });
      }
    });
OPENS.forEach((z, i) => {
  const at = PLACES[i],
    f = seen(lens(z), at)[2],
    k = pt(f);
  CHIPS.push(
    ...squares(z, at, 26, {
      v: 1900 * k * 1.4,
      by: [0, -160, 0],
      deep: 260,
      c: [WHITE, C[i], C[i]],
      big: 3,
      seed: 700 + i,
      dot: 2.6 * k,
    }),
  );
});

const RUSHES = Array.from({ length: 220 }, (_, k) => {
    const h = (j) => hash(k * 6.3 + j * 1.7 + 11),
      z = lerp(WIDE[0], SHUTS + 0.3, h(0));
    return {
      z,
      T: SLAM - 0.1 - z,
      x: LONG * h(1),
      a: 6.283 * h(2),
      r: 60 + 90 * h(3),
      big: h(4) < 0.25 ? 2 : 1,
      white: h(5) < 0.3,
    };
  }),
  rushes = (D, s, b, l) => {
    if (s < WIDE[0] || s >= SLAM) return;
    for (const q of RUSHES) {
      const u = (s - q.z) / q.T;
      if (u < 0 || u >= 1) continue;
      const r = q.r * (1 - u ** 2.2),
        a = q.a + 3.2 * u * u,
        p = spot(b, q.x, r * Math.cos(a), r * Math.sin(a)),
        f = l.eye[2] - p[2];
      if (f < 90) continue;
      D.F.push({
        k: 'dot',
        x: p[0],
        y: p[1],
        z: p[2],
        s: 2.6 * q.big * pt(f) * Math.min(1, 4 * u),
        c: q.white ? WHITE : C[clamp(Math.floor((LONG - q.x) / L.PART), 0, 6)],
      });
    }
  };

const BURST = SLAM + 0.86,
  rainbows = (s, b) =>
    !b || s < BURST || s > BURST + 9
      ? []
      : [
          [0, 5.5, 1250, 150, 1.7, [0.22, -0.16, 1]],
          [0.2, 6.5, 900, 110, 1.4, nose(b)],
          [1.3, 7.5, 760, 70, 0.8, unit([0.5, 0.3, 0.8])],
        ].flatMap(([z, T, r, w, lit, out], i) => {
          const u = (s - BURST - z) / T;
          return u < 0 || u >= 1
            ? []
            : [
                {
                  at: spot(b, SEAT),
                  out,
                  r: 150 + r * E.out(u),
                  w: 14 + w * E.out(u),
                  lit: lit * (1 - u) ** 1.5,
                  mist: 0.9 * norm(u, 0.02, 0.1),
                  hue: 0.33 * i + 0.4 * u,
                  seed: 3 + 7 * i,
                },
              ];
        });
for (const [x, i] of [
  [212, 0],
  [178, 1],
  [145, 2],
  [114, 3],
  [82, 4],
]) {
  const at = spot(tri(BURST), x, 0, 6),
    k = pt(seen(lens(BURST), at)[2]);
  CHIPS.push(
    ...squares(BURST, at, 34, {
      v: 3400 * k * 1.5,
      by: [0, -200, 0],
      deep: 300,
      c: [WHITE, C[i], C[i]],
      big: 4,
      seed: 396 + i,
      dot: 2.6 * k,
    }),
  );
}

const tipAt = (s, l) => seen(l, spot(tri(s), LONG - 1)),
  into = (p, to, u, turn) => {
    const x = p[0] - to[0],
      y = p[1] - to[1],
      a = turn * u * u,
      w = 1 - u ** 1.9,
      c = Math.cos(a),
      n = Math.sin(a);
    return [to[0] + (x * c - y * n) * w, to[1] + (x * n + y * c) * w, lerp(p[2], to[2] - 6, u ** 1.4)];
  };
const SPAT = Array.from({ length: 46 }, (_, k) => {
  const h = (j) => hash(k * 6.1 + j * 1.3 + 4);
  return {
    z: SPITS - 1.4 + 3 * h(0),
    a: 6.283 * h(1),
    r: 40 + 210 * h(2) ** 0.7,
    u: 0.4 + 0.42 * h(3),
    away: DRAWS + 2 + 13 * (k / 46) ** 0.9,
    k,
  };
});
const lastOf = (D, s, l, d) => {
  if (s < SPITS - 1.6 || s > STILL) return;
  const to = tipAt(s, l),
    him = seen(l, where(setAt(s), [6, 34, 20]));
  for (const q of SPAT) {
    if (s < q.z || s >= q.away + 2.4) continue;
    const v = E.out(norm(s, q.z, q.z + 2.4)),
      aims = [
        lerp(him[0], to[0] - 40, q.u) + q.r * Math.cos(q.a),
        lerp(him[1], to[1] - 20, q.u) + 0.72 * q.r * Math.sin(q.a),
        lerp(him[2], to[2] + 120, q.u),
      ],
      shake = v >= 1 ? 3.4 * (hash(Math.floor(s * 2.4) + q.k) - 0.5) : 0;
    let p = [lerp(him[0], aims[0], v) + shake, lerp(him[1], aims[1], v) - shake, lerp(him[2], aims[2], v)],
      size = lerp(1.0, 2.5, v);
    if (s > q.away) {
      const u = (s - q.away) / 2.4;
      p = into(p, to, u, 2.6);
      size *= 1 - 0.6 * u;
    }
    D.F.push(put(l, 'pel' + (((d >> 1) + q.k) & 1), 'bone', p, size, 0, { dark: -1 }));
  }
};

const LOST = Array.from({ length: 190 }, (_, k) => {
  const h = (j) => hash(k * 4.73 + j * 1.91 + 60),
    z = lerp(BOLTS + 0.15, 32, (k / 190) ** 1.5),
    T = where({ ...setAt(z), k: 0 }, [0, 0, 0]),
    w = 60 * (1 + 0.5 * (farther(z) - 1)) ** 0.6;
  return {
    z,
    p: [T[0] + w * 2 * (h(0) - 0.5), T[1] + w * (0.2 + 1.2 * h(1)), T[2] + 200 * h(2)],
    s: h(3) < 0.3 ? 13 : 8,
    T: 7 + 13 * h(4),
    c: [WHITE, [1, 0.86, 0.45], [1, 0.6, 0.16]][Math.floor(3 * h(5))],
    w: 6.28 * h(6),
    v: 4 + 9 * h(7),
  };
});
const loses = (D, s, l) => {
  if (s < BOLTS || s > 56) return;
  for (const q of LOST) {
    const u = (s - q.z) / q.T;
    if (u < 0 || u >= 1) continue;
    const p = [q.p[0] + 10 * Math.sin(s * 0.3 + q.w), q.p[1] + q.v * (s - q.z), q.p[2]],
      f = l.eye[2] - p[2];
    if (f < 300) continue;
    D.F.push({
      k: 'dot',
      x: p[0],
      y: p[1],
      z: p[2],
      s: Math.max(q.s, 2 * pt(f)) * (u > 0.75 ? 0.6 : 1),
      c: q.c,
      bri: (1 - u) ** 0.8 * (0.75 + 0.25 * Math.sin(s * 5 + q.w)) + (s - q.z < 0.5 ? 0.8 : 0),
    });
  }
};

const glim = (D, s, l, d) => {
  const k = norm(Math.log2(farther(s)), 0.9, 2.6);
  if (k <= 0) return;
  if (s >= STILL) d = 7;
  const T = tube(s),
    f = l.eye[2] - T[2];
  D.H.push({
    a: T,
    b: [T[0] + pt(f), T[1], T[2]],
    w: lerp(30, 19, k) * pt(f),
    c: [0.82, 0.93, 1],
    k: (0.62 + 0.3 * hash(d)) * k,
  });
};

const EMBERS = Array.from({ length: 170 }, (_, k) => {
  const h = (j) => hash(k * 5.77 + j * 1.31 + 40);
  return {
    p: [lerp(-1500, 2700, h(0)), lerp(-800, 1500, h(1)), lerp(-3400, 1100, h(2) ** 0.8)],
    c: C[k % 6],
    born: 9 * h(3),
    w: 6.28 * h(4),
    s: h(5) < 0.25 ? 2 : 1,
    goes: DRAWS + 0.5 + 18.5 * h(6),
    T: 2.4 + 1.2 * h(7),
  };
});
const embers = (D, s, l) => {
  const to = s > DRAWS ? tipAt(s, l) : null;
  for (const q of EMBERS) {
    const up = E.out(norm(s, q.born, q.born + 3));
    if (up <= 0) continue;
    const p = [q.p[0] + 26 * Math.sin(s * 0.11 + q.w), q.p[1] - 5.5 * s + 18 * Math.sin(s * 0.17 + 2 * q.w), q.p[2]],
      v = seen(l, p),
      u = to ? (s - q.goes) / q.T : 0;
    if (v[2] < 240 || u >= 1) continue;
    const a = u > 0 ? place(l, ...into(v, to, u, 1.4)) : p;
    D.F.push({
      k: 'dot',
      x: a[0],
      y: a[1],
      z: a[2],
      s: Math.max(3.3 * q.s, 1.5 * pt(v[2])) * (u > 0 ? 1 - 0.4 * u : 1),
      c: q.c,
      bri: up * (u > 0 ? 1 : 0.62 + 0.38 * Math.sin(s * 0.7 + 5 * q.w)),
    });
  }
};

const GRAINS = Array.from({ length: 760 }, (_, k) => {
  const h = (j) => hash(k * 7.7 + j * 1.61),
    q = (k / 760) ** 0.72;
  return {
    z: lerp(DRAWS - 1, STILL - 1.8, q),
    T: lerp(4.4, 1.8, q),
    a: 6.283 * h(1),
    r: 240 + 580 * h(2),
    far: 560 + 900 * h(3),
    big: h(4) < 0.3 ? 2 : 1,
    turn: 0.6 + 0.9 * h(5),
    c: h(6) < 0.24 ? WHITE : C[k % 7],
  };
});
const inflow = (D, s, l) => {
  if (s < DRAWS - 1.2 || s > STILL) return;
  const to = tipAt(s, l);
  for (const q of GRAINS) {
    const u = (s - q.z) / q.T;
    if (u < 0 || u >= 1) continue;
    D.F.push(
      put(
        l,
        'dot',
        undefined,
        into([to[0] + q.r * Math.cos(q.a), to[1] + 0.8 * q.r * Math.sin(q.a), q.far], to, u, q.turn),
        2.7 * q.big * (1 - 0.6 * u) * Math.min(1, 5 * u),
        0,
        { c: q.c },
      ),
    );
  }
};

const airs = (s, l) => {
  if (s < DRAWS || s > STILL) return [];
  const to = tipAt(s, l),
    him = seen(l, tube(s, true)),
    load = norm(s, DRAWS, STILL),
    out = [];
  for (let j = 0; j < 34; j++) {
    const h = (k) => hash(j * 5.9 + k * 2.7),
      f = 0.165 * (s - DRAWS) + ((0.17 + 0.05 * h(0)) * (s - DRAWS) ** 2) / 22 + h(1),
      n = Math.floor(f),
      u = f - n;
    if (f < 0.25 + 0.5 * h(5)) continue;
    const a = 6.283 * hash(n * 3.3 + j),
      r = 420 + 400 * hash(n * 1.7 + j + 5),
      far = 600 + 460 * hash(n + j * 2.2),
      long = 0.2 + 0.28 * load,
      way = Array.from({ length: 15 }, (_, i) =>
        into([to[0] + r * Math.cos(a), to[1] + 0.8 * r * Math.sin(a), far], to, clamp(u - (long * i) / 14), 0.9),
      );
    if (way.some((p) => Math.hypot(p[0] - him[0], p[1] - him[1]) < 30)) continue;
    out.push({
      way: way.map((p) => place(l, ...p)),
      w: (2.2 + 3.4 * load) * pt(far) * (1 - 0.5 * u),
      c: C[(j + n) % 7],
      c2: mul(C[(j + n) % 7], 0.42),
    });
  }
  return out;
};

const claps = (D, s, b) =>
  CLAPS.forEach((z, i) => {
    const T = lerp(2.6, 1.3, i / CLAPS.length),
      u = (s - z + T) / T;
    if (u >= 0 && u < 1)
      D.O.push({
        at: spot(b, LONG + 2 + 9 * (1 - u)),
        out: nose(b),
        r: (1.5 + 50 * (1 - u) ** 1.25) * DOT,
        w: lerp(1.2, 4.6, u),
        c: C[i % 7],
        lit: 0.5 + 1.4 * u,
        core: u,
      });
  });

const arcs = (D, s, l, d, b) => {
  if (s < BURST || s > STILL) return;
  const load = norm(s, DRAWS, STILL),
    much = 0.35 + 0.65 * Math.exp(-past(s, BURST) / 0.2) + 0.6 * load;
  for (let j = 0; j < 6; j++) {
    const h = (k) => hash(d * 3.3 + j * 7.1 + k);
    if (h(0) > 0.75 * much) continue;
    const p = PRONGS[j % 3],
      q = j < 3 ? PRONGS[(j + 1) % 3] : null,
      a = spot(b, p[1], p[0]),
      e = q
        ? spot(b, q[1], q[0])
        : spot(b, p[1] + (4 + 12 * h(1)) * (1 + load), p[0] + 22 * (h(2) - 0.5) * (1 + load), 16 * (h(3) - 0.5));
    const N = 9,
      wild = (q ? 2.7 : 2.4) * DOT * (1 + 0.6 * load),
      P = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N,
          w = wild * Math.sin(Math.PI * Math.min(0.85, u)) * (i ? 1 : 0);
        return mix3(a, e, u).map((v, m) => v + w * 2 * (hash(d * 7.7 + j * 31 + i * 3.1 + m * 17) - 0.5));
      });
    for (let i = 0; i < N; i++)
      D.L.push({
        a: P[i],
        b: P[i + 1],
        w: 1,
        fine: (1.15 - 0.6 * (i / N) * (q ? 0 : 1)) * (1 + 0.5 * load),
        c: C[(d + j) % 7],
        lit: i < 4 || q ? 1.6 : 1.2,
        seed: j,
      });
  }
  if (load > 0.04) {
    const p = tipAt(s, l),
      at = place(l, p[0], p[1], p[2] - 14);
    D.I.push({
      at,
      r: (12 + 74 * load ** 1.5 + 12 * hash(d)) * pt(p[2]),
      age: d % 2 ? 0 : 0.034,
      c: C[d % 7],
      dot: 2.2 * pt(p[2]),
      rays: 0,
      seed: d % 9,
    });
  }
};

const K = 10 / 3,
  FAR = 900,
  WORDS = ['LEND', 'ME', 'ALL', 'OF', 'YOUR', 'POWER'],
  BOX = { x: 640, y: 640, w: 364, h: 36 },
  INKS = GIVES.map((_, i) => mix3(C[i], WHITE, i === 1 ? 0.26 : 0.1)),
  letterX = (i) =>
    BOX.x + 8 * (WORDS.slice(0, i).join(' ').length + (i ? 1 : 0) + (WORDS[i].length - WORDS.join(' ').length) / 2) * K;

const cells = (w) => {
    const out = [];
    [...w].forEach((ch, j) => {
      const g = glyph(ch);
      g.rows.forEach((r, y) => {
        for (let x = 0; x < 16; x++) if (r & (1 << (15 - x))) out.push([8 * j + x + g.x, y + g.y]);
      });
    });
    return out;
  },
  lettered = (S, w) => {
    const W = 8 * w.length,
      px = new Uint8Array(W * 20 * 4);
    for (const [x, y] of cells(w)) px.fill(255, (y * W + x) * 4, (y * W + x) * 4 + 4);
    return S.data(W, 20, px);
  };
const DOTS = WORDS.map((w, i) =>
  cells(w).map(([x, y]) => [
    letterX(i) + (x + 0.5 - 4 * w.length) * K,
    BOX.y + (y + 0.5 - 10) * K,
    hash(i * 31.7 + x * 7.1 + y * 3.3),
    i,
  ]),
);
const crumbs = (s, l) => {
  if (s < LEAVES[0] || s > STILL) return [];
  const to = tipAt(s, l);
  return DOTS.flatMap((L, i) =>
    s < LEAVES[i]
      ? []
      : L.flatMap(([x, y, n, c]) => {
          const u = (s - LEAVES[i] - 1.5 * n) / 2.6;
          if (u >= 1) return [];
          const p = u > 0 ? into([x, y, FAR - 2], to, u, 1.0 + 0.7 * n) : [x, y, FAR - 2];
          return [
            put(l, 'dot', undefined, p, K * (1 - 0.5 * Math.max(0, u)), 0, {
              c: u > 0.05 ? mix3(C[c], WHITE, 0.12) : INKS[i],
            }),
          ];
        }),
  );
};

const charge = (s) =>
    s < FALLS[0]
      ? 0
      : s < SLAM
        ? 0.05 + 0.04 * STROKES.filter((z) => s >= z).length + 0.35 * norm(s, ...WIDE)
        : clamp(0.26 + 0.34 * E.in(norm(s, DRAWS, STILL)) + 0.5 * Math.exp(-past(s, BURST) / 0.22)),
  ran = (s) => 3.4 * s + 4 * Math.max(0, s - SLAM) + 0.25 * Math.max(0, s - DRAWS) ** 2;

const PULSES = [
    ...STROKES.map((z) => [z - 1.7, 1, 1.7, AT[OPENS.indexOf(z)]]),
    ...CLAPS.map((z, i) => [z, 0.45, lerp(1.5, 1, i / CLAPS.length), LONG]),
  ],
  SURGES = [
    ...[...BURSTS, ENTERS, ARRIVES].map((z) => [z, 1]),
    ...STROKES.map((z) => [z, 0.7]),
    [BURST, 1.1],
    ...CLAPS.map((z) => [z, 0.45]),
  ];
const pulses = (s) =>
    s >= ENTERS && s < ARRIVES + 1
      ? [[ride(Math.min(s, ARRIVES)) + 3, 1 - norm(s, ARRIVES, ARRIVES + 1)]]
      : PULSES.flatMap(([z, k, T, to]) => {
          const u = (s - z) / T;
          return u < 0 || u > 1.3 ? [] : [[lerp(-6, to, Math.min(1.02, u) ** 1.1), k * (1 - norm(u, 1, 1.3))]];
        }),
  surge = (s) => SURGES.reduce((a, [z, k]) => (s >= z && s < z + 8 ? a + k * Math.exp(-past(s, z) / 0.15) : a), 0);

const TURNED = [BURST, ...CLAPS],
  shines = (s) => {
    const P = parts(s),
      k = P.map((p) => 0.12 + clamp(p[3])),
      all = k.reduce((a, v) => a + v, 0),
      c = [0, 1, 2].map((j) => P.reduce((a, p, i) => a + p[j] * k[i], 0) / all),
      i = BURSTS.findLastIndex((z) => s >= z),
      n = TURNED.findLastIndex((z) => s >= z);
    const o = STROKES.findLastIndex((z) => s >= z);
    return i < 0
      ? C[6]
      : n >= 0
        ? mix3(c, C[(n * 2 + 1) % 7], 0.7 * Math.exp(-past(s, TURNED[n]) / 0.3))
        : o >= 0
          ? mix3(c, C[OPENS.indexOf(STROKES[o])], Math.exp(-past(s, STROKES[o]) / 0.25))
          : mix3(c, C[i], Math.exp(-past(s, BURSTS[i]) / 0.5));
  };

const KING = `
vec3 draw(vec2 p){
  vec2 R = vec2(640., 360.), g = (floor(p*R) + .5)/R, k = vec2(1.7778, 1.), a = uV1.xy*k, b = uV1.zw*k, q = g*k, e = vec2(1.2, 0.)/R.x; vec3 o = img(g); float u = clamp(dot(q - a, b - a)/dot(b - a, b - a), 0., 1.); bool near = length(q - mix(a, b, u)) < (u > .62 ? .20 : .05) || length(q - uV2.xy*k) < .021; if(near && o.r > .36 && o.g < o.r*.5 && o.b < o.r*.5) return o.r > .75 ? vec3(1., .02, .05) : vec3(.60, 0., .03);
  float l = dot(o, vec3(.36, .50, .14)), lx = dot(img(g + e.xy) - img(g - e.xy), vec3(.36, .50, .14)), ly = dot(img(g + e.yx*1.7778) - img(g - e.yx*1.7778), vec3(.36, .50, .14)), edge = step(.13, abs(lx) + abs(ly)); vec2 d = q - mix(a, b, .5); float r = length(d), n = 92., w = (atan(d.y, d.x)/6.2831853 + .5)*n, i = floor(w), h = h12(vec2(i, uV0.y)), h2 = h12(vec2(i, uV0.y + 4.)), s = step(.42, h)*step(.42*(.7 + 1.1*h2), r)*step(abs(fract(w) - .5), (.10 + .38*h2)*smoothstep(.25, 1.1, r));
  float on = uV0.x > .5 ? (1. - max(s, edge))*(1. - step(.30, l)*.0) : max(s, max(edge, step(.42, l))); return vec3(on);
}`;

const PINCH = `
vec3 draw(vec2 p){ vec2 k = vec2(1.7778, 1.), d = (p - uV0.xy)*k; vec2 e = (p - uV0.xy)/mix(uV0.xy, 1. - uV0.xy, step(uV0.xy, p)); float w = pow(max((1. - e.x*e.x)*(1. - e.y*e.y), 0.), uV0.w), a = uV1.x*w, c = cos(a), s = sin(a); d = vec2(d.x*c - d.y*s, d.x*s + d.y*c)*(1. + uV0.z*w); return img(clamp(uV0.xy + d/k, .001, .999)); }`;

const drawnIn = ([x, y], [cx, cy, much, fast], [turn]) => {
  const dx = (x / 1280 - cx) * (16 / 9),
    dy = y / 720 - cy,
    near = (v, c) => 1 - ((v - c) / (v > c ? 1 - c : c)) ** 2;
  let p = [x / 1280, y / 720];
  for (let i = 0; i < 40; i++) {
    const w = Math.max(near(p[0], cx) * near(p[1], cy), 0) ** fast,
      a = -turn * w,
      m = 1 / (1 + much * w),
      c = Math.cos(a) * m,
      n = Math.sin(a) * m;
    p = [lerp(p[0], cx + ((dx * c - dy * n) * 9) / 16, 0.7), lerp(p[1], cy + dx * n + dy * c, 0.7)];
  }
  return [p[0] * 1280, p[1] * 720];
};
const GLARED = `vec3 draw(vec2 p){ vec3 o = img(p); return min(o*(1. + uV0.x*uV0.yzw) + uV0.x*.12*o*o, vec3(1.)); }`;

const JOLTS = [
  [FALLS[1], 2.4, 0, 1],
  [TIGHT, 0.5, 1, 0],
  ...FENCE.map((z, i) => [z, 0.25, 0, i % 2 ? 1 : -1]),
  [FIRES, 0.8, 1, -0.3],
  ...STICKS.map((z, i) => [z, 0.7, [1, -1, 1, -1][i], [1, -1, -1, 1][i]]),
  ...SHOTS.map((z, i) => [z, 0.45, i % 2 ? -1 : 1, 0.6]),
  [HOLDS, 0.6, 0, -1],
  ...BURSTS.map((z, i) => [z, 0.9, i % 2 ? -0.4 : 0.4, 1]),
  [ENTERS, 1.0, -1, 0],
  [ARRIVES, 2.0, 1, 0.2],
  [TURNS[1], 0.6, 0.6, 1],
  ...STROKES.map((z, i) => [z, 0.9 + 0.1 * i, i % 2 ? -0.5 : 0.5, 1]),
  [SLAM + 1.15, 3, 1, 0.5],
  ...CLAPS.map((z, i) => [z, 0.32 + 0.06 * i, i % 2 ? 0.8 : -0.8, 0.5]),
];

async function build(S) {
  const [set, bloom, Q, fly, dust, spear, bone] = await Promise.all([
    lone(S, {
      order: 19,
      faces: ['spr_floweyface_l3_4', 'spr_floweypissed_1', 'spr_floweyface_end_11', 'spr_floweyface_end_13'],
    }),
    petals(S, { order: 49 }),
    souls(S, { n: 4, order: 50 }),
    friends(S, { n: 1900, order: 46 }),
    friends(S, { n: 1900, order: 53.2 }),
    spears(S, { n: 10, order: 45.35 }),
    bones(S, { n: 12, order: 45.36, edge: [0.28, 0.62, 1] }),
  ]);
  const deep = rush(S, { order: 0.5 }),
    close = rush(S, { order: 45.1, near: 720, dot: 2.6 }),
    fork = trident(S, { order: 45.42 }),
    boom = booms(S, { n: 4, order: 45.3 }),
    loops = hoops(S, { n: 40, order: 45.5 }),
    orbit = hoops(S, { n: 6, order: 48.9 }),
    web = silk(S, { n: 420, order: 45.425 }),
    fleet = vox(S, { n: 4, order: 45.4 }),
    rays = beams(S, { n: 120, order: 45.6 }),
    broad = blades(S, { n: 4, order: 45.55 }),
    glow = halos(S, { n: 14, order: 45.56 }),
    tails = ribbons(S, { n: 12, seg: 24, order: 45.2 }),
    shine = ribbons(S, { n: 8, seg: 24, order: 45.39, light: true }),
    wheel = ribbons(S, { n: 6, seg: 24, order: 18.9, light: true }),
    leaps = ribbons(S, { n: 3, seg: 24, order: 53.1, light: true }),
    wind = ribbons(S, { n: 36, order: 45.38 }),
    stars = impacts(S, { n: 40, order: 47 }),
    box = ours(S, { order: 52 }),
    life = lifebar(S),
    boss = bossbar(S);
  orbit.p.fresh = true;
  box.p.fresh = true;
  leaps.p.fresh = true;
  const G = pt(FAR),
    code = written(S, [['> import ', WHITE]], K * G, 53),
    said = WORDS.map((w) =>
      sprite(S, lettered(S, w), { k: K * G, x: 0, y: 0, z: 0, order: 53, vis: false, v1: [...WHITE, 1] }),
    ),
    caret = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(1.); }',
      w: 8 * K * G,
      h: 15 * K * G,
      x: 0,
      y: 0,
      order: 53,
      vis: false,
    });
  let tf = 0,
    hits = [],
    pinch = null;
  const own = await pulled(S, { order: 58 });
  set.ride(poseAt, SET.when(SET.THROUGH) - 0.02, when(END) + 0.1, {
    seed: 3,
    cuts: [U.when(0) + (LAST.DARK - LAST.END) * SIX, ...U.JUMPS.map(U.when)],
  });
  const two = (s, z) => {
      const f = Math.floor(past(s, z) * 60 + 1e-3);
      return f < 0 || f > 3 ? 0 : f < 2 ? 1 : 2;
    },
    tribute = (s) => two(s, FALLS[1]),
    last_ = (s) => two(s, SLAM);
  const face = (s, t) => {
    const n = Math.floor(t * 15),
      x = 3 * (hash(n) - 0.5),
      own = (f, o = {}) => ({ n: f, k: f.includes('face') ? 1.24 : 0.94, x, y: -3, far: 0.4, torn: 0, ...o }),
      pant = () => {
        const q = LAST.panting(t, n);
        return { ...q, x: q.x * 0.6 };
      };
    if (s < FALLS[0] + 1.5) return pant();
    if (s >= LOOKS[0] && s < BOLTS) {
      const r = s >= LOOKS[1] ? 1 : -1;
      return own('spr_floweysideshock_0', { sx: -r, x: 8 * r + 0.6 * x, far: 0.8 });
    }
    if (s >= STILL) return own('spr_floweyface_end_13', { x: 0 });
    if (s < 16) return own('spr_floweyface_end_13', { x: 0.7 * x });

    if (s < ENTERS)
      return BURSTS.some((z, i) => s >= z && s < z + 2.6 + 0.3 * i)
        ? own('spr_floweyface_end_13', { x: 1.6 * x, far: 0.8 })
        : s < GIVES[4]
          ? pant()
          : own('spr_floweyface_end_11', { x: 1.3 * x });
    if (s < WIDE[0])
      return STROKES.some((z) => s >= z && s < z + 2.4)
        ? own('spr_floweyface_end_13', { x: 1.6 * x, far: 0.8 })
        : own('spr_floweyface_end_11', { x: 1.5 * x });
    if (s < SPITS - 1.2)
      return own('spr_floweyface_end_13', { x: 2 * x, far: 0.4 + 1.6 * Math.exp(-Math.max(0, past(s, SLAM)) / 0.2) });
    if (s < DRAWS + 3) return own(`spr_floweypissed_${Math.floor(t * 9) % 2}`, { x: 1.4 * x });
    const k = norm(s, DRAWS + 3, STILL);
    return own(Math.floor(t * 6) % 3 ? 'spr_floweygonk_0' : 'spr_floweyhurt_0', {
      x: (1.4 + 3 * k) * x,
      far: 0.5 + 2 * k,
      torn: 5 * k * hash(n * 2.3),
    });
  };

  const light = (s, t, o) => {
    const q = F2.light(U.END + s, t, o),
      T = where({ ...o, k: 0 }, [0, 0, 0]),
      w = E.io(norm(s, 9, 14)),
      c = shines(s),
      dim = s > STILL ? 0.25 : 1,
      k = (0.9 + 1.3 * charge(s) + 1.5 * Math.min(1.5, surge(s))) * w * dim;
    q.front[1][3] *= 1 - 0.6 * w;
    q.front.push([T[0] + 250, T[1] + 170, T[2] + 420, 2.6 * k, mix3(c, WHITE, 0.15), 700]);
    if (s >= BURST) q.front.push([T[0] + 120, T[1] + 90, T[2] + 360, 5 * Math.exp(-past(s, BURST) / 0.22), WHITE, 700]);
    return q;
  };
  return {
    cuts: [],
    dom(t, fx) {
      const s = since(t),
        l = lens(s),
        d = drawing(t),
        b = tri(s),
        o = poseAt(t),
        here = heart(s),
        trib = tribute(s),
        last = last_(s),
        load = s < STILL ? norm(s, DRAWS, STILL) : 0,
        D = {
          P: [],
          V: [],
          T: [],
          F: [],
          S: [],
          B: [],
          W: [],
          A: [],
          L: [],
          K: [],
          H: [],
          G: [],
          I: [],
          O: [],
          Q: [],
          R: [],
        };
      tf = t;
      embers(D, s, l);
      loses(D, s, l);
      glim(D, s, l, d);
      if (b) {
        wakes(D, s, l);
        if (s > FALLS[1]) {
          web_(D, s, l);
          fence(D, s);
          jaws(D, s, l, d);
          lances(D, s);
          guns(D, s, l);
          hands(D, s, l, d);
          through(D, s, l);
          circles(D, s, l, b);
          opens(D, s, b);
          lends(D, s, l);
          bursts(D, s, b);
          rushes(D, s, b, l);
          claps(D, s, b);
          arcs(D, s, l, d, b);
          lastOf(D, s, l, d);
          inflow(D, s, l);
        }
      }
      F2.lights(D, U.END + s, d, (q) => lens(q - U.END));
      D.F.push(...flown(CHIPS, s, SIX, 1400).filter((q) => l.eye[2] - q.z > 90), ...riding(s));
      D.I.push(
        ...STARS.map((h) => ({
          ...h,
          ...(h.on && s >= h.z && s < h.z + 4 ? { at: h.on(s, l), rays: s < h.z + 1.1 ? h.rays : 0 } : {}),
          age: past(s, h.z),
        })),
      );
      hits = D.I;
      if (s >= STILL) {
        D.O.length = 0;
        D.A.length = 0;
        D.I.length = 0;
        D.F.length = 0;
      }
      if (last) for (const k of ['O', 'Q', 'I', 'W', 'V']) D[k].length = 0;
      const fear =
        [...BURSTS, ...STROKES].reduce((a, z) => a + (s >= z ? 0.025 + 0.5 * Math.exp(-past(s, z) / 0.1) : 0), 0) +
        (s >= SLAM ? 0.1 + 1.1 * Math.exp(-past(s, SLAM) / 0.2) : 0);
      set.set(t, {
        stumps: false,
        rack: false,
        light: light(s, t, o),
        soot: 0.58,
        glow: 0.12,
        white: trib || last ? 1 : 0,
        noise: {
          flash: 0,
          c: WHITE,
          snow: clamp(0.04 + 0.22 * fear + 0.2 * load * hash(d)),
          bars: hash(Math.floor(t * 20)) < 0.3 * fear + 0.25 * load ? 0.55 : 0,
        },
        face: face(s, t),
        smoke: 1,
        smokes: [0.31, 0.32, 0.36],
        sparks: s >= STILL ? 0 : 1.5,
      });
      fly.set(D.F);
      dust.set([...crumbs(s, l), ...D.P]);
      boom.set(rainbows(s, b), [...tube(s), 190]);
      spear.set(D.S);
      bone.set(D.B);
      web.set(D.L);
      tails.set(D.W);
      shine.set(D.V);
      wheel.set(D.R);
      leaps.set(D.T);
      wind.set(airs(s, l));
      rays.set(D.A, t);
      broad.set(D.K);
      glow.set(D.H);
      fleet.set(D.G, {
        lamps: [
          [[640, -400, 900], [1.4, 1.3, 1.5], 2600],
          [[-300, 500, 500], [0.9, 0.2, 0.7], 1500],
          [[1500, 300, 300], [0.7, 0.6, 0.2], 1500],
          [[640, 306, 400], [0.5, 0.5, 0.6], 900],
        ],
        all: [0.24, 0.22, 0.28],
        low: 0.4,
      });
      stars.set(D.I);
      loops.set(D.O, [...tube(s), 120]);
      orbit.set(D.Q);
      {
        const p = place(l, BOX.x, BOX.y, FAR),
          open = E.outs(norm(s, 0.05, 0.95)) * (1 - E.in(norm(s, 123.6, 125.6)));
        box.set(
          open > 0.01 && !last
            ? { x: p[0], y: p[1], z: p[2], w: BOX.w * open * G, h: BOX.h * G, dot: G, line: 5 }
            : null,
        );
      }

      if (last)
        fx.trip = [
          {
            frag: IMPACT,
            v0: [last - 1, 1, 5 + 3 * last, 0.34],
            v1: [here[0] / 1280, here[1] / 720, 0.15, 120],
            v2: [here[0] / 1280, here[1] / 720, 0.034, last < 2 ? -1 : 0],
          },
        ];
      else if (trib)
        fx.trip = [
          {
            frag: KING,
            v0: [trib - 1, trib * 3 + 5, 0, 0],
            v1: [...seen(l, spot(b, 4)).slice(0, 2), ...seen(l, spot(b, LONG)).slice(0, 2)].map(
              (v, i) => v / (i % 2 ? 720 : 1280),
            ),
            v2: [here[0] / 1280, here[1] / 720, 0, 0],
          },
        ];
      else {
        const shine =
            [
              [FALLS[1] + 0.85, 0.6],
              ...BURSTS.map((z) => [z, 0.35]),
              [ENTERS, 0.4],
              [ARRIVES, 0.9],
              ...STROKES.map((z) => [z, 0.45]),
            ].reduce((a, [z, k]) => (s >= z && s < z + 6 ? a + k * Math.exp(-past(s, z) / 0.05) : a), 0) +
            (s >= BURST ? 0.5 * Math.exp(-past(s, BURST) / 0.08) : 0),
          trip = [];
        pinch = null;
        if (load > 0) {
          const p = tipAt(s, l),
            beat = CLAPS.reduce((a, z) => a + (s >= z ? Math.exp(-past(s, z) / 0.07) : 0), 0);
          trip.push(
            (pinch = {
              frag: PINCH,
              v0: [p[0] / 1280, p[1] / 720, 0.42 * load ** 1.3 + 0.14 * beat, lerp(3.6, 2, load)],
              v1: [0.45 * load ** 2, 0, 0, 0],
            }),
          );
        }
        if (shine > 0.02) trip.push({ frag: GLARED, v0: [shine, ...mix3(shines(s), WHITE, 0.5)] });
        fx.trip = trip;
      }
      fx.chroma +=
        0.004 * Math.min(1.5, surge(s)) * (s > SLAM ? 1 : 0.4) +
        (s >= BURST ? 0.012 * Math.exp(-past(s, BURST) / 0.15) : 0) +
        0.004 * load;
      Object.assign(fx, { vignette: 0.22, bloom: s >= STILL ? 0.05 : s >= SLAM ? 0.1 : 0.2 });
      if (s > TURNS[0] + 0.6 && s < TURNS[1] - 0.9) Object.assign(fx, { least: 84, most: 1.75 });
      else fx.least = turning(s) ? 32 : 12;
    },
    pose(t, c, world) {
      const sf = since(tf),
        trib = tribute(sf),
        last = last_(sf),
        s = last ? sf : sf < SLAM ? Math.min(since(t), SLAM - 1e-3) : since(t),
        l = lens(s),
        l0 = lens(sf),
        u = clamp((t - tf) / SH + 0.5),
        b = tri(trib ? Math.max(sf, FALLS[1] + 0.06) : s),
        load = norm(s, DRAWS, STILL),
        still = s >= STILL,
        at = (x, y) => place(l, x, y, FAR);
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      shift(c, l);
      let jx = 0,
        jy = 0;
      for (const [z, hard, x, y] of JOLTS) {
        const v = (s - z) * SIX;
        if (v < 0 || v > 1 || still || last) continue;
        const k = 11 * hard * kick(v, 0.17, 0.5);
        jx += k * x;
        jy += k * y;
      }
      c.x -= jx;
      c.y -= jy;

      const tip = b ? tipAt(s, l) : [640, 360];
      if (s < 7) {
        const q = F2.behind(U.END + s),
          v = seen(l, place(U.L0, ...q.at, 16000));
        deep.show({ ...q, l, at: v.slice(0, 2), bri: q.bri * (1 - norm(s, 0, 7)) });
      } else
        deep.show(
          load > 0 && !still
            ? {
                l,
                at: tip.slice(0, 2),
                run: -(1.4 * (s - DRAWS) + 0.16 * (s - DRAWS) ** 2),
                drift: -(0.05 * (s - DRAWS) + 0.012 * (s - DRAWS) ** 2),
                turn: -(0.03 * (s - DRAWS) + 0.006 * (s - DRAWS) ** 2),
                lines: 0.42 * load,
                storm: 0.85 * E.out(norm(load, 0, 0.6)),
                bri: 0.08 + 0.26 * load ** 1.4,
                white: 0.5,
                core: lerp(210, 46, load),
                long: 0.75,
              }
            : null,
        );
      close.show(
        load > 0.25 && !still
          ? {
              l,
              at: tip.slice(0, 2),
              run: -(2.2 * (s - DRAWS) + 0.22 * (s - DRAWS) ** 2) - 7,
              lines: 0.22 * norm(load, 0.25, 1),
              white: 0.6,
              core: 190,
              thick: 1.3,
              long: 0.8,
              seed: 9,
              free: [...seen(l, tube(s, true)).slice(0, 2), 40],
            }
          : null,
      );
      set.show(t, u);
      fly.shut(u);
      dust.shut(u);
      spear.shut(u);
      bone.shut(u);
      web.show();
      tails.show();
      shine.show();
      wheel.show();
      leaps.show();
      wind.show();
      rays.show();
      broad.show();
      glow.show();
      fleet.shut(u);
      if (turning(sf)) {
        const D = { O: [], Q: [], R: [] };
        wakes(D, s, l);
        circles(D, s, l, b);
        opens(D, s, b);
        bursts(D, s, b);
        wheel.set(D.R);
        loops.set(D.O, [...tube(s), 120]);
        stars.set(hits.map((h) => (h.on ? { ...h, at: h.on(s, l) } : h)));
      }
      stars.show();
      loops.show();
      orbit.show();

      boom.show();
      const hot = s >= SLAM;
      fork.show(
        b && {
          ...b,
          states: L.states(s),
          at: [
            b.at[0] + 0.8 * (hash(u * 71.3 + 1) - 0.5) * pt(l.eye[2] - b.at[2]),
            b.at[1] + 0.8 * (hash(u * 53.7 + 2) - 0.5) * pt(l.eye[2] - b.at[2]),
            b.at[2],
          ],
          parts: parts(s),
          pulses: still ? [] : pulses(s),
          charge: still ? 1 : charge(s),
          clock: s * SIX,
          run: ran(Math.min(s, STILL)),
          white: last || new_(s, FALLS[1] + 0.85, 1) ? 1 : 0,
          lift: hot ? 0.45 + 0.5 * load : 0.75,
          leak: hot ? 0 : 1,
          red: s < TURNS[1] - 2 ? 1 : 0,
          core: 1,
          veil: hot ? 0.03 : 0.07,
          air: still
            ? 0.05
            : last
              ? 0
              : hot
                ? 0.6 + (s < DRAWS + 2 ? 0.75 : 0.5) * Math.min(1.6, surge(s))
                : 0.9 + 0.75 * Math.min(1.6, surge(s)),
          reach: still ? 0.3 : 1 + 0.35 * load,
          mist: 0.8,
        },
      );
      {
        const m = less(place(l, BOX.x, BOX.y, FAR), place(l0, BOX.x, BOX.y, FAR)),
          q = place(l0, BOX.x, BOX.y, FAR);
        Object.assign(box.p, { x: m[0], y: m[1], z: m[2], px: q[0], py: q[1], rz: l.roll });
        Object.assign(dust.p, { x: m[0], y: m[1], z: m[2] });
        const w = less(place(l, 640, 360, FAR), place(l0, 640, 360, FAR));
        Object.assign(wind.p, { x: w[0], y: w[1], z: w[2] });
      }
      box.show();
      bloom.set(L.bloom(s, l), { clock: t - 320 });
      bloom.show(c);
      {
        const big = 24 * (224 / 256) * 1.14 * (still ? 1.42 : 1 + 0.9 * load ** 2),
          top = b && s >= ENTERS,
          h = heart(s),
          D = b && s >= ENTERS ? seen(l, spot(b, ride(s)))[2] : FIGHT,
          seenAt = [h[0] + jx / pt(D), h[1] + jy / pt(D)];
        Q.set(top ? [] : [{ at: place(l, ...h, D), h: big * pt(D), tile: [0, 0], clock: t }], c);
        own.set(top ? { at: pinch ? drawnIn(seenAt, pinch.v0, pinch.v1) : seenAt, h: big, ...strain(s - END) } : null);
      }
      life.show(1);
      boss.show(t, { ink: trib });

      const x0 = BOX.x - BOX.w + 26,
        n = s < ERASED[0] ? TYPED.filter((z) => s >= z).length : ERASED.filter((z) => s < z).length,
        told = SAYS.filter((z) => s >= z - 1e-6).length,
        q = at(x0, BOX.y),
        here = s < SAYS[0];
      code.show(here ? n : 0, q[0], q[1], q[2] + 1);
      said.forEach((p, i) => {
        if (i >= told || s >= LEAVES[i] || last) {
          p.vis = false;
          return;
        }
        const e = past(s, SAYS[i]),
          w = at(letterX(i), BOX.y);
        Object.assign(p, {
          vis: true,
          x: w[0] - p.w / 2,
          y: w[1] - p.h / 2,
          z: w[2] + 1,
          px: p.w / 2,
          py: p.h / 2,
          rz: l.roll,
          s:
            1 +
            0.36 * Math.exp(-e / 0.045) +
            [BURSTS[i], OPENS[i], BURST].reduce(
              (a, z) => a + (s >= z ? (z === BURST ? 0.16 : 0.42) * Math.exp(-past(s, z) / 0.075) : 0),
              0,
            ),
          v1: [
            ...(s < BURSTS[i] || [BURSTS[i], OPENS[i], BURST].some((z) => new_(s, z, 1)) || last ? WHITE : INKS[i]),
            1,
          ],
        });
      });
      {
        const near = [...TYPED, ...ERASED, ...SAYS].some((z) => s >= z && s < z + 1.2),
          blink = near || Math.floor(s * 0.5) % 2 === 0,
          cx =
            here && n > 0
              ? x0 + 8 * n * K + 2 * K
              : told
                ? letterX(told - 1) + (4 * WORDS[told - 1].length + 2) * K
                : here && s < ERASED[8]
                  ? x0
                  : letterX(0) - 4 * WORDS[0].length * K,
          w = at(cx, BOX.y - 7.5 * K);
        Object.assign(caret, {
          vis: s > 0.4 && s < LEAVES[0] - 1 && blink && told < TEXT.length,
          x: w[0],
          y: w[1],
          z: w[2] + 1,
        });
      }
    },
  };
}
export const F2E = [{ id: 'f2e', name: '终局 · 七彩三叉戟', t0: when(0), t1: when(END), build }];
