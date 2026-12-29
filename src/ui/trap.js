import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';
import { HOOKS, WINDOWS, TOOTH } from '../data/garden.js';
import { lerp } from '../engine/anim.js';

const RIBS = 27,
  IN = 12,
  OUT = 8,
  CORD = 6,
  ROLL = 12,
  KNOB = 12,
  WIDE = 4,
  SKINS = 2 * (IN + OUT) + CORD + 2,
  ROUND = 2 * (ROLL + KNOB),
  SPIKES = (2 * RIBS + 6) * WIDE,
  RAD = Math.PI / 180,
  HIGH = 0.94;

const LIP = 0.056,
  TALL = 0.105,
  SINK = 0.048,
  PULL = 0.045;

const OPEN = [
  [0, 58, -50],
  [0.25, 60, -30],
  [1, 62, 84],
  [1.3, 80, 95],
];
export const angles = (o) => {
  const i = Math.max(
      0,
      Math.min(
        OPEN.length - 2,
        OPEN.findLastIndex((k) => o >= k[0]),
      ),
    ),
    [a, b, c] = OPEN[i],
    [d, e, f] = OPEN[i + 1],
    u = (o - a) / (d - a);
  return [lerp(b, e, u) * RAD, lerp(c, f, u) * RAD];
};

const high = (u) => Math.max(0, 1 - Math.abs(u) ** 3.1) ** 0.56 * (1 - 0.035 * Math.cos(u * 9) * (1 - u * u));

const [ALONG, PITCH] = (() => {
  const n = 6000,
    E = 0.998,
    U = Array.from({ length: n + 1 }, (_, i) => -E * Math.cos((Math.PI * i) / n)),
    L = [0];
  for (let i = 1; i <= n; i++)
    L.push(L[i - 1] + Math.hypot((U[i] - U[i - 1]) * 1.05, (high(U[i]) - high(U[i - 1])) * HIGH));
  const all = L[n];
  let j = 0;
  return [
    Array.from({ length: 33 }, (_, i) => {
      while (j < n && L[j] < (all * i) / 32) j++;
      return U[j];
    }),
    all / RIBS,
  ];
})();
const f = (x) => (Number.isInteger(x) ? `${x}.` : `${+x.toFixed(5)}`),
  list = (l) => `float[${l.length}](${l.map(f).join(', ')})`;

