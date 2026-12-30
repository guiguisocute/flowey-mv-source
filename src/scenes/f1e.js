import { SIX, E, clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { bar } from '../engine/pause.js';
import { aim } from '../ui/lake.js';
import { petals } from '../ui/petals.js';
import { souls } from '../ui/souls.js';
import { giant, FACE } from '../ui/giant.js';
import { abyss } from '../ui/abyss.js';
import { cry } from '../ui/cry.js';
import { bossbar } from '../ui/bossbar.js';
import { text } from '../ui/pix.js';
import { PAUSE as HOLD } from '../ui/light.js';
import { BACKWARD } from '../ui/backward.js';
import { BACK } from '../data/back.js';
import * as WAS from './f1d.js';
import { left } from './life.js';
import { qmul, qx, qz } from '../ui/voxel.js';
import { SH, mix3, FIGHT, place, pt, stays, breath, HOME, LOW, petal, lifebar } from './end.js';

export const START = 262,
  END = 174,
  when = (s) => bar(START) + s * SIX,
  since = (t) => (t - bar(START)) / SIX;

export const BREAKS_OUT = 1,
  STROKES = [0, 2, 8, 10, 16, 18, 24, 26, 32],
  OFF = 32,
  SILENT = 36,
  CREAKS = 49,
  DOT = 65,
  SNOWS = 69,
  WAKES = 71,
  NO = [73, 76, 79],
  NO2 = 84,
  HOW = 97,
  YOU = [113, 121],
  SHAKES = 122,
  LOADED = 138,
  RUNS = 142,
  FILM = 156,
  HELD = 171.6;

const E0 = WAS.END,
  PAST = [
    [RUNS, E0 + LOADED],
    [RUNS + 4.2, E0 + 30],
    [RUNS + 5.6, E0],
    [RUNS + 7.6, 95],
    [RUNS + 11, 52],
    [RUNS + 12.4, 43.5],
    [FILM, 4],
  ];
export const inner = (s) => {
  if (s < RUNS) return E0 + Math.min(s, LOADED);
  const i = Math.min(
      PAST.length - 2,
      PAST.findLastIndex((k) => s >= k[0]),
    ),
    [a, x] = PAST[i],
    [b, y] = PAST[i + 1];
  return lerp(x, y, clamp((s - a) / (b - a)));
};

export const SHOTS = [
    0, 1, 3, 4, 5, 6, 8, 10, 12, 13, 14, 15, 17, 19, 20, 21, 22, 24, 25, 27, 28, 30, 32, 34, 35, 38, 39,
  ],
  film = (s) => {
    const u = norm(s, FILM, HELD),
      n = SHOTS.length - 1,
      x = n * (0.42 * u + 0.58 * u * u * (1.6 - 0.6 * u)),
      i = Math.min(n, Math.floor(x));
    return [SHOTS[i], SHOTS[Math.min(n, i + 1)], x - i];
  };

const LOOKS = [51, 63],
  UP = 26,
  BACKS = stays([[NO2 + 0.3, LOW]], when, [LOW[0], LOW[1] - UP]);
export const heart = (s) => {
  if (s >= NO2) return BACKS(s);
  const b = breath(when(s));
  return [HOME[0] + b[0], lerp(HOME[1], LOW[1], E.io(norm(s, 38, 48))) - UP * E.soft(norm(s, ...LOOKS)) + b[1]];
};
export const spin = (s) => WAS.spin(s + WAS.END);
const long = (q) => (q < WAS.END ? WAS.heart(q) : heart(q - WAS.END));

export const TORN = [
  [5, FILM + 2],
  [0, FILM + 5],
  [2, FILM + 12],
];

export const TV = [632, 69],
  TAPED = 1949,
  level = (d, y, tv = TV) => tv[1] + ((360 - y) * d) / 1559.3;
const KEYS = [
  [38, 1290, 188],
  [66, 1000, 214],
  [NO2, 930, 220],
  [NO2 + 2.2, 1230, 206],
  [HOW, 1150, 210],
  [HOW + 9, 1000, 220],
  [YOU[0], 960, 222],
  [LOADED, 780, 236],
];
const near = (s) => {
  if (s < KEYS[0][0]) {
    const u = E.slow(norm(s, 0, KEYS[0][0]));
    return [lerp(2060, KEYS[0][1], u), lerp(150, KEYS[0][2], u)];
  }
  const i = Math.min(
      KEYS.findLastIndex((k) => s >= k[0]),
      KEYS.length - 2,
    ),
    [a, d, y] = KEYS[i],
    [b, e, z] = KEYS[i + 1],
    u = (a === NO2 ? E.outs : E.soft)(norm(s, a, b));
  return [lerp(d, e, u), lerp(y, z, u)];
};
const lens0 = WAS.lens(WAS.END),
  mine = (s) => {
    const [d, y] = near(s),
      u = E.soft(norm(s, 0, 20)),
      eye = [640, level(d, y), d];
    return { eye: mix3(lens0.eye, eye, u), fov: 26, focus: lerp(lens0.focus, d, u) };
  };
export const lens = (s) => {
  if (s >= FILM) return { eye: [640, level(TAPED, 88, [632, 4]), TAPED], fov: 26, focus: TAPED };
  const q = inner(s);
  return q < E0 ? WAS.lens(q) : mine(q - E0);
};

const GIVES = {
  arm: [0, 2],
  maw: [8, 10],
  thorn: [9, 11],
  vines: [10, 16],
  stalk: [16, 18],
  socket: [18, 18],
  arum: [18],
  jaw: [24, 24],
  flip: [18, 18],
  pipe: [24, 26],
  roots: [26, 26],
  trunk: [26, 26],
};

const gone = (s, at) => {
  if (s < at) return 0;
  if (s >= NO2) return 1 - E.outs(norm(s, NO2, NO2 + 1.5));
  const v = (s - at) * SIX;
  return 1 - Math.exp(-v / 0.13) * Math.cos(v * 13);
};
const wild = (s) =>
  s < OFF
    ? 0.5 * (1 - norm(s, 0, OFF))
    : s < NO2
      ? 0
      : 1.1 + 1.6 * Math.exp((-(s - NO2) * SIX) / 0.35) + 1.6 * norm(s, SHAKES, LOADED) ** 1.5;

const ticks = (s) => (s < 0 ? s : s < OFF ? s - (s * s) / (2 * OFF) : s < NO2 ? OFF / 2 : OFF / 2 + (s - NO2) * 1.25);

export const KNOCKS = [
  ...STROKES.map((q) => [q, q === OFF ? 0.8 : 0.34]),
  [NO2, 1.5],
  [NO2 + 1.6, 0.9],
  [NO2 + 3.2, 0.7],
  [HOW, 0.5],
  [YOU[0], 0.3],
  [YOU[1], 0.4],
];
const shaken = (s) => {
  const b = KNOCKS.findLast((q) => s >= q[0]);
  return (b ? b[1] * Math.exp(-((s - b[0]) * SIX) / 0.1) : 0) + 1.15 * norm(s, SHAKES, LOADED - 1) ** 1.6;
};

const sunk = (s) => {
  if (s < 0) return [0, 0];
  const v = (s - OFF) * SIX,
    w = (s - CREAKS) * SIX,
    up = s < NO2 ? 1 : 1 - E.outs(norm(s, NO2, NO2 + 2)),
    o = [
      0,
      STROKES.reduce((a, q) => {
        const x = (s - q) * SIX;
        return a + (x > 0 && q < OFF ? 0.8 * (1 - Math.exp(-x / 0.05) * Math.cos(x * 16)) : 0);
      }, 0),
    ];
  if (v > 0) {
    o[1] += 4 * (1 - Math.exp(-v / 0.1) * Math.cos(v * 9));
    o[0] += 1.6 * Math.sin(v * 2.1) * Math.exp(-v / 2.4);
  }
  if (w > 0) {
    o[1] += 2.4 * (1 - Math.exp(-w / 0.06));
    o[0] += 1.4 * Math.sin(w * 2.6) * Math.exp(-w / 1.5);
  }
  const p = [NO2, NO2 + 1.6, NO2 + 3.2, HOW, YOU[1]].reduce((a, z, i) => {
    const x = (s - z) * SIX;
    return (
      a +
      (x > 0
        ? [15, 13, 11, 8, 6][i] * (x < 0.05 ? x / 0.05 : Math.exp(-(x - 0.05) / 0.09) * Math.cos((x - 0.05) * 22))
        : 0)
    );
  }, 0);
  return [o[0] * up, o[1] * up - p];
};

const CRUMBS = [
  ...STROKES.map((s0, i) => [s0, i === 8 ? 26 : 9]),
  [CREAKS, 6],
  [NO2, 34],
  [NO2 + 1.6, 16],
  [NO2 + 3.2, 16],
  [HOW, 10],
  [YOU[1], 8],
].flatMap(([s0, n], j) =>
  Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(4000 + j * 31.7 + i * 5.9 + k * 1.7),
      a = Math.PI * (1.02 + 0.96 * h(0)),
      big = j > 9 ? 1 : 0;
    return {
      s0: s0 + 0.5 * h(1),
      x: 632 + (300 + 90 * h(2)) * Math.cos(a),
      y: 150 + (290 + 80 * h(3)) * Math.sin(a),
      v: [
        60 * (h(4) - 0.5) + big * 320 * Math.cos(a) * h(5),
        -40 * h(6) + big * 260 * Math.sin(a) * h(5),
        60 + 240 * h(7),
      ],
      s: lerp(4, big ? 20 : 13, h(8) ** 2.2),
      r: 6 * h(9),
      w: 9 * (h(10) - 0.5),
      T: lerp(0.7, 1.3, h(11)),
      seed: i * 1.9 + j,
    };
  }),
);
const crumbs = (s) =>
  CRUMBS.flatMap((b) => {
    const v = (s - b.s0) * SIX;
    if (v < 0 || v > b.T) return [];
    return [
      {
        x: b.x + b.v[0] * v,
        y: b.y + b.v[1] * v + 620 * v * v,
        z: 20 + b.v[2] * v,
        s: b.s,
        r: b.r + b.w * v,
        seed: b.seed,
        bri: 1,
        to: [b.v[0] * SH, (b.v[1] + 1240 * v) * SH, b.v[2] * SH],
      },
    ];
  });

