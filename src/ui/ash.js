import { clamp, hash, lerp } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { SHEET, BODY, HUNG } from './lone.js';
import { FIND } from './wreck.js';
import { WRECK } from '../data/wreck.js';
import { TUBES, COLOURS, STUFF } from './cables.js';
import { HOLES, PIERCED, shards, splinters, away } from './wound.js';
import { K } from '../data/wound.js';

const { RW, D, TOP, ROWS, MX, MY } = SHEET,
  W = 256,
  G = 4.5,
  DOT = G / D,
  DEEP = 128,
  BACK = 236,
  lo = [BODY[0], BODY[1]],
  hi = [BODY[2], BODY[3]];

const n3 = (x, y, z) => {
  const i = [x, y, z].map(Math.floor),
    f = [x, y, z].map((v, c) => {
      const u = v - i[c];
      return u * u * (3 - 2 * u);
    }),
    h = (a, b, c) => hash((i[0] + a) * 1.571 + (i[1] + b) * 11.397 + (i[2] + c) * 37.153);
  return lerp(
    lerp(lerp(h(0, 0, 0), h(1, 0, 0), f[0]), lerp(h(0, 1, 0), h(1, 1, 0), f[0]), f[1]),
    lerp(lerp(h(0, 0, 1), h(1, 0, 1), f[0]), lerp(h(0, 1, 1), h(1, 1, 1), f[0]), f[1]),
    f[2],
  );
};

export const FIRST = 56,
  LAST = 134;
const goes = ([x, y, z]) =>
  clamp(
    LAST +
      3 -
      31 * Math.hypot((x - 4) / 195, y / 142) +
      (30 * z) / BACK -
      (20 * (0.8 * x - 0.6 * y)) / 238 +
      27 * (n3(x / 46, y / 46, z / 46) - 0.5) +
      10 * (n3(x / 15 + 9, y / 15, z / 15) - 0.5),
    FIRST,
    LAST,
  );

const l = [lo[0] + 30, lo[1] + 22],
  h = [hi[0] - 30, hi[1] - 22],
  l2 = [lo[0] + 96, lo[1] + 70],
  h2 = [hi[0] - 96, hi[1] - 70],
  X = hi[0] - lo[0],
  Y = hi[1] - lo[1],
  n_ = (v) => Math.ceil(v / G),
  hump = (v, n) => {
    const f = (y) => {
      const u = (y * G) / 110;
      return {
        A: [lerp(l[0], l2[0], u), lerp(l[1], l2[1], u)],
        B: [lerp(h[0], h2[0], u), lerp(h[1], h2[1], u)],
        z: lerp(-DEEP, -BACK, u),
      };
    };
    return {
      nu: n_(v ? h[0] - l[0] : h[1] - l[1]),
      nv: n_(110),
      at: (x, y) => {
        const { A, B, z } = f(y);
        return v ? [A[0] + x * G, n ? A[1] : B[1], z] : [n ? A[0] : B[0], A[1] + x * G, z];
      },
      is: (x, y) => {
        const { A, B } = f(y);
        return x * G < (v ? B[0] - A[0] : B[1] - A[1]) + 2;
      },
      n: v ? [0, n ? -0.91 : 0.91, -0.41] : [n ? -0.85 : 0.85, 0, -0.53],
      of: 2,
    };
  };
const FACES = [
  {
    nu: Math.ceil(RW / DOT),
    nv: Math.ceil(ROWS / DOT),
    at: (x, y) => [(x * DOT - MX) * D, (y * DOT + TOP - MY) * D, 0],
    n: [0, 0, 1],
    of: 0,
  },
  ...[0, 1].map((b) => ({
    nu: n_(X),
    nv: n_(DEEP),
    at: (x, y) => [lo[0] + x * G, b ? hi[1] : lo[1], -y * G],
    n: [0, b ? 1 : -1, 0],
    of: 1,
  })),
  ...[0, 1].map((b) => ({
    nu: n_(Y),
    nv: n_(DEEP),
    at: (x, y) => [b ? hi[0] : lo[0], lo[1] + x * G, -y * G],
    n: [b ? 1 : -1, 0, 0],
    of: 1,
  })),
  {
    nu: n_(X),
    nv: n_(Y),
    at: (x, y) => [lo[0] + x * G, lo[1] + y * G, -DEEP],
    n: [0, 0, -1],
    of: 2,
    is: (x, y) => {
      const p = [lo[0] + x * G, lo[1] + y * G];
      return p[0] < l[0] + 3 || p[0] > h[0] - 3 || p[1] < l[1] + 3 || p[1] > h[1] - 3;
    },
  },
  hump(true, true),
  hump(true, false),
  hump(false, true),
  hump(false, false),
  {
    nu: n_(h2[0] - l2[0]),
    nv: n_(h2[1] - l2[1]),
    at: (x, y) => [l2[0] + x * G, l2[1] + y * G, -BACK],
    n: [0, 0, -1],
    of: 2,
  },

  { nu: n_(X - 6), nv: n_(Y - 6), at: (x, y) => [lo[0] + 3 + x * G, lo[1] + 3 + y * G, 8 - DEEP], n: [0, 0, 1], of: 1 },
  {
    nu: n_(275),
    nv: n_(108),
    at: (x, y) => [-108 + x * G, 16 + y * G, -54],
    n: [0, 0, 1],
    of: 3,
    is: (x, y) => y * G > 50,
  },
];

