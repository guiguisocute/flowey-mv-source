import { swarm, table } from '../engine/swarm.js';
import { SIX, DITHER } from './light.js';
import { PARTS, SCREEN } from '../data/giant.js';

export const K = 2,
  AT = [0, -120],
  stage = (x, y, z = 0) => [AT[0] + x * K, AT[1] + y * K, z * K];

export const sweats = (t) => FACE.piss + 4 + (Math.floor(t * 8) % 2),
  stares = (t) => [7, 8, 7, 9][Math.floor(t * 5) % 4],
  screams = (t, fps = 14) => [18, 33, 19, 29, 32, 30][Math.floor(t * fps) % 6];
export const MAX = 240,
  HOSES = 120,
  FACE = Object.fromEntries(Object.entries(SCREEN).map(([n, [i]]) => [n, i]));

export const LIGHT =
  SIX +
  DITHER +
  `
vec4 T(int i, int r){ return texelFetch(uPc, ivec2(i, r), 0); }
vec2 turn(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x*c - v.y*s, v.x*s + v.y*c); }
float fall(float d, float r){ d /= r; return 1./(1. + d*d); }
bool outside(vec3 p){ return uX[6].z > uX[6].x && (p.x < uX[6].x || p.y < uX[6].y || p.x > uX[6].z || p.y > uX[6].w); }
vec3 lit(vec3 col, vec3 n, vec3 p, float rim, float shine, vec2 q){
  vec3 A = pow(col, vec3(2.2)), d = uV0.xyz - p, L; float l = length(d), k = max(dot(n, d/l), 0.), f = uV0.w*fall(l, uV1.w), back = exp(min(p.z, 0.)/uV3.y); L = uV1.rgb*f*(.06 + .94*k);
  float s = 0.; if(shine > 0.){ vec3 h = normalize(d/l + vec3(0., 0., 1.)); s = pow(max(dot(n, h), 0.), 24.)*f*shine; }
  for(int i = 0; i < 6; i++){ vec4 o = uX[i]; if(o.w <= 0.) continue; vec3 e = o.xyz - p; float m = length(e); L += SIX[i]*o.w*(.2 + .8*max(dot(n, e/m), 0.))*fall(m, uV1.w*.16); }
  for(int i = 9; i < 17; i += 2){ vec4 o = uX[i], w = uX[i + 1]; if(o.w <= 0.) continue; vec3 e = o.xyz - p; float m = length(e); L += w.rgb*o.w*(.12 + .88*max(dot(n, e/m), 0.))*fall(m, w.w); }
  L += uV3.x*vec3(.72, .84, 1.)*(.35 + .65*n.z); L *= back; vec2 to = uV2.xy - p.xy; float r = smoothstep(.25, 1., 1. - n.z)*rim*(.10 + .90*pow(max(dot(n.xy, to)/max(length(n.xy)*length(to), 1e-3), 0.), 1.4)); vec3 c = A*L + uV1.rgb*s*back + vec3(.62, .012, .008)*uV2.z*r*r*fall(length(uV2.xy - p.xy), uV2.w)*(.35 + 1.6*A);
  float m = max(c.r, max(c.g, c.b)); if(m < 2e-5) return vec3(0.); float v = pow(m, .4545); return pow(c/m, vec3(.4545))*(v > 1. ? v : steps(v, uV3.z, q));
}
`;

const PART = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 R = T(k, 0), Q = T(k, 1), V = T(k, 2), W = T(k, 3), M = T(k, 6); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(Q.w <= 0.) return;
  bool tall = R.w > R.z; vec2 uv = tall ? vec2(a.y*.5 + .5, a.x) : vec2(a.x, a.y*.5 + .5), z = R.zw; if(W.w > 1.5 && W.w < 2.5) z.y += 20. + uX[7].x*T(k, 4).y; vec2 d = uv*z - V.xy, b = d; float K = W.z, q = K*(tall ? d.y : d.x);
  if(abs(K) > 1e-6) b = tall ? vec2((1. - cos(q))/K + d.x*cos(q), sin(q)/K - d.x*sin(q)) : vec2(sin(q)/K - d.y*sin(q), (1. - cos(q))/K + d.y*cos(q));
  float r = V.z + M.w*uV3.w; b.x *= V.w; b = turn(b*Q.w, r); vec3 o = vec3(b.x*cos(W.y), b.y, -b.x*sin(W.y)); o = vec3(o.x, o.y*cos(W.x) - o.z*sin(W.x), o.y*sin(W.x) + o.z*cos(W.x));
  P = Q.xyz + M.xyz*uV3.w + o; N = vec3(tall ? -q : q, r, V.w); C = vec4(uv*z, 0., 1.);
}`;
const BALL = PARTS.ball[0],
  IRIS = [79.5, 75.5, 23],
  DISC = PARTS.irisl[0];

const SHOWN = `

