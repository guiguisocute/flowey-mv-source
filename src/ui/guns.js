import { E, norm, lerp, hash } from '../engine/anim.js';

const TIP = [-187, -35],
  STUMP = [-88, -33],
  WRIST = [192, 164],
  RED = [1, 0.06, 0.05];

const SHOT = 0.4,
  HALF = 33;
const put = (o, a, [dx, dy]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    k = 2 * (o.s ?? 0.29),
    X = dx * o.side * k,
    Y = dy * k;
  return [X * c - Y * s, X * s + Y * c];
};
const dots = ([x, y, z]) => [x / 2, (y + 120) / 2, z / 2];

export const aim = (o, t) => {
  const g = typeof o.goal === 'function' ? o.goal(Math.min(t, o.t)) : o.goal,
    w = Math.atan2(g[1] - o.tip[1], g[0] - o.tip[0]);
  return { a: o.side > 0 ? w - Math.PI : w, dir: [Math.cos(w), Math.sin(w)] };
};

export const flying = (o, t) => {
  const v = t - o.t;
  if (v < 0) return null;
  const { dir, a } = aim(o, o.t);
  if (o.into) {
    const k = Math.min(1, v / (o.takes ?? 0.11)),
      q = o.into;
    return {
      p: [o.tip[0] + (q[0] - o.tip[0]) * k, o.tip[1] + (q[1] - o.tip[1]) * k, o.z + 2 + (q[2] - o.z - 2) * k],
      dir,
      a,
      far: k * 400,
      v,
      k,
    };
  }
  const far = -HALF + (o.speed ?? 3300) * v;
  return { p: [o.tip[0] + dir[0] * far, o.tip[1] + dir[1] * far, o.z + 2], dir, a, far, v };
};

export const passes = (o, p) => {
  const { dir } = aim(o, o.t);
  return o.t + ((p[0] - o.tip[0]) * dir[0] + (p[1] - o.tip[1]) * dir[1] + HALF) / (o.speed ?? 3300);
};

export const beside = (o, t, p) => {
  const { dir } = aim(o, t);
  return Math.abs((p[0] - o.tip[0]) * dir[1] - (p[1] - o.tip[1]) * dir[0]);
};

