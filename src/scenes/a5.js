import { E, SIX, bar as B, clamp, lerp, norm, sstep, hash, kick, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES, LOOPS, RINGS } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { blooms } from '../ui/bloom.js';
import { shots } from '../ui/shots.js';
import { SOUL } from '../ui/pix.js';
import { TAPE } from '../ui/light.js';
import { LIFESIZE } from './m1.js';
import { flower as BLOOMS, heart as BEFORE, lens as STOOD, LIFE, clear } from './m5.js';

export const CALL = [0, 1, 2, 3].map((n) => B(162 + n)),
  START = CALL[0],
  SNOW = B(166),
  when = (q) => START + q * SIX,
  since = (t) => (t - START) / SIX;

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const BURST = 0.6,
  COMES = 8.6,
  SWATS = [20, 30, 40],
  LIFTS = [22.2, 32],
  GULP = [31.5, 39.6],
  WALL = 42.9,
  OIL = 48,
  TOUCH = 57.2,
  BOILS = 59.5;
const RAD = Math.PI / 180,
  F = 1559.3,
  NEAR = 1100;

const P0 = STOOD(256),
  cam = rig([
    [-1, { x: P0.x, y: P0.y, zoom: P0.zoom }],
    ...[
      [0.2, { zoom: 0.765 }, 0.4, 0.8],
      [8.6, { x: 652, zoom: 0.755 }, 0.6, 1],
      [20, { x: 640, zoom: 0.785 }, 0.12, 0.5],
      [22.5, { x: 634, zoom: 0.76 }, 0.5, 1],
      [30, { x: 640, zoom: 0.79 }, 0.12, 0.5],
      [32.5, { x: 640, zoom: 0.75 }, 0.6, 1],
    ].map(([q, v, a, b]) => [q * SIX, v, a, b]),
  ]);
export const lens = (q) => {
  const v = cam(q * SIX);
  return { x: v.x, y: v.y, z: P0.z || 0, zoom: v.zoom, yaw: 0, pitch: 0, roll: 0, fov: 26 };
};

export const per = (c, z) => F / (F / c.zoom + c.z - z),
  place = (X, Y, z, c) => {
    const k = per(c, z);
    return [c.x + (X - 640) / k, c.y + (Y - 360) / k, z];
  };

const BIG = 270,
  PACE = 33,
  RUNS = 36,
  S0 = BEFORE(256),
  K0 = per(P0, S0[2]);
const STOOD_AT = [640 + (S0[0] - P0.x) * K0, 360 + (S0[1] - P0.y) * K0];

export const AIMS = [
  [719, 430],
  [318, 372],
  [640, 360],
];
const IN = [
  [0.5, 0.06],
  [0.845, 0.085],
  [0.24, 0.6],
  [-0.27, 0.07],
  [0.0, -0.045],
];
const timed = (P, q0, v) => {
    let q = q0;
    return P.map((p, i) => {
      if (i) q += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) / v;
      return [q, ...p];
    });
  },
  at = (K, q) => {
    const i = Math.min(
        K.length - 2,
        Math.max(
          0,
          K.findLastIndex((k) => q >= k[0]),
        ),
      ),
      u = clamp((q - K[i][0]) / (K[i + 1][0] - K[i][0]));
    return [lerp(K[i][1], K[i + 1][1], u), lerp(K[i][2], K[i + 1][2], u)];
  },
  round = (K, q) => {
    const o = [0, 0];
    for (let i = -2; i <= 2; i++) {
      const p = at(K, q + i * 0.09);
      o[0] += p[0] / 5;
      o[1] += p[1] / 5;
    }
    return o;
  };

const steps = (v, from, L) => {
  const o = [from];
  for (const [q, ...p] of L) {
    const z = o.at(-1).slice(1);
    o.push([q, ...z], [q + Math.hypot(p[0] - z[0], p[1] - z[1]) / v, ...p]);
  }
  return o;
};
export const RUN = steps(
    RUNS,
    [0, ...STOOD_AT],
    [
      [11.4, 390, 545],
      [24.9, 611, 556],
      [33.15, AIMS[2][0] + BIG * IN[0][0], AIMS[2][1] + BIG * IN[0][1]],
    ],
  ),
  CAUGHT = timed(IN, SWATS[2], PACE / BIG);