const MANY = TUBES.length,
  LINES = [
    ...TUBES.map((q) => [
      q.long,
      Math.max(3, Math.round((2 * Math.PI * q.r) / G)),
      q.inner
        ? [60 + 3 * q.of, 54 + 3 * q.of + q.inner[0]]
        : q.long < 40
          ? [90, 85]
          : [86, 58 + 3 * q.of + (q.twin ?? 0)],
    ]),
    [78.5, 1, [68, 58]],
    [67, 1, [57, 49]],
    [37.5, 1, [73, 62]],
  ];

const GLASS = 5 + MANY,
  WOOD = 6 + MANY,
  BOARD = 68,
  cut = (W) => {
    const L = [],
      OFF = [],
      NU = [],
      far = away(W);
    let seed = 1;
    for (const [f, q] of FACES.entries()) {
      OFF.push(L.length);
      NU.push(q.nu);
      const own = new Map(),
        add = (x, y, b) => {
          const c = [x + b / 2, y + b / 2],
            p = q.at(...c),
            T = goes(p),
            U = q.at(c[0] + 0.5, c[1]).map((v, i) => v - p[i]),
            V = q.at(c[0], c[1] + 0.5).map((v, i) => v - p[i]),
            s = hash(seed++ * 0.731);
          for (let j = 0; j < b; j++)
            for (let i = 0; i < b; i++)
              own.set((y + j) * q.nu + x + i, {
                T,
                p,
                U,
                V,
                a: 2 * (x + i + 0.5 - c[0]),
                b: 2 * (y + j + 0.5 - c[1]),
                seed: s,
              });
        };
      for (let y = 0; y < q.nv; y += 4)
        for (let x = 0; x < q.nu; x += 4) {
          const r = hash(f * 7.7 + x * 1.37 + y * 5.91);
          if (r < 0.17) add(x, y, 4);
          else
            for (const [i, j] of [
              [0, 0],
              [2, 0],
              [0, 2],
              [2, 2],
            ]) {
              if (hash(f * 3.1 + (x + i) * 2.77 + (y + j) * 8.13) < 0.4) add(x + i, y + j, 2);
              else
                for (const [a, b] of [
                  [0, 0],
                  [1, 0],
                  [0, 1],
                  [1, 1],
                ])
                  add(x + i + a, y + j + b, 1);
            }
        }
      for (let y = 0; y < q.nv; y++)
        for (let x = 0; x < q.nu; x++) {
          const c = own.get(y * q.nu + x);
          L.push({
            ...c,
            face: f,
            of: q.of,
            n: q.n,
            c: f ? [(x + 0.5) * G, (y + 0.5) * G] : [(x + 0.5) * DOT, (y + 0.5) * DOT],
            there: (!q.is || q.is(x + 0.5, y + 0.5)) && far(q.at(x + 0.5, y + 0.5)) > 5,
          });
        }
    }
    for (const [w, [long, nv, [a, b]]] of LINES.entries()) {
      const nu = n_(long) + 2;
      OFF.push(L.length);
      NU.push(nu);
      for (let y = 0; y < nv; y++)
        for (let x = 0; x < nu; x++) {
          const u = clamp(((x + 0.5) * G) / long);
          L.push({
            T: lerp(a, b, u) + 5 * (hash(w * 3.3 + x * 1.9 + y * 7.7) - 0.5),
            line: w,
            u,
            v: (y + 0.5) / nv,
            across: nv,
            of: w < MANY ? 5 + w : 4,
            seed: hash(seed++ * 0.731),
            c: [(x + 0.5) * G, 0],
            there: (x + 0.5) * G < long,
          });
        }
    }
    const loose = (p, u, v, of) => {
        const T = goes(p),
          n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
          l = Math.hypot(...n) || 1;
        L.push({
          T,
          p,
          U: u,
          V: v,
          a: 0,
          b: 0,
          seed: hash(seed++ * 0.731),
          n: n.map((x) => x / l),
          of,
          c: [0, 0],
          there: true,
        });
      },
      at = (p, u, a, v, b) => p.map((x, i) => x + u[i] * a + v[i] * b),
      long = (v) => Math.hypot(...v) || 1;
    for (const q of shards(W)) {
      const a = long(q.u),
        b = long(q.v),
        m = Math.max(1, Math.round(b / (0.8 * G)));
      for (let j = 0; j < m; j++) {
        const y = (j + 0.5) / m,
          w = 1 - y * (1 - 0.5 * q.blunt),
          k = Math.max(1, Math.round((2 * a * w) / (0.9 * G)));
        for (let i = 0; i < k; i++)
          loose(
            at(q.at, q.u, ((2 * i + 1) / k - 1) * w + q.skew * y, q.v, y),
            q.u.map((x) => (x / a) * Math.min(G / 2, a * w)),
            q.v.map((x) => (x / b) * (G / 2)),
            GLASS,
          );
      }
    }
    {
      const [, , a, b] = WRECK[HUNG.k].map((v, i) => (i > 1 ? v * HUNG.s : v)),
        nu = n_(0.8 * a),
        nv = n_(0.8 * b);
      for (let y = 0; y < nv; y++)
        for (let x = 0; x < nu; x++) {
          const u = [((x + 0.5) / nu - 0.5) * 0.8 * a, ((y + 0.5) / nv - 0.5) * 0.8 * b];
          if (Math.abs(u[0]) / a + Math.abs(u[1]) / b < 0.62)
            L.push({
              T: BOARD + 7 * (hash(seed * 1.9) - 0.5),
              board: u,
              seed: hash(seed++ * 0.731),
              of: WOOD + 1,
              c: [0, 0],
              there: true,
            });
        }
    }
    for (const q of splinters(W)) {
      const b = long(q.d),
        m = Math.max(2, Math.round(b / 3));
      for (let j = 0; j < m; j++) {
        const x = (j + 0.5) / m;
        loose(
          q.at.map((v, i) => v + q.d[i] * x + q.bend[i] * x * x),
          q.d.map((v) => (v / b) * 1.8),
          [1.1 * (hash(seed * 1.3) - 0.5), 1.1 * (hash(seed * 2.1) - 0.5), 1.1],
          WOOD,
        );
      }
    }
    return { L, OFF, NU };
  };

