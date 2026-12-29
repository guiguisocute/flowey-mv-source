import { E, SIX, bar as B, clamp, lerp, norm, sstep, hash, kick, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES, LOOPS, RINGS } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines } from '../ui/shots.js';
import { ours } from '../ui/ours.js';
import { sand, OVER } from '../ui/sand.js';
import { actor, FL, SOUL } from '../ui/pix.js';
import { TAPE } from '../ui/light.js';
import { GUN } from '../data/gun.js';
import { LIFESIZE } from './m1.js';
import {
  heart as BEFORE,
  box as BOX,
  LENS as STOOD,
  LIFE,
  SOULS,
  BLOOM_AT,
  LINES,
  seedsAt,
  spot,
  pt,
  START as M6,
} from './m6.js';

export const CALL = [0, 1, 2, 3].map((n) => B(198 + n)),
  START = CALL[0],
  SNOW = B(202),
  when = (q) => START + q * SIX,
  since = (t) => (t - START) / SIX;

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const CUT = 8,
  SUCKED = 9.4,
  TAKEN = 12,
  SHUT = [12, 14],
  BURST = 14,
  GULP = [15.2, 22],
  HAND = 18,
  LOADS = [22.4, 27.6],
  COCKED = 28,
  VIEWS = [
    [HAND - 1.6, 'side'],
    [32, 'turn'],
    [36, 'near'],
    [40, 'front'],
    [44, 'muzzle'],
  ],
  BLINKS = [44, 46],
  SHOT = 48,
  SLIDES = [52, 56, 60],
  RUN_OUT = 70;
const RAD = Math.PI / 180,
  F = 1559.3,
  ZH = 1100,
  NEAR = 1560;

const P0 = STOOD(START - M6),
  cam = rig([
    [-1, { x: P0.x, y: P0.y, zoom: P0.zoom }],
    ...[
      [5, { x: 640, y: 360, zoom: 0.75 }, 0.75, 1],
      [HAND, { zoom: 0.735 }, 0.12, 0.6],
      [20, { zoom: 0.76 }, 0.6, 1],
      [32, { zoom: 0.775 }, 0.22, 0.9],
      [36, { zoom: 0.79 }, 0.22, 0.9],
      [40, { zoom: 0.81 }, 0.22, 0.9],
      [44, { zoom: 0.84 }, 0.5, 1],
      [SHOT, { zoom: 0.8 }, 0.16, 0.7],
    ].map(([q, v, a, b]) => [q * SIX, v, a, b]),
  ]);
export const lens = (q) => {
  const v = cam(q * SIX);
  return { x: v.x, y: v.y, z: 0, zoom: v.zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 };
};

export const per = (c, z) => F / (F / c.zoom - z),
  place = (X, Y, z, c) => {
    const k = per(c, z);
    return [c.x + (X - 640) / k, c.y + (Y - 360) / k, z];
  },
  seen = (p, c) => {
    const k = per(c, p[2]);
    return [640 + (p[0] - c.x) * k, 360 + (p[1] - c.y) * k];
  };

const PACE = 36,
  WAY = [
    BEFORE((START - M6) / SIX),
    [660, 616],
    [748, 407],
    [763, 391],
    [690, 196],
    [470, 300],
    [380, 430],
    [470, 560],
    [690, 548],
    [810, 470],
    [700, 316],
    [640, 360],
  ];
export const RUN = (() => {
  let q = 0;
  return WAY.map((p, i) => {
    if (i) q += Math.hypot(p[0] - WAY[i - 1][0], p[1] - WAY[i - 1][1]) / PACE;
    return [q, ...p];
  });
})();
const straight = (q) => {
  const i = Math.min(
      RUN.length - 2,
      Math.max(
        0,
        RUN.findLastIndex((k) => q >= k[0]),
      ),
    ),
    a = RUN[i],
    b = RUN[i + 1],
    k = clamp((q - a[0]) / (b[0] - a[0]));
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};

export const heart = (q) => {
    const o = [0, 0];
    for (let i = -2; i <= 2; i++)
      straight(q + i * 0.12).forEach((v, j) => {
        o[j] += v / 5;
      });
    return o;
  },
  depth = (q) => lerp(ZH, NEAR, sstep(q, 27, 43)),
  inRoom = (q) => {
    const h = heart(q),
      a = spot(...h, depth(q)),
      k = sstep(q, 11, 18);
    if (!k) return a;
    const b = place(...h, depth(q), lens(q));
    return a.map((v, i) => lerp(v, b[i], k));
  };

