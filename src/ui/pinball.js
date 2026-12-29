import { swarm, table } from '../engine/swarm.js';
import { DOTS } from './pix.js';

import { PIN } from '../data/pinball.js';
import { SHOTS } from '../data/shots.js';
import { LAMPS_AT, CUP, POST, PRINT } from '../data/ball.js';
import { RADIUS } from './ball.js';

export const Y0 = 190,
  X0 = 190,
  X1 = 1090,
  Z1 = 1600,
  LANE = 1047,
  ARC = { x: 640, z: 430, r: 407 };

export const WAY_IN = (() => {
  const lane = 1480 - ARC.z;
  return {
    len: lane + (ARC.r * 150 * Math.PI) / 180,
    at: (s) => {
      if (s < lane) return [LANE, 1480 - s];
      const a = -(s - lane) / ARC.r;
      return [ARC.x + ARC.r * Math.cos(a), ARC.z + ARC.r * Math.sin(a)];
    },
    down: (s) => (s < lane ? -1 : -Math.cos((s - lane) / ARC.r)),
  };
})();

export const BUMPERS = LAMPS_AT,
  ROUND = 78,
  BOWL = { r: 48, deep: 16 };

export const BONES = [
    { x: 446, z: 1424, side: 1 },
    { x: 754, z: 1424, side: -1 },
  ],
  BONE = 128,
  DRAIN = [600, 1560];

export const KICKERS = [
  { a: [322, 1148], b: [404, 1372], n: [0.9391, -0.34363] },
  { a: [878, 1148], b: [796, 1372], n: [-0.9391, -0.34363] },
];

export const touching = (k, u, w = 0, lamp = BUMPERS) => {
  if ('abc'.includes(k)) {
    const c = lamp['abc'.indexOf(k)],
      n = [Math.cos(u), Math.sin(u)];
    return { p: [c[0] + ROUND * n[0], c[1] + ROUND * n[1]], n };
  }
  if ('LR'.includes(k)) {
    const { a, b, n } = KICKERS['LR'.indexOf(k)];
    return { p: [0, 1].map((i) => a[i] + (b[i] - a[i]) * u + (RADIUS + 6) * n[i]), n };
  }
  const B = BONES['fg'.indexOf(k)],
    c = Math.cos(w) * B.side,
    s = Math.sin(w),
    n = [s * B.side, -Math.cos(w)];
  return { p: [B.x + BONE * u * c + (RADIUS + 13) * n[0], B.z + BONE * u * s + (RADIUS + 13) * n[1]], n };
};

export const REST = 0.44;

export const SLIME = { x: PRINT[0], z: PRINT[1], size: 400, turn: Math.PI },
  HOLE = [640 - 236 * (0.5 - 17 / 110), Y0 - 72, 84],
  AIM = 524,
  lineAt = (z) => AIM + ((HOLE[0] - AIM) * (1394 - z)) / (1394 - HOLE[2]),
  RAMP = { z: 250, half: 17, up: 11.6 };

export const KEYS = [22, 23],
  RING = 24,
  IN_CUP = 36;

const AMBER = [1, 0.56, 0.12],
  ROSE = [1, 0.2, 0.1],
  ICY = [0.35, 0.8, 1];
export const INSERTS = [
  ...Array.from({ length: 7 }, (_, i) => [LANE, 1420 - 150 * i, 17, AMBER, 1]),
  ...Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) / 8) * 2 * Math.PI;
    return [CUP[0] + 80 * Math.cos(a), CUP[1] + 80 * Math.sin(a), 12, i % 2 ? ICY : AMBER, 0];
  }),
  ...Array.from({ length: 7 }, (_, i) => [lineAt(1296 - 134 * i), 1296 - 134 * i, 19, i % 2 ? ROSE : AMBER, 1]),
  [470, 900, 43, AMBER, 2],
  [928, 900, 43, AMBER, 3],
  ...Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5) / 12) * 2 * Math.PI - Math.PI / 2;
    return [PRINT[0] - 8 + 178 * Math.cos(a), PRINT[1] + 6 + 206 * Math.sin(a), 13, AMBER, 0];
  }),
  [...CUP, 20, AMBER, 0],
];
const f = (v) => (Number.isInteger(v) ? v + '.' : '' + +v.toFixed(5));

const LIT = `
const float Y0 = ${f(Y0)}; vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); } vec3 out_(vec3 c){ return pow(max(c, 0.), vec3(.4545)); }
vec3 glow_(){ return mix(vec3(1., .56, .20), vec3(.45, 1., .42), uV0.w); }
vec3 lamps(vec3 P, vec3 N){
  vec3 L = uX[3].x*vec3(.13, .19, .34)*(.55 - .45*N.y) + uX[3].y*mix(vec3(1., .80, .56), vec3(.80, 1., .72), uV0.w)*max(dot(N, vec3(-.135, -.90, .41)), 0.)*.62;
  for(int k = 0; k < 3; k++){ vec3 d = vec3(uX[k].x, Y0 - 74., uX[k].y) - P; float l = length(d); L += glow_()*(uV0.z*.85 + 3.2*uX[k].z)/(1. + l*l/15000.)*(.3 + .7*max(dot(N, d/max(l, 1.)), 0.)); }
  vec3 d = vec3(632., 30., 40.) - P; float l = length(d); L += uV2.rgb*uV2.w/(1. + l*l/170000.)*(.25 + .75*max(dot(N, d/l), 0.)); d = uV1.xyz - P; l = length(d); L += vec3(1., .045, .035)*uV1.w/(1. + l*l/5200.)*(.4 + .6*max(dot(N, d/max(l, 1.)), 0.));
  if(uX[4].w > 0.){ d = uX[4].xyz - P; l = length(d); L += uX[5].rgb*uX[4].w/(1. + l*l/(uX[5].w*uX[5].w))*(.3 + .7*max(dot(N, d/max(l, 1.)), 0.)); } return L;
}

vec3 env(vec3 r){ float up = -r.y; vec3 c = mix(vec3(.012, .016, .030), vec3(.045, .070, .13), smoothstep(-.1, .8, up))*(.4 + uX[3].x); vec2 a = vec2(r.x, r.z)/max(up, .05); float s = smoothstep(1.5, 1.3, abs(a.x))*smoothstep(.16, .10, abs(a.y - .55)), w = smoothstep(.34, .26, abs(a.x + 1.5))*smoothstep(.55, .45, abs(a.y + .35))*step(.03, abs(a.x + 1.5));
  c += step(.05, up)*(s*vec3(1.6, 1.24, .80)*(.25 + uX[3].y) + w*vec3(.30, .42, .62)*(.3 + uX[3].x)); vec2 b = vec2(r.x, r.y)/max(-r.z, .05); c += step(.05, -r.z)*smoothstep(.62, .50, abs(b.x))*smoothstep(.50, .40, abs(b.y + .22))*uV2.rgb*uV2.w*.55; return c; }
vec3 enamel(vec3 A, vec3 N, vec3 V, vec3 P, float gloss){ float nv = max(dot(N, V), 0.), F = .045 + .80*pow(1. - nv, 5.); return A*lamps(P, N)*(1. - F) + env(reflect(-V, N))*F*gloss*3.2; }
vec3 metal(vec3 A, vec3 N, vec3 V, vec3 P){ vec3 r = reflect(-V, N); float under = smoothstep(.0, .5, r.y); return A*(env(r)*1.5 + lamps(P, N)*.22 + under*lamps(vec3(P.x, Y0, P.z), vec3(0., -1., 0.))*vec3(.35, .45, .55)*.5); }

void right(inout vec3 p, inout vec3 n, inout vec3 e){ if(uV0.y < 0.){ p.y = 2.*Y0 - p.y; n.y = -n.y; e.y = 2.*Y0 - e.y; } }
vec3 worn(vec3 A, vec2 u, float seed, out float bare){ float s = vn(u*.09 + seed*7.)*.6 + vn(u*.31 + seed*3.)*.4, l = smoothstep(.985, 1., 1. - abs(fract(u.x*.021 + u.y*.013 + seed) - .5)*step(.5, vn(u*.03 + seed))); bare = smoothstep(.80, .86, s) + .7*l; return A*(.86 + .22*vn(u*.05 + seed*11.)); }
`,
  FLIP = 'if(uV0.y < 0.){ P.y = 2.*Y0 - P.y; }';

