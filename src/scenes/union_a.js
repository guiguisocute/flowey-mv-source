import { E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { where } from '../ui/lone.js';
import { FIGHT, place, pt, seen } from './end.js';
import * as U from './union.js';
import { put, HOT } from './union_kit.js';

export const ring = (D, s, d, l) => {
  const k1 = pt(FIGHT),
    P = (p, far) => place(l, ...p, far),
    pel = (i, at) => put('pel' + (((d >> 1) + i) & 1), 'bone', at, 2.5 * k1, 0, { dark: -1 });
  if (s > U.RING - 1.2 && s < U.ROUND[1] + 0.2)
    for (let i = 0; i < U.MANY; i++) {
      const b = U.RING - 1.1 + 0.05 * i,
        z = U.EATEN[i];
      if (s < b || s >= z) continue;
      const u = norm(s, b, b + 1.5),
        p = U.pelletAt(i, s);
      if (u >= 1) {
        D.F.push(pel(i, P(p, FIGHT)));
        continue;
      }
      const a = seen(l, where(U.setAt(s), [0, 10, 30])),
        w = E.out(u);
      D.F.push(
        pel(i, P([lerp(a[0], p[0], w), lerp(a[1], p[1], w) - 60 * Math.sin(Math.PI * u)], lerp(a[2], FIGHT, u))),
      );
    }
  if (s < U.FIRE || s > U.FIRST + 1.3) return;
  const LASTS = U.FIRST - 0.01,
    N = 24,
    at = (j) => {
      const b = U.ball(clamp(s - 0.073 * j, U.FIRE, LASTS));
      return P(b.p, b.far + 2 * j);
    },
    grown = 1 + 0.5 * norm(s, ...U.ROUND),
    end = s >= U.FIRST ? 1 - norm(s, U.FIRST, U.FIRST + 1.2) : 1;
  D.W.push({
    way: Array.from({ length: N + 1 }, (_, j) => at(j)),
    w: 34 * grown * end * pt(U.ball(Math.min(s, LASTS)).far),
    c: HOT[0],
    c2: HOT[1],
  });
  for (let j = 0; j < 11; j++) {
    const u = (s * 0.9 + hash(j * 3.3)) % 1,
      z = s - 0.15 - 1.5 * hash(j * 7.1 + Math.floor(s * 0.9 + hash(j * 3.3)));
    if (z < U.FIRE || z >= U.FIRST) continue;
    const b = U.ball(z),
      a = 6.28 * hash(j * 5.7),
      r = 14 + 38 * u;
    D.F.push(
      put(
        'fire' + (((d >> 1) + j) % 2),
        'fire',
        P([b.p[0] + r * Math.cos(a), b.p[1] + r * Math.sin(a) - 16 * u], b.far - 6),
        3.2 * grown * (1 - u) ** 0.7 * pt(b.far),
        0.6 * (hash(j) - 0.5),
        { deep: 4 },
      ),
    );
  }
  if (s < U.FIRST) {
    const b = U.ball(s),
      e = U.ball(s + 0.03);
    D.F.push(
      put(
        'fire' + ((d >> 1) % 2),
        'fire',
        P(b.p, b.far - 10),
        8.4 * grown * pt(b.far),
        Math.atan2(-(e.p[0] - b.p[0]), e.p[1] - b.p[1]),
        { deep: 5 },
      ),
    );
  }
};
