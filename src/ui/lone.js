import { clamp, lerp, hash } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';
import { PARTS } from '../data/giant.js';
import { FL, actor, DOTS } from './pix.js';
import { cables, hanging, tubes, tip, CABLES, MAIN, HANGS, NC } from './cables.js';
import { PIECES, MORE, HOLES, PIERCED, round } from './wound.js';
import { wreck, FIND } from './wreck.js';
import { qmul } from './voxel.js';
import { K as WK, MX as WX, MY as WY } from '../data/wound.js';
import { smoke, plume } from './smoke.js';

const [RX, RY, RW] = PARTS.tvx[0],
  D = 0.9,
  TOP = 160,
  ROWS = 311,
  MX = 166,
  MY = 307,
  D2R = Math.PI / 180;

export const SHEET = { RX, RY, RW, D, TOP, ROWS, MX, MY };

export const BODY = [-142, -127, 203, 127],
  CENTRE = [30, 4, -60],
  TUBE_ = [118, 92],
  WIDE = 360,
  EAR = [113, -130, -44];
const N = 15,
  WIRES = MAIN,
  STEP = 1 / 240,
  KEEP = 120;

export const STUMPS = [
  [
    [
      [-128, 54, -60],
      [-200, 38, -72],
      [-312, -94, -80],
      [-332, -150, -84],
    ],
    13.5,
    9,
    77,
  ],
  [
    [
      [-126, 2, -68],
      [-216, -10, -80],
      [-276, -170, -88],
      [-244, -226, -92],
    ],
    12,
    10,
    78,
  ],
  [
    [
      [146, 54, -60],
      [218, 38, -72],
      [330, -94, -80],
      [350, -150, -84],
    ],
    13.5,
    9,
    83,
  ],
  [
    [
      [144, 2, -68],
      [234, -10, -80],
      [294, -170, -88],
      [262, -226, -92],
    ],
    12,
    10,
    84,
  ],
];

export const RACK = [
  [
    [
      [-190, -84, -120],
      [-60, -143, -124],
      [96, -148, -124],
      [252, -112, -118],
    ],
    7.5,
    1,
  ],
  [
    [
      [-212, 122, -118],
      [-40, 146, -120],
      [120, 151, -120],
      [268, 112, -112],
    ],
    8.5,
    2,
  ],
  [
    [
      [-164, -146, -130],
      [-184, -20, -130],
      [-172, 160, -126],
      [-206, 214, -100],
    ],
    7.5,
    3,
  ],
  [
    [
      [226, -152, -130],
      [234, 40, -130],
      [218, 150, -126],
      [252, 222, -98],
    ],
    7.5,
    4,
  ],
  [
    [
      [-182, -70, -114],
      [-248, -16, -100],
      [-262, 44, -84],
    ],
    5.5,
    5,
  ],
  [
    [
      [26, 146, -118],
      [46, 206, -96],
      [14, 244, -78],
    ],
    5.5,
    6,
  ],
];
const LOOSE = 18,
  STUMP0 = 3,
  RACK0 = STUMP0 + STUMPS.length,
  LOOSE0 = RACK0 + RACK.length,
  ROPES = LOOSE0 + LOOSE;

const BOX = `
const vec2 lo = vec2(${BODY[0]}., ${BODY[1]}.), hi = vec2(${BODY[2]}., ${BODY[3]}.); const float DEEP = 128., BACK = 236.;
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec2 q = vec2(a.x, a.y*.5 + .5), l = lo + vec2(30., 22.), h = hi - vec2(30., 22.), l2 = lo + vec2(96., 70.), h2 = hi - vec2(96., 70.); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0., 0., 1., 1.);
  if(k == 0){ vec2 s = vec2(${RW}., ${ROWS}.)*q; P = vec3((s + vec2(${-MX}., ${TOP - MY}.))*${D}, 0.); C = vec4(s, 0., 1.); }
  else if(k < 5){ float z = -q.x*DEEP; if(k == 1){ P = vec3(mix(lo.x, hi.x, q.y), lo.y, z); N = vec3(0., -1., 0.); C.xy = vec2(q.y*(hi.x - lo.x), -z); } else if(k == 2){ P = vec3(mix(lo.x, hi.x, q.y), hi.y, z); N = vec3(0., 1., 0.); C.xy = vec2(q.y*(hi.x - lo.x), -z); C.z = 2.; } else { bool r = k == 4; P = vec3(r ? hi.x : lo.x, mix(lo.y, hi.y, q.y), z); N = vec3(r ? 1. : -1., 0., 0.); C = vec4(q.y*(hi.y - lo.y), -z, 3., 1.); } }
  else if(k == 5){ P = vec3(mix(lo.x, hi.x, q.x), mix(lo.y, hi.y, q.y), -DEEP); N = vec3(0., 0., -1.); C = vec4(P.xy - lo, 4., 1.); }
  else if(k == 10){ P = vec3(mix(l2.x, h2.x, q.x), mix(l2.y, h2.y, q.y), -BACK); N = vec3(0., 0., -1.); C = vec4(P.xy - l2, 4., 1.); }
  else { bool v = k < 8, n = k == 6 || k == 8; vec2 A = mix(l, l2, q.x), B = mix(h, h2, q.x); float z = mix(-DEEP, -BACK, q.x); P = v ? vec3(mix(A.x, B.x, q.y), n ? A.y : B.y, z) : vec3(n ? A.x : B.x, mix(A.y, B.y, q.y), z); N = normalize(v ? vec3(0., n ? -1. : 1., -.45) : vec3(n ? -1. : 1., 0., -.62)); C = vec4(q.y*(v ? B.x - A.x : B.y - A.y), q.x*110., 4., 1.); }
}`;

const BOX2 = BOX.replace(
  'int k = int(i + .5); vec2 q',
  'int k = int(i + .5); if(k > 10 && uV5.y < .5){ P = N = vec3(0.); C = vec4(0.); return; } vec2 q',
).replace('\n  else { bool v', PIECES + '\n  else { bool v');
if (BOX2.length < BOX.length + PIECES.length + 60) throw new Error('lone: the pierced box');

