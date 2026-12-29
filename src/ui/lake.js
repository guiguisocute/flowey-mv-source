import { SIXTH } from '../data/souls.js';

export const HEART = [
  [640, 557.2],
  [713.4, 456.4],
  [808.7, 373.1],
  [875.6, 268],
  [833.9, 154],
  [714.5, 134.3],
  [640, 229.6],
  [565.5, 134.3],
  [446.1, 154],
  [404.4, 268],
  [471.3, 373.1],
  [566.6, 456.4],
];
const H = HEART,
  A = [H[6], [653, 128], [631, 38], [644, -60]],
  B = [H[3], [985, 214], [1082, 226], [1340, 146]],
  C = [H[2], [921, 431], [1010, 520], [1340, 640]],
  D = [H[0], [627, 624], [660, 690], [652, 780]],
  E = [H[10], [352, 448], [262, 470], [-60, 652]],
  F = [H[9], [306, 236], [188, 160], [-60, 118]],
  back = (L) => [...L].reverse();

export const CRACKS = [A, B, C, D, E, F];
const CUT = [
  [...A, [1340, -60], ...back(B), H[4], H[5]],
  [...B, ...back(C)],
  [...C, [1340, 780], ...back(D), H[1]],
  [...D, [-60, 780], ...back(E), H[11]],
  [...E, ...back(F)],
  [...F, [-60, -60], ...back(A), H[7], H[8]],
];
const area = (P) =>
    P.reduce((s, [x, y], i) => {
      const [u, v] = P[(i + 1) % P.length];
      return s + (x * v - u * y) / 2;
    }, 0),
  middle = (P) => {
    const a = area(P);
    return P.reduce(
      (s, [x, y], i) => {
        const [u, v] = P[(i + 1) % P.length],
          c = (x * v - u * y) / (6 * a);
        return [s[0] + (x + u) * c, s[1] + (y + v) * c];
      },
      [0, 0],
    );
  };

export const SHARDS = CUT.map((P) => {
  const at = middle(P),
    pts = P.map(([x, y]) => [x - at[0], y - at[1]]);
  return { at, pts, r: Math.max(...pts.map(([x, y]) => Math.hypot(x, y))) };
});
export const THICK = 15,
  PETAL = { long: 80, wide: 43, thick: 5 };

const num = (v) => {
    const s = (+v).toFixed(2);
    return s;
  },
  all = SHARDS.flatMap((s) => s.pts),
  from = SHARDS.map((s, i) => SHARDS.slice(0, i).reduce((n, q) => n + q.pts.length, 0));
const SHAPES = `
const vec2 PG[${all.length}] = vec2[${all.length}](${all.map(([x, y]) => `vec2(${num(x)}, ${num(y)})`).join(', ')});
const ivec2 PR[6] = ivec2[6](${SHARDS.map((s, i) => `ivec2(${from[i]}, ${s.pts.length})`).join(', ')});
const vec3 PM[6] = vec3[6](${SHARDS.map((s) => `vec3(${num(s.at[0])}, ${num(s.at[1])}, ${num(s.r)})`).join(', ')});
const vec3 SO[6] = vec3[6](${SIXTH.map((s) => `vec3(${s.c.map(num).join(', ')})`).join(', ')});
`;
export { SHAPES };

