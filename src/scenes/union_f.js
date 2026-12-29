import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { DRAWING } from '../ui/friends.js';
import { stand, on, cannon, MOUTH } from '../ui/vox3.js';
import { head } from '../ui/skulls.js';
import { BLUE, BONE } from '../ui/bones.js';
import { PINK } from '../ui/show.js';
import { add, mix3, petal } from './end.js';
import * as U from './union.js';
import { struck } from './union_bar.js';
import { W, put, before, mul, past, mid, CENTER, INKS, SILK, GOLD, TEAL } from './union_kit.js';

const { ALL, SWELLS, HUSH, CUT, less, unit } = U,
  FROM = 84.5,
  LOADS = 88.8,
  K = (far) => far / 1559.3;

const there = (s) => s > FROM && s < CUT,
  live = (s) => s >= ALL && s < HUSH,
  swell = (s) =>
    1 +
    0.55 * Math.exp(-Math.max(0, past(s, ALL)) / 0.1) * (s >= ALL ? 1 : 0) +
    SWELLS.reduce((a, z, i) => a + (s >= z ? (0.32 + 0.05 * i) * Math.exp(-past(s, z) / 0.14) : 0), 0) +
    0.25 * norm(s, 104, HUSH),
  force = (k, s) => swell(s) + 0.85 * struck(k, s);

const spot = (s, x, y, far, z) => {
  const c = mid(s),
    k = 1 + 1.5 * (1 - E.outs(norm(s, FROM + 0.1, z)));
  return W(x, y, far).map((v, i) => c[i] + (v - CENTER[i]) * (i < 2 ? k : 1));
};

export const stood = (x, y, far) => spot(CUT, x, y, far, FROM + 0.2);

const meets = (s, x, y, z = 20) => add(mid(s), [x, y, z]);

const HIGH = 236,
  WAY = 316,
  ground = (far) => 360 + HIGH / K(far),
  edge = (far) => WAY / K(far);
const splash = (D, s, d, p, c, r, n, k) => {
  if ((d + n) % 2) return;
  D.I.push({
    at: p,
    r: r * force(k, s) ** 0.6 * (0.8 + 0.4 * hash(d + n)),
    age: 0.02 + 0.05 * hash(d * 1.7 + n),
    c,
    dot: 5,
    rays: 11,
    turn: hash(d * 0.7 + n),
    seed: (d % 9) + 30 + n,
  });
};

export const HEADS = [
  [106, 330, 1600, 5.4, 42, [-178, 4, 0]],
  [262, 190, 2650, 5.6, 29, [-176, -62, -30]],
  [262, 468, 2650, 5.6, 29, [-176, 66, -30]],
  [418, 260, 4500, 5.4, 25, [-120, -96, -80]],
  [418, 424, 4500, 5.4, 25, [-120, 96, -80]],
];
const dragons = (D, s, d) => {
  const g = force(5, s),
    v = past(s, ALL),
    loads = norm(s, LOADS, ALL),
    fire = live(s);
  HEADS.forEach(([x, y, far, size, broad, m], i) => {
    const w1 = SWELLS.findLast((z) => s >= z),
      back =
        (v > 0 ? 34 * kick(v, 0.16, 0.5) : 0) +
        (w1 ? 16 * kick(past(s, w1), 0.14, 0.5) : 0) +
        26 * struck(5, s) +
        (fire ? 5 * hash(Math.floor(s * SIX * 30) + i) : 0),
      at = spot(s, x - (back * 2250) / far, y + 5 * Math.sin(0.6 * s + 2 * i), far, 87.6 + 0.3 * i),
      wall = meets(s, ...m),
      q = head(at, wall, s < ALL ? 0.15 + 0.6 * loads : fire ? 1 : 0.5, size, {
        flash: v >= 0 && v < DRAWING ? 1 : 0,
        bri: far > 4000 ? 0.78 : 1,
        ink: mul(TEAL, Math.max(0.8 * loads * (s < ALL ? 1 : 0), fire ? 1 : 0)),
      });
    const lies = unit([q.dir[0], q.dir[1], 0.4 * q.dir[2]]),
      jaw = at.map((c, k) => c + lies[k] * 20 * size);
    q.q.axis = lies;
    D.F.push(q.q);
    if (fire) {
      const w = broad * g * (1 + 0.05 * ((d + i) % 2));
      D.K.push({ a: jaw, b: wall, w: [w * 0.95, w * 1.15], c: INKS[5][0], dot: 5, to: clamp(v / 0.05 + 0.2), tip: 3 });
      D.H.push({ a: jaw, b: wall, w: 2.4 * w, k: far > 4000 ? 0.12 : 0.24 });
      if (i < 3) splash(D, s, d, add(wall, [-8, 0, 60]), INKS[5][0], i ? 78 : 112, i, 5);
    }
    const glow = fire ? 1 : s < ALL ? loads : 0;
    if (glow > 0)
      D.H.push({
        a: jaw,
        b: jaw.map((c, k) => c + 3 * lies[k]),
        w: size * (8 + 16 * glow),
        c: [0.85, 0.98, 1],
        k: 0.8 * glow,
      });
  });
};

