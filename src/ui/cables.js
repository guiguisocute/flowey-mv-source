import { clamp, hash, lerp } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';

const TAU = 2 * Math.PI,
  D2R = Math.PI / 180,
  SIDES = 24,
  SEG = 132,
  M = 88,
  RUBBER = 0,
  RINGS = 1,
  CLOTH = 2,
  WIRE = 3,
  BOOT = 4,
  NUT = 5,
  BRASS = 6,
  PLUG = 7;

export const NC = 22;

export const CABLES = [
  {
    root: [-104, 127, -30],
    long: 204,
    r: 6.6,
    way: [
      [0, 0, 0],
      [0.22, -9, 6],
      [0.5, -40, 12],
      [0.78, -52, 2],
      [1, 14, -12],
    ],
    stiff: [420, 90],
    least: 1.93,
  },
  {
    root: [-54, 127, -98],
    long: 164,
    r: 8.8,
    way: [
      [0, 0, 0],
      [0.3, -8, -6],
      [0.6, -26, -10],
      [1, -44, -4],
    ],
    stiff: [900, 280],
    least: 1.965,
  },
  {
    root: [114, 127, -34],
    long: 190,
    r: 6.0,
    way: [
      [0, 0, 0],
      [0.28, 16, 4],
      [0.55, 2, 12],
      [0.8, -26, 6],
      [1, -44, -6],
    ],
    stiff: [260, 50],
    least: 1.92,
  },
  {
    root: [160, 127, -92],
    long: 226,
    r: 6.6,
    way: [
      [0, 0, 0],
      [0.3, 18, -6],
      [0.6, 30, -10],
      [0.85, 4, 0],
      [1, -26, 8],
    ],
    stiff: [320, 60],
    least: 1.93,
  },

  {
    root: [64, 110, -7],
    long: 112,
    r: 2.7,
    guts: true,
    way: [
      [0, 14, 64],
      [0.14, 14, 30],
      [0.4, 2, 0],
      [0.7, -16, -4],
      [1, -6, 2],
    ],
    stiff: [520, 60],
    least: 1.9,
  },
  {
    root: [69, 120, -7],
    long: 116,
    r: 2.3,
    guts: true,
    way: [
      [0, 34, 70],
      [0.14, 34, 26],
      [0.45, 16, 2],
      [1, 40, 8],
    ],
    stiff: [520, 70],
    least: 1.9,
  },
  {
    root: [-62, 63, -2],
    long: 104,
    r: 2.5,
    guts: true,
    way: [
      [0, -6, 88],
      [0.14, -10, 62],
      [0.34, -14, 8],
      [0.7, -20, 0],
      [1, -44, 6],
    ],
    stiff: [620, 80],
    least: 1.88,
  },
  {
    root: [-24, 73, -2],
    long: 134,
    r: 2.3,
    guts: true,
    way: [
      [0, 8, 88],
      [0.12, 6, 58],
      [0.32, -4, 6],
      [0.7, -10, 0],
      [1, 22, 4],
    ],
    stiff: [620, 70],
    least: 1.88,
  },
];

export const MAIN = CABLES.findIndex((c) => c.guts);

export const HANGS = CABLES.map(({ root, long, way: K }) => {
  const slope = (j, c) => {
      const a = K[Math.max(0, j - 1)],
        b = K[Math.min(K.length - 1, j + 1)];
      return (b[c] - a[c]) / (b[0] - a[0]);
    },
    at = (u, c) => {
      const i = clamp(
          K.findLastIndex((k) => k[0] <= u),
          0,
          K.length - 2,
        ),
        a = K[i],
        b = K[i + 1],
        h = b[0] - a[0],
        x = (u - a[0]) / h,
        y = x * x,
        z = y * x;
      return (
        (2 * z - 3 * y + 1) * a[c] +
        (z - 2 * y + x) * h * slope(i, c) +
        (3 * y - 2 * z) * b[c] +
        (z - y) * h * slope(i + 1, c)
      );
    };
  const P = [root],
    l = long / NC;
  for (let j = 0; j < NC; j++) {
    const u = (j + 0.5) / NC,
      a = at(u, 1) * D2R,
      b = at(u, 2) * D2R,
      p = P[j];
    P.push([p[0] + l * Math.sin(a) * Math.cos(b), p[1] + l * Math.cos(a) * Math.cos(b), p[2] + l * Math.sin(b)]);
  }
  return P;
});