const PULLS = [
    [58.2, 1, 0.05],
    [60.0, -1, 0.034],
    [61.7, 1, 0.018],
  ],
  stuck = (q) =>
    PULLS.reduce(
      (o, [s, m, h]) =>
        o +
        (q < s
          ? 0
          : m *
            h *
            (q < s + 0.8 ? E.out((q - s) / 0.8) : Math.exp(-(q - s - 0.8) / 0.35) * Math.cos((q - s - 0.8) * 3))),
      0,
    );
export const inPan = (q) => {
  const p = round(CAUGHT, Math.min(q, TOUCH + 0.3));
  return [p[0] + stuck(q), p[1] - 0.3 * Math.abs(stuck(q))];
};

export const END = (160 / 16 / (LIFESIZE * K0)) * BIG,
  inside = (q) => {
    const R =
        q < 43.5
          ? lerp(BIG, 440, 1 - (1 - norm(q, SWATS[2], 43.5)) ** 2)
          : Math.exp(lerp(Math.log(440), Math.log(END), sstep(q, 45, 63.4) ** 1.1)),
      h = inPan(q),
      k = sstep(q, 49, 60),
      w = sstep(q, SWATS[2], 45) * (1 - k);
    return {
      R,
      x: lerp(AIMS[2][0], 640, sstep(q, 40, 43)) - R * (k * h[0] + 0.12 * w * h[0]),
      y: lerp(AIMS[2][1], 352, k) - R * (k * h[1] + 0.12 * w * h[1]),
    };
  };

export const heart = (q) => {
  if (q < SWATS[2]) return [...round(RUN, q), LIFESIZE * per(lens(q), NEAR)];
  const p = inPan(q),
    I = inside(q);
  return [I.x + p[0] * I.R, I.y + p[1] * I.R, (LIFESIZE * K0 * I.R) / BIG];
};

const HELD = [
  [COMES, 1650, 250, 176, -10, -14, 46, 'lin'],
  [12.2, 1010, 330, 164, -6, 10, 26, 'out'],
  [15.4, 890, 372, 150, 2, 6, 20, 'io'],
  [17.6, 796, 382, 128, 6, -24, 14, 'io'],
  [18.7, 780, 392, 122, 7, -28, 12, 'out'],
  [SWATS[0], ...AIMS[0], BIG, 5, 0, 0, 'in'],
  [LIFTS[0], ...AIMS[0], BIG, 5, 0, 0, 'lin'],
  [24.0, 650, 384, 176, 1, 16, 16, 'out'],
  [26.6, 376, 334, 142, -5, -10, 18, 'io'],
  [28.7, 342, 326, 120, -8, -28, 12, 'out'],
  [SWATS[1], ...AIMS[1], BIG, -6, 0, 0, 'in'],
  [LIFTS[1], ...AIMS[1], BIG, -6, 0, 0, 'lin'],
  [34.0, 450, 306, 168, -14, 18, 14, 'out'],
  [36.8, 700, 244, 112, -30, -20, 10, 'io'],
  [38.6, 716, 236, 100, -33, -34, 6, 'out'],
  [SWATS[2], ...AIMS[2], BIG, -30, 0, 0, 'in'],
];

export const pan = (q) => {
  if (q < COMES || q > 43.5) return null;
  const i = Math.min(
      HELD.length - 2,
      HELD.findLastIndex((k) => q >= k[0]),
    ),
    A = HELD[i],
    C = HELD[i + 1],
    n = SWATS.findLast((s) => q >= s),
    hit = n === undefined ? 0 : Math.exp((-(q - n) * SIX) / 0.06);
  if (q >= SWATS[2]) {
    const I = inside(q);
    return { x: I.x, y: I.y, r: I.R, a: -30, rx: 0, ry: 0, on: hit };
  }
  const x = norm(q, A[0], C[0]),
    u = C[7] === 'in' ? x ** 2.4 : C[7] === 'out' ? E.out(x) : C[7] === 'io' ? sstep(x, 0, 1) : x,
    v = A.slice(1, 7).map((e, j) => lerp(e, C[j + 1], u)),
    far = 1 - v[2] / BIG;
  return {
    x: v[0] + 9 * far * wander(q * 0.3, 4),
    y: v[1] + 9 * far * wander(q * 0.27, 9),
    r: v[2],
    a: v[3] + 5 * far * wander(q * 0.2, 14),
    rx: v[4],
    ry: v[5],
    on: hit,
  };
};