const BOXED = `
vec4 shade(){
  vec3 X = normalize(uWm[0].xyz), Y = normalize(uWm[1].xyz), Z = normalize(uWm[2].xyz), col, n; float rim = 1., shine = 0., own = 0.; vec2 q = floor(C.xy); int what = int(C.z + .5);
  if(what == 0){
    ivec2 c = ivec2(clamp(C.xy, vec2(0.), vec2(${RW - 1}., ${ROWS - 1}.))), s = ivec2(${RX}, ${RY + TOP}) + c; vec4 t = texelFetch(uPa, s, 0); if(t.a < .5 || (c.y < 8 && t.a > .5 && texelFetch(uPa, s + ivec2(3, 4), 0).a*texelFetch(uPa, s + ivec2(-3, 4), 0).a < .5)) return vec4(0.); vec3 m = texelFetch(uPb, s, 0).rgb, k = vec3(m.rg*2. - 1.004, 0.); k.z = sqrt(max(1. - dot(k.xy, k.xy), 0.)); n = normalize(X*k.x + Y*k.y + Z*k.z); col = t.rgb; rim = m.b < .999 ? 1. : 0.;
    vec2 u = (C.xy + vec2(${-MX}., ${TOP - MY}.))*${D}/vec2(${TUBE_[0]}., ${TUBE_[1]}.); own = uV4.y*smoothstep(1.25, .55, length(u))*(.55 + .45*h12(floor(C.xy/2.) + floor(uT*24.)));
  } else {
    n = normalize(N); vec2 g; if(what < 4){ vec2 m = abs(mod(vec2(C.y*.8, C.x), vec2(28., 1.)) - vec2(14., 0.)); ivec2 s = what == 3 ? ivec2(${RX} + 11 + int(m.x*.16), ${RY + TOP} + 24 + int(clamp(C.x/${D}*.90, 0., 240.))) : ivec2(${RX} + 22 + int(clamp(C.x/${D}*.92, 0., 340.)), ${RY + TOP} + 11 + int(m.x*.16)); vec4 t = texelFetch(uPa, s, 0); col = t.a < .5 ? vec3(.30, .26, .23) : mix(vec3(.31, .265, .235), t.rgb, .55)*.95; vec2 w = what == 3 ? C.xy : C.yx; g = vec2(vn(vec2(w.x*.055, w.y*.62 + 3.*vn(w*.021))), vn(vec2(w.x*.017 + 7., w.y*.21))); col *= .60 + .48*g.x + .28*g.y; if(fract(w.y/42.7 + .5) < .035) col *= .42; if(what == 2) col *= .6; col *= 1. - .5*smoothstep(9., 0., C.y); }
    else { g = vec2(vn(C.xy*.7), vn(C.xy*.21 + 3.)); float slot = step(.5, fract(C.y/13.))*step(12., C.x); col = vec3(.115, .112, .118)*(.8 + .5*g.x)*(1. - .72*slot); shine = .30*(1. - slot); }
    n = normalize(n + (g.x - .5)*.35*X + (g.y - .5)*.35*Y);
  }
  float black = uV4.x*(.55 + .9*vn(q*.021 + uV4.w)) + .5*uV4.x*smoothstep(.45, .9, vn(q*.05 + 9.)); col *= mix(vec3(1.), vec3(.16, .145, .14), clamp(black - .15, 0., 1.));
  vec3 o = lit(col, n, P, rim, shine, q); o = max(o, col*steps(own, uV3.z, q)*vec3(.92, .97, 1.)); return vec4(mix(o, vec3(1.), uV4.z), 1.);
}`;

const SOOT = `
vec3 soot(vec3 col, vec2 q){ float black = uV4.x*(.55 + .9*vn(q*.021 + uV4.w)) + .5*uV4.x*smoothstep(.45, .9, vn(q*.05 + 9.)); return col*mix(vec3(1.), vec3(.16, .145, .14), clamp(black - .15, 0., 1.)); }
vec3 light_(vec3 col, vec3 n, vec3 P_, float rim, float shine, vec2 q, float own){ return lit(own > .5 ? mix(col, soot(col, q), .35) : soot(col, q), n, P_, rim, shine, q); }`,
  AFTER = 'o = mix(o, vec3(1.), uV4.z);',
  UP = 'vec3(0., -1., 0.)';
const LITBOX = (W) =>
  BOXED.replace('vec4 shade(){', 'vec4 plain(){') +
  SOOT +
  `
vec3 outer(int what, inout vec3 n, inout float shine, vec3 X, vec3 Y){
  vec2 g; vec3 col; if(what < 4){ vec2 m = abs(mod(vec2(C.y*.8, C.x), vec2(28., 1.)) - vec2(14., 0.)); ivec2 s = what == 3 ? ivec2(${RX} + 11 + int(m.x*.16), ${RY + TOP} + 24 + int(clamp(C.x/${D}*.90, 0., 240.))) : ivec2(${RX} + 22 + int(clamp(C.x/${D}*.92, 0., 340.)), ${RY + TOP} + 11 + int(m.x*.16)); vec4 t = texelFetch(uPa, s, 0); col = t.a < .5 ? vec3(.30, .26, .23) : mix(vec3(.31, .265, .235), t.rgb, .55)*.95; vec2 w = what == 3 ? C.xy : C.yx; g = vec2(vn(vec2(w.x*.055, w.y*.62 + 3.*vn(w*.021))), vn(vec2(w.x*.017 + 7., w.y*.21))); col *= .60 + .48*g.x + .28*g.y; if(fract(w.y/42.7 + .5) < .035) col *= .42; if(what == 2) col *= .6; col *= 1. - .5*smoothstep(9., 0., C.y); }
  else { g = vec2(vn(C.xy*.7), vn(C.xy*.21 + 3.)); float slot = step(.5, fract(C.y/13.))*step(12., C.x); col = vec3(.115, .112, .118)*(.8 + .5*g.x)*(1. - .72*slot); shine = .30*(1. - slot); } n = normalize(n + (g.x - .5)*.35*X + (g.y - .5)*.35*Y); return col;
}` +
  HOLES(W) +
  PIERCED({ wall: 'col = outer(what, n, shine, X, Y);', white: '.10', hot: 'uV5.z', to: UP, after: AFTER }) +
  '\nvec4 shade(){ return uV5.y > .5 ? pierced() : plain(); }';

export const HUNG = { k: 'board0', s: 0.34, of: MAIN, hole: [-14, -52] };
const LITPART =
  FIND +
  `
vec4 shade(){ vec3 W, n, col; vec2 u; gl_FragDepth = 1.; if(!find(W, n, col, u)) return vec4(0.); vec3 see = normalize(uEye - W); float f = pow(1. - max(dot(n, see), 0.), 3.); vec3 o = lit(min(col*1.15, vec3(1.)), n, W, .6, .7, floor(u)); return vec4(mix(max(o, col*.10) + .10*f, vec3(1.), uV4.z), 1.); }`;