const DARK = `
#define SOON 9.
const vec3 FROM = vec3(.571, -.666, .480);

vec3 dark(vec3 col, vec3 n, vec3 see, float left, float chance, float own){
  float g = dot(col, vec3(.30, .55, .15)), k = max(dot(n, FROM), 0.), f = 1. - abs(dot(n, see)); vec3 c = mix(vec3(g), col, own)*(.30 + .66*k) + vec3(.060, .061, .066) + .26*f*f*f;
  float a = smoothstep(SOON*(.25 + .75*chance), 0., left); return mix(c, vec3(.56, .555, .55)*(.72 + .75*g) + .06, a*(.30 + .55*chance));
}
vec3 dark(vec3 col, vec3 n, vec3 see, float left, float chance){ return dark(col, n, see, left, chance, .30); }`;
const CELL = (made) => `
const int OFF[${made.OFF.length}] = int[${made.OFF.length}](${made.OFF.join(', ')}), NU[${made.NU.length}] = int[${made.NU.length}](${made.NU.join(', ')});
vec2 cell(int f, ivec2 c){ int j = OFF[f] + min(c.x, NU[f] - 1) + c.y*NU[f]; return texelFetch(uPc, ivec2(j & 255, j >> 8), 0).xy; }`;

const LIGHT_ =
  DARK +
  `
float LEFT = 1e3, CHANCE = 0.;
vec3 light_(vec3 col, vec3 n, vec3 P_, float rim, float shine, vec2 q, float own){ vec3 see = normalize(uEye - P_); return dark(col, n, see, LEFT, CHANCE, own) + shine*.30*pow(max(dot(n, normalize(FROM + see)), 0.), 34.)*smoothstep(0., SOON, LEFT); }`;
const BOX = (made, W) =>
  CELL(made) +
  LIGHT_ +
  `
vec3 outer(int what, inout vec3 n, vec3 X, vec3 Y){ vec2 g; vec3 col; if(what < 4){ vec2 w = what == 3 ? C.xy : C.yx; g = vec2(vn(vec2(w.x*.055, w.y*.62 + 3.*vn(w*.021))), vn(vec2(w.x*.017 + 7., w.y*.21))); col = vec3(.31, .265, .235)*(.60 + .48*g.x + .28*g.y); if(fract(w.y/42.7 + .5) < .035) col *= .42; } else { g = vec2(vn(C.xy*.7), vn(C.xy*.21 + 3.)); col = vec3(.115, .112, .118)*(.8 + .5*g.x)*(1. - .72*step(.5, fract(C.y/13.))*step(12., C.x)); } n = normalize(n + (g.x - .5)*.35*X + (g.y - .5)*.35*Y); return col; }` +
  HOLES(W) +
  PIERCED({
    knows: `{ int f = int(id + .5); if(f > 12) f = 0; vec2 c = cell(f, ivec2(floor(at_/(f == 0 ? ${DOT.toFixed(4)} : ${G.toFixed(4)})))); LEFT = c.x - uV5.x; CHANCE = c.y; if(LEFT <= 0.) return vec4(0.); }`,
    wall: 'col = outer(what, n, X, Y);',
    white: '1.',
    hot: '0.',
    to: 'FROM',
    after:
      'if(in_) o = mix(o, vec3(.46, .455, .45)*(.6 + .6*dot(col, vec3(.3, .55, .15))), smoothstep(SOON*(.25 + .75*CHANCE), 0., LEFT)*.55);',
  }) +
  '\nvec4 shade(){ return pierced(); }';