const INK = {
  black: [0.115, 0.113, 0.122],
  steel: [0.6, 0.59, 0.575],
  cloth: [0.56, 0.115, 0.08],
  cream: [0.86, 0.77, 0.56],
  red: [0.74, 0.075, 0.055],
  mustard: [0.86, 0.58, 0.085],
  pale: [0.64, 0.7, 0.74],
  brown: [0.45, 0.21, 0.095],
  blue: [0.1, 0.29, 0.72],
  green: [0.12, 0.47, 0.17],
  yellow: [0.88, 0.76, 0.12],
  ivory: [0.78, 0.73, 0.6],
  brass: [0.7, 0.5, 0.2],
};

export const TUBES = [
  { of: 0, what: RUBBER, r: 6.6, long: 204, c: INK.black },
  { of: 1, what: RINGS, r: 8.8, long: 164, c: INK.steel },
  { of: 2, what: CLOTH, r: 6.0, long: 190, c: INK.cloth, c2: INK.cream },
  ...[
    [INK.red, 226, 15],
    [INK.mustard, 214, 11],
    [INK.pale, 231, 19],
  ].map(([c, long, wide], twin) => ({ of: 3, what: WIRE, r: 2.9, long, c, bare: 10, twin, wide })),
  ...[
    [INK.brown, 45, 12],
    [INK.blue, 52, 17],
    [INK.green, 40, 15, INK.yellow],
  ].map(([c, long, wide, c2], i) => ({
    of: 0,
    what: WIRE,
    r: 2.25,
    long,
    c,
    c2,
    bare: 10,
    inner: [i, 3],
    wide,
    off: 2.8,
    from: 0.4,
  })),
  ...[
    [INK.red, 58, 15],
    [INK.black, 47, 19],
  ].map(([c, long, wide], i) => ({
    of: 1,
    what: WIRE,
    r: 2.7,
    long,
    c,
    bare: 11,
    inner: [i, 2],
    wide,
    off: 3.6,
    from: 1.1,
  })),
  ...[
    [INK.ivory, 44, 12],
    [INK.black, 52, 16],
  ].map(([c, long, wide], i) => ({
    of: 2,
    what: WIRE,
    r: 2.2,
    long,
    c,
    bare: 10,
    inner: [i, 2],
    wide,
    off: 2.5,
    from: 2.3,
  })),
  { of: 0, what: BOOT, r: 12.6, long: 29, c: INK.black },
  { of: 1, what: NUT, r: 14, long: 14, c: INK.steel },
  { of: 2, what: BRASS, r: 9.6, long: 12, c: INK.brass },
  { of: 3, what: PLUG, r: 11, long: 19, c: INK.ivory },
  ...[[INK.red], [INK.yellow], [INK.blue, INK.pale], [INK.green, INK.yellow]].map(([c, c2], i) => ({
    of: MAIN + i,
    what: WIRE,
    r: CABLES[MAIN + i].r,
    long: CABLES[MAIN + i].long,
    c,
    c2,
    bare: 9,
    guts: true,
  })),
];
const DEEP = 9,
  TWIST = 31,
  FREE = 48,
  LONG3 = CABLES[3].long;

