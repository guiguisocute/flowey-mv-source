import { E, clamp, lerp, norm, nudge, sstep, springs } from '../engine/anim.js';

const PER = 100,
  N = 3 * PER,
  HZ = 1440,
  KEEP = 240,
  TAU = 2 * Math.PI,
  ROOT = [4, 210];

export const NOSE = 58;

export const half = (v) => 1.93 * lerp(3.7, 2.0, v / 3);

const ring = (v) => {
  if (v < 1) return [26 * Math.sin(v * 5.2) * (1 - v) + 4, lerp(ROOT[1], 88.4, v)];
  const a = Math.PI / 2 + (v - 1) * TAU,
    R = lerp(88, 73, (v - 1) / 2) + 3 * Math.sin(v * 19);
  return [R * 1.12 * Math.cos(a) + 4 * (1 - norm(v, 1, 1.1)), R * Math.sin(a)];
};

const tied = (v, slid) => {
  const a = Math.PI / 2 + (v - 1) * TAU,
    y = Math.min(7.5, lerp(5.6, -2.4, (v - 1) / 2) + slid),
    w = lerp(8, 2, norm(y, 1.5, 7.5)) + 1.5,
    x = w * Math.cos(a);
  return [x, y + 1.7 * Math.sin(a) - 0.13 * x];
};