const ROOT = [BLOOM_AT[0] + 6, BLOOM_AT[1] - 8],
  YEL = SOULS.findIndex((k) => k[0] === 'yellow'),
  HOME = SOULS[YEL].slice(1),
  A0 = Math.atan2(HOME[1] - ROOT[1], HOME[0] - ROOT[0]),
  R0 = Math.hypot(HOME[0] - ROOT[0], HOME[1] - ROOT[1]),
  A1 = Math.atan2(WAY[2][1] - ROOT[1], WAY[2][0] - ROOT[0]);

export const PULLS = [
  [0, 0],
  [1.0, 0.26],
  [1.9, 0.17],
  [4.1, 0.68],
  [5.0, 0.6],
  [7.2, 0.97],
  [CUT, 1],
];
const pulled = (q) => {
  const i = Math.min(
      PULLS.length - 2,
      Math.max(
        0,
        PULLS.findLastIndex((k) => q >= k[0]),
      ),
    ),
    [a, u] = PULLS[i],
    [b, v] = PULLS[i + 1];
  return lerp(u, v, sstep(q, a, b));
};
const SET = [640, 97],
  TIGHT = [806, 428];

export const other = (q) => {
  if (q < CUT) {
    const a = lerp(A0, A1, pulled(q)),
      r = R0 * (1 + 0.035 * sstep(q, 0, 2)) + 3 * Math.sin(q * 5.1) * sstep(q, 0.5, 2),
      n = 2 * Math.sin(q * 11) * sstep(q, 1, 3);
    return {
      at: [ROOT[0] + Math.cos(a) * r - Math.sin(a) * n, ROOT[1] + Math.sin(a) * r + Math.cos(a) * n],
      size: 1,
      r: -0.12 * Math.sin(q * 5.1) * sstep(q, 0.5, 2),
      sx: 1,
      sy: 1,
    };
  }
  if (q >= TAKEN) return null;
  const S = other(CUT - 1e-6).at;
  if (q < SUCKED) {
    const u = E.out(norm(q, CUT, SUCKED + 0.6));
    return { at: [lerp(S[0], TIGHT[0], u), lerp(S[1], TIGHT[1], u)], size: 1, r: 0, sx: 1, sy: 1 };
  }
  const from = [
      lerp(S[0], TIGHT[0], E.out(norm(SUCKED, CUT, SUCKED + 0.6))),
      lerp(S[1], TIGHT[1], E.out(norm(SUCKED, CUT, SUCKED + 0.6))),
    ],
    u = norm(q, SUCKED, TAKEN) ** 2.1,
    mid = [742, 330],
    at = [0, 1].map((i) => (1 - u) * (1 - u) * from[i] + 2 * u * (1 - u) * mid[i] + u * u * SET[i]),
    fast = sstep(u, 0.02, 0.5);
  return { at, size: lerp(1, 1.5, u), r: 0.5 * fast, sx: 1 - 0.42 * fast, sy: 1 + 0.95 * fast };
};

const WRIST = { side: [771, 464], turn: [761, 554] },
  LATE = (q) => lerp(1.9, 0.9, sstep(q, HAND, 32)),
  stands = (q) => {
    const u = norm(q, HAND - 1.6, HAND);
    return [
      1150 + 860 * (1 - u) ** 1.35 - (q > HAND ? 26 * kick((q - HAND) * SIX, 0.22, 0.32) : 0) + 5 * wander(q * 0.22, 3),
      338 + 7 * wander(q * 0.19, 8),
    ];
  };
const turnedBy = (n, P, s, T) => {
  const [, , mx, my] = GUN[n],
    v = [(mx - WRIST[n][0]) * s, (my - WRIST[n][1]) * s],
    r =
      Math.atan2(P[1] - T[1], P[0] - T[0]) - Math.asin(clamp(-v[1] / Math.hypot(P[0] - T[0], P[1] - T[1]), -0.9, 0.9));
  return { M: [P[0] + v[0] * Math.cos(r) - v[1] * Math.sin(r), P[1] + v[0] * Math.sin(r) + v[1] * Math.cos(r)], r };
};
const SIDE = 0.587,
  sideways = (q) => turnedBy('side', stands(q), SIDE, heart(Math.max(0, q - LATE(q)))),
  LEFT = (() => {
    const { M } = sideways(32),
      h = heart(32);
    return [M[0] - h[0], M[1] - h[1]];
  })();

const SIZES = { side: [SIDE, SIDE], turn: [0.52, 0.6], near: [0.66, 0.84], front: [1.22, 1.9], muzzle: [0.76, 1.13] };

