import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { stand } from '../ui/vox3.js';
import { SEAT, LONG, NEON, PART, spot, nose, bones } from '../ui/trident.js';
import { BONES } from '../data/tridentshape.js';
import { qmul, qz } from '../ui/voxel.js';
import { where, back, seated } from '../ui/lone.js';
import * as L from './lend.js';
import { F, RAD, mix3, add, seen } from './end.js';
export { SEAT, LONG, NEON, spot, nose };

export const START = 298,
  END = 96,
  when = (s) => bar(START, s),
  since = (t) => (t - bar(START)) / SIX,
  { less, unit, through } = L,
  past = (s, z) => (s - z) * SIX;
const mul = (a, k) => a.map((v) => v * k),
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  each = (K) => {
    const f = K[0].slice(1).map((_, i) => through(K.map((k) => [k[0], k[i + 1]])));
    return (s) => f.map((g) => g(s));
  },
  logs = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));

export const SNAP = 0.1 / SIX,
  DRAWN = SNAP / 3;

export const BOOMS = [6, 10, 18, 22, 32, 38, 46, 52, 56, 65, 70];

export const SHIELDS = [
  [14, 'ERROR'],
  [20, 'NO!'],
  [26, 'STOP'],
  [28, 'ERROR'],
  [34, 'NO!'],
  [36, 'STOP'],
  [42, 'ERROR'],
  [44, 'NO!'],
  [50, 'STOP'],
  [54, 'ERROR'],
  [58, 'NO!'],
  [62, 'STOP', 2.4],
];

export const SWING = [60.6, 72],
  swings = (s) => E.io(norm(s, ...SWING));

export const CHECKS = 70,
  STANDS = 71.9,
  SPURTS = 74.3,
  TOUCHES = 75.155,
  THROUGH = 76,
  GOES = 76.43,
  OUT = 78,
  OPENS = [80, 84, 86, 92, 94],
  JERKS = [OUT, ...OPENS],
  WHITE_ = 96;

const B0 = L.tri(L.END),
  S0 = L.setAt(L.END),
  L0 = { ...L.lens(L.END), f: F },
  T0 = where(S0, [0, 0, 0]),
  A0 = B0.at,
  D0 = nose(B0),
  FAR0 = dot3(less(T0, A0), D0),
  OFF0 = T0.map((v, i) => v - A0[i] - D0[i] * FAR0),
  DOT2 = 8;
export const DOT = B0.s,
  FLIES = D0,
  FLIES2 = unit([-0.7, -0.33, -0.64]);
const ANGLE = Math.acos(dot3(D0, FLIES2)),
  HEAD2 = (LONG - SEAT) * DOT2,
  DEEP2 = (LONG - 173.5) * DOT2;
export const axis = (s) => {
    const u = swings(s);
    return u <= 0
      ? D0
      : u >= 1
        ? FLIES2
        : unit(D0.map((v, i) => v * Math.sin((1 - u) * ANGLE) + FLIES2[i] * Math.sin(u * ANGLE)));
  },
  dots = (s) => DOT * (DOT2 / DOT) ** swings(s);

const spurt = (s) => norm(s, SPURTS, TOUCHES),
  CLOSE = 204;
export const chased = through([
    [0, FAR0 - (LONG - SEAT) * DOT],
    [SNAP, FAR0 - (LONG - SEAT) * DOT],
    [4, 0.7 * FAR0],
    [6.5, 0.4 * FAR0],
    [9, 0.22 * FAR0],
    [13, 4500],
    [18, 2800],
    [26, 1800],
    [36, 1180],
    [46, 790],
    [54, 500],
    [60, 292],
    [66, 226],
    [CHECKS, CLOSE],
    [99, CLOSE],
  ]),
  fled = (s) => CLOSE + SPEED * (s - CHECKS) - (air(s) - air(CHECKS)),
  gap = (s) =>
    s < CHECKS
      ? chased(s)
      : s < SPURTS
        ? fled(s)
        : s < TOUCHES
          ? fled(SPURTS) * (1 - spurt(s) ** 1.6)
          : -110 * norm(s, TOUCHES, 77.2);