const RANKS = [
    [1080, 18, 30, 452, 5],
    [1600, 46, 118, 512, 6],
    [2350, 78, 214, 548, 7],
    [3500, 106, 306, 574, 7],
    [5200, 130, 384, 592, 7],
  ],
  RANK = RANKS.flatMap(([far, y, x0, x1, n], r) =>
    Array.from({ length: n }, (_, i) => ({
      far,
      r,
      x: lerp(x0, x1, (i + 0.4 * (r % 2)) / (n - 0.6)),
      y: y + 12 * (hash(i * 3.1 + r) - 0.5),
      j: 10 * r + i,
    })),
  ),
  AGAIN = 5.2,
  RAIN = 34,
  JADES = [
    [0.04, 0.95, 0.42],
    [0.04, 0.95, 0.42],
    [0.04, 0.95, 0.42],
    [0.03, 0.7, 0.32],
    [0.02, 0.5, 0.24],
  ];
const spearsOf = (D, s) => {
  const to_ = (h) => meets(s, lerp(-168, 40, h), lerp(-64, -122, Math.min(1, 1.6 * h)), 10),
    g = struck(2, s);
  for (const { far, r, x, y, j } of RANK) {
    const z0 = ALL - 0.9 + 0.3 * r + 0.1 * (j % 10),
      k = s < z0 ? 0 : Math.floor((s - z0) / AGAIN + 1e-6),
      last = z0 + k * AGAIN,
      tip = spot(s, x, y, far, 87.8 + 0.15 * r),
      to = to_(hash(j * 1.7)),
      dir = unit(less(tip, to)),
      way = Math.hypot(...less(tip, to)),
      long = 430;
    const flies = (q) => {
        const u = (q - last) / 0.9;
        return s < z0 || u < 0 || u >= 1
          ? null
          : {
              tip: add(to, mul(dir, way * (1 - u))),
              end: add(to, mul(dir, way * (1 - u) + long)),
              s: 3.6,
              c: JADES[r],
            };
      },
      p = flies(s);
    if (p) D.S.push({ ...p, was: (m) => flies(before(s, m)) });

    const next = s < z0 ? z0 : last + AGAIN,
      there_ = s < z0 ? 1 : E.outs(norm(s, last + 1.3, last + 2.2));
    if (there_ > 0 && next < HUSH + 3) {
      const b = 26 * norm(s, next - 1.2, next) + 5 * Math.sin(s * 1.1 + j);
      D.S.push({
        tip: add(tip, mul(dir, b + long * 0.5 * (1 - there_))),
        end: add(tip, mul(dir, b + long * (0.5 + 0.5 * there_))),
        s: 3.6,
        c: JADES[r],
        white: there_ < 1 ? 1 : 0,
      });
    }
  }
  if (s > ALL - 0.4 && s < HUSH)
    for (let j = 0; j < RAIN; j++) {
      const P = 2.5,
        q0 = (s - ALL) / P + j / RAIN,
        k = Math.floor(q0),
        a = ((226 + 40 * (hash(j * 3.7 + k * 1.3) - 0.5)) * Math.PI) / 180,
        dir = unit([Math.cos(a), 0.9 * Math.sin(a), 0.25 + 0.9 * hash(j * 2.3 + k)]),
        to = to_(hash(j * 1.9 + k)),
        at = (q) => {
          const u = (q - ALL) / P + j / RAIN - k,
            land = 0.55;
          if (u < 0 || u > land || (k + (land - j / RAIN)) * P + ALL < ALL + 0.2) return null;
          const w = 1 - u / land;
          return {
            tip: add(to, mul(dir, 1650 * w - 26)),
            end: add(to, mul(dir, 1650 * w + 380)),
            s: 3.4 * (1 + 0.5 * g),
          };
        },
        p = at(s);
      if (!p) {
        const u = q0 - k;
        if (u > 0.55 && u < 0.72 && j % 6 === 0)
          D.I.push({
            at: add(to, [0, 0, 40]),
            r: 50,
            age: (u - 0.55) * P * SIX,
            c: INKS[2][0],
            dot: 4,
            rays: 8,
            turn: hash(j + k),
            seed: j,
          });
        continue;
      }
      D.S.push({ ...p, was: (m) => at(before(s, m)) });
    }
};

