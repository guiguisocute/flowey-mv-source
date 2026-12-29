import { swarm } from '../engine/swarm.js';
import { SIX, DITHER } from './light.js';
import { DRAG, TOP, corners } from './window.js';

const W = 320,
  H = 180,
  D = 4,
  T = 5,
  UP = TOP / D;

const LAMPS =
  SIX +
  `
vec3 disc(vec3 P, vec3 n, vec4 H, vec4 K){
  vec3 o = vec3(0.); if(H.w <= 0.) return o; float cl = cos(K.y), sl = sin(K.y), co = cos(K.z), si = sin(K.z);
  for(int i = 0; i < 6; i++){ float f = K.x + (float(i) + .5)*1.0471976; vec2 e = vec2(cos(f), sin(f)*cl)*185.; vec3 v = vec3(H.xy + vec2(co*e.x + si*e.y, co*e.y - si*e.x), H.z + 80. + 62.*sin(f)*sl) - P; float r2 = dot(v, v); o += mix(pow(SIX[i], vec3(2.2)), vec3(.62, .66, .60), .30)*max(dot(n, v*inversesqrt(r2)), 0.)/(1. + r2/(K.w*K.w)); }
  return o*H.w;
}`;

const FALL = (G) =>
  DRAG +
  `
const vec4 GR[${G.length}] = vec4[${G.length}](${G.map(
    (g) =>
      `vec4(${g
        .slice(0, 4)
        .map((v) => v.toFixed(1))
        .join(', ')})`,
  ).join(', ')}); const float GT[${G.length}] = float[${G.length}](${G.map((g) => g[4].toFixed(4)).join(', ')});
mat3 turn(vec3 x, float w){ float s = sin(w), c = cos(w), k = 1. - c; return mat3(c + x.x*x.x*k, x.y*x.x*k + x.z*s, x.z*x.x*k - x.y*s, x.x*x.y*k - x.z*s, c + x.y*x.y*k, x.z*x.y*k + x.x*s, x.x*x.z*k + x.y*s, x.y*x.z*k - x.x*s, c + x.z*x.z*k); }

vec2 drawn(vec2 d){
  float R = max(length(d), 1e-3); vec2 u = d/R; float A = drag(u, R, uV1.x, uV4.z), e = R - uX[0].y, r = sqrt(max(R*R - A, 0.)) - uX[0].x*cos(e/uX[0].z*6.28318)*exp(-abs(e)/uX[0].z*1.1), w = -uV1.y*max(A, 0.)/(R*R + 9000.); return mat2(cos(w), sin(w), -sin(w), cos(w))*u*r;
}
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float z = uV4.x, t = uV2.w; vec2 g = vec2(mod(i,${W}.), floor(i/${W}.)), tl = floor(g/${T}.), c = (g + .5 - vec2(0., ${UP}.))*${D}., m = ((tl + .5)*${T}. - vec2(0., ${UP}.))*${D}., o = uX[5].xy, v = c + vec2(a.x - .5, a.y*.5)*${D}.; P = N = vec3(0.); C = vec4(0.);
  vec2 cc = abs(c - vec2(640., 340.)) - vec2(631., 371.); if(min(cc.x, cc.y) > 0. && length(cc) > 9.) return; int gi = -1; for(int k = 0; k < ${G.length}; k++){ vec4 q = GR[k]; if(c.x > q.x && c.x < q.x + q.z && c.y > q.y && c.y < q.y + q.w) gi = k; }
  if(gi >= 0){ m = GR[gi].xy + GR[gi].zw*.5; tl = vec2(float(gi)*3. + 211., 97.); } bool G = gi >= 0, lone = !G && h12(g*2.3 + 31.) < .42; if(lone) m = c; vec2 d = (m - o)*z; float h = h12(tl + 1.), h2 = h12(tl + 17.), hd = h12(g + 5.), hd2 = h12(g*1.7 + 9.), R = length(d);
  int q = m.x < o.x ? (m.y < o.y ? 0 : 3) : (m.y < o.y ? 1 : 2); float far = R/uX[1 + q].z, go = G ? GT[gi] : far < .56 + .16*h2 ? uV2.x + uV2.y*pow(smoothstep(.06, .72, far), .75) + .14*h : uV5[q] + .15*smoothstep(1., .55, far)*h2 + .05*h; if(lone) go = min(go, uV2.x - .03 + 1.15*pow(h12(g + 77.), 1.25)*(.30 + .70*min(far, 1.))); float s = t - go; vec3 Q = uV0.xyz;
  if(s < 0.){
    float n = lone ? 0. : smoothstep(-.22, 0., s), j = floor(t*30.); n *= n; P = vec3(Q.xy + drawn((v - o)*z), n*(10. + 26.*h)); P.xy += (vec2(h12(tl + j), h12(tl*1.3 + j + 5.)) - .5)*(n*(G ? 13. : 6.) + uV1.w); N = vec3(0., 0., 1.); C = vec4(v, -1., 1.); return;
  }
  float L = max(min(uV2.z*(G ? .92 : .66 + .30*h2 + .34*min(far, 1.)), uX[5].z - go + .10*h), .30), e = s/L; if(e >= 1.) return; vec2 p0 = drawn(d); float r0 = length(p0), an = atan(p0.y, p0.x), f = smoothstep(.15, .8, e), cl = cos(uV3.y), sl = sin(uV3.y), co = cos(uV3.z*f), si = sin(uV3.z*f);
  float loose = lone ? 1. : G ? smoothstep(.60, .84, e + .18*(hd - .5)) : smoothstep(.20, .52, e + .22*(hd - .5)), big = hd > .93 ? 2. : 1.; bool one = loose > .5; vec3 M[2]; mat3 R3 = G ? turn(normalize(vec3(.6*(h - .5), .7*(h2 - .5), 1.)), (h2 > .5 ? 1. : -1.)*s*(1.4 + 2.4*h)) : turn(normalize(vec3(h - .5, h2 - .5, h*h2 - .2)), s*(2.5 + 5.*h2));
  for(int k = 0; k < 2; k++){
    float x = k == 0 ? 0. : loose, r = mix(r0, uV3.w*(.42 + .5*h), pow(e, 1.9))*(1. + (hd - .5)*.62*x), w = an + (1.5 + 1.3*h)*pow(e, 1.7) - x*hd2*.85*(1. - .4*e); vec2 y = vec2(cos(w), sin(w)*mix(1., cl, f))*r; M[k] = vec3(Q.xy + vec2(co*y.x + si*y.y, co*y.y - si*y.x), mix(10. + 26.*h, Q.z - sin(w)*r*sl, f) + (sin(3.1416*min(e*1.3, 1.))*95.*(h2 + .15) + (G ? 70. : 0.))*(1. - f)); }
  vec3 off = R3*vec3((v - m)*z, 0.)*(1. - .4*e); if(G){ vec2 u = normalize(M[0].xy - Q.xy + 1e-3); float st = 1. + 1.5*e*e*e, l = dot(off.xy, u); off.xy = u*l*st + (off.xy - u*l)/st; }
  float k =${D}.*z*(one ? big*(1. - .35*e) : 1.03); if(hd < .30) k *= 1. - smoothstep(.45, 1., loose)*(G ? .5 : 1.); vec2 qd = vec2(a.x - .5, a.y*.5);
  P = mix(M[0] + off, M[1] + vec3(qd*k, 0.), loose); N = one ? normalize(vec3(hd - .5, hd2 - .5, .55)) : R3[2]*sign(R3[2].z + 1e-4); C = vec4(one ? c : v, one ? 2. + e : e, 1. + smoothstep(.42, .96, e)*(.35 + .65*hd2));
}`;
const LIT = `

vec3 look(vec2 v, bool one){
  if(v.y < 0.){ vec2 t = vec2(v.x/1280., (v.y + 120.)/120.); return pow(one ? textureLod(uPb, t, 3.).rgb : texture(uPb, t).rgb, vec3(2.2))*.62; }
  vec2 t = vec2(v.x/1280., 1. - v.y/720.); vec3 b = one ? textureLod(uPa, t, 2.).rgb : texture(uPa, t).rgb; return pow(mix(pow(max(b, 0.), vec3(.4545)), vec3(.93), uV4.y), vec3(2.2));
}
vec4 shade(){
  bool in_ = C.z < 0., one = C.z > 1.5; vec3 b = look(C.xy, one), al = b/(1. + 14.*b)*4. + .009; vec2 q = floor(P.xy/3.2);
  vec3 L = disc(in_ ? vec3((q + .5)*3.2, P.z) : P, normalize(N), uV0, vec4(uV3.xyz, uV1.z)); if(in_) return vec4(pow(b + al*stepped(L*1.3, 6., q), vec3(.4545)), 1.);
  float hd = h12(floor(C.xy/${D}.) + 5.); vec3 c = b*(one ? .8 : 1.) + (al + (one ? .13*hd*hd : .012))*L*1.7; float hot = one ? C.a - 1. : 0.; vec2 v = P.xy - uV0.xy; float s = 6.*((atan(v.y, v.x) - uV3.x)/6.2831853 + 2.) + (h12(floor(C.xy/${D}.) + 71.) - .5)*1.3; vec3 fire = pow(SIX[int(mod(floor(s), 6.))], vec3(2.2));
  c = mix(c, mix(fire, vec3(1.), .25*step(.8, hd))*(.35 + 1.1*hd), hot*step(.25, hd)*min(uV0.w, 1.)); return vec4(pow(c, vec3(.4545)), 1.);
}`;

