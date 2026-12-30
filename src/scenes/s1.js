import {
  E,
  BAR,
  bar as B,
  clamp,
  lerp,
  norm,
  sstep,
  hash,
  hash2,
  last,
  kick,
  spring,
  springs,
  wander,
} from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { TAPE, PAUSE } from '../ui/light.js';
import { sprite, text, typing, shown, SOUL, spread } from '../ui/pix.js';
import { SHOTS } from '../data/shots.js';
import { FLAT_AT } from '../data/ruins.js';
import { flicker } from '../ui/hurt.js';
import {
  cards,
  halves,
  sky,
  lineAt,
  strings,
  blades,
  stream,
  floats,
  crumbs,
  shells,
  gulps,
  halo,
  onCard,
  STANDS,
  FLOOR,
  SKY,
} from '../ui/theatre.js';

export const START = B(25),
  RISES = [4, 6, 8, 10, 12].map((s) => B(25, s)),
  RUNS = B(26, 5),
  HITS = [B(26, 8), B(26, 12)],
  LOCK = B(28),
  CUT = B(28, 8),
  PEEP = B(29),
  ENTERS = B(30),
  PULLS = B(30, 3),
  WIPE = [B(31), B(31, 6)],
  OVER_US = B(31, 12),
  DOWN = [0, 4, 6, 8, 10, 12].map((s) => B(32, s)),
  LEAP = B(32, 13),
  STAB = B(32, 15),
  CATCH = B(33),
  STINGS = [4, 8].map((s) => B(33, s)),
  BRAKE = B(33, 9),
  HELP = B(34, 4),
  SNOW = B(37),
  OVER = B(38);

const FREE = HELP + 0.03,
  AWAY = 0.46;

export const HEALS = [
    [34, 8],
    [34, 12],
    [34, 14],
    [35, 0],
    [35, 2],
    [35, 3],
    [35, 4],
    [35, 5],
    [35, 6],
  ].map(([n, s]) => B(n, s)),
  FULL = HEALS[8];

export const SEALS = [B(35, 5), B(35, 5) + 0.05, FULL, FULL + 0.06, B(35, 8), B(35, 9), B(35, 10), B(35, 12)],
  SHUT = SEALS[7];

const THROUGH = [4, 6, 8, 10, 12, 14].map((s) => B(27, s));

export const BEATS = [B(31, 12), B(32, 4), B(32, 12)];

export const SAYS = [...typing('你大声呼救', CATCH + 0.05, 0.05), BRAKE + 0.16, BRAKE + 0.36, BRAKE + 0.58],
  HELPS = 'You called for help...',
  TYPES = spread([HELPS], ['你大声呼救...'], SAYS);

export const TEARS = [
  [2, 0.06],
  [7, 0.08],
  [11, 0.08],
  [13, 0.095],
  [15, 1],
].map(([s, d]) => [B(36, s), Math.min(SNOW, B(36, s) + d)]);
const torn = (t) => (t >= SNOW ? 1 : TEARS.some(([a, b]) => t >= a && t < b) ? 1 : 0);

const BLOOD = [
  [START, 1],
  [HITS[0], 0.86],
  [HITS[1], 0.72],
  [STINGS[0], 0.42],
  [STINGS[1], 0.12],
];
export const HURTS = [...HITS, ...STINGS];

const RUN = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.035 - BRAKE;
const speed = (t) => {
  if (t < BRAKE) return 1;
  if (t >= HELP) return 1;
  const u = clamp((t - BRAKE) / HELD),
    i = Math.max(
      1,
      RUN.findIndex((q) => q[0] >= u),
    );
  return lerp(RUN[i - 1][1], RUN[i][1], (u - RUN[i - 1][0]) / (RUN[i][0] - RUN[i - 1][0]));
};
const RAN = (() => {
  const a = [0];
  for (let i = 1; i <= 240; i++)
    a.push(a[i - 1] + (speed(BRAKE + ((i - 0.5) / 240) * (HELP - BRAKE)) * (HELP - BRAKE)) / 240);
  return a;
})();
export const world = (t) => {
  if (t < BRAKE) return t;
  const u = norm(t, BRAKE, HELP) * 240,
    i = Math.min(239, Math.floor(u));
  return BRAKE + lerp(RAN[i], RAN[i + 1], u - i) + Math.max(0, t - HELP);
};

export const HOME = [640, 400, 0];
const FROM = 500,
  SETS = 28,
  ACT = { k: 2, w: 110, h: 42, sign: [17, 21] },
  PIVOT = [955, -383],
  REACH = 180,
  ROPE = 820,
  TOPS = Math.asin(REACH / ROPE);

const BACK = (world(HELP) - CATCH) / 0.903;
const FIRST = CATCH - BAR / 2,
  act = (w) => {
    const u = E.out(norm(w, B(32, 0), FIRST)),
      l = lerp(400, ROPE, u),
      a = w < FIRST ? lerp(0.66, TOPS, u) : -TOPS * Math.cos((2 * Math.PI * (w - CATCH)) / (w < CATCH ? BAR : BACK));
    return { x: PIVOT[0] + l * Math.sin(a), y: PIVOT[1] + l * Math.cos(a), r: -a };
  };

const swing = (t) => Math.min(world(t), world(HELP));
const signOf = (w) => {
  const a = act(w),
    x = (ACT.sign[0] - ACT.w / 2) * ACT.k,
    y = (ACT.sign[1] - ACT.h / 2) * ACT.k;
  return [a.x + x * Math.cos(a.r) - y * Math.sin(a.r), a.y + x * Math.sin(a.r) + y * Math.cos(a.r), 0];
};
export const heart = (t) => {
  if (t < LEAP) return [lerp(FROM, HOME[0], norm(t, RUNS, HITS[1])), HOME[1], 0];

  if (t < CATCH) {
    const u = norm(t, LEAP, CATCH),
      s = signOf(CATCH);
    return [0, 1, 2].map((i) => lerp(HOME[i], s[i], u));
  }
  const p = signOf(swing(t)),
    d = norm(t, B(36, 3), SNOW - 0.03) ** 2.4;
  return [lerp(p[0], 632, d), lerp(p[1], 40 + SETS, d), 4 * d];
};

const unit = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  RAD = Math.PI / 180;

