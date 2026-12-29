import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { aim } from '../ui/lake.js';
import { bossbar } from '../ui/bossbar.js';
import { pulled } from '../ui/pulled.js';
import { lone, where, back, chips } from '../ui/lone.js';
import { rush } from '../ui/rush.js';
import { friends, drawing } from '../ui/friends.js';
import { impacts, squares, flown } from '../ui/impact.js';
import { silk } from '../ui/silk.js';
import { halos } from '../ui/skulls.js';
import { IMPACT } from '../ui/show.js';
import { trident, bones } from '../ui/trident.js';
import { strands, booms, WARP, BOW } from '../ui/flight.js';
import { panes, letters, WIDE, HIGH, LANE } from '../ui/panes.js';
import { splits } from '../ui/splits.js';
import { wreck, cloud, spray } from '../ui/wreck.js';
import { LEFT, K as WK, MX as WX, MY as WY } from '../data/wound.js';
import * as SET from './f2a.js';
import * as LAST from './f2c.js';
import * as F2 from './f2d.js';
import * as U from './union.js';
import * as L from './lend.js';
import { F as F_, SH, FIGHT, mix3, add, place, pt, seen, shift, WHITE, lifebar } from './end.js';
import * as H from './hurl.js';
import { strain } from './strain.js';
export * from './hurl.js';
const {
  END,
  when,
  since,
  less,
  unit,
  NEON: C,
  SEAT,
  LONG,
  DOT,
  SNAP,
  DRAWN,
  BOOMS,
  SHIELDS,
  CHECKS,
  STANDS,
  SPURTS,
  TOUCHES,
  THROUGH,
  GOES,
  OUT,
  OPENS,
  WHITE_,
  air,
  blows,
  VAIR,
  FLIES,
  FLIES2,
  axis,
  dots,
  swings,
  gap,
  POPS,
  setAt,
  poseAt,
  tube,
  tri,
  lens,
  heart,
  goal,
  panesAt,
  spot,
  nose,
  JERKS,
  onWay,
  thrown,
} = H;

const DS = SH / SIX;

const stands = (s) => E.soft(norm(s, CHECKS, STANDS)) * (1 - norm(s, SPURTS, SPURTS + 0.3)),
  rushes = (s) => norm(s, SPURTS, SPURTS + 0.3);
const past = (s, z) => (s - z) * SIX,
  mul = (a, k) => a.map((v) => v * k),
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  across = (d) => {
    const x = unit([d[2], 0, -d[0]]);
    return [x, unit([d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]])];
  };

const KICKS = [2, 6, 12, 14, 18, 22, 28, 34, 38, 46, 50, 54, 62, 65, 70, 76, 82, 86, 90, 92, 94],
  pulses = (s, from = -6, k = 1) =>
    KICKS.flatMap((z) => {
      const u = (s - z) / 2;
      return u < 0 || u > 1.3 ? [] : [[lerp(from, LONG, Math.min(1.02, u) ** 1.1), k * (1 - norm(u, 1, 1.3))]];
    }),
  beat = (s, T = 0.12) => KICKS.reduce((a, z) => (s >= z && s < z + 6 ? Math.max(a, Math.exp(-past(s, z) / T)) : a), 0);

const B0 = tri(0),
  LEFT_ = (s) => add(B0.at, mul(FLIES, -air(s))),
  ROUND = [
    [0, 9, 60, 1500, 230, 2.2, FLIES],
    [0.7, 8, 40, 1050, 130, 1.5, unit([0.3, -0.22, 1])],
    [1.5, 7.5, 30, 780, 90, 1.2, unit([-0.55, 0.35, 0.8])],
  ];
const DUST = Array.from({ length: 44 }, (_, k) => {
  const h = (j) => hash(k * 5.77 + j * 1.61 + 3),
    a = 6.283 * h(0),
    z = 2 * h(1) - 1,
    r = Math.sqrt(1 - z * z);
  return {
    v: mul([r * Math.cos(a), r * Math.sin(a), z], 500 + 5200 * h(2) ** 1.4),
    T: 0.35 + 0.75 * h(3),
    s: h(4) < 0.4 ? 2.2 : 1.4,
    c: h(5) < 0.3 ? WHITE : h(5) < 0.42 ? [0.55, 0.55, 0.6] : C[k % 7],
  };
});
const leaves = (D, s, l) => {
  if (s < SNAP || s > 12) return;
  const v = past(s, SNAP),
    d = (z) => {
      const v = Math.max(0, past(z, SNAP));
      return 0.17 * (1 - Math.exp(-v / 0.17)) + 0.03 * v;
    },
    [A, B] = [s - DS / 2, s + DS / 2].map((z) => [LEFT_(z), d(z)]);
  for (const q of DUST) {
    if (v > q.T) continue;
    const p = A[0].map((x, c) => x + q.v[c] * A[1]),
      far = l.eye[2] - p[2];
    if (far < 90) continue;
    D.F.push({
      k: 'dot',
      x: p[0],
      y: p[1],
      z: p[2],
      to: [...B[0].map((x, c) => x + q.v[c] * B[1] - p[c]), 0],
      s: q.s * (v > 0.6 * q.T ? 0.5 : 1) * Math.max(1, 1.1 * pt(far, l)),
      c: q.c,
    });
  }
};
const first = (R, s) => {
  if (s >= SNAP && s < 12)
    ROUND.forEach(([z, T, r0, r, w, lit, out], i) => {
      const u = (s - SNAP - z) / T;
      if (u >= 0 && u < 1)
        R.push({
          at: LEFT_(s),
          out,
          r: r0 + r * E.out(u),
          w: w * (0.3 + 0.7 * E.out(u)),
          lit: lit * (1 - u) ** 1.3,
          mist: 0.95,
          hue: 0.33 * i + 0.5 * u,
          seed: 3 + 7 * i,
        });
    });
};

const glim = (s, l, d) => {
  const T = tube(s),
    f = l.eye[2] - T[2],
    k = norm(Math.log2(f / 3300), 0.9, 2.6);
  return k <= 0
    ? []
    : [
        {
          a: T,
          b: [T[0] + pt(f, l), T[1], T[2]],
          w: lerp(30, 19, k) * pt(f, l),
          c: [0.82, 0.93, 1],
          k: (0.62 + 0.3 * hash(d)) * k,
        },
      ];
};