export const hand = (q) => {
  const i = VIEWS.findLastIndex((v) => q >= v[0]);
  if (i < 0) return null;
  const [from, n] = VIEWS[i],
    to = i + 1 < VIEWS.length ? VIEWS[i + 1][0] : SHOT,
    u = norm(q, from, to),
    s = lerp(...SIZES[n], n === 'muzzle' ? u ** 1.6 : E.soft(u));
  if (n === 'side') {
    const { M, r } = sideways(q);
    return { n, M, s, r, T: heart(Math.max(0, q - LATE(q))) };
  }
  const h = heart(q),
    k = 1 - sstep(q, 32, 42.6),
    M = [h[0] + LEFT[0] * k + 4 * k * wander(q * 0.3, 5), h[1] + LEFT[1] * k + 4 * k * wander(q * 0.27, 9)],
    T = heart(q - 0.8 * k),
    a = Math.atan2(M[1] - T[1], M[0] - T[0]);
  return {
    n,
    M,
    s,
    r: n === 'turn' ? 0.72 * a : n === 'near' ? 0.1 * Math.sin(q * 0.7) - 0.1 : 0.03 * Math.sin(q * 0.9),
    T,
  };
};

const VEIN = [
    [1720, 464],
    [771, 464],
    [545, 415],
    [330, 272],
    [60, 270],
  ],
  VEINS = VEIN.map((p, i) => (i ? Math.hypot(p[0] - VEIN[i - 1][0], p[1] - VEIN[i - 1][1]) : 0)),
  inVein = (u) => {
    let l = clamp(u) * VEINS.reduce((a, b) => a + b),
      i = 1;
    while (i < VEIN.length - 1 && l > VEINS[i]) l -= VEINS[i++];
    return [0, 1].map((j) => lerp(VEIN[i - 1][j], VEIN[i][j], clamp(l / VEINS[i])));
  };

const HAND_ = `
vec4 at(vec2 q, float l){ if(uV0.z > 0. && q.x > uV0.x - 2.){ float k = mod(q.x - uV0.x + 2., 2.*uV0.z); q.x = uV0.x - 2. - (k < uV0.z ? k : 2.*uV0.z - k); } vec2 u = q/uV0.xy; return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec4(0.) : textureLod(uPa, u, l); }
vec4 draw(vec2 q){
  float l = log2(max(max(length(dFdx(q)), length(dFdy(q))), 1.)); if(uV1.x > .5){ float a = at(q, uV1.y).a; return vec4(0., 0., 0., a*uV1.z); } vec4 c = at(q, max(0., l - .25)); if(c.a < .004) return vec4(0.); vec3 b = pow(c.rgb/c.a, vec3(.92))*1.06*uV0.w; float lum = dot(b, vec3(.35, .5, .15)), skin = smoothstep(.10, .22, b.r - b.b);
  if(uV2.w > 0.){ vec2 d = q - uV2.xy; float far = length(d*vec2(d.x > 0. ? .55 : 1., 1.)), g = exp(-far*far/(uV2.z*uV2.z))*uV2.w, wide = exp(-far/(uV2.z*2.2))*uV2.w; float k = pow(lum, 1.7)*1.9; vec3 flesh = mix(vec3(.85, .10, .03)*(.25 + k), mix(vec3(1.25, .40, .07)*(.30 + k), vec3(1.40, 1.02, .30)*(.50 + .8*k), smoothstep(.62, 1., g)), smoothstep(.16, .62, g)); b = mix(b, mix(b, flesh, skin), clamp(g*1.5, 0., 1.)*.94); b += (1. - skin)*vec3(1.2, 1., .10)*(g*(.15 + 1.25*(1. - smoothstep(.10, .46, lum))) + wide*.20*(1. - smoothstep(.10, .5, lum))); }
  if(uV3.w > 0.){ vec2 h = vec2(uV3.z, uV1.w); float r = length((q - uV3.xy)/h), in_ = smoothstep(1.06, .94, r); b += vec3(1.25, 1.05, .08)*uV3.w*(in_*(3.6*lum*smoothstep(.15, .9, r) + .16*exp(-r*r*5.)) + (1. - in_)*.55*exp(-(r - 1.)*2.6)*(.25 + lum)); }
  return vec4(b*c.a, c.a);
}`;

const HALF = Object.fromEntries(
    [1, 2].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)]),
  ),
  LEN = (id) => HALF[id][0] + HALF[id][1],
  W = 641;
const on = (id, l) => {
    const [cx, cy, rx, ry, a, b] = RINGS[id],
      w = lerp(a, b, l / LEN(id));
    return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
  },
  turned = (id, deg) => {
    const [, , , , a, b] = RINGS[id];
    return ((deg * RAD - a) / (b - a)) * LEN(id);
  };
const PIPE = (() => {
    const Q = [
      [1, turned(1, 55), turned(1, 262)],
      [2, turned(2, 110), LEN(2)],
    ];
    let s = 0;
    return Q.map(([id, a, b], i) => {
      const q = { id, a, b, s0: s, s1: s + Math.abs(b - a) },
        e = on(id, b),
        n = Q[i + 1] ? on(Q[i + 1][0], Q[i + 1][1]) : [309, 62];
      s = q.s1 + Math.hypot(n[0] - e[0], n[1] - e[1]);
      return { ...q, end: e, next: n, s2: s };
    });
  })(),
  TOTAL = PIPE.at(-1).s2;
