import { hash } from '../engine/anim.js';

export const splits = (r, { seed = 1, rays = 13, rings = [0.16, 0.34, 0.6] } = {}) => {
  const h = (a, b = 0) => hash(seed * 7.13 + a * 3.31 + b * 1.77),
    out = [],
    R = Array.from({ length: rays }, (_, i) => {
      let a = ((i + 0.7 * h(i)) / rays) * 6.283,
        d = 0;
      const P = [[0, 0, 0]],
        far = r * (0.55 + 0.6 * h(i, 1)),
        n = 7;
      for (let j = 1; j <= n; j++) {
        d += far / n;
        a += (h(i, j + 2) - 0.5) * 0.34;
        P.push([d * Math.cos(a), d * Math.sin(a), d / r]);
        out.push([P[j - 1].slice(0, 2), P[j].slice(0, 2), Math.min(1, d / r), 1 - 0.75 * (j / n)]);
        if (h(i, j + 20) < 0.3) {
          const b = a + (h(i, j + 30) < 0.5 ? -1 : 1) * (0.5 + 0.5 * h(i, j + 40)),
            l = r * (0.08 + 0.14 * h(i, j + 50));
          out.push([
            P[j].slice(0, 2),
            [P[j][0] + l * Math.cos(b), P[j][1] + l * Math.sin(b)],
            Math.min(1, d / r + 0.1),
            0.35,
          ]);
        }
      }
      return P;
    });
  rings.forEach((g, m) =>
    R.forEach((P, i) => {
      const Q = R[(i + 1) % rays],
        at = (L, w) => L.reduce((o, p) => (Math.abs(p[2] - w) < Math.abs(o[2] - w) ? p : o)),
        a = at(P, g * (0.85 + 0.3 * h(i, 60 + m))),
        b = at(Q, g * (0.85 + 0.3 * h(i, 70 + m)));
      if (h(i, 80 + m) < 0.78) out.push([a.slice(0, 2), b.slice(0, 2), Math.min(1, g + 0.12), 0.42]);
    }),
  );
  return out;
};