const PART =
  FIND +
  LIGHT_ +
  `
vec4 shade(){ vec3 W, n, col; vec2 u; gl_FragDepth = 1.; if(!find(W, n, col, u)) return vec4(0.); CHANCE = h12(floor(u/9.) + 3.7); LEFT = ${BOARD.toFixed(1)} + 7.*(CHANCE - .5) - uV5.x; if(LEFT <= 0.) return vec4(0.); return vec4(light_(min(col*1.35, vec3(1.)), n, W, 0., .7, u, .72), 1.); }`;

const ROUND = {
  want: LIGHT_,
  hot: '0.',
  knows:
    'CHANCE = h12(floor(at_/3.) + float(k)*1.37); LEFT = A.w - uV5.x + 9.*(CHANCE - .5); if(LEFT <= 0.) return vec4(0.);',
  goes,
};
const ROPE = (made) =>
  CELL(made) +
  DARK +
  `
vec4 shade(){
  int w = int(id + .5); float v = C.y; if(w > 2 || abs(v) > 1.) return vec4(0.); vec2 c = cell(${FACES.length + MANY} + w, ivec2(int(C.x/${G.toFixed(4)}), 0)); float left = c.x - uV5.x; if(left <= 0.) return vec4(0.);
  vec3 see = normalize(uEye - P), e = normalize(N), s = normalize(cross(e, see)), u = normalize(cross(s, e)); u *= sign(dot(u, see)); vec3 n = normalize(s*v + u*sqrt(max(1. - v*v, 0.))), col = vec3(.36, .355, .35); float g = vn(vec2(C.x*.5, v*2. + id)); col *= .8 + .4*g; return vec4(dark(col, n, see, left, c.y), 1.);
}`;

const CORDS = (made) =>
  CELL(made) +
  DARK +
  STUFF +
  `
const int ROUND[${MANY}] = int[${MANY}](${LINES.slice(0, MANY)
    .map((q) => q[1])
    .join(', ')});
vec4 shade(){
  int w = int(id + .5)/24, r = 3*w, what; vec4 I = I4(r), J = I4(r + 1), K = I4(r + 2); what = int(I.x + .5); float x = C.x, g = fract(C.y), shine; if(x > torn(what, g, I.z, I.w)) return vec4(0.); vec2 c = cell(${FACES.length} + w, ivec2(int(x/${G.toFixed(4)}), int(g*.9999*float(ROUND[w])))); float left = c.x - uV5.x; if(left <= 0.) return vec4(0.);
  vec3 n = normalize(N), see = normalize(uEye - P), t, b; ways(a.x, r, n, t, b); bool in_ = dot(n, see) < 0.; vec3 col = stuff(what, I, J, K, x, g, t, b, n, shine); if(shine < 0.) return vec4(0.); n = normalize(n); if(in_ && what < 3){ n = -n; col = J.rgb*.20; shine = 0.; }
  float k = dusk(what, K.w, x, g); vec3 o = dark(col*k, n, see, left, c.y, .82); float up = max(dot(reflect(-see, n), FROM), 0.);   return vec4(o + shine*k*(.34*pow(max(dot(n, normalize(FROM + see)), 0.), 20.) + .20*smoothstep(.25, .95, up))*smoothstep(0., SOON, left), 1.);
}`;