const large = (s) => clamp((gap(s) + 660) / 1500, 0.35, 5.6);

const sways = (s) => {
  const w = E.io(norm(s, 3, 11)) * (1 - 0.4 * norm(s, 40, 58)) * (1 - E.io(norm(s, 60, 71))) * large(s);
  return [
    w * (96 * Math.sin(s * 0.47 + 0.4) + 34 * Math.sin(s * 1.13)),
    w * (62 * Math.sin(s * 0.39 + 2) + 22 * Math.sin(s * 0.97 + 1)),
    0,
  ];
};

const HELD = add(A0, mul(FLIES2, HEAD2)),
  nth = (s) => clamp(Math.floor(((s - TOUCHES) / (THROUGH - TOUCHES)) * 4 + 1e-3), 0, 3),
  DEEPER = [12, 84, 160, 240],
  GIVES = [0, 12, 30, 54],
  PRESSED = [-0.06, -0.1, -0.14, -0.19],
  CARRIED = 1700;

export const onWay = (x) => add(HELD, mul(FLIES2, x)),
  thrown = (s) =>
    s < TOUCHES
      ? 0
      : s < THROUGH
        ? GIVES[nth(s)]
        : GIVES[3] + CARRIED * (1 - Math.exp(-Math.max(0, past(s, GOES)) / 0.085)) + 5 * (s - THROUGH);
const middle = (s) => {
  if (s >= TOUCHES) return add(HELD, mul(FLIES2, thrown(s)));
  const w = 1 - E.io(norm(s, SNAP, 6)),
    v = sways(s),
    j = E.outs(norm(s, SNAP, 3.2)) * (1 - E.io(norm(s, 4.6, 9))) * large(s),
    a = axis(s),
    far = gap(s) + (LONG - SEAT) * dots(s);
  return A0.map((x, i) => x + a[i] * far + OFF0[i] * w + v[i] + [-190, -300, 0][i] * j);
};
const him = (s) => {
  const n = Math.floor(s * SIX * 60 + 1e-4),
    h = (k) => hash(n * 1.9 + k) - 0.5,
    T = middle(s);
  if (s >= TOUCHES) {
    let rx = -13,
      ry = 35,
      rz = 7,
      k = PRESSED[nth(s)],
      own = 0;
    if (s >= THROUGH) {
      const v = past(s, THROUGH),
        e = E.outs(norm(s, THROUGH, THROUGH + 1.2));
      rx += -7 * e + 11 * kick(v, 0.24, 0.3);
      ry += -33 * e - 13 * kick(v, 0.22, 0.3);
      rz += 6 * e + 13 * kick(v, 0.26, 0.28);
      k = 0.32 * Math.exp(-v / 0.055);
      own =
        26 * Math.exp(-v / 0.09) +
        3 * JERKS.reduce((o, z) => o + (s >= z ? Math.exp(-past(s, z) / 0.07) : 0), 0) +
        5 * norm(s, 88, 96);
    }
    return seated([T[0] + own * h(1), T[1] + own * h(2), T[2]], {
      rx,
      ry,
      rz: rz + 0.2 * own * h(3),
      s: 1,
      along: 27,
      k,
    });
  }
  const own = E.io(norm(s, SNAP, 7)),
    u = swings(s),
    q = large(s),
    calm = 1 - norm(s, 70, TOUCHES),
    m = s < SNAP ? 0 : 6 + 10 * norm(s, 8, 74),
    k = Math.max(1, q);
  let rx = lerp(S0.rx, lerp(9 + 5 * Math.sin(s * 0.61), -13 + 3 * calm * Math.sin(s * 0.7), u), own),
    ry = lerp(S0.ry, lerp(-7 * Math.sin(s * 0.47 + 0.9), 35, u), own),
    rz = lerp(S0.rz, lerp(8 * Math.sin(s * 0.43 + 1.4), 7 + 3 * calm * Math.sin(s * 0.5), u), own),
    x = 0,
    y = 0;
  for (const [i, [z]] of SHIELDS.entries()) {
    const v = past(s, z);
    if (v < 0 || v > 1.2) continue;
    const a = kick(v, 0.26, 0.35) * (1 - u);
    rz += (i % 2 ? 16 : -16) * a;
    rx += 9 * a;
    x += (i % 2 ? 26 : -26) * a * q;
    y -= 20 * a * q;
  }
  {
    const v = past(s, SNAP);
    if (v > 0 && v < 1.5) {
      rx += 22 * kick(v, 0.5, 0.35);
      rz -= 12 * kick(v, 0.44, 0.3);
    }
  }
  return seated([T[0] + x + k * m * h(1), T[1] + y + k * m * h(2), T[2]], {
    rx,
    ry,
    rz: rz + 0.3 * m * h(3),
    s: 1,
    along: S0.along,
    k: S0.k * (1 - norm(s, SNAP, 2.2)),
  });
};
export const setAt = (s) => (s < 0 ? L.setAt(L.END + s) : him(s)),
  poseAt = (t) => {
    const s = since(t);
    return s < 0 ? L.poseAt(t) : him(s);
  },
  tube = (s) => where(setAt(s), [0, 0, 0]);

