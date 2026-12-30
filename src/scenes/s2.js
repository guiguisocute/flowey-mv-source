import {
  E,
  BAR,
  SIX,
  bar as B,
  clamp,
  lerp,
  mix,
  norm,
  sstep,
  hash,
  hash2,
  last,
  kick,
  nudge,
  spring,
  springs,
  wander,
} from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES } from '../ui/body.js';
import { TAPE, PAUSE, EMBER } from '../ui/light.js';
import { sprite, text, typing, shown, SOUL, spread } from '../ui/pix.js';
import { SHOTS } from '../data/shots.js';
import { flicker } from '../ui/hurt.js';
import {
  machine,
  facing,
  wrist,
  fist,
  elbowFor,
  Y0,
  X0,
  SLIME,
  HOLE,
  REST,
  KEYS,
  RING,
  IN_CUP,
  lineAt,
} from '../ui/pinball.js';
import { RADIUS } from '../ui/ball.js';
import {
  at,
  sixteenth,
  course,
  lean,
  HIGH,
  PRESSES,
  RATTLE,
  STRUCK,
  FINAL,
  FREE as LOOSE,
  LAST,
  BLOW,
  passes,
} from './s2way.js';
import { FALLS, TOUCHES, GLUED, LEANS, SLAP as SLAPS } from '../data/ball.js';
import { PIN } from '../data/pinball.js';
import { LIFE as BEFORE } from './m2.js';
import { SMALL, FULL as ZOOMED } from './a2.js';

export const START = B(61),
  KNOCK = at(FALLS[0]),
  CUPPED = at(FALLS[1]),
  HIT = [at(24), at(BLOW)],
  SLAP = at(SLAPS),
  GRIPS = [B(65), B(65, 8)],
  TILTS = LEANS.slice(0, 3).map((q) => at(q[0])),
  STUCK = at(GLUED[0]),
  DARK = B(66, 8),
  MASH = PRESSES.map(([n]) => at(n)),
  FREE = at(LOOSE),
  SLAM = at(116),
  FLIP = at(LAST),
  CATCH = B(69),
  BRAKE = B(69, 9),
  HELP = B(70, 4),
  OFFS = [B(71, 8), B(71, 10)],
  BLOWS = [2, 7, 11].map((s) => B(72, s)),
  BREAKS = B(72, 13),
  SNOW = B(73),
  OVER = B(74);
export const HEALS = [
    [70, 8],
    [70, 12],
    [70, 14],
    [71, 0],
    [71, 2],
    [71, 3],
    [71, 4],
    [71, 5],
    [71, 6],
  ].map(([n, s]) => B(n, s)),
  FULL = HEALS[8];
export const SAYS = [...typing('你大声呼救', CATCH + 0.05, 0.05), BRAKE + 0.16, BRAKE + 0.36, BRAKE + 0.58],
  HELPS = 'You called for help...',
  TYPES = spread([HELPS], ['你大声呼救...'], SAYS);
export const TEARS = [
  [2, 0.05],
  [7, 0.07],
  [11, 0.08],
  [15, 1],
].map(([s, d]) => [B(72, s), Math.min(SNOW, B(72, s) + d)]);
const torn = (t) => (t >= SNOW ? 1 : TEARS.some(([a, b]) => t >= a && t < b) ? 1 : 0);
const FIRST = BEFORE.at(-1)[1],
  BLOOD = [
    [START, FIRST],
    [HIT[0], FIRST * 0.68],
    [HIT[1], FIRST * 0.34],
  ];
export const HURTS = HIT;

const RUN = [
    [0, 1],
    [0.08, 0.93],
    [0.16, 0.74],
    [0.24, 0.45],
    [0.31, 0.19],
    [0.36, 0],
    [1, 0],
  ],
  HELD = HELP - 0.035 - BRAKE,
  speed = (t) => {
    if (t < BRAKE || t >= HELP) return 1;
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

const K = 2.2,
  RAD = Math.PI / 180,
  BUTTON = { p: [640, Y0 - 30, 66], w: 236 },
  SIGN = HOLE;
export const heart = (t) => {
  if (t < CATCH) return course(t);
  if (t < OFFS[1]) return SIGN;
  const k = E.io(norm(t, OFFS[1], BLOWS[0] + 0.05)),
    v = [640, HIGH, 900],
    w = (1 - 0.0935 ** E.in(norm(t, BREAKS, SNOW - 0.02))) / (1 - 0.0935);
  return [0, 1, 2].map((i) => lerp(lerp(SIGN[i], v[i], k), [640, HIGH - 699, 1255][i], w));
};
const pan = (x) => clamp((x - 640) / 420, -0.7, 0.7),
  touched = (kinds) => TOUCHES.filter((q) => kinds.includes(q[1]));

export const LAMPED = touched('abc').map(([n]) => [at(n), pan(course(at(n))[0])]),
  KICKED = touched('LR').map(([n]) => [at(n), pan(course(at(n))[0])]),
  FLIPS = [...touched('fg'), FINAL].map(([n]) => [at(n), pan(course(at(n))[0])]),
  RATTLES = RATTLE;
const FLASH = touched('abc').map(([n, k]) => [at(n), 'abc'.indexOf(k)]);

const swing = (t, z, w) => clamp((t - z) * 24 + REST - w, 0, 1.02) * (1 - sstep(t, z + 0.13, z + 0.27)),
  bone = (i, t) =>
    [...touched('fg'), FINAL].reduce((a, [n, k, , w]) => (k === 'fg'[i] ? Math.max(a, swing(t, at(n), w)) : a), 0);

const FACE_UP = [0, -0.94, 0.34],
  unit = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((q) => q / l);
  };

const STRIKES = [
    [HIT[0], STRUCK.dir / RAD, 1.5 * STRUCK.speed, 0.5 * STRUCK.speed],
    [HIT[1], 172, 1500, 1050],
  ],
  BIG = 2.0;

const CROSS = [
  [43.4, 96],
  [52, 84],
  [67.4, -92],
  [100.6, 0],
].map(([n, by]) => {
  const t = at(n),
    p = course(t),
    q = course(t + 0.004);
  return [t, p[0], p[2], by ? Math.atan2(q[2] - p[2], q[0] - p[0]) / RAD + by : -35, 980, 1.8];
});
export const PASSES = CROSS.map((c) => c[0]);