const closes = (i) => 14 + 9 * hash(i * 3.7 + 1) + (i < 13 ? 0 : 2);

const TAPE = `
float shot(float n, vec2 u){ return dot(textureLod(uPa, (vec2(mod(n, ${BACK.cols}.), floor(n/${BACK.cols}.)) + clamp(u, .004, .996))/vec2(${BACK.cols}., ${BACK.rows}.), 0.).rgb, vec3(.36, .50, .14)); }
vec4 draw(vec2 q){
  vec2 u = q/uSize; float r = uV0.z, k = floor(uT*30.), row = floor(u.y*200.), edge = r*1.4 - .2 + .06*(vn(vec2(u.x*3., uV0.x*7.)) - .5), band = r > 0. ? exp(-pow((u.y - edge)/.075, 2.)) : 0., w = vn(vec2(row*.2, k*2.3)) - .5;
  float g = shot(u.y < edge ? uV0.y : uV0.x, u + vec2((.20*band + .010)*w, 0.)); g = .98*(1. - exp(-1.5*g)); g = mix(g, .33*h12(vec2(floor(u.x*70. + 9.*h12(vec2(row, k))), row + k*7.)), .75*band); return vec4(vec3(g), 1.);
}`;

const petalAt = (i, s, l) => {
  const q = TORN.find((o) => o[0] === i);
  if (!q) return null;
  const off = q[1],
    home = petal(i, s + WAS.END, l, long, spin(s));
  if (s < off - 1.2) return home;
  if (s < off)
    return {
      ...home,
      at: mix3(home.at, place(l, 640, 230, 2000), 0.012 * (1 + Math.sin(s * 40)) * norm(s, off - 1.2, off)),
    };
  if (s < off + 3) {
    const u = E.in(norm(s, off, off + 3));
    return {
      ...home,
      at: mix3(home.at, place(l, 640, 215, 2050), u),
      q: qmul(home.q, qmul(qz(520 * u), qx(300 * u))),
      k: home.k * (1 + 0.5 * Math.sin(Math.PI * u)),
    };
  }
  return null;
};