export const wind = (t) => {
  const s = since(t);
  if (s < 0) return [0, 0, 0];
  if (s < TOUCHES) {
    const u = swings(s),
      a = mul(axis(s), -lerp(7000, 5200, u) * norm(s, SNAP, 5));
    return [a[0] + (1 - u) * 600 * Math.sin(t * 23), a[1] + (1 - u) * (-900 + 500 * Math.sin(t * 31)), a[2]];
  }
  return s < THROUGH ? [0, 0, 0] : mul(FLIES2, 9000 * Math.exp(-past(s, THROUGH) / 0.1));
};

const TURN = 62,
  spins = (s) => -34 + 360 * (0.115 * (s - SNAP) + 1.5 * E.out(norm(s, SNAP, 8))),
  [R0, RV, RX] = [spins(TURN), 360 * 0.115, STANDS - TURN],
  R1 = 24 + 180 * Math.round((R0 + 0.6 * RV * RX - 24) / 180),
  rolls = (s) => {
    if (s < SNAP) return -34;
    if (s < TURN) return spins(s);
    if (s >= TOUCHES) return 24;
    const u = norm(s, TURN, STANDS),
      a = u * u,
      b = a * u;
    return (
      (2 * b - 3 * a + 1) * R0 +
      (b - 2 * a + u) * RX * RV +
      (3 * a - 2 * b) * R1 -
      5 * E.soft(norm(s, STANDS, SPURTS)) * (1 - spurt(s)) +
      (Math.ceil((R1 - 24) / 360 + 0.25) * 360 + 24 - R1) * spurt(s) ** 1.2
    );
  };

export const deep = (s) =>
  s < TOUCHES ? -gap(s) : s < THROUGH ? DEEPER[nth(s)] : DEEP2 + 58 * Math.exp(-past(s, THROUGH) / 0.07);

const trembles = (s) => {
  if (s < THROUGH) return [0, 0];
  const v = past(s, THROUGH),
    a = 4.6 * kick(v, 0.066, 0.075),
    b = JERKS.reduce((o, z) => o + (s > z ? (z === OUT ? 2.8 : 1.5) * kick(past(s, z), 0.06, 0.09) : 0), 0);
  return [a + b, 0.55 * (4.6 * kick(v, 0.079, 0.08) + b)];
};
export const tri = (s) => {
  if (s < 0) return L.tri(L.END + s);
  const T = middle(s),
    n = Math.floor(s * SIX * 60 + 1e-4);
  if (s < TOUCHES) {
    const to = unit(less(T, A0)),
      dir = unit(mix3(D0, to, E.io(norm(s, SNAP, 6)))),
      m = s < SNAP ? 0 : lerp(1.5, 2.2, swings(s)) * lerp(1, 0.35, norm(s, CHECKS, STANDS));
    return {
      at: A0.map((x, i) => x + m * (hash(n * 1.3 + 7 * i) - 0.5)),
      q: stand(dir, [0, -1, 0], rolls(s)),
      s: dots(s),
    };
  }
  const [a, b] = trembles(s),
    q = qmul(
      qmul(qz(a), [Math.sin((b * RAD) / 2) * 0.43, -Math.sin((b * RAD) / 2) * 0.9, 0, Math.cos((b * RAD) / 2)]),
      stand(FLIES2, [0, -1, 0], 24),
    ),
    dir = nose({ q }),
    u = deep(s) - HEAD2;
  return { at: T.map((x, i) => x + dir[i] * u), q, s: DOT2 };
};