const ROPE = `
vec4 R4(int i, int r){ return texelFetch(uPd, ivec2(clamp(i, 0, ${N}), r), 0); }
vec3 at(int w, float x){ int j = int(floor(x)); float f = x - float(j); vec3 a = R4(j - 1, 2*w).xyz, b = R4(j, 2*w).xyz, c = R4(j + 1, 2*w).xyz, d = R4(j + 2, 2*w).xyz; return .5*(2.*b + (c - a)*f + (2.*a - 5.*b + 4.*c - d)*f*f + (3.*b - a - 3.*c + d)*f*f*f); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int w = int(i + .5); float x = a.x*${N}., e = .12, wide = texelFetch(uPd, ivec2(${N + 1}, 2*w), 0).x > 1.5 ? 1.3 : 1.15; vec4 A = R4(int(x + .5), 2*w), M = mix(R4(int(floor(x)), 2*w + 1), R4(int(floor(x)) + 1, 2*w + 1), fract(x)); P = vec3(0.); N = vec3(1., 0., 0.); C = vec4(0.); if(A.w <= 0.) return;
  float r = mix(R4(int(floor(x)), 2*w).w, R4(int(floor(x)) + 1, 2*w).w, fract(x)); vec3 p = at(w, x) + M.xyz*uV3.w, d = at(w, min(x + e, ${N}.)) - at(w, max(x - e, 0.)), s = normalize(cross(d, uEye - p) + vec3(1e-4, 0., 0.)); P = p + s*a.y*r*wide; N = normalize(d); C = vec4(M.w, a.y*wide, r, 1.);
}`;
const ROPED = `
vec4 shade(){
  int w = int(id + .5); vec4 I = texelFetch(uPd, ivec2(${N + 1}, 2*w), 0), J = texelFetch(uPd, ivec2(${N + 1}, 2*w + 1), 0); int what = int(I.x + .5); float v = C.y; if(what != 2 && abs(v) > 1.) return vec4(0.); vec3 e = normalize(N), s = normalize(cross(e, uEye - P)), u = normalize(cross(s, e)); u *= sign(dot(u, uEye - P)); vec3 n = normalize(s*v + u*sqrt(max(1. - v*v, 0.))), col, glow = vec3(0.); float shine, line = abs(v) > .86 ? .62 : 1.; vec2 q = vec2(floor(C.x), floor(v*C.z));
  if(what == 2){
    float L = floor(C.x)*.5 + .25, r = C.z*.5, near = 9., in_ = 9., y = 0., k = 0., one = 0., at_ = 0.; bool hit = false; v = (floor(v*r) + .5)/r; float end = (J.x*.5 - L)/r - .62*vn(vec2(v*2.6 + I.y, I.y*3.)); if(J.y > .5) end = min(end, L/r - .62*vn(vec2(v*2.3 - I.y, I.y*5.))); if(end < 0.) return vec4(0.); float i = floor(L/I.z) + 2.;
    for(int j = 0; j < 5; j++, i -= 1.){ float rest = (i + .5)*I.z + 1.3*sin(floor(uT*9.)*.8 - i*1.15 + I.y), two = h12(vec2(i + 31., I.y)); one = h12(vec2(i, I.y)); at_ = L - rest; y = v/(.94 + .08*one); k = (at_ - r*y*((two - .5)*.30 + .10*y))/(I.z*.97); in_ = k*k + pow(abs(y), 2.3); if(in_ < 1.){ hit = true; break; } near = min(near, in_); }
    if(!hit) return vec4(0.); float m = smoothstep(1., 2.1, near)*smoothstep(1., .35, in_), z = at_ + i*13.7 + y*3., foil = vn(vec2(z*.30, y*2.4 + I.y)), fold = vn(vec2(z*.75 + 5., y*4.5 + I.y)), c = clamp(y, -.995, .995); col = mix(vec3(.079, .071, .082), vec3(.525, .51, .525)*(.74 + .36*one), m*(.62 + .38*foil))*mix(.28, 1., smoothstep(0., .8, end)); shine = .7*m; n = normalize(s*(c + (foil - .5)*.75) + u*sqrt(1. - c*c) + e*((k + .5)*1.44 + (fold - .5)*.75)); line = in_ > .88 ? .6 : 1.; glow = vec3(1., .36, .06)*smoothstep(.24, .04, end)*(.25 + .75*vn(vec2(v*3. + I.y, uT*1.7)))*.7;
  } else if(what == 3){ float L = C.x, g = vn(vec2(L*.11 + I.y*7., v*2.)), f = vn(vec2(L*.6, v*C.z*.5 + I.y)), rust = smoothstep(.40, .66, g); bool top = v < -.18; if(length(vec2(mod(L + I.y*9., 37.) - 18.5, (v - .36)*C.z)) < C.z*.30) return vec4(vec3(.010), 1.); n = normalize((top ? -.62 : .50)*s + (top ? .78 : .62)*u + (f - .5)*.5*e); col = mix(vec3(.30, .285, .28), vec3(.36, .18, .085), rust)*(.70 + .5*f)*(top ? 1.2 : .62); if(abs(v + .18)*C.z < .9) col *= 1.8; if(min(L, J.x - L) < 2.5) col *= 1.7; shine = .6*(1. - rust); line = 1.; }
  else { col = vec3(.62, .61, .60)*(.75 + .4*vn(vec2(C.x*.3, id))); if(fract(C.x/31.) < .06) col *= .45; shine = 1.3; }
  return vec4(mix(max(max(lit(col, n, P, 1., shine, q), col*.055)*line, glow), vec3(1.), I.w), 1.);
}`;

const BIT = `
vec4 R4(int i, int r){ return texelFetch(uPd, ivec2(i, r), 0); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = R4(k, 0), B = R4(k, 1), M = R4(k, 2); P = vec3(0.); N = vec3(a.x*2. - 1., a.y, 0.); C = vec4(0.); if(A.w <= 0.) return; vec3 e = normalize(uEye - A.xyz), R = normalize(vec3(e.z, 0., -e.x)), U = cross(e, R);
  if(B.w < .5 || (B.w > 2.5 && B.w < 3.5)){ float l = length(B.xyz); vec3 d = l > .1 ? B.xyz/l : R, s = normalize(cross(d, e) + 1e-4); P = A.xyz + d*(a.x - 1.)*max(l, A.w) + s*a.y*A.w*.5; C = vec4(a.x, a.y, B.w, 1.); return; }
  float c = cos(M.x), n = sin(M.x); vec2 q = vec2(a.x*2. - 1., a.y); if(B.w > .5 && B.w < 2.5){ float y = cos(M.x*1.7 + M.z*9.); q.x *= .25 + .75*abs(y); } q = vec2(q.x*c - q.y*n, q.x*n + q.y*c)*A.w; P = A.xyz + R*q.x + U*q.y; C = vec4(a.x*2. - 1., a.y, B.w, 1.);
}`;
const BITS = `
vec4 R4(int i, int r){ return texelFetch(uPd, ivec2(i, r), 0); }
vec4 shade(){
  int k = int(id + .5); vec4 M = R4(k, 2), K = R4(k, 3); int what = int(C.z + .5);
  if(what == 0){ float w = 1. - abs(C.y); return vec4(K.rgb*M.y*(.35 + .65*C.x)*smoothstep(0., .5, w), 0.); }
  if(what == 3) return vec4(max(lit(vec3(.86, .46, .22), vec3(0., 0., 1.), P, 0., .8, vec2(0.)), vec3(.10, .05, .02)), 1.);
  if(what == 1){ vec2 p = C.xy; float e = max(max(p.x*.9 + p.y*.5 - .42*(1. + .5*sin(M.z*7.)), -p.x*.8 + p.y*.3 - .5), -p.y - .6 + .4*p.x*sin(M.z*5.)); if(e > 0.) return vec4(0.); float g = smoothstep(-.16, 0., e), f = .5 + .5*sin(M.x*3. + M.z); return vec4(mix(vec3(.10, .15, .17), vec3(.80, .93, .97), max(g*.9, .75*pow(f, 6.)))*M.y, .85)*.95; }
  if(what == 2){ vec2 p = C.xy; if(max(abs(p.x)*(1.1 + .3*sin(M.z*3.)) + .4*p.y, abs(p.y)*1.3) > .85 - .2*sin(M.z*9. + p.x*3.)) return vec4(0.); vec3 col = mix(vec3(.24, .19, .16), vec3(.44, .43, .42), step(.55, fract(M.z*1.37)))*(.75 + .5*vn(p*4. + M.z)); return vec4(max(lit(col, normalize(vec3(sin(M.x*2.), cos(M.x*1.3), 1.4)), P, 0., .4, vec2(floor(p*6.))), col*.10), 1.); }
  float r = length(C.xy), n = vn(C.xy*2.1 + M.z*13. + vec2(0., M.w*1.6)), m = vn(C.xy*5.3 - M.z*7. + M.w), d = smoothstep(1., .15, r + .55*(n - .5) + .28*(m - .5)); return vec4(K.rgb*(.55 + .75*n), 1.)*d*M.y;
}`;