const HEAD =
  'float h1(vec2 p){ vec3 v = fract(vec3(p.xyx)*.1031); v += dot(v, v.yzx + 33.33); return fract((v.x + v.y)*v.z); }\nfloat n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); }\nfloat fb(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 5; i++){ s += a*n1(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p + 3.7; a *= .5; } return s; }\n';

const SOOT =
  HEAD +
  `vec4 draw(vec2 q){ vec2 p = q - uSize*.5; float r = length(p), a = atan(p.y, p.x), R = uV0.x, s = uV0.z; vec2 k = vec2(cos(a), sin(a)); float w = fb(k*1.7 + s), v = fb(k*6. + s*3.), x = fb(p*.055 + s), y = fb(p*.21 + s), d = r - R - 7.*(w - .5);
  float much = smoothstep(.30, .62, w*.75 + v*.35), wide = 4. + 13.*much, soot = smoothstep(wide, wide*.25, abs(d + 2.))*(.25 + .95*smoothstep(.28, .62, x*.6 + y*.5))*mix(.42, 1., much), crisp = smoothstep(2.2, .5, abs(d - 4.5 - 3.*(v - .5)))*smoothstep(.30, .55, v)*.8;
  float drag = smoothstep(70., 0., d)*step(0., d)*smoothstep(.52, .78, fb(vec2(dot(k, vec2(37., 11.)), r*.010 + s)))*.42*much, drops = 0.; vec2 g = floor(p/11.), c = (g + .2 + .6*vec2(h1(g + s), h1(g + s + 9.)))*11.; float z = h1(g*1.7 + s); if(z > .80 && abs(length(c) - R - 14.) < 52.*h1(g + 2.)) drops = smoothstep(1.0 + 3.6*h1(g + 4.)*h1(g + 5.), .3, length(p - c))*.85;
  float A = clamp(soot + crisp + drag + drops, 0., 1.)*uV0.w, wetness = smoothstep(2.4, .4, abs(d + 7. + 4.*(w - .5)))*smoothstep(.45, .9, .5 + .5*sin(a - 2.3))*(.30 + .5*uV0.y); vec3 col = mix(vec3(.022, .013, .010), vec3(.15, .085, .040), clamp(.7*y + .5*drag, 0., 1.)); return vec4(col*A + vec3(1., .92, .80)*wetness*.6*uV0.w, clamp(A + wetness*.4*uV0.w, 0., 1.)); }`;