const TURNED = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1), M = T(k, 2), D = T(k, 3); float w = a.x*6.2831853, t = a.y*.5 + .5, r = mix(R.x, R.z, t)*(1. - M.z*(1. - t)*abs(sin(w*M.w*.5))), h = mix(R.y, R.w, t), g = mix(D.x, D.y, t); if(M.z > 0.) h -= (1. - t)*M.z*14.*(1. - abs(sin(w*M.w*.5)));
  if(D.w > .5) h -= uX[int(D.w - .5)].w; P = A.xyz + vec3(cos(w)*r, -h, sin(w)*r)*A.w; N = vec3(cos(w)*cos(g), -sin(g), sin(w)*cos(g)); C = vec4(w, t, h, 1.); ${FLIP}
}`,
  TIN = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), R = T(k, 1), M = T(k, 2), D = T(k, 3); vec3 p = P, n = normalize(N), e = uEye; right(p, n, e); vec3 v = normalize(e - p); if(dot(n, v) < 0.) n = -n; float w = C.x, t = C.y, seed = M.y; vec2 u = vec2(w*mix(R.x, R.z, .5), C.z*1.4); int m = int(M.x + .5); float bare = 0.; vec3 c;
  if(m == 1){ vec3 a = mix(vec3(.030, .115, .100), vec3(.055, .215, .165), step(.5, fract(w*3.0 + t*1.6 + seed)))*(.72 + .5*t); a = mix(a, vec3(.012, .035, .045), smoothstep(.16, .06, t)); a = worn(a, u, seed, bare); c = enamel(a, n, v, p, 1.2); }
  else if(m == 2){ vec3 a = mix(vec3(.38, .56, .78), vec3(.90, .94, .97), smoothstep(.0, .55, t + .25*sin(w*5. + seed*9.))); a = worn(a, u, seed + 2., bare); bare *= .35; c = enamel(a, n, v, p, .9); }
  else if(m == 3) c = enamel(vec3(.10, .045, .022), n, v, p, .7);
  else if(m == 4){ float s = step(.5, fract(w*12./6.2831853 + .25*step(.5, t))); vec3 a = mix(vec3(.82, .78, .68), vec3(.55, .045, .025), s); a = worn(a, u, seed, bare); bare *= .5; c = enamel(a, n, v, p, 1.4); }
  else if(m == 5){ int b = int(D.w - .5); float on = D.z*uV0.z*.80 + (D.w > .5 ? 1.9*uX[b].z : 0.), rib = .80 + .20*cos(w*16.), nv = max(dot(n, v), 0.); vec3 g = glow_(); float star = smoothstep(.10, .0, abs(abs(sin(w*3.))*(.4 + .9*t) - .42)); c = g*g*(on*(.35 + 1.25*pow(nv, 1.6))*rib + .05) + vec3(1., .86, .60)*on*pow(nv, 9.)*1.4; c *= 1. - .55*star*(1. - .5*on); c += env(reflect(-v, n))*(.06 + .7*pow(1. - nv, 4.))*2.; }
  else if(m == 6) c = metal(vec3(.86, .89, .92), n, v, p);
  else if(m == 7) c = enamel(vec3(.40, .022, .016), n, v, p, .8);
  else if(m == 8) c = enamel(vec3(.012, .013, .018), n, v, p, 1.6);
  else if(m == 9) c = metal(vec3(.93, .66, .30), n, v, p);
  else { float lit = step(hash_(seed), uX[3].w)*uV0.z; vec3 g = mix(seed < 100. ? vec3(1., .50, .14) : vec3(1., .16, .08), vec3(.35, 1., .35), uV0.w); float nv = max(dot(n, v), 0.); c = g*(.05 + lit*(.5 + 1.8*pow(nv, 2.))) + env(reflect(-v, n))*(.05 + .7*pow(1. - nv, 4.)); }
  if(bare > 0.) c = mix(c, metal(vec3(.62, .64, .68), n, v, p), clamp(bare, 0., 1.)*.8); return vec4(out_(c), 1.);
}`,
  HASH = 'float hash_(float n){ return h12(vec2(n, n*.37 + 3.)); }',
  ROWS = (t) => `vec4 T(int i, int r){ return texelFetch(${t}, ivec2(i, r), 0); }\n`;

const QUADS = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 O = T(k, 0), U = T(k, 1), W = T(k, 2), D = T(k, 3); float t = a.y*.5 + .5, s = (a.x - .5)*(1. - O.w*t) + .5; P = O.xyz + U.xyz*s + W.xyz*t; N = dot(D.xyz, D.xyz) > 0. ? normalize(D.xyz) : normalize(cross(U.xyz, W.xyz)); C = vec4(s, t, 0., U.w > 0. ? 1. : 0.); ${FLIP} }`,
  BOARD = `
vec4 shade(){
  int k = int(id + .5); vec4 O = T(k, 0), U = T(k, 1), W = T(k, 2), D = T(k, 3); vec3 p = P, n = normalize(N), e = uEye; right(p, n, e); vec3 v = normalize(e - p); if(dot(n, v) < 0.) n = -n; int m = int(U.w + .5); vec2 z = vec2(length(U.xyz), length(W.xyz)), u = C.xy*z; float bare = 0.; vec3 c;
  if(m == 1){ vec2 q = z.x > z.y ? u : u.yx; vec3 a = lin(texture(uPa, fract((q + W.w*vec2(177., 61.))/vec2(760., 428.))).rgb); vec3 g = n; g.xz += (a.r - .10)*.5; c = enamel(a*1.15, normalize(g), v, p, 1.7); }
  else if(m == 2){ vec3 a = mix(vec3(.42, .60, .80), vec3(.92, .95, .97), smoothstep(.02, .40, C.y + .10*sin(u.x*.12 + W.w*5.) + .10*vn(u*.06 + W.w))); a = worn(a, u, W.w, bare); bare *= .3; c = enamel(a, n, v, p, .9); }
  else if(m == 3){ float s = fract(u.y/9.); vec3 a = vec3(.085, .034, .017)*(.7 + .6*smoothstep(0., .5, s)*smoothstep(1., .6, s)); a = worn(a, u, W.w, bare); c = enamel(a, n, v, p, 1.); }
  else if(m >= 10 && m < 14){ vec4 t = texture(uPb, (vec2(float(m - 10) + clamp(C.x, .01, .99), 1. - clamp(C.y, .01, .99)))*vec2(1./3., 1.)); vec3 a = lin(t.rgb); a = worn(a, u, W.w, bare); bare *= .6; c = enamel(a, n, v, p, 1.1); if(t.a < .75) c += a*uX[3].z*2.4*mix(vec3(1., .72, .40), vec3(.6, 1., .5), uV0.w); }
  else if(m == 20 || m == 21){ vec4 r = vec4(110., m == 20 ? 0. : 126., 110., 42.); vec4 t = dots(uPd, vec2(C.x, 1. - C.y)*r.zw, fwidth(C.xy)*r.zw + 1e-3, r); if(t.a < .4) return vec4(0.); c = lin(t.rgb/max(t.a, .01))*D.w; }
  else c = metal(vec3(.80, .83, .87), n, v, p);
  if(bare > 0.) c = mix(c, metal(vec3(.62, .64, .68), n, v, p), clamp(bare, 0., 1.)*.8); return vec4(out_(c), 1.);
}`;

const BARS = `
vec3 way(vec4 A, vec4 B, vec4 D, float t){ if(B.w < .5) return mix(A.xyz, B.xyz, t); float w = mix(D.x, D.y, t); return B.w < 1.5 ? A.xyz + vec3(cos(w)*B.x, 0., sin(w)*B.z) : A.xyz + vec3(cos(w)*B.x, sin(w)*B.y, 0.); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), j = k/6, s = k % 6; vec4 A = T(j, 0), B = T(j, 1), D = T(j, 2); P = vec3(0.); N = vec3(0., -1., 0.); C = vec4(0.); if(A.w <= 0.) return; vec3 p = way(A, B, D, a.x), e = normalize(way(A, B, D, a.x + .004) - way(A, B, D, a.x - .004)), q = normalize(cross(e, abs(e.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), g = cross(q, e); float w = (float(s) + a.y*.5 + .5)/6.*6.2831853, r = A.w;
  if(D.z > 9.5){ float x = abs(a.x - .5)*2.; r *= .78 + .59*smoothstep(.70, .86, x)*(1. - pow(max(x - .86, 0.)/.14, 2.)); } N = q*cos(w) + g*sin(w); P = p + N*r; C = vec4(a.x, w, D.z, 1.); ${FLIP}
}`,
  BAR_ = `
vec4 shade(){ vec3 p = P, n = normalize(N), e = uEye; right(p, n, e); vec3 v = normalize(e - p); int m = int(C.z + .5); vec4 D = T(int(id + .5)/6, 2); vec3 c = m == 6 ? metal(vec3(.88, .91, .94), n, v, p) : m == 9 ? metal(vec3(.93, .66, .30), n, v, p) : m == 7 ? enamel(vec3(.42, .024, .018), n, v, p, .8) : enamel(vec3(.86, .83, .74), n, v, p, 1.6); return vec4(out_(c + D.w*vec3(1., .60, .22)), 1.); }`;

const DEEP = 9,
  SHEET = [PIN.open, PIN.thumb],
  HAND = `
vec4 K(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); } vec3 turned(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); } vec4 sheet(float f){ return f < .5 ? vec4(${SHEET[0].map(f).join(', ')}) : vec4(${SHEET[1].map(f).join(', ')}); }`,
  PLATES = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), l = k % ${DEEP}, j = k/${DEEP}; vec4 A = K(j, 0), Q = K(j, 1), M = K(j, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= .02 || M.w <= 0.) return; vec4 R = sheet(M.x); vec2 u = vec2(a.x, a.y*.5 + .5); float z = (${f((DEEP - 1) / 2)} - float(l))*.55; vec3 o = vec3((u - .5)*R.zw/${f(PIN.dot)}, z)*A.w; P = A.xyz + turned(Q, o); N = turned(Q, vec3(0., 0., 1.)); C = vec4(u*R.zw, float(l), 1.); ${FLIP}
}`,
  GLOVED = `
vec4 shade(){
  int j = int(id + .5)/${DEEP}, l = int(C.z + .5); vec4 A = K(j, 0), Q = K(j, 1), M = K(j, 2), R = sheet(M.x); vec2 z = vec2(textureSize(uPa, 0)); vec2 uv = (R.xy + clamp(C.xy, vec2(.5), R.zw - .5))/z; vec4 t = texture(uPa, uv); float d = (t.r - .5)*64., px = max(fwidth(C.x), fwidth(C.y)), edge = float(l == 0 || l == ${DEEP - 1})*2.6 + float(l == 1 || l == ${DEEP - 2})*.8; if(d < edge - .3*px) return vec4(0.);
  vec3 p = P, n = normalize(N), e = uEye; right(p, n, e); vec3 v = normalize(e - p); bool front = dot(n, v) > 0.; if(!front) n = -n; vec3 X = turned(Q, vec3(1., 0., 0.)), Y = turned(Q, vec3(0., 1., 0.)); float s = 1.6, hx = texture(uPa, uv + vec2(s, 0.)/z).g - texture(uPa, uv - vec2(s, 0.)/z).g, hy = texture(uPa, uv + vec2(0., s)/z).g - texture(uPa, uv - vec2(0., s)/z).g; bool side = l > 0 && l < ${DEEP - 1};
  vec2 g = vec2(hx, hy)*5.2; if(side){ float gx = texture(uPa, uv + vec2(2., 0.)/z).r - texture(uPa, uv - vec2(2., 0.)/z).r, gy = texture(uPa, uv + vec2(0., 2.)/z).r - texture(uPa, uv - vec2(0., 2.)/z).r; vec2 o = -normalize(vec2(gx, gy) + 1e-5); n = normalize(X*o.x + Y*o.y + n*.25); } else n = normalize(n - X*g.x - Y*g.y);
  vec3 c0 = M.y < 1. ? mix(vec3(.80, .78, .72), vec3(.98, .30, .012), M.y) : mix(vec3(.98, .30, .012), vec3(.03, .62, .07), M.y - 1.); float ink = side ? 0. : t.b*(front ? 1. : 0.); vec3 a = mix(c0, vec3(.010, .010, .013), ink); if(!side) a = mix(vec3(.012), a, smoothstep(2.0, 5.5, d));
  vec3 c = enamel(a, n, v, p, 1.9)*M.z + c0*(side ? .02 : .05 + .10*float(M.y > .5))*M.z; return vec4(out_(c), 1.);
}`;