export const SPIDER = [1004, 138, 1800, 8.2];
const ENDS = [
    [694, -60],
    [790, -84],
    [898, -96],
    [1022, -96],
    [1160, -84],
    [1310, -30],
    [1400, 74],
    [1420, 196],
  ],
  OVER = 900,
  ROUND = [0.09, 0.17, 0.27, 0.39, 0.53, 0.7, 0.88],
  silkOf = (D, s, d) => {
    const g = force(1, s),
      there_ = E.outs(norm(s, 86.2, 89.4)),
      A = meets(s, 150, -110, -20),
      ends = ENDS.map(([x, y]) => add(mid(s), less(W(x, y, OVER), CENTER))),
      at = (i, f) => mix3(A, ends[i], f),
      pull = 1 + 0.5 * (g - 1),
      n = ENDS.length;
    for (let i = 0; i < n; i++) {
      D.L.push({
        a: ends[i],
        b: A,
        w: 3,
        fine: i % 3 ? 1.7 : 2.4,
        c: SILK,
        lit: pull,
        seed: 300 + i,
        to: there_,
        u: [0, 12],
      });
      if (i < n - 1)
        ROUND.forEach((f, j) => {
          const z = 87.6 + 0.22 * (6 - j),
            k = norm(s, z, z + 0.9);
          if (k <= 0) return;
          const a = at(i, f),
            b = at(i + 1, f),
            m = mix3(mix3(a, b, 0.5), A, 0.05),
            o = { w: 2, fine: lerp(0.9, 2.2, f), c: SILK, lit: pull, seed: 320 + 7 * i + j };
          D.L.push({ a, b: m, ...o, to: clamp(2 * k) }, { a: m, b, ...o, to: clamp(2 * k - 1) });
        });
    }
    const tug = SWELLS.reduce((a, z) => a + (s >= z ? kick(past(s, z), 0.18, 0.5) : 0), 0) + struck(1, s),
      p = spot(s, SPIDER[0] + 16 * tug, SPIDER[1] - 12 * tug + 4 * Math.sin(0.8 * s), SPIDER[2], 88.4);
    D.F.push(
      put('spider', 'sweet', p, SPIDER[3], 2.35 + 0.07 * Math.sin(0.9 * s) - 0.1 * tug, {
        flash: s >= ALL && past(s, ALL) < DRAWING ? 1 : 0,
      }),
    );
    for (let m = 0; m < 6; m++) {
      const i = [1, 2, 4, 5, 6, 3][m],
        f = clamp([0.62, 0.3, 0.46, 0.66, 0.36, 0.2][m] + 0.05 * Math.sin(0.35 * s + 2.1 * m)),
        a = at(i, f),
        b = at(i, f + 0.05);
      if (there_ < 1 - f) continue;
      D.F.push(
        put(
          'spider',
          'sweet',
          add(a, [0, 0, 6]),
          2.6,
          Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 + 0.16 * Math.sin(s * 5 + m),
          f < 0.4 ? { bri: 0.7 } : {},
        ),
      );
    }

    const shot = E.out(norm(s, ALL - 0.5, ALL + 0.1));
    if (shot > 0)
      for (let j = 0; j < 5; j++) {
        const b = meets(s, [172, 172, 120, 60, 172][j], [-96, -40, -124, -126, 20][j], 66),
          c = meets(s, [-20, 60, 172, 172, 90][j], [-126, -124, -10, 60, -124][j], 68),
          sway = 7 * Math.sin(s * 5 + 2 * j) * (live(s) ? 1 : 0.2);
        D.L.push({
          a: p,
          b: add(b, [0, sway * 0.3, 0]),
          w: 3,
          fine: 2.6 * Math.min(1.6, g),
          c: SILK,
          lit: 0.9 + 0.8 * (g - 1) + (hash(Math.floor(s * 3) + j) > 0.6 ? 0.3 : 0),
          seed: 360 + j,
          to: shot,
          u: [0, 6],
        });
        if (shot >= 1) D.L.push({ a: b, b: c, w: 3, fine: 2.4, c: SILK, lit: 1.1, seed: 370 + j });
      }
  };