export const facing = (d, roll = 0) => {
  const x = unit(d);
  let z = unit([-x[2] * x[0], -x[2] * x[1], 1 - x[2] * x[2]]),
    y = cross(z, x);
  if (roll) {
    const c = Math.cos(roll),
      s = Math.sin(roll),
      Y = y.map((v, i) => v * c + z[i] * s);
    z = z.map((v, i) => v * c - y[i] * s);
    y = Y;
  }
  const [a, b, c] = [x, y, z],
    tr = a[0] + b[1] + c[2];
  let s;
  if (tr > 0) {
    s = 0.5 / Math.sqrt(tr + 1);
    return [(b[2] - c[1]) * s, (c[0] - a[2]) * s, (a[1] - b[0]) * s, 0.25 / s];
  }
  if (a[0] > b[1] && a[0] > c[2]) {
    s = 2 * Math.sqrt(1 + a[0] - b[1] - c[2]);
    return [0.25 * s, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s];
  }
  if (b[1] > c[2]) {
    s = 2 * Math.sqrt(1 + b[1] - a[0] - c[2]);
    return [(b[0] + a[1]) / s, 0.25 * s, (c[1] + b[2]) / s, (c[0] - a[2]) / s];
  }
  s = 2 * Math.sqrt(1 + c[2] - a[0] - b[1]);
  return [(c[0] + a[2]) / s, (c[1] + b[2]) / s, 0.25 * s, (a[1] - b[0]) / s];
};
const COMB = [HITS[0], HITS[1], B(27)],
  SWEEP = 780,
  PITCH = 220,
  OMEGA = 90 / (CUT - LOCK);

const COLS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4],
  colX = (k) => 700 + PITCH * k,
  THROWN = [
    [-2, -1],
    [-1, 1],
    [2, -1],
    [1, 1],
    [-2, 0],
    [1, -1],
  ],
  SPEED = 1700,
  spin = (t) => -90 - OMEGA * Math.max(0, t - LOCK),
  nearer = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const lattice = (k, j, t) => {
  const X = colX(k),
    Y = HOME[1] + PITCH * j,
    dx = X - HOME[0],
    dy = Y - HOME[1],
    L = Math.hypot(dx, dy),
    n = THROWN.findIndex((q) => q[0] === k && q[1] === j),
    A = spin(t) * RAD;
  if (n >= 0) {
    const s = t - THROUGH[n],
      stop = (2 * L) / SPEED,
      r = s < 0 ? SPEED * s : SPEED * s - (SPEED * s) ** 2 / (4 * L),
      a = Math.atan2(dy, dx);
    return s < -0.85
      ? null
      : s >= stop
        ? { p: [X, Y], a: A }
        : { p: [HOME[0] + (dx / L) * r, HOME[1] + (dy / L) * r], a: a + nearer(a, A) * sstep(s, 0.3 * stop, stop) };
  }
  const t0 = LOCK - 0.6 + 0.2 * hash2(k + 9, j + 5),
    u = E.out(norm(t, t0, LOCK + 0.04)),
    [ex, ey] = j === 0 && Math.abs(k + 0.5) < 1 ? [0, 1] : [dx / L, dy / L],
    a = Math.atan2(-ey, -ex);
  return t < t0
    ? null
    : u >= 1
      ? { p: [X, Y], a: A }
      : { p: [X + ex * 860 * (1 - u), Y + ey * 860 * (1 - u)], a: a + nearer(a, A) * sstep(u, 0.45, 1) };
};

const PETALS = [
    [11, 200, 26, 0, -60, 30],
    [16, 400, 120, -110, -57, 294 / 15],
    [27, 590, -200, 40, -84, 360 / 27],
  ].flatMap(([n, r, z0, z1, a0, by]) =>
    Array.from({ length: n }, (_, i) => ({
      a: a0 + by * i,
      r,
      z: Math.sin(((a0 + by * i) * Math.PI) / 180) < -0.35 ? Math.min(z0, z1) : i % 2 ? z1 : z0,
      ring: r,
    })),
  ),
  petal = (q, r = q.r) => [HOME[0] + r * Math.cos(q.a * RAD), HOME[1] + r * Math.sin(q.a * RAD), q.z];
const TAKEN = { k: 1, j: -1 },
  FIELD = COLS.flatMap((k) => [-2, -1, 0, 1, 2].map((j) => ({ k, j }))).filter(
    (q) => q.k !== TAKEN.k || q.j !== TAKEN.j,
  ),
  TO = (() => {
    const free = PETALS.map((_, i) => i),
      out = [];
    FIELD.map((q, i) => ({ i, x: colX(q.k), y: HOME[1] + PITCH * q.j }))
      .sort((a, b) => Math.hypot(a.x - 640, a.y - 400) - Math.hypot(b.x - 640, b.y - 400))
      .forEach((f) => {
        let b = 0,
          d = 1e9;
        free.forEach((p, j) => {
          const w = petal(PETALS[p]),
            e = Math.hypot(w[0] - f.x, w[1] - f.y);
          if (e < d) {
            d = e;
            b = j;
          }
        });
        out[f.i] = free.splice(b, 1)[0];
      });
    return out;
  })();

const ANGLE = (a) => (((a % 360) + 540) % 360) - 180,
  STRUCK = PETALS.map((q) => ANGLE(q.a) > (q.r < 300 ? -36 : -62) && ANGLE(q.a) < (q.r < 300 ? 26 : 19)),
  DARTS = [140, 215].map((a) =>
    PETALS.reduce((b, q, i) => (q.r > 500 && Math.abs(ANGLE(q.a - a)) < Math.abs(ANGLE(PETALS[b].a - a)) ? i : b), 12),
  );

const noose = (w) => {
  let k = 1;
  DOWN.forEach((d) => (k -= 0.03 * spring(w - d, 0.12, 0.7)));
  return k - 0.18 * sstep(w, B(33, 7), world(HELP));
};

const KNIFE_AT = [colX(TAKEN.k), HOME[1] + PITCH * TAKEN.j, 46],
  AIMS = unit([HOME[0] - KNIFE_AT[0], HOME[1] - KNIFE_AT[1], 0]),
  alongIt = (u) => [0, 1, 2].map((i) => KNIFE_AT[i] + AIMS[i] * (u - 55) * 2),
  HOLD = 12,
  turnOf = (d) => Math.atan2(-d[1], -d[0]);
const AT0 = turnOf(AIMS),
  UP = -Math.PI / 2,
  TIP = (110 - HOLD) * 2,
  BELOW = [1450, 470, -945],
  GAPS = [70, 54, 40, 27, 15, 5],
  AIM2 = unit([-0.3, 0.95, 0]),
  END2 = signOf(world(HELP));