const LAMPS = 40,
  SLAB = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ P = vec3(mix(${f(X0)}, ${f(X1)}, a.x), Y0, mix(0., ${f(Z1)}, a.y*.5 + .5)); N = vec3(0., -1., 0.); C = vec4(a, 0., 1.); }`,
  ICE = `
vec4 shade(){
  vec2 q = P.xz; float dot_ = fwidth(q.x) + fwidth(q.y); vec3 V = normalize(uEye - P); vec2 slip = V.xz/max(-V.y, .16); vec4 wet = vec4(0.); vec3 skin = vec3(0.); float rim_ = 0.; mat2 to = mat2(uX[16].x, uX[16].y, -uX[16].y, uX[16].x);
  if(uX[15].w > 0.){ vec2 u = (q - uX[15].xy)*to/uX[15].z + .5; float on = step(abs(u.x - .5), .5)*step(abs(u.y - .5), .5)*uX[15].w; wet = texture(uPc, u)*on; skin = vec3(0., to*(texture(uPe, u).gb - .502))*on; rim_ = textureLod(uPc, u, 4.2).a*(1. - wet.a)*on; }
  mat2 M1 = mat2(.80, .60, -.60, .80), M2 = mat2(.31, .95, -.95, .31); vec3 i0 = texture(uPb, q/610.).rgb, i1 = texture(uPb, M1*(q - slip*8.)/520.).rgb, i2 = texture(uPb, M2*(q - slip*20.)/760.).rgb; vec2 lean = (i0.gb - .502) + (i1.gb - .502)*.35 + (vec2(vn(q*.021), vn(q*.021 + 9.)) - .5)*.16; vec3 n = normalize(vec3(lean.x*.34, -1., lean.y*.34));
  vec2 d = q - slip*26. - lean*16. - skin.yz*60., uv = (d - vec2(${f(X0)}, 0.))/vec2(${f(X1 - X0)}, ${f(Z1)}); vec3 up = vec3(0., -1., 0.), L = lamps(vec3(q.x, Y0, q.y), up), a = lin(texture(uPa, uv).rgb); { float warm = smoothstep(.04, .30, a.r - a.b); a = pow(a, vec3(1.45))*mix(vec3(.29, .42, .61), vec3(1.0, .76, .58), warm); } if(uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) a *= .1;
  vec3 c = a*L*vec3(.86, .95, 1.02)*1.05; float cr = i0.r*i0.r*.26 + i1.r*i1.r*.34 + i2.r*i2.r*.26, shadow = 1., hole = length((q - vec2(600., 1545.))*vec2(1., 2.1))/118.; vec3 glow = vec3(0.);
  for(int k = 0; k < ${LAMPS}; k++){ vec4 S = texelFetch(uPd, ivec2(k, 2), 0); if(S.w > 0.){ vec2 o = (q - S.xy)/S.z; shadow *= 1. - S.w*exp(-dot(o, o)*1.5); } vec4 I = texelFetch(uPd, ivec2(k, 0), 0); if(I.z <= 0.) continue; vec4 H = texelFetch(uPd, ivec2(k, 1), 0); vec2 o = (q - slip*9. - lean*(H.w > 1.5 ? 1.5 : 4.) - I.xy)/I.z; float l = length(o); if(l > 9.) continue;
    if(H.w > 1.5){ vec2 a = vec2(H.w < 2.5 ? o.x : -o.x, abs(o.y)), b = abs(o) - .72; vec3 g = mix(mix(vec3(1., .21, .018), vec3(1., .86, .01), smoothstep(.45, .75, I.w)), vec3(.30, 1., .30), uV0.w); float s_ = dot_/I.z, box = length(max(b, 0.)) + min(max(b.x, b.y), 0.) - .28, ar = min(max(a.y - (a.x + .66)*.90, a.x + .02), max(a.y - .19, abs(a.x - .28) - .36)), in_ = smoothstep(s_, -s_, box), sign_ = smoothstep(s_, -s_, ar), frame = smoothstep(.075 + s_, .075 - s_, abs(box + .13)), full = clamp(I.w - 1., 0., 1.); c = mix(c, vec3(.004, .005, .008), in_*.94*smoothstep(0., .15, I.w)); glow += smoothstep(0., 1., I.w)*max(frame, sign_)*g*1.5 + full*in_*(1. - sign_)*g*.85 + full*sign_*vec3(.5, .5, .45) + g*I.w*.16*exp(-l*l*.20)*(.4 + 2.2*cr); continue; }
    float e = H.w < .5 ? l - 1. : max(abs(o.x) - .5*(o.y + 1.05), abs(o.y) - 1.05), in_ = smoothstep(.10, -.06, e), rim = smoothstep(.12, .0, abs(e)); vec3 g = mix(H.rgb, vec3(.30, 1., .30), uV0.w); glow += g*(in_*(.045*L + I.w*(1.0 + .5*cos(l*16.))) + I.w*.26*exp(-l*l*.20)*(.5 + 2.2*cr)); c = mix(c, vec3(.010, .012, .018), max(rim*.85, in_*.55)); }
  if(uX[13].w > 0.){ vec2 u = (q - uX[13].xy)*to/uX[13].z + .5; shadow *= 1. - uX[13].w*textureLod(uPe, u, uX[14].x).r*step(abs(u.x - .5), .5)*step(abs(u.y - .5), .5); }
  shadow *= 1. - .60*rim_; c = c*shadow + cr*L*vec3(.72, .88, 1.)*(.35 + .65*shadow) + glow; vec2 s = gl_FragCoord.xy/uRes + vec2(lean.x, -lean.y)*vec2(.05, .07); vec3 R = lin(textureLod(uBack, s, 1.0 + 3.*i0.r + 1.2*i1.r).rgb); float nv = clamp(-V.y, 0., 1.), F = mix(.20, .88, pow(1. - nv, 1.5))*(1. - .40*i0.r); c = c*(1. - F*.85) + R*F + env(reflect(-V, n))*F*.55;
  { vec2 o = (q - vec2(${CUP.map(f).join(', ')}))/${f(BOWL.r)}; float b = length(o); if(b < 1.02){ float s_ = ${f((2 * BOWL.deep) / BOWL.r)}; vec3 N_ = normalize(vec3(-o.x*s_, -1., -o.y*s_)); vec3 in_ = metal(vec3(.60, .74, .90), N_, V, P)*(.30 + .70*smoothstep(1., .35, b)) + vec3(.020, .045, .085)*L + glow_()*uX[14].y*(exp(-b*b*3.2)*1.1 + .10); in_ *= 1. - .35*smoothstep(.06, .0, abs(fract(b*2.6 + .1) - .5) - .40); c = mix(c, in_*(.45 + .55*shadow), smoothstep(1.02, .97, b)); } }
  if(wet.a > .002){ vec3 N_ = normalize(vec3(-skin.y*3.4, -1., -skin.z*3.4)); vec3 light_ = lamps(vec3(q.x, Y0 - 4., q.y), N_); float nv_ = max(dot(N_, V), 0.); c = c*(1. - .88*wet.a) + lin(wet.rgb)*(light_*2.5 + .035) + env(reflect(-V, N_))*wet.a*(.10 + .75*pow(1. - nv_, 3.)); }
  c = mix(c, vec3(.004, .002, .003), smoothstep(1.03, .97, hole)); c += smoothstep(.10, .0, abs(hole - 1.02))*L*vec3(.75, .9, 1.)*.35;
  for(int k = 0; k < 6; k++){ vec4 S = texelFetch(uPd, ivec2(k, 3), 0); if(S.z <= 0.) continue; vec2 o = q - S.xy; float r = length(o), w = atan(o.y, o.x), j = floor(w*1.75 + vn(vec2(float(k)*7., r*.02))*1.4), z = S.z*(.45 + .55*h12(vec2(j, float(k)))), a1 = abs(fract(w*1.75 + vn(vec2(float(k)*7., r*.02))*1.4) - .5)*r*.9; c += smoothstep(1.8, .2, a1)*step(r, z*S.w)*L*vec3(.8, .95, 1.)*.9*(1. - .6*r/z); }
  float h = h12(floor(q/2.4)); c += step(.9965, h)*pow(.5 + .5*sin(h*917. + dot(V.xz, vec2(51., 37.))*9.), 20.)*L*2.4; return vec4(out_(c), 1.);
}`;

const HEART = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec2 u = vec2(a.x, a.y*.5 + .5), q = (u - .5)*16.*uV3.w; float c = cos(uV4.y), s = sin(uV4.y); q = vec2(q.x*c - q.y*s, q.x*s + q.y*c); P = uV3.xyz + uX[6].xyz*q.x + uX[7].xyz*q.y; if(uV0.y > 0.){ vec3 e = uEye - uV3.xyz; float l = length(e), k = min(140., l*.3)/l; P += (uEye - P)*k; } N = vec3(0., 0., 1.); C = vec4(u*16., 0., uV3.w > 0. ? 1. : 0.); ${FLIP} }`,
  HEARTED = `vec4 shade(){ vec4 t = dots(uPa, C.xy, abs(dFdx(C.xy)) + abs(dFdy(C.xy)), vec4(${SHOTS.heart.map(f).join(', ')})); if(t.a < .5) return vec4(0.); return vec4(t.rgb/t.a*uV4.x, 1.); }`;