const INSIDE =
  HEAD +
  `
float soft(vec2 p){ vec2 e = p - uV2.yz; float r = length(e), t = uV3.x; vec2 k = e/max(r, 1e-4); return r - uV2.x*(1. + .20*(fb(k*1.7 + vec2(t*.22, 3.)) - .5) + .07*(n1(p*4. + t*.2) - .5)); }
float front(vec2 p){ return soft(p) - .020*(n1(p*19.) - .5) - .012*(n1(p*47.) - .5); }
float boil(vec2 p, float s, float much){ float o = 0.; for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 g = floor(p) + vec2(i, j); float a = h1(g + s*17.), b = uV3.x*(1.3 + 2.1*a) + a*9., T = fract(b); vec2 c = g + .5 + .62*(vec2(h1(g + floor(b)*1.7 + 3.), h1(g + floor(b)*2.3 + 8.)) - .5); if(h1(g*1.3 + floor(b) + s) > much) continue; float R = (.13 + .36*h1(g + floor(b) + 5.))*pow(T, .4), x = length(p - c)/R; if(x < 1.) o = max(o, pow(1. - x*x, .75)*R); } return o; }
float high(vec2 p){ float d = soft(p), t = uV3.x, m = length(p - uV1.xy), h = .070*(1. - exp(-max(d, 0.)/.020)) + .035*(1. - exp(-max(d, 0.)/.16)); vec2 w = vec2(n1(p*2.3 + t*.5), n1(p*2.3 - t*.4 + 7.)); h += (.060*n1(p*2.4 + 1.3*w + vec2(t*.6, 0.)) + .014*n1(p*6.5 + 1.6*w - vec2(0., t*.9)))*smoothstep(0., .16, d);
  float hot = uV2.w; if(hot > 0.){ float near = exp(-pow(max(m - uV1.z*1.25, 0.)/(uV1.z*1.1), 2.)), mask = clamp(1.3*near + 1.1*smoothstep(.36, .58, fb(p*4.6 + 4.)), 0., 1.)*hot; h += (.105*boil(p*10., 1., .70*mask) + .062*boil(p*19. + 5., 2., .85*mask) + .034*boil(p*37. + 9., 3., .95*mask))*smoothstep(uV1.z*.95, uV1.z*1.25, m); }
  return h + .028*smoothstep(uV1.z*1.75, uV1.z*.95, m)*uV1.w; }
vec3 room(vec3 r, float L){ vec3 a = normalize(vec3(.62*cos(L), .62*sin(L), .95)), b = normalize(vec3(-cos(L)*.9, -sin(L)*.6, .55)); vec3 x = normalize(cross(a, vec3(0., 1., 0.))), y = cross(x, a); vec2 u = vec2(dot(r, x), dot(r, y))/max(dot(r, a), .05); float box = smoothstep(.30, .24, abs(u.x))*smoothstep(.20, .15, abs(u.y))*step(0., dot(r, a))*(1. - .75*smoothstep(.018, .008, abs(u.x))); return vec3(1., .95, .82)*1.7*box + vec3(.95, .80, .62)*.30*pow(max(dot(r, b), 0.), 9.) + vec3(.10, .13, .11)*(.35 + .65*max(r.y*-1., 0.)); }
vec4 draw(vec2 q){ vec2 p = (q - uV0.xy)/uV0.z; float r = length(p), L = uV3.z, d = front(p), oil = smoothstep(-.002, .005, d)*step(uV2.x, 1.2), m = length(p - uV1.xy); vec2 bend = vec2(0.); vec3 n = vec3(0., 0., 1.);
  if(oil > 0.){ float e = .0022, h0 = high(p); n = normalize(vec3(h0 - high(p + vec2(e, 0.)), h0 - high(p + vec2(0., e)), e*1.55)); bend = -n.xy*.030*smoothstep(0., .12, d); }

  vec2 u = p + bend, s = mat2(.8660, .5, -.5, .8660)*u; vec2 S = (vec2(375., 380.) + s*297.)/vec2(2400., 756.); vec3 a = texture(uPa, .5 + u*.4751).rgb, a0 = textureLod(uPa, .5 + u*.4751, 4.5).rgb, b0 = textureLod(uPb, S, 1.6).rgb; vec3 c = pow(b0, vec3(.88))*1.34*clamp(a/max(a0, vec3(.02)), .35, 2.2); float fine = n1(u*uV0.z*.31) - .5, gr = fb(u*uV0.z*.045); c *= 1. + (.22*fine + .30*(gr - .5))*smoothstep(430., 1100., uV0.z);
  vec2 lp = .60*vec2(cos(L), sin(L)); c *= .52 + .95*exp(-dot(u - lp, u - lp)*1.5); c += vec3(1., .88, .72)*.16*smoothstep(.77, .86, r)*smoothstep(1., .93, r)*pow(max(dot(normalize(p + 1e-4), -vec2(cos(L), sin(L))), 0.), 6.);

  float glow = exp(-m*m/(uV1.z*uV1.z*6.)); c += mix(vec3(1., .06, .03), vec3(.10, .75, .12), uV1.w)*glow*mix(.42, .22, uV1.w)*(.25 + c*2.6); c *= 1. - .60*smoothstep(uV1.z*1.5, uV1.z*.5, length(p - uV1.xy - vec2(.10, .28)*uV1.z))*(1. - oil);
  if(oil > 0.){ float deep = .55*(1. - exp(-d/.03)) + 1.5*smoothstep(0., .5, d); vec3 A = exp(-deep*vec3(1.75, .62, 2.3)), o = c*A*1.25 + vec3(.030, .120, .018)*(1. - exp(-deep*1.1))*(.6 + .8*exp(-dot(p - lp, p - lp)*1.3)); vec3 R = reflect(vec3(0., 0., -1.), n); float F = .055 + .95*pow(1. - max(n.z, 0.), 4.), g1 = dot(R, normalize(vec3(.62*cos(L), .62*sin(L), .95))), g2 = dot(R, normalize(vec3(-.5*cos(L) + .3, -.5*sin(L), .95))); o += room(R, L)*F*vec3(.86, 1., .74) + vec3(.86, 1., .70)*(.50*smoothstep(.945, .998, g1) + .16*smoothstep(.80, .97, g1) + .20*smoothstep(.955, .998, g2)); o *= 1. - .55*smoothstep(uV1.z*1.75, uV1.z*1.05, m)*uV1.w; c = mix(c, o, oil); } else c *= 1. - .50*smoothstep(-.045, .0, d)*step(uV2.x, 1.2);

  float up = pow(max(-p.y/max(r, 1e-4)*.75 + .25*fb(p*2.), 0.), 1.4); c += vec3(1., .055, .03)*uV3.y*up*(.55*smoothstep(.030, .0, abs(r - .995)) + .30*smoothstep(.30, .0, abs(r - .98))*(.3 + 2.*c.r)); float in_ = smoothstep(1.004, .997, r); return vec4(c*(1. + 1.4*uV3.w)*in_, 1.)*mix(in_, 1., uV0.w); }`;