export const PIERCES = (() => {
  const s = END - 0.01,
    o = { ...setAt(s), k: 0 },
    hue = (x) => {
      const g = clamp((LONG - x) / PART - 0.5, 0, 5.999),
        i = Math.floor(g);
      return mix3(NEON[i], NEON[i + 1], g - i);
    },
    off = (p) =>
      Math.hypot(
        ...[
          [-142, 203],
          [-127, 127],
          [-236, 0],
        ].map(([a, b], i) => Math.max(a - p[i], p[i] - b, 0)),
      );
  return bones(tri(s))
    .map(([a, b, r, w], i) => [
      back(o, a),
      back(o, b),
      r,
      w,
      ...(BONES[i] ? [hue(BONES[i][0]), hue(BONES[i][3])] : [hue(SEAT), hue(SEAT)]),
    ])
    .filter(([a, b]) => [0, 0.25, 0.5, 0.75, 1].some((u) => off(mix3(a, b, u)) < 70));
})();

const still = (s) => ({ at: add(middle(s), mul(FLIES2, deep(s) - HEAD2)), q: stand(FLIES2, [0, -1, 0], 24), s: DOT2 });

const lag = (s) => (s < DRAWN ? 0 : s < 2 * DRAWN ? 150 : s < SNAP ? 620 : s >= 7.9 ? 0 : air(s) - WENT(s));
const FASTEST = 880,
  SPEED = 300;

export const pace = (s) =>
  s < CHECKS
    ? 1
    : s < SPURTS
      ? lerp(1, -0.1, E.soft(norm(s, CHECKS, STANDS)))
      : s < THROUGH
        ? 5
        : 5 * Math.exp(-Math.max(0, s - GOES) / 1.08);
const AIR = (() => {
  const o = [1250];
  for (let i = 1; i <= 7600; i++) {
    const s = SNAP + 0.01 * i;
    o.push(o[i - 1] + 0.01 * lerp(FASTEST, SPEED, E.io(norm(s, 3, 6))) * pace(s));
  }
  return o;
})();

export const air = (s) => {
    if (s < SNAP) return lag(s);
    const x = clamp((Math.min(s, TOUCHES) - SNAP) * 100, 0, AIR.length - 1.001),
      i = Math.floor(x);
    return lerp(AIR[i], AIR[i + 1], x - i) + (s < THROUGH ? 0 : 220 * (1 - Math.exp(-(s - THROUGH) / 0.35)));
  },
  blows = (s) => (s < THROUGH ? clamp(Math.abs(pace(s)) * (s < SPURTS ? 1 : 0.68), 0.055, 3.4) : 0.72 * pace(s)),
  VAIR = SPEED / SIX;

const WENT = through([
  [SNAP, 0],
  [2.3, 0],
  [3.2, 130],
  [4.2, 850],
  [5.3, 2150],
  [6.5, 3780],
  [7.9, air(7.9)],
  [9, air(9)],
  [10, air(10)],
]);