export function hanging({ step, weight = 1, seed = 1, twitch = 1, body }) {
  const n = CABLES.length,
    W = n * (NC + 1),
    p = new Float64Array(3 * W),
    q = new Float64Array(3 * W),
    dt = step * step,
    R = CABLES.flatMap((c) => Array.from({ length: NC + 1 }, (_, j) => c.r + (j > NC - 2 ? 2.5 : 0)));
  const hold = (i, k, rest, soft, a, only) => {
    const x = p[k] - p[i],
      y = p[k + 1] - p[i + 1],
      z = p[k + 2] - p[i + 2],
      r = Math.sqrt(x * x + y * y + z * z) + 1e-9;
    if (only && r >= rest) return;
    const u = ((r - rest) / r) * soft,
      b = 1 - a;
    p[i] += x * u * a;
    p[i + 1] += y * u * a;
    p[i + 2] += z * u * a;
    p[k] -= x * u * b;
    p[k + 1] -= y * u * b;
    p[k + 2] -= z * u * b;
  };

  const outside = (i, r, { O, E, s }, front) => {
    const a = p[i] - O[0],
      b = p[i + 1] - O[1],
      c = p[i + 2] - O[2],
      k = 1 / (s * s),
      x = (E[0][0] * a + E[0][1] * b + E[0][2] * c) * k,
      y = (E[1][0] * a + E[1][1] * b + E[1][2] * c) * k,
      z = (E[2][0] * a + E[2][1] * b + E[2][2] * c) * k;
    if (y < body[1] || z > front + r || z < -236 - r) return;
    const hump = z < -128,
      u = hump ? Math.min(1, (-128 - z) / 108) : 0,
      ix = hump ? 30 + 66 * u : 0,
      iy = hump ? 22 + 48 * u : 0;
    const L = x - body[0] - ix + r,
      X = body[2] - ix + r - x,
      D = body[3] - iy + r - y,
      F = hump ? z + 236 + r : front + r - z;
    if (L <= 0 || X <= 0 || D <= 0) return;
    let e = 1,
      d = D,
      g = 1;
    if (L < d) {
      e = 0;
      d = L;
      g = -1;
    }
    if (X < d) {
      e = 0;
      d = X;
      g = 1;
    }
    if (F < d) {
      e = 2;
      d = F;
      g = hump ? -1 : 1;
    }
    for (let m = 0; m < 3; m++) p[i + m] += E[e][m] * g * d;
  };
  const off = (i, r, [a, b, ra, rb]) => {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      z = b[2] - a[2],
      u = clamp(((p[i] - a[0]) * x + (p[i + 1] - a[1]) * y + (p[i + 2] - a[2]) * z) / (x * x + y * y + z * z)),
      dx = p[i] - a[0] - x * u,
      dy = p[i + 1] - a[1] - y * u,
      dz = p[i + 2] - a[2] - z * u,
      d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-6,
      w = r + lerp(ra, rb, u) - d;
    if (w > 0) {
      p[i] += (dx / d) * w;
      p[i + 1] += (dy / d) * w;
      p[i + 2] += (dz / d) * w;
    }
  };
  return {
    p,
    q,
    W,
    lay({ O, E }) {
      HANGS.forEach((H, w) =>
        H.forEach((h, j) => {
          for (let m = 0; m < 3; m++)
            p[(w * (NC + 1) + j) * 3 + m] = q[(w * (NC + 1) + j) * 3 + m] =
              O[m] + E[0][m] * h[0] + E[1][m] * h[1] + E[2][m] * h[2];
        }),
      );
    },
    step(t, o) {
      const { O, E, s, root, wind, bones } = o,
        g = 2100 * weight * s * dt;
      for (let w = 0; w < n; w++) {
        const c = CABLES[w],
          H = HANGS[w],
          b = w * (NC + 1),
          v = t * 2.3 + hash(w * 3.1 + seed) * 9,
          z = v % 1,
          jerk = hash(Math.floor(v) * 1.7 + w * 5.3 + seed) < 0.46 && z < 0.3 ? twitch * s * dt : 0,
          a = [jerk * 120000 * Math.sin(z * 34 + w), 0, jerk * 60000 * Math.cos(z * 27 + w * 2)],
          air = wind ? wind(w) : [0, 0, 0];
        for (let j = 2; j <= NC; j++) {
          const i = (b + j) * 3,
            h = j / NC,
            k = lerp(c.stiff[0], c.stiff[1], h) * dt,
            e = H[j];
          for (let m = 0; m < 3; m++) {
            const x = p[i + m],
              d = clamp((x - q[i + m]) * 0.9905, -60 * s, 60 * s);
            q[i + m] = x;
            p[i + m] =
              x +
              d +
              k * (O[m] + E[0][m] * e[0] + E[1][m] * e[1] + E[2][m] * e[2] - x) +
              (m === 1 ? g : 0) +
              (air[m] * dt + a[m]) * h;
          }
        }
        for (const j of [0, 1]) for (let m = 0; m < 3; m++) p[(b + j) * 3 + m] = q[(b + j) * 3 + m] = root[w][j][m];
      }
      for (let r = 0; r < 9; r++) {
        for (let w = 0; w < n; w++) {
          const { long, least } = CABLES[w],
            l = (long * s) / NC,
            b = w * (NC + 1);
          for (let j = 1; j < NC; j++) hold((b + j) * 3, (b + j + 1) * 3, l, 1, j === 1 ? 0 : 0.5, false);
          for (let j = 0; j < NC - 1; j++) hold((b + j) * 3, (b + j + 2) * 3, least * l, 0.34, j < 2 ? 0 : 0.5, true);
        }
        if (r === 7)
          for (let w = 0; w < n; w++)
            for (let v = w + 1; v < n; v++)
              if (v < MAIN || w === 2 || w >= MAIN)
                for (let j = w * (NC + 1) + 2; j < (w + 1) * (NC + 1); j++)
                  for (let k = v * (NC + 1) + 2; k < (v + 1) * (NC + 1); k++) {
                    const x = p[k * 3] - p[j * 3],
                      y = p[k * 3 + 1] - p[j * 3 + 1],
                      z = p[k * 3 + 2] - p[j * 3 + 2],
                      e = (R[j] + R[k] + 1) * s,
                      d = x * x + y * y + z * z;
                    if (d >= e * e) continue;
                    const u = (e / (Math.sqrt(d) + 1e-6) - 1) * 0.5;
                    p[j * 3] -= x * u;
                    p[j * 3 + 1] -= y * u;
                    p[j * 3 + 2] -= z * u;
                    p[k * 3] += x * u;
                    p[k * 3 + 1] += y * u;
                    p[k * 3 + 2] += z * u;
                  }
        if (r > 5)
          for (let w = 0; w < n; w++)
            for (let j = 2; j <= NC; j++) {
              const k = w * (NC + 1) + j;
              if (bones) for (const B of bones) off(k * 3, R[k] * s, B);
              outside(k * 3, R[k] + 1, o, w < MAIN ? 9 : 1);
            }
      }
    },
  };
}