const STRINGS = 32,
  STRUNG = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), M = T(k, 2); P = vec3(0.); N = vec3(0., -1., 0.); C = vec4(0.); if(A.w <= 0. || M.w <= M.z) return; float t = mix(M.z, M.w, a.x); vec3 p = mix(A.xyz, B.xyz, t), e = B.xyz - A.xyz; p.y = min(p.y + M.y*4.*t*(1. - t), Y0 - 1.); e.y += M.y*4.*(1. - 2.*t); vec3 v = uEye - p, s = normalize(cross(e, v) + 1e-5); P = p + s*a.y*mix(A.w, B.w, t); N = normalize(cross(s, e)); if(dot(N, v) < 0.) N = -N; C = vec4(t, a.y, M.x + .5, 1.); }`,
  STRING = `
const vec2 AT[9] = vec2[9](${PIN.strings.map(([x, w]) => `vec2(${f(x + w / 2)}, ${f(Math.max(24, Math.min(44, w * 0.5 + 20)))})`).join(', ')});
vec4 shade(){ int j = int(C.z); vec4 M = T(int(id + .5), 2), t = texture(uPa, vec2(AT[j].x + C.y*AT[j].y, C.x*768.)/768.); float end = (M.w < .995 ? smoothstep(1., .86, a.x) : 1.)*(M.z > .005 ? smoothstep(0., .14, a.x) : 1.), nv = 1. - .5*C.y*C.y; vec3 L = lamps(P, vec3(0., -1., 0.)) + .4*lamps(P, normalize(N)); vec3 c = lin(t.rgb)*(L*1.5 + .05)*nv; return vec4(out_(c)*end, t.a*end*.92); }`;

const PALM = [470 / 1024, 420 / 1024],
  WET = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec2 u = vec2(a.x, a.y*.5 + .5), o = (u*vec2(1., ${f(PIN.wet[1] / PIN.wet[0])}) - vec2(${PALM.map(f).join(', ')}))*uV3.w; float c = cos(uV4.x), s = sin(uV4.x); o = vec2(o.x*c - o.y*s, o.x*s + o.y*c); P = uV3.xyz + vec3(o.x, o.y*cos(uV4.y), o.y*sin(uV4.y)); N = vec3(0., -1., 0.); C = vec4(u, 0., 1.); ${FLIP} }`,
  WETTED = `vec4 shade(){ vec4 t = texture(uPa, C.xy); if(t.a < .5) return vec4(0.); return vec4(t.rgb/t.a*uV4.z, 1.); }`;

export const wrist = (p, size, turn, lie = Math.PI / 2) => {
  const u = (741 / 1024 - PALM[0]) * size,
    v = (759 / 1024 - PALM[1]) * size,
    x = u * Math.cos(turn) - v * Math.sin(turn),
    y = u * Math.sin(turn) + v * Math.cos(turn);
  return [p[0] + x, p[1] + y * Math.cos(lie), p[2] + y * Math.sin(lie)];
};

const FISTS = 2,
  [ARM_W, ARM_H, STEM, STEM_AT] = PIN.arm,
  BEGINS = 40 / 1024,
  ROOM = `
vec3 eye_(){ return uV0.y < 0. ? vec3(uEye.x, 2.*Y0 - uEye.y, uEye.z) : uEye; } bool beside(vec3 P){ vec3 d = P - uEye; vec2 q = uEye.xz + d.xz*((Y0 - uEye.y)/d.y); return uV0.y < 0. && (q.x < ${f(X0)} || q.x > ${f(X1)} || q.y < 0. || q.y > ${f(Z1)}); }`,
  FIST = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 O = T(k, 4), X = T(k, 5), Y = T(k, 6); vec2 u = vec2(a.x, a.y*.5 + .5); P = vec3(0.); N = vec3(0., -1., 0.); C = vec4(0.); if(X.w <= 0.) return; vec3 e = eye_(); P = e + (O.xyz + X.xyz*u.x + Y.xyz*u.y - e)*(uV0.y < 0. ? 1. : .88); C = vec4(u, O.w, 1.); ${FLIP} }`,
  FISTED = `vec4 shade(){ vec4 t = texture(uPa, C.xy); return t.a < .02 || beside(P) ? vec4(0.) : vec4(t.rgb*C.z, t.a); }`,
  ARM = `