export const FLEET = [
    [1186, 158, 1500],
    [1062, 196, 2150],
    [962, 222, 3150],
    [886, 242, 4700],
    [1194, 500, 1500],
    [1066, 462, 2150],
    [964, 432, 3150],
    [886, 410, 4700],
  ],
  ARM = [1246, 330, 1540, 2.6],
  GUNS = 3.7;
const gunsOf = (D, s, d) => {
  const g = force(3, s),
    v = past(s, ALL),
    loads = norm(s, LOADS, ALL),
    fire = live(s),
    wall = meets(s, 178, 8, -10);
  FLEET.forEach(([x, y, far], i) => {
    const at0 = spot(s, x, y + 5 * Math.sin(0.8 * s + 1.3 * i), far, 87.4 + 0.15 * (i % 4)),
      behind = far > 4000,
      to = meets(s, behind ? 130 : 176, (i < 4 ? -1 : 1) * [92, 78, 96, 100][i % 4], behind ? -80 : 0),
      dir = unit(less(to, at0)),
      beat = ((s - ALL) / 1.5 + i * 0.375) % 1,
      w = beat * 1.5 * SIX,
      own = fire && beat < 0.55,
      b = {
        k: 'funnel',
        at: add(at0, mul(dir, fire ? -26 * Math.exp(-w / 0.05) : 0)),
        q: stand(dir, [0, -1, 0], (i < 4 ? 1 : -1) * 20),
        s: GUNS,
        to: [0, 0, 0],
        white: v >= 0 && v < DRAWING ? 1 : 0,
        heat: own ? 1.7 : 1.1,
      };
    D.G.push(b);
    if (own) {
      const k = (13 + 12 * Math.exp(-w / 0.03)) * g * (1 - norm(beat, 0.32, 0.55));
      if (k > 1.5)
        D.A.push({
          a: on(b, [31, 0, 0]),
          b: to,
          w: [k * 0.85, k],
          white: w < 1 / 60 - 1e-4 ? 1 : 0.12,
          c: i % 2 ? GOLD : PINK,
          c2: i % 2 ? PINK : GOLD,
          dot: 4,
          run: 900,
        });
    }
  });
  const at = spot(s, ARM[0] + (v > 0 ? 34 * kick(v, 0.2, 0.5) : 0) + 22 * struck(3, s), ARM[1], ARM[2], 88),
    dir = unit(less(wall, at)),
    arm = { at, q: stand(dir, [0, -1, 0], 0), s: ARM[3] },
    m = on(arm, MOUTH);
  D.G.push(
    ...cannon(arm, {
      slide: fire ? 9 : 0,
      open: 34 * E.outs(norm(s, 88.6, 90)),
      spin: 60 * loads * loads,
      charge: 15,
      heat: fire ? 1.8 : 0.6 + 1.2 * loads,
      to: [0, 0, 0],
    }),
  );
  if (fire) {
    const w = 50 * g * (1 + 0.04 * (d % 2));
    D.A.push({
      a: m,
      b: wall,
      w: [w * 0.95, w * 1.05],
      white: v < 1 / 60 - 1e-4 ? 1 : 0.1,
      c: PINK,
      c2: GOLD,
      dot: 5,
      run: 1100,
      to: clamp(v / 0.05 + 0.2),
    });
    splash(D, s, d, add(wall, [10, 0, 60]), PINK, 118, 3, 3);
  } else if (s < ALL && loads > 0)
    for (let i = 0; i < 16; i++) {
      const h = (k) => hash(i * 4.7 + k * 2.3 + 9),
        u = (s * 1.1 + h(1)) % 1,
        a = 6.283 * h(2),
        r = (110 + 150 * h(3)) * (1 - u);
      D.F.push({
        k: 'dot',
        x: m[0] - 20 + 0.5 * r * Math.cos(a),
        y: m[1] + r * Math.sin(a),
        z: m[2] + 20,
        s: (u < 0.6 ? 11 : 6) * loads,
        c: i % 3 ? PINK : GOLD,
      });
    }
};

