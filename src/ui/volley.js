import { clamp, lerp } from '../engine/anim.js';

export const way = (f, s) => {
  if (f.at) return f.at(s);
  const u = (s - f.s0) / f.T,
    g = u < 1 ? Math.max(0, u) ** (f.soft ?? 1.2) : 1 + (f.soft ?? 1.2) * (u - 1),
    p = [0, 1, 2].map((i) => lerp(f.o[i], f.q[i], g));
  if (f.bow) {
    const l = Math.hypot(f.q[0] - f.o[0], f.q[1] - f.o[1]) || 1,
      k = f.bow * Math.sin(Math.PI * clamp(u));
    p[0] += ((f.q[1] - f.o[1]) / l) * k;
    p[1] -= ((f.q[0] - f.o[0]) / l) * k;
  }
  return [...p, u];
};
export const lives = (f, s) => s >= f.s0 && s <= (f.gone ?? f.s0 + 2 * f.T);

export const grown = (f, u) => f.size * lerp(f.young ?? 0.62, 1, clamp(u));

export function road({ heart, lens, half, reach = 15, a = 0, b = 320, step = 0.2 }) {
  const RAD = Math.PI / 180,
    L = Array.from({ length: Math.ceil((b - a) / step) + 1 }, (_, i) => {
      const s = a + i * step,
        c = lens(s),
        m = Math.cos((c.roll || 0) * RAD),
        n = Math.sin((c.roll || 0) * RAD),
        far = 1559.3 / c.zoom + (c.z || 0),
        p = heart(s),
        k = 1559.3 / (far - p[2]),
        x = p[0] - c.x,
        y = p[1] - c.y;
      return { x: c.x, y: c.y, m, n, far, X: (x * m + y * n) * k, Y: (y * m - x * n) * k, R: reach * k };
    });

  const near = (f, from = a, to = b) => {
    let least = 1e9,
      when = 0;
    for (
      let i = Math.max(0, Math.ceil((Math.max(from, f.s0) - a) / step));
      i < L.length && a + i * step <= to && lives(f, a + i * step);
      i++
    ) {
      const q = L[i],
        p = way(f, a + i * step),
        d = q.far - p[2];
      if (d < 40) break;
      const k = 1559.3 / d,
        x = (p[0] - q.x) * k,
        y = (p[1] - q.y) * k,
        g = Math.hypot(x * q.m + y * q.n - q.X, y * q.m - x * q.n - q.Y) - half(f) * grown(f, p[3]) * k - q.R;
      if (g < least) {
        least = g;
        when = a + i * step;
      }
    }
    return [least, when];
  };

  const aside = (make, gap = 4, more = 0, most = 16) => {
    for (let k = 0; k <= 2 * most; k++) {
      const m = k % 2 ? 1 : -1,
        d = m * Math.ceil(k / 2),
        f = make(d);
      if (near(f)[0] < gap) continue;
      for (let e = k ? more : 0; e > 0.5; e *= 0.6) {
        const g = make(d + m * e);
        if (near(g)[0] >= gap) return g;
      }
      return f;
    }
    return null;
  };
  return { near, aside, sees: L };
}