const STROKES = Array.from({ length: 250 }, (_, k) => {
    const h = (j) => hash(k * 7.13 + j * 1.37 + 11);
    return {
      a: 6.283 * h(0),
      r: 120 + 600 * h(1) ** 1.1,
      w: h(2),
      long: 80 + 190 * h(3),
      c: h(4) < 0.28 ? WHITE : C[Math.floor(h(5) * 7)],
      fine: 0.45 + 0.9 * h(6) ** 2,
    };
  }),
  LEN = 2900;
const strokes = (D, s, l) => {
  const on = norm(s, 3, 6),
    lit = 1.05 * (1 - norm(swings(s), 0.15, 0.9));
  if (on <= 0 || lit <= 0) return;
  const Z = axis(s),
    [X, Y] = across(Z),
    e0 = dot3(less(l.eye, B0.at), Z),
    run = air(s) + e0;
  for (const [k, q] of STROKES.entries()) {
    if (k / STROKES.length > on) break;
    const w = (((q.w * LEN - run) % LEN) + LEN) % LEN,
      p = B0.at.map((x, c) => x + Z[c] * (e0 + w + 30) + q.r * (X[c] * Math.cos(q.a) + Y[c] * Math.sin(q.a))),
      e = add(p, mul(Z, q.long));
    if (l.eye[2] - Math.max(p[2], e[2]) < 20) continue;
    D.L.push({
      a: p,
      b: e,
      fine: q.fine * (1 + 1.3 * norm(w, 700, 0)),
      c: q.c,
      lit,
      gone: [norm(w, LEN - 200, LEN), 1],
      seed: k,
    });
  }
};
const slip = (v) => (v < 2 ? (v * v) / 4 : v - 1) * VAIR * SIX,
  shots = (R, s) =>
    BOOMS.forEach((z, i) => {
      const v = s - z;
      if (v < 0 || v > 4) return;
      const b = tri(s),
        u = v / 4,
        k = lerp(1, 0.3, swings(s)) * dots(s);
      R.push({
        at: add(spot(b, 216 - 60 * E.out(norm(v, 0, 1.6))), mul(axis(s), -slip(v))),
        out: unit(mix3(nose(b), [0.4 * (hash(i) - 0.5), 0.4 * (hash(i + 9) - 0.5), -1], 0.4 * (1 - swings(s)))),
        r: (5 + 96 * E.out(u) + 40 * u) * k,
        w: (7 + 40 * E.out(u)) * k,
        lit: 1.55 * (1 - 0.55 * u) * (1 - norm(u, 0.8, 1)),
        mist: 1,
        hue: 0.21 * i + 0.3 * u,
        seed: 5 + 3 * i,
      });
    });

const PITCH = 104,
  SPUN = (() => {
    const o = [0];
    for (let i = 1; i <= 7500; i++) {
      const s = SNAP + i * 0.01;
      o.push(o[i - 1] - lerp((6.2832 / PITCH) * ((air(s) - air(s - 0.01)) / DOT), 0.0055, E.io(norm(s, 3.6, 7))));
    }
    return o;
  })(),
  spun = (s) => {
    const x = clamp((s - SNAP) * 100, 0, SPUN.length - 1.001),
      i = Math.floor(x);
    return lerp(SPUN[i], SPUN[i + 1], x - i);
  };
const twined = (s, b) => {
  const u = swings(s),
    q = stands(s),
    z = rushes(s),
    to = -Math.min(lerp(lerp(1500, 420, E.io(norm(s, 3.6, 7))), lerp(210, 700, z), u), (air(s) / DOT) * 0.985),
    w = E.io(norm(s, 4, 7.6)),
    from = lerp(176, 162, u);
  return {
    ...b,
    from,
    to,
    r: [lerp(5, 8, w), lerp(lerp(15, 92, w), lerp(lerp(40, 11, q), 58, z), u)],
    turns: (from - to) / lerp(PITCH, lerp(84, 170, z), u),
    spin: spun(s) - 2.6 * q,
    lit: lerp(1.25, 0.95, w) + 0.15 * u + 0.35 * beat(s) * (1 - q) + 0.7 * z,
    run: 0.5 * s,
    w: [lerp(0.8, 0.7, u), lerp(1.5, lerp(2.2, 1.5, u), w)],
    near: lerp(lerp(60, 210, w), 120, u),
  };
};

const SAID = { ERROR: 2, 'NO!': 3, STOP: 3 },
  WORDS = Object.keys(SAID),
  BITS = Object.fromEntries(WORDS.map((w) => [w, letters(w, SAID[w])]));
const shields = (D, s, l) => {
  const P = panesAt(s);
  for (const q of P) {
    if (q.age < 0 || q.age > 1) continue;
    const big = SAID[q.word],
      e = (1 - Math.exp(-2.6 * q.age)) / 2.6;
    BITS[q.word].forEach(([x, y], j) => {
      const h = (k) => hash(j * 3.71 + q.i * 17.3 + k * 1.93),
        T = 0.42 + 0.5 * h(0);
      if (q.age > T) return;
      const u = x + big / 2,
        v = y + big / 2,
        a = u - q.hit[0],
        b = v - q.hit[1],
        r = Math.hypot(a, b) + 1,
        fast = 240 + 1000 * h(1) ** 1.6,
        w = 0.25 + 0.65 * h(2),
        V = q.wind.map((o, c) => ((q.x[c] * a + q.y[c] * b) / r) * fast + o * w + 420 * (h(3 + c) - 0.5)),
        p = q.at.map((o, c) => o + (q.x[c] * (u - WIDE / 2) + q.y[c] * (v - HIGH / 2)) * q.s + V[c] * e),
        far = l.eye[2] - p[2];
      if (far < 60) return;
      D.F.push({
        k: 'dot',
        x: p[0],
        y: p[1],
        z: p[2],
        to: [...mul(V, SH * Math.exp(-2.6 * q.age)), 0],
        s: Math.max(Math.min(q.s, 6.5) * big * (h(6) < 0.3 ? 1 : 0.62) * (1 - 0.55 * (q.age / T)), 1.7 * pt(far, l)),
        c: q.age < 0.045 || h(7) < 0.28 ? WHITE : C[j % 7],
      });
    });
    D.I.push({
      at: add(q.tip, mul(q.dir, -6)),
      r: 62,
      age: q.age,
      c: C[(q.i * 3) % 7],
      dot: 1.7,
      rays: 13,
      turn: hash(q.i),
      seed: q.i + 3,
    });
  }
};
const windows = (s) => panesAt(s).map((q) => ({ ...q, word: WORDS.indexOf(q.word) }));