bool trolls(float i){ return i >${FACE.troll - 0.5} && i < ${FACE.troll + 0.5}; }
bool drawn(float i){ return (i >${FACE.laugh - 0.5} && i < ${FACE.smile + 0.5}) || trolls(i); }
vec3 cell(float i, vec2 q){ q = clamp(floor(q), vec2(0.), vec2(trolls(i) ? 199. : 99., 105.)); vec3 o = texelFetch(uPd, ivec2(mod(i, 10.)*100., floor(i/10.)*106.) + ivec2(q), 0).rgb; return i > ${FACE.warning}.5 && i < ${FACE.alarm - 0.5} ? vec3(o.r) : o; }

vec2 spot(float i, vec2 h, vec4 R, vec4 E){ if(!drawn(i)) return (h - R.zw - vec2(0., 10.))/(2.*E.y) + vec2(50., 53.); float y = (h.y*.5 - E.z)/E.y; if(trolls(i)) return vec2((h.x*.5 - R.z*.5)/E.y + 100., 7. + y); return vec2((h.x*.5 - R.z*.5)/(1.284*E.y) + 50., 7. + (y < 55. ? y : max(55., y - uX[7].x))); }

const vec2 MID = vec2(50., 66.);
vec3 alarm(vec2 p, out bool core){ vec2 q = (p - MID + vec2(0., uX[7].x))/max(uX[8].x, .01) + MID; vec3 o = cell(uV4.x, p), w = cell(uV4.x, q); core = max(abs(q.x - MID.x), abs(q.y - MID.y)) < 8. && max(w.g, w.b) > .2; return core ? w*uX[8].y : ((p.y > 51. || uX[7].y < .5) && max(o.g, o.b) > .2 ? cell(uV4.x, vec2(2., 100.)) : o)*uX[7].w; }
vec4 screen(vec2 uv, vec4 R, vec4 E, float px){
  vec2 s = uv/R.zw*2. - 1., l = min(abs(s), 1.); float e = pow(pow(abs(s.x), E.x) + pow(abs(s.y), E.x), 1./E.x); bool glass = e <= 1., face = drawn(uV4.x); if(!glass && !(face && s.y > 0.)) return vec4(0.);
  vec2 D = R.zw*2., b = s*(1. + (E.x < 9. ? .07 : 0.)*dot(l, l)), g = floor((b*.5 + .5)*D); float tf = uV5.w, line = g.y, tear = (vn(vec2(line*.11, floor(tf*20.)*3.7)) - .5)*2.*uV5.y + (h12(vec2(floor(line/7.), floor(tf*24.))) < uV5.y*.012 ? (h12(vec2(line, tf)) - .5)*uV5.y*5. : 0.);
  vec2 h = vec2(g.x + tear*2., uV5.x > 0. && glass ? mod(g.y + uV5.x*D.y, D.y) : g.y); vec3 now = cell(uV4.x, spot(uV4.x, h, R, E)), was = cell(uV4.y, spot(uV4.y, h + vec2(uX[7].z, 0.), R, E)), c = vec3(now.rg, was.b);
  bool mark = face && (now.r < .99 || now.b < .985), hole = face && now.r < .02 && now.b > .03 && now.b < .07; if(!glass && !mark) return vec4(0.);
  if(hole && uX[8].z > 0.){ vec2 r = (uv - R.zw*.5 - uX[8].xy)/uX[8].zw + .5, o = abs(r - .5) - .5; r = 1. - abs(mod(r, 2.) - 1.); float lod = log2(max(px/uX[8].z*float(textureSize(uPe, 0).x), 1.)); return vec4(pow(max(textureLod(uPe, vec2(r.x, 1. - r.y), lod).rgb, 0.), vec3(.4545))*(1. - smoothstep(0., .6, max(o.x, o.y))), 1.); }
  bool warn = uV4.x >${FACE.alarm - 0.5} && uV4.x < ${FACE.alarm + 5.5}, core = false; if(warn) c = alarm(spot(uV4.x, h, R, E), core);
  if(uV5.z > 0. && glass){ vec2 u = h/D; vec3 d = pow(max(textureLod(uPe, vec2(u.x, 1. - u.y), 1.).rgb, 0.), vec3(.4545)); c = mix(c, d, uV5.z); }
  vec2 grain = vec2(floor(g.x/2.), g.y); float n = h12(grain + (uV4.w > 1. ? floor(tf*7. + h12(grain*1.7 + 4.)) : floor(tf*30.))*vec2(7.13, 3.77)), band = uV4.w > 1. ? vn(vec2(line*.045 - tf*1.5, 3.)) : vn(vec2(line*.045 - tf*3., floor(tf*12.))); if(glass && h12(g*.37 + floor(tf*15.)*5.1) < uV4.w && !(core && h12(g*.71 + floor(tf*15.)*3.3) < uX[8].z)){ c = uX[7].w > 0. && uV4.w < .6 ? c*(.22 + 1.1*step(.52, n)) : vec3(step(.52, n))*(.35 + .75*band); if(warn && uX[8].w > 0.) c *= mix(vec3(1.), .12 + .88*cell(uV4.x, MID), smoothstep(uX[8].w, uX[8].w*.72, length(g - D*.5 - vec2(0., 26.)) + 9.*n)); }
  float light = mark && !warn && max(c.r, c.g) > .5 ? max(uV4.z, uX[7].y) : uV4.z; int t = int(mod(g.x, 3.)); vec3 strip = t == 0 ? vec3(1.5, .72, .72) : t == 1 ? vec3(.72, 1.5, .72) : vec3(.72, .72, 1.5); float fine = smoothstep(.75, .25, fwidth(uv.x)*2.); c = c*mix(vec3(1.), strip, .75*fine)*mix(1., mod(g.y, 2.) < 1. ? .86 : 1.06, fine) + vec3(.010, .013, .016); c *= light*(1. - .42*pow(min(e, 1.), 5.)*(glass ? 1. : .32))*(warn ? vec3(1.) : mix(mix(vec3(1.), uV1.rgb/max(uV1.r, max(uV1.g, uV1.b)), .85), vec3(1., .018, .138), uX[7].w)); return vec4(c, 1.);
}`;

const FIRED = `
vec4 fired(vec3 o, float d, vec2 u, float clock){ if(d > .34) return vec4(o, 1.); float f = .78 + .40*h12(u + floor(clock*12.)*3.7); if(d < .016) return vec4(1., .96, .74, 1.); if(d < .046) return vec4(min(vec3(1., .54, .10)*f, vec3(1.)), 1.); if(d < .072) return vec4(vec3(.72, .13, .02)*f, 1.); return vec4(o*mix(vec3(.13, .09, .075), vec3(1.), smoothstep(.10, .34, d)), 1.); }`;

const ROLLED = `
vec4 rolled(vec2 uv, vec4 R, vec4 E, vec4 G){
  vec2 p = uv/R.zw*2. - 1.; float r = length(p); const float O = .92; float a = (1. - E.x)*2.5; bool still = E.x > .995; if(!still && r > O) return vec4(0.);
  vec3 b = vec3(p, sqrt(max(O*O - r*r, 0.))), d = still ? b : vec3(b.x, b.y*cos(a) - b.z*sin(a), b.y*sin(a) + b.z*cos(a)); vec2 q = floor(uv); vec3 n = normalize(vec3(p, .30 + b.z)), col; float glow = 0.;
  if(!still && d.z < 0.){ float v = pow(1. - abs(2.*vn(d.xy*vec2(5., 9.) + 3.) - 1.), 9.); col = mix(vec3(.50, .47, .43)*(.8 + .3*vn(d.xy*7.)), vec3(.42, .12, .10), .75*v); }
  else { ivec2 s = ivec2(R.xy + clamp((d.xy*.5 + .5)*R.zw, vec2(0.), R.zw - 1.)); vec4 t = texelFetch(uPa, s, 0); if(t.a < .5) return vec4(0.); vec3 m = texelFetch(uPb, s, 0).rgb; col = t.rgb; n = normalize(n + vec3((m.rg*2. - 1.004)*.5, 0.)); float w = length(d.xy), l = dot(t.rgb, vec3(.3, .59, .11)), on_ = smoothstep(.30, .52, l); glow = on_*step(w, E.y)*(.45 + .55*exp((w - E.y)*7.))*E.z; glow += .16*E.z*exp(-pow((w - E.y)*9., 2.))*step(.001, E.y); }
  vec3 o = lit(col*G.rgb, n, P, still ? .4 : 1., 0., q); o = max(o, col*G.rgb*steps(E.w, uV3.z, q)); return vec4(max(o, vec3(1., .97, .86)*steps(clamp(glow, 0., 1.), uV3.z, q)), 1.);
}`;
const CUT =
  SHOWN +
  ROLLED +
  FIRED +
  `