vec3 bez(int k, float t){ float u = 1. - t; return T(k, 0).xyz*u*u*u + T(k, 1).xyz*3.*u*u*t + T(k, 2).xyz*3.*u*t*t + T(k, 3).xyz*t*t*t; } float half_(int k, float l){ return mix(T(k, 1).w, T(k, 0).w, exp(-l/600.)); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); P = vec3(0.); N = vec3(0., -1., 0.); C = vec4(0.); if(T(k, 5).w <= 0.) return; float l = 0., w = 0.; vec3 o = T(k, 0).xyz; for(int j = 1; j <= 24; j++){ vec3 q = bez(k, a.x*float(j)/24.); float d = length(q - o); w += d/half_(k, l + .5*d); l += d; o = q; }
  vec3 e = eye_(), s = normalize(cross(bez(k, min(a.x + .01, 1.)) - bez(k, max(a.x - .01, 0.)), e - o) + 1e-5)*T(k, 3).w; s = normalize(mix(vec3(T(k, 2).w, 0., T(k, 6).w), s, smoothstep(40., 420., l))); P = e + (o + s*a.y*half_(k, l)*${f(ARM_H / 2 / STEM)} - e)*(uV0.y < 0. ? 1.09 : .97); C = vec4(w, a.y, T(k, 4).w, 1.); ${FLIP}
}`,
  ARMED = `vec4 shade(){ vec4 t = texture(uPa, vec2((C.x*${f(STEM)} + ${f(STEM_AT + (BEGINS * STEM) / PIN.fist[3])})/${f(ARM_W)}, .5 - .5*C.y)); return t.a < .02 || beside(P) ? vec4(0.) : vec4(t.rgb*C.z, t.a); }`;

export const fist = (elbow, long, up, { r, m, size }) => {
  const [a, u, v, w] = PIN.fist,
    X = [m * Math.cos(r), 0, Math.sin(r)],
    Y = [-m * Math.sin(r), 0, Math.cos(r)],
    d = X.map((q, i) => q * Math.cos(a) + Y[i] * Math.sin(a)),
    n = [-d[2], 0, d[0]],
    c = Math.cos(up),
    s = Math.sin(up),
    D = [d[0] * c, s, d[2] * c];
  const lift = (q) => {
      const on = q[0] * d[0] + q[2] * d[2],
        by = q[0] * n[0] + q[2] * n[2];
      return D.map((e, i) => (e * on + n[i] * by) * size);
    },
    x = lift(X),
    y = lift(Y),
    wrist = elbow.map((e, i) => e - long * D[i]);
  return {
    o: wrist.map((q, i) => q - u * x[i] - v * y[i]),
    x,
    y,
    wrist,
    d: D,
    n,
    r: w * size,
    begins: BEGINS * size,
    m,
  };
};

export const elbowFor = (p, [u, v], long, up, how) => {
  const q = fist([0, 0, 0], long, up, how);
  return p.map((e, i) => e - (q.o[i] + u * q.x[i] + v * q.y[i]));
};

const CELLS = [84, 90],
  FALLING = 420,
  FLAKES = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec2 q = vec2(a.x*2. - 1., a.y); N = vec3(0., 0., 1.); P = vec3(0.); C = vec4(0.); vec3 X = uX[6].xyz, Y = uX[7].xyz;
  if(k < ${CELLS[0] * CELLS[1]}){ if(uV3.w >= 1.) return; vec2 c = vec2(float(k % ${CELLS[0]}), float(k/${CELLS[0]})); float h = h12(c + .3), h2 = h12(c*1.7 + 9.), h3 = h12(c*2.3 + 4.), h4 = h12(c*3.1 + 7.); if(h > .50) return; vec2 s = (c + .5)/vec2(${CELLS.map(f).join(', ')})*2. - 1.; float d = mix(70., 1500., h3*h3*h3); if(length(s*vec2(1.78, 1.)) < .34) d = max(d, 150.); vec3 v = uX[10].xyz + uX[8].xyz*s.x*uX[8].w + uX[9].xyz*s.y*uX[9].w; P = uV3.xyz + v*d;
    float u = uX[10].w; P += vec3((h2 - .5)*60., 34.*u + 40.*h4*u, (h4 - .5)*50.)*u; vec2 z = vec2(uX[8].w/${f(CELLS[0])}, uX[9].w/${f(CELLS[1])})*d; float r = smoothstep(.02, .26, u - .05*h2), m = mix(1., .52 + .5*h4, r); vec2 w = mix(z, vec2((z.x + z.y)*.42), r)*m; P += X*q.x*w.x + Y*q.y*w.y; C = vec4(q, r + 2.*floor(h2*8.), clamp((1. - uV3.w)*3., 0., 1.)); return; }
  k -= ${CELLS[0] * CELLS[1]}; float j = float(k); if(j >= uV4.x) return; vec3 h = vec3(h12(vec2(j, 1.)), h12(vec2(j, 2.)), h12(vec2(j, 3.))); float h4 = h12(vec2(j, 4.)), h5 = h12(vec2(j, 5.)); const vec3 Z = vec3(1500., 760., 2100.); vec3 M = h*Z + vec3((h4 - .5)*46., 40. + 46.*h5, 18.*(h5 - .5))*uV4.z; M.x += 14.*sin(uV4.z*(.7 + h4) + h5*6.3); M = mod(M, Z) + vec3(-110., -560., -260.); float r = mix(1.5, 3.8, h5*h5); P = M + X*q.x*r + Y*q.y*r; if(M.y > Y0 - 1. && M.x > ${f(X0)} && M.x < ${f(X1)}) return; C = vec4(q, 1., uV4.y);
}`,
  FLAKED = `
vec4 shade(){ float r = mod(C.z, 2.), h = floor(C.z*.5)/8., d = length(C.xy), a = mix(1., smoothstep(1., .25, d), clamp(r, 0., 1.)); vec3 c = mix(mix(vec3(.95, .38, .04), vec3(.42, .15, .03), h), vec3(.86, .93, 1.)*(.55 + .45*h), clamp(r, 0., 1.)); a *= C.w*smoothstep(36., 130., vD); return vec4(c*a, a); }`;

const PANE = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec2 u = vec2(a.x, a.y*.5 + .5); P = vec3(mix(${f(X0 - 40)}, ${f(X1 + 40)}, u.x), Y0 - uV3.w, mix(-20., ${f(Z1 + 40)}, u.y)); N = vec3(0., -1., 0.); C = vec4(u, 0., 1.); }`,
  PANED = `
vec4 shade(){ vec3 t = texture(uPa, C.xy).rgb; float w = t.g*3., k = floor(w), on = k < .5 ? uV3.x : k < 1.5 ? uV3.y : uV3.z, c = t.r*step(fract(w), on*1.05)*step(.001, on); vec3 v = normalize(uEye - P); vec2 tilt = vec2(h12(vec2(t.b*255., 1.)), h12(vec2(t.b*255., 2.))) - .5; float all = max(uV3.x*step(k, .5), max(uV3.y*step(k, 1.5), uV3.z)); vec3 n = normalize(vec3(tilt.x*.16*all, -1., tilt.y*.16*all)); float F = .05 + .75*pow(1. - max(dot(n, v), 0.), 5.); vec3 r = env(reflect(-v, n))*F*2.2 + pow(c, 1.4)*(lamps(P, vec3(0., -1., 0.)) + .35)*vec3(.95, 1., 1.05)*1.6; float al = clamp(F*.7 + c*.75, 0., 1.); return vec4(out_(r), al); }`;
const PIECES = 260,
  SHARDS = `
