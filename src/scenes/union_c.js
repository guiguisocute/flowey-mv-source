import { E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { BONE, BLUE } from '../ui/bones.js';
import * as U from './union.js';
import { RAD, mid, past, new_, flame, flames, SILK } from './union_kit.js';
import { knot, ROPES } from './union_b.js';

const { BARS, SHUT, LIT, BLAZE, GRIPS, VOLLEY } = U,
  MANY = 12,
  HIGH = 172,
  HOOP = 148,
  STEP_ = (2 * Math.PI) / MANY,
  SIZE = 2.7;

export const wide = (s) => GRIPS.reduce((r, z, i) => lerp(r, [334, 298, 266][i], E.outs(norm(s, z, z + 0.8))), 400);

const SPEED = [
    [LIT + 0.5, 0],
    [BLAZE, 0.26],
    [GRIPS[0], 0.46],
    [GRIPS[2], 0.74],
    [50.5, 0.26],
    [VOLLEY, 0.3],
    [200, 0.3],
  ],
  speed = (s) => {
    const i = SPEED.findLastIndex((q) => s >= q[0]);
    if (i < 0) return 0;
    const a = SPEED[i],
      b = SPEED[Math.min(SPEED.length - 1, i + 1)];
    return a === b ? a[1] : lerp(a[1], b[1], norm(s, a[0], b[0]));
  };
const STEP = 0.05,
  SUM = (() => {
    const L = [0];
    for (let i = 0; i * STEP < 24; i++) L.push(L[i] + speed(LIT + (i + 0.5) * STEP) * STEP);
    return L;
  })();
export const turned = (s) => {
  const u = clamp((Math.min(s, VOLLEY) - LIT) / STEP, 0, SUM.length - 1.001),
    i = Math.floor(u);
  return lerp(SUM[i], SUM[i + 1], u - i);
};

export const WHEEL = Array.from({ length: 73 }, (_, i) => turned(LIT + i / 4));

const cT = Math.cos(4 * RAD),
  sT = Math.sin(4 * RAD),
  cL = Math.cos(-5 * RAD),
  sL = Math.sin(-5 * RAD);
export const spot = (s, a, y, r = wide(s)) => {
  const x = r * Math.sin(a),
    z = r * Math.cos(a),
    q = y * cT + z * sT,
    c = mid(s);
  return [c[0] + x * cL - q * sL, c[1] + x * sL + q * cL, c[2] + z * cT - y * sT];
};

const PIECES = [
  ...Array.from({ length: MANY }, (_, k) => ({
    k,
    z: BARS + 1.1 + 0.19 * ((k * 5) % MANY),
    T: 1.1,
    up: k % 2 ? 1 : -1,
    c: k % 2 ? BLUE : BONE,
  })),
  ...[-1, 1].flatMap((h) =>
    Array.from({ length: MANY }, (_, k) => ({
      k,
      h,
      z: SHUT - 0.5 + 0.1 * ((k * 5 + (h > 0 ? 3 : 0)) % 6),
      T: 1.0,
      side: Math.sin((k + 1.02) * STEP_) > 0 ? 1 : -1,
      c: k % 3 === 1 ? BLUE : BONE,
    })),
  ),
];
export const CLANKS = [...new Set(PIECES.map((p) => +p.z.toFixed(2)))].sort((a, b) => a - b);
const ends = (p, s) => {
  const a = (p.k + 0.5) * STEP_ + turned(s);
  if (p.h) {
    const A = spot(s, a, p.h * HOOP),
      B = spot(s, a + STEP_, p.h * HOOP);
    return [A, B];
  }
  return [spot(s, a, -HIGH), spot(s, a, HIGH)];
};
export const cage = (D, s) => {
  if (s < BARS || s > VOLLEY + 7) return;
  const v = past(s, VOLLEY),
    grip = GRIPS.findLast((z) => s >= z),
    hit = new_(s, SHUT, 1) || new_(s, VOLLEY, 2) || (grip && new_(s, grip, 1));
  PIECES.forEach((p, i) => {
    const u = norm(s, p.z - p.T, p.z);
    if (u <= 0) return;
    let [a, b] = ends(p, Math.min(s, VOLLEY));
    const out =
      1700 * (1 - u) ** 1.15 + (u >= 1 ? -16 * Math.exp(-past(s, p.z) / 0.03) * Math.sin(past(s, p.z) * 60) : 0);
    if (p.h) {
      a = [a[0] + p.side * out, a[1], a[2]];
      b = [b[0] + p.side * out, b[1], b[2]];
    } else {
      a = [a[0], a[1] + p.up * out, a[2]];
      b = [b[0], b[1] + p.up * out, b[2]];
    }
    if (v > 0) {
      const h = (k) => hash(i * 5.3 + k * 1.7),
        c = mid(VOLLEY),
        M = a.map((x, k) => (x + b[k]) / 2),
        H = a.map((x, k) => (b[k] - x) / 2),
        d = (1 - Math.exp(-1.6 * v)) / 1.6,
        w = (h(1) - 0.5) * 30 * v,
        cw = Math.cos(w),
        sw = Math.sin(w),
        to = [M[0] - c[0] + (p.k % 2 ? 90 : -90), M[1] - c[1] + (h(2) - 0.5) * 160, M[2] - c[2]],
        l = Math.hypot(...to) || 1;
      let e = to.map((x) => x / l);
      if (e[1] > 0.1 && Math.abs(e[0]) < 0.75) e = [Math.sign(e[0] || 1) * 0.9, 0.25, e[2] * 0.4];
      const far = (2300 + 1500 * h(3)) * d,
        Q = M.map((x, k) => x + e[k] * far + (k === 1 ? 500 * v * v : 0)),
        R = [H[0] * cw - H[1] * sw, H[0] * sw + H[1] * cw, H[2]];
      a = Q.map((x, k) => x - R[k]);
      b = Q.map((x, k) => x + R[k]);
    }
    D.B.push({ a, b, s: SIZE, c: p.c, flash: hit || new_(s, p.z, 1) });
  });

  const tied = E.outs(norm(s, SHUT - 1.2, SHUT + 0.2)),
    left = 1 - norm(s, LIT + 0.4, LIT + 1.6);
  if (tied > 0 && left > 0) {
    for (let k = 0; k < MANY; k++) {
      const a = (k + 0.5) * STEP_ + turned(s);
      D.L.push({
        a: spot(s, a, -HOOP, 412),
        b: spot(s, a + 1.6 * STEP_, HOOP, 412),
        w: 2,
        fine: 1.3,
        c: SILK,
        lit: 1.1,
        to: tied,
        from: 1 - left,
        seed: 90 + k,
      });
    }
    for (const i of ROPES) {
      const a = (i / 16) * 2 * Math.PI;
      D.L.push({
        a: knot(i, 5, s),
        b: spot(s, Math.PI - Math.atan2(Math.cos(a), 0.8), Math.sin(a) > 0 ? HOOP : -HOOP),
        w: 3,
        fine: 2.2,
        c: SILK,
        lit: 1.2,
        to: tied,
        from: 1 - left,
        seed: 110 + i,
      });
    }
  }
};

const burning = (s, y, j) =>
    E.outs(norm(s, LIT + 0.1 + 1.3 * ((HIGH - y) / (2 * HIGH)) + 0.25 * hash(j * 3.7), BLAZE + 0.3 + 0.2 * hash(j))) *
    (1 - E.in(norm(s, GRIPS[2] + 0.3 + 0.7 * hash(j * 2.3), GRIPS[2] + 2.2))),
  surge = (s) => 1 + GRIPS.reduce((a, z) => a + (s >= z ? 0.45 * Math.exp(-past(s, z) / 0.12) : 0), 0);

const LONGS = 9,
  BROAD = [42, 30, 48, 34, 44, 28, 46, 36, 32];
export const fire = (D, s, d) => {
  if (s < LIT || s > GRIPS[2] + 4) return;
  const r = wide(s),
    g = surge(s),
    v = speed(s),
    run = d / 15;
  for (let i = 0; i < LONGS; i++) {
    const on =
      E.outs(norm(s, LIT + 0.5 + 0.16 * i, LIT + 2.6 + 0.16 * i)) *
      (1 - E.in(norm(s, GRIPS[2] + 0.2 + 0.12 * i, GRIPS[2] + 1.6 + 0.1 * i)));
    if (on <= 0.02) continue;
    const u = ((s - LIT) / 7.5 + (i * 4) / LONGS + 0.12 * hash(i)) % 1,
      h = lerp(172, -150, u),
      a0 = 1.5 * turned(s) + 0.1 * (s - LIT) + i * 2.4,
      long = (1.7 + 0.9 * hash(i * 3.1)) * on,
      w = BROAD[i] * Math.sin(Math.PI * clamp(u, 0.03, 0.97)) ** 0.6 * on * g;
    D.T.push({
      way: Array.from({ length: 25 }, (_, j) => {
        const f = j / 24,
          a = a0 - long * f;
        return spot(s, a, Math.min(158, h + 74 * f) + 9 * Math.sin(3 * a + i), r + 26 + 34 * hash(i * 7.7) + 16 * f);
      }),
      w,
      c: i % 3,
      run: run * (7 + 3 * hash(i)),
      long: 6 + 2 * hash(i * 1.3),
      seed: i,
      white: 0.35 + (0.65 * (g - 1)) / 0.45,
    });
  }
  for (let k = 0; k < MANY; k++)
    for (let m = 0; m < 2; m++) {
      const j = k * 7 + m,
        u = (s * (0.3 + 0.16 * hash(j * 1.9)) + hash(j * 5.1)) % 1,
        y = lerp(HIGH - 6, -HIGH - 20, u),
        on = burning(s, y, j);
      if (on <= 0.02) continue;
      const a = (k + 0.5) * STEP_ + turned(s),
        front = Math.cos(a) > 0 ? lerp(0.6, 1, Math.abs(Math.sin(a))) : 1;
      D.F.push(
        flame(
          k % 3,
          d,
          j,
          spot(s, a - 0.05 * v, y, r + 14),
          (2.6 + 4.6 * hash(j * 2.7)) * Math.sin(Math.PI * u) ** 0.7 * front * on * g,
          -0.9 * v * Math.cos(a),
        ),
      );
    }

  flames(D, spot(s, 0, 0, 0), s, LIT, 12, 420, 8, 2.4, d, 21, -1);
  flames(D, spot(s, 0, 0, 0), s, GRIPS[2], 30, 860, 10, 3.2, d, 22, -1);
};
