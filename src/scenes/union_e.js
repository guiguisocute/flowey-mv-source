import { SIX, E, lerp, norm, hash, kick } from '../engine/anim.js';
import { DRAWING, echoes } from '../ui/friends.js';
import { stand, on } from '../ui/vox3.js';
import { head } from '../ui/skulls.js';
import { BLUE, BONE } from '../ui/bones.js';
import { PINK } from '../ui/show.js';
import * as U from './union.js';
import { put, before, mul, flames, SILK, VIOLET, DARKER, GOLD, TEAL, INKS } from './union_kit.js';
import { LANDS } from './union_him.js';

const { BLOWS, HITS, unit } = U,
  COMES = 1.25,
  TURNED = (a) => [-Math.cos(a), -Math.sin(a), -0.5],
  damped = (v) => 0.1 * (1 - Math.exp(-v / 0.1));

const LAST = [
  [0, 218],
  [1, 322],
  [2, 270],
  [5, 176],
  [3, 4],
  [4, 156],
  [4, 24],
];

const STRIKE = [
  (D, { s, d, l, i, T, Q, X, u, v, hard }) => {
    const at = (z) => {
      const w = z - s + u;
      return w < 0 ? Q(1500 * (-w / COMES) ** 1.1 + 24) : Q(24);
    };
    if (u >= 0) return flames(D, Q(20), s, s - u, 16, 330 * hard, 8 * hard, 1.9, d, i * 3 + 40, 0);
    const p = at(s),
      e = at(s + 0.04),
      r = Math.atan2(-(e[0] - p[0]), e[1] - p[1]);
    D.F.push(put('fire' + ((d >> 1) % 2), 'fire', p, 11 * hard, r, { deep: 5, wild: 0.4 }));
    D.T.push({
      way: Array.from({ length: 25 }, (_, j) => at(s - 0.03 * j - 0.02)),
      w: 66 * hard,
      c: 0,
      run: (d / 15) * 8,
      long: 5,
      seed: i,
      white: 0.7,
    });
  },

  (D, { s, d, l, i, T, Q, X, u, v, hard, all }) => {
    const kind = all ? 0 : { 1: 0, 7: 1, 13: 2 }[i];
    if (kind === 0) {
      const at = (z) => {
          const w = z - s + u;
          return w < 0
            ? Q(1500 * (-w / COMES) ** 1.1 + 140)
            : Q(140 - 28 * Math.exp((-w * SIX) / 0.04)).map(
                (c, m) => c - (m < 2 ? X[m] : 0.3) * 1500 * E.in(norm(w, 0.45, 1.5)),
              );
        },
        p = at(s),
        q = put(u > -0.9 && u < 0 ? 'pet1' : 'pet0', 'sweet', p, 2.4, 0.2 * X[0] * (u < 0 ? 1 : -1.6), {
          low: 76,
          sx: X[0] > 0 ? -1 : 1,
          sy: u >= 0 ? 1 - 0.24 * Math.exp(-v / 0.05) : 1.06,
          flash: u >= 0 && v < DRAWING ? 1 : 0,
        });
      D.F.push(
        ...(u < 0.2 || u > 0.7
          ? echoes(q, (k) => (u - k * (DRAWING / SIX) > -COMES ? [...at(before(s, k)), q.r] : null), DARKER, l.eye)
          : []),
        q,
      );
      return;
    }
    if (kind === 1) {
      for (let j = 0; j < 3; j++) {
        const z0 = s - u + 0.16 * j,
          w = s - z0,
          n = [-X[1], X[0], 0],
          at = (z) => {
            const a = z - z0;
            if (a < -COMES) return null;
            if (a < 0) {
              const k = -a / COMES,
                p = Q(1450 * k + 22);
              return p.map((c, m) => c + n[m] * ((j - 1) * 46 + (j === 1 ? -1 : 1) * 300 * Math.sin(Math.PI * k)));
            }
            const f = 900 * damped(a * SIX) + 260 * a * SIX * a;
            return Q(22 + 1.7 * f).map(
              (c, m) => c + n[m] * ((j - 1) * 46 + (j - 1 || 0.4) * 2.2 * f) + (m === 1 ? 70 * a * a : 0),
            );
          },
          p = at(s);
        if (!p || w > 1.8) continue;
        const q = put('crois0', 'sweet', p, 4.6 * (w > 0 ? 1 - norm(w, 0.9, 1.8) : 1), 2.9 * s + 2 * j, {
          flash: w >= 0 && w * SIX < DRAWING ? 1 : 0,
        });
        D.F.push(
          ...echoes(
            q,
            (k) => {
              const o = at(before(s, k));
              return o && [...o, 2.9 * before(s, k) + 2 * j];
            },
            DARKER,
            l.eye,
          ),
          q,
        );
      }
      return;
    }
    for (let j = -1; j <= 1; j++) {
      const n = [-X[1], X[0], 0],
        from = -0.42 + 0.07 * j,
        k = norm(u, from, from + 0.62),
        left = norm(u, 0.35, 1.25);
      if (k <= 0 || left >= 1) continue;
      const at = (f) =>
        T.map(
          (c, m) =>
            c +
            X[m] * lerp(-330, 330, f) * (m === 2 ? 0 : 1) +
            n[m] * (j * 62 + 70 * Math.sin(Math.PI * f)) +
            (m === 2 ? 60 + 40 * Math.sin(Math.PI * f) : 0),
        );
      D.W.push({
        way: Array.from({ length: 25 }, (_, m) => at(lerp(k, Math.max(0, k * left), m / 24))),
        w: 25 * (1 - left) ** 0.6,
        c: SILK,
        c2: VIOLET,
      });
    }
  },

  (D, { s, i, Q, u, v, hard }) => {
    const at = (z) => {
        const w = z - s + u;
        if (w < -COMES) return null;
        const a = w < 0 ? 1700 * (-w / COMES) : 0;
        return { tip: Q(a - 70), end: Q(a + 1000), s: 5.2 * hard };
      },
      p = at(s);
    if (p)
      D.S.push({
        ...p,
        white: u >= 0 && v < DRAWING ? 1 : 0,
        butt: u > 0.35 ? 220 * E.io(norm(u, 0.35, 1.5)) : 0,
        was: u < 0.1 ? (k) => at(before(s, k)) : undefined,
      });
  },

  (D, { s, d, i, T, X, u, v, hard }) => {
    for (const [j, w] of [0.44, -0.44].entries()) {
      const c = Math.cos(w),
        n = Math.sin(w),
        Y = unit([X[0] * c - X[1] * n, X[0] * n + X[1] * c, X[2] * 0.8]),
        far =
          lerp(1700, 470, E.outs(norm(u, -1.5, -0.35))) +
          (u >= 0 ? 60 * Math.exp(-v / 0.06) : 0) +
          1500 * E.in(norm(u, 0.6, 1.8)),
        at = T.map((q, m) => q - Y[m] * far);
      if (far > 1650) continue;
      const b = {
        k: 'funnel',
        at,
        q: stand(Y, [0, -1, 0], (j ? 1 : -1) * 24),
        s: 4.0,
        to: [0, 0, 0],
        white: u >= 0 && v < DRAWING ? 1 : 0,
        heat: u >= 0 && u < 0.9 ? 1.7 : 1.1,
      };
      D.G.push(b);
      const a = on(b, [31, 0, 0]);
      if (u > -0.5 && u < 0) D.A.push({ a, b: T, w: [1.8, 1.8], white: 0, c: PINK, c2: PINK, dot: 2 });
      const wide = (24 + 26 * Math.exp(-v / 0.03)) * hard * (1 - norm(u, 0.4, 0.9));
      if (u >= 0 && wide > 1.5)
        D.A.push({
          a,
          b: T,
          w: [wide * 0.85, wide],
          white: v < 1 / 60 - 1e-4 ? 1 : 0.12,
          c: j ? GOLD : PINK,
          c2: j ? PINK : GOLD,
          dot: 3,
          run: 900,
        });
    }
  },

  (D, { s, i, T, X, u, v, hard }) => {
    const n = [-X[1], X[0], 0],
      L = 330;
    for (let j = -1; j <= 1; j++) {
      const w = u - 0.1 * Math.abs(j),
        vj = w * SIX,
        c = j ? BONE : BLUE,
        side = 66 * j;
      if (w < 0) {
        const a = 1500 * (-w / COMES) ** 1.05 + 10;
        if (w > -COMES)
          D.B.push({
            a: T.map((q, m) => q - X[m] * a + n[m] * side),
            b: T.map((q, m) => q - X[m] * (a + L) + n[m] * side),
            s: 4.6,
            c,
          });
        continue;
      }
      if (w > 1.7) continue;
      const f = damped(vj) * 10,
        small = 1 - norm(w, 0.9, 1.7);
      for (const h of [0, 1]) {
        const o = (j || (h ? 0.5 : -0.5)) + (h ? 0.5 : -0.5),
          M = T.map(
            (q, m) =>
              q -
              X[m] * (60 + L * (0.25 + 0.5 * h) + 420 * f) +
              n[m] * (side + 420 * f * o) +
              (m === 1 ? 900 * vj * vj : 0),
          ),
          t = (hash(i * 3 + j * 7 + h) - 0.5) * 22 * vj,
          ct = Math.cos(t),
          st = Math.sin(t),
          R = [(X[0] * ct - X[1] * st) * L * 0.23, (X[0] * st + X[1] * ct) * L * 0.23, 0];
        D.B.push({
          a: M.map((q, m) => q - R[m] * small),
          b: M.map((q, m) => q + R[m] * small),
          s: 4.6 * small,
          c,
          flash: vj < DRAWING ? 1 : 0,
        });
      }
    }
  },

  (D, { s, d, i, T, Q, X, u, v, hard }) => {
    const far =
      560 +
      1100 * (1 - E.outs(norm(u, -1.4, -0.4))) +
      (u >= 0 ? 60 * kick(v, 0.15, 0.6) : 0) +
      1400 * E.in(norm(u, 0.85, 2.0));
    if (far > 1600) return;
    const hot = u >= 0 && u < 0.95,
      open = u < 0 ? 0.25 + 0.55 * norm(u, -0.9, 0) : hot ? 1 : 0.4,
      q = head(Q(far), T, open, 5.6, { flash: u >= 0 && v < DRAWING ? 1 : 0, ink: mul(TEAL, hot ? 1 : 0.6) });
    D.F.push(q.q);
    const glow = hot ? 1 : u < 0 ? norm(u, -0.9, 0) : 0;
    if (glow > 0)
      D.H.push({
        a: q.mouth,
        b: q.mouth.map((c, m) => c + 3 * X[m]),
        w: 5.6 * (10 + 14 * glow + 2 * (d % 2)),
        c: [0.85, 0.98, 1],
        k: 0.9 * glow,
      });
    if (hot) {
      const w = 58 * hard * (1 + 0.8 * Math.exp(-v / 0.05)) * (1 - norm(u, 0.55, 0.95)) ** 0.7;
      if (w > 2) {
        D.K.push({ a: q.mouth, b: Q(-10), w: [w * 0.9, w * 1.15], c: INKS[5][0], dot: 3.4, tip: 3 });
        D.H.push({ a: q.mouth, b: T, w: 2.6 * w, k: 0.32 });
      }
    }
  },
];
export const blows = (D, s, d, l) => {
  for (const b of BLOWS) {
    const u = s - b.z;
    if (u < -1.6 || u > 2.3) continue;
    const T0 = LANDS[HITS.findIndex((h) => h.z === b.z && h.who === b.who)];
    for (const [who, from] of b.who === 6 ? LAST : [[b.who, (b.from * 180) / Math.PI]]) {
      const a = (from * Math.PI) / 180,
        X = unit(TURNED(a)),
        T = b.who === 6 ? T0.map((q, m) => q - (m < 2 ? 70 * X[m] : 0)) : T0,
        Q = (far) => T.map((q, m) => q - X[m] * far);
      STRIKE[who](D, { s, d, l, i: b.i, T, Q, X, u, v: u * SIX, hard: b.who === 6 ? 1.15 : b.hard, all: b.who === 6 });
    }
  }
};