export const GRAB = (() => {
  let t = LOCK + ((-90 - (Math.atan2(AIMS[1], AIMS[0]) * 180) / Math.PI + 360) % 360) / OMEGA;
  while (t < B(30, 8)) t += 360 / OMEGA;
  return t;
})();
const above = (gap) => [HOME[0], HOME[1] - 16 - gap - TIP, 30, UP];
export const HAND = springs([
  [0, [...BELOW, 1.0]],
  [ENTERS - 0.04, [1420, 236, -930, 1.15], 0.11, 0.7],
  [B(30, 2), [1424, 262, -925, 1.02], 0.1, 0.6],
  [B(30, 3) + 0.02, [1180, 96, -925, -0.2], 0.1, 0.9],
  [B(30, 4) + 0.01, [1300, 40, -560, 0.25], 0.18, 0.8],
  [B(30, 7), [1070, 140, 10, -0.3], 0.24, 0.75],
  [GRAB - 0.13, [...alongIt(103), AT0], 0.16, 0.8],
  ...[
    [1.4, 78],
    [2.8, 56],
    [4.2, 32],
    [5.6, HOLD],
  ].map(([s, u]) => [B(31, s), [...alongIt(u), AT0], 0.09, 0.85]),
  [B(31, 8), [800, 60, 40, -1.15], 0.24, 0.75],
  [OVER_US - 0.06, above(104), 0.26, 0.72],
  ...DOWN.map((d, i) => [d, above(GAPS[i]), 0.11, 0.62]),
  [STAB, above(-262), 0.1, 0.9],
  [B(33, 4), [760, 150, 40, -1.35], 0.3, 0.8],
  [
    B(33, 6),
    [END2[0] + 23 * -AIM2[0] + TIP * -AIM2[0], END2[1] - 23 * AIM2[1] - TIP * AIM2[1], 34, turnOf(AIM2)],
    0.36,
    1,
  ],
  [world(HELP) + 0.12, [1010, 40, 20, -0.35], 0.3, 0.7],
  [world(HELP) + 0.44, [1330, 60, -480, 0.2], 0.3, 0.9],
  [world(HELP) + 0.7, [1160, 100, -925, -0.2], 0.24, 1],
  [world(HELP) + 0.94, [1450, 640, -945, 1.0], 0.26, 1],
]);
const GRIPS = [
  [0, 0],
  [GRAB, 1],
  [HELP + 0.12, 0],
];

const takenAt = (t, w) => {
  const h = HAND(w),
    d = [-Math.cos(h[3]), -Math.sin(h[3]), 0];
  if (t < WIPE[1]) return null;
  return { p: [0, 1, 2].map((i) => h[i] + d[i] * (55 - HOLD) * 2 - (i === 2 ? 5 : 0)), d };
};

const ACROSS = [
    ['tree', 158, 0, SEALS[0]],
    ['wall', 30, 0, SEALS[1]],
    ['near', 92, 0, SEALS[2]],
    ['near', 470, 0, SEALS[2]],
    ['far', 262, 0, SEALS[3]],
    ['far', 400, 0, SEALS[3]],
    ['sky', 1590, 0, SEALS[4]],
    ['sky', 840, 0, SEALS[5]],
    ['sky', 1330, 0, SEALS[6]],
    ['sky', 1080, 0, SEALS[7]],
  ],
  SLIT = [1130, 150, -0.04];
const PLACES = ACROSS.map(([n, u, , at]) => {
  if (n === 'sky')
    return {
      p: [u, lineAt(SLIT, u) - 6, SKY + 26],
      a: Math.atan(SLIT[2]) + Math.PI / 2 + 0.16 * (hash(u) - 0.5),
      at,
      s: 2.1,
    };
  const [cu, cv, m] = STANDS[n].cut,
    p = onCard(n, u, cv + m * (u - cu));
  return {
    p: [p[0], p[1], p[2] + 14],
    a: Math.atan(m) + Math.PI / 2 + 0.3 * (hash(u) - 0.5),
    at,
    s: { tree: 1, wall: 0.95, near: 0.95, far: 0.85 }[n],
  };
});