const lightAt = (s) => {
    const p = (() => {
      for (const q of PIPE) {
        if (s <= q.s1) return on(q.id, q.a + Math.sign(q.b - q.a) * Math.max(0, s - q.s0));
        if (s <= q.s2) {
          const k = (s - q.s1) / (q.s2 - q.s1);
          return [lerp(q.end[0], q.next[0], k), lerp(q.end[1], q.next[1], k)];
        }
      }
      return [309, 62];
    })();
    return [W - p[0], p[1]];
  },
  runs = (q) => TOTAL * (1 - E.io(norm(q, ...GULP))),
  GOLD = [1, 0.86, 0.05];

const BLOWS = [
    [0, 0.7, 0],
    [CUT, 0.5, 1],
    [TAKEN, 0.8, 0],
    [BURST, 0.5, 1],
    [HAND, 1.5, -1],
    [COCKED, 0.35, 0],
    [32, 0.4, 0],
    [36, 0.5, 0],
    [40, 0.6, 0],
    [44, 0.5, 0],
    [SHOT, 2.6, 0],
    [SLIDES[0], 0.6, 0],
    [SLIDES[1], 0.7, 0],
    [SLIDES[2], 0.7, 0],
  ],
  SH = 0.0092;

const tugs = (q) => (q < CUT ? -5 * Math.sin(q * 5.1) * sstep(q, 0.5, 2) : -9 * kick((q - CUT) * SIX, 0.2, 0.3));