const ROWS = [
    [5200, 0.26],
    [4100, 0.34],
    [3250, 0.44],
    [2600, 0.56],
    [2080, 0.7],
    [1680, 0.86],
    [1360, 1],
    [1110, 1],
  ],
  STEP = 72,
  FIELD = ROWS.flatMap(([far, light], r) =>
    Array.from({ length: Math.ceil((690 * K(far) - WAY) / STEP) }, (_, i) => ({
      far,
      r,
      i,
      x: WAY + STEP * (i + 0.5 * (r % 2) + 0.36 * (hash(i * 2.3 + r * 7.1) - 0.5)),
      light,
      lean: 34 * (hash(i * 4.9 + r * 3.3) - 0.5),
    })),
  ).filter((o) => hash(o.i * 6.7 + o.r * 2.9) > 0.1),
  NIGHT = [0.16, 0.14, 0.34];

const topOf = (o, s) => [
  640 + (o.x + o.lean) / K(o.far),
  ground(o.far) -
    ((62 + 96 * norm(o.x, WAY, WAY + 1100)) *
      (0.62 + 0.38 * Math.sin(o.x / 170 + 0.95 * s - 0.9 * o.r)) *
      (1 + 0.3 * (force(4, s) - 1)) +
      26 * hash(o.i * 3 + o.r)) /
      K(o.far),
];

export const NINE = FIELD.filter((o) => o.r > 2 && o.r < 7 && o.i % 2 === 1)
  .slice(0, 9)
  .map((o) => [...topOf(o, CUT), o.far]);
const field = (D, s) => {
  const hit = s >= ALL && past(s, ALL) < DRAWING ? 1 : 0;
  for (const o of FIELD) {
    const up = E.outs(norm(s, 85.2 + 0.18 * (7 - o.r), 87.6 + 0.2 * (7 - o.r) + hash(o.i * 1.3 + o.r))),
      [x, y] = topOf(o, s),
      low = (420 * (1 - up)) / K(o.far) ** 0.5;
    if (up <= 0) continue;
    D.B.push({
      a: spot(s, x, y + low, o.far, FROM + 0.2),
      b: spot(s, x - o.lean / K(o.far), ground(o.far) + 60 / K(o.far) + low, o.far, FROM + 0.2),
      s: 3.8,
      c: mix3(NIGHT, (o.i + 2 * o.r) % 5 === 1 ? BLUE : BONE, o.light),
      flash: hit,
    });
  }
  if (s > ALL - 0.6 && s < HUSH)
    for (let j = 0; j < 9; j++) {
      const P = 2.4,
        q = (s - ALL + 0.6) / P + j / 9,
        k = Math.floor(q),
        u = q - k,
        h = hash(j * 5.3 + k * 1.7);
      if (u > 0.55 || (k - j / 9) * P < -0.05) continue;
      const w = u / 0.55,
        from = FIELD[Math.floor(FIELD.length * hash(j * 2.9 + k * 3.7) * 0.999)],
        A = spot(s, ...topOf(from, s), from.far, FROM + 0.2),
        T = meets(s, 176 - 60 * h, 128, 10),
        p = mix3(A, T, w ** 1.25),
        dir = unit(less(T, A));
      D.B.push({ a: p, b: add(p, mul(dir, -230)), s: 3.6 * (1 + 0.4 * struck(4, s)), c: (j + k) % 2 ? BLUE : BONE });
      if (w > 0.94)
        D.I.push({
          at: add(T, [0, 0, 50]),
          r: 54 * Math.sqrt(force(4, s)),
          age: 0.01 + (w - 0.94) * 0.5,
          c: INKS[4][0],
          dot: 4,
          rays: 9,
          turn: h,
          seed: j + 50,
        });
    }
};

