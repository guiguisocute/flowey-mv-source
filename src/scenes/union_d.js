import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';

import { DRAWING } from '../ui/friends.js';
import { stand, on } from '../ui/vox3.js';
import { head } from '../ui/skulls.js';
import { PINK, DEEP } from '../ui/show.js';
import { add } from './end.js';
import * as U from './union.js';
import { W, INKS, before, mul, past, mid, GOLD, TEAL } from './union_kit.js';

const { FLEET, SHOTS, VOLLEY, SURGE, ENDS, less, unit } = U,
  MANY = 6,
  GUN = 3.7,
  MUZZLE = [31, 0, 0],
  TAIL = [-19, 0, 0],
  long = (v) => Math.hypot(...v);

const angle = (g, s) => 2.2 + (g * 2 * Math.PI) / MANY - 0.36 * (s - FLEET),
  UP = [51.0, 53.4],
  LEAVES = 62.7;
const gunAt = (g, s) => {
  const z = FLEET + 0.2 * g;
  if (s < z) return null;
  const C = mid(s),
    a = angle(g, s),
    k = E.io(norm(s, ...UP)),
    out = E.in(norm(s, LEAVES + 0.12 * g, 64.5)),
    R = lerp(lerp(1750, 520, E.out(norm(s, z, z + 2.4))), 400, k) * (1 + 1.6 * out);
  return add(C, [R * Math.cos(a), -0.31 * R * Math.sin(a) - 122 * k - 720 * out, 0.86 * R * Math.sin(a)]);
};

export const PASSES = Array.from({ length: MANY * 3 }, (_, i) => {
  const g = i % MANY;
  return [FLEET + (2.2 + (g * 2 * Math.PI) / MANY - Math.PI / 2 + 2 * Math.PI * (Math.floor(i / MANY) - 1)) / 0.36, g];
})
  .filter(([z, g]) => z > FLEET + 0.2 * g + 1.2 && z < LEAVES + 0.2)
  .sort((a, b) => a[0] - b[0]);

const FIRES = SHOTS.filter(([, w]) => !w).map(([z]) => {
  const g = [0, 1, 2].sort((a, b) => Math.abs(Math.cos(angle(b, z))) - Math.abs(Math.cos(angle(a, z))))[0];
  return [z, [g, g + 3]];
});
const gunOf = (g, s) => {
  const p = gunAt(g, s);
  if (!p) return null;
  const n = gunAt(g, s + 0.12) || p,
    m = gunAt(g, s - 0.12) || p,
    v = less(n, m),
    fast = long(v) / 0.24,
    C = mid(s),
    to = unit(less(C, p)),
    looks = norm(s, FLEET + 0.2 * g + 0.8, FLEET + 0.2 * g + 2.2) * (1 - norm(s, LEAVES + 0.2, LEAVES + 0.8)),
    nose = unit(add(mul(to, looks), mul(unit(v), 1 - looks + 1e-4))),
    f = FIRES.findLast((q) => q[1].includes(g) && s >= q[0]);
  return {
    k: 'funnel',
    at: add(p, mul(nose, f ? -34 * Math.exp(-past(s, f[0]) / 0.07) : 0)),
    q: stand(nose, [0, -1, 0], 18 * Math.sin(s * 0.5 + g * 2)),
    s: GUN,
    fast,
    nose,
  };
};