const SHAPE =
    LIGHT +
    `
const float ALONG[33] = ${list(ALONG)}, TOOTH[17] = ${list(TOOTH)}, LIP = ${f(LIP)}, TALL = ${f(TALL)}, SINK = ${f(SINK)}, PULL = ${f(PULL)}, PITCH = ${f(PITCH)}, RIBS = ${RIBS}.;
float along(float s){ s = clamp(s, 0., 1.)*32.; int i = min(int(s), 31); return mix(ALONG[i], ALONG[i + 1], s - float(i)); }
float tooth(float t){ t = clamp(t, 0., 1.)*16.; int i = min(int(t), 15); return mix(TOOTH[i], TOOTH[i + 1], t - float(i)); }
vec2 sect(float a, float b, float v){ float k = b - a; return abs(k) < .02 ? vec2(sin(a + k*v*.5), cos(a + k*v*.5))*v : vec2(cos(a) - cos(a + k*v), sin(a + k*v) - sin(a))/k; }
float high(float u){ return pow(max(1. - pow(abs(u), 3.1), 0.), .56)*(1. - .035*cos(u*9.)*(1. - u*u)); }
vec2 bent(int k, float side){ vec4 O = T(k, 2); return (side < 0. ? O.xy : O.zw) + T(k, 7).w*uV3.w; }
vec3 leaf(int k, float side, float u, float v){ vec4 O = T(k, 9); vec2 b = bent(k, side), s = sect(b.x, b.y, v)*T(k, 1).w*high(u); s.x += O.w*exp(-pow((u - O.z)/.20, 2.))*sin(3.14159*clamp(v, 0., 1.)); return vec3(u*(1. + .05*v), side*s.x, s.y - .11*u*u + .010*v*v*sin(u*21. + side)); }
vec3 inwards(int k, float side, float u, float v){ u = clamp(u, -.97, .97); v = clamp(v, .015, .985); return normalize(cross(leaf(k, side, u + .012, v) - leaf(k, side, u - .012, v), leaf(k, side, u, v + .012) - leaf(k, side, u, v - .012)))*side; }

void rim(int k, float side, float s, out vec3 c, out vec3 D, out vec3 Q){ float u = along(s); c = leaf(k, side, u, 1.); vec3 t = normalize(leaf(k, side, along(s + .010), 1.) - leaf(k, side, along(s - .010), 1.)); Q = inwards(k, side, u, .97); D = normalize(cross(Q, t))*side; }
float ends(float s, float a){ return smoothstep(0., a, s)*smoothstep(1., 1. - a, s); }

float edge(float u, float v, float high_){ float h = high_*high(u), g = high_*(high(u + .01) - high(u - .01))*50.; return h*(1. - v)/sqrt(1. + g*g); }
vec3 rot(vec3 p, vec3 w){ float c = cos(w.y), s = sin(w.y); p.yz = vec2(p.y*c - p.z*s, p.y*s + p.z*c); c = cos(w.x); s = sin(w.x); p.xz = vec2(p.x*c + p.z*s, p.z*c - p.x*s); return vec3(turn(p.xy, w.z), p.z); }
vec3 origin(int k){ return T(k, 0).xyz + T(k, 7).xyz*uV3.w; }
`,
  SEEN = `
float grey(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec3 shown(vec3 c, vec2 q){ float m = max(c.r, max(c.g, c.b)); if(m < 2e-5) return vec3(0.); float v = pow(m, .4545); return pow(c/m, vec3(.4545))*(v > 1. ? v : steps(v, uV3.z, q)); }

vec3 through(vec3 n, vec3 p){ vec3 d = uV0.xyz - p, L; float l = length(d); L = uV1.rgb*uV0.w*fall(l, uV1.w)*max(dot(-n, d/l), 0.); for(int i = 9; i < 17; i += 2){ vec4 o = uX[i], w = uX[i + 1]; if(o.w <= 0.) continue; vec3 e = o.xyz - p; float m = length(e); L += w.rgb*o.w*max(dot(-n, e/m), 0.)*fall(m, w.w); } return L; }

vec3 rough(vec3 n, float l0, float l1, float l2, float much){ vec3 a = dFdx(P), b = dFdy(P); vec2 ux = dFdx(C.xy), uy = dFdy(C.xy); float D = ux.x*uy.y - uy.x*ux.y; vec3 tu = (a*uy.y - b*ux.y)*sign(D), tv = (b*ux.x - a*uy.x)*sign(D); return normalize(n - much*((l1 - l0)*tu/max(length(tu), 1e-5) + (l2 - l0)*tv/max(length(tv), 1e-5))); }
`;

const LEAVES = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${SKINS}, j = int(i) - k*${SKINS}; vec4 A = T(k, 0), R = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec3 o = origin(k), p, n;
  if(j < ${2 * (IN + OUT)}){
    float side = j < ${IN + OUT} ? -1. : 1., u = a.x*2. - 1., v; int r = j % ${IN + OUT}; bool in_ = r < ${IN}; v = in_ ? (float(r) + a.y*.5 + .5)/${IN}. : (float(r - ${IN}) + a.y*.5 + .5)/${OUT}.; u = sign(u)*(1. - pow(1. - abs(u), 1.5))*.998;
    n = inwards(k, side, u, v); float thin = min(1., high(u)*1.8); p = leaf(k, side, u, v) + n*(in_ ? .010 : -.012 - .028*v*v*v)*thin; P = o + rot(p, R.xyz)*A.w; N = rot(in_ ? n : -n, R.xyz); C = vec4(u, v, (in_ ? 1. : 3.) + (side < 0. ? 0. : 1.), 1.); return;
  } j -= ${2 * (IN + OUT)};
  if(j < ${CORD}){ float u = (a.x*2. - 1.)*1.01, w = (float(j) + a.y*.5 + .5)/${CORD}.*6.2831853, r = .038*(1. + .10*sin(u*61.)*step(3.1415, w)); n = vec3(0., cos(w), sin(w)); p = vec3(u, 0., -.11*u*u - .002) + n*r*vec3(1., 1., .86); P = o + rot(p, R.xyz)*A.w; N = rot(n, R.xyz); C = vec4(u, w/6.2831853, 5., 1.); return; } j -= ${CORD};
  float side = j == 0 ? -1. : 1., S = T(k, 6).x; if(S <= 0.) return; float x = a.x*2. - 1., y = a.y*.5 + .5, u = x*S, v = y*S/(R.w*high(u)); n = inwards(k, side, u, max(v, .02)); p = leaf(k, side, u, v);
  P = o + rot(p + n*(.026 + .05*S*(1. - length(vec2(x, y)))), R.xyz)*A.w; N = rot(n, R.xyz); C = vec4(x, y*side, 6., 1.);
}`;
const HANDS = `