export const N = COMB.length * 5 + FIELD.length + 1;
export function air(t) {
  const w = world(t),
    H = heart(t),
    out = [],
    helped = t >= HELP;
  COMB.forEach((at, i) => {
    const x = heart(at)[0] + SWEEP * (t - at);
    for (let j = -2; j <= 2; j++)
      out.push(
        Math.abs(x - 640) < 1300 && t < LOCK
          ? { p: [x, HOME[1] + PITCH * j, -34], d: [0, -1, 0], cyan: 1, light: 1 }
          : null,
      );
  });
  const dim = 1 - 0.6 * sstep(t, CUT + 0.35, PEEP + 0.15) + 0.6 * sstep(t, WIPE[1], B(32)),
    close = noose(w);
  FIELD.forEach((f, i) => {
    const slot = PETALS[TO[i]],
      L = lattice(f.k, f.j, t),
      go = WIPE[1] - 0.06 + 0.28 * hash2(i, 3),
      u = E.io(norm(t, go, go + 0.72));
    if (!L) return void out.push(null);
    let p = [...L.p, 22],
      d = [Math.cos(L.a), Math.sin(L.a), 0],
      roll = 0;
    if (u > 0) {
      const q = petal(slot, slot.r * close + 70 * (1 - norm(t, OVER_US, DOWN[1]))),
        to = unit(HOME.map((v, k) => v - q[k])),
        a0 = Math.atan2(d[1], d[0]),
        a1 = Math.atan2(to[1], to[0]);
      let da = a1 - a0;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      const an = a0 + da * u,
        zz = to[2] * u,
        c = Math.sqrt(Math.max(0, 1 - zz * zz));
      d = [Math.cos(an) * c, Math.sin(an) * c, zz];
      p = p.map(
        (v, k) =>
          lerp(v, q[k], u) + (k === 2 ? (slot.a < 0 || slot.a > 200 ? -60 : 90) * u * (1 - u) * 4 * hash2(i, 9) : 0),
      );
    }
    if (t >= LEAP && u >= 1) {
      const pull = 0.62 * sstep(w, CATCH, B(33, 5)) * (1 - 0.35 * sstep(w, B(33, 8), world(HELP))),
        base = p.map((v, k) => v + (H[k] - HOME[k]) * pull);
      p = base;
      d = unit(H.map((v, k) => v - base[k]));
    }
    const me = TO[i],
      dart = DARTS.indexOf(me);
    if (dart >= 0) {
      const s = STINGS[dart],
        from = s - 0.26,
        k = (w - from) / 0.26;
      if (k > 0) {
        const g = heart(s),
          o = petal(slot, slot.r * noose(from)).map((v, m) => v + (heart(from)[m] - HOME[m]) * 0.4);
        d = unit(g.map((v, m) => v - o[m]));
        p = o.map((v, m) => v + (g[m] - v) * k);
        if (k > 3.4) return void out.push(null);
      }
    }
    if (STRUCK[me]) {
      const q0 = petal(slot, slot.r),
        hit = CATCH - (Math.acos(clamp((PIVOT[0] - q0[0] - 110) / REACH, -1, 1)) / (2 * Math.PI)) * BAR,
        s = w - hit;
      if (s > 0) {
        const v = [120 * hash2(me, 1) - 60, -380 * hash2(me, 2) - 560, 260 * hash2(me, 5) + 120],
          an = Math.atan2(d[1], d[0]) + s * (hash2(me, 7) - 0.5) * 17;
        p = p.map((c, k) => c + (v[k] * (1 - Math.exp(-s * 2.4))) / 2.4 + (k === 1 ? 760 * s * s : 0));
        d = [Math.cos(an), Math.sin(an), 0];
        roll = s * 7;
        if (p[1] > FLOOR + 260) return void out.push(null);
      }
    }
    out.push({ p, d, roll, cyan: 1, light: dim * (1 - 0.25 * (slot.ring > 500 ? u : 0)) });
  });
  {
    const T = takenAt(t, w),
      L = lattice(TAKEN.k, TAKEN.j, Math.min(t, GRAB));
    if (T) out.push({ ...T, cyan: 1, light: 1, wipe: 0 });
    else if (!L) out.push(null);
    else {
      const h = HAND(t),
        at = t >= WIPE[0] ? 55 + ((h[0] - KNIFE_AT[0]) * AIMS[0] + (h[1] - KNIFE_AT[1]) * AIMS[1]) / 2 : 110;
      out.push({
        p: [...L.p, lerp(22, KNIFE_AT[2] - 5, sstep(t, B(30, 4), GRAB))],
        d: [Math.cos(L.a), Math.sin(L.a), 0],
        cyan: 1,
        light: lerp(dim, 1, sstep(t, B(30, 6), GRAB)),
        wipe: Math.min(110, at),
      });
    }
  }
  if (!helped) return out;
  const { was, jobs, gets } = help(),
    C = HERE;
  return was.map((q, i) => {
    if (!q || t >= gets[i]) return null;
    const J = jobs[i],
      h = hash2(i, 11),
      first = i === was.length - 1,
      rx = q.p[0] - C[0],
      ry = q.p[1] - C[1],
      far = Math.hypot(rx, ry),
      s = t - HELP - (first ? 0 : 0.03 + far / 1700);
    if (s <= 0) return { ...q, light: 0.72 };
    const f = clamp(s / (first ? 0.16 : 0.22)),
      v = Math.max(0, s - 0.1),
      roll = (q.roll || 0) + Math.PI * (1 - (1 - f) ** 2),
      an = Math.atan2(q.d[1], q.d[0]) - 1.2 * v,
      o = { aid: f > 0.5, light: 1, cyan: 1, wipe: q.wipe };
    if (!J) {
      const need = Math.min(lerp(0.36, 0.6, norm(far, 150, 620)), gets[i] - HELP - (first ? 0.02 : 0.1 + far / 1700)),
        u = norm(t, gets[i] - need, gets[i]),
        k = 1 - u ** 2.4 + 0.1 * Math.sin(Math.PI * Math.min(1, u / 0.5)) * (1 - u),
        w = -0.45 * u * u,
        X = rx * Math.cos(w) - ry * Math.sin(w),
        Y = rx * Math.sin(w) + ry * Math.cos(w),
        a = an - 2.6 * u ** 2.2;
      return {
        ...o,
        p: [C[0] + X * k, C[1] + Y * k, q.p[2] * k],
        d: [Math.cos(a), Math.sin(a), 0],
        roll: roll + 0.5 * Math.sin(v * 3 + h * 9) * Math.min(1, v * 3) * (1 - u),
        drawn: true,
        s: 1 - 0.92 * E.in(norm(u, 0.8, 1)),
      };
    }
    const g = E.io(norm(t, J.at - 0.4, J.at)),
      da = Math.atan2(Math.sin(J.a - an), Math.cos(J.a - an)),
      press = 1 + 0.16 * kick(t - J.at, 0.18, 0.25),
      lift = 150 * g * (1 - g) * 4,
      near = 1 - 0.1 * E.io(norm(s, 0.2, 1.2)),
      p = [C[0] + rx * near, C[1] + ry * near, q.p[2]];
    return {
      ...o,
      p: p.map((c, m) => lerp(c, J.p[m], g) + (m === 2 ? lift : 0)),
      d: [Math.cos(an + da * g), Math.sin(an + da * g), 0],
      roll: lerp(roll, Math.PI * Math.round(roll / Math.PI), g),
      s: lerp(1, J.s, g) * press,
    };
  });
}

const HERE = signOf(world(HELP));
let plan = null;
const help = () =>
  (plan ||= (() => {
    const was = air(HELP - 1e-4),
      W = was.length - 1,
      far = (i) => Math.hypot(was[i].p[0] - HERE[0], was[i].p[1] - HERE[1]),
      jobs = {},
      gets = was.map(() => Infinity);
    for (const J of PLACES) {
      let b = -1,
        d = 1e9;
      was.forEach((q, i) => {
        if (!q || i === W || jobs[i] || far(i) < 330) return;
        const e = Math.hypot(q.p[0] - J.p[0], q.p[1] - J.p[1]);
        if (e < d) {
          d = e;
          b = i;
        }
      });
      if (b >= 0) jobs[b] = J;
    }
    const rest = was
      .map((_, i) => i)
      .filter((i) => was[i] && !jobs[i] && i !== W)
      .sort((a, b) => far(a) - far(b));
    rest.forEach((i, n) => {
      const u = n / (rest.length - 1);
      gets[i] = lerp(HEALS[1] - 0.02, FULL, u ** 0.9) + 0.03 * (hash2(i, 21) - 0.5) * (u < 1 ? 1 : 0);
    });
    gets[W] = HEALS[0];
    const all = gets.filter((g) => g < 1e9).sort((a, b) => a - b),
      w = all.map((_, n) => (n ? 1 / (1 + 0.05 * n) : 3)),
      sum = w.reduce((a, b) => a + b, 0);
    let k = 0;
    return { was, jobs, gets, all, rise: all.map((g, n) => [g, 0.12 + (0.88 * (k += w[n])) / sum]) };
  })());

const blood = (t) => (t < HELP ? last(BLOOD, t, 1) : last(help().rise, t, 0.12)),
  fed = (t) =>
    t < HELP
      ? 0
      : Math.min(
          1,
          help().all.reduce((k, g) => k + (t >= g && t < g + 0.6 ? 0.42 * Math.exp(-(t - g) / 0.09) : 0), 0),
        );