const wallOf = (b, C) => {
  const d = b.nose,
    t = Math.min(...[176, 131, 118].map((h, i) => (Math.abs(d[i]) > 1e-3 ? h / Math.abs(d[i]) : 9e9)));
  return add(C, mul(d, -t));
};
const guns = (D, s) => {
  if (s < FLEET || s > 64.4) return;
  const C = mid(s),
    SH = 0.5 / 60 / SIX;
  for (let g = 0; g < MANY; g++) {
    const b = gunOf(g, s);
    if (!b) continue;
    const n = gunOf(g, s + SH) || b,
      f = FIRES.findLast((q) => q[1].includes(g) && s >= q[0] - 1e-6 && s < q[0] + 1.1),
      next = FIRES.find((q) => q[1].includes(g) && s < q[0]);
    D.G.push({ ...b, to: less(n.at, b.at), white: f && past(s, f[0]) < 1 / 30 ? 1 : 0, heat: f ? 1.7 : 1.1 });
    if (b.fast > 70) {
      const way = Array.from({ length: 25 }, (_, i) => {
        const q = gunOf(g, s - 0.1 * i);
        return q ? on(q, TAIL) : null;
      });
      for (let i = 1; i < 25; i++) way[i] ||= way[i - 1];
      D.W.push({ way, w: 17 * clamp((b.fast - 70) / 110), c: g % 2 ? GOLD : PINK, c2: g % 2 ? [1, 0.42, 0.06] : DEEP });
    }
    const a = on(b, MUZZLE),
      e = wallOf(b, C);
    if (next && s > next[0] - 0.9)
      D.A.push({
        a,
        b: e,
        w: [1.7, 1.7],
        to: norm(s, next[0] - 0.9, next[0] - 0.4),
        white: 0,
        c: PINK,
        c2: PINK,
        dot: 2,
      });
    if (f) {
      const v = past(s, f[0]),
        w = (17 + 20 * Math.exp(-v / 0.03)) * (1 - norm(s, f[0] + 0.5, f[0] + 1.1));
      if (w > 0.8) {
        D.A.push({
          a,
          b: e,
          w: [w * 0.8, w],
          white: v < 1 / 60 - 1e-4 ? 1 : 0.12,
          c: PINK,
          c2: GOLD,
          dot: 3,
          run: 900,
        });
        if (v < 0.13)
          D.I.push({
            at: add(e, [0, 0, 20]),
            r: 62,
            age: v,
            c: g % 2 ? GOLD : PINK,
            dot: 3,
            rays: 10,
            turn: hash(g + f[0]),
            seed: g + 60,
          });
      }
    }
  }
};

const RAIN = SHOTS.filter(([, w]) => w).flatMap(([z], v) => {
  const side = v % 2 ? 1 : -1,
    n = z === SURGE ? 6 : 4;
  return Array.from({ length: n }, (_, j) => {
    const h = (k) => hash(v * 13.7 + j * 5.1 + k);
    return {
      z: z + (j ? 0.1 * j : 0),
      at: [side * (-34 + (168 / n) * (j + 0.2 + 0.6 * h(1))), -108 + 10 * h(2), 26 - 30 * h(3)],
      dir: unit([side * (0.5 + 0.1 * h(4)), -0.68, 0.46 + 0.1 * h(5)]),
      seed: v * 7 + j,
    };
  });
});
const rain = (D, s) => {
  for (const n of RAIN) {
    const v = s - n.z;
    if (v < -0.8 || v > 2.3) continue;
    const at = (q) => {
        const u = (n.z - q) / 0.8;
        if (u >= 1) return null;
        const out = u > 0 ? 1750 * u : 0,
          c = add(mid(q), n.at);
        return {
          tip: c.map((x, j) => x + n.dir[j] * (out - 20)),
          end: c.map((x, j) => x + n.dir[j] * (out + 640)),
          s: 2.3,
        };
      },
      p = at(s);
    if (!p) continue;
    D.S.push({
      ...p,
      white: v >= 0 && past(s, n.z) < 1 / 30 ? 1 : 0,
      butt: v > 1.3 ? 250 * norm(v, 1.3, 2.3) : 0,
      was: v < 0.15 ? (m) => at(before(s, m)) : undefined,
    });
    const w = past(s, n.z);
    if (w >= 0 && w < 0.12)
      D.I.push({
        at: add(add(mid(s), n.at), [0, 0, 16]),
        r: 44,
        age: w,
        c: INKS[2][0],
        dot: 2.6,
        rays: 8,
        turn: hash(n.seed),
        seed: n.seed,
      });
  }
};

const HEAD = 6.6,
  IN = [51.7, 53.5],
  hot = (s) => s >= VOLLEY && s < ENDS;