vec3 under(int k, vec2 p, float side){ vec3 s = vec3(1.); for(int h = 0; h < 3; h++){ vec4 H = T(k, 10 + h), E = T(k, 13 + h); float g = abs(H.w), c = cos(H.z), n = sin(H.z); if(g < .01 || H.w*side < 0.) continue; vec2 q = p - H.xy; q = vec2(q.x*c + q.y*n, q.y*c - q.x*n)/max(E.x, .01); q = vec2(q.x*E.z + .5, min(.5 - q.y, .985)); if(q.x < 0. || q.x > 1. || q.y < 0.) continue;
  vec3 w = textureLod(uPb, vec2((clamp(q.x, .01, .99) + E.y)*.5, q.y), .4 + 5.*(1. - g)*(1. - g)).rgb; float e = smoothstep(0., .07, min(min(q.x, 1. - q.x), q.y)); s *= mix(vec3(1.), pow(min(w*1.04, 1.), vec3(3.)), smoothstep(0., .5, g)*e); } return s; }`;
const SKIN = (panes) => `${SEEN}${panes === 'in' ? HANDS : ''}
vec4 shade(){
  int k = int(id)/${SKINS}, kind = int(C.z + .5); vec4 A = T(k, 0), R = T(k, 1), W = T(k, 5), S = T(k, 6), G = T(k, 8), O = T(k, 9); vec3 see = normalize(uEye - P), col, n = normalize(N), o; vec2 q; float dot_ = max(O.y, .4); if(dot(n, see) < 0.){ if(kind == 6) return vec4(0.); n = -n; }
  if(kind < 5){
    bool inside = kind < 3; ${panes === 'in' ? 'if(!inside) return vec4(0.);' : ''} float side = kind == 1 || kind == 3 ? -1. : 1.; vec2 M = vec2(2., R.w*1.02)*A.w/dot_; q = floor(vec2(C.x*.5 + .5, C.y)*M); vec2 uv = (q + .5)/M, x = vec2(1./M.x, 0.), y = vec2(0., 1./M.y); float lod = log2(1024./M.x); uv.y = 1. - uv.y; bool back = ${panes ? 'true' : 'side > 0.'}; if(back) uv.x = 1. - uv.x; vec2 dx = back ? -x : x;
${
  panes
    ? `    vec4 wd = texelFetch(uPd, ivec2(clamp(uv, 0., .9999)*vec2(textureSize(uPd, 0))), 0); int wi = int(wd.r*255. + .5); vec4 ws = texelFetch(uPe, ivec2(wi, side < 0. ? 0 : 1), 0); if(wi > 0 && ws.y > 0. && wd.g + .22*(vn(q*.23) - .5) > 1.05*(1. - ws.y)) return vec4(0.);
`
    : ''
}    float l0, l1, l2; if(inside){ col = textureLod(uPa, uv, lod).rgb; l0 = grey(col); l1 = grey(textureLod(uPa, uv + dx, lod).rgb); l2 = grey(textureLod(uPa, uv - y, lod).rgb); } ${panes === 'in' ? '' : 'else { col = textureLod(uPb, uv, lod).rgb; l0 = grey(col); l1 = grey(textureLod(uPb, uv + dx, lod).rgb); l2 = grey(textureLod(uPb, uv - y, lod).rgb); }'}
    n = rough(n, l0, l1, l2, 2.2); float v = C.y, r = length(vec2(C.x, v*R.w*high(C.x)));
    ${
      panes
        ? `if(inside){ float net = texelFetch(uPe, ivec2(0, side < 0. ? 0 : 1), 0).x, b = wi > 0 ? mix(min(net*.8, ws.x), ws.x, smoothstep(.02, .40, wd.g)) : net, l = grey(col); o = lit(col*mix(.42, .80, step(.5, float(wi)))*G.rgb${panes === 'out' ? '*vec3(.34, .27, .17)' : ''}, n, P, 1., ${panes === 'out' ? '.02' : '.10'}, q); vec3 e = pow(mix(col, vec3(l)*vec3(1.04, 1.02, .80), wi > 0 ? .35 : 0.)*1.12, vec3(2.2))*b${panes === 'in' ? '*under(k, vec2(C.x, v*R.w*high(C.x)), side)' : ''}; o = max(o, shown(e, q)); if(wi > 0 && ws.y > 0.) o *= smoothstep(1.05*(1. - ws.y), 1.05*(1. - ws.y) - .20, wd.g); return vec4(o, 1.); }
    `
        : ''
    }
    float far_ = edge(C.x, v, R.w), rim_ = smoothstep(.23, .14, far_); if(inside){ float g = smoothstep(.50, .15, far_ + .16*(l0 - .35)); col = mix(col, vec3(.64, .74, .13)*(.42 + 1.05*l0), g*.88); col *= mix(.26, 1., smoothstep(0., .24, v))*mix(1., .46, rim_); if(S.x > 0.) col *= mix(.30, 1., smoothstep(S.x*1.02, S.x*1.42, r)); } else col *= mix(.45, 1., smoothstep(.02, .16, v))*mix(1., .46, rim_);
    o = lit(col*G.rgb, n, P, 1., (inside ? .07 : .10)*smoothstep(.10, .45, v), q); vec3 t = through(n, P)*abs(G.w)*(.10 + 1.9*l0*l0)*(inside ? vec3(.52, .030, .018) : vec3(.42, .045, .012)); o = max(o, shown(t*G.rgb, q));
    if(inside && W.w > 0.){ float d = length(vec2(C.x - W.x, (v*side - W.y)*R.w)), b = exp(-pow((d - W.z)/.045, 2.)) + .30*smoothstep(W.z, W.z - .30, d)*step(d, W.z); o = max(o, shown(pow(col, vec3(2.2))*b*W.w*3.2, q)); }
    if(O.x > 0.) o = max(o, col*G.rgb*steps(O.x, uV3.z, q));${panes ? 'if(wi > 0 && ws.y > 0.) o *= mix(1., smoothstep(1.05*(1. - ws.y), 1.05*(1. - ws.y) - .16, wd.g), .75); ' : ''}return vec4(o, 1.);
  }
  if(kind == 5){ float m = A.w/dot_; q = floor(vec2(C.x*m, C.y*.24*m)); vec2 c = (q + .5)/vec2(m, .24*m); float g = vn(vec2(c.x*21., c.y*4.))*.6 + vn(vec2(c.x*83., c.y*3. + 9.))*.4; col = c.y < .5 ? mix(vec3(.62, .44, .30), vec3(.93, .86, .66), smoothstep(.2, .75, g)) : mix(vec3(.30, .30, .10), vec3(.66, .68, .30), smoothstep(.25, .75, g));${panes ? ' col *= .45;' : ''} o = lit(col*G.rgb, n, P, 1., .35, q); if(O.x > 0.) o = max(o, col*G.rgb*steps(O.x, uV3.z, q)); return vec4(o, 1.); }

${panes ? 'return vec4(0.);' : ''}
  float r = length(C.xy); if(r > 1.) return vec4(0.); float M = S.x*A.w/dot_; q = floor(C.xy*M); vec2 c = (q + .5)/M; r = length(c); float a_ = atan(c.y, c.x)/6.2831853, deep = .84*S.z, v = (1. - r)/max(deep, .01); vec2 uv = vec2(a_*2. + S.y/8., v*.995); vec4 t = vec4(0.);
  if(v > 0. && v < 1.){ float lod = log2(max(${HOOKS[0]}./(M*3.14), 1.)); t = textureLod(uPd, uv, lod); if(t.a > .4){ t.rgb /= t.a; float lip = smoothstep(.45, .38, v); vec2 out_ = c/max(r, 1e-3); vec3 X = normalize(dFdx(P)*dFdy(C.y) - dFdy(P)*dFdx(C.y)), Y = normalize(dFdy(P)*dFdx(C.x) - dFdx(P)*dFdy(C.x)); float h = (v/.42 - .5)*-2.; n = normalize(n + (lip*h*.9 + (1. - lip)*.2)*(X*out_.x + Y*out_.y)); o = lit(t.rgb*G.rgb, n, P, 1., .5, q); if(O.x > 0.) o = max(o, t.rgb*G.rgb*steps(O.x, uV3.z, q)); return vec4(o, 1.); } }
  if(v < .03) return vec4(0.); o = lit(vec3(.36, .055, .05)*smoothstep(.25, 1., r), n, P, .3, 0., q)*(1. - S.w*smoothstep(1., .35, r)); return vec4(o, 1.);
}`;

const CELL = `float cell(float s, float side){ return s*RIBS - side*.25; }

