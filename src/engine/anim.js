export const T0 = 48.5922,
  BEAT = 60 / 190,
  BAR = BEAT * 4,
  SIX = BEAT / 4;

export const bar = (n, s = 0) => T0 + n * BAR + s * SIX;

export const round = (r, b = 0) => 0.079 + r * 4.8 + b * 0.8;

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k));
export const norm = (t, a, b) => clamp((t - a) / (b - a));
export const sstep = (t, a, b) => {
  const k = norm(t, a, b);
  return k * k * (3 - 2 * k);
};
export const on = (t, a, b = 1e9) => t >= a && t < b;
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const hash2 = (a, b) => hash(a * 57.31 + b * 131.17);

export function bez(x1, y1, x2, y2) {
  const f = (a, b, s) => ((1 - 3 * b + 3 * a) * s + (3 * b - 6 * a)) * s * s + 3 * a * s;
  const d = (a, b, s) => 3 * (1 - 3 * b + 3 * a) * s * s + 2 * (3 * b - 6 * a) * s + 3 * a;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 8; i++) {
      const e = f(x1, x2, s) - x,
        g = d(x1, x2, s);
      if (Math.abs(e) < 1e-5 || Math.abs(g) < 1e-6) break;
      s = clamp(s - e / g);
    }
    return f(y1, y2, s);
  };
}
export const E = {
  lin: (k) => clamp(k),
  out: bez(0.16, 0.84, 0.24, 1),
  outs: bez(0.05, 0.9, 0.1, 1),
  in: bez(0.7, 0, 0.9, 0.35),
  io: bez(0.62, 0.02, 0.16, 1),
  soft: bez(0.4, 0, 0.2, 1),
  slow: bez(0.45, 0.05, 0.25, 1),
};

export const glide = (t, resp = 0.6) => {
  if (t <= 0) return 0;
  const x = (9.1 * t) / resp;
  return 1 - Math.exp(-x) * (1 + x + (x * x) / 2 + (x * x * x) / 6);
};

export function spring(t, resp = 0.4, damp = 1) {
  if (t <= 0) return 0;
  if (damp >= 2) return glide(t, resp);
  const w = (2 * Math.PI) / resp;
  if (damp >= 0.999) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - damp * damp),
    e = Math.exp(-damp * w * t);
  return 1 - e * (Math.cos(wd * t) + ((damp * w) / wd) * Math.sin(wd * t));
}

export const kick = (t, resp = 0.25, damp = 0.35) => {
  if (t <= 0) return 0;
  const w = (2 * Math.PI) / resp,
    wd = w * Math.sqrt(1 - damp * damp);
  return Math.exp(-damp * w * t) * Math.sin(wd * t) * 1.35;
};

export const nudge = (t, tau = 0.08) => {
  if (t <= 0) return 0;
  const x = t / tau;
  return x * x * Math.exp(2 - 2 * x);
};

export function springs(keys) {
  const arr = Array.isArray(keys[0][1]);
  return (t) => {
    let v = arr ? keys[0][1].slice() : keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [tk, to, r, d] = keys[i];
      if (t <= tk) break;
      const p = keys[i - 1][1],
        s = spring(t - tk, r, d);
      if (arr) for (let j = 0; j < v.length; j++) v[j] += (to[j] - p[j]) * s;
      else v += (to - p) * s;
    }
    return v;
  };
}

export function keys(list) {
  return (t) => {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) {
      if (t < list[i][0]) {
        const [a, va] = list[i - 1],
          [b, vb, e] = list[i];
        if (e === 'cut') return va;
        return mix(va, vb, (typeof e === 'function' ? e : E[e || 'io'])((t - a) / (b - a)));
      }
    }
    return list[list.length - 1][1];
  };
}

export const last = (list, t, def = null) => {
  let v = def;
  for (const [tk, x] of list) {
    if (t >= tk) v = x;
    else break;
  }
  return v;
};

export function wander(t, seed = 0) {
  const n = (x) => {
    const i = Math.floor(x),
      f = x - i,
      u = f * f * f * (f * (f * 6 - 15) + 10);
    return lerp(hash(i + seed * 91.7), hash(i + 1 + seed * 91.7), u) * 2 - 1;
  };
  return n(t) * 0.6 + n(t * 2.17 + 40) * 0.28 + n(t * 4.3 + 90) * 0.12;
}

export function rig(list, calm = 1) {
  const D = { x: 640, y: 360, z: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0 },
    full = [];
  let cur = { ...D };
  for (const [t, v, r, d] of list) {
    cur = { ...cur, ...v };
    if (v.pin) {
      const [px, py, sx, sy] = v.pin;
      cur.x = px - ((sx - 0.5) * 1280) / cur.zoom;
      cur.y = py - ((sy - 0.5) * 720) / cur.zoom;
    }
    const q = r ?? 0.6,
      k = q < 0.8 ? calm : 1;
    full.push({
      t: t - (k - 1) * q * 0.45,
      v: cur,
      r: q * k,
      d: d >= 2 ? 2 : Math.min(1, (d ?? 1) + (k - 1) * 0.35),
      pin: v.pin,
    });
  }
  const f = (k, m = (x) => x) => springs(full.map((q) => [q.t, m(q.v[k]), q.r, q.d]));
  const Z = f('zoom', Math.log),
    X = f('x'),
    Y = f('y'),
    W = f('z'),
    A = f('yaw'),
    P = f('pitch'),
    R = f('roll');

  const pins = full
    .map((q, i) =>
      q.pin && i && full[i - 1].pin
        ? { a: full[i - 1].pin, b: q.pin, t: q.t, r: q.r, d: q.d, end: full[i + 1]?.t ?? 1e9 }
        : null,
    )
    .filter(Boolean);
  return (t) => {
    const z = Math.exp(Z(t));
    let x = X(t),
      y = Y(t);
    for (const q of pins)
      if (t >= q.t && t < q.end) {
        const k = spring(t - q.t, q.r, q.d),
          px = lerp(q.a[0], q.b[0], k),
          py = lerp(q.a[1], q.b[1], k);
        x = px - ((lerp(q.a[2], q.b[2], k) - 0.5) * 1280) / z;
        y = py - ((lerp(q.a[3], q.b[3], k) - 0.5) * 720) / z;
      }
    return { x, y, z: W(t), zoom: z, yaw: A(t), pitch: P(t), roll: R(t) };
  };
}