const SEA = [
    { far: 4300, dot: 5.6, tall: 25 },
    { far: 3000, dot: 5.0, tall: 27 },
    { far: 2150, dot: 4.5, tall: 28 },
    { far: 1560, dot: 4.1, tall: 29 },
    { far: 1120, dot: 3.8, tall: 29 },
  ],
  SHORE = 4200;

export const groundAt = (s) => {
  if (!there(s)) return null;
  const c = mid(s);
  return {
    x: c[0] - SHORE,
    y: c[1] + HIGH + 63,
    z: c[2] - 2900,
    w: SHORE - WAY + 70,
    deep: 5400,
    dot: 5,
    clock: s * SIX * 1.35,
    seed: 4,
    back: 620 * (1 - E.outs(norm(s, 85, 88.4))),
  };
};
export const seaAt = (k, s) => {
  if (!there(s)) return null;
  const o = SEA[k],
    up = E.outs(norm(s, 85.4 + 0.2 * k, 88.2 + 0.2 * k)),
    g = force(0, s),
    m = K(o.far),
    left = -60,
    right = 640 - edge(o.far) + 50 / m,
    w = right - left,
    p = spot(s, (left + right) / 2, ground(o.far) + (6 * o.dot) / m, o.far, FROM + 0.2);
  return {
    x: p[0],
    y: p[1],
    z: p[2],
    w: w * m,
    h: 300 * m,
    dot: o.dot,
    clock: s * SIX * 1.35 + 3 * k,
    tall: o.tall * (live(s) ? Math.min(1.5, g) : 0.55 + 0.25 * norm(s, LOADS, ALL)),
    seed: 9 + 5 * k,
    from: 0,
    spread: up,
    left: 1,
    far: k < 2,
    tilt: 0.001,
  };
};

export const FIRES = [
  [96, 590, 1300],
  [196, 548, 1700],
  [330, 500, 2500],
  [430, 470, 3700],
];
const flamesOf = (D, s, d) => {
  const on_ = norm(s, ALL - 0.2, ALL + 0.5) * (1 - norm(s, 107.4, 109));
  if (on_ <= 0 || s >= HUSH) return;
  const g = force(0, s);
  for (let j = 0; j < 3; j++) {
    const A = spot(
        s,
        ...[
          [40, 640, 1500],
          [190, 580, 2300],
          [330, 510, 3400],
        ][j],
        FROM + 0.2,
      ),
      T = meets(s, -172 + 34 * j, 112 + 8 * j, 30),
      n = Array.from({ length: 25 }, (_, i) => {
        const f = 1 - (i / 24) * on_,
          c = mix3(A, T, f),
          b = Math.sin(Math.PI * f);
        return [
          c[0] + 14 * Math.sin(9 * f - 1.9 * s + 2 * j) * b,
          c[1] - (70 - 34 * j) * b + 12 * Math.sin(7 * f - 1.6 * s + j) * b,
          c[2],
        ];
      });
    D.T.push({
      way: n,
      w: (46 - 6 * j) * g * on_,
      c: 0,
      run: (d / 15) * -9,
      long: 6 + j,
      seed: 60 + j,
      white: 0.6,
      dot: 3,
    });
  }
  splash(D, s, d, meets(s, -150, 118, 60), INKS[0][0], 80, 5, 0);
};