const RUSHES = Array.from({ length: 240 }, (_, k) => {
    const h = (j) => hash(k * 4.93 + j * 1.57 + 21);
    return {
      u: 1900 * (h(0) - 0.5),
      v: 1500 * (h(1) - 0.5),
      w: h(2),
      long: 120 + 330 * h(3),
      c: h(4) < 0.4 ? WHITE : C[Math.floor(h(5) * 7)],
      fine: 0.4 + 0.9 * h(6) ** 2,
    };
  }),
  AMID = add(H.tube(TOUCHES), [250, 120, 160]);
const beside = (D, s, l) => {
  const k = blows(s) * norm(swings(s), 0.1, 0.8);
  if (k < 0.03) return;
  const N = 4200,
    off = thrown(s),
    run = 1.1 * air(s) + off,
    Z = axis(s),
    [X, Y] = across(Z);
  for (const [i, q] of RUSHES.entries()) {
    const w = ((((q.w * N - run) % N) + N) % N) - N * 0.55,
      p = AMID.map((x, c) => x + X[c] * q.u + Y[c] * q.v + Z[c] * (w + off)),
      far = l.eye[2] - p[2];
    if (far < (s < THROUGH ? 200 : 620)) continue;
    D.L.push({
      a: p,
      b: add(p, mul(Z, q.long * k)),
      fine: q.fine,
      c: q.c,
      lit: s < THROUGH ? 0.8 + 0.25 * Math.min(1, k) : 1.05 * Math.min(1, 2 * k),
      gone: [0, 1],
      seed: i,
    });
  }
};

const along = (s, from) => mul(FLIES2, thrown(s) - thrown(from));

const HOLES = (() => {
    const o = setAt(THROUGH + 1.6),
      b = tri(THROUGH + 1.6),
      T = where(o, [0, 0, 0]),
      X = less(where(o, [1, 0, 0]), T),
      Y = less(where(o, [0, 1, 0]), T),
      N = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]],
      D = nose(b);
    return [
      [0, 88, 13, 3],
      [-9.9, 60, 9, 7],
      [9.9, 60, 9, 11],
    ].map(([v, ...q]) => {
      const P = less(spot(b, 200, v), T),
        k = dot3(P, N) / dot3(D, N),
        p = P.map((a, i) => a - D[i] * k);
      return [dot3(p, X) / dot3(X, X), dot3(p, Y) / dot3(Y, Y), ...q];
    });
  })(),
  CRACKS = HOLES.flatMap(([x, y, r, rays, seed]) =>
    splits(r, { seed, rays }).map(([a, b, w, k]) => ({ a: [x + a[0], y + a[1]], b: [x + b[0], y + b[1]], w, k })),
  ).filter((q) =>
    [q.a, q.b, q.a.map((v, i) => (v + q.b[i]) / 2)].every(
      ([x, y]) =>
        (Math.abs(x) / 112) ** 4 + (Math.abs(y) / 86) ** 4 < 1 &&
        LEFT[Math.floor((WY + WK * y) / 8)]?.[Math.floor((WX + WK * x) / 8)] === '#',
    ),
  );
const cracks = (D, s) => {
  if (s < THROUGH) return;
  const o = setAt(s),
    u = (s - THROUGH) / 0.8,
    light = 0.35 + 0.65 * norm(s, OPENS[0], 94),
    new_ = Math.exp(-past(s, THROUGH) / 0.12);
  for (const [i, q] of CRACKS.entries())
    if (q.w < u)
      D.C.push({
        a: where(o, [...q.a, 5]),
        b: where(o, [...q.b, 5]),
        fine: 0.25 + (0.35 + 0.6 * light) * q.k,
        c: mix3(C[i % 7], WHITE, 0.45 + 0.5 * light),
        lit: 0.45 + 0.8 * light + 0.8 * new_,
        seed: i,
        u: [0, 0.2],
      });
};

const REF = 90,
  OREF = { ...setAt(REF), k: 0 },
  LREF = lens(REF),
  WREF = along(REF, THROUGH + 0.3),
  RODS = bones(tri(REF)),
  EDGES = [
    [-142, -127],
    [203, -127],
    [203, 127],
    [-142, 127],
  ].flatMap(([x, y]) => [0, -128].map((z) => seen(LREF, where(OREF, [x, y, z])))),
  HIS = [0, 1].map((i) => [Math.min(...EDGES.map((p) => p[i])), Math.max(...EDGES.map((p) => p[i]))]);
const roomy = (p, r, taken) => {
  const P = add(p, WREF),
    q = back(OREF, P),
    in_ = (a, b, c) =>
      q[0] > a[0] - r && q[0] < a[1] + r && q[1] > b[0] - r && q[1] < b[1] + r && q[2] > c[0] - r && q[2] < c[1] + r;
  if (
    in_([-150, 211], [-135, 135], [-244, 14]) ||
    in_([-200, 240], [110, 350], [-180, 90]) ||
    in_([50, 225], [-275, -120], [-100, 30])
  )
    return false;
  if (
    RODS.some(([a, b, ra, rb]) => {
      const u = less(b, a),
        t = clamp(dot3(less(P, a), u) / dot3(u, u));
      return Math.hypot(...less(P, a).map((v, i) => v - u[i] * t)) < r + Math.max(ra, rb) + 12;
    })
  )
    return false;
  const s = seen(LREF, P),
    d = (r * F_) / s[2];
  if (s[2] < 700 || s[0] < d * 0.4 || s[1] < 46 + d || s[0] > 1300 || s[1] > 700) return false;
  if (
    P[2] > OREF.z - 60 &&
    s[0] > HIS[0][0] - d &&
    s[0] < HIS[0][1] + d &&
    s[1] > HIS[1][0] - d &&
    s[1] < HIS[1][1] + d
  )
    return false;
  return (
    r < 14 ||
    taken.every((t) => {
      if (t[3] < 14) return true;
      const o = seen(LREF, add(t, WREF));
      return Math.hypot(s[0] - o[0], s[1] - o[1]) > 0.8 * (d + (t[3] * F_) / o[2]);
    })
  );
};

