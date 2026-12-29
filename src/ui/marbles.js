import { SIX } from '../engine/anim.js';
import { KEYS, NAMES, FOOT, HIGH, U, DEEP, GAP, INSET } from './keys.js';

export const ROUND = 29,
  CAP = FOOT + HIGH,
  G = 5200,
  LEAN = 0.05,
  GRIP = 0.7,
  DROP = 0.4,
  KNOCK = 0.72;

const FINE = 120,
  KEPT = 12,
  EVERY = FINE / KEPT,
  DT = SIX / FINE;

export const die = (a) => () => {
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const DISH = -1.3,
  GULF = -2.6,
  RIM = 14,
  HALF = (DEEP / 2) * U,
  SHORE = HALF - GAP / 2 - INSET,
  SILL = 14,
  ROWS = [0, 1, 2, 3, 4].map((r) =>
    NAMES.filter((n) => KEYS[n].row === r).map((n) => [KEYS[n].u - KEYS[n].w / 2, KEYS[n].u + KEYS[n].w / 2]),
  );
let gh = 0,
  gu = 0,
  gv = 0,
  ph = 0,
  pd = 0;
const profile = (d) => {
  if (d >= 35) {
    ph = DISH;
    pd = 0;
    return;
  }
  const [a, b, x0, l] = d < RIM ? [GULF, 0, 0, RIM] : [0, DISH, RIM, 35 - RIM],
    k = (d - x0) / l;
  ph = a + (b - a) * k * k * (3 - 2 * k);
  pd = ((b - a) * 6 * k * (1 - k)) / l;
};
function ground(u, v) {
  if (v > SHORE) {
    const d = v - SHORE,
      e = v - (HALF + 32),
      a = d < ROUND ? CAP + Math.sqrt(ROUND * ROUND - d * d) : -1e9,
      b = v < HALF + 2 ? -1e9 : e < 0 ? SILL + ROUND : e < ROUND ? SILL + Math.sqrt(ROUND * ROUND - e * e) : -1e9;
    gu = 0;
    gh = a > b ? a : b;
    gv =
      gh < -1e8 ? 0 : a > b ? -d / Math.sqrt(ROUND * ROUND - d * d) : e < 0 ? 0 : -e / Math.sqrt(ROUND * ROUND - e * e);
    return;
  }
  if (v < -HALF || u < -402 || u > 402) {
    gh = -1e9;
    gu = gv = 0;
    return;
  }
  let r = Math.floor((v + HALF) / U);
  if (r > 4) r = 4;
  const y = v - (r - 2) * U,
    b = 35 - (y < 0 ? -y : y);
  if (r === 4 && y > 0) {
    ph = DISH + (0 - DISH) * (y / 22) * (y / 22);
    pd = -(2 * -DISH * y) / 484;
    gh = ph;
    gv = -pd;
  } else {
    profile(b);
    gh = ph;
    gv = y > 0 ? -pd : pd;
  }
  const k = b >= 12 ? 1 : (b / 12) * (b / 12) * (3 - b / 6),
    kd = b >= 12 ? 0 : (6 * (b / 12) * (1 - b / 12)) / 12,
    R = ROWS[r];
  let i = 0;
  while (i < R.length - 1 && u > R[i][1]) i++;
  const left = u - R[i][0],
    right = R[i][1] - u,
    near = left < right;
  profile(near ? left : right);
  gu = (near ? pd : -pd) * k;
  gv += ph * kd * (y > 0 ? -1 : 1);
  gh += ph * k + CAP + ROUND;
}

export function tumble({ s0, s1, L, play, blows = [], takes = [], flicks = [], off = null, seed = 1 }) {
  const n = L.length,
    N = (s1 - s0) * KEPT + 1,
    F = L.map(() => null),
    hits = [],
    taken = [],
    A = (k = 0) => new Float64Array(n).fill(k),
    X = A(),
    Y = A(),
    Z = A(),
    VX = A(),
    VY = A(),
    VZ = A(),
    OX = A(),
    OY = A(),
    OZ = A(),
    QX = A(),
    QY = A(),
    QZ = A(),
    QW = A(1),
    here = new Uint8Array(n),
    fell = A(-1e9),
    D = L.map((_, i) => die(seed * 1009 + i * 37)),
    big = L.map((q) => q.r || ROUND),
    step = (s) => Math.round((s - s0) * FINE);
  L.forEach((q, i) => {
    const g = D[i];
    if (i === 0) return;
    const a = g() * 2 - 1,
      b = g() * 2 - 1,
      c = g() * 2 - 1,
      d = g() * 2 - 1,
      l = Math.sqrt(a * a + b * b + c * c + d * d) || 1;
    [QX[i], QY[i], QZ[i], QW[i]] = [a / l, b / l, c / l, d / l];
  });
  const born = L.map((q) => step(q.c)),
    at_ = (E) => E.map(([s, ...x]) => [step(s), ...x]),
    B = at_(blows),
    T = at_(takes),
    C = at_(flicks),
    O = off ? step(off[0]) : -1,
    end = step(s1);
  let ax = 0,
    ay = 0;
  const keep = (i, k) => {
    const f = F[i] || (F[i] = { a: k, D: [] });
    f.D.push(X[i], Y[i], Z[i], QX[i], QY[i], QZ[i], QW[i]);
  };
  for (let k = 0; k <= end; k++) {
    for (let i = 0; i < n; i++)
      if (born[i] === k) {
        const q = L[i];
        here[i] = 1;
        [X[i], Y[i], Z[i]] = q.p;
        [VX[i], VY[i], VZ[i]] = q.v || [0, 0, 0];
      }
    for (const [b, where, hard] of B)
      if (b === k)
        for (let i = 0; i < n; i++)
          if (here[i] && !L[i].still && Z[i] < CAP + ROUND + 6) {
            const g = D[i],
              dx = where ? X[i] - where[0] : 1e3,
              dy = where ? Y[i] - where[1] : 0,
              d = Math.sqrt(dx * dx + dy * dy) || 1,
              near = where ? 1 / (1 + (d / 95) * (d / 95)) : 0,
              a = i ? 1 : 0.45;
            VZ[i] += hard * (120 + 170 * g() + 200 * near) * a;
            VX[i] += hard * a * ((dx / d) * 330 * near + 90 * (g() - 0.5));
            VY[i] += hard * a * ((dy / d) * 330 * near + 90 * (g() - 0.5));
          }
    for (const [b, choose] of T)
      if (b === k) {
        const M = [];
        for (let i = 0; i < n; i++)
          if (here[i]) M.push({ i, u: X[i], v: Y[i], w: Z[i], fast: Math.sqrt(VX[i] * VX[i] + VY[i] * VY[i]) });
        const i = choose(M);
        if (i >= 0) {
          if (k % EVERY === 0) keep(i, k / EVERY);
          here[i] = 0;
          taken.push([s0 + k / FINE, i, [X[i], Y[i]]]);
        }
      }
    for (const [b, f] of C) if (b === k && here[0]) [VX[0], VY[0], VZ[0]] = f([X[0], Y[0], Z[0]], [VX[0], VY[0]]);
    if (k === O)
      for (let i = 0; i < n; i++)
        if (here[i] && !L[i].still) {
          const v = off[1](D[i], i);
          VX[i] += v[0];
          VY[i] += v[1];
          VZ[i] = v[2];
        }
    if (play && k % (FINE / 2) === 0 && here[0])
      [ax, ay] = play(s0 + k / FINE, [X[0], Y[0], Z[0]], [VX[0], VY[0], VZ[0]]);
    for (let i = 0; i < n; i++) {
      if (!here[i] || L[i].still) continue;
      if (Z[i] < -420) {
        here[i] = 0;
        continue;
      }
      VZ[i] -= G * DT;
      VY[i] += G * LEAN * DT;
      ground(X[i], Y[i]);
      const gone = Z[i] - gh;
      if (gone < 0.12) {
        const l = Math.sqrt(gu * gu + gv * gv + 1),
          nx = -gu / l,
          ny = -gv / l,
          nz = 1 / l;
        let vn = VX[i] * nx + VY[i] * ny + VZ[i] * nz,
          load = G * nz * DT;
        if (vn < 0) {
          const bang = -vn,
            e = bang > 95 ? DROP : 0;
          if (bang > 95) {
            load += (1 + e) * bang;
            if (k - fell[i] > FINE / 3) hits.push([s0 + k / FINE, X[i], bang, i, Y[i] > SHORE ? -2 : -1]);
            fell[i] = k;
          }
          VX[i] -= (1 + e) * vn * nx;
          VY[i] -= (1 + e) * vn * ny;
          VZ[i] -= (1 + e) * vn * nz;
        }
        if (gone < 0) Z[i] = gh;
        if (i === 0 && (ax || ay)) {
          const c = (3.5 / ROUND) * DT;
          OX[0] += (ny * 0 - nz * ay) * c;
          OY[0] += (nz * ax - nx * 0) * c;
          OZ[0] += (nx * ay - ny * ax) * c;
        }

        let cx = VX[i] - ROUND * (OY[i] * nz - OZ[i] * ny),
          cy = VY[i] - ROUND * (OZ[i] * nx - OX[i] * nz),
          cz = VZ[i] - ROUND * (OX[i] * ny - OY[i] * nx);
        const cn = cx * nx + cy * ny + cz * nz;
        cx -= cn * nx;
        cy -= cn * ny;
        cz -= cn * nz;
        const c = Math.sqrt(cx * cx + cy * cy + cz * cz);
        if (c > 1e-9) {
          const most = (c * 2) / 7,
            J = GRIP * load < most ? GRIP * load : most,
            jx = (-J * cx) / c,
            jy = (-J * cy) / c,
            jz = (-J * cz) / c,
            w = 2.5 / ROUND;
          VX[i] += jx;
          VY[i] += jy;
          VZ[i] += jz;
          OX[i] -= (ny * jz - nz * jy) * w;
          OY[i] -= (nz * jx - nx * jz) * w;
          OZ[i] -= (nx * jy - ny * jx) * w;
        }
        const f = Math.sqrt(VX[i] * VX[i] + VY[i] * VY[i]),
          cost = L[i].drag * DT,
          stay = f > cost ? 1 - cost / f : 0;
        VX[i] *= stay;
        VY[i] *= stay;
        OX[i] *= stay;
        OY[i] *= stay;
        OZ[i] *= 1 - 5 * DT;
      }
      X[i] += VX[i] * DT;
      Y[i] += VY[i] * DT;
      Z[i] += VZ[i] * DT;
      const h = DT / 2,
        a = OX[i] * h,
        b = OY[i] * h,
        c = OZ[i] * h,
        x = QX[i],
        y = QY[i],
        z = QZ[i],
        w = QW[i],
        x1 = x + a * w + b * z - c * y,
        y1 = y + b * w + c * x - a * z,
        z1 = z + c * w + a * y - b * x,
        w1 = w - a * x - b * y - c * z,
        m = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1 + w1 * w1);
      QX[i] = x1 / m;
      QY[i] = y1 / m;
      QZ[i] = z1 / m;
      QW[i] = w1 / m;
    }
    for (let i = 0; i < n; i++)
      if (here[i] && k - born[i] > 10)
        for (let j = i + 1; j < n; j++) {
          if (!here[j] || k - born[j] <= 10 || (L[i].still && L[j].still)) continue;
          const dx = X[j] - X[i],
            R = big[i] + big[j];
          if (dx > R || dx < -R) continue;
          const dy = Y[j] - Y[i];
          if (dy > R || dy < -R) continue;
          const dz = Z[j] - Z[i],
            d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= R * R || d2 < 1) continue;
          const d = Math.sqrt(d2),
            nx = dx / d,
            ny = dy / d,
            nz = dz / d,
            a = L[i].still ? 0 : L[j].still ? 1 : 0.5,
            b = L[j].still ? 0 : L[i].still ? 1 : 0.5,
            vn = (VX[j] - VX[i]) * nx + (VY[j] - VY[i]) * ny + (VZ[j] - VZ[i]) * nz,
            deep = (R - d) * 0.25;
          X[i] -= nx * deep * a;
          Y[i] -= ny * deep * a;
          Z[i] -= nz * deep * a;
          X[j] += nx * deep * b;
          Y[j] += ny * deep * b;
          Z[j] += nz * deep * b;
          if (vn < 0) {
            const J = -(1 + (vn < -40 ? KNOCK : 0)) * vn;
            VX[i] -= J * nx * a;
            VY[i] -= J * ny * a;
            VZ[i] -= J * nz * a;
            VX[j] += J * nx * b;
            VY[j] += J * ny * b;
            VZ[j] += J * nz * b;
            if (vn < -70) hits.push([s0 + k / FINE, (X[i] + X[j]) / 2, -vn, i, j]);
          }
        }
    if (k % EVERY === 0) for (let i = 0; i < n; i++) if (here[i]) keep(i, k / EVERY);
  }
  for (const f of F) if (f) f.D = Float32Array.from(f.D);
  const look = (i, s) => {
    const f = F[i];
    if (!f) return null;
    const x = (s - s0) * KEPT - f.a,
      m = f.D.length / 7;
    if (x < 0 || x > m - 1 + 1e-6) return null;
    const j = Math.min(m - 2, Math.floor(x));
    return j < 0 ? null : [f.D, j * 7, x - j];
  };
  return {
    L,
    hits,
    taken,
    N,
    at(i, s) {
      const o = look(i, s);
      if (!o) return null;
      const [E, j, x] = o,
        g = (k) => E[j + k] + (E[j + 7 + k] - E[j + k]) * x,
        m = E[j + 3] * E[j + 10] + E[j + 4] * E[j + 11] + E[j + 5] * E[j + 12] + E[j + 6] * E[j + 13] < 0 ? -1 : 1,
        q = [3, 4, 5, 6].map((k) => E[j + k] + (m * E[j + 7 + k] - E[j + k]) * x),
        l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
      return { p: [g(0), g(1), g(2)], q: q.map((v) => v / l) };
    },

    till: (i) => (F[i] ? s0 + (F[i].a + F[i].D.length / 7 - 1) / KEPT : -1e9),
  };
}