const both = (T, [X, Y], P, [X2, Y2], d, roll, f) => {
  const k = f / (d - T[2]),
    m = f / (d - P[2]),
    c = Math.cos(roll * RAD),
    n = Math.sin(roll * RAD),
    x = X - X2,
    y = Y - Y2,
    e = [(T[0] * k - P[0] * m - (x * c - y * n)) / (k - m), (T[1] * k - P[1] * m - (x * n + y * c)) / (k - m), d],
    a = (T[0] - e[0]) * k,
    b = (T[1] - e[1]) * k;
  return {
    eye: e,
    sh: [X - 640 - a * c - b * n, Y - 360 + a * n - b * c],
    roll,
    f,
    fov: (2 * Math.atan(360 / f)) / RAD,
    focus: d - P[2],
  };
};
const blend = (a, b, u) => {
  const f = logs(a.f, b.f, u);
  return {
    eye: mix3(a.eye, b.eye, u),
    sh: mix3(a.sh, b.sh, u),
    roll: lerp(a.roll, b.roll, u),
    f,
    fov: (2 * Math.atan(360 / f)) / RAD,
    focus: lerp(a.focus, b.focus, u),
  };
};

const CHASE = each([
  [7.9, 560, 560, 236, 806, 506, -12, 700],
  [12, 480, 604, 228, 772, 484, -6, 700],
  [20, 400, 712, 232, 560, 506, 10, 680],
  [28, 340, 556, 228, 744, 474, -8, 680],
  [36, 280, 656, 224, 566, 474, 7, 700],
  [44, 232, 606, 238, 694, 446, -4, 720],
  [52, 214, 590, 246, 700, 440, -5, 730],
  [58, 205, 640, 250, 650, 436, 5, 740],
  [63, 200, 616, 246, 676, 434, 0, 745],
  [76, 200, 616, 246, 676, 434, 0, 745],
]);

const ALONG = each([
    [60, 1120, 372, 250, 946, 550, -5, F],
    [CHECKS, 990, 392, 254, 956, 558, -1, F],
    [STANDS, 575, 316, 204, 1036, 612, 3, 1100],
    [73.4, 505, 296, 192, 1066, 634, 4, 1000],
    [SPURTS, 455, 280, 184, 1118, 672, 6, 940],
  ]),
  STRIKES = [980, 402, 252, 940, 548, 7, F],
  along = (s) => {
    const b = ALONG(s),
      u = spurt(s) ** 1.25;
    return u > 0 ? b.map((v, i) => (i === 0 || i === 6 ? logs(v, STRIKES[i], u) : lerp(v, STRIKES[i], u))) : b;
  };
const flying = (s) => {
  const u = swings(s),
    a = CHASE(s),
    b = along(s),
    v = [1, 2, 3, 4, 5].map((i) => lerp(a[i], b[i], u));
  return both(
    middle(s),
    [v[0], v[1]],
    A0,
    [v[2], v[3]],
    A0[2] + logs(a[0], b[0], u),
    v[4] - 7 * Math.sin(Math.PI * u),
    logs(a[6], b[6], u),
  );
};

const STRUCK = flying(TOUCHES),
  STRUCKS = [0, 0.08, 0.16, 0.25].map((k) => ({ ...STRUCK, eye: mix3(STRUCK.eye, HELD, k) }));

const sees = (T, [X, Y], o, roll) => {
    const eye = add(T, o),
      k = F / o[2],
      c = Math.cos(roll * RAD),
      n = Math.sin(roll * RAD),
      a = -o[0] * k,
      b = -o[1] * k;
    return {
      eye,
      sh: [X - 640 - a * c - b * n, Y - 360 + a * n - b * c],
      roll,
      f: F,
      fov: (2 * Math.atan(360 / F)) / RAD,
      focus: o[2],
    };
  },
  BESIDE = mul(less(STRUCK.eye, HELD), 1.02);
const torn = (s) => {
  const v = Math.max(0, past(s, GOES)),
    u = 1 - Math.exp(-v / 0.055),
    w = 1 - Math.exp(-v / 0.028);
  return sees(
    middle(s),
    [478 - 236 * w, 306 - 112 * w],
    [lerp(BESIDE[0], 940, u), lerp(BESIDE[1], 360, u), logs(BESIDE[2], 3050, u)],
    7 - 5 * u + 5 * kick(v, 0.2, 0.25),
  );
};