const unit = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u],
  plus = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

const line = (L, s, X) => {
  const n = L.length - 1,
    P = Array.from({ length: M + 1 }, (_, m) => {
      const x = (m / M) * n,
        j = Math.min(n - 1, Math.floor(x)),
        f = x - j,
        a = L[Math.max(0, j - 1)],
        b = L[j],
        c = L[j + 1],
        d = L[Math.min(n, j + 2)];
      return [0, 1, 2].map(
        (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * f +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f),
      );
    });
  const T = P.map((_, m) => {
      const a = P[Math.max(0, m - 1)],
        b = P[Math.min(M, m + 1)];
      return unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    }),
    N = [],
    B = [];
  let v = X;
  T.forEach((t) => {
    v = unit(plus(v, t, -(v[0] * t[0] + v[1] * t[1] + v[2] * t[2])));
    N.push(v);
    B.push(cross(t, v));
  });
  return { P, T, N, B, s };
};

const on = (L, x, long) => {
  const u = (x / long) * M;
  if (u <= 0) return [plus(L.P[0], L.T[0], x * L.s), L.N[0], L.B[0]];
  if (u >= M) return [plus(L.P[M], L.T[M], (x - long) * L.s), L.N[M], L.B[M]];
  const j = Math.floor(u),
    f = u - j;
  return [mix(L.P[j], L.P[j + 1], f), mix(L.N[j], L.N[j + 1], f), mix(L.B[j], L.B[j + 1], f)];
};

export const tubes = (P, s, X) => {
  const L = P.map((l) => line(l, s, X)),
    round = ([p, n, b], a, r, y = 0) => {
      const c = Math.cos(a),
        k = Math.sin(a),
        d = [n[0] * c + b[0] * k, n[1] * c + b[1] * k, n[2] * c + b[2] * k],
        e = plus(p, d, r * s);
      e[1] += y * s;
      return [e, d];
    };
  return TUBES.map((q) => {
    const l = L[q.of],
      long = CABLES[q.of].long;
    if (q.what <= CLOTH || q.guts) return { P: l.P, N: l.N };
    const out = { P: [], N: [] };
    for (let m = 0; m <= M; m++) {
      const x = (m / M) * q.long;
      let a;
      if (q.twin !== undefined) {
        const v = Math.max(0, x - LONG3 + FREE);
        a = round(
          on(l, x, long),
          TAU * (q.twin / 3 + (x - v) / TWIST + (0.45 * (1 - Math.exp(-v / 13)) * 13) / TWIST),
          3.4 + q.wide * (v / FREE) ** 1.7,
        );
      } else if (q.inner) {
        const e = x - DEEP,
          v = Math.max(0, e + 3) / q.long;
        a = round(
          on(l, long + e - 0.12 * q.wide * v * v, long),
          TAU * (q.inner[0] / q.inner[1]) + q.from + 0.9 * v,
          q.off + q.wide * v ** 1.7,
          5 * v * v,
        );
      } else {
        const [p, n] = on(l, x - 2, long);
        a = [p, n];
      }
      out.P.push(a[0]);
      out.N.push(a[1]);
    }
    return out;
  });
};