const dragonAt = (side, s) => {
  const q = U.way(s),
    u = E.outs(norm(s, IN[0], IN[1])),
    v = past(s, VOLLEY),
    w = past(s, SURGE),
    back =
      (v > 0 ? 52 * kick(v, 0.16, 0.5) : 0) +
      (w > 0 ? 34 * kick(w, 0.14, 0.5) : 0) +
      (hot(s) ? 9 + 7 * (hash(Math.floor(s * SIX * 30) + side) - 0.5) : 0),
    gone = E.in(norm(s, ENDS + 0.15, 65.6));
  return {
    at: W(640 + side * (522 + 430 * (1 - u) + back + 520 * gone), 322 + 6 * Math.sin(0.7 * s + side), q[5] + 60),
    open: s < VOLLEY ? 0.18 + 0.52 * norm(s, 52.9, VOLLEY - 0.2) : hot(s) ? 1 : 0.5 * (1 - norm(s, ENDS, ENDS + 0.8)),
  };
};
const dragons = (D, s, d) => {
  if (s < IN[0] || s > 65.6) return;
  const C = mid(s),
    v = past(s, VOLLEY),
    w1 = past(s, SURGE),
    full = norm(s, 52.2, VOLLEY),
    fire = hot(s);
  for (const side of [-1, 1]) {
    const { at, open } = dragonAt(side, s),
      wall = add(C, [side * 176, 14, -30]),
      q = head(at, wall, open, HEAD, {
        flash: (v >= 0 && v < 2 * DRAWING) || (w1 >= 0 && w1 < DRAWING) ? 1 : 0,
        ink: mul(TEAL, fire ? 1 : 0.8 * full * (1 - norm(s, ENDS, ENDS + 1))),
      }),
      m = q.mouth;
    D.F.push(q.q);
    if (fire) {
      const g = 1 + 0.7 * Math.exp(-v / 0.06) + (w1 >= 0 ? 0.3 + 0.6 * Math.exp(-w1 / 0.08) : 0),
        end = s > ENDS - 0.45 ? norm(ENDS - s, 0, 0.45) ** 0.7 : 1,
        w = 56 * g * end;
      D.K.push({ a: m, b: wall, w: [w * 0.95, w * 1.25], c: INKS[5][0], dot: 3.4, to: clamp(v / 0.04 + 0.35), tip: 3 });
      D.H.push({ a: m, b: wall, w: 2.7 * w, k: 0.34 });

      D.I.push({
        at: add(wall, [side * 6, 0, 30]),
        r: (98 + 34 * hash(d + side)) * Math.sqrt(g) * end,
        age: 0.02 + 0.05 * hash(d * 1.7 + side),
        c: INKS[5][d % 2],
        dot: 4,
        rays: 12,
        turn: hash(d * 0.7 + side),
        seed: (d % 9) + 20,
      });
    }
    const glow = fire ? 1 : full * (s < VOLLEY ? 1 : 0);
    if (glow > 0)
      D.H.push({
        a: m,
        b: m.map((c, i) => c + 3 * q.dir[i]),
        w: HEAD * (8 + 15 * full + 9 * (fire ? 1 : 0) + 2 * (d % 2)),
        c: [0.85, 0.98, 1],
        k: 0.95 * glow,
      });

    if (s > 52.4 && s < VOLLEY)
      for (let i = 0; i < 18; i++) {
        const h = (k) => hash(i * 4.7 + k * 2.3 + side),
          u = (s * 1.1 + h(1)) % 1,
          a = 6.283 * h(2),
          r = (150 + 190 * h(3)) * (1 - u) ** 1.2;
        D.F.push({
          k: 'dot',
          x: m[0] + r * Math.cos(a) + side * -20,
          y: m[1] + r * Math.sin(a),
          z: m[2] + 14,
          s: (u < 0.6 ? 8 : 4) * full,
          c: i % 3 ? INKS[5][0] : [1, 1, 1],
        });
      }
  }
};

export const TORN = Array.from({ length: 44 }, (_, i) => {
  const side = i % 2 ? 1 : -1,
    z = VOLLEY + 0.3 + 0.2 * i,
    C = mid(z);
  return {
    z,
    at: add(C, [side * 180, 14 + 70 * (hash(i * 3.3) - 0.5), 34]),
    by: [side * 900, -500 - 700 * hash(i * 1.7), 300],
    seed: 900 + i,
  };
});

export const OWN = [...SHOTS.map(([z]) => z), VOLLEY, SURGE];
export const volley = (D, s, d) => {
  guns(D, s);
  rain(D, s);
  dragons(D, s, d);
};