const WHOLE = each([
    [76, 2500, 400, 256, 1120, 640, 1],
    [79.4, 2290, 412, 262, 1166, 662, -1],
    [83, 2210, 420, 264, 1196, 676, -2],
    [96, 1640, 470, 292, 1520, 850, -5],
  ]),
  hangs = (s) => {
    const T = middle(s),
      [far, X, Y, X2, Y2, roll] = WHOLE(s);
    return both(T, [X, Y], spot(still(s), 0), [X2, Y2], T[2] + far, roll, F);
  };
export const lens = (s) => {
  if (s < 0) return L.lens(L.END + s);
  if (s < SNAP) return { ...L0, eye: add(L0.eye, mul(D0, -lag(s))) };
  if (s < TOUCHES) {
    const l = s < 7.9 ? blend(L0, flying(s), E.io(norm(s, 2.3, 7.9))) : flying(s);
    return { ...l, eye: add(l.eye, mul(D0, -lag(s))) };
  }
  if (s < THROUGH) return STRUCKS[nth(s)];
  const u = E.soft(norm(s, 77.3, 80.2));
  return u <= 0 ? torn(s) : u >= 1 ? hangs(s) : blend(torn(s), hangs(s), u);
};

export const heart = (s) => {
  const b = tri(s),
    l = lens(s),
    v = seen(l, spot(b, SEAT)),
    one = (b.s * (l.f || F)) / v[2];
  return { at: v.slice(0, 2), h: Math.max(34, 6.6 * one * E.io(norm(s, 5, 12))) };
};

export const goal = (s) => {
  const l = lens(s);
  return seen(l, add(l.eye, mul(axis(s), 1e6))).slice(0, 2);
};

const PANE = 4.3,
  before = (i, [, , k = 1]) => -70 - 12 * (i % 2) - (k > 1 ? 30 : 0),
  LEFT = SHIELDS.map(([z]) => {
    let a = z - 9,
      b = z;
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2;
      if (SPEED * (z - m) > gap(m) - 70) a = m;
      else b = m;
    }
    return Math.max(a, z - 5.5);
  }),
  BORN = LEFT.map((z, i) => Math.max(Math.min(z - 1.6, SHIELDS[i][0] - 3), 7));
export const panesAt = (s) =>
  SHIELDS.flatMap((S_, i) => {
    const [z, word, more = 1] = S_;
    if (s < BORN[i] || s > z + 12.5) return [];
    const h = (k) => hash(i * 5.3 + k * 1.7),
      at0 = tri(z),
      tip = spot(at0, LONG),
      dir = nose(at0),
      up = E.outs(norm(s, BORN[i], BORN[i] + 0.7)),
      roll = (h(1) - 0.5) * 22 * RAD,
      yaw = (h(2) - 0.5) * 34 * RAD,
      X = [Math.cos(yaw) * Math.cos(roll), Math.sin(roll), Math.sin(yaw)],
      Y = [-Math.sin(roll), Math.cos(roll), 0];
    let at;
    if (s < LEFT[i]) at = add(middle(s), mul(axis(s), before(i, S_)));
    else if (s < z)
      at = mix3(add(middle(LEFT[i]), mul(axis(LEFT[i]), before(i, S_))), tip, (s - LEFT[i]) / (z - LEFT[i]));
    else at = tip;
    return [
      {
        i,
        z,
        word,
        at,
        x: X,
        y: mul(Y, up),
        s: PANE * more * lerp(0.5, 1, up),
        age: s < z ? -1 : past(s, z),
        hit: [52 + 9 * (h(3) - 0.5), 30 + 7 * (h(4) - 0.5)],
        white: s < BORN[i] + 0.2 ? 1 : 0,
        wind: mul(dir, -VAIR * (more > 1 ? 2.6 : 1)),
        torn: s < z ? 0.1 + 0.25 * h(5) + 0.35 * norm(s, LEFT[i], z) : 0.3,
        seed: 3 + 7 * i,
        tip,
        dir,
      },
    ];
  });
export const POPS = BORN;