const LIB =
  SHAPES +
  `
#define TH uX[15].w
const float PL = ${PETAL.long.toFixed(1)}, PW = ${PETAL.wide.toFixed(1)}, DEEP = 230.;
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
float poly(int i, vec2 q){ int a = PR[i].x, n = PR[i].y; vec2 v = PG[a + n - 1]; float d = 1e12, s = 1.; for(int k = 0; k < n; k++){ vec2 u = PG[a + k], e = v - u, w = q - u, b = w - e*clamp(dot(w, e)/dot(e, e), 0., 1.); d = min(d, dot(b, b)); bvec3 c = bvec3(q.y >= u.y, q.y < v.y, e.x*w.y > e.y*w.x); if(all(c) || all(not(c))) s = -s; v = u; } return s*sqrt(d); }
float petal(vec2 q){ const float r = (PL*PL + PW*PW)/(2.*PW); q.x = abs(q.x)/(1. - .22*q.y/PL); return length(vec2(q.x + r - PW, q.y)) - r; }
float cut(int i, vec2 q){ float k = uX[12].x; if(k <= 0.) return poly(i, q); if(k >= 1.) return petal(q); return mix(poly(i, q), petal(q), k); }

vec3 cup(vec2 q){ float k = uX[12].y; if(k <= 0.) return vec3(0.); q = clamp(q, vec2(-1.9*PW, -1.6*PL), vec2(1.9*PW, 1.3*PL)); float u = (PL - q.y)/(2.*PL); return k*PL*vec3(.34*u*u + .15*q.x*q.x/(PW*PW), .30*q.x/(PW*PW), -.34*u/PL); }
float meet(vec3 o, vec3 d, float c, out vec2 q, out vec3 h){ float t = (c - o.z)/d.z; q = o.xy + d.xy*t; h = vec3(0.); if(uX[12].y > 0.) for(int k = 0; k < 5; k++){ h = cup(q); t = mix(t, (c + h.x - o.z)/d.z, .8); q = o.xy + d.xy*t; } return t; }

vec3 sky(vec3 o, vec3 d, float px){
  float e = -d.y; vec3 c = mix(vec3(.020, .043, .112), vec3(.006, .011, .038), smoothstep(-.02, .5, e)) + vec3(.026, .078, .135)*exp(-abs(e)*11.);
  if(e > .012){ float top = uX[13].x - 1500.; vec2 u = o.xz + d.xz*(o.y - top)/e; float f = smoothstep(.012, .11, e), n = fbm(u*.00085 + 3.); c += (vec3(.018, .036, .110)*smoothstep(.42, .80, n) + vec3(.030, .016, .070)*smoothstep(.50, .85, fbm(u*.0016 + 9.)))*f*1.7;
    for(int k = 0; k < 3; k++){ float K = float(k), S = k == 0 ? 560. : k == 1 ? 260. : 130.; vec2 g = floor(u/S), r = vec2(h12(g + 7.3*K), h12(g + 3.1 + 5.7*K)); float thin = k == 0 ? smoothstep(.02, .09, e) : k == 1 ? smoothstep(.05, .20, e) : smoothstep(.12, .42, e); if(h12(g + 9.7 + K) > .72*thin) continue; vec2 at = (g + .18 + .64*r)*S; vec3 s = normalize(vec3(at.x - o.x, top - o.y, at.y - o.z)); float a = length(cross(d, s))/px, big = k == 0 ? 1.5 + 1.1*r.x : k == 1 ? 1.15 : .85, tw = .62 + .38*sin(uX[12].w*(.9 + 2.2*r.y) + 40.*r.x);
      c += (k == 0 ? vec3(.86, .96, 1.) : k == 1 ? vec3(.50, .70, 1.) : vec3(.26, .40, .78))*tw*f*exp(-a*a/(big*big)); if(k == 0 && r.y > .55){ vec2 w = abs(vec2(dot(cross(d, s), vec3(0., 1., 0.)), d.y - s.y))/px; c += vec3(.42, .62, .95)*tw*f*(exp(-w.x*w.x*1.6 - w.y*.34) + exp(-w.y*w.y*1.6 - w.x*.34))*.55; } } }
  return c*uX[13].w;
}

vec3 glints(vec3 o, vec3 d, float r){ vec3 c = vec3(0.); for(int i = 0; i < 7; i++){ vec4 L = uX[16 + i]; if(L.w <= 0.) continue; vec3 w = L.xyz - o; float b = dot(w, d); if(b < 0.) continue; c += (i == 0 ? vec3(1., .05, .07) : SO[i - 1])*L.w*exp(-(dot(w, w) - b*b)/(r*r)); } return c; }

vec3 air(vec3 o, vec3 d, float far){ vec3 c = vec3(0.); for(int i = 0; i < 6; i++){ float g = uX[2*i].w; if(g <= 0.) continue; vec3 w = uX[2*i].xyz - o, v = w - d*clamp(dot(w, d), 0., far); float m = dot(v, v)/(300.*300.); c += SO[i]*g/(1. + m*m); } return c*.055; }
`;