float core(int k, float s, inout vec3 c, vec3 D, vec3 Q){ float r = T(k, 4).w*(.62 + .38*ends(s, .09)); c -= D*SINK*r + Q*.012; c = mix(vec3(sign(s - .5)*.985, 0., -.106), c, smoothstep(-.012, .030, min(s, 1. - s))); return r; }

float lean(int k, float side, float m){ return .10 + .46*smoothstep(1.2, -.4, bent(k, side).y) - .22*(h12(vec2(m, side + 8.)) - .5); }`,
  EDGE =
    SHAPE +
    CELL +
    `
vec3 roll(int k, float side, float s, float f){ vec3 c, D, Q; rim(k, side, s, c, D, Q); float r = core(k, s, c, D, Q), x = abs(fract(cell(s, side))*2. - 1.), w = mix(-1.35, 4.5, f), g = r*(.77 + .23*sqrt(max(1. - pow(x, 2.4), 0.))), up = max(sin(w), 0.), d = lean(k, side, floor(cell(s, side))); return c + Q*cos(w)*LIP*g + D*sin(w)*TALL*g + (D*cos(d) + Q*sin(d))*PULL*r*up*up*up*exp(-6.*x*x); }`;
const ROLLS = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${ROUND}, j = int(i) - k*${ROUND}; vec4 A = T(k, 0), R = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  if(j >= ${2 * ROLL}){
    j -=${2 * ROLL}; float m = j < ${KNOB} ? -1. : 1., w = (float(j % ${KNOB}) + a.y*.5 + .5)/${KNOB}., z = a.x*3.14159, x = abs(fract(w*6.)*2. - 1.), r = T(k, 4).w*(.80 + .20*sqrt(max(1. - pow(x, 2.4), 0.))*sin(z)); vec3 n = vec3(cos(z)*m, sin(z)*cos(w*6.2831853), sin(z)*sin(w*6.2831853)); P = origin(k) + rot(vec3(m*.985, 0., -.106) + n*r*vec3(.094, .098, .088), R.xyz)*A.w; N = rot(n, R.xyz); C = vec4(w*6. + 14., .5 + .42*a.x, 1., 1.); return; }
  float side = j < ${ROLL} ? -1. : 1., s = mix(.002, .998, a.x), f = (float(j % ${ROLL}) + a.y*.5 + .5)/${ROLL}.; const float e = .0035, h = .03;
  vec3 p = roll(k, side, s, f), t = roll(k, side, s + e, f) - roll(k, side, s - e, f), b = roll(k, side, s, f + h) - roll(k, side, s, f - h); P = origin(k) + rot(p, R.xyz)*A.w; N = rot(normalize(cross(b, t))*side, R.xyz); C = vec4(cell(s, side), f, side, 1.);
}`,
  ROLLED = `${SEEN}
vec4 shade(){
  int k = int(id)/${ROUND}; vec4 A = T(k, 0), G = T(k, 8), O = T(k, 9); vec3 see = normalize(uEye - P), n = normalize(N); if(dot(n, see) < 0.) n = -n; float dot_ = max(O.y, .4), m = floor(C.x), v = 1. - abs(C.y*2. - 1.), many = max(floor(PITCH*A.w/dot_ + .5), 3.), up = max(floor(.21*A.w/dot_), 3.);
  vec2 q = floor(vec2((C.x - m)*many, v*up)), w = (q + .5)/vec2(many, up); float one = mod(m*3. + (C.z > 0. ? 2. : 0.) + 21., 7.), lod = max(log2(128./many), 0.); vec2 g = vec2(1./many, 1./up); if(C.y > .5) w.x = 1. - w.x; w.y = mix(C.y > .5 ? .34 : .17, 1., w.y);
  #define RIB(z) textureLod(uPa, vec2((one + clamp((z).x, .03, .97))/7., (1. - clamp((z).y, .02, .99))*.4), lod).rgb
  vec3 col = RIB(w); float l0 = grey(col), l1 = grey(RIB(w + vec2(g.x, 0.)*(C.y > .5 ? -1. : 1.))), l2 = grey(RIB(w + vec2(0., g.y)*(C.y > .5 ? -1. : 1.))); n = rough(n, l0, l1, l2, 1.5); col *= vec3(.88, 1.04, 1.12)*mix(.50, 1., smoothstep(0., .20, v)); if(C.y > .5) col *= mix(vec3(1.), vec3(.86, .84, .80), smoothstep(.5, .75, C.y));
  vec3 o = lit(col*G.rgb, n, P, 1., .40, q + m*vec2(many, 0.)); o = max(o, shown(through(n, P)*abs(G.w)*pow(col, vec3(2.2))*vec3(.9, .55, .3), q)); if(O.x > 0.) o = max(o, col*G.rgb*steps(O.x, uV3.z, q)); return vec4(o, 1.);
}`;