vec4 shade(){
  if(outside(P)) return vec4(0.); int k = int(id + .5); vec4 R = T(k, 0), W = T(k, 3), E = T(k, 4), G = T(k, 5); vec2 uv = C.xy; if(W.w > 2.5) return rolled(uv, R, E, G); if(W.w > 1.5) return screen(uv, R, E, fwidth(C.x));
  if(abs(W.w) < .5 && E.y > 0.){ vec2 b = smoothstep(vec2(0.), vec2(16.), min(uv, R.zw - uv)); uv += E.y*min(b.x, b.y)*vec2(sin(E.x + uv.y*.071 + 1.3*sin(uv.x*.043 - E.x*.6)), sin(1.7 - E.x*.8 + uv.x*.083 + 1.1*sin(uv.y*.052 + E.x*.5))); }
  if(uv.x < 0. || uv.y < 0. || uv.x >= R.z || uv.y >= R.w) return vec4(0.);
  ivec2 c = ivec2(uv), s = ivec2(R.xy) + c; vec4 t = texelFetch(uPa, s, 0); vec3 m = texelFetch(uPb, s, 0).rgb, col = t.rgb, F = N/length(uWm[0].xyz); vec2 q = vec2(c); bool ball = false, photo = E.w > 1.5; float own = photo ? E.w - 2. : E.w, shine = 0., dark = 1.;
  float burns = 9.; if(G.w >= 2.){ burns = .52*vn(q*.045 + id*7.) + .16*vn(q*.19 + id*3.) + .06*h12(q + id) + .34*(1. - uv.y/R.w) - (G.w - 2.); if(burns < 0.) return vec4(0.); } else if(G.w > 0. && .75*vn(q*.09 + id*7.) + .25*h12(q + id) < G.w) return vec4(0.); if(G.w < 0.) return t.a < .5 || mod(q.x + q.y, 2.) < 1. ? vec4(0.) : vec4(0., 0., 0., 1.);
  if(W.w > .5 && W.w < 1.5 && m.b > .9 && m.r < .02 && m.g < .02){
    vec2 w = uv - E.xy, o = w - vec2(${IRIS[0]}, ${IRIS[1]}); float r = length(o); if(r < ${IRIS[2]}. && E.z != 1.) w = vec2(${IRIS[0]}, ${IRIS[1]}) + o*pow(max(r, .01)/${IRIS[2]}., E.z - 1.); ivec2 b = clamp(ivec2(floor(w)), ivec2(16), ivec2(141)); col = texelFetch(uPa, ivec2(${BALL[0]}, ${BALL[1]}) + b, 0).rgb; m = texelFetch(uPb, ivec2(${BALL[0]}, ${BALL[1]}) + c, 0).rgb; m.b = 1.; ball = true;
    for(int j = 1; j < 9; j++){ vec3 l = texelFetch(uPb, s - ivec2(0, j), 0).rgb; if(l.b < .9 || l.r > .02){ dark = .25 + .085*float(j); break; } }
  } else if(t.a < .5) return vec4(0.);
  if(W.w < -.5){ vec2 w = floor(uv - E.xy); if(w.x >= 0. && w.y >= 0. && w.x <${DISC[2]}. && w.y < ${DISC[3]}.){ vec4 i = texelFetch(uPa, ivec2(${DISC[0]}, ${DISC[1]}) + ivec2(w), 0); if(i.a > .5) col = i.rgb; } }
  vec3 n = vec3(m.rg*2. - 1.004, 0.); n.z = sqrt(max(1. - dot(n.xy, n.xy), .0)); n.xy = turn(n.xy, F.x); n.x *= F.z; n.xy = turn(n.xy, F.y); n = vec3(n.x*cos(W.y) + n.z*sin(W.y), n.y, n.z*cos(W.y) - n.x*sin(W.y)); n = vec3(n.x, n.y*cos(W.x) - n.z*sin(W.x), n.y*sin(W.x) + n.z*cos(W.x));
  if(photo) return fired(col*G.rgb*own, burns, q, uV5.w);
  vec3 o = lit(col*G.rgb*dark, n, P, m.b < .999 ? 1. : .0, shine, q); if(W.w > .5 && W.w < 1.5 && !ball) own *= .16; if(own > 0.) o = max(o, col*G.rgb*dark*steps(own, uV3.z, q)); return fired(o*(m.b < .05 ? .55 : 1.), burns, q, uV5.w);
}`;

const CREEP = `
float wave(vec4 U, vec4 O, float L){ return U.w > .5 ? U.x - O.z*sin(O.x + O.y*L + U.y) : U.x - 1.7*U.y*L; }
vec2 creep(vec4 U, vec4 O, float L, float x, vec2 s){
  if(U.w > .5) return vec2(0., U.z*cos(wave(U, O, L))) + s*O.w*sin(3.*(O.x + O.y*L) + .6*U.x);
  return s*smoothstep(0., .14, x)*smoothstep(1., .84, x)*(U.z*sin(U.x - U.y*L) + O.z*sin(O.x + O.y*L));
}`;
const LONG = `
vec3 bez(int k, float t){ float u = 1. - t; return T(k, 0).xyz*u*u*u + T(k, 1).xyz*3.*u*u*t + T(k, 2).xyz*3.*u*t*t + (T(k, 3).xyz + T(k, 6).xyz*uV3.w)*t*t*t; }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2), E = T(k, 3), F = T(k, 4), G = T(k, 5), M = T(k, 6), U = T(k, 7), O = T(k, 9); P = vec3(0.); N = vec3(1., 0., 0.); C = vec4(0.); if(E.w <= 0.) return;
  float t = a.x*E.w, L = 0.; vec3 p = bez(k, t), e = bez(k, t + .008) - bez(k, t - .008), o = A.xyz; for(int j = 1; j <= 10; j++){ vec3 w = bez(k, t*float(j)/10.); L += length(w - o); o = w; }
  vec2 s = normalize(vec2(-e.y, e.x) + 1e-5); if(F.x < .5 && U.z > 0.){ float h = length(e)*.5; p.xy += creep(U, O, L, a.x, s); e.xy += creep(U, O, L + h, a.x, s) - creep(U, O, L - h, a.x, s); s = normalize(vec2(-e.y, e.x) + 1e-5); } float r = mix(A.w, B.w, a.x); if(F.x < .5 && F.z > -.5 && U.w < .5) r *= a.x > .955 ? 1.34 : 1.; if(F.x > .5 && F.x < 1.5) r *= sqrt(max(1. - pow(a.x, 14.), 0.)); if(F.x > 1.5 && F.x < 4.5) r *= pow(max(1. - pow(a.x, F.x > 2.5 ? 3. : 6.), 0.), .5); if(D.w != 0.) p.xy += s*sin(L*.09 + G.w*2.)*D.w*smoothstep(0., .25, a.x);
  if(M.w > -500.){ float x = (L - M.w)/(r*1.5); r *= 1. + .75*exp(-x*x); } P = p + vec3(s*a.y*r*1.3, 0.); N = normalize(e); C = vec4(L, a.y*1.3, r, 1.);
}`;
const HAIR = PARTS.hair[0],
  laid = ([x, y, w, h], what) =>
    `else if(what == ${what}){ float z = ${h}./(2.6*r), u = mod(L*z, ${2 * w}.); bool back = u >= ${w}.; if(back) u = ${2 * w}. - .5 - u; ivec2 s = ivec2(${x}, ${y}) + ivec2(int(u), clamp(int((v/1.3*.5 + .5)*${h}.), 0, ${h - 1})); vec4 t = texelFetch(uPa, s, 0); if(t.a < .5) return vec4(0.); vec2 m = texelFetch(uPb, s, 0).rg*2. - 1.004; col = t.rgb; R = 1.3; bump = vec2(m.y*.25, 0.); slope = m.x*(back ? -.6 : .6); v *= .97; }`;
const ROUND_ =
  FIRED +
  `