export function gun(o, t, { P, H, lines, front }, SH = 0.0092) {
  if (t < o.come) return;
  const { a, dir } = aim(o, t),
    m = o.side,
    S = o.s ?? 0.29,
    v = t - o.t,
    i = o.i || 0,
    long = o.far ?? 1500;

  const inn = 1 - E.out(norm(t, o.come, o.come + 0.15)),
    go = o.held ? 0 : 1,
    back = 560 * inn + (v < 0 ? 0 : 62 * Math.exp(-v / 0.07) + go * 640 * E.in(norm(v, 0.24, 0.62))),
    up =
      v < 0
        ? t < o.line
          ? 0.02 * Math.sin(t * 13 + i)
          : 0
        : 0.42 * Math.exp(-v / 0.1) - go * 0.85 * E.in(norm(v, 0.2, 0.62)),
    r = a + m * up;
  const at = put(o, a, TIP),
    w0 = put(o, a, WRIST),
    w1 = put(o, r, WRIST),
    sink = v < 0 ? 0 : go * 150 * E.in(norm(v, 0.22, 0.62)),
    wrist = [o.tip[0] - at[0] + w0[0] - dir[0] * back, o.tip[1] - at[1] + w0[1] - dir[1] * back + sink],
    mid = [wrist[0] - w1[0], wrist[1] - w1[1], o.z],
    dim = v < 0 ? 1 : 1 - go * 0.55 * norm(v, 0.1, 0.45);
  const st = put(o, r, [-62, -27]),
    held = { wrist: [...wrist, o.z], stump: [mid[0] + st[0], mid[1] + st[1], o.z], r };
  P.push({
    n: v < 0 ? 'gun' : 'fist',
    ...(([x, y, z]) => ({ x, y, z }))(dots(mid)),
    s: S,
    r,
    flip: m,
    own: (o.own ?? 0.62) * dim,
    tint: [dim, dim, dim],
  });
  {
    const e = [...wrist, o.z - 1],
      q = put(o, r, [1, 0.2]),
      n = Math.hypot(...q),
      d = [q[0] / n, q[1] / n],
      g = (k, sag, z) => dots([e[0] + d[0] * k, e[1] + d[1] * k + sag, o.z - z]);
    const q3 = o.root && dots([e[0] + d[0] * 420, e[1] + d[1] * 420 + 40, o.z - 160]);
    H.push({
      p: o.root
        ? [
            o.root,
            [(o.root[0] + q3[0]) / 2 + 60 * d[0], (o.root[1] + q3[1]) / 2 + 60 * d[1], q3[2] * 0.62],
            g(250, 24, 30),
            dots(e),
          ]
        : [g(900, 190, 60), g(340, 120, 40), g(110, 10, 10), dots(e)],
      r: [(o.root ? 60 : 38) * S, 31 * S],
      kind: o.kind ?? 7,
      ring: 9,
      out: o.out ?? 1,
      seed: i,
    });
  }

  if (v < 0 && t >= o.line) {
    const u = t - o.line,
      thick =
        1 +
        1.6 * Math.exp(-u / 0.03) +
        (o.lock !== undefined && t >= o.lock ? 0.35 + 1.8 * Math.exp(-(t - o.lock) / 0.04) : 0),
      off = v > -0.105 && Math.floor(-v * 30 + 1e-6) % 2 === 1;
    if (!off) {
      const [gx, gy, gr] = o.gap ? o.gap(t) : [0, 0, 0],
        x = (gx - o.tip[0]) * dir[0] + (gy - o.tip[1]) * dir[1],
        y = Math.abs((gx - o.tip[0]) * dir[1] - (gy - o.tip[1]) * dir[0]),
        h = y < gr ? Math.sqrt(gr * gr - y * y) : 0,
        to = 5 + (long - 5) * norm(u, -0.012, 0.045);
      for (const [p, q] of h
        ? [
            [5, Math.min(to, x - h)],
            [x + h, to],
          ]
        : [[5, to]])
        if (q > p)
          lines.push({
            a: [o.tip[0] + p * dir[0], o.tip[1] + p * dir[1], o.z - 4],
            b: o.into ? o.into : [o.tip[0] + q * dir[0], o.tip[1] + q * dir[1], o.z - 4],
            w: 2.0 * thick,
            c: RED,
            g: 1,
          });
    }
  }
  if (v < 0) return held;

  const b = flying(o, t);
  if (o.into) {
    if (b.k < 1) {
      const [x, y, z] = dots(b.p),
        n = flying(o, t + SH / 2),
        [x2, y2, z2] = dots(n.p);
      P.push({ n: 'shot', x, y, z, s: SHOT * S, r: b.a, flip: m, own: 2.98, to: [x2 - x, y2 - y, z2 - z, 0] });
    }
  } else if (b.far < long) {
    const d = ((o.speed ?? 3300) * SH) / 2,
      [x, y, z] = dots(b.p);
    P.push({ n: 'shot', x, y, z, s: SHOT * S, r: b.a, flip: m, own: 2.98, to: [dir[0] * d, dir[1] * d, 0, 0] });
    for (const [p, q, w, g] of [
      [30, 150, 5.5, 0.62],
      [150, 300, 3.8, 0.46],
      [300, 480, 2.4, 0.32],
      [480, 700, 1.4, 0.22],
    ]) {
      const e = Math.min(q, b.far);
      if (e > p)
        lines.push({
          a: [b.p[0] - dir[0] * p, b.p[1] - dir[1] * p, o.z - 5],
          b: [b.p[0] - dir[0] * e, b.p[1] - dir[1] * e, o.z - 5],
          w,
          c: [1, 0.8, 0.68],
          g,
        });
    }
    [
      [46, 0.52, 0.8],
      [92, 0.68, 0.62],
      [140, 0.8, 0.48],
    ].forEach(([l, gone, own], n) => {
      if (b.far - l > -HALF) {
        const [x2, y2] = dots([b.p[0] - dir[0] * l, b.p[1] - dir[1] * l, 0]);
        P.push({
          n: 'shot',
          x: x2,
          y: y2,
          z: z - 0.4 * (n + 1),
          s: SHOT * S,
          r: b.a,
          flip: m,
          own: 2 + own,
          gone,
          to: [dir[0] * d, dir[1] * d, 0, 0],
        });
      }
    });
  }

  const f = put(o, r, STUMP),
    s = [mid[0] + f[0], mid[1] + f[1], o.z + 4],
    e = put(o, r, [-1, 0]),
    n = Math.hypot(...e),
    out = [e[0] / n, e[1] / n],
    turned = r + 0.03 * Math.sin(t * 60),
    tick = Math.floor(t * 24);
  if (v < 0.1) {
    const [x, y, z] = dots(s);
    P.push({
      n: 'jet',
      x,
      y,
      z,
      s: S * lerp(1.0, 2.0, norm(v, 0, 0.05)),
      r: turned,
      flip: m,
      px: 197,
      py: 34,
      own: 3.25,
      gone: 0.75 * norm(v, 0.05, 0.1),
    });
  }
  if (v >= 0.025 && v < 0.62) {
    const u = v - 0.025,
      heat = (a_, b_) => norm(u, a_, b_),
      c =
        u < 0.09
          ? [1.25, 1.12, 0.95]
          : u < 0.24
            ? [1.15, lerp(0.95, 0.42, heat(0.09, 0.24)), lerp(0.7, 0.24, heat(0.09, 0.24))]
            : [
                lerp(1.05, 0.34, heat(0.24, 0.42)),
                lerp(0.42, 0.26, heat(0.24, 0.42)),
                lerp(0.24, 0.22, heat(0.24, 0.42)),
              ],
      side = [-out[1], out[0]];
    [
      [16, 0, 0.98, 0],
      [46, 0.3, 0.66, 0.02],
      [30, -0.42, 0.56, 0.035],
    ].forEach(([on, by, big, late], n) => {
      const g = u - late;
      if (g < 0) return;
      const k = S * big * lerp(0.4, 1.02, E.out(norm(g, 0, 0.17))) * (1 + 0.45 * norm(g, 0.18, 0.55)),
        R = 132 * k,
        up_ = 88 * norm(g, 0.1, 0.6) ** 1.4 * (1 + 0.35 * n),
        [x, y, z] = dots([
          s[0] + out[0] * on + side[0] * by * R * 1.5,
          s[1] + out[1] * on + side[1] * by * R * 1.5 - up_,
          s[2] + 1 + n,
        ]);
      P.push({
        n: 'puff',
        x,
        y,
        z,
        s: k,
        r: 6.28 * hash(i * 3 + n) + 1.9 * g * m + 0.3 * (hash(tick + i + 7 * n) - 0.5),
        flip: (i + n) % 2 ? 1 : -1,
        own: 2 + lerp(1.1, 0.75, heat(0.18, 0.45)),
        tint: c,
        gone: 0.1 + 0.88 * norm(g, 0.12 + 0.03 * n, 0.52),
      });
    });
  }
  if (v < 0.24)
    front.unshift([
      ...dots([s[0] + out[0] * 40, s[1] + out[1] * 40, o.z + 90]),
      2.8 * Math.exp(-v / 0.07),
      [1, 0.7, 0.32],
      150,
    ]);
  return held;
}