export const GATES = [1200, 760, 400].map((z) => ({ z, x: lineAt(z), t: passes(z) })),
  UP = GATES.map((_, n) => at(116.5 + n));
const HERE = SIGN,
  SWARM = Array.from({ length: 22 }, (_, i) => {
    const near = i < 8,
      n = near ? 8 : 14,
      k = near ? i : i - 8,
      a = lerp(-196, 16, (k + 0.5) / n) + 6 * (hash(i) - 0.5),
      r = near ? 150 : 268 + 26 * (k % 2);
    return {
      i,
      a,
      r,
      p: [
        HERE[0] + r * Math.cos(a * RAD),
        Math.min(Y0 - 34, HERE[1] - 6 + r * 0.92 * Math.sin(a * RAD)),
        HERE[2] + (near ? 46 : 60 + 92 * (k % 3)),
      ],
      from: [
        HERE[0] + (Math.cos(a * RAD) < 0 ? -1 : 1) * (560 + 420 * hash(i * 3.1)),
        Y0 - 60 - 420 * hash(i * 1.9),
        330 + 260 * hash(i * 2.3),
      ],
      c: i % 3 ? 0 : 1,
      late: 0.18 * hash(i * 7.7),
    };
  });
const GETS = (() => {
  const o = SWARM.map((g) => g.i).sort((a, b) => SWARM[a].r - SWARM[b].r || a - b),
    g = [];
  o.forEach((i, n) => {
    const u = n / (o.length - 1);
    g[i] = n ? lerp(HEALS[1] - 0.02, FULL, u ** 0.9) : HEALS[0];
  });
  return g;
})();
const RISE = (() => {
  const all = [...GETS].sort((a, b) => a - b),
    w = all.map((_, n) => (n ? 1 / (1 + 0.05 * n) : 3)),
    sum = w.reduce((a, b) => a + b, 0),
    z = BLOOD.at(-1)[1];
  let k = 0;
  return all.map((g, n) => [g, z + ((1 - z) * (k += w[n])) / sum]);
})();
const blood = (t) => (t < HELP ? last(BLOOD, t, FIRST) : last(RISE, t, BLOOD.at(-1)[1])),
  fed = (t) =>
    t < HELP
      ? 0
      : Math.min(
          1,
          GETS.reduce((k, g) => k + (t >= g && t < g + 0.6 ? 0.42 * Math.exp(-(t - g) / 0.09) : 0), 0),
        );

export function gloves(t) {
  const L = [],
    w = world(t),
    lay = (x, z, deg, s, c, up = 0) =>
      L.push({
        p: [x, Y0 - 24 - up, z],
        q: facing([Math.cos(deg * RAD), 0, Math.sin(deg * RAD)], FACE_UP),
        s,
        c,
        k: 0,
        light: 1,
      }),
    over = (d) => 0.8 * Math.max(0, Math.abs(d) - 140);
  if (t < CATCH)
    CROSS.forEach(([z, x, y, deg, v, s]) => {
      const d = (t - z) * v;
      if (Math.abs(d) < 760) lay(x + d * Math.cos(deg * RAD), y + d * Math.sin(deg * RAD), deg, s, 1, over(d));
    });
  STRIKES.forEach(([z, deg, v, back]) => {
    const u = t - z,
      d = (u < 0 ? u * v : -u * back) - (29 * BIG + 0.7 * RADIUS),
      [x, , y] = course(z);
    if (u > -0.5 && u < 1.1) lay(x + d * Math.cos(deg * RAD), y + d * Math.sin(deg * RAD), deg, BIG, 1, over(d));
  });
  if (t >= UP[0] && t < CATCH + 0.2)
    GATES.forEach((g, n) => {
      if (t > g.t + 0.16) return;
      const up = spring(t - UP[n], 0.24, 0.6),
        past = sstep(t, g.t + 0.01, g.t + 0.12),
        R = 124 * up + 210 * past;
      for (let i = 0; i < 7; i++) {
        const a = -180 + (180 / 7) * (i + 0.5),
          d = [Math.cos(a * RAD), Math.sin(a * RAD), 0],
          push = 60 * nudge(t - g.t, 0.09);
        L.push({
          p: [g.x + (R + push) * d[0], HIGH + (R + push) * d[1], g.z + 4 * (i % 2)],
          q: facing(
            d.map((v) => -v),
            [0, -0.12, 1],
          ),
          s: 1.25,
          c: 0,
          k: 0,
          light: 1 - 0.72 * past,
        });
      }
    });
  if (t >= CATCH + 0.02 && t < FULL + 0.02)
    SWARM.forEach((g) => {
      if (t >= GETS[g.i]) return;
      const s = clamp((w - CATCH - 0.02 - g.late) / (world(HELP) - CATCH - 0.1)),
        u = E.out(s),
        p = mix(g.from, g.p, u);
      p[1] -= 90 * Math.sin(Math.PI * s) * (1 - s);
      let to = unit(HERE.map((v, i) => v - p[i])),
        face = [0.1 * Math.cos(g.a * RAD), -0.25, 1],
        o = { k: 0, c: g.c, light: 1 },
        size = 1.35;
      if (t >= HELP) {
        const far = Math.hypot(...HERE.map((v, i) => v - g.p[i])),
          v = t - HELP - 0.03 - far / 1700,
          turn = clamp(v / 0.24),
          a = Math.PI * (1 - (1 - turn) ** 2),
          need = Math.min(lerp(0.34, 0.56, norm(far, 140, 380)), GETS[g.i] - HELP - 0.12),
          q = norm(t, GETS[g.i] - need, GETS[g.i]),
          r = 1 - q ** 2.4 + 0.08 * Math.sin(Math.PI * Math.min(1, q / 0.5)) * (1 - q);
        if (turn > 0.5) o = { k: 1, c: 2, light: 1 + 0.25 * q };
        const e = [g.p[0] - HERE[0], g.p[1] - HERE[1], g.p[2] - HERE[2]],
          y = 0.6 * q * q,
          c = Math.cos(y),
          n = Math.sin(y);
        p[0] = HERE[0] + (e[0] * c - e[1] * n) * r;
        p[1] = Math.min(Y0 - 12, HERE[1] + (e[0] * n + e[1] * c) * r);
        p[2] = HERE[2] + e[2] * r;
        const side = [Math.cos(a), 0, Math.sin(a)],
          f0 = turn > 0.5 ? [Math.sin(a) * -1, 0, -Math.cos(a)] : [-Math.sin(a), 0, Math.cos(a)];
        to =
          turn >= 1
            ? [Math.cos(2.4 * q), Math.sin(2.4 * q), 0]
            : [side[0] * (turn > 0.5 ? -1 : 1) * Math.sign(to[0] || 1), to[1] * (1 - turn), side[2]];
        face = turn >= 1 ? [0, -0.1, 1] : f0;
        size *= 1 - 0.9 * E.in(norm(q, 0.8, 1));
      }
      L.push({ p, q: facing(to, face), s: size, ...o });
    });
  OFFS.forEach((at, i) => {
    const m = i ? 1 : -1,
      a = at - 0.42,
      u = norm(t, a, at),
      v = t - at;
    if (t < a || v > 0.5) return;
    const goal = [640 + m * 500, Y0 - 190, 800],
      p = v < 0 ? mix(SIGN, goal, u ** 1.7) : [goal[0] - m * 260 * v, goal[1] - 240 * v, goal[2] - 200 * v];
    p[1] -= 120 * Math.sin(Math.PI * u) * (v < 0 ? 1 : 0);
    L.push({
      p,
      q: facing([1, 0, 0], [0.18 * m, -0.72, 0.66]),
      s: lerp(1.2, 5.2, E.out(u)) * (v > 0 ? 1 - norm(v, 0.25, 0.5) : 1),
      k: 1,
      c: 2,
      light: 1.2,
    });
  });
  return L;
}