vec4 shade(){
  if(outside(P)) return vec4(0.); int k = int(id + .5); vec4 F = T(k, 4), G = T(k, 5), M = T(k, 6); int what = int(F.x + .5); float dots = what == 7 ? 2.75 : 1., L = (floor(C.x*dots) + .5)/dots, r = C.z, v = (floor(C.y*r*dots) + .5)/(r*dots), R = 1., slope = 0., rim = 1., shine = 0., gap = 0.; bool line = false; vec3 e = normalize(N), col; vec2 q = vec2(L, floor(C.y*r)), bump = vec2(0.);
  if(what == 0){
    vec4 U = T(k, 7), W = T(k, 8), O = T(k, 9); bool ring = U.w > .5, hit = false; float off = ring ? O.x/O.y : 0., m = L, near = 9., in_ = 9., y = 0., u = 0., one = 0., at = 0.; for(int j = 0; j < 3; j++) m = L - W.y*sin(wave(U, O, m)); float i = floor((m + off)/F.y) + 2.;
    for(int j = 0; j < 5; j++, i -= 1.){
      float rest = (i + .5)*F.y - off, two = h12(vec2(i + 31., G.w)), w = wave(U, O, rest) - W.z*fract(W.w + two), fat = 1. + W.x*(ring ? cos(w) : 1.9*pow(.5 + .5*cos(w), 3.) - .59); one = h12(vec2(i, G.w));
      at = L - rest - W.y*sin(w); y = v/((.94 + .08*one)*fat); u = (at - r*y*((two - .5)*.30 + W.x*sin(w) + .10*y))/(F.y*.97); in_ = pow(abs(u), 2.) + pow(abs(y), 2.3); if(in_ < 1.){ hit = true; break; } near = min(near, in_);
    }
    if(!hit) return vec4(0.); gap = smoothstep(1.5, 1., near); float w = smoothstep(1., 2.1, near)*smoothstep(1., .35, in_), s = at + i*13.7 + y*3., foil = vn(vec2(s*.30, y*2.4 + G.w)), fold = vn(vec2(s*.75 + 5., y*4.5 + G.w));
    v = y; line = in_ > .88; slope = (u + .5)*1.8; bump = vec2(foil - .5, fold - .5)*.75; col = mix(vec3(.075, .068, .078), vec3(.50, .485, .50)*(.74 + .36*one), w*(.62 + .38*foil)); shine = .7*w;
  }
  else if(what == 1){ float z =${HAIR[3]}./(2.6*r), u = mod(L*z, ${2 * HAIR[2]}.); if(u >= ${HAIR[2]}.) u = ${2 * HAIR[2]}. - .5 - u; vec4 t = texelFetch(uPa, ivec2(${HAIR[0]}, ${HAIR[1]}) + ivec2(int(clamp(u, 2., ${HAIR[2] - 3}.)), clamp(int((v/1.3*.5 + .5)*${HAIR[3]}.), 0, ${HAIR[3] - 1})), 0); if(t.a < .5) return vec4(0.); col = t.rgb; R = 1.3; bump = (t.rg - .4)*.5; v *= 1.05; }
  else if(what == 2){ float n = pow(abs(sin(L*.16 + G.w)), 7.), h = h12(vec2(floor(L*.5), floor(v*2.) + G.w)); R = .62 + .30*n + (h > .93 ? .35 : 0.); col = mix(vec3(.47, .33, .15), vec3(.42, .17, .11), vn(vec2(L*.07, G.w)))*(.75 + .4*n); }
  else if(what == 3){ float n = vn(vec2(L*.05, v*2.2 + G.w*3.)), m = vn(vec2(L*.23, v*6. + G.w)); R = .74 + .30*vn(vec2(L*.07, G.w)); col = mix(vec3(.13, .115, .10), vec3(.36, .33, .30), n*.7 + m*.3); bump = vec2(m - .5, n - .5)*.9; }
  ${laid(PARTS.bramble[0], 5)}
  ${laid(PARTS.thread[0], 6)}
  ${laid(PARTS.spine[0], 7)}
  else { float n = vn(vec2(L*.12, v*2.4 + G.w)); R = .9 + .1*vn(vec2(L*.1, G.w)); col = mix(vec3(.40, .20, .185), vec3(.60, .37, .345), n); bump = vec2(n - .5)*.5; shine = .35; }
  if(abs(v) > R) return vec4(0.); v = clamp(v/R, -.995, .995); vec3 side = normalize(vec3(-e.y, e.x, 0.)), up = cross(e, side); if(up.z < 0.) up = -up; vec3 n = normalize(side*(v + bump.x) + up*sqrt(1. - v*v) + e*(slope*.8 + bump.y));
  vec3 o = lit(col*G.rgb, n, P, 1., shine, q); vec4 Q = T(k, 10); if(F.z > -.5 && F.w + Q.y > 0.){ float x = M.w < -500. ? 0. : (C.x - M.w)/(r*2.2), g = what == 0 ? mix(.16 + .84*gap, .50 + .50*gap + .24*(shine - .35), Q.z) : 1., e = exp(-x*x); if(Q.x*x < 0.) e = max(e, .6*exp(-abs(x*r*2.2/Q.x)));
     vec3 s = SIX[int(F.z + .5)]; o = max(o, s*steps(clamp((F.w*e + Q.y)*g*(1. - .5*v*v), 0., 1.), uV3.z, q)); }
  if(Q.w > 0.) return vec4(col*G.rgb*Q.w, 1.); if(Q.w < 0.){ float d = C.x*(1./clamp(a.x, .01, 1.) - 1.) + r*(vn(vec2(C.x/r*.9, C.y*1.7 + G.w)) - .30); if(d < 0.) return vec4(0.); return fired(o*(abs(v) > .93 ? .6 : 1.), .34*d/(-Q.w), q, uV5.w); }
  return vec4(o*(line || abs(v) > .93 ? .6 : 1.), 1.);
}`;

const PATH = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int n = int(uN.y), j = int(a.x*uN.y + .5); vec4 A = texelFetch(uPd, ivec2(j, 0), 0), M = texelFetch(uPd, ivec2(j, 1), 0); vec3 p = A.xyz + M.xyz*uV3.w, e = texelFetch(uPd, ivec2(min(j + 1, n), 0), 0).xyz - texelFetch(uPd, ivec2(max(j - 1, 0), 0), 0).xyz;
  P = p + vec3(normalize(vec2(-e.y, e.x) + 1e-5)*a.y*A.w*1.3, 0.); N = normalize(e + vec3(0., 0., 1e-4)); C = vec4(M.w, a.y*1.3, max(A.w, .01), A.w > .02 ? 1. : 0.);
}`;