async function build(S) {
  const names = Object.keys(GUN),
    [him, small, ...pics] = await Promise.all([
      giant(S),
      actor(S, `${FL}Battle/`, ['spr_floweyevil_0', 'spr_floweyevil_1', 'spr_floweysideshock_0'], {
        k: 3 * pt(1),
        z: ZH + 2,
        order: 30,
        frag: LINES,
      }),
      ...names.map((n) => S.image(`assets/gun/${n}.png`, true)),
    ]),
    deep = abyss(S),
    house = ours(S),
    inBox = await shots(S, { n: 48 }),
    fly = await shots(S, { n: 16, order: 51 }),
    thin = lines(S, { n: 12, order: 44 });
  fly.p.fresh = thin.p.fresh = true;
  const LONG = { side: 215, turn: 120, near: 150 },
    GUNS = Object.fromEntries(
      names.map((n, i) => {
        const [w, h, mx, my] = GUN[n],
          o = { frag: HAND_, texs: [pics[i]], w: w + (LONG[n] ? 1400 : 0), h, px: mx, py: my, vis: false };
        return [n, { p: S.add({ ...o, order: 40.1 }), dark: S.add({ ...o, order: 40 }) }];
      }),
    );
  const KEEP = when(SHOT - 0.35),
    keep = S.kept(KEEP),
    grit = sand(S, keep, {
      at: [640, 360],
      r: 96,
      seed: 5,
      strokes: [
        [0, 0.034, 0.012],
        [0.03, 0.075, 0.2],
        [(SLIDES[0] - SHOT) * SIX, 0.3, 0.13],
        [(SLIDES[1] - SHOT) * SIX, 0.66, 0.16],
        [(SLIDES[2] - SHOT) * SIX, 1, 0.2],
      ],
    });
  const veil = S.add({
    frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb*uV0.a, uV0.a); }',
    w: 3200,
    h: 2200,
    x: 640 - 1600,
    y: 360 - 1100,
    z: ZH - 50,
    order: 10.065,
    vis: false,
  });
  const wide = 96,
    plain = (o) =>
      S.add({
        frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
        order: 60,
        over: true,
        vis: false,
        x: 640 - wide / 2,
        y: 672,
        w: wide,
        h: 26,
        ...o,
      }),
    under = plain({ x: 640 - wide / 2 - 8, y: 664, w: wide + 16, h: 42, order: 59, v0: [0, 0, 0, 0] }),
    was = plain({ v0: [0.47, 0, 0, 0] }),
    life = plain({ order: 61, v0: [1, 1, 0.02, 0] });
  const B0 = BOX((START - M6) / SIX),
    HK = pt(1);
  let tf = 0,
    st = null;

  const boxAt = (q) => {
    if (q >= SHUT[1]) return null;
    const u = norm(q, SHUT[0], SHUT[0] + 1.1),
      v = norm(q, SHUT[0] + 0.95, SHUT[1]);
    return { ...B0, h: lerp(B0.h, 2.5, u ** 1.8), w: B0.w * (1 - v ** 2.2), flat: 1 - u ** 1.8 };
  };
  return {
    cuts: VIEWS.slice(1)
      .map(([q]) => when(q))
      .concat(when(SHOT)),
    dom(t, fx) {
      tf = t;
      const q = since(t),
        v = t - START,
        tick = Math.floor(t * 30),
        c = lens(q),
        h3p = inRoom(q),
        h3 = [h3p[0] / 2, (h3p[1] + 120) / 2, h3p[2] / 2],
        i = Math.min(3, Math.floor(q / 16)),
        w = siren(t),
        blink = i < 2 ? (Math.floor(((q % 16) * SIX) / 0.21053) % 2 ? 0.3 : 1) : 1,
        blow = BLOWS.findLast((b) => q >= b[0]) || [0, 0, 0],
        ago = (q - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        s = runs(q),
        L = lightAt(s),
        burst = q >= BURST ? Math.exp((-(q - BURST) * SIX) / 0.16) : 0,
        Y = other(q),
        G = hand(q);
      Object.assign(fx, { vignette: 0.26 * (1 - norm(q, SHOT, SHOT + 0.2) * 0.4), bloom: 0.15 });
      fx.chroma += 0.006 * Math.exp(-ago / 0.06) * Math.min(1, hard);
      fx.least = ago < 0.05 ? 16 : 13;
      if (v < 0.16)
        fx.trip = [
          {
            frag: TAPE,
            v0: [0.6 * (1 - v / 0.16), t, hash(Math.floor(t * 24)), 0.07],
            v1: [0, 0, 0, 0],
            v2: [0, 0, 0, 0],
          },
        ];
      else delete fx.trip;
      st = { q, c, blow, ago, hard, w, blink, Y, G };
      if (q >= SHOT) return;

      const target = (id) => {
        const x = since(Math.floor(t * 9 + hash(id * 1.3)) / 9),
          o = other(clamp(x, 0, TAKEN - 0.1));
        if (x < TAKEN) {
          const p = spot(...o.at);
          return [p[0] / 2, (p[1] + 120) / 2];
        }
        if (x < 17) return [448, 131];
        const p = inRoom(x);
        return [p[0] / 2, (p[1] + 120) / 2];
      };
      const look = (g, j) => {
        const [ex, ey] = g === 'eye' ? [j ? 447 : 194, 131] : g === 'flip' ? [j ? 381 : 260, 196] : EYES[j],
          T = target(g === 'eye' ? 40 + j : g === 'flip' ? 50 + j : j),
          size = g === 'eye' ? [17, 9] : g === 'flip' ? [5, 7] : [24, 12],
          m = Math.min(1, Math.hypot(T[0] - ex, T[1] - ey) / 60);
        let a = Math.atan2(T[1] - ey, T[0] - ex);
        if (g === 'eyes') a -= EYES[j][4] * RAD;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const how = (g, j, o) => {
        if (g === 'mon' || g === 'burst' || g === 'dodder' || (g === 'loops' && o.loop === 3)) return null;
        if (g === 'arm') return { dy: -10 };
        if (g === 'six') return { glow: 0.1 };
        if (g === 'loops' && o.side && o.loop < 3) {
          const x = PIPE.find((k) => k.id === o.loop),
            l = x.a + Math.sign(x.b - x.a) * (s - x.s0),
            off = Math.max(0, x.s0 - s, s - x.s1),
            near = q >= GULP[0] - 0.3 && q < GULP[1] + 0.4 ? clamp(1 - off / 40) : 0,
            first =
              o.loop === 1
                ? Math.max(0.55, w) *
                  sstep(q, BURST - 0.1, BURST + 0.5) *
                  (burst > 0.35 ? 0.55 + 0.75 * (tick % 2) : 1) *
                  (1 - 0.65 * sstep(q, GULP[1], GULP[1] + 2))
                : 0,
            jump = o.loop === 1 ? burst : 0;
          return {
            soul: 8,
            glow: 2.2 * near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: -Math.sign(x.b - x.a) * 90,
            base: 1.9 * first,
            through: 0.9,
            fat: 1 + 0.06 * first + 0.4 * jump,
            dx: 9 * jump * (hash(tick) - 0.3),
            dy: 9 * jump * (hash(tick + 3) - 0.5),
          };
        }
        return {};
      };
      const [parts, hoses] = body(t, {
        how,
        wild: v < 0.1 ? 1.2 : 0.3 + 0.5 * Math.min(1, hard),
        jolt: [ago < 0.2 ? (hash(tick) - 0.5) * 7 * hard : 0, 4 * hard],
        look,
        lid: (j, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + j * 5.1) < 0.03 ? 1 : 3),
      });

      const front = [],
        ring = w * sstep(q, BURST - 0.1, BURST + 0.6) * (1 + 1.6 * burst) * (1 - 0.6 * sstep(q, GULP[1], GULP[1] + 2));
      if (ring > 0) front.push([W - 194, 131, 14 + 60 * burst, 3.6 * ring, GOLD, 62 + 70 * burst]);
      if (q >= GULP[0] && q < GULP[1] + 1) front.push([L[0], L[1], 24, 4.2, GOLD, 76]);
      if (Y) {
        const p = spot(...Y.at);
        front.push([p[0] / 2, (p[1] + 120) / 2, p[2] / 2 + 60, 0.9, GOLD, 120]);
      }
      if (G && q > LOADS[0]) {
        const u = norm(q, ...LOADS),
          p = G.n === 'side' ? inVein(u) : null,
          X = p ? [G.M[0] + (p[0] - GUN.side[2]) * G.s, G.M[1] + (p[1] - GUN.side[3]) * G.s] : G.M,
          r = spot(Math.min(X[0], 1300), X[1]);
        front.push([r[0] / 2, (r[1] + 120) / 2, 300, 1.7, GOLD, 170]);
      }
      front.push(
        [h3[0], h3[1] - 130, Math.min(h3[2] + 120, 700), 0.5, [0.92, 0.95, 1], 200],
        [320, 190, 420, 0.45, [1, 0.94, 0.88], 300],
      );
      him.set(parts, hoses, {
        lamp: [318, 96, 190, v < 0.05 ? 1.6 : 0.3 + 2.1 * w * (0.8 + 0.2 * blink)],
        colour: v < 0.05 ? [0.84, 0.93, 1] : [1, 0.085, 0.055],
        reach: 330,
        red: [320, 200, 0.42, 460],
        face: v < 0.05 ? PIC.laugh + 17 : PIC.alarm + 5,
        late: PIC.alarm + 5,
        bright: 1.25,
        snow: 0.03,
        torn: (v < 0.12 ? 8 : 0) + 7 * Math.min(1.5, hard) * (q > 1 ? 1 : 0),
        alarm: {
          red: w * blink,
          up: 0,
          words: true,
          heart: 1 + 0.7 * kick((q - TAKEN) * SIX, 0.2, 0.3),
          light: q < TAKEN ? 0 : 1.25 * (1 - sstep(q, GULP[0], GULP[0] + 1.4)),
          seen: 0,
          wave: 0,
        },
        clock: t,
        depth: 640,
        all: 0.024,
        front: front.slice(0, 4),
      });

      const Bx = boxAt(q),
        IN = [];
      if (Bx) {
        const P = spot(Bx.x, Bx.y, ZH - 6),
          flat = (y) => Bx.y + (y - Bx.y) * Bx.flat,
          wires = SOULS.map(([name, x, y], j) => {
            const left = x < 640,
              foot = [BLOOM_AT[0] + tugs(q) + (left ? -6 : 6), BLOOM_AT[1] - 8];
            let end = [x, y + 6],
              sag = 34,
              gone = false;
            if (j === YEL) {
              if (q < CUT) {
                end = [Y.at[0], Y.at[1] + 2];
                sag = lerp(34, 1.5, sstep(q, 0, 1.6));
              } else {
                const u = E.out(norm(q, CUT, CUT + 2.6));
                end = [lerp(WAY[2][0], ROOT[0] + 34, u), lerp(WAY[2][1], ROOT[1] + 74, u)];
                sag = 10 * Math.sin(q * 6) * (1 - u);
                gone = q > CUT + 3.2;
              }
            }
            return gone || Bx.w < 60
              ? null
              : {
                  a: [(end[0] - Bx.x) * HK, (flat(end[1]) - Bx.y) * HK],
                  b: [(foot[0] - Bx.x) * HK, (flat(foot[1]) - Bx.y) * HK],
                  sag: sag * HK * Bx.flat,
                  c: SOUL[name].map((k) => k * 0.8),
                };
          }).filter(Boolean);
        house.set({
          x: P[0],
          y: P[1],
          z: P[2],
          w: Bx.w * HK,
          h: Bx.h * HK,
          dot: 1.5 * HK,
          line: 4,
          dents: [],
          time: t,
          runs: 0.35,
          wires,
        });
        if (Bx.flat > 0.06) {
          SOULS.forEach(([name, x, y], j) => {
            if (j === YEL) return;
            const p = spot(x, flat(y + 2 * Math.sin(t * 2.1 + j * 1.3)), ZH - 2);
            IN.push({ k: 'heart', x: p[0], y: p[1], z: p[2], s: LIFESIZE, sy: Bx.flat, c: SOUL[name], lay: 1, bri: 1 });
          });
          for (const [x, y, k, j] of seedsAt((START - M6) / SIX + q)) {
            const p = spot(x, flat(y), ZH - 1);
            IN.push({
              k: 'seed',
              x: p[0],
              y: p[1],
              z: p[2],
              s: 0.58 * LIFESIZE * k,
              sy: Bx.flat,
              r: ((START - M6) / SIX + q) * 0.9 + j,
            });
          }
        }
      } else house.set(null);
      st.Bx = Bx;
      inBox.set(IN);

      const T = [];
      if (G && q >= 20 && q < SHOT) {
        const a = place(...G.M, ZH - 60 - 560 * sstep(q, 32, 41), c),
          p = spot(...G.T, depth(q)),
          l = Math.hypot(G.M[0] - G.T[0], G.M[1] - G.T[1]),
          k = lerp(Math.max(1, 1500 / Math.max(l, 1)), 1, sstep(q, 32, 38)),
          b = a.map((e, j) => e + (p[j] - e) * k),
          grow = E.out(norm(q, 20, 20.9));
        if (l > 7) T.push({ a, b, w: 2.2 / per(c, a[2]), c: [1, 0.06, 0.05], to: grow });
      }
      if (q >= CUT && q < CUT + 1.7) {
        const u = (q - CUT) / 1.7,
          r = 34 * E.out(u),
          M = WAY[2];
        for (let j = 0; j < 7; j++) {
          const a = 0.4 + (j * 6.283) / 7 + 0.5 * hash(j),
            l = 0.55 + 0.75 * hash(j + 9),
            p = (d) => spot(M[0] + Math.cos(a) * d * l, M[1] + Math.sin(a) * d * l, ZH + 2);
          T.push({
            a: p(8 + r),
            b: p(8 + r + 15 * (1 - u)),
            w: 3.4 * HK * (1 - 0.5 * u),
            c: u < 0.2 ? [1, 1, 1] : [1, 1, 0.1],
          });
        }
      }
      thin.set(T);
    },
    pose(t, c) {
      const { q, blow, ago, w, blink, Y, G, Bx } = st,
        qs = since(t),
        u = clamp((t - tf) / SH + 0.5),
        z = lens(qs),
        still = { ...z },
        shot = q >= SHOT;
      Object.assign(c, z);
      c.y += (12 * Math.min(1.7, blow[1]) * kick(ago, shot && q < SHOT + 2 ? 0.2 : 0.16, 0.45)) / z.zoom ** 0.6;
      c.roll += 0.6 * blow[1] * blow[2] * kick(ago, 0.17, 0.3);
      c.x += (5 * wander(t * 1.3, 3)) / z.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / z.zoom;
      if (shot) him.off();
      else him.shut(u);
      deep.set({
        red: shot ? 0 : 0.16 + 0.22 * w,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });
      inBox.shut(u);
      house.show();
      thin.show();
      veil.vis = q < 3;
      veil.v0 = [0.82, 0.82, 0.86, 0.42 * (1 - E.out(norm(q, 0, 2.6)))];
      if (Bx && Bx.flat > 0.06) {
        const angry = q < CUT,
          n = angry ? `spr_floweyevil_${Math.floor(t * 8) % 2}` : 'spr_floweysideshock_0',
          tug = tugs(qs),
          foot = BLOOM_AT[1],
          P = spot(BLOOM_AT[0] + tug, Bx.y + (foot - Bx.y) * Bx.flat, ZH + 2);
        small.at(n);
        small.put(P[0], P[1], { sy: Bx.flat, rz: angry ? -0.5 * tug : tug * 0.6 });
      }

      const g = hand(qs);
      for (const n of names) {
        const { p, dark } = GUNS[n],
          on = !!G && !shot && G.n === n;
        p.vis = on;
        dark.vis = on && (n === 'side' || n === 'turn' || n === 'near');
        if (!on) continue;
        const zz = ZH - 60,
          k = per(z, zz),
          [mw, mh, mx, my, hw, hh] = GUN[n],
          P = place(...g.M, zz, z),
          f = norm(qs, ...LOADS),
          lit = qs >= LOADS[0],
          bri = 0.92 + 0.1 * w * blink;
        for (const [a, d] of [
          [p, 0],
          [dark, 1],
        ]) {
          const D = d ? place(g.M[0] - 46, g.M[1] + 62, zz, z) : P;
          a.x = D[0] - mx;
          a.y = D[1] - my;
          a.z = zz;
          a.s = g.s / k;
          a.rz = (g.r * 180) / Math.PI;
          a.v0 = [mw, mh, LONG[n] || 0, bri];
          a.v1 = [d, 4.4, 0.55, hh];
        }
        const flare = BLINKS.reduce((m, b) => Math.max(m, qs >= b ? Math.exp((-(qs - b) * SIX) / 0.09) : 0), 0),
          inside =
            qs < COCKED
              ? 0.75 * sstep(f, 0.93, 1)
              : 0.55 + 0.55 * Math.exp((-(qs - COCKED) * SIX) / 0.12) + 0.1 * Math.sin(qs * 2.2),
          V = inVein(f);
        p.v2 = n === 'side' && lit ? [...V, 185, 1.05 * (1 - sstep(qs, COCKED, COCKED + 1.6))] : [0, 0, 1, 0];
        p.v3 = [mx, my, hw, (n === 'side' || n === 'turn' ? inside : n === 'near' ? 0.5 : 0.36) + 1.1 * flare];
      }

      if (shot && !S.keeping) {
        const k = per(still, NEAR - 20),
          P = place(-OVER[0], -OVER[1], NEAR - 20, still);
        grit.show((qs - SHOT) * SIX, { heap: 1 });
        grit.p.x = P[0];
        grit.p.y = P[1];
        grit.p.z = NEAR - 20;
        grit.p.s = 1 / k;
      } else grit.p.vis = false;

      const O = [],
        H = inRoom(qs),
        age = (qs - SHOT) * SIX,
        vv = [heart(qs + 0.15), heart(qs - 0.15)],
        sp = [vv[0][0] - vv[1][0], vv[0][1] - vv[1][1]],
        fast = shot ? 0 : clamp(Math.hypot(...sp) / 11),
        side = Math.abs(sp[0]) > Math.abs(sp[1]);
      if (Y && !shot) {
        const y = other(Math.min(qs, TAKEN - 1e-3)),
          p = spot(...y.at, ZH - 1);
        O.push({
          k: 'heart',
          x: p[0],
          y: p[1],
          z: p[2],
          s: LIFESIZE * y.size,
          r: y.r,
          sx: y.sx,
          sy: y.sy,
          c: SOUL.yellow,
          lay: 1,
          bri: 1,
        });
      }
      if (G && !shot && (G.n === 'front' || G.n === 'muzzle' || G.n === 'near') && !S.keeping) {
        const zz = ZH + 20,
          p = place(...g.M, zz, z),
          half = GUN[G.n][4] * g.s,
          blinked = BLINKS.reduce(
            (m, b) => Math.max(m, qs >= b ? 1 + 0.35 * Math.exp((-(qs - b) * SIX) / 0.12) : 0),
            0,
          ),
          size =
            G.n === 'muzzle'
              ? (qs < BLINKS[1] ? 0.25 + 0.03 * (qs - 44) : 0.38 + 0.07 * (qs - 46)) *
                (1 + 0.6 * (Math.max(1, blinked) - 1))
              : 0.5;
        O.push({
          k: 'heart',
          x: p[0],
          y: p[1],
          z: p[2],
          s: (half * 2 * size) / 16 / per(z, zz),
          r: Math.PI,
          c: [1, 0.93, 0.02],
          lay: 1,
          bri: G.n === 'near' ? 0.7 : 0.62 + 0.38 * Math.min(1, Math.max(0, blinked - 1) / 0.35),
        });
      }
      if (!S.keeping) {
        const one = (dx, col, o, k = 1) => ({
          k: 'heart',
          x: H[0] + dx / per(z, H[2]),
          y: H[1],
          z: H[2] + o,
          s: LIFESIZE * k,
          r: shot ? Math.PI : 0,
          sx: 1 + (side ? 0.12 : -0.08) * fast,
          sy: 1 + (side ? -0.08 : 0.12) * fast,
          c: col,
          lay: 1,
          bri: 1,
        });
        if (shot && age < 0.13) {
          const d = 26 * Math.exp(-age / 0.05);
          O.push(one(-d, [1, 0.1, 0.13], 0), one(d, [0.02, 0.9, 0.92], 0));
        }
        if (shot)
          for (const [a, b] of [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
            [-0.8, -0.8],
            [0.8, -0.8],
            [-0.8, 0.8],
            [0.8, 0.8],
          ]) {
            const e = one(0, [0.2, 0.085, 0.02], 1, 1 + 0.5 * kick(age, 0.22, 0.3));
            e.x += a * 1.15 * LIFESIZE;
            e.y += b * 1.15 * LIFESIZE;
            if (age > 0.034) O.push(e);
          }
        O.push(
          one(
            0,
            shot ? (age < 0.034 ? [1, 1, 1] : SOUL.yellow) : [1, 0, 0],
            2,
            shot ? 1 + 0.5 * kick(age, 0.22, 0.3) : 1,
          ),
        );
      }
      fly.set(O);
      fly.shut(0);
      was.vis = life.vis = true;
      under.vis = shot;
      life.clip = [0, 0, wide * LIFE.at(-1)[1], 26];
    },
  };
}
export const A6 = [{ id: 'a6', name: '警报 6 · 子弹是它', t0: START, t1: SNOW, build }];