export function noose({ close, sniff, round1, round2, grab, dead }) {
  const S16 = (grab - round2) / 8,
    CUT = round1 + 4 * S16,
    HIT = round2 + 2 * S16 - 0.012,
    OFF = HIT + 0.136,
    SNAP = [grab - 0.03, grab + 0.012];

  const steps = (t, a, b, l) => {
    const u = clamp((t - a) / (b - a)) * l.length,
      i = Math.min(l.length - 1, Math.floor(u));
    return lerp(i ? l[i - 1] : 0, l[i], E.out(clamp((u - i) * 2.1)));
  };
  const crept = (t) =>
    t < close + 0.08
      ? 0
      : t < round1
        ? [
            [close + 0.08, 0.3],
            [close + 0.16, 0.52],
            [close + 0.24, 0.78],
            [close + 0.33, 0.96],
            [sniff[0], 0.99],
            [sniff[0] + 0.07, 0.96],
            [sniff[1], 1],
            [sniff[1] + 0.07, 0.97],
          ].reduce((v, [z, x]) => (t >= z ? x : v), 0)
        : t < round2
          ? 1 + steps(t, round1, round2, [0.2, 0.42, 0.46, 0.7, 0.96, 1])
          : t < SNAP[0]
            ? 2 + steps(t, round2, grab - 0.1, [0.3, 0.62, 0.66, 1])
            : lerp(3, 2.86, norm(t, ...SNAP));

  const after = (v, t) =>
    v < 1.05 ? -34 * v * v * sstep(t, sniff[1], sniff[1] + 0.045) * (1 - sstep(t, round1 - 0.062, round1 - 0.006)) : 0;

  const REST = [-30, 20],
    DEEP = 46,
    SLOW = 0.105,
    away = (p, e, r) => {
      const d = Math.hypot(p[0] - e[0], p[1] - e[1]);
      return d >= r ? p : [e[0] + ((p[0] - e[0]) * r) / d, e[1] + ((p[1] - e[1]) * r) / d];
    };

  const CONTACT = (() => {
    let x = 40;
    const near = () => {
      let d = 1e9;
      for (let v = 1.6; v < 1.95; v += 0.002) {
        const [a, b] = ring(v);
        d = Math.min(d, Math.hypot(a - x, b - REST[1]) - half(v));
      }
      return d;
    };
    while (near() > 8) x += 0.1;
    return x;
  })();
  const BACK = [sniff[0] + 0.055, sniff[1] + 0.04],
    HIGH = -32,
    DASH = CUT - 0.17,
    THROWN = CUT + 0.05,
    CHARGE = HIT - 0.24,
    FREEZE = 480;

  const SHOVE = (() => {
      const l = [];
      let p = [330 * (CUT - DASH), HIGH],
        hit = false;
      for (let i = 0; i <= (THROWN - CUT) * FREEZE; i++) {
        if (!hit) p = [p[0] + 330 / FREEZE, p[1]];
        const q = away(p, ring(crept(CUT + i / FREEZE)), NOSE);
        hit ||= q !== p;
        l.push((p = q));
      }
      return l;
    })(),
    FROM = SHOVE.at(-1);

  const free = (t) => {
    if (t < DASH) return [0, -14 * norm(t, BACK[0], BACK[0] + 0.05) + (HIGH + 14) * norm(t, BACK[1], BACK[1] + 0.06)];
    if (t < CUT) return [330 * (t - DASH), HIGH];
    if (t < THROWN) {
      const u = Math.min((t - CUT) * FREEZE, SHOVE.length - 1.001),
        i = Math.floor(u);
      return [0, 1].map((j) => lerp(SHOVE[i][j], SHOVE[i + 1][j], u - i));
    }
    if (t < CHARGE) {
      const k = 1 - (1 - norm(t, THROWN, THROWN + 0.15)) ** 2.4;
      return [lerp(FROM[0], REST[0], k), lerp(FROM[1], REST[1], k)];
    }
    if (t < HIT) return [lerp(REST[0], CONTACT, norm(t, CHARGE, HIT)), REST[1]];
    const u = t - HIT,
      far = (s) => DEEP * (1 - Math.exp(-s / SLOW));
    if (t < OFF) return [CONTACT + far(u) + 1.3 * Math.sin(u * 88) * norm(u, 0.05, 0.09), REST[1]];
    const w = t - OFF,
      q = 0.045,
      top = far(OFF - HIT);
    if (w < q) return [CONTACT + top * Math.cos((w / q) * Math.PI * 0.5), REST[1]];
    const s = w - q,
      gone = 1 - Math.exp(-s / 0.11);
    return [CONTACT - ((top * Math.PI * 0.5) / q) * 0.11 * gone, REST[1] * (1 - 1.1 * gone)];
  };

  const P1 = grab + 0.08,
    P2 = grab + 0.285,
    P3 = grab + 0.64,
    SLIP = grab + 0.575,
    DRAWN = grab + 0.945;
  const pulled = springs([
    [0, free(SNAP[0])],
    [SNAP[0], [0, 8], 0.15, 0.6],
    [P1, [-37, -3], 0.27, 0.95],
    [P2, [60, -14], 0.33, 0.9],
    [P3, [-90, -34], 0.44, 0.95],
    [DRAWN, [2, 12], 0.17, 0.52],
    [DRAWN + 0.13, [0, 0], 0.22, 0.9],
  ]);
  const PRESSES = [
    [P1, 3, 0.066, -1, 0],
    [P2, 5, 0.062, 1, -0.2],
    [P3, 6, 0.055, -1, -0.35],
  ].flatMap(([a, n, d, x, y]) => Array.from({ length: n }, (_, i) => [a + 0.045 + i * d, x, y, 5 + i]));
  const heart = (t) => {
    if (t < SNAP[0]) return free(t);
    const p = pulled(t);
    for (const [z, x, y, k] of PRESSES) {
      const j = k * nudge(t - z, 0.02);
      p[0] += j * x;
      p[1] += j * y;
    }
    return p;
  };

  let film = null;
  const slid = (t) => 5.4 * sstep(t, P3 + 0.08, DRAWN) - 4.2 * sstep(t, DRAWN, DRAWN + 0.05),
    rest = Array.from({ length: N + 1 }, (_, i) => ring(i / PER)),
    loose = (t) => (t >= SLIP ? 2 : 1);

  const line = (v, t, h) => {
    const k = t >= SLIP ? 0.84 : 1,
      q = v < 1 ? v * k : lerp(k, 1, v - 1),
      slack = 1 - norm(Math.hypot(h[0], h[1]), 4, 34),
      end = tied(loose(t), slid(t));
    return [
      lerp(ROOT[0], h[0] + end[0], q) + slack * 15 * Math.sin(q * 5.2) * (1 - q),
      lerp(ROOT[1], h[1] + end[1], q),
    ];
  };
  function run() {
    const F = Math.ceil((dead - close) * KEEP) + 2,
      X = new Float32Array(F * (N + 1)),
      Y = new Float32Array(F * (N + 1)),
      dt = 1 / HZ,
      x = new Float64Array(N + 1),
      y = new Float64Array(N + 1),
      vx = new Float64Array(N + 1),
      vy = new Float64Array(N + 1),
      ax = new Float64Array(N + 1),
      ay = new Float64Array(N + 1);
    let from = null,
      was = heart(close);
    for (let i = 0; i <= N; i++) [x[i], y[i]] = rest[i];
    for (let s = 0, f = 0; f < F; s++) {
      const t = close + s * dt,
        h = heart(t),
        hv = [(h[0] - was[0]) / dt, (h[1] - was[1]) / dt];
      was = h;
      if (t < SNAP[0]) {
        const tip = Math.floor(crept(t) * PER + 1e-6),
          C = 330 * 330,
          W = TAU * 5.2,
          D = 260;
        for (let i = 1; i <= tip; i++) {
          const g = rest[i],
            l = i - 1,
            r = Math.min(i + 1, tip),
            gy = after(i / PER, t),
            ux = x[i] - g[0],
            uy = y[i] - g[1],
            lx = x[l] - rest[l][0],
            ly = y[l] - rest[l][1],
            rx = x[r] - rest[r][0],
            ry = y[r] - rest[r][1];
          ax[i] = C * (lx + rx - 2 * ux) - W * W * ux - 0.34 * W * vx[i] + D * (vx[l] + vx[r] - 2 * vx[i]);
          ay[i] =
            C * (ly + ry - 2 * uy) -
            W * W * (uy - gy) * (gy ? 40 : 1) -
            (gy ? 5 : 0.34) * W * vy[i] +
            D * (vy[l] + vy[r] - 2 * vy[i]);
        }
        for (let i = 1; i <= N; i++) {
          if (i > tip) {
            [x[i], y[i]] = rest[i];
            vx[i] = vy[i] = 0;
            continue;
          }
          vx[i] += ax[i] * dt;
          vy[i] += ay[i] * dt;
          x[i] += vx[i] * dt;
          y[i] += vy[i] * dt;
          const v = i / PER;
          if (v < 0.9) continue;
          const dx = x[i] - h[0],
            dy = y[i] - h[1],
            d = Math.hypot(dx, dy) || 1,
            R = 8 + half(v) + (v < 2 && tip > i + PER ? 2 * half(v + 1) : 0);
          if (d < R) {
            const nx = dx / d,
              ny = dy / d,
              vn = vx[i] * nx + vy[i] * ny,
              hn = Math.max(0, hv[0] * nx + hv[1] * ny);
            x[i] = h[0] + nx * R;
            y[i] = h[1] + ny * R;
            if (vn < hn) {
              vx[i] += (hn - vn) * nx;
              vy[i] += (hn - vn) * ny;
            }
          }
        }
      } else {
        if (!from) from = [x.slice(), y.slice()];
        const k = E.io(norm(t, ...SNAP)),
          top = loose(t) * PER,
          sl = slid(t),
          C = 640 * 640,
          W = TAU * 5,
          D = 420;
        for (let i = 0; i <= N; i++) {
          const v = i / PER;
          if (k < 1 || i >= top) {
            const q = i >= top ? tied(v, sl) : null,
              g = q ? [h[0] + q[0], h[1] + q[1]] : line(v, t, h),
              px = lerp(from[0][i], g[0], k),
              py = lerp(from[1][i], g[1], k);
            vx[i] = (px - x[i]) / dt;
            vy[i] = (py - y[i]) / dt;
            x[i] = px;
            y[i] = py;
          }
        }
        if (k >= 1) {
          for (let i = 1; i < top; i++) {
            const g = line(i / PER, t, h);
            ax[i] =
              C * (x[i - 1] + x[i + 1] - 2 * x[i]) +
              W * W * (g[0] - x[i]) -
              0.5 * W * vx[i] +
              D * (vx[i - 1] + vx[i + 1] - 2 * vx[i]);
            ay[i] =
              C * (y[i - 1] + y[i + 1] - 2 * y[i]) +
              W * W * (g[1] - y[i]) -
              0.5 * W * vy[i] +
              D * (vy[i - 1] + vy[i + 1] - 2 * vy[i]);
          }
          for (let i = 1; i < top; i++) {
            vx[i] += ax[i] * dt;
            vy[i] += ay[i] * dt;
            x[i] += vx[i] * dt;
            y[i] += vy[i] * dt;
          }
        }
      }
      if (s % (HZ / KEEP) === 0) {
        X.set(x, f * (N + 1));
        Y.set(y, f * (N + 1));
        f++;
      }
    }
    return { F, X, Y };
  }

  const thick = (v, t) => {
    const k = 1 - E.io(norm(t, ...SNAP)),
      top = loose(t),
      q = Math.min(1, v / top);
    return lerp(v < top ? lerp(3.4, 1.15, q ** 0.7) : 0.6, lerp(3.7, 2.0, v / 3), k);
  };
  const deep = (v, t) => {
    const a = Math.PI / 2 + (v - 1) * TAU,
      k = 1 - E.io(norm(t, ...SNAP)),
      stem = lerp(-16, -3, Math.min(1, v));
    return lerp(
      v < 1 ? stem : v < 2 ? lerp(6 * Math.sin(a), stem, sstep(t, SLIP, SLIP + 0.07)) : 6 * Math.sin(a),
      v < 1 ? -16 * (1 - v) : 14 * Math.cos(a - 0.5) + (v > 2 ? 1.5 : 0),
      k,
    );
  };

  const vine = (t) => {
    film ??= run();
    const u = clamp((t - close) * KEEP, 0, film.F - 1.001),
      f = Math.floor(u),
      k = u - f,
      a = f * (N + 1),
      b = a + N + 1,
      one = (A, i) => lerp(A[a + i], A[b + i], k);
    const laid = (v) => {
        const j = clamp(v * PER, 0, N - 1e-6),
          i = Math.floor(j),
          q = j - i;
        return [lerp(one(film.X, i), one(film.X, i + 1), q), lerp(one(film.Y, i), one(film.Y, i + 1), q)];
      },
      soft = sstep(crept(t), 1, 1.12) * (1 - norm(t, ...SNAP));
    if (soft <= 0) return laid;
    const A = laid(0.75),
      M = laid(1),
      Z = laid(1.05);
    return (v) => {
      const p = laid(v);
      if (v <= 0.75 || v >= 1.05) return p;
      const q = v < 1 ? (v - 0.75) / 0.5 : 0.5 + (v - 1) / 0.1,
        w = 1 - q;
      return p.map((x, i) => lerp(x, A[i] * w * w + 2 * M[i] * w * q + Z[i] * q * q, soft));
    };
  };
  return { heart, crept, vine, thick, deep, CUT, HIT, OFF, PULLS: [P1, P2, P3], PRESSES, SLIP, DRAWN };
}