const STAND =
    CELL +
    `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${SPIKES}, j = int(i) - k*${SPIKES}, b = j % ${WIDE}; j /= ${WIDE}; vec4 A = T(k, 0), R = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; float over_ = ((float(b) + a.y*.5 + .5)/${WIDE}. - .5)*3.14159, across = sin(over_); vec3 p, e; float t = a.x*a.x*(1.6 - .6*a.x), r, fat = T(k, 4).w;
  if(j < ${2 * RIBS}){ float side = j < ${RIBS} ? -1. : 1., m = float(j % ${RIBS}), s = (m + .5 + side*.25)/RIBS, z = h12(vec2(m, side + 3.)), on = ends(s, .20), l = T(k, 3).w*(.07 + .50*on)*(.84 + .32*z)*min(R.w + .06, 1.), d = lean(k, side, m), w = d + .75*t; vec3 c, D, Q; rim(k, side, s, c, D, Q); float g = core(k, s, c, D, Q); l += .04*g;
    p = c + g*(D*TALL*.95 + Q*.010 - (D*cos(d) + Q*sin(d))*.048) + l*(D*(sin(w) - sin(d)) + Q*(cos(d) - cos(w)))/.75; e = D*cos(w) + Q*sin(w); r = PITCH*fat*min(tooth(t), .235)*mix(.66, 1., on)*(.25 + .75*smoothstep(0., .085, t)); C = vec4(t, across, mod(m*3. + (side > 0. ? 2. : 0.) + 21., 7.), 1.); }
  else { if(T(k, 8).w < 0.) return; j -= ${2 * RIBS}; float side = j < 3 ? -1. : 1.; int m = j % 3; vec2 h = m == 0 ? vec2(-.30, .50) : m == 1 ? vec2(0., .66) : vec2(.30, .50); float f = T(k, side < 0. ? 3 : 4)[m], l = .30*R.w; vec3 n = inwards(k, side, h.x, h.y), x = vec3(1., 0., 0.); vec2 s = sect(0., f, t);
    p = leaf(k, side, h.x, h.y) + n*.004 + l*(x*s.x + n*s.y); e = x*sin(f*t) + n*cos(f*t); r = (.0115*pow(1. - t, .6) + .0014 + .026*exp(-t/.045))*fat; C = vec4(t, across, 9., 1.); }
  P = origin(k) + rot(p, R.xyz)*A.w; e = normalize(rot(e, R.xyz)); vec3 see = normalize(uEye - P), s = cross(e, see); s /= max(length(s), 1e-3); P += (s*across + cross(s, e)*cos(over_))*r*A.w; N = e;
}`,
  STOOD = `${SEEN}
vec4 shade(){
  int k = int(id)/${SPIKES}; vec4 A = T(k, 0), G = T(k, 8), O = T(k, 9); bool hair = C.z > 8.; vec3 see = normalize(uEye - P), e = normalize(N), s = normalize(cross(e, see)), up = normalize(cross(s, e)), col; float v = clamp(C.y, -.98, .98), dot_ = max(O.y, .4), t = C.x; vec3 n = normalize(s*v + up*sqrt(1. - v*v));
  float long_ = (hair ? .28 : .50)*A.w/dot_, wide = max(floor((hair ? .03 : 2.*PITCH*tooth(t))*A.w/dot_ + .5), 2.); vec2 q = vec2(floor(t*long_), floor((v*.5 + .5)*wide)); float x = (q.y + .5)/wide;
  if(hair) col = mix(mix(vec3(.34, .05, .06), vec3(.24, .035, .045), smoothstep(0., .12, t)), vec3(.70, .46, .36), t*t); else { col = textureLod(uPa, vec2((C.z + .06 + .88*x)/7., .4 + .6*clamp(1. - (q.x + .5)/long_, .01, .985)), max(log2(384./long_) - .5, 0.)).rgb; col *= mix(vec3(.72, .98, .70), vec3(1.), smoothstep(.03, .34, t)); }
  vec3 o = lit(col*G.rgb, n, P, 1., hair ? .22 : .35, q); o = max(o, shown(through(n, P)*abs(G.w)*pow(col, vec3(2.2))*.7, q)); if(O.x > 0.) o = max(o, col*G.rgb*steps(O.x, uV3.z, q)); return vec4(o*mix(1., .50, smoothstep(.70, .92, abs(C.y))*smoothstep(.02, .16, t)), 1.);
}`;