const tilt = (t) => -lean(t);

const F_ = (fov) => 360 / Math.tan((fov / 2) * RAD),
  D0 = (16 * K * F_(60)) / (16 * SMALL * ZOOMED);
const lens = springs([
  [START, [640, 176, 700, 0, 0, 0, 1, Math.log(D0), 0, 0, 0, 60]],
  ...[
    [START + 0.03, [640, 176, 700], [-26, -34, -150], 1, 300, 0, 15, 0, 66, 0.55, 1],
    [B(61, 5), [640, 176, 470], [-60, -20, -60], 1, 560, 0, 30, 0, 56, 0.75, 1],
    [B(61, 10), [600, 178, 440], [0, -10, 0], 0.45, 800, 0, 42, 0, 48, 0.75, 1],
    [CUPPED - 0.1, [450, 184, 560], [0, 0, 0], 0.3, 580, 0, 48, 0, 46, 0.7, 1],
    [HIT[0] + 0.04, [590, 182, 410], [0, 0, 0], 0.22, 830, 3, 50, 0, 46, 0.75, 1],
    [at(40.4), [640, 190, 945], [0, 0, 0], 0, 1440, 0, 47, 0, 48, 0.8, 1],
    [STUCK - 0.05, [682, 188, 985], [0, 0, 0], 0.1, 800, 0, 50, 0, 46, 0.9, 1],
    [DARK, [692, 188, 1006], [0, 0, 0], 0.06, 680, 0, 50, 0, 46, 1.2, 1],
    [FREE + 0.02, [600, 190, 1200], [0, 0, 0], 0.3, 720, 0, 50, 0, 46, 0.6, 1],
    [FLIP - 0.02, [600, 170, 900], [0, -18, -110], 1, 300, 0, 17, 0, 70, 0.3, 1],
    [CATCH - 0.03, [612, 96, 90], [0, -34, -100], 0, 520, 0, 14, 0, 46, 0.36, 1],
    [CATCH + 0.4, [600, 100, 110], [0, 0, 0], 0, 560, -18, 15, 0, 46, 0.8, 1],
    [HELP, [596, 96, 120], [0, 0, 0], 0, 640, 6, 16, 0, 46, 0.8, 1],
    [FULL - 0.1, [640, 190, 760], [0, 0, 0], 0, 1430, 0, 52, 0, 46, 0.75, 1],
    [BLOWS[0] - 0.25, [640, 160, 720], [0, 0, 0], 0, 1250, 0, 60, 0, 46, 0.6, 1],
    [BREAKS, [640, 150, 900], [0, 0, 0], 0, 820, 0, 60, 0, 46, 0.5, 1],
  ].map(([t, a, o, w, d, yaw, pitch, roll, fov, r, q]) => [
    t,
    [...a, ...o, w, Math.log(d), yaw, pitch, roll, fov],
    r,
    q,
  ]),
]);
const ROUND = [BRAKE - 0.08, HELP + 0.14];

export const view = (t) => {
  const [x, y, z, u, v, q, w, ld, yaw, pitch, roll, fov] = lens(t),
    h = heart(t),
    on = sstep(t, ROUND[0], ROUND[0] + 0.22) * (1 - sstep(t, ROUND[1], ROUND[1] + 0.7));
  return {
    x: lerp(x, h[0] + u, w),
    y: lerp(y, h[1] + v, w),
    z: lerp(z, h[2] + q, w),
    zoom: F_(fov) / Math.exp(ld),
    yaw: on ? lerp(yaw, lerp(-44, 20, E.out(norm(t, ...ROUND))), on) : yaw,
    pitch,
    roll: roll + tilt(t),
    fov,
  };
};
const axes = (c) => {
  const cy = Math.cos(c.yaw * RAD),
    sy = Math.sin(c.yaw * RAD),
    cp = Math.cos(c.pitch * RAD),
    sp = Math.sin(c.pitch * RAD),
    cr = Math.cos(c.roll * RAD),
    sr = Math.sin(c.roll * RAD),
    o = [sy * cp, -sp, cy * cp],
    r0 = [cy, 0, -sy],
    d0 = [sy * sp, cp, cy * sp],
    D = F_(c.fov) / c.zoom;
  return {
    r: r0.map((v, i) => v * cr + d0[i] * sr),
    d: d0.map((v, i) => -r0[i] * sr + v * cr),
    f: o.map((v) => -v),
    eye: [c.x + o[0] * D, c.y + o[1] * D, c.z + o[2] * D],
    F: F_(c.fov),
  };
};
const FIRST_VIEW = (() => {
  const c = view(START),
    a = axes(c);
  return { eye: a.eye, r: a.r, d: a.d, f: a.f, w: 640 / a.F, h: 360 / a.F };
})();

