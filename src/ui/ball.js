import { springs } from '../engine/anim.js';

export const PULL = 1250,
  FALL = (PULL * 1.4) / Math.sin((6.5 * Math.PI) / 180),
  DRAG = 0.12,
  RADIUS = 17.6;

export function run(a, p, b, q, lean = null) {
  const T = b - a,
    n = Math.max(8, Math.ceil(T * 480)),
    h = T / n,
    side = lean ? (t) => (PULL * Math.sin((lean(t) * Math.PI) / 180)) / Math.sin((6.5 * Math.PI) / 180) : () => 0;

  const X = new Float64Array(n + 1),
    U = new Float64Array(n + 1),
    k = Math.exp(-DRAG * h),
    e = (1 - k) / DRAG,
    slow = (t) => (1 - Math.exp(-DRAG * t)) / DRAG;
  for (let i = 0; i < n; i++) {
    const g = side(a + (i + 0.5) * h);
    X[i + 1] = X[i] + U[i] * e + (g * (h - e)) / DRAG;
    U[i + 1] = U[i] * k + g * e;
  }
  const down = (t) => (PULL * (t - slow(t))) / DRAG,
    v = [(q[0] - p[0] - X[n]) / slow(T), (q[1] - p[1] - down(T)) / slow(T)];
  const pick = (A, B, t) => {
    const x = Math.min(n - 1e-9, Math.max(0, t / h)),
      i = Math.floor(x),
      f = x - i;
    return [A[i], A[i + 1], B[i], B[i + 1], f];
  };
  return {
    a,
    b,
    v,
    at(t) {
      const u = t - a,
        [x0, x1, u0, u1, f] = pick(X, U, u),
        s = slow(u),
        w = f * f * (3 - 2 * f);
      return [
        p[0] + v[0] * s + x0 * (1 - w) + x1 * w + h * f * (1 - f) * ((1 - f) * u0 - f * u1),
        p[1] + v[1] * s + down(u),
      ];
    },
    speed(t) {
      const u = t - a,
        [, , u0, u1, f] = pick(X, U, u),
        d = Math.exp(-DRAG * u);
      return [v[0] * d + u0 + (u1 - u0) * f, v[1] * d + PULL * slow(u)];
    },
  };
}

export function along(a, b, len, force) {
  const n = Math.max(8, Math.ceil((b - a) * 960)),
    h = (b - a) / n,
    go = (v, S) => {
      let s = 0,
        u = v;
      for (let i = 0; i < n; i++) {
        const m = u + ((force(s) - DRAG * u) * h) / 2;
        u += (force(s + (u * h) / 2) - DRAG * m) * h;
        s += m * h;
        if (S) S.push([s, u]);
      }
      return s;
    };
  let lo = 0,
    hi = 9000;
  for (let i = 0; i < 44; i++) {
    const v = (lo + hi) / 2;
    if (go(v) < len) lo = v;
    else hi = v;
  }
  const S = [[0, hi]];
  go(hi, S);
  const look = (t, k) => {
    const x = Math.min(n - 1e-9, Math.max(0, (t - a) / h)),
      i = Math.floor(x);
    return S[i][k] + (S[i + 1][k] - S[i][k]) * (x - i);
  };
  return { a, b, v: hi, at: (t) => look(t, 0), speed: (t) => look(t, 1) };
}

export function reckon(a, b, start, force, step = 1 / 1920) {
  const every = 4,
    n = Math.ceil((b - a) / step),
    h = (b - a) / n,
    S = [Float64Array.from(start)],
    s = Float64Array.from(start),
    d = (t, q) => {
      const f = force(t, q);
      return [q[2], q[3], f[0], f[1]];
    };
  for (let i = 0; i < n; i++) {
    const t = a + i * h,
      k1 = d(t, s),
      k2 = d(
        t + h / 2,
        s.map((v, j) => v + (k1[j] * h) / 2),
      ),
      k3 = d(
        t + h / 2,
        s.map((v, j) => v + (k2[j] * h) / 2),
      ),
      k4 = d(
        t + h,
        s.map((v, j) => v + k3[j] * h),
      );
    for (let j = 0; j < 4; j++) s[j] += ((k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]) * h) / 6;
    if (force.after) force.after(t + h, s);
    if ((i + 1) % every === 0 || i === n - 1) S.push(Float64Array.from(s));
  }
  const H = h * every,
    look = (t) => {
      const x = Math.min(S.length - 1 - 1e-9, Math.max(0, (t - a) / H)),
        i = Math.floor(x);
      return [S[i], S[i + 1], x - i];
    };
  return {
    a,
    b,
    end: Array.from(s),
    at(t) {
      const [p, q, f] = look(t);
      return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    },
    speed(t) {
      const [p, q, f] = look(t);
      return [p[2] + (q[2] - p[2]) * f, p[3] + (q[3] - p[3]) * f];
    },
  };
}
export { springs };