const HAND = `vec4 draw(vec2 q){ vec2 u = vec2(q.x > 2394. ? 4788. - q.x : q.x, q.y)/vec2(2400., 756.); if(uV1.x > .5){ float a = textureLod(uPa, u, uV1.y).a*smoothstep(0., 75., q.x)*smoothstep(0., 75., q.y)*smoothstep(756., 690., q.y); return vec4(0., 0., 0., a*uV1.z); } vec4 c = texture(uPa, u); if(c.a < .004) return vec4(0.); vec3 b = c.rgb/c.a; float in_ = smoothstep(300., 262., length(q - vec2(375., 380.))); b = pow(b, vec3(.88))*mix(1.10, 1.34, in_); return vec4(b*uV0.rgb*uV0.w*c.a, c.a); }`;

const HALF = Object.fromEntries(
    [1, 2].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)]),
  ),
  LEN = (id) => HALF[id][0] + HALF[id][1];
const on = (id, l) => {
    const [cx, cy, rx, ry, a, b] = RINGS[id],
      w = lerp(a, b, l / LEN(id));
    return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
  },
  turned = (id, deg) => {
    const [, , , , a, b] = RINGS[id];
    return ((deg * RAD - a) / (b - a)) * LEN(id);
  };
const WAY = (() => {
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
  TOTAL = WAY.at(-1).s2;
const lightAt = (s) => {
    for (const q of WAY) {
      if (s <= q.s1) return on(q.id, q.a + Math.sign(q.b - q.a) * Math.max(0, s - q.s0));
      if (s <= q.s2) {
        const k = (s - q.s1) / (q.s2 - q.s1);
        return [lerp(q.end[0], q.next[0], k), lerp(q.end[1], q.next[1], k)];
      }
    }
    return [309, 62];
  },
  swallowed = (q) => TOTAL * E.io(norm(q, ...GULP)),
  GREEN = [0.1, 0.95, 0.16];

const BLOWS = [
    [0, 0.7, 0],
    [SWATS[0], 1.9, 1],
    [SWATS[1], 1.9, -1],
    [SWATS[2], 2.4, 1],
    [WALL, 0.7, -1],
    [OIL, 0.35, 0],
    [TOUCH, 0.8, 0],
  ],
  SH = 0.0092,
  GONE = 42.2;

const DRY = [
  [OIL - 0.6, 1.3],
  [49.2, 0.93],
  [50.6, 0.76],
  [52.2, 0.58],
  [54, 0.42],
  [55.8, 0.26],
  [TOUCH, 0.09],
  [58.2, 0],
];
export const dry = (q) => {
  if (q < DRY[0][0]) return [2, 0, 0];
  const i = Math.min(
      DRY.length - 2,
      DRY.findLastIndex((k) => q >= k[0]),
    ),
    r = lerp(DRY[i][1], DRY[i + 1][1], norm(q, DRY[i][0], DRY[i + 1][0])),
    k = sstep(q, 49, 56);
  return [r <= 0 ? -0.2 : r, lerp(0.02, -0.03, k), lerp(0.02, -0.03, k)];
};

async function build(S) {
  const [him, swat, iron] = await Promise.all([
      giant(S),
      S.image('assets/pan/swat.png', true),
      S.image('assets/pan/in.png', true),
    ]),
    deep = abyss(S),
    bloom = await blooms(S, him),
    fly = await shots(S, { n: 4, order: 51 });
  fly.p.fresh = true;
  const [shade, hand] = [0, 1].map((i) =>
      S.add({ frag: HAND, texs: [swat], w: 3900, h: 756, px: 375, py: 380, order: 40 + 0.1 * i, vis: false }),
    ),
    rings = [0, 1].map((i) => S.add({ frag: SOOT, w: 720, h: 720, px: 360, py: 360, order: 41 + 0.1 * i, vis: false })),
    pit = S.add({ frag: INSIDE, texs: [iron, swat], w: 1400, h: 800, px: 0, py: 0, order: 45, vis: false });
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
    was = plain({ v0: [0.47, 0, 0, 0] }),
    life = plain({ order: 61, v0: [1, 1, 0.02, 0] });
  let tf = 0,
    st = null;
  return {
    cuts: [],
    dom(t, fx) {
      tf = t;
      const q = since(t),
        v = t - START,
        tick = Math.floor(t * 30),
        c = lens(q),
        H = heart(q),
        here = place(H[0], H[1], NEAR, c),
        h3 = [here[0] / 2, (here[1] + 120) / 2, here[2] / 2],
        i = Math.min(3, Math.floor(q / 16)),
        w = siren(t),
        blink = i < 2 ? (Math.floor(((q % 16) * SIX) / 0.21053) % 2 ? 0.3 : 1) : 1,
        blow = BLOWS.findLast((b) => q >= b[0]) || [0, 0, 0],
        ago = (q - blow[0]) * SIX,
        hard = blow[1] * Math.exp(-ago / 0.1),
        s = swallowed(q),
        L = lightAt(s),
        burst = q >= BURST ? Math.exp((-(q - BURST) * SIX) / 0.16) : 0;
      Object.assign(fx, { vignette: 0.26, bloom: 0.15 });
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
      st = { q, c, blow, ago, hard, w, blink };
      if (q >= GONE) {
        bloom.set([]);
        return;
      }

      const target = (id) => {
        const x = since(Math.floor(t * 9 + hash(id * 1.3)) / 9);
        if (x < BURST + 0.6) return [325, 390];
        if (x < 4.5) return [193, 130];
        const p = pan(x),
          g = heart(clamp(x, 0, 39)),
          a = place(
            p && hash(id * 2.9 + Math.floor(x / 5)) < 0.45 ? p.x : g[0],
            p && hash(id * 2.9 + Math.floor(x / 5)) < 0.45 ? p.y : g[1],
            NEAR,
            c,
          );
        return [a[0] / 2, (a[1] + 120) / 2];
      };
      const look = (g, i) => {
        const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : EYES[i] || [320, 200],
          G = target(g === 'eye' ? 40 + i : i),
          size = g === 'eye' ? [17, 9] : [24, 12],
          m = Math.min(1, Math.hypot(G[0] - ex, G[1] - ey) / 60);
        let a = Math.atan2(G[1] - ey, G[0] - ex);
        if (g === 'eyes') a -= EYES[i][4] * RAD;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const how = (g, i, o) => {
        if (
          [
            'mon',
            'burst',
            'flip',
            'jaw',
            'flesh',
            'trunk',
            'bark',
            'roots',
            'tails',
            'arum',
            'stalk',
            'maw',
            'vines',
            'dodder',
          ].includes(g) ||
          (g === 'loops' && o.loop === 3)
        )
          return null;
        if (g === 'eyes')
          return EYES[i][5] || Math.hypot(EYES[i][0] - 320, EYES[i][1] - 215) < 136 ? null : clear(g, i, o, 256);
        if (g === 'arm') return { dy: -10, dz: 16 };
        if (g === 'six') return { glow: 0.1, ...clear(g, i, o, 256) };
        if (g === 'thorn' || g === 'pipe') return clear(g, i, o, 256);
        if (g === 'loops' && !o.side && o.loop < 3) {
          const x = WAY.find((k) => k.id === o.loop),
            l = x.a + Math.sign(x.b - x.a) * (s - x.s0),
            off = Math.max(0, x.s0 - s, s - x.s1),
            near = q >= GULP[0] - 0.2 ? clamp(1 - off / 40) : 0,
            first =
              o.loop === 1
                ? Math.max(0.55, w) * sstep(q, BURST - 0.1, BURST + 0.6) * (burst > 0.35 ? 0.55 + 0.75 * (tick % 2) : 1)
                : 0,
            jump = o.loop === 1 ? burst : 0;
          return {
            soul: 2,
            glow: 2.0 * near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: Math.sign(x.b - x.a) * 80,
            base: 1.9 * first,
            through: 0.9,
            fat: 1 + 0.06 * first + 0.4 * jump,
            dx: 9 * jump * (hash(tick) - 0.7),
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
          lid: (i, you) => (you ? 3 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.03 ? 1 : 3),
        }),
        held = 2.6 * Math.exp(-q / 5),
        Fl = { ...BLOOMS(256 + 8 * (1 - Math.exp(-q / 8))), wave: 2.2 * (256 + q) * SIX };
      Fl.hole += 10 * wander(q * 0.11, 3) - 16 * Math.min(1.2, hard);
      Fl.wobble = [5 * (256 + q) * SIX, 0.5 + 0.8 * Math.min(1, hard)];
      Fl.hair = [clamp(held, 0, 1.2) * 0.8, 34, 1, Math.min(2.6, held)];
      Fl.to = [0, 0, 0, 0];
      Fl.goes = [0, 0, 0, 0, 0];
      Fl.tint = [1, 1, 1];
      bloom.set([Fl]);

      const front = [],
        ring = w * sstep(q, BURST - 0.1, BURST + 0.6) * (1 + 1.6 * burst);
      if (ring > 0) front.push([194, 131, 14 + 60 * burst, 3.6 * ring, GREEN, 62 + 70 * burst]);
      if (q >= GULP[0] && q < GULP[1] + 1) front.push([L[0], L[1], 24, 4.2, GREEN, 76]);
      front.push(
        [h3[0], h3[1] - 130, h3[2] + 120, 0.5, [0.92, 0.95, 1], 200],
        [320, 190, 420, 0.55, [1, 0.94, 0.88], 300],
      );
      him.set(parts, hoses, {
        lamp: [318, 96, 190, v < 0.05 ? 1.6 : 0.3 + 2.1 * w * (0.8 + 0.2 * blink)],
        colour: v < 0.05 ? [0.84, 0.93, 1] : [1, 0.085, 0.055],
        reach: 330,
        red: [320, 200, 0.42, 460],
        face: v < 0.05 ? PIC.laugh + 17 : PIC.alarm + 4,
        late: PIC.alarm + 4,
        bright: 1.25,
        snow: 0.03,
        torn: (v < 0.12 ? 8 : 0) + 7 * Math.min(1.5, hard) * (q > 1 ? 1 : 0),
        alarm: {
          red: w * blink,
          up: 0,
          words: true,
          heart: 1 + 0.5 * kick((q - GULP[1]) * SIX, 0.2, 0.3),
          light: 1.25,
          seen: 0,
          wave: 0,
        },
        clock: t,
        depth: 640,
        all: 0.024,
        front: front.slice(0, 4),
      });
    },
    pose(t, c) {
      const { q, blow, ago, w, blink } = st,
        qs = since(t),
        u = clamp((t - tf) / SH + 0.5),
        z = lens(qs);
      Object.assign(c, z);
      const deep_ = q >= SWATS[2];
      c.y += (12 * blow[1] * kick(ago, 0.14, 0.18)) / z.zoom ** 0.6;
      c.roll += 0.7 * blow[1] * blow[2] * kick(ago, 0.17, 0.16);
      c.x += (5 * wander(t * 1.3, 3)) / z.zoom;
      c.y += (4 * wander(t * 1.1, 8)) / z.zoom;
      const lit = q < GONE;
      if (lit) him.shut(u);
      else him.off();
      deep.set({
        red: lit ? 0.16 + 0.22 * w : 0,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });

      const p = pan(qs),
        k = per(z, NEAR - 15);
      for (const [i, a] of [shade, hand].entries()) {
        a.vis = !!p && q < GONE;
        if (!a.vis) continue;
        const far = 1 - p.r / BIG,
          off = i ? 0 : 60 + 170 * far,
          [X, Y] = place(p.x - 0.55 * off, p.y + off, NEAR - 15, z);
        a.x = X - 375;
        a.y = Y - 380;
        a.z = NEAR - 15;
        a.s = ((p.r / 297) * (i ? 1 : 1.06)) / k;
        a.rz = p.a;
        a.rx = p.rx;
        a.ry = p.ry;
        const g = 0.8 + 0.14 * w * blink;
        a.v0 = [1, lerp(0.92, 0.8, w * blink), lerp(0.9, 0.76, w * blink), g + 0.5 * p.on];
        a.v1 = [i ? 0 : 1, 4.2 + 1.6 * far, 0.62 - 0.22 * far, 0];
      }

      rings.forEach((a, i) => {
        const s = SWATS[i],
          on_ = q >= s - 0.02;
        a.vis = on_ && q < 42;
        if (!a.vis) return;
        const [X, Y] = place(...AIMS[i], NEAR - 10, z),
          K = per(z, NEAR - 10);
        a.x = X - 360;
        a.y = Y - 360;
        a.z = NEAR - 10;
        a.s = 1 / K;
        a.v0 = [
          BIG - 3,
          Math.exp((-(q - s) * SIX) / 0.5),
          3.1 + 5.7 * i,
          clamp(((q - s) * SIX) / 0.03) * (1 - norm(q, 40.4, 42)) * 0.94,
        ];
      });

      pit.vis = deep_;
      if (deep_) {
        const I = inside(qs),
          K = per(z, NEAR - 5),
          [X, Y] = place(-60, -40, NEAR - 5, z),
          h = inPan(qs),
          d = dry(qs),
          turn = E.io(norm(qs, 43.6, 47.6)),
          size = (8 * heart(qs)[2]) / I.R;
        pit.x = X;
        pit.y = Y;
        pit.z = NEAR - 5;
        pit.s = 1 / K;
        pit.a = norm(qs, SWATS[2] + 0.1, SWATS[2] + 0.9);
        pit.v0 = [I.x + 60, I.y + 40, I.R, norm(qs, SWATS[2] + 0.3, SWATS[2] + 1.8)];
        pit.v1 = [h[0], h[1], size, sstep(qs, TOUCH, TOUCH + 0.5)];
        pit.v2 = [d[0], d[1], d[2], norm(qs, BOILS, 62.6)];
        pit.v3 = [
          t,
          (qs < OIL ? 1 : 0.3) * w * blink * norm(qs, SWATS[2] + 0.5, SWATS[2] + 2),
          lerp(-2.35, 0.55, turn) + 0.1 * wander(qs * 0.2, 5),
          Math.exp(-ago / 0.05) * (blow[0] === SWATS[2] ? 0.35 : 0),
        ];
      }

      const H = heart(qs),
        Kh = per(z, NEAR),
        X = place(H[0], H[1], NEAR, z),
        age = (qs - TOUCH) * SIX,
        green = age >= 0,
        hit = kick((qs - WALL) * SIX, 0.13, 0.2),
        dir = [heart(qs + 0.15), heart(qs - 0.15)],
        sp = [dir[0][0] - dir[1][0], dir[0][1] - dir[1][1]],
        fast = qs < TOUCH ? clamp(Math.hypot(...sp) / 14) : 0,
        side = Math.abs(sp[0]) > Math.abs(sp[1]);
      const one = (dx, col, o) => ({
          k: 'heart',
          x: X[0] + dx / Kh,
          y: X[1],
          z: X[2] + o,
          s: H[2] / Kh,
          r: green ? 2.2 * stuck(qs) : 0,
          sx: (1 + (side ? 0.12 : -0.08) * fast) * (1 - 0.3 * hit),
          sy: (1 + (side ? -0.08 : 0.12) * fast) * (1 + 0.2 * hit),
          c: col,
          lay: 1,
          bri: 1,
        }),
        O = [];
      if (green && age < 0.13) {
        const d = 26 * Math.exp(-age / 0.05);
        O.push(one(-d, [1, 0.1, 0.13], 0), one(d, [0.02, 0.9, 0.92], 0));
      }
      O.push(one(0, green ? (age < 0.034 ? [1, 1, 1] : SOUL.green) : [1, 0, 0], 1));
      fly.set(O);
      fly.shut(0);
      was.vis = life.vis = true;
      life.clip = [0, 0, wide * LIFE.at(-1)[1], 26];
    },
  };
}
export const A5 = [{ id: 'a5', name: '警报 5 · 平底锅', t0: START, t1: SNOW, build }];