export const SAYS = [
  ['* 不……', [NO[0], NO[0], NO[0], NO[1], NO[2]], NO2, 3.4, 0],
  ['* 不！！！', [NO2, NO2, NO2, NO2 + 1.6, NO2 + 3.2, NO2 + 4], HOW - 1.4, 5.2, 1.3],
  ['* 这怎么可能！', [HOW, HOW, ...[0, 1.7, 2.6, 5.1, 6.2, 6.2].map((q) => HOW + q)], YOU[0] - 1.6, 3.6, 0.7],
  [
    '* 你……你……',
    [YOU[0], YOU[0], YOU[0], YOU[0] + 2.4, YOU[0] + 4.2, YOU[1], YOU[1] + 2.2, YOU[1] + 4],
    LOADED + 0.6,
    3.6,
    0.7,
  ],
];

const SHOWS = [
  ['* No...', [NO[0], NO[0], NO[0], NO[0] + 0.3, NO[1], (NO[1] + NO[2]) / 2, NO[2]], 4],
  ['* NO!!!', [NO2, NO2, NO2, NO2 + 0.2, NO2 + 1.6, NO2 + 3.2, NO2 + 4], 7.2],
  [
    "* This CAN'T be happening!!!",
    [
      ...Array(7).fill(HOW),
      ...[1.7, 1.7, 1.9, 2.1, 2.3, 2.5].map((q) => HOW + q),
      ...[2.6, 2.6, 2.9].map((q) => HOW + q),
      ...[5.1, 5.1, 5.25, 5.4, 5.55, 5.7, 5.85, 6, 6.15, 6.2, 6.5, 6.8, 7.1].map((q) => HOW + q),
    ].slice(0, 28),
    3.8,
  ],
  [
    '* You... YOU...',
    [
      ...[0, 0, 0, 0.2, 0.4, 2.4, 3.3, 4.2].map((q) => YOU[0] + q),
      ...[0, 0, 0.2, 0.4, 2.2, 3.1, 4].map((q) => YOU[1] + q),
    ],
    3.6,
  ],
];
if (SHOWS.some(([w, T]) => w.length !== T.length)) throw new Error('f1e: a letter without its time');

