import { SIX, clamp, lerp, hash } from '../engine/anim.js';
import { qmul, qx, qz, qrot } from '../ui/voxel.js';
import { SIXTH } from '../data/souls.js';
import { EYES } from '../ui/body.js';
import { line, sprite } from '../ui/pix.js';

export const RAD = Math.PI / 180,
  F = 1559.3,
  SH = 0.0092,
  mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)),
  add = (a, b) => a.map((v, i) => v + b[i]);

export const REST = F / 0.75,
  FIGHT = REST - 1100,
  BOXED = 1540;

export const place = (l, x, y, far) => {
    const h = l.sh || NONE,
      r = (l.roll || 0) * RAD,
      a = x - h[0] - 640,
      b = y - h[1] - 360,
      c = Math.cos(r),
      s = Math.sin(r),
      f = l.f || F;
    return [l.eye[0] + ((a * c - b * s) * far) / f, l.eye[1] + ((a * s + b * c) * far) / f, l.eye[2] - far];
  },
  pt = (far, l) => far / (l?.f || F),
  NONE = [0, 0];

export const wide = (fov) => ({ fov, f: 360 / Math.tan((fov / 2) * RAD) });

export const seen = (l, p) => {
  const d = l.eye[2] - p[2],
    h = l.sh || NONE,
    r = (l.roll || 0) * RAD,
    f = l.f || F,
    a = ((p[0] - l.eye[0]) * f) / d,
    b = ((p[1] - l.eye[1]) * f) / d,
    c = Math.cos(r),
    s = Math.sin(r);
  return [640 + h[0] + a * c + b * s, 360 + h[1] - a * s + b * c, d];
};

export const shifted = (T, [X, Y], d, x = 0, y = 0, roll = 0) => {
  const k = F / (d - (T[2] || 0)),
    r = roll * RAD,
    c = Math.cos(r),
    s = Math.sin(r),
    eye = [T[0] + (640 - X) / k + x, T[1] + (360 - Y) / k + y, d],
    a = (T[0] - eye[0]) * k,
    b = (T[1] - eye[1]) * k;
  return { eye, sh: [X - 640 - a * c - b * s, Y - 360 + a * s - b * c], roll, fov: 26, focus: d };
};

export const shift = (c, l) => {
  if (l.sh) {
    c.shx = l.sh[0] / 640;
    c.shy = -l.sh[1] / 360;
  }
};

export const walks = (points, pace, from = 0) => {
  let q = from;
  const T = points.map((p, i) => {
      if (i) q += Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) / pace;
      return [q, ...p];
    }),
    straight = (s) => {
      const i = Math.min(
          T.length - 2,
          Math.max(
            0,
            T.findLastIndex((k) => s >= k[0]),
          ),
        ),
        a = T[i],
        b = T[i + 1],
        k = clamp((s - a[0]) / (b[0] - a[0]));
      return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
    };
  return Object.assign(
    (s) => {
      const o = [0, 0];
      for (let i = -2; i <= 2; i++)
        straight(s + i * 0.12).forEach((v, j) => {
          o[j] += v / 5;
        });
      return o;
    },
    { until: q },
  );
};

export const HOME = [640, 556],
  LOW = [640, 602],
  breath = (t) => [2.2 * Math.sin(t * 2.66), 2.6 * Math.sin(t * 3.67 + 1)];

export const stays = (runs, when, at = HOME, pace = 36) => {
  const L = [];
  let p = at;
  for (const [i, [s0, to]] of runs.entries()) {
    const d = Math.hypot(to[0] - p[0], to[1] - p[1]),
      T = d / pace + 0.55,
      end = runs[i + 1]?.[0] ?? Infinity,
      r = Math.min(0.5, 0.55 / T),
      k = (u) =>
        u <= 0
          ? 0
          : u >= 1
            ? 1
            : u < r
              ? (u * u) / (2 * r * (1 - r))
              : u > 1 - r
                ? 1 - ((1 - u) * (1 - u)) / (2 * r * (1 - r))
                : (u - r / 2) / (1 - r),
      q = p;
    const f = (s) => {
      const u = k((s - s0) / T);
      return [lerp(q[0], to[0], u), lerp(q[1], to[1], u)];
    };
    L.push([s0, f]);
    p = end < s0 + T ? f(end) : to;
  }
  return (s) => {
    const o = L.findLast((q) => s >= q[0]),
      [x, y] = o ? o[1](s) : at,
      b = breath(when(s));
    return [x + b[0], y + b[1]];
  };
};

export const SMALL = 40,
  TILT = 16,
  turned = (a, b, k) => {
    const d = a.reduce((m, v, i) => m + v * b[i], 0),
      r = a.map((v, i) => lerp(v, d < 0 ? -b[i] : b[i], k)),
      n = Math.hypot(...r);
    return r.map((v) => v / n);
  };