const NOISE = `
vec4 draw(vec2 q){ if(uV2.x > .5 && texelFetch(uPa, ivec2(uV2.zw + uV2.y*q), 0).a < .5) return vec4(0.); vec2 u = q/uSize*2. - 1.; float e = pow(pow(abs(u.x), 5.) + pow(abs(u.y), 5.), .2); if(e > 1.) return vec4(0.); vec2 g = floor(q/3.2); float n = h12(g + uV0.w*vec2(7.3, 3.1)), row = h12(vec2(floor(g.y/5.), uV0.w)); vec4 o = vec4(0.);
  float x = u.x*.5 + .5 + (row > .7 ? .12*(row - .85) : 0.); int b = int(clamp(floor(x*7.), 0., 6.)); vec3 bar = b == 0 ? vec3(.86) : b == 1 ? vec3(.86, .86, .05) : b == 2 ? vec3(.05, .86, .86) : b == 3 ? vec3(.05, .86, .05) : b == 4 ? vec3(.86, .05, .86) : b == 5 ? vec3(.86, .05, .05) : vec3(.08, .08, .86);
  if(uV0.y > 0. && row < uV0.y) o = vec4(bar*(.75 + .25*n), 1.)*.92; if(n < uV0.x) o = mix(o, vec4(vec3(step(.5, fract(n*37.))), 1.), .85); return mix(o, vec4(uV1.rgb, 1.), uV0.z)*(mod(g.y, 2.) < 1. ? .86 : 1.); }`;

const TORN =
  DOTS +
  `
vec4 one(vec2 u, vec2 f){ vec4 c = dots(uPa, u, f, uV0); return c*smoothstep(.08, .4, max(c.r, max(c.g, c.b))); }
vec4 draw(vec2 q){ vec2 k = uV0.zw/uSize, f = (abs(gx) + abs(gy))*k, u = q*k; float row = floor(u.y/2.), r = h12(vec2(row, uV3.z)); u.x += r < .45 ? (h12(vec2(row, uV3.z + 5.)) - .5)*2.*uV3.y : 0.; vec4 a = one(u - vec2(uV3.x, 0.), f), b = one(u, f), c = one(u + vec2(uV3.x, 0.), f); vec3 o = vec3(a.r, b.g, c.b); o = mix(o, o*uV1.rgb, uV1.a); return vec4(o, max(max(a.a, b.a), c.a)*uV3.w + (1. - uV3.w)*max(o.r, max(o.g, o.b))); }`;

export function where(o, p) {
  const s = o.s ?? 1,
    [x, y, z] = p.map((v, i) => (v - CENTRE[i]) * s),
    X = (o.rx || 0) * D2R,
    Y = (o.ry || 0) * D2R,
    Z = (o.rz || 0) * D2R,
    cx = Math.cos(X),
    sx = Math.sin(X),
    cy = Math.cos(Y),
    sy = Math.sin(Y),
    cz = Math.cos(Z),
    sz = Math.sin(Z);
  let q = [
    cz * cy * x + (cz * sy * sx - sz * cx) * y + (cz * sy * cx + sz * sx) * z,
    sz * cy * x + (sz * sy * sx + cz * cx) * y + (sz * sy * cx - cz * sx) * z,
    -sy * x + cy * sx * y + cy * cx * z,
  ];
  if (o.k) {
    const a = (o.along || 0) * D2R,
      c = Math.cos(a),
      n = Math.sin(a),
      u = (q[0] * c + q[1] * n) * (1 + o.k),
      v = (q[1] * c - q[0] * n) * (1 + o.k) ** -0.6;
    q = [u * c - v * n, u * n + v * c, q[2]];
  }
  return [o.x + q[0], o.y + q[1], o.z + q[2]];
}

export const back = (o, p) => {
  const f = { ...o, k: 0 },
    O = where(f, [0, 0, 0]),
    d = p.map((v, i) => v - O[i]),
    s = (o.s ?? 1) ** 2;
  return [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ].map((e) => {
    const a = where(f, e);
    return ((a[0] - O[0]) * d[0] + (a[1] - O[1]) * d[1] + (a[2] - O[2]) * d[2]) / s;
  });
};

export const seated = (tube, r = {}) => {
  const o = { x: 0, y: 0, z: 0, ...r },
    q = where(o, [0, 0, 0]);
  return { ...o, x: tube[0] - q[0], y: tube[1] - q[1], z: tube[2] - q[2] };
};

const FLY = 1.3,
  NONE = [0, 0, 0],
  mix = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));

const BARS = RACK.map(([L]) => {
  const D = [0];
  for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(...L[i].map((x, c) => x - L[i - 1][c])));
  return Array.from({ length: N + 1 }, (_, j) => {
    const x = (j / N) * D.at(-1),
      i = Math.min(
        L.length - 2,
        D.findLastIndex((d) => d <= x + 1e-6),
      );
    return mix(L[i], L[i + 1], (x - D[i]) / (D[i + 1] - D[i]));
  });
});