export const onPane = (t, p = heart(t)) => {
  const c = view(t),
    a = axes(c),
    v = p.map((q, i) => q - a.eye[i]),
    by = (k) => k[0] * v[0] + k[1] * v[1] + k[2] * v[2],
    w = Math.max(20, by(a.f));
  return [0.5 + (a.F * by(a.r)) / w / 1280, 0.5 + (a.F * by(a.d)) / w / 720];
};

const HAND = { clasp: [[150, 420], 460] },
  WRIST = [741, 759];
const grip = (i) =>
    springs([
      [0, -1],
      [GRIPS[i] - 0.1, 0, 0.16, 0.65],
      [OFFS[i], 1, 0.3, 0.9],
    ]),
  GRIP = [grip(0), grip(1)];

const FOREARM = 900,
  LYING = -0.14,
  HIGH_UP = 0.46,
  KNUCKLE = [206 / 1024, 340 / 1024],
  THUMB = [170 / 1024, 560 / 1024],
  mine = (m) => ({ r: -0.15, m, size: 825 }),
  WAY = (m) => fist([0, 0, 0], 1, 0, mine(m)).d;
const ELBOWS = PIN.blows.map(([x, z], i) =>
  elbowFor(
    [X0 - 40 + 980 * x, Y0 - 175, -20 + 1660 * z],
    i === 2 ? THUMB : KNUCKLE,
    FOREARM,
    LYING,
    mine(i === 1 ? -1 : 1),
  ),
);
const falls = (t, z) => HIGH_UP * (1 - norm(t, z - 0.14, z) ** 2.4),
  rises = (t, z) => 0.32 * E.io(norm(t, z + 0.05, z + 0.32)),
  comes = (t, z, from = 0.47, to = 0.16) => 1500 * (1 - E.out(norm(t, z - from, z - to)));

const lifted = (t, m, [a, b, c] = BLOWS) =>
  m < 0
    ? t < b
      ? falls(t, b)
      : rises(t, b)
    : t < a
      ? falls(t, a)
      : t < c - 0.14
        ? lerp(rises(t, a), HIGH_UP, sstep(t, a + 0.34, c - 0.14))
        : falls(t, c);
const away = (t, m, [a, b, c] = BLOWS) =>
  m < 0
    ? comes(t, b, 0.34, 0.12) + 1500 * norm(t, b + 0.1, b + 0.37) ** 2
    : comes(t, a) + 420 * sstep(t, a + 0.1, a + 0.34) * (1 - sstep(t, c - 0.24, c - 0.05));
const elbow = (t, m) => {
  const e = m < 0 ? ELBOWS[1] : mix(ELBOWS[0], ELBOWS[2], sstep(t, BLOWS[0] + 0.08, BLOWS[2] - 0.1)),
    d = WAY(m),
    k = away(t, m),
    through = m < 0 ? 0 : 118 * norm(t, BREAKS, BREAKS + 0.06) ** 1.6;
  return [e[0] + k * d[0], e[1] + through, e[2] + k * d[2] + (360 * lifted(t, m)) / HIGH_UP];
};
export const fists = (t) =>
  t < BLOWS[0] - 0.47 || t > SNOW
    ? []
    : [1, -1]
        .filter((m) => away(t, m) < 1499)
        .map((m) => {
          const pose = (s) => fist(elbow(s, m), FOREARM, LYING + lifted(s, m), mine(m)),
            h = pose(t),
            late = pose(t - 0.035),
            on = (q, k) => q.wrist.map((v, i) => v + k * q.d[i]),
            e = on(late, 0.72 * FOREARM),
            out = on(h, 1.15 * FOREARM);
          return {
            ...h,
            arm: [
              on(h, h.begins),
              on(h, 0.36 * FOREARM),
              e.map((v, i) => v + 60 * m * h.n[i]),
              out.map((v, i) => v + 260 * m * h.n[i]),
            ],
            thick: 150,
            light: 0.92,
          };
        });

const beneath = (L) =>
  L.flatMap((h) =>
    [h.o.map((v, i) => v + 0.4 * h.x[i] + 0.47 * h.y[i]), h.arm[0], h.arm[1]].map((p, i) => {
      const up = Y0 - p[1];
      return [p[0] + 0.15 * up, p[2] - 0.45 * up, (i ? 150 : 210) + 0.25 * up, 0.95 * clamp(1 - up / 1300)];
    }),
  );

const PALM = [SLIME.x - 30, Y0 - 4, SLIME.z - 50],
  BROAD = 360,
  TURNED = 210 * RAD,
  FLAT = Math.PI / 2,
  aside = (o) => PALM.map((v, i) => v + o[i]);

export const paw = (t) => {
  const at_ = (o, lie) => ({ p: aside(o), lie });
  if (t < at(56.5) || t > at(131) || (t > at(68.4) && t < at(95.5))) return null;
  if (t < SLAP) {
    const k = 1 - norm(t, at(56.5), SLAP) ** 2.3;
    return at_([150 * k, -470 * k, -520 * k], FLAT - 0.55 * k);
  }
  if (t < at(68.4)) {
    const k = norm(t, SLAP + 0.1, at(68.4)) ** 1.8;
    return at_([230 * k, -560 * k, -430 * k], FLAT - 0.5 * Math.min(1, k * 2.5));
  }
  const [hx, , hz] = heart(Math.min(t, FREE)),
    near = E.out(norm(t, at(95.5), at(101))),
    low = sstep(t, at(100), at(112)),
    back = sstep(t, FREE + 0.02, at(114.5)),
    hover = [
      lerp(120, 0.22 * (hx - 640), near) + 3 * wander(t * 2.3, 5),
      lerp(-700, -300 + 95 * low - 60 * back, near) + 4 * wander(t * 2.1, 9),
      lerp(-420, -70 + 0.25 * (hz - 960) - 20 * back, near),
    ];
  if (t < SLAM) {
    const k = 1 - norm(t, at(114.6), SLAM) ** 2.4;
    return at_(
      hover.map((v) => v * k),
      FLAT - 0.42 * k,
    );
  }
  const tug = sstep(t, at(117.4), at(119)) * (14 + 24 * Math.abs(Math.sin((t - SLAM) * 9.5)));
  return at_([3 * Math.sin((t - SLAM) * 19) * Math.min(1, tug / 14), -tug, -0.3 * tug], FLAT - 0.004 * tug);
};