const wound = (s, t) => {
  if (s < RUNS) return s < LOADED ? {} : { life: 0, torn: 3 + 9 * Math.exp(-((s - LOADED) * SIX) / 0.12) };
  if (s >= HELD) return { life: 1, torn: 22 * Math.exp(-((s - HELD) * SIX) / 0.07) };
  const [a, , f] = film(s),
    n = SHOTS.length - 1,
    had = left(WAS.when(E0 + 4 - E0)),
    u = s < FILM ? 0 : (SHOTS.indexOf(a) + f) / n;
  return {
    life: s < FILM ? left(WAS.when(Math.min(inner(s), E0))) : lerp(had, 1, u),
    torn: 8 + 6 * hash(Math.floor(t * 30)),
    back: 1,
  };
};

async function build(S) {
  let here = heart(0),
    now = 0;
  const [him, deep] = await Promise.all([giant(S), abyss(S)]);
  const past = await WAS.build(S, {
    him,
    deep,
    alone: true,
    here: () => here,
    lens: () => lens(now),
    off: (q) => sunk(q - E0),
    drum: (q) => (q < E0 ? undefined : 0),
    clock: (q, t) => (q < E0 ? t : WAS.when(E0 + ticks(q - E0))),
    wild: (q) => (q < E0 ? undefined : wild(q - E0)),
    creep: (q) => {
      const s = q - E0;
      return s < 20 ? 1 : s < 34 ? 1 - norm(s, 20, 34) : s < NO2 ? 0 : 1 + 0.6 * norm(s, SHAKES, LOADED);
    },
    hit: (q) => (q < E0 ? 0 : shaken(q - E0)),
    look: (q, look) => {
      const s = q - E0;
      return s < 14 || s >= NO2
        ? look
        : (g, i, you) => {
            const a = look(g, i, you),
              k = norm(s, closes(i) - 3, closes(i)),
              d = 6.28 * hash(i * 5.3);
            return [lerp(a[0], 12 * Math.cos(d), k), lerp(a[1], 7 * Math.sin(d), k)];
          };
    },
    lid: (i, q, t) => {
      const s = q - E0;
      if (s < 0) return undefined;
      if (s >= NO2) return i === 19 ? 0 : 3;
      const v = (s - closes(i)) * SIX;
      return v < 0 ? 3 : Math.max(0, 2 - Math.floor(v * 12));
    },
    how: (g, i, p, q) => {
      const s = q - E0;
      if (s <= 0) return null;
      const a = GIVES[g];
      if (!a) return null;
      const u = gone(s, a[p.side || 0] ?? a[0]),
        pull = s >= NO2 ? Math.exp(-((s - NO2) * SIX) / 0.16) + 0.5 * norm(s, SHAKES, LOADED) : 0;
      if (g === 'arm') return { dy: 38 * u - 46 * pull, dr: 0.46 * u - 0.44 * pull };
      if (g === 'maw') return { dy: 24 * u - 8 * pull, dr: 0.42 * u - 0.3 * pull, s: 1 - 0.18 * u + 0.2 * pull };
      if (g === 'jaw') return { dy: 27 * u + 15 * pull, dr: 0.09 * u + 0.08 * pull };
      if (g === 'thorn') return { dy: 42 * u - 14 * pull, dr: 0.15 * u - 0.12 * pull };
      if (g === 'arum') return { dy: 17 * u, dr: 0.16 * u };
      return { dy: 13 * u - 5 * pull, dr: 0.07 * u - 0.05 * pull };
    },
    face: (q, t) => {
      const s = q - E0;
      if (s < 0) return undefined;
      if (s < OFF) return 29 + (Math.floor(s / 4) % 3);
      if (s < WAKES) return FACE.card;
      if (s < NO2) return 7 + (Math.floor(t * 4) % 2);
      if (s < HOW) return [33, 29, 32, 33][Math.floor(t * 12) % 4];
      if (s < YOU[0]) return 30 + (Math.floor(t * 7) % 2);
      return s < SHAKES
        ? [7, 29, 8, 31][Math.floor(t * 6) % 4]
        : 1 + Math.floor(36 * hash(Math.floor(t * lerp(9, 24, norm(s, SHAKES, LOADED)))));
    },
    light: (L, q) => {
      const s = q - E0;
      if (s < 0) return;
      if (s < OFF) {
        const b = STROKES.findLast((z) => s >= z) ?? 0,
          v = (s - b) * SIX,
          out = Math.exp(-v / 0.12);
        L.snow = 0.05 + 0.1 * (s / OFF) + 0.55 * out;
        L.hold = 0.55 * out;
        L.torn = 1 + 9 * out + 3 * (s / OFF);
        L.bright = 1.2 - 0.45 * (s / OFF);
        L.lamp[3] *= 1 - 0.4 * (s / OFF);
      } else if (s < WAKES) {
        const v = (s - OFF) * SIX,
          w = (s - DOT) * SIX,
          on = v < 0.3 ? 1 : w >= 0 ? 0.35 + 0.5 * norm(s, SNOWS, WAKES) : 0;
        L.lamp[3] *= 0.6 * on;
        L.snow = 2;
        L.bright = s >= SNOWS ? 0.9 : 6;
        L.hold = L.torn = 0;
      } else {
        const b = KNOCKS.findLast((z) => s >= z[0]),
          v = b ? (s - b[0]) * SIX : 9;
        L.snow = 0.03 + 0.5 * Math.exp(-Math.min(v, (s - WAKES) * SIX) / 0.07) + 0.16 * norm(s, SHAKES, LOADED);
        L.torn = 2 + 7 * Math.exp(-v / 0.12) + 7 * norm(s, SHAKES, LOADED);
        L.bright = 1.25;
      }
    },
    parts: (P, H, W, q) => {
      const s = q - E0;
      if (s < OFF || s >= WAKES) return;
      const p = P.find((z) => z.n === 'screen'),
        v = (s - OFF) * SIX,
        w = (s - DOT) * SIX;
      let x, y;
      if (v < 0.3) {
        y = Math.max(1.6, p.h * (1 - E.out(clamp(v / 0.07))));
        x = v < 0.1 ? p.w * 0.9 : Math.max(2.4, p.w * 0.9 * (1 - E.in(clamp((v - 0.1) / 0.12))));
      } else if (w < 0) {
        P.splice(P.indexOf(p), 1);
        return;
      } else {
        const g = E.outs(norm(s, SNOWS - 1.4, SNOWS)),
          o = E.outs(norm(s, SNOWS, SNOWS + 1));
        x = lerp(2.4 + (Math.floor(w * 24) % 2 ? 1 : 0), p.w, g);
        y = lerp(1.6 + (Math.floor(w * 24) % 2 ? 0.8 : 0), p.h, o);
        if (s >= SNOWS + 1) return;
      }
      p.x += 0;
      p.y += 0;
      p.w = x;
      p.h = y;
      p.square = 2;
    },
    frame: (q) =>
      q < E0 + BREAKS_OUT
        ? {}
        : q < E0 + BREAKS_OUT + 2.2
          ? { torn: 0.9, left: 1 - (q - E0 - BREAKS_OUT) / 2.2 }
          : null,
    glass: (q) => q < E0 + BREAKS_OUT + 1,
    rubble: (q) => (q < E0 ? [] : crumbs(q - E0)),
    open: (q) => (q < E0 + OFF ? 1 : 1 - E.io(norm(q - E0, OFF, OFF + 3))),
  });
  const [sheet, bloom, Q] = await Promise.all([
    S.image('assets/end/back.jpg'),
    petals(S, { order: 49 }),
    souls(S, { n: 4, order: 50 }),
  ]);
  const tape = S.add({ frag: TAPE, w: 1280, h: 720, x: 0, y: 0, px: 0, py: 0, order: 1, vis: false, texs: [sheet] }),
    life = lifebar(S),
    boss = bossbar(S),
    says = SHOWS.map(([str]) => cry(S, str)),
    loaded = text(S, ['FILE 3 LOADED'], { x: 44, y: 644, k: 2.75, over: true, order: 62 }),
    theirs = S.plates.slice(0, S.plates.indexOf(tape));
  let tf = 0,
    ti = 0;
  return {
    cuts: [FILM].map(when),
    async dom(t, fx) {
      const s = since(t);
      tf = t;
      now = s;
      here = heart(s);
      ti = WAS.when(inner(s));
      if (s < FILM) past.dom(ti, fx);
      Object.assign(fx, { vignette: 0.24, bloom: 0.14 });
      fx.least = 12;
      const hit = s < LOADED ? shaken(s) : Math.exp(-((s - LOADED) * SIX) / 0.11);
      fx.chroma += 0.006 * hit;

      const [hx, hy] = here;
      if (s >= LOADED)
        fx.trip =
          s >= HELD
            ? [{ frag: HOLD, v0: [1, t, 0, 0], v1: [hx / 1280, hy / 720, 0.055, 0] }]
            : [
                {
                  frag: BACKWARD,
                  v0: [
                    s < RUNS ? 0.92 : 1,
                    s < RUNS ? when(LOADED) : s < FILM ? when(LOADED) + 0.3 * (t - when(RUNS)) : t,
                    s >= FILM ? 0 : 0.3 + (s < RUNS ? 0 : 1.25 * (s - RUNS) * SIX),
                    s < FILM ? 1.2 : 0.001,
                  ],
                  v1: [hx / 1280, hy / 720, 0.15, s < FILM ? 0.12 : 0.03],
                  v2: [0.105, 0.54, 0, 0],
                },
              ];
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s);
      now = s;
      world.bg = [0, 0, 0, 1];
      const shown = (far) => {
        const [x, y, z] = place(l, 0, 0, far);
        return { x, y, z, s: pt(far) };
      };
      if (s < FILM) past.pose(ti + t - tf, c, world);
      else {
        for (const p of theirs) p.vis = false;
        aim(c, l);
        him.off();
        deep.vis = false;
        tape.vis = true;
        Object.assign(tape, shown(1500), { v0: [...film(s), 0] });
      }
      {
        const b = [...KNOCKS, [LOADED, 1.1], [TORN[0][1], 0.35], [TORN[1][1], 0.35], [TORN[2][1], 0.35]]
          .sort((x, y) => x[0] - y[0])
          .findLast((q) => s >= q[0]);
        if (b) c.y += 13 * Math.min(1.2, b[1]) * kick((s - b[0]) * SIX, 0.2, 0.55);
      }

      for (const [i, [, T, out, , shake]] of SAYS.entries()) {
        const [, TE, k] = SHOWS[i],
          n = s >= out ? 0 : TE.filter((q) => s >= q - 1e-6).length,
          v = (s - (T.findLast((q) => s >= q) ?? 0)) * SIX,
          more = i === 3 ? 1.6 * norm(s, SHAKES, LOADED) : 0;
        says[i].show(n, {
          x: 640 - (says[i].w * k) / 2,
          y: 530 - 20 * k,
          k,
          time: s >= LOADED ? when(LOADED) : t,
          shake: (i === 0 ? 0 : shake) * (0.35 + 1.4 * Math.exp(-v / 0.1)) + more,
        });
      }

      bloom.set(
        [0, 1, 2, 3, 4, 5].map((i) => petalAt(i, s, l)),
        { clock: t - 320 },
      );
      bloom.show(c);
      Q.set([{ at: place(l, ...heart(s), FIGHT), h: 24 * (224 / 256) * 1.14 * pt(FIGHT), tile: [0, 0], clock: t }], c);
      life.show(1);
      boss.show(t, wound(s, t));
      {
        const v = (s - LOADED) * SIX,
          hot = v < 0.4 && Math.floor(v * 24) % 2;
        loaded.show(v >= 0 ? 99 : 0, {
          dy: 6 * kick(v, 0.16, 0.3),
          px: 0,
          py: 50,
          s: 1 + 1.25 * Math.exp(-(Math.floor(v * 30) / 30) / 0.075),
          a: s < FILM ? 1 : 0.6,
          v1: v < 0.4 ? (hot ? [1, 1, 0.02, 1] : [1, 0.07, 0.04, 1]) : [1, 1, 1, 1],
        });
      }
    },
  };
}
export const F1E = [{ id: 'f1e', name: '终局 · 断气', t0: when(0), t1: when(END), build }];