export async function lone(S, { order = 19, him = null, faces = [], puffs = 34, look = null, wound = null } = {}) {
  const [a, b, front, front_n] = await Promise.all(
      [
        'assets/giant/parts.png',
        'assets/giant/parts_n.png',
        ...(wound ? ['assets/end/wound.png', 'assets/end/wound_n.png'] : []),
      ].map((n) => S.image(n)),
    ),
    rows = table(S, N + 2, 2 * ROPES),
    MAXB = 420,
    bits = table(S, MAXB, 4),
    haze = smoke(S, { n: puffs, order: order - 0.2, soft: true });
  const frame = { mat: true, _m: new Array(16).fill(0) },
    more = new Float32Array(68),
    base = { x: 0, y: 0, px: 0, py: 0, vis: false };
  const rope = swarm(S, {
      ...base,
      n: ROPES,
      seg: 60,
      lib: LIGHT,
      piece: ROPE,
      shade: look ? look.rope : ROPED,
      texs: [a, b, look ? look.cells : null, rows.tex],
      order: order - 0.1,
    }),
    box = swarm(S, {
      ...base,
      n: 11 + (wound ? MORE : 0),
      lib: LIGHT,
      piece: wound ? BOX2 : BOX,
      shade: look ? look.box : wound ? LITBOX(wound) : BOXED,
      texs: [a, b, look ? look.cells : null, front, front_n],
      order,
    }),
    fly = swarm(S, {
      ...base,
      n: MAXB,
      lib: LIGHT,
      piece: BIT,
      shade: BITS,
      texs: [a, b, null, bits.tex],
      order: order + 0.5,
    });
  const wires = cables(S, {
      ...base,
      lib: LIGHT,
      texs: [a, b, look ? look.cells : null],
      look: look?.cords,
      order: order - 0.05,
    }),
    cords = wires.p,
    torn_ = wound
      ? round(S, wound, {
          base,
          lib: LIGHT,
          texs: [a, null, look ? look.cells : null, front, front_n],
          order: order + 0.01,
          ...(look ? look.round : { want: SOOT, hot: 'uV5.z' }),
        }).all
      : [],
    board = wound
      ? await wreck(S, { n: 1, order: order + 0.02, lib: LIGHT, more, shade: look ? look.part : LITPART })
      : null,
    lit = [rope, box, fly, cords, ...torn_, ...(board ? [board.p] : [])],
    noise = S.add({
      frag: NOISE,
      texs: [front || null],
      w: 2 * TUBE_[0] - 6,
      h: 2 * TUBE_[1] - 6,
      order: order + 0.1,
      vis: false,
    }),
    small = await actor(
      S,
      `${FL}Battle/`,
      [
        'spr_floweysideshock_0',
        'spr_floweypissed_0',
        'spr_floweyhurt_0',
        'spr_floweygonk_0',
        'spr_floweygonk_1',
        'spr_floweygonk_2',
        ...faces,
      ].filter((n, i, L) => L.indexOf(n) === i),
      { k: 4.2, z: 6, order: order + 0.2, frag: TORN },
    );
  if (him) for (const p of lit) him.lend(p);
  else for (const p of lit) p.more = more;
  let sim = null,
    pose = null,
    now = null,
    v = null,
    torn = [];

  const ride = (
    f,
    t0,
    t1,
    { cuts = [], turned = [], wind = null, lag = 0, bones = null, weight = 1, seed = 1, twitch = 1 } = {},
  ) => {
    pose = f;
    const n = Math.ceil((t1 - t0) / STEP) + 2,
      many = Math.ceil((t1 - t0) * KEEP) + 3,
      hung = hanging({ step: STEP, weight, seed, twitch, body: BODY }),
      { p, q, W } = hung,
      out = new Float32Array(many * W * 3),
      ear = new Float32Array(many * 2),
      tip = new Float32Array(many * 3 * STUMPS.length),
      sp = STUMPS.map((q) => where(f(t0), q[0][3])),
      sv = sp.map(() => [0, 0, 0]),
      sr = sp.map((v_) => [...v_]),
      stand = (o) => {
        const flat = { ...o, k: 0 },
          O = where(flat, [0, 0, 0]);
        return {
          O,
          E: [
            [1, 0, 0],
            [0, 1, 0],
            [0, 0, 1],
          ].map((a) => where(flat, a).map((x, c) => x - O[c])),
          s: o.s ?? 1,
        };
      };
    let o = f(t0);
    hung.lay(stand(o));
    let was = where(o, CENTRE),
      vel = [0, 0, 0],
      turnedby = 0,
      e = [0, 0],
      de = [0, 0],
      cut = 0;
    const order_ = cuts.filter((c) => c > t0 && c < t1).sort((x, y) => x - y);
    for (let i = 0; i < n; i++) {
      const t = t0 + i * STEP;
      let jump = false,
        turn = false;
      while (cut < order_.length && t >= order_[cut] - 1e-6) {
        turn = turn || turned.some((c) => Math.abs(c - order_[cut]) < 1e-6);
        cut++;
        jump = true;
      }
      const o0 = o;
      o = f(t);
      const s = o.s ?? 1,
        m = where(o, CENTRE);
      if (turn) {
        const axes = (b) => {
            const O = where({ ...b, k: 0 }, CENTRE);
            return [
              [1, 0, 0],
              [0, 1, 0],
              [0, 0, 1],
            ].map((a) =>
              where(
                { ...b, k: 0 },
                CENTRE.map((x, c) => x + a[c]),
              ).map((x, c) => x - O[c]),
            );
          },
          A = axes(o0),
          B = axes(o),
          z2 = (o0.s ?? 1) ** 2;
        for (const L of [p, q])
          for (let k = 0; k < W; k++) {
            const d = [0, 1, 2].map((c) => L[k * 3 + c] - was[c]),
              e = A.map((a) => (a[0] * d[0] + a[1] * d[1] + a[2] * d[2]) / z2);
            for (let c = 0; c < 3; c++) L[k * 3 + c] = m[c] + e[0] * B[0][c] + e[1] * B[1][c] + e[2] * B[2][c];
          }
        was = m;
      } else if (jump) {
        const d = m.map((x, c) => x - was[c]);
        for (let k = 0; k < W; k++)
          for (let c = 0; c < 3; c++) {
            p[k * 3 + c] += d[c];
            q[k * 3 + c] += d[c];
          }
        was = m;
      }
      const acc = m.map((x, c) => (x - was[c]) / STEP - vel[c]);
      vel = m.map((x, c) => (x - was[c]) / STEP);
      was = m;
      if (jump) acc.fill(0);
      const blow = wind && !lag ? wind(t) : null;
      hung.step(t, {
        ...stand(o),
        root: HANGS.map((h) => [where(o, h[0]), where(o, h[1])]),
        wind: wind && ((w) => blow || wind(t + lag * w)),
        bones: bones?.(t),
      });

      {
        const Z = (o.rz || 0) * D2R,
          side = (acc[0] * Math.cos(Z) + acc[1] * Math.sin(Z)) / s,
          spin = (Z - turnedby) / STEP;
        turnedby = Z;
        const push = clamp(-side * 0.000016 - 0.0, -1.5, 1.5);
        de[0] += (-2100 * e[0] - 11 * de[0]) * STEP + push;
        de[1] += (-620 * e[1] - 7 * de[1]) * STEP + 1.7 * push + (jump ? 0 : clamp(-spin * 0.004, -0.4, 0.4));
        if (hash(Math.floor(t * 9) + seed * 3.3) < 0.07 * twitch) de[1] += 26 * STEP * Math.sin(t * 170) * 9;
        e = [clamp(e[0] + de[0] * STEP, -0.7, 0.7), clamp(e[1] + de[1] * STEP, -1.3, 1.3)];
      }

      STUMPS.forEach((q_, j) => {
        const R = where(o, q_[0][3]);
        for (let c = 0; c < 3; c++) {
          const rv = jump ? 0 : (R[c] - sr[j][c]) / STEP;
          if (jump) {
            sp[j][c] += R[c] - sr[j][c];
            sv[j][c] = 0;
          }
          sv[j][c] += (-379 * (sp[j][c] - R[c]) - 5.1 * (sv[j][c] - rv)) * STEP;
          sp[j][c] += sv[j][c] * STEP;
          sr[j][c] = R[c];
        }
      });
      if (i % Math.round(1 / STEP / KEEP) === 0) {
        const f_ = i / Math.round(1 / STEP / KEEP);
        if (f_ < many) {
          out.set(p, f_ * W * 3);
          ear.set(e, f_ * 2);
          sp.forEach((v_, j) =>
            tip.set(
              v_.map((x, c) => x - sr[j][c]),
              (f_ * STUMPS.length + j) * 3,
            ),
          );
        }
      }
    }
    sim = { t0, out, ear, tip, many, W };
    torn = [];
  };
  const read = (t) => {
    const x = clamp((t - sim.t0) * KEEP, 0, sim.many - 2.001),
      i = Math.floor(x),
      f = x - i,
      k = sim.W * 3;
    return {
      p: (w, j) => {
        const c = i * k + (w * (NC + 1) + j) * 3;
        return [0, 1, 2].map((m) => lerp(sim.out[c + m], sim.out[c + k + m], f));
      },
      e: [0, 1].map((m) => lerp(sim.ear[i * 2 + m], sim.ear[i * 2 + 2 + m], f)),
      s: (j) => {
        const c = (i * STUMPS.length + j) * 3,
          d = [0, 1, 2].map((m) => lerp(sim.tip[c + m], sim.tip[c + 3 * STUMPS.length + m], f)),
          l = 1 + Math.hypot(...d) / 170;
        return d.map((x) => x / l);
      },
    };
  };

  const stumpAt = (j, t, r = read(t), o = pose(t)) => {
    const e = r.s(j),
      K4 = [0, 0, 0.5, 1],
      curl = [13 * Math.sin(1.9 * t + 2.1 * j), 15 * Math.sin(1.45 * t + 1.3 * j), 10 * Math.sin(1.2 * t + j)],
      B = STUMPS[j][0].map((q, k) =>
        where(
          o,
          q.map((x, c) => x + curl[c] * K4[k]),
        ).map((x, c) => x + e[c] * K4[k]),
      );
    return Array.from({ length: N + 1 }, (_, n) => {
      const u = n / N,
        w = 1 - u;
      return B[0].map(
        (x, c) => x * w * w * w + 3 * B[1][c] * u * w * w + 3 * B[2][c] * u * u * w + B[3][c] * u * u * u,
      );
    });
  };
  const rackAt = (j, t, shake = 0, o = pose(t)) =>
    BARS[j].map((q, n) =>
      where(
        o,
        shake
          ? q.map(
              (x, c) =>
                x + shake * 9 * (hash(Math.floor(t * 60) * 1.3 + j * 5.1 + c) - 0.5) * (0.35 + Math.abs(n / N - 0.5)),
            )
          : q,
      ),
    );

  const tears = (L) => {
    torn = L.map((q, m) => {
      const P = (q.k === 'stump' ? stumpAt : rackAt)(q.i, q.t),
        n = q.n || 1,
        hold = q.hold || [-1e9, 1e9, 1e9];
      return {
        ...q,
        parts: Array.from({ length: n }, (_, k) => {
          const h = (a) => hash(m * 13.7 + k * 5.3 + a * 1.9),
            pts = Array.from({ length: N + 1 }, (_, j) => {
              const x = ((k + j / N) / n) * N,
                i = Math.min(N - 1, Math.floor(x));
              return P[i].map((a, c) => lerp(a, P[i + 1][c], x - i));
            }),
            c = [0, 1, 2].map((a) => pts.reduce((s, p) => s + p[a], 0) / (N + 1)),
            axis = (() => {
              const a = [0.7 * (h(1) - 0.5), 0.7 * (h(2) - 0.5), 1],
                l = Math.hypot(...a);
              return a.map((x) => x / l);
            })(),
            way = [],
            v_ = q.v.map((x, a) => x + (h(3 + a) - 0.5) * (260 + 0.35 * Math.hypot(...q.v))),
            x_ = [...c],
            hits = [0, 0];
          let w = (q.w || 9) * (0.6 + 0.9 * h(7)) * (h(8) < 0.5 ? -1 : 1),
            a = 0;
          for (let i = 0; i <= FLY * KEEP; i++) {
            way.push([...x_, a]);
            v_[1] += 1500 / KEEP;
            for (let c_ = 0; c_ < 3; c_++) {
              v_[c_] *= 1 - 0.7 / KEEP;
              x_[c_] += v_[c_] / KEEP;
            }
            a += w / KEEP;
            const out = x_[0] < hold[0] || x_[0] > hold[1];
            if (out && !hits[0]++) {
              v_[0] *= -0.36;
              w *= -0.7;
            }
            if (x_[1] > hold[2] && !hits[1]++) {
              v_[1] *= -0.42;
              v_[2] += 500;
              w *= -0.8;
            }
          }
          return { pts: pts.map((p) => p.map((x, i) => x - c[i])), axis, way };
        }),
      };
    });
  };
  const flying = (q, m, t) => {
    const v_ = (t - q.t) * KEEP,
      { pts, axis: k, way } = q.parts[m],
      i = clamp(Math.floor(v_), 0, way.length - 2),
      f = clamp(v_ - i),
      [x, y, z, a] = way[i].map((b, c) => lerp(b, way[i + 1][c], f)),
      c = Math.cos(a),
      s = Math.sin(a),
      at = now?.room ? now.room([x, y, z]) : [x, y, z];
    return pts.map((p) => {
      const d = (k[0] * p[0] + k[1] * p[1] + k[2] * p[2]) * (1 - c),
        n = [k[1] * p[2] - k[2] * p[1], k[2] * p[0] - k[0] * p[2], k[0] * p[1] - k[1] * p[0]];
      return p.map((b, j) => at[j] + b * c + n[j] * s + k[j] * d);
    });
  };

  const ears = (o, e) => {
    const a0 = 0.24 + e[0],
      a1 = 1.92 + e[0] + e[1],
      A = EAR,
      B = [A[0] + 78 * Math.sin(a0), A[1] - 78 * Math.cos(a0), A[2] - 8],
      C_ = [B[0] + 66 * Math.sin(a1), B[1] - 66 * Math.cos(a1), B[2] + 10],
      F = [A[0] - 26, A[1], A[2] - 4],
      G = [F[0] - 14 + 16 * e[0], F[1] - 34, F[2] - 6];
    return [
      [A, B],
      [B, C_],
      [F, G],
    ].map((q) => q.map((p) => where(o, p)));
  };

  const mouths = (t) => {
    const r = read(t),
      o = pose(t);
    return [...CABLES.slice(0, MAIN).map((_, w) => tip(w, (j) => r.p(w, j), o.s ?? 1)), ears(o, r.e)[1][0]];
  };

  const hangs = (r, o) => {
    const O = where({ ...o, k: 0 }, NONE),
      X = where({ ...o, k: 0 }, [1, 0, 0]).map((v_, c) => v_ - O[c]),
      s = Math.hypot(...X);
    return tubes(
      CABLES.map((_, w) => Array.from({ length: NC + 1 }, (_, j) => r.p(w, j))),
      s,
      X.map((v_) => v_ / s),
    );
  };

  const boardAt = (t, r, o) => {
    const p = (j) => r.p(HUNG.of, j),
      s = o.s ?? 1,
      a = p(NC - 2),
      b = p(NC),
      d = b.map((v_, c) => v_ - a[c]),
      l = Math.hypot(...d) || 1,
      Y = d.map((v_) => v_ / l),
      w = 0.5 * Math.sin(t * 1.7) + 0.35,
      z0 = [Math.sin(w), 0, Math.cos(w)],
      e = z0.reduce((m, v_, c) => m + v_ * Y[c], 0),
      z1 = z0.map((v_, c) => v_ - e * Y[c]),
      m = Math.hypot(...z1) || 1,
      Z = z1.map((v_) => v_ / m),
      X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]],
      M = [X, Y, Z],
      tr = X[0] + Y[1] + Z[2];
    let q;
    if (tr > 0) {
      const k = 2 * Math.sqrt(tr + 1);
      q = [(Y[2] - Z[1]) / k, (Z[0] - X[2]) / k, (X[1] - Y[0]) / k, k / 4];
    } else {
      const i = X[0] > Y[1] && X[0] > Z[2] ? 0 : Y[1] > Z[2] ? 1 : 2,
        j = (i + 1) % 3,
        h = (i + 2) % 3,
        k = 2 * Math.sqrt(1 + M[i][i] - M[j][j] - M[h][h]);
      q = [0, 0, 0, (M[j][h] - M[h][j]) / k];
      q[i] = k / 4;
      q[j] = (M[j][i] + M[i][j]) / k;
      q[h] = (M[h][i] + M[i][h]) / k;
    }
    const turn_ = 0.3,
      C_ = Math.cos(turn_),
      S_ = Math.sin(turn_),
      hx = HUNG.hole[0] * HUNG.s * s,
      hy = HUNG.hole[1] * HUNG.s * s,
      ox = C_ * hx - S_ * hy,
      oy = S_ * hx + C_ * hy;
    return {
      at: b.map((v_, c) => v_ - Y[c] * 1.5 * s - X[c] * ox - Y[c] * oy),
      q: qmul(q, [0, 0, Math.sin(turn_ / 2), Math.cos(turn_ / 2)]),
      X,
      Y,
    };
  };

  const lines = (t) => {
    const r = read(t),
      o = pose(t);
    return { tubes: hangs(r, o), ears: ears(o, r.e), board: boardAt(t, r, o) };
  };
  return {
    frame,
    small,
    box,
    rope,
    cords,
    lit,
    lines,
    ride,
    tears,
    plates: [...lit, haze.p, noise, ...Object.values(small.P).map((q) => q.p)],
    ends: mouths,
    get sim() {
      return sim;
    },
    off() {
      for (const p of this.plates) p.vis = false;
      now = null;
    },
    set(t, o) {
      now = o;
      const q = pose(t),
        s = q.s ?? 1,
        r = read(t),
        r2 = read(t + 0.0092),
        q2 = pose(t + 0.0092),
        row = (T, i, k, x) => T.data.set(x, (k * T.w + i) * 4);
      rows.data.fill(0);
      const over = t + 0.0092;

      const lay = (w, P, Q, wide, what, { seed = 0, ring = 0, white = 0, both = 0 } = {}) => {
          let l = 0;
          for (let j = 0; j <= N; j++) {
            const p = P[j],
              n = Q[j];
            if (j) l += Math.hypot(p[0] - P[j - 1][0], p[1] - P[j - 1][1], p[2] - P[j - 1][2]);
            row(rows, j, 2 * w, [...p, wide]);
            row(rows, j, 2 * w + 1, [n[0] - p[0], n[1] - p[1], n[2] - p[2], l / s]);
          }
          row(rows, N + 1, 2 * w, [what, seed, ring, white]);
          row(rows, N + 1, 2 * w + 1, [l / s, both, 0, 0]);
        },
        points = (f) => Array.from({ length: N + 1 }, (_, j) => f(j));
      wires.set(hangs(r, q), hangs(r2, q2), s, !!o.pierced);
      if (board) {
        const a = boardAt(t, r, q),
          b = boardAt(over, r2, q2);
        board.set(
          o.pierced
            ? [{ k: HUNG.k, at: a.at, s: HUNG.s * s, q: a.q, to: b.at.map((v_, c) => v_ - a.at[c]), n: 5 }]
            : [],
        );
      }
      {
        const A = ears(q, r.e),
          B = ears(q2, r2.e);
        A.forEach(([p0, p1], i) =>
          lay(
            i,
            points((j) => mix(p0, p1, j / N)),
            points((j) => mix(B[i][0], B[i][1], j / N)),
            (i === 1 ? 2.1 : 2.6) * s,
            1,
          ),
        );
      }
      {
        const gone = (k, i) => torn.some((e) => e.k === k && e.i === i && t >= e.t - 1e-6),
          of = (e, both) => {
            if (e.k === 'rack') return [RACK[e.i][1] * s, 3, { seed: RACK[e.i][2] }];
            const [, wide, ring, seed] = STUMPS[e.i];
            return [2 * wide * s, 2, { ring, seed, both }];
          };
        if (o.stumps !== false)
          STUMPS.forEach((_, i) => {
            if (!gone('stump', i))
              lay(STUMP0 + i, stumpAt(i, t, r, q), stumpAt(i, over, r2, q2), ...of({ k: 'stump', i }, 0));
          });
        if (o.rack !== false)
          RACK.forEach((_, i) => {
            if (!gone('rack', i))
              lay(
                RACK0 + i,
                rackAt(i, t, o.rattle || 0, q),
                rackAt(i, over, o.rattle || 0, q2),
                ...of({ k: 'rack', i }),
              );
          });
        let n = LOOSE0;
        for (const e of torn) {
          const age = t - e.t;
          if (age < -1e-6 || age > FLY - 0.02) continue;
          e.parts.forEach((_, m) => {
            if (n >= ROPES) return;
            const [wide, what, more_] = of(e, e.parts.length > 1 || m ? 1 : 0);
            lay(n++, flying(e, m, t), flying(e, m, over), wide, what, { ...more_, white: age < 1 / 30 - 1e-6 ? 1 : 0 });
          });
        }
      }
      rows.put();

      const L = [],
        push = (p, big, d, what, r_, bri, n, age, c = [1, 1, 1]) => {
          if (L.length < MAXB) L.push([p, big, d, what, r_, bri, n, age, c]);
        };
      const rate = 3.4,
        sp = o.sparks ?? 1;
      if (sp > 0)
        for (let w = 0; w <= WIRES; w++)
          for (let k = 0; k < 2; k++) {
            const x = t * rate + hash(w * 5.1) * 7,
              i = Math.floor(x) - k,
              at = (i + 0.7 * hash(i * 2.3 + w * 9.1) - hash(w * 5.1) * 7) / rate,
              v_ = t - at;
            if (v_ < 0 || v_ > 0.42 || hash(i * 3.7 + w * 1.9) > 0.62 * sp || at < sim.t0) continue;
            const p = mouths(at)[w],
              p2 = mouths(at + 0.01)[w],
              vel = p2.map((z, c) => clamp((z - p[c]) / 0.01, -900, 900) * 0.4),
              m = 7 + Math.floor(7 * hash(i * 1.3 + w)),
              blue = w === WIRES || hash(i * 7.9 + w) < 0.3;
            if (v_ < 0.05)
              push(
                p,
                15 * s * (1 - v_ / 0.05),
                [15 * s, 0, 0],
                0,
                0,
                1.6,
                i,
                0,
                blue ? [0.75, 0.92, 1] : [1, 0.93, 0.7],
              );
            for (let j = 0; j < m; j++) {
              const h = (c) => hash(i * 11.3 + j * 3.7 + w * 5.9 + c),
                T_ = 0.14 + 0.28 * h(4);
              if (v_ > T_) continue;
              const a_ = 6.283 * h(0),
                sp_ = (240 + 620 * h(1)) * s,
                V = [
                  vel[0] + sp_ * Math.cos(a_),
                  vel[1] + sp_ * Math.sin(a_) * 0.8 - 160 * s,
                  vel[2] + 300 * s * (h(2) - 0.5),
                ],
                g = 1500 * s,
                P = [p[0] + V[0] * v_, p[1] + V[1] * v_ + 0.5 * g * v_ * v_, p[2] + V[2] * v_],
                S_ = [V[0] * 0.022, (V[1] + g * v_) * 0.022, V[2] * 0.022],
                k_ = 1 - v_ / T_;
              push(
                P,
                2.6 * s * (0.5 + 0.5 * k_),
                S_,
                0,
                0,
                1.5 * k_,
                j,
                0,
                blue ? [0.62, 0.88, 1] : [1, lerp(0.42, 0.9, k_), lerp(0.1, 0.62, k_)],
              );
            }
          }

      if (sp > 0) {
        const i = Math.floor(t * 15);
        if (hash(i * 1.9 + 3) < 0.34 * sp) {
          const [[, B], [, C_]] = ears(q, r.e);
          let p = B;
          for (let j = 1; j <= 5; j++) {
            const n =
              j === 5 ? C_ : B.map((x, c) => lerp(x, C_[c], j / 5) + 22 * s * (hash(i * 3.3 + j * 1.7 + c) - 0.5));
            push(
              n,
              2.4 * s,
              n.map((x, c) => x - p[c]),
              0,
              0,
              1.3,
              j,
              0,
              [0.7, 0.9, 1],
            );
            p = n;
          }
        }
      }
      for (const x of o.bits || []) push(x.p, x.s, x.to || [0, 0, 0], x.k, x.r || 0, x.b ?? 1, x.n || 0, 0, x.c);
      bits.data.fill(0);
      L.forEach(([p, big, d, what, r_, bri, n, age, c], i) => {
        row(bits, i, 0, [...p, big]);
        row(bits, i, 1, [...d, what]);
        row(bits, i, 2, [r_, bri, n % 97, age]);
        row(bits, i, 3, [...c, 0]);
      });
      bits.put();

      const sm = o.smoke ?? 1,
        from = Math.max(sim.t0, o.smokeFrom ?? -1e9),
        all = { from, c: o.smokes, hot: o.hot || 0, wind: o.wind };
      haze.set(
        sm > 0
          ? [
              ...plume(t, (at, h) => where(pose(at), [-74 + 150 * h(1), BODY[1] + 26 * h(5), -128 - 60 * h(6)]), {
                ...all,
                rate: 27,
                big: s,
                up: 130 * s,
                wide: 60 * s,
                k: 0.66 * sm,
                seed: 3,
              }),
              ...plume(t, (at, h) => where(pose(at), [18 + 26 * h(1), -58, 6]), {
                ...all,
                rate: 9,
                T: 0.9,
                big: 0.34 * s,
                up: 120 * s,
                wide: 16 * s,
                k: 0.26 * sm,
                seed: 7,
              }),
            ]
          : [],
      );
      if (!him) {
        const G = o.light || {};
        more.fill(0);
        (G.front || []).slice(0, 4).forEach((f, i) => more.set([f[0], f[1], f[2], f[3], ...f[4], f[5]], 36 + 8 * i));
        const l = G.lamp || [0, 0, 0, 0];
        v = {
          v0: l,
          v1: [...(G.colour || [0.84, 0.93, 1]), G.reach || 660],
          v2: G.red ? [...G.red] : [0, 0, 0, 1],
          v3: [G.all ?? 0.05, G.depth || 90000, 14, 0],
        };
      }
    },
    show(t, u) {
      if (!now) {
        this.off();
        return;
      }
      haze.show();
      const o = now,
        q = pose(t),
        T = where(q, CENTRE),
        axis = (i) =>
          where(
            q,
            CENTRE.map((v_, c) => v_ + (c === i ? 1 : 0)),
          ).map((v_, c) => v_ - T[c]);
      [0, 1, 2].forEach((i) =>
        axis(i).forEach((v_, c) => {
          frame._m[i * 4 + c] = v_;
        }),
      );
      T.forEach((v_, c) => {
        frame._m[12 + c] = v_;
      });
      frame._m[15] = 1;
      for (const p of lit) {
        p.vis = true;
        if (!him) {
          Object.assign(p, v);
          p.v3 = [v.v3[0], v.v3[1], v.v3[2], u];
        }
      }
      const at = { x: -CENTRE[0], y: -CENTRE[1], z: -CENTRE[2], parent: frame };
      if (board) {
        board.shut(u);
        board.p.v4 = [0, 0, o.white || 0, 0];
      }
      for (const p of [box, ...torn_]) {
        Object.assign(p, at);
        p.v4 = [o.soot ?? 0.25, o.glow ?? 0.12, o.white || 0, 3];
        p.v5 = [0, o.pierced || 0, o.inner || 0, 0];
        if (p !== box) p.vis = !!o.pierced;
      }
      cords.v4 = box.v4;
      const front = o.front !== false;
      {
        const n = o.noise;
        noise.vis = front && !!n && (n.snow > 0 || n.bars > 0 || n.flash > 0);
        if (noise.vis)
          Object.assign(noise, {
            x: -TUBE_[0] + 3 - CENTRE[0],
            y: -TUBE_[1] + 3 - CENTRE[1],
            z: 3 - CENTRE[2],
            parent: frame,
            v0: [n.snow || 0, n.bars || 0, n.flash || 0, Math.floor(t * 30)],
            v1: [...(n.c || [1, 1, 1]), 1],
            v2: [o.pierced ? 1 : 0, WK, WX - WK * (TUBE_[0] - 3), WY - WK * (TUBE_[1] - 3)],
          });
      }
      if (o.face && front) {
        const f = o.face,
          kk = f.k ?? 1,
          w = small.P[f.n];
        small.at(f.n);
        const low = w.t.size[1] < 40 ? 62 : 92;
        small.put(-6 + (f.x || 0) - CENTRE[0], low + (f.y || 0) - CENTRE[1], {
          z: 6 - CENTRE[2] + (f.z || 0),
          parent: frame,
          s: kk,
          sx: f.sx ?? 1,
          sy: f.sy ?? 1,
          rz: f.r || 0,
          v1: [...(f.c || [1, 1, 1]), 1],
          v3: [f.far || 0, f.torn || 0, Math.floor(t * 30), 1],
        });
      }
    },
  };
}