const sect = (a, b, v) => {
  const k = b - a;
  return Math.abs(k) < 0.02
    ? [Math.sin(a + k * v * 0.5) * v, Math.cos(a + k * v * 0.5) * v]
    : [(Math.cos(a) - Math.cos(a + k * v)) / k, (Math.sin(a + k * v) - Math.sin(a)) / k];
};
const rot = ([x, y, z], [yaw, pitch, roll]) => {
  let c = Math.cos(pitch),
    s = Math.sin(pitch);
  [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(yaw);
  s = Math.sin(yaw);
  [x, z] = [x * c + z * s, z * c - x * s];
  c = Math.cos(roll);
  s = Math.sin(roll);
  return [x * c - y * s, x * s + y * c, z];
};
const both = (o) => (Array.isArray(o) ? o : [o, o]),
  turned = (q) => [(q.yaw || 0) * RAD, (q.pitch || 0) * RAD, (q.roll || 0) * RAD];

export const inTrap = (q, p) => {
  const r = rot(p, turned(q));
  return [q.x + r[0] * q.s, q.y + r[1] * q.s, q.z + r[2] * q.s];
};
const bows = (q) => (q.bow ? [q.bow, q.bow].map((b) => b.map((x) => x * RAD)) : both(q.open ?? 1).map(angles));
export const onLeaf = (q, side, u, v) => {
  const [a, b] = bows(q)[side < 0 ? 0 : 1],
    h = (q.high ?? 1) * high(u),
    [x, z] = sect(a, b, v);
  return inTrap(q, [u * (1 + 0.05 * v), side * x * h, z * h - 0.11 * u * u]);
};

export const hairTip = (q, side, u, v, k = 1) => {
  const [a, b] = bows(q)[side < 0 ? 0 : 1],
    h = (q.high ?? 1) * high(u),
    [x, z] = sect(a, b, v),
    g = a + (b - a) * v,
    l = 0.3 * (q.high ?? 1) * k;
  return inTrap(q, [u * (1 + 0.05 * v), side * (x * h - Math.cos(g) * l), z * h - 0.11 * u * u + Math.sin(g) * l]);
};

export async function traps(S, him, { n = 2, order = 10.03, panes = false, ...o } = {}) {
  const [a, b, h, edge] = await Promise.all(
      [
        panes ? 'panes.jpg' : 'lobe.jpg',
        panes === 'in' ? 'hands.jpg' : 'outer.jpg',
        panes ? 'windows.png' : 'hooks.png',
        'rim.jpg',
      ].map((name) => S.image(`assets/garden/${name}`, name === 'hooks.png')),
    ),
    D = table(S, n, 16),
    W = panes && table(S, 48, 2);
  {
    const gl = S.gl;
    gl.bindTexture(gl.TEXTURE_2D, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  }
  const base = { x: 0, y: 0, px: 0, py: 0, s: 1, order, ...o },
    plates = [
      swarm(S, {
        n: n * SKINS,
        seg: 56,
        lib: SHAPE,
        piece: LEAVES,
        shade: SKIN(panes),
        texs: panes ? [a, b, D.tex, h, W.tex] : [a, b, D.tex, h],
        ...base,
      }),
      swarm(S, {
        n: n * ROUND,
        seg: RIBS * 8,
        lib: EDGE,
        piece: ROLLS,
        shade: ROLLED,
        texs: [edge, null, D.tex],
        ...base,
      }),
      swarm(S, { n: n * SPIKES, seg: 22, lib: SHAPE, piece: STAND, shade: STOOD, texs: [edge, null, D.tex], ...base }),
    ].map((p) => him.lend(p));
  return {
    plates,
    set(all) {
      D.data.fill(0);
      all.slice(0, n).forEach((q, i) => {
        const put = (r, x) => D.data.set(x, (r * n + i) * 4),
          op = both(q.open ?? 1),
          A = bows(q),
          [h0, h1] = q.hairs || [
            [0, 0, 0],
            [0, 0, 0],
          ],
          to = q.to || [0, 0, 0, 0];
        put(0, [q.x, q.y, q.z, q.s]);
        put(1, [...turned(q), q.high ?? 1]);
        put(2, [...A[0], ...A[1]]);
        put(3, [...h0, q.teeth ?? 1]);
        put(4, [...h1, q.fat ?? 1]);
        put(5, q.wave || [0, 0, 0, 0]);
        put(6, q.throat || [0, 0, 1, 1]);
        put(7, [to[0], to[1], to[2], to[3] ? angles(op[0] + to[3])[1] - A[0][1] : 0]);
        (q.hands || []).forEach((g, j) => {
          put(10 + j, g.slice(0, 4));
          put(13 + j, [g[4] ?? 0.9, g[5] ?? 0, g[6] ?? 1, 0]);
        });
        put(8, [...(q.tint || [1, 1, 1]), q.through ?? 1]);
        put(9, [q.own || 0, q.dot || 1.8, ...(q.bulge || [0, 0])]);
      });
      D.put();
      for (const p of plates) p.vis = all.length > 0;
    },
    lamps(g) {
      for (const [r, side] of [
        [0, -1],
        [1, 1],
      ])
        for (let i = 0; i < 48; i++) W.data.set([...g(side, i), 0, 0], (r * 48 + i) * 4);
      W.put();
    },
  };
}

export const pane = (side, i) => {
  const [x, y, r] = WINDOWS[i - 1];
  return { side, i, u: 1 - 2 * x, v: 1 - y, r };
};

export function stalk(q, from, { r = [30, 15], end = -1, bow = [0, 0, 0], ...o } = {}) {
  const dots = ([x, y, z]) => [x / 2, (y + 120) / 2, z / 2],
    e = dots(inTrap(q, [end * 1.0, 0, -0.1])),
    b = dots(inTrap(q, [end * 1.75, 0, -0.42])),
    m = from.map((v, i) => lerp(v, b[i], 0.42) + bow[i]);
  return { p: [from, m, b, e], r, kind: 1, out: 1, ...o };
}

export { SEEN as FLESH };