const onPrint = (u, v) => [SLIME.x - (u - 0.5) * SLIME.size, SLIME.z - (v - 0.5) * SLIME.size],
  HANGING = [
    [0.6, 0.62, 1, 1.1],
    [0.47, 0.5, 6, 1.0],
    [0.72, 0.55, 0, 0.9],
    [0.45, 0.25, 4, 0.9],
    [0.35, 0.31, 2, 0.8],
    [0.64, 0.3, 7, 0.8],
    [0.3, 0.64, 8, 0.7],
    [0.55, 0.74, 5, 0.7],
  ].map(([u, v, n, w], i) => {
    const [x, z] = onPrint(u, v),
      far = 95 + 190 * hash(i * 2.9 + 1);
    let gives = 1e9;
    for (let t = SLAP; t < at(68.4); t += 0.004)
      if (Math.hypot(...paw(t).p.map((q, j) => q - PALM[j])) > far) {
        gives = t;
        break;
      }
    return { x, z, n, w, gives };
  });

export const LETS = HANGING.map((s) => s.gives)
  .filter((t) => t < at(68.4))
  .sort((a, b) => a - b);

const HOLDS = [
  [782, 884, 1, 1.15, FREE],
  [636, 880, 4, 0.9, MASH[3]],
  [776, 962, 6, 1, MASH[8]],
  [622, 952, 2, 0.8, MASH[5]],
  [716, 836, 0, 0.9, MASH[6]],
  [596, 990, 7, 0.8, MASH[7]],
  [806, 1010, 8, 0.7, FREE - 0.05],
];
export const TORN = HOLDS.map((q) => q[4]).sort((a, b) => a - b);

const strings = (t) => {
  const L = [],
    put = (a, b, n, w, o) => {
      const l = Math.hypot(...a.map((v, i) => v - b[i])),
        k = w * 11 * Math.min(1, Math.sqrt(46 / Math.max(l, 1))) + 1.2;
      if (l > 5) L.push({ a, b, n, w: [k, k], ...o });
    };
  const torn_ = (a, b, n, w, u) => {
    const k = E.out(clamp(u / 0.15));
    if (u < 0.15) {
      put(a, b, n, w, { to: 0.52 * (1 - k) + 0.02 });
      put(a, b, n, w, { from: 0.48 + 0.5 * k });
    }
  };
  const q = paw(t);
  if (q && t >= SLAP) {
    const [dx, , dz] = q.p.map((v, i) => v - PALM[i]);
    HANGING.forEach((s) => {
      const a = [s.x, Y0 - 1, s.z],
        z = s.z + dz,
        b = [s.x + dx, Math.min(Y0 - 2, q.p[1] + (z - q.p[2]) / Math.tan(q.lie) + 3), z];
      if (t < at(80) && t >= s.gives) torn_(a, b, s.n, s.w, t - s.gives);
      else if (t < at(80) || t >= SLAM) put(a, b, s.n, s.w);
    });
  }
  if (q && t > at(96) && t < SLAM)
    [
      [0.47, 0.2, 3],
      [0.34, 0.21, 5],
      [0.63, 0.25, 3],
      [0.25, 0.33, 5],
    ].forEach(([u, v, n], i) => {
      const [x, z] = onPrint(u, v),
        d = [q.p[0] - PALM[0], q.p[1] - PALM[1], q.p[2] - PALM[2]],
        y = Y0 + d[1] + Math.cos(q.lie) * 130,
        l = (34 + 52 * hash(i * 3.7)) * sstep(t, at(96), at(106)) * (0.85 + 0.15 * Math.sin(t * 7 + i * 2));
      put([x + d[0], y, z + d[2]], [x + d[0], Math.min(Y0 - 3, y + l), z + d[2] + 2], n, 0.75);
    });
  for (const z of [SLAP, SLAM]) {
    const u = t - z;
    if (u > 0 && u < 0.42)
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * 2 * Math.PI + 0.4 * hash(i * 1.3 + z),
          v = 210 + 260 * hash(i * 2.1),
          r = 118 + 30 * hash(i * 4.7),
          up = 240 + 260 * hash(i * 5.3),
          spot = (s) => [
            SLIME.x + (r + v * s) * Math.cos(a),
            Y0 - 2 - up * s + 1100 * s * s,
            SLIME.z + (r + v * s) * 1.1 * Math.sin(a),
          ],
          p = spot(u),
          o = spot(Math.max(0, u - 0.03));
        if (p[1] < Y0) put(o, p, i % 2 ? 3 : 5, 0.75);
      }
  }
  if (t > STUCK + 0.02 && t < FREE + 0.16) {
    const [x, , z] = heart(Math.min(t, FREE)),
      born = sstep(t, STUCK + 0.02, STUCK + 0.2);
    HOLDS.forEach(([u, v, n, w, gives]) => {
      const l = Math.hypot(u - x, v - z) || 1,
        k = Math.min(1, 11 / l),
        a = [u, Y0 - 1.5, v],
        b = [x + (u - x) * k, HIGH + 5, z + (v - z) * k];
      if (t < gives) put(a, b, n, w * born, { sag: -6 * Math.max(0, 1 - l / 90) });
      else torn_(a, b, n, w, t - gives);
    });
  }
  return L;
};

const under = (t) => {
  const q = paw(t);
  if (!q) return null;
  const h = PALM[1] - q.p[1];
  return h > 620 ? null : [q.p[0] + 30, q.p[2] + 50, SLIME.size * (1 + h / 1200), 0.85 * (1 - h / 640), 0.6 + h / 80];
};

const LANE_LIT = Array.from({ length: 7 }, (_, i) => {
    let t = START;
    while (course(t)[2] > 1420 - 150 * i + 20 && t < KNOCK) t += 0.002;
    return t;
  }),
  SHOT_LIT = Array.from({ length: 7 }, (_, i) => passes(1296 - 134 * i));