const FLAKE = (made) =>
  DARK +
  `
#define R(k, r) texelFetch(uPd, ivec2((k) & 255, ((k) >> 8)*5 + (r)), 0)
const int MANY = ${made.L.length};
vec3 about(vec3 v, vec3 a, float w){ float c = cos(w), s = sin(w); return v*c + cross(a, v)*s + a*dot(a, v)*(1. - c); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int j = int(i + .5), k = j % MANY, m = j/MANY; vec4 A = R(k, 0); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return; float one = h12(vec2(float(k & 1023) + .5, float(k >> 10)*3.7 + float(m)*17.3 + 1.)), v = (uV0.x - A.w - (m > 0 ? 6.*one : 0.))*.0789474; if(v < 0.) return;
  vec4 B = R(k, 1); float s = m == 0 ? B.w : one, r1 = h12(vec2(s*917., 1.3)), r2 = h12(vec2(s*613., 7.1)), r3 = h12(vec2(s*433., 3.9)), r4 = h12(vec2(s*271., 9.7)), T = uV0.y*(.62 + .38*r1); if(v > T) return;
  const vec3 INK[${MANY + 3}] = vec3[${MANY + 3}](${[...COLOURS, [0.5, 0.62, 0.57], [0.74, 0.57, 0.37], [0.42, 0.25, 0.16]].map((c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`).join(', ')});
  vec4 U = R(k, 2), V = R(k, 3), D = R(k, 4); vec3 col; if(D.z < .5){ vec4 t = texelFetch(uPa, ivec2(D.xy*${(K * D).toFixed(4)}), 0); if(t.a < .5) return; col = t.rgb; } else col = D.z < 1.5 ? vec3(.31, .265, .235)*(.75 + .45*D.w) : D.z < 2.5 ? vec3(.10, .098, .103) : D.z < 4.5 ? vec3(.36, .355, .35) : INK[int(D.z + .5) - 5];
  mat3 M = mat3(uX[0].xyz, uX[1].xyz, uX[2].xyz); vec2 q = vec2(a.x*2. - 1., a.y); vec3 axis = normalize(vec3(r1, r2, r3) - .5 + 1e-3), n = normalize(M*B.xyz), base = uX[3].xyz + M*(m == 0 ? A.xyz : A.xyz + U.xyz*(U.w + 2.*r1 - 1.) + V.xyz*(V.w + 2.*r2 - 1.)), e = m == 0 ? U.xyz*(U.w + q.x) + V.xyz*(V.w + q.y) : (U.xyz*q.x + V.xyz*q.y)*(.20 + .28*r3);

  float go = v - .95*(1. - exp(-v/.95)), swell = 1. - exp(-v*v/1.7), turn = (r4 - .5)*8.*go, age = v/T; vec3 b = base/170., flow = vec3(sin(b.y*2.1 + b.x*.7 + .8*v + A.w*.05), cos(b.x*1.9 - b.y*.8 + .9*v + A.w*.06), sin(b.x*1.3 + b.z*2. + .7*v))*44.*swell + vec3(sin(3.1*v + r1*6.28), cos(2.7*v + r2*6.28), sin(2.3*v + r3*6.28))*8.*swell;
  P = base + uV1.xyz*(.55 + .9*r2)*go + flow + n*15.*(1. - exp(-v*1.4)) + vec3(0., 0., (r3 - .4)*70.*go) + about(M*e, axis, turn)*mix(1., .45, smoothstep(.1, 1., age)); N = vec3(q, s);
  vec3 see = normalize(uEye - P), c = dark(col, about(n, axis, turn), see, 0., B.w); c = mix(c, vec3(.50 + .30*r3), smoothstep(0., 1.6, v)*(.25 + .75*r4)); c = mix(c, vec3(.93, .925, .91), smoothstep(.5, 1., age)); C = vec4(c, uV0.z*smoothstep(1., .55, age)*(m == 0 ? 1. : .85));
}`;

export async function ash(S, { order = 24, powder = 2, wound = [] } = {}) {
  const photo = await S.image('assets/end/wound.png'),
    made = cut(wound),
    SQUARES = made.L.length,
    high = Math.ceil(SQUARES / W),
    cells = table(S, W, high),
    fly = table(S, W, high * 5),
    put = (k, r, v) => fly.data.set(v, (((k >> 8) * 5 + r) * W + (k & 255)) * 4);
  made.L.forEach((q, k) => cells.data.set([q.T, q.seed, 0, 0], k * 4));
  cells.put();
  const p = swarm(S, {
      n: SQUARES * (1 + powder),
      seg: 1,
      lib: '',
      piece: FLAKE(made),
      shade: 'vec4 shade(){ return vec4(C.rgb, 1.)*C.a; }',
      texs: [photo, null, null, fly.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
    }),
    more = new Float32Array(68);
  p.more = more;
  p.soft = true;
  return {
    p,
    look: { box: BOX(made, wound), rope: ROPE(made), cords: CORDS(made), round: ROUND, part: PART, cells: cells.tex },
    lay(lines) {
      const kept = new Map(),
        at_ = (T) => {
          const k = Math.round(T * 6);
          if (!kept.has(k)) kept.set(k, lines(k / 6));
          return kept.get(k);
        },
        unit = (v) => {
          const m = Math.hypot(...v) || 1;
          return v.map((x) => x / m);
        };
      made.L.forEach((q, k) => {
        if (!q.there) return;
        if (q.board) {
          const { board: o } = at_(q.T),
            [x, y] = q.board,
            p = o.at.map((v, c) => v + o.X[c] * x + o.Y[c] * y),
            Z = [
              o.X[1] * o.Y[2] - o.X[2] * o.Y[1],
              o.X[2] * o.Y[0] - o.X[0] * o.Y[2],
              o.X[0] * o.Y[1] - o.X[1] * o.Y[0],
            ];
          put(k, 0, [...p, q.T]);
          put(k, 1, [...Z, q.seed]);
          put(k, 2, [...o.X.map((v) => (v * G) / 2), 0]);
          put(k, 3, [...o.Y.map((v) => (v * G) / 2), 0]);
          put(k, 4, [0, 0, q.of, hash(k * 0.37)]);
          return;
        }
        if (q.line === undefined) {
          put(k, 0, [...q.p, q.T]);
          put(k, 1, [...q.n, q.seed]);
          put(k, 2, [...q.U, q.a]);
          put(k, 3, [...q.V, q.b]);
          put(k, 4, [...q.c, q.of, hash(k * 0.37)]);
          return;
        }
        const O = at_(q.T),
          tube = q.line < MANY,
          P = tube ? O.tubes[q.line].P : O.ears[q.line - MANY],
          n = P.length - 1,
          x = q.u * n,
          i = Math.min(n - 1, Math.floor(x)),
          at = P[i].map((v, c) => lerp(v, P[i + 1][c], x - i)),
          t = unit(P[i + 1].map((v, c) => v - P[i][c]));
        let out = [0, 0, 1],
          side = [t[1], -t[0], 0],
          r = 0,
          big = 2.4;
        if (tube) {
          const N = O.tubes[q.line].N[i],
            e = t[0] * N[0] + t[1] * N[1] + t[2] * N[2],
            a = unit(N.map((v, c) => v - e * t[c])),
            b = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]],
            w = 2 * Math.PI * q.v;
          r = TUBES[q.line].r;
          big = (Math.PI * r) / q.across;
          out = a.map((v, c) => v * Math.cos(w) + b[c] * Math.sin(w));
          side = b.map((v, c) => v * Math.cos(w) - a[c] * Math.sin(w));
        }
        put(k, 0, [...at.map((v, c) => v + out[c] * r), q.T]);
        put(k, 1, [...out, q.seed]);
        put(k, 2, [...t.map((v) => v * (G / 2)), 0]);
        put(k, 3, [...side.map((v) => v * big), 0]);
        put(k, 4, [0, 0, q.of, hash(k * 0.37)]);
      });
      fly.put();
    },
    show(s, o) {
      p.vis = !!o && s > 48 && s < 134 + (o.lasts ?? 7) / 0.0789474 + 8;
      if (!p.vis) return;
      more.fill(0);
      more.set(o.axes, 0);
      p.v0 = [s, o.lasts ?? 7, o.a ?? 1, 0];
      p.v1 = [...o.wind, 0];
    },
  };
}