const GLASS_ = `
vec4 pane(int i, vec3 o, vec3 d, float px, out float far){
  far = -1.; vec4 A = uX[2*i], q = uX[2*i + 1], X = uX[35 + i]; float k = uX[12].x; vec3 w = A.xyz - o; float b = dot(w, d), R = mix(PM[i].z, PL*1.3, k) + 24.; if(b < -R || dot(w, w) - b*b > R*R) return vec4(0.);
  vec4 qi = vec4(-q.xyz, q.w); vec3 e = rot(qi, -w), r = rot(qi, d); float s = r.z > 0. ? 1. : -1.; if(abs(r.z) < .004) r.z = .004*s;
  vec2 a; vec3 h; float t = meet(e, r, -s*TH*.5, a, h), c1 = abs(r.z), da = cut(i, a), on = A.w, foot = px*t/c1, f = float(i); vec2 slant = r.xy/c1; vec3 tint = SO[i], c;
  float lit = on*(1. - k) + uX[12].z*k;
  if(da > 0.){
    float de = cut(i, a + slant*TH); if(de > 0. || t < 0.) return vec4(0.); float u = da/(da - de); vec2 z = a + slant*TH*u; far = t + TH*u/c1;
    float g = vn(z*.13 + f*7.), l = vn(vec2(dot(z, vec2(.09, .06)) + f, u*4.)); c = vec3(.07, .20, .27)*(.45 + .9*g)*uX[13].w + vec3(.50, .90, .96)*pow(l, 6.)*(.25 + .75*uX[13].w); c += (tint*.85 + .15)*lit*(.45 + .75*g*g); c = mix(c, vec3(.72, .97, 1.), .7*uX[13].y*smoothstep(X.w, X.w - 90., length(z + PM[i].xy - vec2(640., 340.)))); return vec4(c, 1.);
  }
  if(t <= 0.) return vec4(0.); far = t; float rim = -da; vec3 n = normalize(vec3(-h.yz, 1.))*-s; vec2 v = r.xy/1.5; v /= sqrt(max(1. - dot(v, v), .05)); vec2 z = a + v*TH; float de = cut(i, z), al;
  if(de > 0.){
    float u = rim/(rim + de), g = vn(z*.11 + f*5.); c = vec3(.025, .105, .145)*(.5 + g)*uX[13].w + vec3(.34, .72, .80)*pow(vn(vec2(dot(a, vec2(.08, .055)) + f*3., u*3.)), 7.); c += tint*lit*(.30 + .5*g)*(.6 + .4*u); al = .93;
  } else {
    c = vec3(.004, .010, .020)*uX[13].w; al = .55;
    if(X.y > 0.){ vec2 y = a + PM[i].xy, u = y/vec2(1280., 720.); vec3 m = texture(uPb, u).rgb; if(uX[13].z >= 0.){ float w1 = h12(floor(y/1.6) + uX[13].z*vec2(7.13, 3.77)); m = mix(m, vec3(.36, .47, .80)*(.30 + 1.05*w1*w1), .55); } c = mix(c, m, X.y); al = mix(al, 1., X.y); }
    vec3 pic = tint*.5; if(on > 0.){
      vec2 up = normalize(rot(qi, vec3(0., -1., 0.)).xy + vec2(0., -1e-4)), ri = vec2(-up.y, up.x), y = z + slant*DEEP*(1. - .8*k), u = vec2(dot(y, ri), -dot(y, up))/(vec2(1010., 568.)*mix(1., .40, k)) + .5; u = 1. - abs(1. - mod(u, 2.)); u.y *= .90; float lod = log2(max(px*(t + DEEP)/c1*mix(1.27, 3.2, k), 1.)) + .6*k; u = clamp(u, vec2(.004), vec2(.996));
      vec3 m = textureLod(uPa, (vec2(mod(f, 3.), floor(f/3. + .01)) + u)/vec2(3., 2.), lod).rgb; if(i == 3) m *= vec3(.86, .74, .96); pic = m; float far1 = length(a/vec2(1.5, 1.))/330., open = smoothstep(X.x*1.35, X.x*1.35 - .30, far1), front = open*(1. - smoothstep(X.x*1.35 - .10, X.x*1.35 - .42, far1));
      m = mix(m, tint*.9 + .1, .55*front) + X.z*(tint*.6 + .4)*(1. - .5*far1); c = mix(c, m, open*on*(1. - k)); al = mix(al, 1., open*min(on*1.5, 1.)*(1. - k)); }
    if(k > 0.){
      float u = clamp((PL - a.y)/(2.*PL), 0., 1.2), x = min(abs(a.x)/(PW*max(sin(3.1416*pow(clamp(u, .02, .98), .82)), .08)), 1.3), L = uX[12].z, g = dot(pic, vec3(.30, .50, .20)), vein = .5 + .5*cos(a.x*(.62 - .25*u) + 1.4*sin(u*4. + f)); vec3 m = tint*(.10 + L*(.10 + .95*g*g + .42*g)) + pic*.16*L + tint*L*(.60*exp(-u*3.4) + .20*x*x*x) + L*vec3(.26, .28, .26)*exp(-u*7.); m *= (.90 + .10*vein)*(i == 5 ? .80 : i == 3 ? .74 : 1.); c = mix(c, m, k); al = mix(al, .62 + .22*L*smoothstep(.0, .5, g) + .14*x*x, k); }
  }

  float cs = clamp(dot(n, -r), 0., 1.), F = .045 + .90*pow(1. - cs, 5.); vec3 N = rot(q, n), M = reflect(d, N), P = o + d*t; vec3 m = (M.y < 0. ? sky(P, M, px*2.5) : vec3(.010, .024, .055)*uX[13].w) + glints(P, M, 26.)*3.; c = c*(1. - F) + m*F*1.6;
  float bev = smoothstep(mix(5.5, 2.6, k), 0., rim), g = vn(a*.17 + f*13.); c += bev*(vec3(.16, .34, .42)*g*g*uX[13].w + tint*lit*(.20 + .55*g)); c = mix(c, vec3(.80, .98, 1.), uX[13].y*smoothstep(3.6, .4, rim)*smoothstep(X.w, X.w - 90., length(a + PM[i].xy - vec2(640., 340.)))); return vec4(c*al, al);
}
`,
  WATER_ = `

vec3 along(vec3 c, vec3 o, vec3 d, float px, float end, inout float hides){
  float T[6]; vec4 C[6]; for(int i = 0; i < 6; i++){ C[i] = pane(i, o, d, px, T[i]); if(T[i] > end) T[i] = -1.; }
  for(int k = 0; k < 6; k++){ int j = -1; float m = 0.; for(int i = 0; i < 6; i++) if(T[i] > m){ m = T[i]; j = i; } if(j < 0) break; c = c*(1. - C[j].a) + C[j].rgb; hides = hides + (1. - hides)*C[j].a; T[j] = -1.; } return c;
}
vec2 slope(vec2 u, float t){
  float c = uX[12].w, f = exp(-t/1500.); vec2 s = vec2(0.), a = u*.0080 + vec2(c*.09, -c*.06), b = u*.034 + vec2(-c*.17, c*.12), g = u*.11 + vec2(c*.3, c*.22); const float H = .3; const vec2 X = vec2(H, 0.), Y = vec2(0., H);
  s += (vec2(vn(a + X), vn(a + Y)) - vn(a))/H*.026*(.35 + .65*f) + (vec2(vn(b + X), vn(b + Y)) - vn(b))/H*.024*f*f + (vec2(vn(g + X), vn(g + Y)) - vn(g))/H*.010*f*f*f;
  for(int i = 0; i < 12; i++){ vec4 R = uX[23 + i]; if(R.w <= 0.) continue; vec2 v = u - R.xy; float l = length(v), x = l - 8. - 170.*R.z, w = 14. + 46.*R.z; if(abs(x) > 3.*w) continue; s += v/max(l, 1.)*cos(x*(.20 - .06*min(R.z, 1.5)))*exp(-x*x/(w*w))*R.w; }
  return s*uX[15].y;
}
vec4 draw(vec2 q){
  vec3 o = uEye, d = normalize((uWm*vec4(q, 0., 1.)).xyz - o), c; float px = uX[15].x, mode = uX[14].x, zg = uX[14].y, tw = d.y > 1e-5 ? (uX[13].x - o.y)/d.y : 1e9, al = 1., none = 0.; bool wet = tw < 40000.;
  if(wet){
    vec3 P = o + d*tw; if(mode > 1.5 && P.z < zg) al = 0.; else if(mode > .5 && mode < 1.5 && P.z > zg) return vec4(0.);
    vec2 s = slope(P.xz, tw); vec3 N = normalize(vec3(-s.x, -1., -s.y)), M = reflect(d, N); M.y = -abs(M.y) - 1e-4; float F = mix(.30, 1., pow(1. - clamp(dot(N, -d), 0., 1.), 2.2)); vec3 m = sky(P, M, px*1.3) + air(P, M, 6000.) + glints(P, M, uX[15].z);
    if(mode > 1.5 && M.z < -1e-3){ vec3 h = P + M*((zg - P.z)/M.z), w = h - o, R = normalize(uWm[0].xyz), D = normalize(uWm[1].xyz), Z = normalize(uWm[2].xyz); float far = -dot(w, Z); vec2 at = vec2(dot(w, R), dot(w, D))/(far*px); vec2 u = vec2(.5 + at.x/1280., .5 - at.y/720.); float in_ = smoothstep(-900., -620., h.y); if(far > 1.) m = mix(m, textureLod(uBack, clamp(u, .002, .998), 1.4).rgb*1.05, in_); }
    if(uX[14].z > 0.){ vec3 w = vec3(640., uX[14].w, zg) - P; float b = dot(w, M); if(b > 0.) m += vec3(.75, .86, 1.)*uX[14].z*exp(-(dot(w, w) - b*b)/(150.*150.)); }
    m = along(m, P, M, px*1.5, 1e8, none); c = vec3(.003, .008, .021)*uX[13].w + m*F*vec3(.86, .94, 1.); c = mix(c, (vec3(.020, .043, .112) + vec3(.026, .078, .135))*uX[13].w, 1. - exp(-tw/9000.));
  } else { if(mode > 1.5) al = 0.; c = al > 0. ? sky(o, d, px) : vec3(0.); }
  if(al > 0.) c += air(o, d, wet ? tw : 6000.); c *= al; if(mode < .5 || mode > 1.5) c = along(c, o, d, px, wet && al > 0. ? tw : wet ? tw : 1e8, al); return vec4(c, al);
}`;