vec3 roll(vec3 v, vec3 k, float w){ float c = cos(w), s = sin(w); return v*c + cross(k, v)*s + k*dot(k, v)*(1. - c); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ float u = uV4.x; P = vec3(0.); N = vec3(0., -1., 0.); C = vec4(0.); if(u <= 0. || u > 1.6) return; vec4 h = vec4(h12(vec2(i, 1.)), h12(vec2(i, 2.)), h12(vec2(i, 3.)), h12(vec2(i, 4.))), g = vec4(h12(vec2(i, 5.)), h12(vec2(i, 6.)), h12(vec2(i, 7.)), h12(vec2(i, 8.))); vec2 b = vec2(${f(X0)}, 0.) + h.xy*vec2(${f(X1 - X0)}, ${f(Z1)}); vec2 o = b - vec2(uX[11].x, uX[11].y); float far = length(o), late = far/5200.; u = max(0., u - late);
  float r = mix(16., 92., h.z*h.z), w = a.x*3. + .5; int c = int(floor(a.x*2. + .5))*2 + int(a.y > 0.); vec2 e = c == 0 ? vec2(-1., -.6) : c == 1 ? vec2(-.5, .9) : c == 2 ? vec2(.3, -1.) : c == 3 ? vec2(.7, .6) : c == 4 ? vec2(1., -.3) : vec2(1.05, -.1); vec3 v = vec3((e*(.6 + .8*vec2(g.x, g.y)))*r, 0.).xzy; vec3 k = normalize(vec3(g.x - .5, g.y - .5, g.z - .5) + .001); float s = u*mix(3., 13., g.w)*sign(g.z - .5); v = roll(v, k, s); vec3 vel = vec3(o/max(far, 40.)*(180. + 420.*h.w), 0.).xzy + uX[12].xyz*(300. + 900.*g.x); P = vec3(b.x, Y0 - uV3.w, b.y) + v + vel*u + vec3(0., 900., 0.)*u*u*.5; N = roll(vec3(0., -1., 0.), k, s); C = vec4(a, h.w, 1.); }`,
  SHARD = `
