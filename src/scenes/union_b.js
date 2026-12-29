import { E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { where } from '../ui/lone.js';
import { mix3, add, pt } from './end.js';
import * as U from './union.js';
import { W, put, before, past, new_, flame, SILK } from './union_kit.js';

const { NET, PINS, FUSES, LIT, less, unit } = U;

const SPOKES = 16,
  RINGS = [0, 62, 128, 204, 292, 395, 520, 676, 860, 1090],
  FAR = 1880,
  BACK = 176,
  SPUN = [20.2, 21.9];

export const ROPES = [2, 6, 10, 14];
const angle = (i) => ((i + (i % 2 ? 0.12 * (hash(i * 3.1) - 0.5) : 0)) / SPOKES) * 2 * Math.PI,
  HUB = W(640, 306, FAR);
export const knot = (i, j, s) => {
  const a = angle(i),
    r = RINGS[j] * (j && j < 9 && j !== 5 ? 1 + 0.09 * (hash(i * 5.3 + j * 1.7) - 0.5) : 1),
    v = past(s, NET),
    deep = v > 0 ? U.way(s)[5] + BACK - FAR : 0,
    lies = Math.max(0, 1 - r / 760) ** 1.6,
    wave =
      v > 0
        ? 58 * Math.exp(-v / 0.2) * Math.sin(38 * (v - r / 5200)) * (v > r / 5200 ? 1 : 0) * Math.min(1, r / 200)
        : 0;
  return [HUB[0] + r * Math.cos(a), HUB[1] + r * Math.sin(a), HUB[2] - deep * lies - wave];
};

const burns = (i, j) => LIT - 0.1 + 0.2 * j + 0.35 * hash(i * 7.7 + j * 2.1);
export const net = (D, s, d) => {
  if (s < SPUN[0] || s > LIT + 2.8) return;
  const c = SILK,
    N = Array.from({ length: SPOKES }, (_, i) => RINGS.map((_r, j) => knot(i, j, s))),
    pin = PINS.findLast((z) => s >= z),
    run = (r, z, k) => {
      const w = past(s, z) - r / 9000;
      return w > 0 ? k * Math.exp(-w / 0.07) : 0;
    };
  for (let i = 0; i < SPOKES; i++)
    for (let j = 0; j < 9; j++) {
      const out = norm(s, SPUN[0] + 0.02 * i, SPUN[0] + 0.95 + 0.02 * i),
        from = clamp((RINGS[9] * (1 - E.out(out)) - RINGS[j]) / (RINGS[j + 1] - RINGS[j])),
        fire = norm(s, burns(i, j), burns(i, j) + 0.5);
      if (from >= 1 || fire >= 1) continue;
      const lit = 1 + run(RINGS[j], NET, 1.3) + (pin ? run(RINGS[j], pin, 0.9) : 0),
        rope = ROPES.includes(i),
        u0 = j * 1.3,
        hot = fire > 0 || (rope && s > FUSES && fuseAt(s) < RINGS[j + 1]),
        ink = hot ? [1, 0.52, 0.1] : c,
        a = N[i][j],
        b = N[i][j + 1],
        e = N[(i + 1) % SPOKES][j + 1];
      D.L.push({
        a,
        b,
        w: 3,
        fine: rope ? 2.7 : 1.6,
        c: ink,
        lit: hot ? 1.3 : lit,
        u: [u0, u0 + 1.3],
        seed: i,
        from: Math.max(from, fire),
      });
      const z = SPUN[0] + 0.75 + 0.075 * (8 - j) + 0.018 * i,
        there = norm(s, z, z + 0.16) * (1 - fire);
      if (there <= 0) continue;
      const sag = mix3(b, e, 0.5).map((x, k) => x + (N[i][j][k] - x) * 0.13);
      D.L.push(
        { a: b, b: sag, w: 2, fine: 1.2, c: ink, lit, u: [u0, u0 + 0.8], seed: 40 + i + 17 * j, to: clamp(2 * there) },
        {
          a: sag,
          b: e,
          w: 2,
          fine: 1.2,
          c: ink,
          lit,
          u: [u0 + 0.8, u0 + 1.6],
          seed: 40 + i + 17 * j,
          to: clamp(2 * there - 1),
        },
      );
    }

  for (let m = 0; m < 8; m++) {
    const i = 2 * m + 1,
      u = norm(s, SPUN[0] + 0.02 * i, SPUN[0] + 0.95 + 0.02 * i),
      off = E.in(norm(s, FUSES + 0.4 + 0.15 * m, LIT + 0.4)),
      r = lerp(lerp(1090, 292, E.out(u)), 1200, Math.max(off, E.io(norm(s, 21.4, 22.8)) * (off > 0 ? 1 : 0.42)));
    if (u <= 0 || off >= 1) continue;
    const a = angle(i),
      j = Math.max(
        0,
        RINGS.findLastIndex((q) => q <= r),
      ),
      k = Math.min(9, j + 1),
      f = clamp((r - RINGS[j]) / Math.max(1, RINGS[k] - RINGS[j])),
      p = mix3(N[i][j], N[i][k], f);
    D.F.push(
      put('spider', 'sweet', [p[0], p[1], p[2] + 6], 2.6 * pt(FAR), a + Math.PI / 2 + 0.16 * Math.sin(s * 5 + m)),
    );
  }

  if (s > LIT - 0.3)
    for (let i = 0; i < SPOKES; i++)
      for (let j = 2; j < 9; j++) {
        const h = hash(i * 9.1 + j * 4.3);
        if (h < 0.55) continue;
        const z = burns(i, j) + 0.7 * (hash(i * 2.9 + j * 6.7) - 0.5),
          u = norm(s, z - 0.1, z + 0.9 + 0.5 * h);
        if (u > 0 && u < 1)
          D.F.push(
            flame(
              h > 0.88 ? 1 : 0,
              d,
              i + j,
              add(mix3(N[i][j], N[i][j + 1], 3 * (h - 0.6)), [0, -46 * u, 8]),
              (3.4 + 13 * (h - 0.55)) * Math.sin(Math.PI * u) ** 0.6,
            ),
          );
      }
};

export const fuseAt = (s) => lerp(1090, 90, norm(s, FUSES, LIT));
export const fuses = (D, s, d) => {
  if (s < FUSES || s > LIT + 0.4) return;
  for (const i of ROPES) {
    const at = (q) => {
        const r = clamp(q, 1, 1089),
          j = RINGS.findLastIndex((x) => x <= r),
          f = (r - RINGS[j]) / (RINGS[j + 1] - RINGS[j]);
        return mix3(knot(i, j, s), knot(i, j + 1, s), f);
      },
      r0 = fuseAt(s),
      a = angle(i);
    for (let k = 0; k < 9; k++) {
      const r = r0 + 34 * k;
      if (r > 1085) break;
      const h = hash(i * 3.3 + k * 1.7 + Math.floor(s * 2.4));
      D.F.push(
        flame(
          0,
          d,
          i + k,
          add(at(r), [0, -14, 12]),
          (k ? 6.6 - 0.55 * k : 9.5) * (0.8 + 0.4 * h),
          k ? 0.5 * (h - 0.5) : a - Math.PI / 2 + Math.PI,
        ),
      );
    }
  }
};

const PINNED = [
    { z: PINS[0], at: [-66, -108, -20], knot: [10, 5] },
    { z: PINS[0], at: [66, -108, -20], knot: [14, 5] },
    { z: PINS[1], at: [-72, 104, -24], knot: [6, 5] },
    { z: PINS[1], at: [72, 104, -24], knot: [2, 5] },
    { z: PINS[2], at: [-34, -112, -30], knot: [11, 5] },
    { z: PINS[2], at: [34, -112, -30], knot: [13, 5] },
    { z: PINS[3], at: [-78, 104, 30], dir: [-0.5, 0.58, 0.64] },
    { z: PINS[3], at: [78, 104, 30], dir: [0.5, 0.58, 0.64] },
  ].map((q, i) => {
    const o = U.calmAt(q.z),
      M = [o.x, o.y, o.z],
      p = add(M, q.at),
      dir = q.dir ? unit(q.dir) : unit(less(knot(...q.knot, NET - 0.1), p));
    return { ...q, i, dir };
  }),
  DEEP = 46,
  LONG = 1500;

export const nailsAt = (s) => {
  const o = U.calmAt(s),
    C = [30, 4, -60];
  return PINNED.map((n) => {
    const c = where(
      o,
      n.at.map((v, j) => v + C[j]),
    );
    return { tip: c.map((v, j) => v - n.dir[j] * DEEP), end: c.map((v, j) => v + n.dir[j] * LONG) };
  });
};

export const pins = (D, s) => {
  if (s < PINS[0] - 1 || s >= U.CUT) return;
  const o = U.calmAt(s),
    C = [30, 4, -60];
  for (const n of PINNED) {
    const at = (q) => {
        const u = clamp((n.z - q) / 0.9);
        if (u >= 1) return null;
        const out = 1900 * u ** 1.2,
          c = where(
            o,
            n.at.map((v, j) => v + C[j]),
          );
        return {
          tip: c.map((v, j) => v + n.dir[j] * (out - DEEP)),
          end: c.map((v, j) => v + n.dir[j] * (out + LONG)),
          s: 2.9,
        };
      },
      p = at(s);
    if (p) D.S.push({ ...p, white: new_(s, n.z), was: s < n.z + 0.2 ? (m) => at(before(s, m)) : undefined });
  }
};

export const HOLES = PINNED.map((n) => {
  const o = U.calmAt(n.z);
  return { z: n.z, at: add([o.x, o.y, o.z], n.at) };
});