export const GLASS = LIB + GLASS_;
const RAD = Math.PI / 180,
  DOWN = { x: -820, y: -500, w: 1640, h: 1000, px: 0, py: 0 };

export function aim(c, { eye, yaw = 0, pitch = 0, roll = 0, fov = 26, focus = 1559.3 }) {
  const y = yaw * RAD,
    p = pitch * RAD,
    o = [Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p)];
  return Object.assign(c, {
    x: eye[0] - o[0] * focus,
    y: eye[1] - o[1] * focus,
    z: eye[2] - o[2] * focus,
    yaw,
    pitch,
    roll,
    fov,
    zoom: 360 / Math.tan((fov / 2) * RAD) / focus,
  });
}

export function axes(c) {
  const s = Math.sin,
    k = Math.cos,
    y = c.yaw * RAD,
    p = c.pitch * RAD,
    q = c.roll * RAD,
    a = [k(y), 0, -s(y)],
    b = [s(y) * s(p), k(p), k(y) * s(p)];
  return {
    r: a.map((v, i) => v * k(q) + b[i] * s(q)),
    d: a.map((v, i) => -v * s(q) + b[i] * k(q)),
    o: [s(y) * k(p), -s(p), k(y) * k(p)],
  };
}

export async function lake(S, { behind = 1, before = 30 } = {}) {
  const [worlds, kept] = await Promise.all([S.image('assets/calm/worlds.jpg'), S.image('assets/calm/last.webp')]),
    rig = { mat: true, _m: new Array(16).fill(0) },
    make = (order) => {
      const p = S.add({
        frag: LIB + GLASS_ + WATER_,
        many: 41,
        ...DOWN,
        order,
        vis: false,
        texs: [worlds, kept],
        parent: rig,
        back: order === before,
      });
      p.more = new Float32Array(41 * 4);
      return p;
    },
    far = make(behind),
    near = make(before);
  let split = false;
  return {
    all: [far, near],
    set({
      panes,
      petals = {},
      clock = 0,
      water = 560,
      crack = 0,
      tick = -1,
      night = 1,
      him = null,
      moves = 1,
      wide = 22,
      thick = THICK,
      lights = [],
      rings = [],
    }) {
      const M = far.more;
      M.fill(0);
      panes.forEach((p, i) => {
        M.set([...p.at, p.on || 0, ...p.q], 8 * i);
        M.set([p.open || 0, p.old || 0, p.white || 0, p.run ?? 2000], 4 * (35 + i));
      });
      M.set(
        [
          petals.k || 0,
          petals.bent || 0,
          petals.light || 0,
          clock,
          water,
          crack,
          tick,
          night,
          0,
          him ? him.z : 0,
          him ? him.light : 0,
          him ? him.y : 0,
          0,
          moves,
          wide,
          thick,
        ],
        48,
      );
      lights.slice(0, 7).forEach((l, i) => M.set(l, 4 * (16 + i)));
      rings.slice(-12).forEach((r, i) => M.set(r, 4 * (23 + i)));
      near.more.set(M);
      split = !!him;
      far.more[56] = split ? 1 : 0;
      near.more[56] = 2;
    },
    show(c) {
      const { r, d, o } = axes(c),
        k = 1 / c.zoom,
        m = [...r.map((v) => v * k), 0, ...d.map((v) => v * k), 0, ...o.map((v) => v * k), 0, c.x, c.y, c.z, 1];
      for (let i = 0; i < 16; i++) rig._m[i] = m[i];
      far.more[60] = near.more[60] = Math.tan((c.fov / 2) * RAD) / 360;
      far.vis = true;
      near.vis = split;
    },
    hide() {
      far.vis = near.vis = false;
    },
  };
}