const [BX, BY] = across(FLIES2),
  REAR = where(setAt(THROUGH + 0.3), [20, 4, -225]),
  TOWARDS = spray(30, onWay(30), unit([0.62, 0.2, 0.95]), {
    fast: 5200,
    open: 0.85,
    seed: 21,
    big: [0.08, 0.4],
    lasts: 0.7,
  }),
  HANGS_ = cloud(
    REAR,
    Array.from({ length: 104 }, (_, i) => 0.075 + 0.8 * (1 - i / 104) ** 3),
    {
      seed: 3,
      hang: 0.11,
      may: roomy,
      ends: (h) => {
        const a = 6.283 * h(4),
          w = 1.85 * h(5) ** 0.75,
          r = 260 + 820 * h(6) ** 0.9;
        return REAR.map(
          (x, c) => x + r * (FLIES2[c] * Math.cos(w) + Math.sin(w) * (BX[c] * Math.cos(a) + BY[c] * Math.sin(a))),
        );
      },
    },
  ),
  SNOW = Array.from({ length: 560 }, (_, k) => {
    const h = (j) => hash(k * 3.91 + j * 1.83 + 31),
      a = 6.283 * h(0),
      r = 0.72 * h(1) ** 0.6,
      v = 700 + 6200 * h(2) ** 1.5;
    return {
      v: FLIES2.map((w, c) => v * (w + r * (BX[c] * Math.cos(a) + BY[c] * Math.sin(a)))),
      T: 0.45 + 0.75 * h(3),
      s: h(4) < 0.12 ? 11 : h(4) < 0.45 ? 7 : 4.2,
      c: h(5) < 0.55 ? WHITE : h(5) < 0.8 ? [0.45, 0.45, 0.47] : [0.12, 0.12, 0.13],
      z: h(6) < 0.8 ? THROUGH : THROUGH + 2.4 * h(7),
    };
  });
const out_ = (D, s, l) => {
  if (s < THROUGH) return;
  const w = along(s, THROUGH + 0.3);
  for (const q of SNOW) {
    const v = past(s, q.z);
    if (v < 0 || v > q.T) continue;
    const d = 0.13 * (1 - Math.exp(-v / 0.13)) + 0.02 * v,
      p = REAR.map((x, c) => x + w[c] + q.v[c] * d + (c === 1 ? 160 * v * v : 0));
    if (l.eye[2] - p[2] > 200)
      D.F.push({ k: 'dot', x: p[0], y: p[1], z: p[2], s: q.s * (v > 0.7 * q.T ? 0.5 : 1), c: q.c });
  }
};

const BLASTS = [
  [THROUGH, 9, 60, 1250, 210, 2.3, 0, 40],
  [GOES + 0.32, 7, 40, 900, 150, 1.8, 0, 480],
  [GOES + 0.76, 7, 40, 780, 130, 1.6, 0, 900],
  [GOES + 1.45, 7, 40, 700, 110, 1.4, 0, 1300],
  [OUT + 0.6, 6, 30, 420, 60, 0.8, 0],
  [OPENS[1], 5, 30, 480, 60, 0.9, 0],
  [OPENS[2], 5, 30, 620, 80, 1.1, 0],
  [OPENS[3], 5, 30, 780, 100, 1.3, 0],
];
const blasts = (R, s) =>
  BLASTS.forEach(([z, T, r0, r, w, lit, deep, stays], i) => {
    const u = (s - z) / T;
    if (u >= 0 && u < 1)
      R.push({
        at: stays === undefined ? where(setAt(s), [0, 0, deep]) : onWay(stays),
        out: FLIES2,
        r: r0 + r * E.out(u),
        w: w * (0.3 + 0.7 * E.out(u)),
        lit: lit * (1 - u) ** 1.4,
        mist: 0.95,
        hue: 0.27 * i + 0.4 * u,
        seed: 9 + 5 * i,
      });
  });

const TIPS = [
    [LONG - 1, 0],
    [222, -9.9],
    [222, 9.9],
  ],
  arcs = (D, s, d, b) => {
    if (s < 67.5 || (s >= TOUCHES && s < THROUGH)) return;
    const near = s < TOUCHES,
      hot = near
        ? (0.25 + 0.75 * norm(s, 68, 74)) * (1 - 1.05 * stands(s))
        : 0.55 +
          0.9 * JERKS.concat(THROUGH).reduce((a, z) => Math.max(a, s >= z ? Math.exp(-past(s, z) / 0.16) : 0), 0),
      o = setAt(s);
    for (let j = 0; j < (near ? 7 : 11); j++) {
      const h = (k) => hash(d * 3.3 + j * 7.1 + k);
      if (h(0) > hot) continue;
      let a, e;
      if (near) {
        a = spot(b, ...TIPS[j % 3]);
        e = where(o, [170 * (h(1) - 0.5), 120 * (h(2) - 0.5), 6]);
        const w = Math.hypot(...less(e, a)),
          m = 210 + 190 * h(6);
        if (w > 420) e = a.map((v, i) => v + ((e[i] - v) * m) / w + 0.5 * m * (h(7 + i) - 0.5));
      } else if (j < 8) {
        const u = 10 * h(1),
          w = 6.283 * h(2),
          r = 14 + 26 * h(3);
        a = spot(b, u, 3 * Math.cos(w));
        e = spot(b, u - 14 * h(4) + 4, r * Math.cos(w), r * Math.sin(w));
      } else {
        const u = 30 + 110 * h(1),
          w = 6.283 * h(2);
        a = spot(b, u, 4 * Math.cos(w), 4 * Math.sin(w));
        e = spot(b, u + 34 + 20 * h(3), 5 * Math.cos(w + 2), 5 * Math.sin(w + 2));
      }
      const N = 9,
        wild = (near ? 16 + 0.1 * Math.min(gap(s), 300) : 5.5 * b.s) * (0.7 + 0.6 * h(5)),
        P = Array.from({ length: N + 1 }, (_, i) => {
          const u = i / N,
            w = i ? wild * Math.sin(Math.PI * Math.min(0.86, u)) : 0;
          return mix3(a, e, u).map((v, m) => v + 2 * w * (hash(d * 7.7 + j * 31 + i * 3.1 + m * 17) - 0.5));
        });
      for (let i = 0; i < N; i++)
        D.B.push({
          a: P[i],
          b: P[i + 1],
          fine: 1.7 - 0.9 * (i / N),
          c: C[(d + j) % 7],
          lit: near ? 1.55 : 1.35,
          seed: j,
          u: [0, 0.1],
        });
    }
  };