export const tip = (w, p, s) => {
  const a = p(NC - 1),
    b = p(NC),
    d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  return plus(b, d, [36, 40, 36, 1][w] * s);
};

const LIB = `
const float TAU = 6.2831853;
vec4 R4(int i, int r){ return texelFetch(uPd, ivec2(clamp(i, 0, ${M}), r), 0); }
vec4 I4(int r){ return texelFetch(uPd, ivec2(${M + 1}, r), 0); }`;
const TUBE = `
vec3 along(int r, float x){ int j = int(floor(x)); float f = x - float(j); vec3 a = R4(j - 1, r).xyz, b = R4(j, r).xyz, c = R4(j + 1, r).xyz, d = R4(j + 2, r).xyz; return .5*(2.*b + (c - a)*f + (2.*a - 5.*b + 4.*c - d)*f*f + (3.*b - a - 3.*c + d)*f*f*f); }

float thick(int what, float x, float L, float bare, float g){
  if(what ==${RINGS}) return .925 + .075*cos(TAU*x/7.);
  if(what == ${WIRE}){ float c = x - (L - bare); return c < 0. ? 1. : .60 + .55*c*c/(bare*bare); }
  if(what == ${BOOT}){ if(x < 4.) return 1.; float u = (x - 4.)/(L - 4.), k = fract(u*5.); return mix(.80, .60, u)*(k < .60 ? 1. : .85); }
  if(what == ${NUT}) return x < 9. ? .866/cos(mod(g*TAU, 1.0471976) - .5235988) : x < 11. ? .84 : .74;
  if(what == ${BRASS}) return x < 4. ? 1. : x < 5.4 ? .76 : .86 - .08*step(9.4, x);
  if(what == ${PLUG}) return (x < 14. ? 1. : .86)*.70710678/cos(mod(g*TAU, 1.5707963) - .7853982);
  return 1.;
}
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), w = k/${SIDES}, side = k - w*${SIDES}, r = 3*w; vec4 I = I4(r), J = I4(r + 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(I.y <= 0.) return; int what = int(I.x + .5);
  float x = a.x*${M}., g = (float(side) + a.y*.5 + .5)/${SIDES}., mid = (float(side) + .5)/${SIDES}., f = fract(x); int j = int(floor(x)); vec3 p = along(r, x), t = normalize(along(r, min(x + .2, ${M}.)) - along(r, max(x - .2, 0.))); vec4 A = mix(R4(j, r + 1), R4(j + 1, r + 1), f); vec3 n = normalize(A.xyz - t*dot(A.xyz, t)), b = cross(t, n), M_ = mix(R4(j, r + 2).xyz, R4(j + 1, r + 2).xyz, f);
  float at_ = A.w, h = thick(what, at_, I.z, J.w, g), s = (thick(what, at_ + .3, I.z, J.w, g) - thick(what, at_ - .3, I.z, J.w, g))/.6*I.y/max(R4(0, r).w, .01), e = (what == ${NUT} && at_ < 9. ? (floor(mid*6.) + .5)/6. : what == ${PLUG} ? (floor(mid*4.) + .5)/4. : g)*TAU;
  P = p + M_*uV3.w + (cos(g*TAU)*n + sin(g*TAU)*b)*I.y*h; N = normalize(cos(e)*n + sin(e)*b - t*s); C = vec4(at_, g, 0., 1.);
}`;

