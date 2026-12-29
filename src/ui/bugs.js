import { E, clamp, lerp, hash } from '../engine/anim.js';
import { DEEP, FOOT, HIGH, U, WIDE } from './keys.js';

const X = (WIDE / 2) * U - 14,
  Y = (DEEP / 2) * U - 14,
  CAP = FOOT + HIGH;

export const span = (x, y) => Math.hypot(x, 0.64 * y);

export function step(P, h, far, aim = false, apart = 64, stray = 0.9) {
  const N = P.map(([u, v, x, y, n]) => {
    const to = () => {
      const a = Math.atan2(h[1] - v, h[0] - u) + stray * (hash(n * 3.7 + 1) - 0.5);
      return [Math.cos(a), Math.sin(a)];
    };
    if (aim) [x, y] = to();
    if (Math.abs(u + x * far) > X || Math.abs(v + y * far) > Y) [x, y] = to();
    return [u + x * far, v + y * far, x, y, n];
  });
  for (let n = 0; n < 4; n++) {
    for (let i = 0; i < N.length; i++)
      for (let j = 0; j < i; j++) {
        const x = N[i][0] - N[j][0] || 0.1 * (i - j),
          y = N[i][1] - N[j][1],
          d = span(x, y);
        if (d < apart) {
          const k = (0.5 * (apart - d)) / d;
          N[i][0] += x * k;
          N[i][1] += y * k;
          N[j][0] -= x * k;
          N[j][1] -= y * k;
        }
      }
    for (const p of N) {
      p[0] = clamp(p[0], -X, X);
      p[1] = clamp(p[1], -Y, Y);
    }
  }
  return N;
}

export function ring(P, h, far, near, apart = 50) {
  const N = P.map(([u, v, , , n]) => {
    const x = h[0] - u,
      y = h[1] - v,
      d = Math.hypot(x, y) || 1,
      e = span(x, y) || 1,
      k = Math.min(far / d, Math.max(0, 1 - near / e));
    return [u + x * k, v + y * k, x / d, y / d, n];
  });
  for (let n = 0; n < 8; n++) {
    for (let i = 0; i < N.length; i++)
      for (let j = 0; j < i; j++) {
        const x = N[i][0] - N[j][0] || 0.1 * (i - j),
          y = N[i][1] - N[j][1],
          d = span(x, y);
        if (d < apart) {
          const k = (0.5 * (apart - d)) / d;
          N[i][0] += x * k;
          N[i][1] += y * k;
          N[j][0] -= x * k;
          N[j][1] -= y * k;
        }
      }
    for (const p of N) {
      const x = p[0] - h[0] || 0.1,
        y = p[1] - h[1],
        d = span(x, y);
      if (d < near) {
        p[0] += (x * (near - d)) / d;
        p[1] += (y * (near - d)) / d;
      }
      p[0] = clamp(p[0], -X, X);
      p[1] = clamp(p[1], -Y, Y);
    }
  }
  return N;
}

export function crawl({ born, steps, heart }) {
  const L = born.map((b, i) => ({ ...b, i, W: [[b.s, b.u, b.v, 0, 1, i]] }));
  for (const [s, far, how = 0, round] of steps) {
    const M = L.filter((b) => b.s < s - 0.5),
      P = M.map((b) => b.W.at(-1).slice(1)),
      h = round || heart(s + 0.4);
    (how > 1 ? ring(P, h, far, how) : step(P, h, far, how === 1)).forEach((p, j) => M[j].W.push([s, ...p]));
  }

  const at = (b, s) => {
    const falls = Array.isArray(b.from);
    if (s < b.s - (falls ? 2.6 : 0)) return null;
    const n = b.W.findLastIndex((w) => s >= w[0]),
      q = b.W[Math.max(n, 0)],
      p = b.W[Math.max(n - 1, 0)],
      a = s - q[0],
      y = s - b.s,
      k = n > 0 ? E.out(clamp(a / 1.05)) : 1,
      u = lerp(p[1], q[1], k),
      v = lerp(p[2], q[2], k),
      h = heart(s),
      way = n > 0 && a < 1.05 && Math.hypot(q[1] - p[1], q[2] - p[2]) > 8,
      to = Math.atan2(h[0] - u, -(h[1] - v)),
      off = way ? Math.atan2(q[1] - p[1], -(q[2] - p[2])) - to : 0,
      turn =
        to +
        clamp(Math.atan2(Math.sin(off), Math.cos(off)), -0.7, 0.7) * clamp(Math.min(a / 0.4, (1 - a) / 0.4)) +
        0.1 * Math.sin(b.i * 5.1);
    if (falls && y < 0) {
      const z = 1 + y / 2.6;
      return {
        u: lerp(b.from[0], b.u, z),
        v: lerp(b.from[1], b.v, z),
        w: lerp(b.from[2], CAP + 9, z) + 240 * z * (1 - z),
        turn: turn + 5 * (1 - z) * (hash(b.i) - 0.5),
        walks: 0,
        size: lerp(0.62, 1, z),
        n: 0,
      };
    }
    let w = CAP + 9 + (way ? 9 * Math.sin(Math.PI * clamp(a / 1.05)) : 0),
      size = 1;
    if (b.from === 'hole' && y < 1.6) {
      const z = E.out(clamp(y / 1.6));
      w = lerp(-16, CAP + 9, z);
      size = lerp(0.7, 1, z);
    }
    if (!b.from && y < 1.9) {
      w += 34 * Math.sin(Math.PI * clamp(y / 1.9));
      size = lerp(1.1, 1, clamp(y / 0.8));
    }
    return { u, v, w, turn, walks: way ? 1 : 0, size, n: Math.max(n, 0) };
  };
  return { L, at };
}