const THROWN = [
  ...squares(THROUGH, add(where(setAt(THROUGH + 0.2), [0, 0, 20]), along(THROUGH, THROUGH + 0.2)), 90, {
    v: 3600,
    by: [900, 500, 900],
    deep: 1700,
    c: [WHITE, ...C],
    big: 5,
    seed: 71,
    dot: 3.4,
    T: [0.3, 0.8],
  }),
  ...squares(SNAP, B0.at, 0, {}),
];

const CROSS =
  BOW +
  `
vec3 draw(vec2 p){
  vec3 o = img(p); if(length((p - uV2.xy)*vec2(1.7778, 1.)) < uV2.z && o.r > .25 && o.g < o.r*.42 && o.b < o.r*.42) return mix(o, vec3(1., 0., 0.), .6); vec2 d = (p - uV0.xy)*vec2(1.7778, 1.); float c = cos(uV1.x), s = sin(uV1.x), L = uV0.z; d = vec2(d.x*c + d.y*s, d.y*c - d.x*s); vec2 a = abs(d); vec2 t = max(1. - a/(L*vec2(1.25, 1.)), 0.), w = L*(.008 + .072*t*t*t), e = a.yx/w; vec3 l = vec3(0.);
  for(int i = 0; i < 2; i++){ float k = i == 0 ? e.x : e.y, u = i == 0 ? t.x : t.y; l += mix(vec3(1.), bow(k*.17 + .08), smoothstep(.7, 2.4, k))*exp(-k*.95)*smoothstep(0., .22, u)*1.7; }
  float r = length(d)/L, g = atan(d.y, d.x)/6.2831853 + .5, f = h12(vec2(floor(g*170.), floor(uV1.z*15.))), ray = step(.72, f)*smoothstep(.62*f, .05, r)*.55; l += vec3(1.)*(1.5*exp(-r*r*70.) + ray*exp(-r*3.)) + bow(r*1.4 - uV1.z*.6)*.30*exp(-r*3.4);
  if(uV1.y > 0.){ float R = length(d), g2 = uV1.y*2.6, n = .10*vn(vec2(g*40., uV1.z*3.)), in_ = smoothstep(g2 + .10, g2 - .30, R + n); l += mix(bow(R*1.1 - uV1.z*.5)*1.2, vec3(3.), in_)*smoothstep(g2 + .55, g2 - .10, R + n); }
  return min(o + l*uV0.w, vec3(1.));
}`;

const SHOCK = `
vec3 draw(vec2 p){
  vec2 k = vec2(1.7778, 1.), d = (p - uV0.xy)*k; float r = max(length(d), 1e-4), w = (r - uV0.z)/uV1.x, b = exp(-w*w); vec2 n = d/r/k, q = p - n*b*uV0.w, to = (uV0.xy - q)*uV1.y; float j = h12(gl_FragCoord.xy + 3.)*.1; vec3 o = vec3(0.);
  for(int i = 0; i < 10; i++){ vec2 a = q + to*(float(i)*.1 + j), s = (a - uV0.xy)*uV1.z + n*b*uV0.w*.35; o += vec3(img(clamp(a + s, .001, .999)).r, img(clamp(a, .001, .999)).g, img(clamp(a - s, .001, .999)).b); } return o*.1*(1. + b*uV1.w);
}`;
const GLARED = 'vec3 draw(vec2 p){ vec3 o = img(p); return min(o*(1. + uV0.x*uV0.yzw) + uV0.x*.12*o*o, vec3(1.)); }';

const ARMS = [0.2, 0.36, 0.6, 0.95, 1.7],
  opens = (s) => {
    const i = OPENS.findLastIndex((z) => s >= z);
    if (i < 0) return null;
    const v = past(s, OPENS[i]),
      u = E.outs(clamp(v / 0.1)),
      was = i ? ARMS[i - 1] * 1.08 : 0.02;
    return {
      long: lerp(was, ARMS[i], u) * (1 + 0.1 * norm(s, OPENS[i], OPENS[i + 1] ?? WHITE_)),
      k: lerp(0.72, 1.15, i / 4) * (1 + 0.35 * Math.exp(-v / 0.06)) * (0.94 + 0.12 * hash(Math.floor(s * 2.4))),
    };
  };

const warped = ([x, y], [cx, cy, more]) => {
  const dx = (x / 1280 - cx) * (16 / 9),
    dy = y / 720 - cy,
    d = Math.hypot(dx, dy);
  if (d < 1e-5) return [x, y];
  let r = d;
  for (let i = 0; i < 16; i++) {
    const u = clamp(r / 0.92),
      e = u * u * (3 - 2 * u);
    r = d / (1 - more * (1 - e));
  }
  const k = r / d;
  return [(cx + (dx * k * 9) / 16) * 1280, (cy + dy * k) * 720];
};

const JOLTS = [
  [SNAP, 3.6, 1, 0.5],
  ...SHIELDS.map(([z, , k = 1], i) => [z, 0.95 * (k > 1 ? 1.7 : 1), i % 2 ? -0.7 : 0.7, 0.8]),
  ...BOOMS.map((z, i) => [z, 0.35, i % 2 ? 0.5 : -0.5, 0.6]),
  [CHECKS, 0.8, 0.7, 0.35],
  [SPURTS, 1.5, -0.7, -0.35],
  [THROUGH, 7.5, -1, -0.5],
  [OUT, 3.2, 0.5, 1],
  [OPENS[1], 0.9, -0.6, 0.4],
  [OPENS[2], 1.2, 0.6, 0.5],
  [OPENS[3], 1.5, -0.7, 0.5],
  [OPENS[4], 2, 0.6, -0.6],
];