const AIR = Array.from({ length: 210 }, (_, i) => {
  const h = (k) => hash(i * 5.31 + k * 1.77 + 70),
    a = 6.283 * h(1);
  return {
    a,
    r: 260 + 900 * h(2) ** 0.8,
    z: lerp(1500, -3200, h(3)),
    who: [3, 4, 0, 0, 5, 2, 1, 3][Math.floor((a / 6.2832) * 8)],
    big: h(4) < 0.2 ? 2 : 1,
    T: 9 + 9 * h(5),
    u: h(6),
  };
});
const air = (D, s, l) => {
  const up = norm(s, 86, 89),
    c = mid(s);
  if (up <= 0) return;
  for (const q of AIR) {
    const u = (s / q.T + q.u) % 1,
      r = q.r * (1 - 0.75 * E.in(u)),
      p = [c[0] + r * Math.cos(q.a + 0.02 * s), c[1] + 0.8 * r * Math.sin(q.a + 0.02 * s), c[2] + q.z];
    if (l.eye[2] - p[2] < 420) continue;
    D.F.push({
      k: 'dot',
      x: p[0],
      y: p[1],
      z: p[2],
      s: 4.2 * q.big * up * Math.min(1, 6 * u, 5 * (1 - u)),
      c: INKS[q.who][q.big > 1 ? 1 : 0],
    });
  }
  for (const [z, k, big] of [[ALL, 6, 1], [ALL + 0.7, 5, 1], ...SWELLS.map((q, i) => [q, [5, 3, 0, 2, 6][i], 0.8])]) {
    const v = past(s, z),
      T = 0.62;
    if (v < 0 || v >= T || s >= HUSH) continue;
    const e = E.out(v / T);
    D.R.push({
      at: [c[0], c[1] + HIGH + 63, c[2]],
      out: [0, 1, 0.0001],
      r: 240 + 2100 * big * e,
      w: 10 + 26 * (1 - e),
      gone: clamp((v - 0.22) / (T - 0.22)),
      c: INKS[k][0],
      seed: 90 + z,
    });
  }
};

export const GIVES = [
  [262, 540, 2300],
  [1004, 138, 1800],
  [352, 90, 2300],
  [1000, 330, 2000],
  [1010, 500, 2100],
  [300, 330, 2000],
];

export const comes = (i, s, l) => {
  const [, when, who] = U.PETALS.find((q) => q[0] === i);
  if (s < when - 3) return null;
  const p = petal(i, s, l, U.heart, U.spin(s));
  if (s >= when || !p) return p && { ...p, white: Math.max(p.white || 0, s < when + 0.4 ? 1 : 0) };
  const u = norm(s, when - 3, when),
    k = E.io(u),
    A = spot(s, ...GIVES[who], FROM + 0.2),
    c = mix3(A, p.at, k),
    side = A[0] > p.at[0] ? 1 : -1;
  return {
    ...p,
    at: [c[0] + side * 60 * Math.sin(Math.PI * k), c[1] - 50 * Math.sin(Math.PI * k), c[2]],
    k: p.k * lerp(3.0, 1, k) * E.outs(norm(u, 0, 0.12)),
    white: u < 0.15 ? 1 : 0,
  };
};

export const SHEDS = Array.from({ length: 44 }, (_, i) => {
  const a = 2.4 * i,
    z = ALL + 0.3 + 0.55 * i,
    C = mid(z);
  return {
    z,
    at: add(C, [180 * Math.cos(a), 130 * Math.sin(a) * (Math.sin(a) > 0 ? 0.7 : 1), 40]),
    by: [900 * Math.cos(a), 700 * Math.sin(a) - 500, 300],
    who: [3, 4, 0, 5, 2, 1][Math.floor(((((a / 6.2832) % 1) + 1) % 1) * 6)],
    seed: 1200 + i,
  };
}).filter((q) => q.z < HUSH - 0.5);
export const wide = (D, s, d, l) => {
  if (!there(s)) return;
  dragons(D, s, d);
  spearsOf(D, s);
  silkOf(D, s, d);
  gunsOf(D, s, d);
  field(D, s);
  flamesOf(D, s, d);
  air(D, s, l);
};