vec4 shade(){ vec3 n = normalize(N), v = normalize(uEye - P); if(dot(n, v) < 0.) n = -n; float nv = max(dot(n, v), 0.), F = .16 + .84*pow(1. - nv, 3.); vec2 s = gl_FragCoord.xy/uRes + n.xz*.10; vec3 back = lin(textureLod(uBack, clamp(s, 0., 1.), 1.).rgb)*vec3(.86, .96, 1.), c = back*(1. - F) + env(reflect(-v, n))*F*2.6 + .05*vec3(.7, .9, 1.)*(1. - nv); float e = smoothstep(.86, 1., max(abs(C.y), abs(C.x*2. - 1.))); return vec4(out_(c*.82 + e*1.1*vec3(.75, 1., 1.) + pow(max(dot(n, normalize(v + vec3(-.13, -.9, .41))), 0.), 40.)*vec3(1.6, 1.5, 1.3)), 1.); }`;

export function facing(x, z) {
  const u = (v) => {
      const l = Math.hypot(...v) || 1;
      return v.map((q) => q / l);
    },
    cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    c = u(z),
    b = u(cr(c, x)),
    a = cr(b, c),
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
}

export const FIRS = [
    [236, 520, 1.0],
    [250, 612, 0.62],
    [224, 880, 1.1],
    [286, 946, 0.62],
    [238, 1004, 0.72],
    [214, 1250, 0.8],
    [286, 60, 0.85],
    [232, 118, 1.05],
    [212, 330, 0.7],
    [950, 560, 1.05],
    [930, 652, 0.7],
    [946, 790, 1.12],
    [972, 868, 0.6],
    [968, 1004, 0.8],
    [984, 1240, 0.75],
    [1000, 70, 0.9],
    [930, 44, 0.7],
    [380, 40, 0.65],
  ],
  HUTS = [
    [262, 1085, 0, 1.0, 0.42],
    [946, 1096, 1, 1.0, -0.42],
    [262, 418, 2, 0.95, 0.5],
  ];
const lathe = () => {
    const L = [],
      H = Math.PI / 2,
      put = (x, z, s, r0, h0, r1, h1, mat, { seed = 0, cut = 0, teeth = 0, a, b, own = 0, of = 0 } = {}) => {
        const g = Math.atan2(r0 - r1, h1 - h0);
        L.push([
          [x, Y0, z, s],
          [r0, h0, r1, h1],
          [mat, seed, cut, teeth],
          [a ?? g, b ?? a ?? g, own, of],
        ]);
      };
    FIRS.forEach(([x, z, s], i) => {
      put(x, z, s, 9, 0, 7, 26, 3);
      for (let j = 0; j < 3; j++) {
        const r = 46 - 11 * j,
          y = 18 + 36 * j,
          h = 54 - 6 * j,
          o = { seed: i * 3 + j, cut: 0.26, teeth: 9 };
        put(x, z, s, r, y, 3, y + h, 1, o);
        put(x, z, s, r * 0.7, y + h * 0.36 + 2, 2, y + h + 3, 2, { ...o, cut: 0.34, teeth: 7, a: 0.6, b: 0.9 });
      }
    });
    BUMPERS.forEach(([x, z], i) => {
      const of = i + 1;
      put(x, z, 1, 66, 0, 64, 6, 6, { a: 0, b: 0.7 });
      put(x, z, 1, 64, 6, 26, 9, 4, { seed: i, a: H, b: H - 0.1 });
      put(x, z, 1, 17, 8, 15, 48, 8);
      put(x, z, 1, 40, 42, 62, 50, 6, { of, a: -0.7, b: -0.2 });
      put(x, z, 1, 63, 50, 62, 60, 7, { of, a: 0, b: 0.2 });
      const D = [
        [61, 60],
        [57, 73],
        [46, 85],
        [30, 93],
        [13, 97],
        [0, 98],
      ];
      for (let k = 0; k < 5; k++)
        put(x, z, 1, ...D[k], ...D[k + 1], 5, {
          of,
          own: 1,
          a: [0.2, 0.55, 0.9, 1.2, 1.4][k],
          b: [0.55, 0.9, 1.2, 1.4, H][k],
          seed: i,
        });
      put(x, z, 1, 25, 93.5, 15, 103, 2, { of, seed: i + 5, a: 0.4, b: 1, cut: 0.2, teeth: 5 });
      put(x, z, 1, 15, 103, 0, 106, 2, { of, seed: i + 5, a: 1, b: H });
    });
    for (const [x, z] of [
      [322, 1148],
      [322, 1318],
      [404, 1372],
      [878, 1148],
      [878, 1318],
      [796, 1372],
      [446, 1424],
      [754, 1424],
      POST,
    ]) {
      put(x, z, 1, 11, 0, 11, 34, 6, { a: 0, b: 0 });
      put(x, z, 1, 11, 34, 0, 38, 6, { a: 0.9, b: H });
      put(x, z, 1, 15, 14, 15, 26, 7, { a: -0.3, b: 0.3 });
    }
    for (const s of [0, 1])
      for (let k = 0; k < 16; k++) {
        const x = s ? 1121 : 159,
          z = 60 + 100 * k,
          seed = k + 40 * s + (k % 3 === 1 ? 100 : 0),
          y = 52;
        put(x, z, 1, 6, y, 6, y + 5, 9, { a: 0, b: 0 });
        put(x, z, 1, 7, y + 5, 8, y + 12, 10, { seed, a: -0.1, b: 0.3 });
        put(x, z, 1, 8, y + 12, 0, y + 19, 10, { seed, a: 0.5, b: H });
      }
    return L;
  },
  boards = () => {
    const Q = [],
      put = (o, u, v, mat, { taper = 0, seed = 0, n = [0, 0, 0], own = 0 } = {}) =>
        Q.push([
          [...o, taper],
          [...u, mat],
          [...v, seed],
          [...n, own],
        ]),
      R = 52,
      long = [0, 0, Z1 + 70];
    for (const [x, m] of [
      [130, 1],
      [1150, -1],
    ]) {
      const z = -40;
      put([x, Y0 + 160, z], long, [0, -160 - R + 8, 0], 1, { n: [-m, 0, 0], seed: x });
      put([x, Y0 - R + 8, z], long, [8 * m, -8, 0], 1, { n: [-m, -1, 0], seed: x });
      put([x + 8 * m, Y0 - R, z], long, [44 * m, 0, 0], 1, { n: [0, -1, 0], seed: x + 1 });
      put([x + 52 * m, Y0 - R, z], long, [8 * m, 8, 0], 1, { n: [m, -1, 0], seed: x });
      put([x + 60 * m, Y0 - R + 8, z], long, [0, R - 8, 0], 1, { n: [m, 0, 0], seed: x });
    }
    put([130, Y0 - 40, Z1 + 30], [1020, 0, 0], [0, 200, 0], 1, { n: [0, 0, 1], seed: 3 });
    put([130, Y0 - 40, Z1 - 24], [1020, 0, 0], [0, 0, 54], 30, { n: [0, -1, 0.2] });
    put([190, Y0, Z1 - 24], [813, 0, 0], [0, -40, 0], 1, { n: [0, 0, -1], seed: 5 });
    put([130, Y0 - 34, -40], [1020, 0, 0], [0, 0, 40], 1, { n: [0, -1, 0], seed: 9 });
    put([190, Y0 - 34, 0], [900, 0, 0], [0, 34, 0], 1, { n: [0, 0, 1], seed: 11 });
    for (const [x, z] of [[1003, 360]]) {
      put([x, Y0, z], [0, 0, 1216], [0, -26, 0], 1, { n: [-1, 0, 0], seed: 13 });
      put([x + 10, Y0, z], [0, 0, 1216], [0, -26, 0], 1, { n: [1, 0, 0], seed: 14 });
      put([x, Y0 - 26, z], [0, 0, 1216], [10, 0, 0], 30, { n: [0, -1, 0] });
    }
    HUTS.forEach(([x, z, kind, s, a], i) => {
      const c = Math.cos(a),
        n = Math.sin(a),
        w = 104 * s * Math.min(1.12, Math.max(0.78, PIN['hut' + kind][4])),
        h = 70 * s,
        d = 74 * s,
        g = 40 * s,
        X = [c, 0, -n],
        Z = [n, 0, c],
        at = (u, y, v) => [x + X[0] * u + Z[0] * v, Y0 - y, z + X[2] * u + Z[2] * v],
        m = (v, k) => v.map((q) => q * k);
      put(at(-w / 2, 0, d / 2), m(X, w), [0, -h, 0], 10 + kind, { seed: i, n: Z });
      put(at(-w / 2, h, d / 2), m(X, w), [0, -g, 0], 3, { taper: 1, seed: i, n: Z });
      put(at(-w / 2, 0, -d / 2), m(X, w), [0, -h, 0], 3, { seed: i, n: m(Z, -1) });
      for (const q of [-1, 1]) {
        put(at((q * w) / 2, 0, -d / 2), m(Z, d), [0, -h, 0], 3, { seed: i, n: m(X, q) });
        const o = 10 * s,
          dn = [X[0] * q * (w / 2 + o), g + 6 * s, X[2] * q * (w / 2 + o)];
        for (const [lift, mat] of [
          [0, 3],
          [7 * s, 2],
        ])
          put([...at(q * (w / 2 + o), h - 6 * s + lift, -d / 2 - o)], m(Z, d + 2 * o), [-dn[0], -dn[1], -dn[2]], mat, {
            seed: i + q * 0.3,
            n: [X[0] * q * 0.62, -0.78, X[2] * q * 0.62],
          });
      }
    });
    return Q;
  };

export async function machine(S, { gloves = 40, hoops = 8 } = {}) {
  const gl = S.gl,
    load = (n, pre = false) => S.image(`assets/pinball/${n}`, pre),
    [art, ice, wood, huts, hands, cracks, slime, slimed, strands, hand, fist_, arm_, dots_, buttons] =
      await Promise.all([
        load('table.jpg'),
        load('ice.png'),
        load('wood.jpg'),
        load('huts.png'),
        load('gloves.png'),
        load('cracks.png'),
        load('slime.png'),
        load('slimed.png'),
        load('strings.png'),
        load('wet.png', true),
        load('fist.png', true),
        load('arm.png', true),
        S.image('assets/fight/shots.png', true),
        S.image('assets/hall/buttons.png', true),
      ]);
  gl.bindTexture(gl.TEXTURE_2D, ice);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  gl.bindTexture(gl.TEXTURE_2D, arm_);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  for (const t of [art, ice, wood, huts, hands, slime, slimed, hand, fist_, arm_]) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (S.an) gl.texParameterf(gl.TEXTURE_2D, S.an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  const L = lathe(),
    A = table(S, L.length, 4),
    Q = boards(),
    NQ = Q.length + 2,
    B = table(S, NQ, 4),
    NB = 34 + hoops,
    C = table(S, NB, 3),
    G = table(S, gloves, 4),
    I = table(S, LAMPS, 4),
    R = table(S, STRINGS, 3),
    W = table(S, FISTS, 7),
    fill = (T, l) => {
      T.data.fill(0);
      l.forEach((r, i) => r.forEach((v, k) => T.data.set(v, (k * T.w + i) * 4)));
      T.put();
    };
  fill(A, L);
  const more = new Float32Array(68),
    all = [],
    pair = (o) =>
      [-1, 1].map((m) => {
        const p = swarm(S, { ...o, order: (m < 0 ? 3 : 10.4) + (o.off || 0), vis: false });
        p.more = more;
        p.side = m;
        all.push(p);
        return p;
      });
  pair({
    n: L.length,
    seg: 40,
    lib: LIT + HASH + ROWS('uPc'),
    piece: TURNED,
    shade: TIN,
    texs: [null, null, A.tex],
    off: 0,
  });
  pair({
    n: NQ,
    seg: 1,
    lib: LIT + DOTS + ROWS('uPe'),
    piece: QUADS,
    shade: BOARD,
    texs: [wood, huts, null, buttons, B.tex],
    off: 0.01,
  });
  pair({ n: NB * 6, seg: 40, lib: LIT + ROWS('uPc'), piece: BARS, shade: BAR_, texs: [null, null, C.tex], off: 0.02 });
  const plates = pair({
      n: gloves * DEEP,
      seg: 1,
      lib: LIT + HAND,
      piece: PLATES,
      shade: GLOVED,
      texs: [hands, G.tex],
      off: 0.03,
    }),
    wet = pair({ n: 1, seg: 1, lib: LIT, piece: WET, shade: WETTED, texs: [hand], off: 0.04 }),
    beats = [
      ...pair({
        n: FISTS,
        seg: 48,
        lib: LIT + ROWS('uPb') + ROOM,
        piece: ARM,
        shade: ARMED,
        texs: [arm_, W.tex],
        off: 0.041,
      }),
      ...pair({
        n: FISTS,
        seg: 1,
        lib: LIT + ROWS('uPb') + ROOM,
        piece: FIST,
        shade: FISTED,
        texs: [fist_, W.tex],
        off: 0.042,
      }),
    ],
    love = pair({ n: 1, seg: 1, lib: LIT + DOTS, piece: HEART, shade: HEARTED, texs: [dots_], off: 0.05 });
  const slab = swarm(S, {
      n: 1,
      seg: 1,
      lib: LIT,
      piece: SLAB,
      shade: ICE,
      texs: [art, ice, slime, I.tex, slimed],
      order: 5,
      vis: false,
      back: true,
    }),
    strung = swarm(S, {
      n: STRINGS,
      seg: 14,
      lib: LIT + ROWS('uPc'),
      piece: STRUNG,
      shade: STRING,
      texs: [strands, null, R.tex],
      order: 11,
      vis: false,
    }),
    snow = swarm(S, {
      n: CELLS[0] * CELLS[1] + FALLING,
      seg: 1,
      lib: LIT,
      piece: FLAKES,
      shade: FLAKED,
      order: 30,
      vis: false,
    }),
    pane = swarm(S, { n: 1, seg: 1, lib: LIT, piece: PANE, shade: PANED, texs: [cracks], order: 31, vis: false }),
    bits = swarm(S, { n: PIECES, seg: 2, lib: LIT, piece: SHARDS, shade: SHARD, order: 32, vis: false, back: true });
  for (const p of [slab, strung, snow, pane, bits]) {
    p.more = more;
    p.side = 1;
    all.push(p);
  }

  const arc = ARC,
    y = Y0 - 16,
    far = arc.r + RADIUS + 4,
    STAY = [
      [
        [arc.x, y - 8, arc.z, 4],
        [far, 0, far, 1],
        [-2.585, 0, 6, 0],
      ],
      [
        [arc.x, y + 6, arc.z, 3],
        [far, 0, far, 1],
        [-2.585, 0, 6, 0],
      ],
      [
        [arc.x + far, y - 8, arc.z, 4],
        [arc.x + far + 7, y - 8, 800, 0],
        [0, 0, 6, 0],
      ],
      [
        [arc.x + far, y + 6, arc.z, 3],
        [arc.x + far + 7, y + 6, 800, 0],
        [0, 0, 6, 0],
      ],
      [
        [arc.x, y - 4, arc.z, 3],
        [arc.r - RADIUS - 6, 0, arc.r - RADIUS - 6, 1],
        [-0.62, 0, 6, 0],
      ],
      [
        [CUP[0], Y0 - 1.5, CUP[1], 3.2],
        [BOWL.r + 2, 0, BOWL.r + 2, 1],
        [0, 2 * Math.PI, 6, 0],
      ],
      ...[
        [
          [250, 1130],
          [250, 1330],
        ],
        [
          [250, 1330],
          [440, 1424],
        ],
        [
          [950, 1130],
          [950, 1330],
        ],
        [
          [950, 1330],
          [760, 1424],
        ],
      ].map(([[a, b], [c, d]]) => [
        [a, y, b, 5],
        [c, y, d, 0],
        [0, 0, 6, 0],
      ]),
      ...[
        [
          [322, 1148],
          [322, 1318],
        ],
        [
          [322, 1318],
          [404, 1372],
        ],
        [
          [878, 1148],
          [878, 1318],
        ],
        [
          [878, 1318],
          [796, 1372],
        ],
      ].map(([[a, b], [c, d]]) => [
        [a, Y0 - 20, b, 6],
        [c, Y0 - 20, d, 0],
        [0, 0, 7, 0],
      ]),
    ];
  return {
    all,
    art,

    set(q) {
      const H = q.heart,
        side = q.right,
        down = q.down;
      more.fill(0);
      BUMPERS.forEach(([x, z], i) => more.set([x, z, ...q.bumpers[i]], i * 4));
      more.set([q.moon, q.hood, q.windows, q.bulbs], 12);
      if (q.own) {
        more.set(q.own.slice(0, 4), 16);
        more.set(q.own.slice(4), 20);
      }
      more.set([...side, 0], 24);
      more.set([...down, 0], 28);
      if (q.first) {
        const k = q.first;
        more.set([...k.r, k.w], 32);
        more.set([...k.d, k.h], 36);
        more.set([...k.f, k.age], 40);
      }
      more.set([...(q.blow || [640, 800]), 0, 0], 44);
      more.set([...(q.to || [0, -1, 0]), 0], 48);
      if (q.shadow) more.set(q.shadow.slice(0, 4), 52);
      more.set([q.shadow ? q.shadow[4] : 0, q.cup || 0, 0, 0], 56);
      if (q.slime && q.slime[0] > 0) more.set([SLIME.x, SLIME.z, SLIME.size * q.slime[1], q.slime[0]], 60);
      more.set([Math.cos(SLIME.turn), Math.sin(SLIME.turn), 0, 0], 64);
      const quads = [...Q];
      if (q.button) {
        const b = q.button,
          w = b.w,
          h = (w * 42) / 110,
          up = b.lie ?? 0.25;
        quads.push([
          [b.p[0] - w / 2, b.p[1], b.p[2], 0],
          [w, 0, 0, b.on ? 21 : 20],
          [0, -h * Math.cos(up), -h * Math.sin(up), 0],
          [0, 0, 0, b.k ?? 1],
        ]);
      }
      fill(B, quads);
      const bars = [...STAY];
      BONES.forEach((b, i) => {
        const a = b.side * (REST - q.bones[i]),
          c = Math.cos(a) * b.side,
          s = Math.sin(a) * b.side;
        bars.push([
          [b.x, Y0 - 20, b.z, 13],
          [b.x + c * BONE, Y0 - 20, b.z + s * BONE, 0],
          [0, 0, 10, 0],
        ]);
      });
      KICKERS.forEach(({ a, b, n }, i) => {
        const [u, out] = q.kicks[i],
          m = [0, 1].map((j) => a[j] + (b[j] - a[j]) * u + n[j] * out);
        for (const [c, d] of [
          [a, m],
          [m, b],
        ])
          bars.push([
            [c[0], Y0 - 20, c[1], 6],
            [d[0], Y0 - 20, d[1], 0],
            [0, 0, 7, 0],
          ]);
      });
      if (q.ramp != null) {
        const w = (1 - q.ramp) * 0.85,
          up = [HOLE[1] + RAMP.up, HOLE[2] + 6],
          v = [Y0 - 6 - up[0], RAMP.z - up[1]],
          low = [up[0] + v[0] * Math.cos(w) - v[1] * Math.sin(w), up[1] + v[0] * Math.sin(w) + v[1] * Math.cos(w)],
          at = (u, m) => [
            HOLE[0] + (lineAt(RAMP.z) - HOLE[0]) * u + RAMP.half * m,
            up[0] + (low[0] - up[0]) * u,
            up[1] + (low[1] - up[1]) * u,
          ];
        for (const m of [-1, 1])
          bars.push([
            [...at(0, m), 3],
            [...at(1, m), 0],
            [0, 0, 6, 0],
          ]);
        for (const u of [0.18, 0.5, 0.82]) {
          const e = at(u, -1.1),
            g = at(u, 1.1);
          bars.push([
            [e[0], e[1] + 5, e[2], 2],
            [g[0], g[1] + 5, g[2], 0],
            [0, 0, 6, 0],
          ]);
        }
      }
      q.hoops.forEach((h) =>
        bars.push([
          [...h.p, 3.2],
          [h.r, h.r, h.r, h.lie ? 1 : 2],
          [h.half ? Math.PI - 0.13 : 0, 2 * Math.PI + (h.half ? 0.13 : 0), 9, h.own || 0],
        ]),
      );
      fill(C, bars);
      G.data.fill(0);
      q.gloves.slice(0, gloves).forEach((g, i) => {
        G.data.set([...g.p, g.s], i * 4);
        G.data.set(g.q, (gloves + i) * 4);
        G.data.set([g.k || 0, g.c || 0, g.light ?? 1, 1], (2 * gloves + i) * 4);
      });
      G.put();
      I.data.fill(0);
      INSERTS.forEach(([x, z, r, c, shape], i) => {
        I.data.set([x, z, r, q.inserts(i)], i * 4);
        I.data.set([...c, shape], (LAMPS + i) * 4);
      });
      const dark = [
        ...BUMPERS.map(([x, z]) => [x, z, 74, 0.72]),
        ...HUTS.map(([x, z, , s]) => [x, z, 70 * s, 0.75]),
        ...FIRS.map(([x, z, s]) => [x, z, 44 * s, 0.62]),
        ...q.dark,
      ];
      dark.slice(0, LAMPS).forEach((d, i) => I.data.set(d, (2 * LAMPS + i) * 4));
      (q.marks || []).slice(0, 6).forEach((m, i) => I.data.set(m, (3 * LAMPS + i) * 4));
      I.put();
      if (q.strings.length > STRINGS) throw new Error(`pinball: ${q.strings.length} strings`);
      R.data.fill(0);
      q.strings.forEach((l, i) => {
        R.data.set([...l.a, l.w[0]], i * 4);
        R.data.set([...l.b, l.w[1]], (STRINGS + i) * 4);
        R.data.set([l.n, l.sag || 0, l.from ?? 0, l.to ?? 1], (2 * STRINGS + i) * 4);
      });
      R.put();
      const v1 = [...H.p, H.glow ?? 1],
        v2 = q.set;
      for (const p of all) {
        p.vis = true;
        p.v0 = [q.clock, p.side, q.lamps, q.green];
        p.v1 = v1;
        p.v2 = v2;
      }
      for (const p of love) {
        p.v3 = [...H.p, H.k];
        p.v4 = [H.bri ?? 1, H.r || 0, 0, 0];
      }
      for (const p of wet) {
        p.vis = !!q.wet;
        if (q.wet) {
          p.v3 = [...q.wet.p, q.wet.size];
          p.v4 = [q.wet.turn, q.wet.lie ?? Math.PI / 2, q.wet.light ?? 0.9, 0];
        }
      }
      strung.vis = q.strings.length > 0;
      const blows = q.fists || [];
      for (const p of beats) p.vis = blows.length > 0;
      if (blows.length) {
        W.data.fill(0);
        blows.forEach((h, i) => {
          const put = (r, v) => W.data.set(v, (r * FISTS + i) * 4);
          h.arm.forEach((v, k) => put(k, [...v, [h.r, h.thick, -h.m * h.n[0], h.m][k]]));
          put(4, [...h.o, h.light]);
          put(5, [...h.x, 1]);
          put(6, [...h.y, -h.m * h.n[2]]);
        });
        W.put();
      }
      for (const p of plates) p.vis = q.gloves.length > 0;
      snow.v3 = q.first ? [...q.first.eye, q.first.gone] : [0, 0, 0, 1];
      snow.v4 = [...q.snow, 0];
      pane.vis = !!q.pane && !(q.broke > 0);
      pane.v3 = bits.v3 = q.pane || [0, 0, 0, 150];
      bits.vis = q.broke > 0;
      bits.v4 = [q.broke || 0, 0, 0, 0];
    },
    hide() {
      for (const p of all) p.vis = false;
    },
  };
}