const FOV = 46,
  F = 360 / Math.tan((FOV / 2) * RAD),
  NEAR = (2 * F) / 17.06 + 8;
const lens = springs([
  [START, [FROM, 400, Math.log(NEAR), 0, 0, 0]],
  ...[
    [START + 0.02, 620, 352, 1010, 0, 2.5, 0, 1.0, 1],
    [B(26, 1), 604, 372, 830, 0, 1.5, 0, 1.3, 1],
    [B(27) - 0.1, 640, 392, 640, 0, 1, 0, 0.9, 1],
    [B(27, 13), 640, 344, 1060, 0, 2.5, 0, 0.8, 1],
    [CUT + 0.42, 806, 292, 830, 8, 1, 0, 1.1, 2],
    [ENTERS + 0.02, 850, 268, 850, 5, 1, 0, 0.9, 2],
    [B(30, 11), 838, 262, 620, 0, 0, 0, 0.8, 1],
    [B(31, 7), 668, 330, 760, -7, 1, 0, 0.8, 1],
    [DOWN[0], 672, 350, 650, 10, 2, 0, 1.9, 2],
    [LEAP - 0.06, 684, 376, 740, 6, 1, 2, 0.5, 0.9],
    [B(33, 2), 830, 372, 820, 2, 1, 0, 0.7, 1],
    [B(33, 6), 744, 384, 640, -30, 1, 0, 0.6, 1],
    [BRAKE + 0.02, 712, 384, 560, 0, 6, 0, 0.85, 1],
    [HELP + 0.02, 716, 384, 730, 4, 3, 0, 0.7, 1],
    [B(34, 12), 720, 390, 680, 4, 2, 0, 0.9, 1],
    [FULL - 0.1, 800, 300, 900, 3, 0, 0, 0.75, 1],
    [B(36, 1), 650, 230, 760, 0, 0, 0, 0.9, 1],
    [B(36, 8), 632, 40 + SETS + 40, 640, 0, 0, 0, 0.6, 1],
  ].map(([t, x, y, d, yaw, pitch, roll, r, q]) => [t, [x, y, Math.log(d), yaw, pitch, roll], r, q]),
]);

const ROUND = [BRAKE - 0.08, HELP + 0.14],
  turned = (t, yaw) => {
    const on = sstep(t, ROUND[0], ROUND[0] + 0.22) * (1 - sstep(t, ROUND[1], ROUND[1] + 0.7));
    return on ? lerp(yaw, lerp(-38, 10, E.out(norm(t, ...ROUND))), on) : yaw;
  };
const near = (t) => lerp(1, 0.16, E.in(norm(t, B(36, 5), SNOW - 0.01)));

const aims = (t, y) => y - (40 * (1 - near(t))) / 0.84;

const onPane = (t, h = heart(t)) => {
  const [x, y_, ld, yaw] = lens(t),
    y = aims(t, y_),
    D = Math.exp(ld) * near(t),
    a = turned(t, yaw) * RAD,
    X = (h[0] - x) * Math.cos(a) - h[2] * Math.sin(a),
    Z = (h[0] - x) * Math.sin(a) + h[2] * Math.cos(a),
    k = F / Math.max(40, D - Z);
  return [0.5 + (X * k) / 1280, 0.5 + ((h[1] - y) * k) / 720];
};

const EYE = { x: 1110, z: -985, s: 1 },
  LOOKS = [
    [0, [190, -8]],
    [PEEP + 0.1, [-40, -20]],
    [PEEP + 0.28, [-176, 14]],
    [PEEP + 0.52, [-104, 62]],
    [ENTERS + 0.1, [190, 6]],
    [B(30, 5), [40, 40]],
    [GRAB, [-70, 30]],
    [B(31, 5), [-96, 60]],
    [B(31, 9), [-128, 66]],
    [DOWN[2], [-104, 70]],
    [DOWN[4], [-120, 66]],
  ],
  SMALL = PEEP + 0.52;

export const US = [BRAKE + 0.36, HELP + 0.16];
const opens = springs([
    [0, 0],
    [CUT + 0.36, 0.1, 0.1, 0.8],
    [PEEP - 0.12, 0.66, 0.26, 0.6],
    [PEEP + 0.44, 1, 0.24, 0.6],
    [SEALS[4] - 0.1, 0.34, 0.26, 1],
    [SEALS[4] + 0.1, 0.7, 0.12, 0.45],
    [SHUT - 0.15, 0, 0.17, 1],
  ]),
  tears2 = springs([
    [0, 0],
    [ENTERS - 0.04, 0.55, 0.12, 0.6],
    [B(30, 3), 1, 0.16, 0.5],
    [SEALS[4] - 0.26, 0, 0.34, 1],
  ]);

const CUTS = { tree: [0, SEALS[0]], wall: [0.03, SEALS[1]], near: [0.06, SEALS[2]], far: [0.1, SEALS[3]] },
  slips = Object.fromEntries(
    Object.entries(CUTS).map(([n, [late, heal]]) => [
      n,
      springs([
        [0, 0],
        [CUT + late + 0.17, 1, 0.36, 0.55],
        [heal - 0.24, 0, 0.26, 0.8],
      ]),
    ]),
  );
const LEAVES = Array.from({ length: 20 }, (_, i) => ({
  x: 190 + 900 * hash(i * 3.1 + 1),
  y: 96 + 210 * hash(i * 1.7 + 5),
  z: -560 + 500 * hash(i * 2.3 + 8),
  n: 'hang' + Math.floor(hash(i * 5.3) * 4),
  k: 2.6 + 1.6 * hash(i * 7.1),
  i,
}));