export const chips = (t, at, p, way, { hard = 1, seed = 1, s = 1, n = 22 } = {}) => {
  const v = t - at;
  if (v < 0 || v > 1.1) return [];
  return Array.from({ length: Math.round(n * hard) }, (_, i) => {
    const h = (k) => hash(seed * 17.3 + i * 5.7 + k * 1.9),
      kind = h(0) < 0.42 ? 1 : h(0) < 0.68 ? 2 : 0,
      T = kind ? 0.55 + 0.5 * h(1) : 0.18 + 0.3 * h(1);
    if (v > T) return null;
    const a = 6.283 * h(2),
      w = (300 + 1100 * h(3) ** 1.4) * hard * s,
      V = [
        way[0] * (0.4 + 0.9 * h(4)) + w * Math.cos(a),
        way[1] * (0.4 + 0.9 * h(4)) + w * Math.sin(a) - 160 * s,
        way[2] * (0.4 + 0.9 * h(4)) + w * (h(5) - 0.35) * 1.2,
      ],
      drag = (1 - Math.exp(-1.5 * v)) / 1.5,
      g = 1500 * s,
      k = 1 - v / T;
    const P = [p[0] + V[0] * drag, p[1] + V[1] * drag + 0.5 * g * v * v, p[2] + V[2] * drag];
    return kind
      ? {
          p: P,
          s: (kind === 1 ? 6 + 15 * h(6) ** 2 : 7 + 16 * h(6) ** 2) * s,
          k: kind,
          r: 6.28 * h(7) + (h(8) - 0.5) * 34 * v,
          n: i + seed * 3,
          b: Math.min(1, k * 4),
        }
      : {
          p: P,
          s: 3.4 * s,
          to: V.map((x, c) => (x * Math.exp(-1.5 * v) + (c === 1 ? g * v : 0)) * 0.02),
          k: 0,
          b: 1.7 * k,
          c: [1, lerp(0.45, 0.95, k), lerp(0.12, 0.72, k)],
        };
  }).filter(Boolean);
};
