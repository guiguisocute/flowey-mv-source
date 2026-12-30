import { E, clamp, lerp, norm, sstep } from '../engine/anim.js';
import { SEEDS } from '../data/fruit.js';
import { KEYS, DOWN, FOOT, HIGH, out } from './keys.js';
import { see } from '../scenes/m2.js';

const POKE = SEEDS.poke,
  TIP = [14, 12],
  WRIST = [505, 468],
  DEG = Math.PI / 180,
  LEAD = 0.25,
  FALL = 0.6,
  NEAR = 80,
  GO = 1,
  OVER = 104;

export const SHOULDER = [
  [-190, 215, 600],
  [1470, 215, 600],
];
const spot = ([, k, , , , aside]) => {
  const [u, v] = Array.isArray(k) ? k : [KEYS[k].u, KEYS[k].v];
  return aside ? [u + aside[0], v + aside[1]] : [u, v];
};

export function typist(L, side, { away, from = L[0][0] - 8, till = L.at(-1)[0] + 6, back = 1.05 }) {
  const low = (q) => (q && !q[2] ? 75 : 0),
    soft = (q) => q?.[4] || 0,
    holds = (i) =>
      L[i][3] ??
      (!L[i][2] ? 0.5 : L[i][2] > 0.6 ? Math.min(1.0, 0.27 * ((L[i + 1]?.[0] ?? L[i][0] + 4) - L[i][0])) : 0.35);
  return (s) => {
    if (s < from || s > till) return null;
    const i = L.findLastIndex((q) => s >= q[0] - LEAD),
      a = L[i],
      b = L[i + 1],
      t1 = a ? a[0] + holds(i) : from,
      press = [];
    let u, v, h;
    if (a && !a[2] && s < t1) {
      [u, v] = spot(a);
      return { u, v, h: low(a), press, hit: a, ago: 9 };
    }
    if (a && a[2]) {
      const deep = a[2] > 0.6 ? 1 : 0.8,
        x = s - t1,
        on = soft(a);
      press.push([
        a[1],
        x <= 0
          ? deep * (on ? clamp((s - a[0] - 0.1) / 0.45) : clamp((s - a[0] + LEAD) / LEAD))
          : x < 0.35
            ? deep * (1 - x / 0.35)
            : x < 1.1
              ? -0.16 * deep * Math.sin(((x - 0.35) / 0.75) * Math.PI)
              : 0,
      ]);
      if (x <= 0) {
        [u, v] = spot(a);
        return {
          u,
          v,
          h: on ? lerp(on, -DOWN * deep, clamp((s - a[0] + 0.05) / 0.6)) : -DOWN * press[0][1],
          press,
          hit: a,
          ago: s - a[0],
        };
      }
    }
    if (b && b[6]) {
      const A = a ? [...spot(a), low(a)] : away,
        B = spot(b),
        t2 = b[0] - LEAD - FALL,
        t0 = Math.max(t1 + 0.1, b[0] - b[6] - GO),
        up = a ? clamp(46 * (t0 - t1), 44, 150) : away[2],
        k = E.io(norm(s, t0, t0 + GO)),
        far = lerp(back, 0.4, k);
      h =
        lerp(
          a ? lerp(A[2], up, E.out(norm(s, t1, Math.min(t0, t1 + 1.6)))) : up,
          OVER + 5 * Math.sin(2.1 * (s - t0)),
          k,
        ) +
        24 * sstep(s, t2 - 0.7, t2);
      if (s > t2) h = lerp(h, soft(b) / 0.55, norm(s, t2, b[0] - LEAD) ** 2);
      return {
        u: lerp(A[0], B[0], k) + (side ? 1 : -1) * far * Math.max(0, h),
        v: lerp(A[1], B[1], k),
        h: 0.55 * h,
        press,
        hit: a,
        ago: a ? s - a[0] : 9,
      };
    }
    const A = a ? [...spot(a), 0] : away,
      B = b ? spot(b) : away,
      t2 = b ? b[0] - LEAD - FALL : till,
      H = b ? clamp(46 * (b[0] - (a ? (a[2] ? a[0] : t1) : from)), 44, 170) * (b[2] > 0.6 ? 1 : 0.7) : away[2],
      k = E.io(norm(s, t1, Math.max(t1 + 0.1, t2 - (b && a && b[0] - a[0] > 3 ? 0.5 : 0.05)))),
      top = a ? low(a) : away[2];
    u = lerp(A[0], B[0], k);
    v = lerp(A[1], B[1], k);
    h = lerp(top, H, a ? E.out(norm(s, t1, Math.min(t2, t1 + 1.6))) : k);
    if (b && H > 90) h += 0.24 * H * sstep(s, t2 - 1, t2);
    if (b && s > t2) h = lerp(h, low(b) + soft(b) / 0.55, norm(s, t2, b[0] - LEAD) ** 2);
    return {
      u: u + (side ? 1 : -1) * back * Math.max(0, h - (a ? lerp(low(a), low(b), k) : low(b))),
      v,
      h: 0.55 * h,
      press,
      hit: a,
      ago: a ? s - a[0] : 9,
    };
  };
}

export function drawn(q, e, b, side, c, { size = 0.62, turn = 0, light = 1, k = 'poke' } = {}) {
  const lens = { ...c, roll: 0 },
    m = side ? -1 : 1,
    S = see(lens, SHOULDER[side]),
    at = (z) => {
      const P = out(b, z.u, z.v, FOOT + HIGH + z.h),
        d = 1559.3 / lens.zoom - P[2],
        n = (d - NEAR) / d,
        p = [lens.x + (P[0] - lens.x) * n, lens.y + (P[1] - lens.y) * n, P[2] + NEAR],
        v = see(lens, p),
        r = Math.atan2(S[1] - v[1], S[0] - v[0]) - m * 43 * DEG + turn,
        f = ([x, y]) => {
          const X = x * size,
            Y = y * size * m;
          return [p[0] + X * Math.cos(r) - Y * Math.sin(r), p[1] + X * Math.sin(r) + Y * Math.cos(r)];
        };
      return {
        p,
        r,
        mid: f([POKE[2] / 2 - TIP[0], POKE[3] / 2 - TIP[1]]),
        wrist: f([WRIST[0] - TIP[0], WRIST[1] - TIP[1]]),
      };
    },
    A = at(q),
    B = e ? at(e) : A;
  return {
    tip: A.p,
    wrist: [...A.wrist, A.p[2] + 4],
    way: A.r + m * 43 * DEG,
    thing: {
      k,
      x: A.mid[0],
      y: A.mid[1],
      z: A.p[2] + 6,
      s: size,
      r: A.r,
      flat: m,
      light,
      to: [B.mid[0] - A.mid[0], B.mid[1] - A.mid[1], B.p[2] - A.p[2], B.r - A.r],
    },
  };
}

export const shade = (q, b) => [
  ...out(b, q.u, q.v, FOOT + HIGH),
  0.8 * Math.exp(-Math.max(0, q.h) / 105),
  40 + 0.45 * Math.max(0, q.h),
];