async function build(S) {
  const sheets = await Promise.all(
      ['flats', 'flats_s', 'dots'].map((n) => S.image(`assets/ruins/${n}.png`, n !== 'flats_s')),
    ),
    him = await giant(S),
    house = cards(S, sheets.slice(0, 2)),
    roof = sky(S, sheets.slice(0, 2)),
    cords = strings(S),
    { p: wall, A: table } = blades(S, sheets[2], N),
    drops = floats(S, sheets[2]),
    runs = stream(S, table, N),
    takes = [0, 1, 2, 3].map((i) => gulps(S, { order: 29.5 + i * 0.1 })),
    lights = shells(S, { order: 12 }),
    rub = crumbs(S),
    dots_ = await S.image('assets/fight/shots.png', true),
    buttons = await S.image('assets/hall/buttons.png', true);
  const sign = [0, 126].map((y) => sprite(S, buttons, { rect: [110, y, 110, 42], k: ACT.k, order: 28, vis: false })),
    love = sprite(S, dots_, { rect: SHOTS.heart, k: 2, order: 30, vis: false }),
    warm = halo(S, { w: 420, h: 420, order: 29, v0: [0.9, 0.05, 0.04, 4], v1: [0.3, 0, 0, 0] });
  const flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
    glass = { over: true, order: 60 },
    was = S.add({ frag: flat, ...glass, vis: false, x: 592, y: 672, w: 96, h: 26, v0: [0.42, 0, 0, 0] }),
    life = S.add({ frag: flat, ...glass, order: 61, vis: false, x: 592, y: 672, w: 96, h: 26, v0: [1, 1, 0.02, 0] });
  const box = S.add({
      frag: 'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return min(e.x, e.y) < 5. ? vec4(1.) : vec4(0., 0., 0., 1.); }',
      ...glass,
      order: 64,
      vis: false,
      x: 210,
      y: 556,
      w: 860,
      h: 78,
    }),
    says = text(S, [HELPS], { x: 244, y: 572, k: 2.5, ...glass, order: 65 });
  house.p.more = new Float32Array(68);
  Object.keys(STANDS).forEach((n, i) => {
    const q = STANDS[n];
    for (const p of [house.p, roof]) p.more.set([q.x, FLOOR, q.z, q.k, ...FLAT_AT[n]], i * 8);
  });
  let st = null;
  const dot = ([x, y, z = 0]) => [x / 2, (y + 120) / 2, z / 2];
  return {
    cuts: [START, SNOW],
    dom(t, fx) {
      const w = world(t),
        helped = t >= HELP,
        out = t >= SNOW,
        tick = Math.floor(t * 9),
        h = HAND(w),
        show = t >= ENTERS - 0.05 && t < HELP + 1.25,
        tear = torn(t);
      st = { t, w, helped, out, h };

      const sway = [1.1 * wander(tick * 0.31, 2), SETS / 2, 0.01 * wander(tick * 0.27, 6)],
        [P, hoses] = body(t, {
          how: (g) => (g === 'tv' || g === 'screen' ? (out ? {} : { dx: sway[0], dy: sway[1], dr: sway[2] }) : null),
          wild: 0,
          look: () => [0, 0],
          lid: () => 3,
        });
      if (t < RISES[0] - 0.05) P.length = 0;
      if (!out && t > CUT && t < SHUT + 0.4) {
        const track = t >= CATCH + 0.12,
          us = t >= US[0] && t < US[1],
          seen = heart(Math.floor(t * 9) / 9),
          a = us
            ? [0, 30].map((v, i) => lerp([-108, 62][i], v, E.out(norm(Math.floor(t * 24) / 24, US[0], US[0] + 0.16))))
            : track
              ? [clamp((seen[0] - EYE.x) * 0.26, -230, 60), 62 + 16 * (helped ? hash(tick * 3) - 0.5 : 0)]
              : last(LOOKS, Math.floor(t * 12) / 12, [0, 0]),
          y = lineAt(SLIT, EYE.x) - 30,
          q = dot([EYE.x, y, EYE.z]),
          k = EYE.s,
          own = 2 + 0.8 * sstep(t, CUT + 0.34, PEEP + 0.1) * (helped ? lerp(1, 0.75, norm(t, HELP, HELP + 0.6)) : 1),
          c = [255.4, 177.1],
          jit = 0.5 * (hash(tick) - 0.5);
        P.push(
          { n: 'peep', f: 1, x: q[0], y: q[1], z: q[2], s: k, px: c[0], py: c[1], own },
          {
            n: 'iris',
            f: t >= SMALL && !(us && t > US[0] + 0.14) ? 1 : 0,
            x: q[0] + a[0] / 2 + jit,
            y: q[1] + a[1] / 2,
            z: q[2] + 1.5,
            s: k,
            own,
          },
          { n: 'peep', f: 0, x: q[0], y: q[1], z: q[2] + 3, s: k, px: c[0], py: c[1], own },
        );
      }
      if (show) {
        const f = last(GRIPS, t, 0),
          k = lerp(0.54, 0.98, clamp(-h[2] / 930)),
          tip = [73, 154],
          wrist = [289, 296],
          r = h[3],
          c = dot(h),
          v = [(wrist[0] - tip[0]) * k, (wrist[1] - tip[1]) * k],
          W = [c[0] + v[0] * Math.cos(r) - v[1] * Math.sin(r), c[1] + v[0] * Math.sin(r) + v[1] * Math.cos(r)],
          d = [Math.cos(r + 1.09), Math.sin(r + 1.09)],
          root = dot([1486, 660, -968]),
          far = Math.hypot(W[0] - root[0], W[1] - root[1], c[2] - root[2]),
          b = Math.min(120, far * 0.34),
          own = 0.93;
        P.push({ n: 'pick', f, x: c[0], y: c[1], z: c[2] + 2, s: k, px: tip[0], py: tip[1], r, own: 2 + own });
        hoses.push({
          p: [
            root,
            [root[0] + 6, root[1] - Math.min(410, far * 1.1), root[2]],
            [W[0] + d[0] * b, W[1] + d[1] * b, lerp(root[2], c[2], 0.8)],
            [W[0], W[1], c[2] + 1],
          ],
          r: [23, 21.5 * k],
          kind: 7,
          out: 1,
          own,
          seed: 4,
        });
      }
      const soul = helped ? SOUL.orange : SOUL.aqua,
        ill = out ? 1 : Math.max(sstep(t, B(36, 2), SNOW) * 0.22, tear * 0.42),
        ha = tear && !out ? PIC.laugh + [16, 19, 18, 23, 19][Math.floor((t - TEARS[0][0]) * 11) % 5] : 0;
      him.set(P, hoses, {
        lamp: [318, 84 + (out ? 0 : SETS / 2), 190, out ? 1.7 : 1.1],
        colour: out || ha ? [0.84, 0.9, 1] : soul.map((v) => 0.35 + 0.65 * v),
        reach: 330,
        red: [320, 200, 0, 460],
        face: ha || PIC.alarm + (helped ? 1 : 0),
        late: ha || PIC.alarm + (helped ? 1 : 0),
        bright: lerp(1.15, 0.66, ill),
        snow: ill,
        torn: 10 * ill * (out ? 0.2 : 1),
        alarm: ha
          ? null
          : {
              red: 0,
              up: 9,
              words: false,
              heart: (1.5 + (helped ? 0.5 * Math.exp(-(t - HELP) / 0.3) : 0)) * (1 - sstep(t, B(36, 2), B(36, 9))),
              light: helped ? 1 : 1.2,
              seen: 0,
              wave: 0,
            },
        clock: t,
        depth: 640,
        all: 0.16,
        front: out
          ? []
          : [
              [330, -40, 220, 1.2, [0.86, 0.93, 1], 260],
              [316, 330, 150, 0.8, [1, 0.7, 0.42], 200],
            ],
      });

      const pop = (i) => 460 * (1 - spring(t - RISES[i], 0.24, 0.5)),
        L = [];
      if (!out && t >= START + 0.03) {
        for (const [pin, x] of [
          [480, -752],
          [480, 640],
          [0, 640],
        ])
          L.push({ n: 'floor', at: [x, FLOOR, 224], k: 2.9, pin: [pin, 380], lie: true, thick: 0, light: 0.92 });
        L.push({ n: 'front', at: [640, 731, 236], k: 2.4, light: 0.8 });
        ['far', 'near', 'tree', 'wall'].forEach((n, i) => {
          if (t >= RISES[i])
            L.push(
              ...halves(n, {
                slip: slips[n](t),
                lift: pop(i),
                cut: t >= CUT + CUTS[n][0],
                light: [0.95, 1, 1.25, 1][i],
              }),
            );
        });
        const fell = (late) => Math.max(0, t - CUT - late),
          string = [];
        string.push(
          [[606, -700, 0], [606 + sway[0] * 2, -52, 0], 5, [0.02, 0.02, 0.03]],
          [[664, -700, 0], [664 + sway[0] * 2, -52, 0], 5, [0.02, 0.02, 0.03]],
        );
        LEAVES.forEach((q) => {
          const u = spring(t - RISES[4] - 0.012 * q.i, 0.5, 0.5),
            f = fell(0.05 + 0.1 * hash(q.i)),
            dx = 8 * wander((tick + q.i * 3) * 0.17, q.i) + 34 * Math.sin(f * 4 + q.i) * Math.min(1, f),
            y = lerp(-420, q.y, u) + 210 * f * f + 60 * f,
            r = 0.5 * wander((tick + q.i) * 0.13, q.i + 40) + 3 * f * (hash(q.i * 9) - 0.5),
            at = [q.x + dx, Math.min(FLOOR - 4, y), q.z];
          if (u <= 0) return;
          L.push({
            n: q.n,
            at,
            k: q.k,
            pin: [6, 1],
            r: [0, 1.2 * Math.sin(tick * 0.4 + q.i) * 0.5, r],
            light: 1.5,
            thick: 0,
          });
          string.push([
            [q.x, -700, q.z],
            f ? [q.x - 30 * Math.sin(f * 9), lerp(q.y, -500, Math.min(1, f * 1.6)), q.z] : at,
            1.8,
            [0.52, 0.5, 0.58],
          ]);
        });

        if (t > B(31, 15) && t < FREE + AWAY) {
          const a = act(swing(t)),
            up = helped ? -900 * E.in(norm(t, FREE, FREE + AWAY)) : 0;
          string.push([
            [PIVOT[0], PIVOT[1], -6],
            [a.x + Math.sin(-a.r) * -42, a.y + Math.cos(a.r) * -42 + up, -6],
            22,
            [0.8, 0.42, 0.52],
            0,
            1,
          ]);
        }
        house.set(L);
        cords.set(string);
      } else {
        house.set([]);
        cords.set([]);
      }

      const hit = HURTS.reduce((q, z) => q + (t >= z ? Math.exp(-(t - z) / 0.08) : 0), 0),
        pane = onPane(t);
      fx.vignette = 0.34;
      fx.bloom = 0.13;
      fx.chroma += 0.01 * hit;
      fx.grain = 0.018;
      fx.exposure = 1;
      const slow = t >= BRAKE && !helped ? 1 - speed(t) : 0,
        roll =
          t >= BRAKE && t < HELP
            ? 0.75 * Math.sin(Math.PI * clamp((t - BRAKE) / 0.4))
            : helped && !out
              ? Math.max(0.8 * Math.exp(-(t - HELP) / 0.05), 0.45 * tear)
              : 0,
        stands = slow > 0.25 ? sstep(slow, 0.25, 0.95) : 0;
      fx.trip = [];
      if (stands > 0.01) fx.trip.push({ frag: PAUSE, v0: [stands, t, 0, 0], v1: [...pane, 0.13, 0] });
      if (roll > 0.02)
        fx.trip.push({
          frag: TAPE,
          v0: [
            roll,
            t,
            t > HELP + 1 ? 0.2 + 0.6 * hash(Math.floor(t * 24)) : 1.05 - 1.15 * norm(t, BRAKE, HELP + 0.05) ** 0.7,
            0.05,
          ],
          v1: tear && !out ? [0.14 + 0.42 * norm(t, TEARS[0][0], SNOW), 0.34, ...pane] : [0, 0, 0, 0],
          v2: [onPane(t, [632, SETS - 26, 0])[1], onPane(t, [632, SETS + 112, 0])[1], 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
      says.n_ = shown(TYPES, t);
    },
    pose(t, c) {
      const s = st,
        out = s.out,
        H = heart(t),
        w = world(t),
        helped = s.helped;
      if (out) {
        const u = E.io(norm(t, SNOW, B(37, 12))),
          zoom = Math.exp(lerp(Math.log(8.4), Math.log(0.75), u));
        Object.assign(c, { x: 632, y: 40 + (240 * u) / zoom, z: 0, zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 });
        him.shut(0);
        love.vis = true;
        const k = E.in(norm(t, B(37, 6), B(37, 14)));
        Object.assign(love, { x: 632 - 16 + 8 * k, y: lerp(40, 680, k) - 16, z: 3, rz: 0 });
        was.vis = life.vis = true;
        return;
      }
      const [x, y, ld, yaw, pitch, roll] = lens(t),
        D = Math.exp(ld) * near(t),
        hurt = HURTS.reduce((k, z) => k + kick(t - z, 0.12, 0.2), 0),
        blow =
          1.2 * kick(t - LOCK, 0.12, 0.2) + 1.6 * kick(t - CUT, 0.14, 0.2) + 1.4 * kick(t - STAB - 0.07, 0.13, 0.2),
        focus = sstep(t, PEEP - 0.2, PEEP + 0.15) * (1 - sstep(t, ENTERS + 0.1, B(30, 9)));
      Object.assign(c, {
        fov: FOV,
        zoom: F / D,
        x: x + 3 * wander(t * 1.1, 3) + 7 * hurt,
        y: aims(t, y) + 2.5 * wander(t * 0.9, 7) + 5 * blow,
        z: 0,
        yaw: turned(t, yaw) + 0.5 * wander(t * 0.7, 1),
        pitch,
        roll: roll + 1.3 * hurt + 0.3 * blow,
        ap:
          t > CUT + 0.3 && t < HELP + 0.3
            ? 4.5 * sstep(t, CUT + 0.3, PEEP) * (1 - sstep(t, HELP - 0.1, HELP + 0.3))
            : 0,
        foc: lerp(0, EYE.z + 40, focus),
      });
      if (t < START + 0.02) Object.assign(c, { x: FROM, y: 400, yaw: 0, pitch: 0 });

      const step = Math.floor(t * 11),
        on = [0.25, 0.7, 0.45, 1][clamp(Math.floor((t - RISES[0]) / 0.045), 0, 3)] * (t >= RISES[0] ? 1 : 0),
        dark = 1 - 0.62 * sstep(t, CUT + 0.2, PEEP + 0.2) + 0.16 * sstep(t, ENTERS, B(31)),
        fail = t > CUT && t < PEEP + 0.7 ? 0.55 + 0.45 * hash(step) : 1,
        g = helped ? sstep(t, HELP, HELP + 0.7) : 0,
        night = 1 - 0.6 * sstep(t, B(36, 2), SNOW),
        foot = on * lerp(dark * fail, 1, g) * (0.94 + 0.06 * hash(step + 3)) * night,
        tone = [lerp(1, 0.72, g), lerp(0.62, 0.96, g), lerp(0.34, 0.5, g)];
      const soul = helped ? SOUL.orange : SOUL.aqua,
        set = [632, SETS + 40, 120, (0.9 + 0.35 * dark) * on * night],
        shade = s.h && t >= ENTERS && t < HELP + 0.9 ? [s.h[0] + 90, s.h[1] - 60, s.h[2], 150] : [0, 0, 0, 0],
        common = {
          vis: t >= START + 0.03,
          v1: set,
          v2: [...soul.map((v) => 0.12 + 0.88 * v), 520],
          v3: [...H.slice(0, 2), 30, 1.6],
          v5: shade,
        };
      him.shut(0);
      Object.assign(house.p, common, {
        v0: [...tone.map((v) => v * 2.5 * foot), 0.82],
        v4: [0.055 + 0.02 * g, 0.05 + 0.035 * g, 0.095, 15],
      });
      Object.assign(roof, common, { v0: [...tone.map((v) => v * 4.6 * foot), 0.8], v4: [0.1, 0.095, 0.17, 15] });
      cords.p.vis = common.vis;
      const gash = t < CUT ? 0 : Math.exp(-(t - CUT) / 0.07);
      roof.more.set(
        [
          ...SLIT,
          norm(t, CUT, CUT + 0.1),
          EYE.x,
          560,
          450 * opens(t) * (t > B(29, 12) && t < B(29, 13.1) ? 0.08 : 1),
          0,
          1440,
          270,
          520 * tears2(t),
          0,
          0.3 * on * lerp(dark, 1, g) * night,
          0,
          0,
          0,
          gash,
          0,
          0,
          0,
        ],
        32,
      );
      house.p.more.set([gash, 0, 0, 0], 48);
      lights.vis = t >= RISES[0];
      lights.v0 = [...tone.map((v) => v * 0.8 * foot), t];

      drops.vis = true;
      drops.v0 = [t - START, Math.floor(t * 7), NEAR, w * 1.7];
      drops.v1 = [t > CUT + 0.4 ? Math.round(110 * norm(t, CUT + 0.4, PEEP + 1)) : 0, 0.9, 0, 0];
      drops.v2 = [FROM, 400, NEAR, F];
      rub.vis = t > WIPE[0] && t < WIPE[1] + 1.3;
      rub.v0 = [t - WIPE[0], WIPE[1] - WIPE[0], 0, 0];
      rub.v1 = [...alongIt(108), 0];
      rub.v2 = [...alongIt(30), 0];

      const all = air(t),
        T = table.data;
      T.fill(0);
      all.forEach((q, i) => {
        if (!q) return;
        T.set([...q.p, q.s ?? 1], i * 4);
        T.set(facing(q.d, q.roll || 0), (N + i) * 4);
        T.set([q.light, q.aid ? (q.drawn ? 2 : 1) : 0, q.cyan ?? 1, q.wipe ?? 110], (2 * N + i) * 4);
      });
      table.put();
      wall.vis = true;
      wall.v1 = runs.v1 = [H[0], H[1], 0, 0];
      runs.vis = helped && t < FULL + 0.05;
      runs.v0 = [0, t, 0, 0];
      let m = 0;
      for (const z of HEALS)
        if (t > z - 0.2 && t < z + 0.18 && m < 4)
          Object.assign(takes[m++], {
            vis: true,
            x: H[0] - 160,
            y: H[1] - 160,
            z: 7,
            v0: [t < z ? (t - z + 0.2) / 0.2 : 1 + (t - z) / 0.18, z * 10, z === FULL ? 1.25 : 0.95, 0],
          });

      if (t > B(31, 15) && t < FREE + AWAY) {
        const a = act(swing(t)),
          p = sign[t >= CATCH && t < FREE ? 1 : 0],
          z = 1 + 0.2 * kick(t - CATCH, 0.2, 0.3),
          up = helped ? -900 * E.in(norm(t, FREE, FREE + AWAY)) : 0;
        Object.assign(p, { vis: true, x: a.x - ACT.w, y: a.y - ACT.h + up, z: 4, rz: (a.r * 180) / Math.PI, s: z });
      }

      const heal = fed(t),
        blink = t >= BRAKE ? 1 : flicker(t, HURTS),
        up = t >= CATCH && t < FREE ? act(swing(t)).r : 0;
      Object.assign(love, {
        vis: true,
        x: H[0] - 16,
        y: H[1] - 16,
        z: H[2] + 8,
        rz: (up * 180) / Math.PI,
        s: 1,
        bri: blink,
      });
      Object.assign(warm, {
        vis: true,
        x: H[0] - 210,
        y: H[1] - 210,
        z: H[2] + 4,
        v0: [lerp(0.9, 0.12, heal), lerp(0.05, 0.95, heal), lerp(0.04, 0.26, heal), 4],
        v1: [(0.24 + 0.5 * heal) * (t >= BRAKE && !helped ? speed(t) : 1), 0, 0, 0],
      });
      was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(t)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * heal, 0];
      box.vis = t >= SAYS[0] - 0.02 && t < HELP;
      says.show(box.vis ? says.n_ : 0);
    },
  };
}
export const S1 = [{ id: 's1', name: '青 · 耐心 · 别动', t0: START, t1: OVER, build }];