export const STUFF =
  LIB +
  `

float torn(int what, float g, float L, float seed){
  if(what >${WIRE}) return 1e4; if(what == ${WIRE}) return L - 5.*h12(vec2(floor(g*7.) + 3., seed)); float a = g*TAU; return L - 3.2 - 2.*sin(a*2. + seed) - 1.5*sin(a*5. + seed*3.) - (what == ${CLOTH} ? 3.4*h12(vec2(floor(g*28.), seed)) : 1.2*h12(vec2(floor(g*19.), seed)));
}

float dusk(int what, float k, float x, float g){ float o = what >${WIRE} ? mix(.50, 1., smoothstep(-2., 24., x)) : what < ${WIRE} || k > 1.5 ? mix(.40, 1., smoothstep(-4., 30., x)) : mix(.28, 1., smoothstep(6., 17., x)); return k > 1.5 ? o*mix(.42, 1., smoothstep(-1., .25, cos(g*TAU))) : o; }

vec3 stuff(int what, vec4 I, vec4 J, vec4 K, float x, float g, vec3 t, vec3 b, inout vec3 n, out float shine){
  float L = I.z, seed = I.w, s = sin(g*TAU), c = cos(g*TAU); vec3 col = J.rgb; shine = .6;
  if(what ==${RUBBER} || what == ${BOOT}){
    float m = vn(vec2(x*.075 + .8*c + seed, 1.5*s + seed)), f = vn(vec2(x*.50, g*34. + seed)), d = smoothstep(.56, .90, f)*smoothstep(.40, .85, m); col = col*(.76 + .60*m) + vec3(.170, .156, .136)*d; shine = 1.15 - .90*d; n += b*(f - .5)*.14;
    if(what == ${RUBBER} && abs(g - .31) < .05 && fract(x/92.) < .44){ vec2 q = vec2(floor(x/1.1), floor((g - .26)/.02)); if(fract(q.x/5.) < .75 && h12(q + seed) > .44) col = vec3(.54, .53, .49); }
  } else if(what ==${RINGS}){
    float h = .5 + .5*cos(TAU*x/7.), m = .62*vn(vec2(x*.050 + c + seed, 1.7*s)) + .38*vn(vec2(x*.33 + 2.*c, 4.*s)), r = smoothstep(.50, .66, m); col = mix(col, vec3(.45, .215, .085), .80*r)*(.12 + 1.0*h)*(.84 + .32*vn(vec2(x*1.9, g*46.))); shine = 2.1*h*(1. - .80*r);
  } else if(what == ${CLOTH}){
    vec2 q = vec2(g*8. + x/3.534, g*8. - x/3.534), k = floor(q), f = q - k - .5; bool over = mod(k.x + k.y, 2.) < .5; float u = over ? f.x : f.y, v = over ? f.y : f.x, one = mod(over ? k.x : k.y, 4.); if(one < .5) col = over ? K.rgb : vec3(.050, .045, .050); col *= (.30 + .85*(1. - 3.4*u*u)*(1. - 1.5*v*v))*(.86 + .28*step(.5, fract(v*3. + u*1.6)))*(.70 + .55*vn(vec2(x*.055 + c, 1.6*s + seed))); n += (over ? b + t : b - t)*u*1.0; shine = .10;
  } else if(what == ${WIRE}){
    float k = x - (L - J.w) + .9*(h12(vec2(floor(g*11.), seed)) - .5); if(k > 0.){ float f = fract(g*7.) - .5; if(abs(f) > .47 - .20*clamp(k/J.w, 0., 1.)){ shine = -1.; return col; } col = vec3(.86, .43, .18)*(.70 + .55*h12(vec2(floor(g*7.), seed + 1.)))*(1. - 1.6*f*f); n += b*f*1.4; shine = 1.7; }
    else { if(K.w > .5 && K.w < 1.5 && fract(g + x/23.) < .5) col = K.rgb; col *= (.84 + .32*vn(vec2(x*.12 + c, 1.5*s + seed)))*(k > -1.1 ? .6 : 1.); shine = 1.1; }
  } else if(what == ${NUT}){ float f = abs(fract(g*6.) - .5), m = vn(vec2(x*.4 + 2.*c, 3.*s + seed)); col = mix(col, vec3(.33, .17, .08), .75*smoothstep(.52, .74, m))*(x < 9. ? .80 + .55*smoothstep(.40, .5, f) : .70 + .4*step(.5, fract(x/1.3)))*(x < 1.2 || (x > 8. && x < 9.) ? 1.25 : 1.); shine = 1.5*(1. - .7*smoothstep(.52, .74, m));
  } else if(what == ${BRASS}){ float m = vn(vec2(x*.3 + 1.5*c, 2.5*s + seed)); col *= (.62 + .62*m)*(x > 4. && x < 5.4 ? .45 : 1.); shine = 1.7*m; }
  else { float f = abs(fract(g*4.) - .5), m = vn(vec2(x*.16 + c, 1.8*s + seed)); col *= (.66 + .5*m)*(f > .43 ? 1.12 : 1.); if(f < .13 && x > 4. && x < 11.5) col *= .16; if(x > 13.2 && x < 14.4) col *= .55; shine = .55; }
  return col;
}

void ways(float at_, int r, vec3 n, out vec3 t, out vec3 b){ int j = int(floor(clamp(at_, 0., .9999)*${M}.)); t = normalize(R4(j + 1, r).xyz - R4(j, r).xyz); b = normalize(cross(t, n)); }`;
const LOOKS =
  STUFF +
  `

vec3 gloss(vec3 n, vec3 p, float shine){
  vec3 see = normalize(uEye - p), o = vec3(0.), e = uV0.xyz - p; float f = 1. - abs(dot(n, see)), m = length(e); f *= f*f; e /= m; o += uV1.rgb*uV0.w*fall(m, uV1.w)*((.10 + .26*shine)*pow(max(dot(n, normalize(e + see)), 0.), 18.) + f*(.05 + .16*shine));
  for(int i = 9; i < 17; i += 2){ vec4 l = uX[i], w = uX[i + 1]; if(l.w <= 0.) continue; e = l.xyz - p; m = length(e); e /= m; o += w.rgb*l.w*fall(m, w.w)*((.12 + .30*shine)*pow(max(dot(n, normalize(e + see)), 0.), 18.) + f*(.10 + .26*shine)*(.3 + .7*max(dot(n, e), 0.))); } return o/(1. + o);
}
vec4 shade(){
  int w = int(id + .5)/${SIDES}, r = 3*w, what; vec4 I = I4(r), J = I4(r + 1), K = I4(r + 2); what = int(I.x + .5); float x = C.x, g = fract(C.y), shine; if(x > torn(what, g, I.z, I.w)) return vec4(0.); vec3 n = normalize(N), t, b; ways(a.x, r, n, t, b); bool in_ = dot(n, uEye - P) < 0.; vec3 col = stuff(what, I, J, K, x, g, t, b, n, shine); if(shine < 0.) return vec4(0.); n = normalize(n); if(in_ && what < ${WIRE}){ n = -n; col = J.rgb*.20; shine = 0.; }
  float k = dusk(what, K.w, x, g); vec2 q = floor(vec2(x*1.4, g*24.)); return vec4(mix(max(lit(col, n, P, 1., shine, q)*k, col*k*.16) + (shine > 0. ? gloss(n, P, shine)*k*.9 : vec3(0.)), vec3(1.), uV4.z), 1.);
}`;