export const petal = (i, s, l, heart, spin) => {
  const k = (SMALL * pt(FIGHT)) / 160,
    h = heart(s),
    v = heart(s - 0.9),
    drag = [(v[0] - h[0]) * 0.28, (v[1] - h[1]) * 0.28],
    c = place(l, h[0], h[1], FIGHT),
    q0 = qmul(qx(TILT), qz(30 + 60 * i + spin)),
    q = qmul(q0, qx(-(10 + 5 * Math.sin(s * 0.5 + i)))),
    arm = qrot(q0, [0, -48 * k, 0]),
    half = qrot(q, [0, -80 * k, 0]);
  return { at: add(add(c, add(arm, half)), [drag[0] * pt(FIGHT), drag[1] * pt(FIGHT), -20 * k]), q, k };
};

export const HERE = { x: 640, y: 648, w: 300, h: 27 },
  FLAT = 'vec4 draw(vec2 q){ return vec4(uV0.rgb*uV0.a, uV0.a); }',
  WHITE = [1, 1, 1],
  ink = (name) => SIXTH.find((q) => q.name === name).ink,
  colour = (name) => SIXTH.find((q) => q.name === name).c;

export const written = (S, L, k, o, was = []) => {
  const P = L.map(([str, c], i) => {
    const l = line(S, str);
    return { l, all: was[i] ?? l.n, p: sprite(S, l.tex, { k, x: 0, y: 0, z: 0, order: o, vis: false, v1: [...c, 1] }) };
  });
  return {
    n: P.reduce((a, q) => a + q.all, 0),
    w: P.reduce((a, q) => a + (q.l.ends[q.l.n] + 1) * k, 0),
    show(n, x = 0, y = 0, z = 0) {
      for (const { l, all, p } of P) {
        const m = Math.round((clamp(n, 0, all) * l.n) / all);
        p.vis = m > 0;
        if (m > 0) Object.assign(p, { x, y: y - 10 * k, z, clip: [0, 0, l.ends[m] * k, 20 * k] });
        n -= all;
        x += (l.ends[l.n] + 1) * k;
      }
    },
  };
};

export const lifebar = (S, W = 96) => {
  const o = { frag: FLAT, over: true, order: 60, vis: false, x: 640 - W / 2, y: 685, w: W, h: 18 },
    edge = S.add({ ...o, order: 59.9, x: o.x - 3, y: o.y - 3, w: W + 6, h: 24, v0: [0, 0, 0, 1] }),
    was = S.add({ ...o, v0: [0.47, 0, 0, 1] }),
    life = S.add({ ...o, order: 61, v0: [1, 1, 0.02, 1] });
  return {
    show(v, lost = 9) {
      edge.vis = was.vis = life.vis = v !== null;
      if (v === null) return;
      life.x = was.x = 640 - W / 2 + (lost < 0.35 ? (Math.floor(lost * 30) % 2 ? 3 : -3) : 0);
      edge.x = life.x - 3;
      life.clip = [0, 0, W * v, 18];
    },
  };
};

export const looks = (x, y) => {
  const h = [320 + (x - 640) / 1.5, 240 + (y - 360) / 1.5];
  return {
    h,
    look: (g, i) => {
      const [ex, ey] =
          g === 'eye'
            ? [
                [194, 131],
                [447, 131],
              ][i]
            : g === 'flip'
              ? [i ? 381 : 260, 196]
              : EYES[i],
        a = Math.atan2(h[1] - ey, h[0] - ex);
      if (g === 'eyes') {
        const b = a - (EYES[i][4] * Math.PI) / 180;
        return [22 * Math.cos(b), 11 * Math.sin(b)];
      }
      return g === 'eye' ? [9 * Math.cos(a), 5 * Math.sin(a)] : [4 * Math.cos(a), 7 * Math.sin(a)];
    },
  };
};

export const lamps = (t, h, { drum = 0, hit = 0, ...o } = {}) => ({
  lamp: [318, 100, 190, (1.9 + 0.5 * drum + 0.8 * hit) * (0.92 + 0.16 * hash(Math.floor(t * 22)))],
  colour: [0.84, 0.93, 1],
  reach: 330,
  red: [320, 200, 0.42 + 0.3 * hit, 460],
  bright: 1.25,
  snow: 0.05,
  torn: 1 + 5 * hit,
  clock: t,
  depth: 640,
  all: 0.026,
  front: [
    [320, 180, 380, 1.1, [1, 0.96, 0.88], 260],
    [h[0], h[1] - 130, 490, 0.5, [0.92, 0.95, 1], 200],
  ],
  ...o,
});

export const drummed = (s) => Math.exp(-((((s % 4) + 4) % 4) * SIX) / 0.075);