export function dots(S, tex, bar, { whole, ...o }) {
  const p = swarm(S, {
    n: W * (H + UP),
    seg: 1,
    lib: LAMPS + DITHER,
    piece: FALL(whole),
    shade: LIT,
    texs: [tex, bar],
    order: 1,
    vis: false,
    ...o,
  });
  p.more = new Float32Array(68);
  p.set = ({
    t,
    hole,
    home,
    at,
    s,
    white = 0,
    core = 0,
    light,
    pull,
    twist = 0,
    reach = 330,
    shake = 0,
    first,
    span,
    flight,
    gone,
    turn,
    lean,
    roll,
    wide,
    hold,
    burst,
    wave = [0, 0, 200],
  }) => {
    p.vis = true;
    p.v0 = [...hole, 0, light];
    p.v1 = [pull * 518400, twist, reach, shake];
    p.v2 = [first, span, flight, t];
    p.v3 = [turn, lean, roll, wide];
    p.v4 = [s, white, core, 0];
    p.v5 = burst;
    p.more.set([...wave, 0], 0);
    corners(p.more, [at[0] + (home[0] - 640) * s, at[1] + (home[1] - 360) * s], at, s, hold);
    p.more.set([home[0], home[1], gone, 0], 20);
  };
  return p;
}

export const BEHIND =
  LAMPS +
  DITHER +
  `
vec3 draw(vec2 p){
  vec4 a = img4(p); if(a.a > .996) return a.rgb; vec2 px = 1./uRes, q = p + uV2.yz, g = floor(p*ASP/uV3.x), pc = (g + .5)*uV3.x/ASP, to = uV0.xy/vec2(1280., 720.) - pc; vec3 c = kept(q, vec2(px.x, 0.), vec2(0., px.y)); float len = length(to*ASP), sh = 0., am = 0.;
  if(uV0.w > 0.) for(float i = 1.; i < 11.; i++) sh += img4(pc + to/len*min(i*.0085*(1. + i*.09), len*.8)).a*(1.35 - .1*i); sh = min(sh/4.2, 1.); vec3 L = disc(vec3(pc*vec2(1280., 720.), 0.), vec3(0., 0., 1.), uV0, uV1);
  for(float i = 0.; i < 12.; i++){ float f = i*2.399963, r = .058*sqrt((i + .5)/12.); am += img4(p + vec2(cos(f), sin(f))*r/ASP - vec2(0., .016)).a; }
  c = c*uV2.x*(1. - uV2.w*am/12.)*(1. - .45*steps(sh, 4., g)*min(uV0.w, 1.)) + (c*1.5 + .012)*stepped(L*1.25*(1. - .92*sh), 6., g); return c*(1. - a.a) + a.rgb;
}`;