const asked = (t, side) => {
  if (t < DARK || t > FREE + 0.25) return 0;
  const i = MASH.findLastIndex((z) => t >= z),
    next = PRESSES[i + 1],
    mine = PRESSES.findLastIndex((q, j) => j <= i && q[1] === side),
    hit = mine < 0 ? 0 : Math.exp(-(((t - MASH[mine]) / 0.1) ** 2)),
    ask =
      i < 0
        ? Math.floor((sixteenth(t) - 88) / 2 + 1e-6) % 2 === (side > 0 ? 0 : 1)
          ? 1
          : 0.3
        : next && next[1] === side
          ? 0.8
          : 0.3;
  return (ask + (2 - ask) * hit) * (1 - sstep(t, FREE + 0.05, FREE + 0.25));
};
async function build(S) {
  const him = await giant(S),
    M = await machine(S),
    glass = { over: true, order: 60 },
    flat = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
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
  const small = sprite(S, await S.image('assets/fight/shots.png', true), {
      rect: SHOTS.heart,
      k: 2,
      z: 3,
      order: 34,
      vis: false,
    }),
    dot = ([x, y, z = 0]) => [x / 2, (y + 120) / 2, z / 2];
  let st = null;

  const hand = (P, H, n, p, { s, r = 0, rx = 0, flip = 1, own = 0.9, root, f = 0, tint }) => {
    const [tip, w] = HAND[n],
      k = w / 1024,
      a = tip.map((v) => v * k),
      b = WRIST.map((v, i) => (v - tip[i]) * k * s),
      x0 = b[0] * flip,
      X = x0 * Math.cos(r) - b[1] * Math.sin(r),
      y0 = x0 * Math.sin(r) + b[1] * Math.cos(r),
      c = dot(p),
      W = [c[0] + X, c[1] + y0 * Math.cos(rx), c[2] + y0 * Math.sin(rx)];
    P.push({ n, f, x: c[0], y: c[1], z: c[2], s, px: a[0], py: a[1], r, rx, flip, own: 2 + own, tint });
    const e = [flip * 0.5, 0.55 * Math.cos(rx), 0.75 * Math.sin(rx)],
      R = dot(root);
    H.push({
      p: [R, mix(R, W, 0.45), W.map((v, i) => v + e[i] * 60), W],
      r: [50 * k * s * 1.35, 50 * k * s],
      kind: 7,
      out: 1,
      own,
      seed: 4,
      tint,
    });
  };
  return {
    cuts: [START, SNOW],
    dom(t, fx) {
      const w = world(t),
        helped = t >= HELP,
        out = t >= SNOW,
        tear = torn(t),
        tick = Math.floor(t * 9),
        H = heart(t);
      st = { t, w, helped, out };

      const seen = course(clamp(Math.floor(t * 9) / 9, START, CATCH)),
        look = (g, i, you) => {
          if (you) return [0, 0];
          const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
            tx = (t < CATCH ? seen[0] : H[0]) / 2,
            a = Math.atan2(210 - ey, tx - ex),
            m = g === 'eye' ? [16, 9] : g === 'flip' ? [5, 7] : [22, 11],
            q = g === 'eyes' ? a - (EYES[i][4] * Math.PI) / 180 : a;
          return [m[0] * Math.cos(q), m[1] * Math.sin(q)];
        };
      const whole = sstep(t, at(39), at(46)) * (1 - sstep(t, STUCK, DARK)),
        dim = out ? 0 : 0.8 * sstep(t, B(61, 4), CUPPED),
        [P, hoses] = body(t, {
          how: (g) =>
            g === 'tv' || g === 'screen'
              ? {}
              : g === 'mon' || g === 'burst' || g === 'arm' || g === 'dodder' || dim <= 0
                ? null
                : g === 'six'
                  ? { glow: 0.12 }
                  : {},
          wild: 0.5,
          look,
          lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.04 ? 1 : 3),
        });
      if (t < START + 0.02) {
        P.length = 0;
        hoses.length = 0;
      }
      if (!out) {
        const push = tilt(t);
        [0, 1].forEach((i) => {
          const g = GRIP[i](t),
            m = i ? 1 : -1;
          if (g <= -0.97 || g >= 0.98) return;
          const off = g < 0 ? -g : 0,
            fly = Math.max(0, g),
            z = 800 + m * push * 5,
            edge = 640 + m * 452;
          hand(
            P,
            hoses,
            'clasp',
            [edge + m * (520 * off + 900 * fly), Y0 - 174 - 260 * off - 420 * fly - m * push * 1.5, z + 260 * fly],
            {
              s: 0.62,
              rx: Math.PI / 2 - 0.03,
              r: -m * 0.04 - m * 1.2 * fly,
              flip: m,
              own: 0.8,
              root: [640 + m * 1250, Y0 + 60, 1750],
            },
          );
        });
        const q = paw(t);
        if (q) {
          const W = wrist(q.p, BROAD, TURNED, q.lie),
            s = (50 * BROAD) / 2048;
          hoses.push({
            p: [[1080, -660, -420], [900, -380, 60], [W[0] - 20, W[1] - 120, W[2] - 150], W].map(dot),
            r: [1.35 * s, s],
            kind: 7,
            out: 1,
            own: 0.9,
            seed: 4,
          });
        }
        if (t > GRIPS[0] && t < FULL) {
          const near = t < FLIP ? norm(t, FREE, FLIP) : Math.max(0, 1 - (t - FLIP) / 0.12),
            come = E.out(norm(t, GRIPS[0], GRIPS[0] + 0.3)),
            k = (1 + 0.1 * near) * lerp(0.45, 1, come);
          P.push({
            n: 'gob',
            f: near > 0.75 ? 3 : near > 0.2 ? 2 : t > FLIP && t < FLIP + 0.5 ? 1 : 2,
            x: 300,
            y: (Y0 + lerp(-2, -11, come) + 120) / 2,
            z: 1552 / 2,
            s: 0.345 * k,
            rx: Math.PI / 2 - 0.1,
            own: 2 + 0.4 + 0.35 * near,
          });
        }
      }
      const ha = tear && !out ? PIC.laugh + [16, 19, 18, 23][Math.floor((t - TEARS[0][0]) * 11) % 4] : 0,
        laughs = t >= B(71, 14) && !out ? PIC.laugh + [16, 17, 18][Math.floor(t * 14) % 3] : 0,
        face = ha || laughs || PIC.alarm + (helped ? 2 : 1),
        soul = helped ? SOUL.blue : EMBER,
        ill = out ? 1 : Math.max(sstep(t, B(72, 11), SNOW) * 0.5, tear * 0.42),
        low_ = 1 - 0.75 * sstep(t, at(82), DARK) + 0.75 * sstep(t, CATCH - 0.01, CATCH + 0.16);
      him.set(P, hoses, {
        lamp: [318, 84, 190, out ? 1.7 : 0.8 * low_],
        colour: out || ha || laughs ? [0.84, 0.9, 1] : soul.map((v) => 0.35 + 0.65 * v),
        reach: 330,
        red: [320, 200, out ? 0 : 0.5, 460],
        face,
        late: face,
        bright: lerp(1.15, 0.66, ill),
        snow: ill,
        torn: 10 * ill * (out ? 0.2 : 1),
        alarm:
          ha || laughs ? null : { red: 0, up: 9, words: false, heart: 1.5, light: helped ? 1 : 1.1, seen: 0, wave: 0 },
        clock: t,
        depth: 640,
        all: out ? 0.16 : 0.03,
        front: out
          ? [
              [330, -40, 220, 1.2, [0.86, 0.93, 1], 260],
              [316, 330, 150, 0.8, [1, 0.7, 0.42], 200],
            ]
          : [
              [320, 96, 160, 1.3 * dim * low_, [1, 0.62, 0.3], 240],
              [H[0] / 2, 140, H[2] / 2, 0.7, [1, 0.15, 0.08], 90],
              [
                320,
                100 - 130 * whole,
                520 - 160 * whole,
                (0.8 - 0.25 * whole) * dim * low_,
                [1, 0.7, 0.42],
                200 - 40 * whole,
              ],
            ],
      });
      const hit = [...HURTS, SLAP, SLAM, FLIP, ...BLOWS].reduce(
          (q, z) => q + (t >= z ? Math.exp(-(t - z) / 0.08) : 0),
          0,
        ),
        pane = onPane(t);
      Object.assign(fx, { vignette: 0.3, bloom: 0.2, grain: 0.014 });
      fx.chroma += 0.008 * hit;
      if (t < B(61, 6) || (t > FLIP && t < CATCH + 0.1)) fx.least = 16;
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
          v2: [0, 0, 0, 0],
        });
      if (!fx.trip.length) delete fx.trip;
      says.n_ = shown(TYPES, t);
      void tick;
    },
    pose(t, c) {
      const s = st,
        w = world(t),
        helped = s.helped;
      him.shut(0);
      if (s.out) {
        const u = E.io(norm(t, SNOW, B(73, 12))),
          zoom = Math.exp(lerp(Math.log(8.4), Math.log(0.75), u));
        Object.assign(c, { x: 632, y: 40 + (240 * u) / zoom, z: 0, zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 });
        M.hide();
        const k = E.in(norm(t, B(73, 6), B(73, 14)));
        small.x = lerp(632, 640, k) - 16;
        small.y = lerp(40, 680, k) - 16;
        small.vis = was.vis = life.vis = true;
        return;
      }
      const v = view(t),
        shake =
          kick(t - FLIP, 0.12, 0.2) * 1.2 +
          [...HURTS, SLAP, SLAM].reduce((k, z) => k + kick(t - z, 0.12, 0.2), 0) +
          BLOWS.reduce((k, z) => k + 1.6 * kick(t - z, 0.13, 0.18), 0),
        jump = [...LAMPED, ...KICKED, ...FLIPS.slice(0, 2)].reduce((k, [z]) => k + kick(t - z, 0.1, 0.3), 0);
      v.y += 7 * shake + 2 * jump + 1.5 * wander(t * 1.1, 3);
      v.x += 2 * wander(t * 0.9, 7) + 4 * shake;
      v.roll += 0.7 * shake;
      Object.assign(c, v, {
        ap:
          t > START + 0.2 && t < CATCH + 0.6
            ? 4 * (1 - sstep(t, at(38), at(42))) + 2.5 * sstep(t, STUCK, DARK)
            : t < HELP + 0.4 && t > CATCH
              ? 5
              : 0,
        foc: 0,
      });
      const a = axes(c),
        h = heart(t),
        blink = t >= BRAKE ? 1 : flicker(t, HURTS),
        heal = fed(t),
        hits = [...FLASH, [CATCH, 0], [CATCH, 1], [CATCH, 2]],
        flash = [0, 1, 2].map((i) =>
          hits.filter((q) => q[1] === i).reduce((k, [z]) => k + (t >= z ? Math.exp(-(t - z) / 0.1) : 0), 0),
        ),
        press = [0, 1, 2].map((i) =>
          FLASH.filter((q) => q[1] === i).reduce((k, [z]) => k + 9 * nudge(t - z + 0.012, 0.035), 0),
        );
      const flight = sstep(t, FLIP - 0.02, FLIP + 0.1) * (1 - sstep(t, CATCH, CATCH + 0.16)),
        dark = sstep(t, at(82), DARK) * (1 - sstep(t, CATCH - 0.01, CATCH + 0.16)),
        flick = t > TILTS[0] && t < DARK ? (hash(Math.floor(t * 22)) < 0.35 ? 0.35 : 1) : 1,
        on = sstep(t, B(61, 2), CUPPED),
        g = helped ? sstep(t, HELP, HELP + 0.6) : 0,
        lamps = lerp(on, 0.02, dark) * flick * (1 - 0.8 * sstep(t, BREAKS, SNOW)),
        beat = (w - START) / (BAR / 4),
        G = gloves(t),
        out_ = paw(t),
        blows = fists(t);

      const inside = t >= CUPPED && t < HIT[0] ? 1 : 0,
        open = t >= FREE && t < HELP ? 1 : 0,
        count = t < DARK || t > at(119) ? -1 : t >= FREE ? 12 : MASH.filter((z) => t >= z).length,
        inserts = (i) => {
          if (i < 7) {
            const z = LANE_LIT[i];
            return t < HIT[0] ? (t >= z ? Math.exp(-(t - z) / 0.5) + 0.15 * on : 0) : 0.15 * lamps;
          }
          if (i < 15)
            return inside
              ? (Math.floor(t * 26) + 8 - (i - 7)) % 8 < 2
                ? 1.1
                : 0.2
              : lamps * (0.18 + 0.8 * ((Math.floor(beat * 2) + i) % 4 === 0 ? 1 : 0));
          if (i < 22) {
            const k = i - 15,
              z = SHOT_LIT[k];
            return open
              ? (t >= FREE + (k + 0.4) * SIX ? 0.55 : 0) + (t >= z ? 1.0 * Math.exp(-(t - z) / 0.25) : 0)
              : lamps * ((Math.floor(beat * 2) + i) % 7 < 2 ? 0.9 : 0.12);
          }
          if (i === KEYS[0] || i === KEYS[1]) return asked(t, i === KEYS[0] ? -1 : 1);
          if (i < RING + 12) {
            const k = i - RING;
            return count < 0
              ? 0
              : k < count
                ? 0.8 +
                  0.9 * Math.exp(-(t - (k < 10 ? MASH[k] : FREE)) / 0.12) +
                  (t >= FREE ? 0.8 * Math.exp(-(t - FREE) / 0.15) : 0)
                : 0.07;
          }
          return i === IN_CUP ? 0.9 * inside : lamps * 0.5;
        };
      const snowy = {
        eye: FIRST_VIEW.eye,
        r: FIRST_VIEW.r,
        d: FIRST_VIEW.d,
        f: FIRST_VIEW.f,
        w: FIRST_VIEW.w,
        h: FIRST_VIEW.h,
        age: t - START,
        gone: norm(t, START + 0.55, START + 1.1),
      };
      M.set({
        clock: w,
        lamps,
        green: g,
        moon: lerp(0.1 + 0.55 * sstep(t, START, START + 0.5), 1.0, dark) * (1 - 0.68 * flight),
        hood: lerp(0.04 + 0.96 * on, 0.1, dark) * (1 - 0.5 * sstep(t, B(72, 11), SNOW)),
        windows: lerp(on, 0, dark) * flick,
        bulbs:
          lerp(norm(t, START, CUPPED), 0, sstep(t, TILTS[0], DARK)) + (t > FLIP ? sstep(t, FLIP, CATCH) * dark : 0),
        heart: {
          p: h,
          k: K * (1 + 0.2 * sstep(t, at(39), at(46)) * (1 - sstep(t, STUCK, DARK))),
          bri: blink,
          r: 0,
          glow: 1.3 + 1.6 * heal,
        },
        set: [...(helped ? SOUL.blue.map((x) => 0.2 + 0.8 * x) : [1, 0.5, 0.16]), 0.55 * lerp(1, 0.4, dark)],
        bumpers: [0, 1, 2].map((i) => [flash[i], press[i]]),
        bones: [bone(0, t), bone(1, t)],
        kicks: [0, 1].map((i) =>
          touched('LR'[i]).reduce((k, [n, , u]) => [u, k[1] + 15 * nudge(t - at(n) + 0.01, 0.03)], [0.5, 0]),
        ),
        inserts,
        cup: inside ? 0.9 : 0.1 * lamps + 0.9 * (t >= HIT[0] ? Math.exp(-(t - HIT[0]) / 0.1) : 0),
        slime: t < SLAP ? null : [1, 0.9 + 0.1 * E.out(norm(t, SLAP, SLAP + 0.09))],
        shadow: under(t),
        wet: out_ ? { p: out_.p, size: BROAD, turn: TURNED, lie: out_.lie, light: 0.92 } : null,
        fists: blows,
        strings: strings(t),
        ramp: t < FREE ? null : E.io(norm(t, FREE, at(116))),
        dark: [
          ...beneath(blows),
          ...G.filter((q) => q.p[1] > Y0 - 60)
            .slice(0, 12)
            .map((q) => [q.p[0] + 6, q.p[2] + 4, 20 * q.s, 0.55]),
          [h[0], h[2] + 2, 20, t < CATCH ? 0.5 : 0],
        ],
        marks: t >= SLAM && t < HELP ? [[SLIME.x - 20, SLIME.z - 10, 250 * E.out(norm(t, SLAM, SLAM + 0.1)), 1]] : [],
        gloves: G,
        hoops: [
          { p: [HOLE[0], HOLE[1], HOLE[2] - 12], r: 25, own: 0.7 * (t >= CATCH ? Math.exp(-(t - CATCH) / 0.2) : 0) },
          ...GATES.flatMap((q, n) =>
            t >= UP[n] && t < q.t + 0.1
              ? [
                  {
                    p: [q.x, HIGH, q.z - 6],
                    half: true,
                    r: 118 * spring(t - UP[n], 0.24, 0.6) + 2600 * Math.max(0, t - q.t),
                    own: 0.5 * Math.exp(-Math.max(0, t - q.t) / 0.1) * (t >= q.t ? 1 : 0),
                  },
                ]
              : [],
          ),
        ],
        button: {
          ...BUTTON,
          on: t >= CATCH && t < HELP + 0.03,
          k:
            (0.75 + 0.4 * Math.exp(-Math.max(0, t - CATCH) / 0.1) * (t >= CATCH ? 1 : 0)) *
            lerp(0.35 + 0.65 * on, 0.55, dark) *
            (1 - 0.6 * sstep(t, HELP, HELP + 0.6)),
          p: [BUTTON.p[0], BUTTON.p[1], BUTTON.p[2] - 8 * nudge(t - CATCH, 0.05)],
        },
        snow: [t < START + 0.3 ? 0 : 420, 0.75, w * 1.3 + 40],
        first: t < START + 1.1 ? snowy : null,
        pane: t >= BLOWS[0] - 0.02 ? [...BLOWS.map((z) => E.out(norm(t, z, z + 0.11))), 150] : null,
        broke: Math.max(0, t - BREAKS),
        blow: [640, 810],
        to: a.f.map((q) => -q),
        right: a.r,
        down: a.d,
      });
      small.vis = false;
      was.vis = life.vis = true;
      life.w = Math.max(1, Math.round((96 * blood(t)) / 2) * 2);
      life.v0 = [1, 1, 0.02 + 0.75 * heal, 0];
      box.vis = t >= SAYS[0] - 0.02 && t < HELP;
      says.show(box.vis ? says.n_ : 0);
      void hash2;
    },
  };
}
export const S2 = [{ id: 's2', name: '橙 · 勇敢 · 别停', t0: START, t1: OVER, build }];