export const COLOURS = TUBES.map((q) => q.c);

export function cables(S, { lib, texs, look = null, ...o }) {
  const T = table(S, M + 2, 3 * TUBES.length),
    p = swarm(S, {
      ...o,
      n: SIDES * TUBES.length,
      seg: SEG,
      lib,
      piece: LIB + TUBE,
      shade: look || LOOKS,
      texs: [...texs, T.tex],
    }),
    row = (i, r, v) => T.data.set(v, (r * T.w + i) * 4);
  return {
    p,
    set(A, B, s, guts = false) {
      TUBES.forEach((q, w) => {
        const a = A[w],
          b = B[w],
          r = 3 * w;
        const f = q.inner ? q.of : w,
          d = B[f].P[0].map((x, c) => x - A[f].P[0][c]),
          most = (q.what === WIRE ? 5.5 : 15) * s;
        for (let m = 0; m <= M; m++) {
          const u = a.P[m],
            v = b.P[m],
            e = [v[0] - u[0] - d[0], v[1] - u[1] - d[1], v[2] - u[2] - d[2]],
            k = Math.min(1, most / (Math.hypot(e[0], e[1], e[2]) + 1e-6));
          row(m, r, [u[0], u[1], u[2], s]);
          row(m, r + 1, [...a.N[m], (m / M) * q.long]);
          row(m, r + 2, [d[0] + e[0] * k, d[1] + e[1] * k, d[2] + e[2] * k, 0]);
        }
        row(M + 1, r, [q.what, q.guts && !guts ? 0 : q.r * s, q.long, 3.7 + 1.93 * w]);
        row(M + 1, r + 1, [...q.c, q.bare || 0]);
        row(M + 1, r + 2, [...(q.c2 || q.c), q.twin !== undefined ? 2 : q.what === WIRE && q.c2 ? 1 : 0]);
      });
      T.put();
    },
  };
}