async function build(S) {
  const [set, ours, fly, gone] = await Promise.all([
    lone(S, {
      order: 19,
      wound: H.PIERCES,
      faces: ['spr_floweyface_l3_4', 'spr_floweyface_end_11', 'spr_floweyface_end_13', 'spr_floweyface_end_14'],
    }),
    pulled(S, { order: 58 }),
    friends(S, { n: 2600, order: 46 }),
    wreck(S, { n: 150, order: 18.7 }),
  ]);
  const deep = rush(S, { order: 0.5 }),
    close = rush(S, { order: 45.1, near: 640, dot: 2.6 }),
    glow = halos(S, { n: 2, order: 45.15 }),
    panes_ = panes(
      S,
      WORDS.map((w) => [w, SAID[w]]),
      { order: 45.2, near: 45.5 },
    ),
    lanes = [0, 1, 2].map((i) => silk(S, { n: 520, order: LANE(45.2, i) })),
    boom = booms(S, { n: 14, order: 45.3 }),
    twine = strands(S, { order: 45.35 }),
    fork = trident(S, { order: 45.42 }),
    tips = trident(S, { order: 18.8 }),
    fine = silk(S, { n: 720, order: 45.6 }),
    bolt = silk(S, { n: 160, order: 45.62 }),
    stars = impacts(S, { n: 12, order: 47 }),
    life = lifebar(S),
    boss = bossbar(S);
  let tf = 0,
    warp = null,
    bolts = [];
  set.ride(poseAt, SET.when(SET.THROUGH) - 0.02, when(END) + 0.1, {
    seed: 3,
    wind: H.wind,
    bones: (t) => (since(t) >= THROUGH ? bones(tri(since(t))) : null),
    cuts: [U.when(0) + (LAST.DARK - LAST.END) * SIX, ...U.JUMPS.map(U.when)],
  });

  const drawn = (s) =>
      s < SNAP
        ? 1 + Math.min(2, Math.floor(s / DRAWN + 1e-3))
        : s >= TOUCHES && s < THROUGH
          ? 4 + Math.min(3, Math.floor(((s - TOUCHES) / (THROUGH - TOUCHES)) * 4 + 1e-3))
          : 0,
    inked = (n) => (n < 4 ? (n === 2 ? 1 : 0) : n % 2 ? 0 : 1);
  const face = (s, t) => {
    const n = Math.floor(t * 15),
      x = 3 * (hash(n) - 0.5),
      own = (f, o = {}) => ({ n: f, k: f.includes('face') ? 1.24 : 0.94, x, y: -3, far: 0.5, torn: 0, ...o });
    if (s < SNAP || (s >= 71 && s < THROUGH)) return own('spr_floweyface_end_13', { x: 0 });
    if (s >= THROUGH) return null;
    const p = POPS.some((z) => s >= z && s < z + 2),
      q = SHIELDS.some(([z]) => s >= z && s < z + 2.4);
    return q
      ? own('spr_floweyhurt_0', { x: 2 * x, far: 2.6, torn: 6 * hash(n * 2.3) })
      : p
        ? own('spr_floweyface_end_14', { x: 1.5 * x, far: 1 })
        : own('spr_floweygonk_0', { x: 1.8 * x, far: 0.9, torn: 3 * hash(n * 2.3) });
  };

  const light = (s, t, o, b) => {
    const q = F2.light(U.END + L.END + s, t, o),
      T = where({ ...o, k: 0 }, [0, 0, 0]),
      u = swings(s),
      tip = spot(b, LONG - 4),
      gap = Math.hypot(...less(tip, T)),
      c = C[Math.floor(s * 0.8) % 7],
      hard =
        s >= THROUGH
          ? 0.62 +
            0.5 * Math.exp(-past(s, THROUGH) / 0.06) +
            0.5 * JERKS.reduce((a, z) => (s >= z ? a + Math.exp(-past(s, z) / 0.1) : a), 0)
          : 1 + 0.5 * beat(s),
      away = less(tip, T).map((x) => x / (gap || 1));
    q.front = q.front.slice(0, 2);
    q.front[1][3] *= 0.4;
    if (s < SNAP) return q;
    const at = add(T, mul(away, Math.min(gap, 330))),
      near = s >= THROUGH ? spot(b, 120) : mix3(at, spot(b, 120), norm(s, 70, 75)),
      k = lerp(lerp(0.5, 1, norm(gap, 1600, 200)), 1, u);
    q.front.push(
      [near[0], near[1] - 40, near[2] + 60, (s >= THROUGH ? 1.5 : 3.4) * k * hard, mix3(c, WHITE, 0.25), 520],
      [
        ...mix3(add(near, [120, 90, 120]), spot(b, 60), u),
        (s >= THROUGH ? 1.1 : 2.2) * k * hard,
        C[(Math.floor(s * 0.8) + 3) % 7],
        620,
      ],
    );
    return q;
  };
  return {
    cuts: [DRAWN, 2 * DRAWN, SNAP, ...[0, 1, 2, 3].map((i) => TOUCHES + ((THROUGH - TOUCHES) * i) / 4), THROUGH].map(
      (z) => when(z) + 2e-5,
    ),
    dom(t, fx) {
      const s = since(t),
        l = lens(s),
        d = drawing(t),
        b = tri(s),
        o = poseAt(t),
        here = heart(s),
        n = drawn(s),
        u = swings(s),
        D = { F: [], L: [], C: [], I: [], B: [] };
      tf = t;
      if (!n) {
        leaves(D, s, l);
        if (s < THROUGH) {
          strokes(D, s, l);
          shields(D, s, l);
        }
        beside(D, s, l);
        cracks(D, s);
        out_(D, s, l);
        if (s >= THROUGH) {
          const w = along(s, THROUGH);
          D.F.push(...flown(THROWN, s, SIX, 500).map((q) => ({ ...q, x: q.x + w[0], y: q.y + w[1], z: q.z + w[2] })));
        }
        arcs(D, s, d, b);
      }
      {
        const v = past(s, THROUGH),
          fear = s < TOUCHES ? 0.12 + 0.3 * beat(s) : 0;
        set.set(t, {
          stumps: false,
          rack: false,
          pierced: s >= THROUGH ? 1 : 0,
          inner:
            s < THROUGH
              ? 0
              : 0.1 +
                0.9 * Math.exp(-v / 0.1) +
                0.75 * norm(s, OUT, 94) +
                0.5 * JERKS.reduce((a, z) => (s >= z ? a + Math.exp(-past(s, z) / 0.1) : a), 0),
          light: light(s, t, o, b),
          soot: 0.58,
          glow: s < THROUGH ? 0.12 : 0.12 + 0.5 * norm(s, OUT, 94),
          white: n || (v >= 0 && v < 0.016) ? 1 : 0,
          noise:
            s < THROUGH
              ? { flash: 0, c: WHITE, snow: 0.05 + 0.3 * fear, bars: hash(Math.floor(t * 20)) < fear ? 0.5 : 0 }
              : {
                  flash: 0.22 * Math.exp(-v / 0.05) + 0.5 * norm(s, OUT, 95),
                  c: WHITE,
                  snow: 0.75 * (1 - norm(s, OUT, 94)),
                  bars: v < 0.2 && d % 2 ? 0.6 : 0,
                },
          face: face(s, t),
          smoke: n ? 0 : 1,
          smokes: [0.31, 0.32, 0.36],
          sparks: n ? 0 : s < THROUGH ? 1.5 : 3,
          bits: n
            ? []
            : chips(s * SIX, THROUGH * SIX, where(o, [0, 0, 10]), [1500, 700, 1300], {
                hard: 1.9,
                seed: 5,
                s: 1.05,
                n: 44,
              }),
        });
      }
      gone.set(
        n || s < THROUGH
          ? []
          : [
              ...HANGS_(past(s, THROUGH)).map((q) => ({ ...q, at: add(q.at, along(s, THROUGH + 0.3)) })),
              ...TOWARDS(past(s, THROUGH)).filter((q) => q.at[2] < l.eye[2] - 160),
            ],
        {
          lamps: [
            [where(o, [0, 0, -300]), [1.15, 0.95, 1.35], 620],
            [spot(b, LONG), mul(C[d % 7], 0.9), 420],
            [add(where(o, [0, 0, 0]), [600, -500, 900]), [0.55, 0.58, 0.62], 2400],
          ],
          all: [0.2, 0.2, 0.23],
        },
      );
      glow.set(n ? [] : glim(s, l, d));
      fly.set(D.F);
      panes_.set(n || s >= THROUGH ? [] : windows(s), spot(b, LONG)[2]);
      {
        const by = [[], [], []];
        for (const q of D.L) by[panes_.lane((q.a[2] + q.b[2]) / 2)].push(q);
        lanes.forEach((p, i) => p.set(by[i]));
      }
      fine.set(D.C);
      stars.set(D.I);
      bolts = D.B.map((q) => ({ ...q, a: seen(l, q.a), b: seen(l, q.b) }));

      const at = seen(l, spot(b, SEAT)),
        T = seen(l, tube(s)),
        c = n > 3 ? T : at;
      if (n)
        fx.trip = [
          {
            frag: IMPACT,
            v0: [inked(n), 1, 11 + n, 0.34],
            v1: [
              c[0] / 1280,
              c[1] / 720,
              [0, 0.42, 0.34, 0.26, 0.3, 0.24, 0.3, 0.2][n],
              [0, 110, 150, 90, 130, 170, 120, 90][n],
            ],
            v2: [here.at[0] / 1280, here.at[1] / 720, 0.0011 * here.h + 0.004, -1],
          },
        ];
      else {
        warp = null;
        const trip = [],
          g = goal(s),
          flash = [
            [SNAP, 1.7, 0.1],
            [SPURTS, 0.5, 0.035],
            [THROUGH, 1.0, 0.03],
            ...SHIELDS.map(([z, , k = 1]) => [z, 0.45 * (k > 1 ? 2 : 1), 0.045]),
            ...BOOMS.map((z) => [z, 0.16, 0.05]),
          ].reduce((a, [z, k, T_]) => (s >= z && s < z + 6 ? a + k * Math.exp(-past(s, z) / T_) : a), 0);
        if (s > 3 && s < TOUCHES) {
          const q0 = stands(s),
            w = norm(s, 3, 7) * (1 - 0.3 * norm(s, 40, 48)),
            k = 0.13 + 0.05 * beat(s, 0.08);
          trip.push({
            frag: WARP,
            v0: [
              lerp(clamp(g[0] / 1280, 0.1, 0.9), T[0] / 1280, norm(u, 0, 0.5)),
              lerp(clamp(g[1] / 720, 0.1, 0.9), T[1] / 720, norm(u, 0, 0.5)),
              lerp(0.1 * w, 0.04, u) * (1 - q0),
              lerp(k * w, 0.07 * (1 - q0) + 0.4 * rushes(s), u),
            ],
            v1: [lerp(0.005, 0.0035, u) * w, 0, 0, 0],
          });
        }
        if (trip.length) warp = trip[0].v0;
        {
          const v = s - STANDS - 0.2,
            e = E.outs(norm(v, 0, 0.4)) * (1 - norm(v, 0.5, 2.1)) ** 1.6;
          if (e > 0.02 && s < SPURTS) {
            const p = seen(l, spot(b, LONG - 3));
            trip.push({
              frag: CROSS,
              v0: [p[0] / 1280, p[1] / 720, 0.05 + 0.27 * e, 0.95 * e],
              v1: [-0.06 + 0.35 * v, 0, t % 60, 0],
              v2: [here.at[0] / 1280, here.at[1] / 720, 0.0011 * here.h + 0.004, 0],
            });
          }
        }
        {
          const v = past(s, THROUGH);
          if (v >= 0 && v < 0.34) {
            const p = seen(l, onWay(40));
            trip.push({
              frag: SHOCK,
              v0: [
                clamp(p[0] / 1280, -0.2, 1.2),
                clamp(p[1] / 720, -0.2, 1.2),
                0.1 + 2.3 * (1 - Math.exp(-v / 0.11)),
                0.085 * (1 - v / 0.34),
              ],
              v1: [
                0.16 + 0.5 * v,
                s < GOES ? 0 : 0.2 * Math.exp(-(((past(s, GOES) - 0.012) / 0.028) ** 2)) + 0.05 * Math.exp(-v / 0.13),
                0.02 * Math.exp(-v / 0.1),
                0.5 * (1 - v / 0.34),
              ],
            });
          }
        }
        if (flash > 0.02) trip.push({ frag: GLARED, v0: [flash, ...mix3(C[(d * 3) % 7], WHITE, 0.45)] });
        const q = opens(s);
        if (q)
          trip.push({
            frag: CROSS,
            v0: [T[0] / 1280, T[1] / 720, q.long, q.k],
            v1: [-0.06, E.in(norm(s, 93.6, WHITE_ - 0.2)), t % 60, 0],
            v2: [here.at[0] / 1280, here.at[1] / 720, 0.0011 * here.h + 0.004, 0],
          });
        fx.trip = trip;
      }
      fx.chroma +=
        (s >= SNAP ? 0.014 * Math.exp(-past(s, SNAP) / 0.16) : 0) +
        (s >= THROUGH ? 0.016 * Math.exp(-past(s, THROUGH) / 0.16) : 0) +
        (s > 6 && s < TOUCHES ? 0.003 * (1 - u) : 0);
      Object.assign(fx, { vignette: 0.22 + 0.2 * stands(s), bloom: n ? 0.05 : 0.22 });
      fx.least = n
        ? 8
        : (s >= SPURTS && s < TOUCHES) || (s >= THROUGH && s < THROUGH + 2.4)
          ? 56
          : s < 7.5 || (s > 61 && s < 70)
            ? 40
            : 16;
    },
    pose(t, c, world) {
      const s = since(t),
        sf = since(tf),
        l = lens(s),
        u = clamp((t - tf) / SH + 0.5),
        n = drawn(sf),
        b = tri(s),
        w = swings(s),
        q0 = stands(s),
        z0 = rushes(s),
        side = s >= TOUCHES;
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      shift(c, l);
      const x0 = c.x,
        y0 = c.y;
      if (!n) {
        for (const [z, hard, x, y] of JOLTS) {
          const v = past(s, z);
          if (v < 0 || v > 1) continue;
          const k = 11 * hard * kick(v, 0.17, 0.5) * (z < TOUCHES && side ? 0 : 1);
          c.x -= k * x;
          c.y -= k * y;
        }
        if (s > 5 && !side) {
          const k = 2.1 * norm(s, 5, 9);
          c.x += k * (Math.sin(s * 5.3) + 0.6 * Math.sin(s * 11.9));
          c.y += k * (Math.sin(s * 6.1 + 1) + 0.6 * Math.sin(s * 13.3));
        }
      }

      const g = goal(s),
        on = norm(s, 3, 7),
        k = Math.min(1, blows(s)) * (1 - q0) * (1 - norm(s, 77.4, 78.8)),
        run = air(s) + 1.5 * thrown(s);
      deep.show(
        n || on <= 0
          ? null
          : {
              l,
              at: g,
              run: run * 0.012,
              drift: run * 0.0006,
              turn: 0.05 * Math.min(s, TOUCHES),
              lines: (side ? 0.62 : lerp(0.42, 0.34, w)) * on * k,
              storm: side ? 0 : lerp(0.62, 0.55, w) * on * k,
              bri: lerp(0.5, 0.42, w),
              white: lerp(0.28, 0.5, w),
              core: lerp(74, 60, w),
              thick: lerp(1.1, 1, w),
              long: lerp(0.85, 0.8, w),
            },
      );
      close.show(
        on > 0 && !n && w < 1 && !side
          ? {
              l,
              at: g,
              run: run * 0.018 + 5,
              lines: 0.15 * on * (1 - w),
              white: 0.35,
              core: 330,
              thick: 1.5,
              long: 0.9,
              seed: 9,
            }
          : null,
      );
      set.show(t, u);
      glow.show();
      gone.shut(u);
      fly.shut(u);
      for (const p of lanes) p.show(l.f);
      fine.show(l.f);
      bolt.set(bolts.map((q) => ({ ...q, a: place(l, ...q.a), b: place(l, ...q.b) })));
      bolt.show(l.f);
      stars.show();
      {
        const R = [];
        if (!n) {
          if (s < TOUCHES) {
            first(R, s);
            shots(R, s);
          } else blasts(R, s);
        }
        boom.set(R, [...tube(s), 165], 0.2);
        boom.show();
        panes_.set(n || s >= THROUGH ? [] : windows(s), spot(b, LONG)[2]);
        panes_.show();
      }

      const v = past(s, THROUGH),
        hit = v >= 0 && v < 0.016,
        look = {
          ...b,
          parts: C.map((k, i) => [...mix3(k, WHITE, i < 5 ? 0 : 0.92 * (1 - norm(s, 2.4, 5))), 1.02]),
          pulses: n ? [] : pulses(s, lerp(96, -6, w), lerp(0.7, 1, w)),
          charge: lerp(0.35, 0.8, w) + (side ? 0 : 0.35 * q0 + 0.8 * z0),
          veil: 0.03,
          round: 0.5 * (1 - norm(w, 0.2, 0.8)),
          clock: s * SIX,
          run: 460 + 9 * s,
          white: n || hit ? 1 : 0,
          air: n
            ? 0
            : (v >= 0 ? 0.42 + 0.58 * norm(v, 0.1, 0.3) : 1) *
                lerp(0.52, 0.9, w) *
                (side ? 1 : 1 - 0.55 * q0 + 0.7 * z0) +
              0.35 * beat(s) * (1 - q0) +
              (v >= 0 ? -0.38 * norm(s, THROUGH, THROUGH + 1.2) : 0),
          reach: lerp(0.8, 1.1, w),
          mist: 0.8,
        };
      fork.show(v >= 0 && !n ? { ...look, span: [-99, 183] } : look);
      tips.show(v >= 0 && !n ? { ...look, span: [188, 999], air: 1.1 + 0.9 * Math.exp(-v / 0.3), reach: 1.2 } : null);
      twine.show(n || s >= THROUGH ? null : twined(s, b));
      const h = heart(s),
        own = seen(l, spot(b, SEAT))[2],
        far = own > 150 ? own : FIGHT;
      {
        const p = [h.at[0] + (x0 - c.x) / pt(far, l), h.at[1] + (y0 - c.y) / pt(far, l)];
        ours.set({ at: n ? h.at : warp ? warped(p, warp) : p, h: h.h, ...strain(s) });
      }
      life.show(1);
      boss.show(t, { ink: n ? 1 + inked(n) : 0 });
    },
  };
}
export const F2F = [{ id: 'f2f', name: '终局 · 终结一掷', t0: when(0), t1: when(END), build }];