export async function giant(S, { order = 10, desk = null, line = 0, ...o } = {}) {
  const [a, b, d] = await Promise.all(['parts', 'parts_n', 'screens'].map((n) => S.image(`assets/giant/${n}.png`))),
    A = table(S, MAX, 7),
    B = table(S, HOSES, 11);
  const base = { x: AT[0], y: AT[1], px: 0, py: 0, s: K, vis: false, ...o },
    long = swarm(S, {
      n: HOSES,
      seg: 120,
      lib: LIGHT + CREEP,
      piece: LONG,
      shade: ROUND_,
      texs: [a, b, B.tex],
      order,
      ...base,
    }),
    flat = swarm(S, {
      n: MAX,
      seg: 10,
      lib: LIGHT,
      piece: PART,
      shade: CUT,
      texs: [a, b, A.tex, d, desk],
      order: order + 0.01,
      ...base,
    }),
    all = [long, flat],
    more = new Float32Array(68);
  long.more = flat.more = more;
  let v = null,
    drawn = false;
  const X = line && table(S, 1, 11),
    Y = line && table(S, line + 1, 2),
    free =
      line &&
      swarm(S, {
        n: 1,
        seg: line,
        lib: LIGHT + CREEP,
        piece: PATH,
        shade: ROUND_,
        texs: [a, b, X.tex, Y.tex],
        order: order + 0.02,
        ...base,
      });
  if (free) free.more = more;
  const row = (T, i, r, x) => T.data.set(x, (r * T.w + i) * 4),
    lent = [];
  return {
    all,
    lend(p) {
      p.more = more;
      lent.push(p);
      return p;
    },

    cell(c) {
      for (const p of [...all, ...lent]) p.cell = c;
    },

    off() {
      for (const p of [...all, ...lent]) p.vis = false;
    },
    set(parts, hoses, L = {}) {
      if (parts.length > MAX || hoses.length > HOSES)
        throw new Error(`giant: ${parts.length} parts, ${hoses.length} hoses`);
      A.data.fill(0);
      B.data.fill(0);
      parts.forEach((p, i) => {
        const f = p.n === 'screen' ? [0, 0, p.w, p.h] : PARTS[p.n][p.f || 0];
        row(A, i, 0, f);
        row(A, i, 1, [p.x, p.y, p.z || 0, p.s ?? 1]);
        row(A, i, 2, [p.px ?? f[2] / 2, p.py ?? f[3] / 2, p.r || 0, p.flip || 1]);
        row(A, i, 3, [
          p.rx || 0,
          p.ry || 0,
          p.bend || 0,
          p.n === 'screen' ? 2 : p.rolled ? 3 : p.lids ? 1 : p.iris ? -1 : 0,
        ]);
        row(
          A,
          i,
          4,
          p.rolled
            ? [...p.rolled, p.own || 0]
            : p.n === 'screen'
              ? [p.square || 5, p.pic || 1, p.top ?? (p.h - 79.5 * (p.pic || 1)) / 2 + 6.1 * (p.pic || 1), 0]
              : [...(p.squirm || p.look || [0, 0]), p.pupil || 1, p.own || 0],
        );
        row(A, i, 5, [...(p.tint || [1, 1, 1]), p.gone || 0]);
        if (p.to) row(A, i, 6, p.to);
      });
      hoses.forEach((h, i) => {
        h.p.forEach((q, k) => row(B, i, k, [q[0], q[1], q[2] || 0, [h.r[0], h.r[1], h.wind || 0, h.out ?? 1][k]]));
        row(B, i, 4, [h.kind || 0, h.ring || 8, h.soul ?? -1, h.glow || 0]);
        row(B, i, 5, [...(h.tint || [1, 1, 1]), h.seed ?? i * 3.7]);
        row(B, i, 6, [...(h.to || [0, 0, 0]), (h.gulp ?? -1) === -1 ? -1000 : h.gulp]);
        row(B, i, 10, [h.tail || 0, h.base || 0, h.through || 0, h.own || 0]);
        if (h.creep) h.creep.forEach((q, k) => row(B, i, 7 + k, q));
      });
      A.put();
      B.put();
      const {
        lamp = [320, 66, 90, 1],
        colour = [0.8, 0.92, 1],
        reach = 190,
        red = [320, 240, 0, 300],
        all: every = 0,
        depth = 420,
        steps = 14,
        souls = [],
        clip = [0, 0, 0, 0],
        face = 0,
        late = face,
        bright = 1,
        snow = 0,
        hold = 0,
        torn = 0,
        desk: last = 0,
        clock = 0,
        jaw = 0,
        teeth = 0,
        fringe = 2,
        deep = [0, 0, 0, 0],
        alarm = null,
        front = [],
      } = L;

      const to = (x, y, z) => stage(x, y, z);
      more.fill(0);
      souls.forEach((q, i) => q && more.set([...to(q[0], q[1], q[2]), q[3]], i * 4));
      if (clip[2] > clip[0]) more.set([...to(clip[0], clip[1]).slice(0, 2), ...to(clip[2], clip[3]).slice(0, 2)], 24);
      more.set(
        [
          alarm && alarm.up !== undefined ? alarm.up : jaw,
          alarm && alarm.words !== undefined ? +alarm.words : teeth,
          fringe,
          alarm ? alarm.red : 0,
          ...(alarm ? [alarm.heart ?? 1, alarm.light ?? 1, alarm.seen || 0, alarm.wave || 0] : deep),
        ],
        28,
      );
      front.forEach((f, i) => more.set([...to(f[0], f[1], f[2]), f[3], ...f[4], f[5] * K], 36 + 8 * i));
      v = {
        v0: [...to(lamp[0], lamp[1], lamp[2]), lamp[3]],
        v1: [...colour, reach * K],
        v2: [...to(red[0], red[1], 0).slice(0, 2), red[2], red[3] * K],
        v3: [every, depth * K, steps, 0],
        v4: [face, late, bright, snow],
        v5: [hold, torn, last, clock],
      };
    },
    thread(pts, tint = [1, 1, 1], kind = 6) {
      drawn = !!(pts && pts.length > 1);
      if (!drawn) return;
      let l = 0;
      const n = pts.length - 1;
      for (let j = 0; j <= line; j++) {
        const q = pts[Math.min(j, n)],
          p = pts[Math.max(0, Math.min(j, n) - 1)];
        if (j <= n) l += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
        Y.data.set([q[0], q[1], q[2], j > n ? 0 : q[3]], j * 4);
        Y.data.set([q[4] || 0, q[5] || 0, q[6] || 0, l], (line + 1 + j) * 4);
      }
      X.data.fill(0);
      X.data.set([kind, 8, -1, 0], 16);
      X.data.set([...tint, 0], 20);
      X.data.set([0, 0, 0, -1000], 24);
      X.put();
      Y.put();
    },

    behind(tex) {
      flat.texs = [a, b, A.tex, d, tex];
    },
    shut(u) {
      if (!v) return;
      for (const p of free ? [...all, free] : all) {
        p.vis = p !== free || drawn;
        Object.assign(p, v);
        p.v3 = [v.v3[0], v.v3[1], v.v3[2], u];
      }
      for (const p of lent) Object.assign(p, { v0: v.v0, v1: v.v1, v2: v.v2, v3: [v.v3[0], v.v3[1], v.v3[2], u] });
    },
  };
}
