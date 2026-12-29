import { swarm, table } from '../engine/swarm.js';

export const GROUND = [640, 378, 362];

export const KIND = {
  heart: 1,
  flame: 2,
  egg: 3,
  pan: 4,
  ball: 5,
  block: 6,
  stick: 7,
  ring: 8,
  cook: 9,
  hat: 10,
  vine: 11,
  trap: 12,
  button: 13,
  puff: 15,
  fat: 16,
};

const HELP = `
#define T(k, r) texelFetch(uPa, ivec2(k, r), 0)
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec4 back(vec4 q){ return vec4(-q.xyz, q.w); }
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
vec3 shown(vec3 c){ return pow(max(c, 0.), vec3(1./2.2)); }
float h13(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
float n3(vec3 x){ vec3 i = floor(x), f = x - i; f = f*f*(3. - 2.*f); const vec2 e = vec2(0., 1.);
  return mix(mix(mix(h13(i), h13(i + e.yxx), f.x), mix(h13(i + e.xyx), h13(i + e.yyx), f.x), f.y), mix(mix(h13(i + e.xxy), h13(i + e.yxy), f.x), mix(h13(i + e.xyy), h13(i + e.yyy), f.x), f.y), f.z); }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.)/k; return min(a, b) - h*h*k*.25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
float box3(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float seg2(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, e = b - a; return length(q - e*clamp(dot(q, e)/dot(e, e), 0., 1.)); }
float stick3(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 q = p - a, e = b - a; float h = clamp(dot(q, e)/dot(e, e), 0., 1.); return length(q - e*h) - mix(ra, rb, h); }
float egg3(vec3 p, vec3 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k0*(k0 - 1.)/max(k1, 1e-5); }
float heart2(vec2 p){ p.x = abs(p.x); if(p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355; vec2 a = p - vec2(0., 1.), b = p - .5*max(p.x + p.y, 0.); return sqrt(min(dot(a, a), dot(b, b)))*sign(p.x - p.y); }

float cone3(vec3 p, vec3 a, vec3 b, float r1, float r2){ vec3 ba = b - a; float l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr*rr, il2 = 1./l2; vec3 pa = p - a; float y = dot(pa, ba), z = y - l2; vec3 x = pa*l2 - ba*y; float x2 = dot(x, x), y2 = y*y*l2, z2 = z*z*l2, k = sign(rr)*rr*rr*x2; if(sign(z)*a2*z2 > k) return sqrt(x2 + z2)*il2 - r2; if(sign(y)*a2*y2 < k) return sqrt(x2 + y2)*il2 - r1; return (sqrt(x2*a2*il2) + y*rr)*il2 - r1; }

float prints(vec2 u, float s){ vec2 c = floor(u/24. + s), f = u/24. + s - c - .5; float r = h12(c + 3.7), a = 6.283*h12(c + 9.1), m = smoothstep(.62, .20, length(f))*step(.30, r); if(m <= 0.) return 0.; f = mat2(cos(a), sin(a), -sin(a), cos(a))*f; f.y -= .16; float d = length(f*vec2(1., .60)) + .045*vn(u*.21 + s); return sin(d*92.)*m; }
`;

const SHAPES = `
int gKind; vec4 gA, gB, gC; float gM, gS;
void take(inout float d, float e, float m){ if(e < d){ d = e; gM = m; } }

float heart(vec3 p){
  float w = gA.x, k = w*1.657, sq = gA.z, r = gA.y*.5; p.x -= gA.w*clamp(-p.y/w, -.2, 1.); p.y /= 1. - .42*sq; p.x /= 1. + .30*sq; vec2 u = vec2(p.x, -p.y)/k + vec2(0., .552); float d2 = heart2(u)*k + r, z = p.z*mix(1., .70, smoothstep(1.05, 0., length(p.xy + vec2(0., w*.22))/w)), d = ((d2 > 0. ? length(vec2(d2, z)) : abs(z)) - r)*.80; gM = 0.;
  if(gB.x > 0.) d = smin(d, egg3(p - vec3(0., w*.95, 0.), vec3(w*(.16 + .62*gB.x), 1.6, r*(.35 + .9*gB.x))), 2.5 + 3.*gB.x);
  if(gB.y > 0.){ vec3 q = p - vec3(w*.80, -w*.42, 2.); float a = atan(q.y, q.x), e = length(q) - w*(.62*gB.y)*(1. + .10*abs(sin(a*5.))); d = smax(d, -e, 1.6); }
  return d;
}

float flame(vec3 p){
  float r = gA.x, h = gA.y, b = gA.z, y = clamp(-p.y/h, -.3, 1.); vec3 q = p; q.x -= b*y*y*h*.42 - b*.10*h*y + sin(y*5.2 + gS*2.)*r*.10*y; q.y /= 1. - .4*gB.x;
  float d = cone3(q, vec3(0.), vec3(0., -h, 0.), r, r*.10); gM = 0.; float lick = cone3(q, vec3(r*.55, -r*.3, -r*.2), vec3(r*(.95 + .2*sin(gS*3.)), -h*.52, -r*.1), r*.46, r*.07); d = smin(d, lick, r*.35);
  vec2 e = vec2(q.x/(r*gA.w), (q.y + r*.28)/(r*.72)); float slit = (length(e) - 1.)*r*gA.w*.8; if(q.z > 0.){ d = smax(d, -max(slit, -(q.z - r*.55)), 1.); if(slit < .6 && d < 2.) gM = 2.; } return d*.86;
}

float egg(vec3 p){
  float R = gA.x, a = atan(p.y, p.x), l = length(p.xy), w = R*(1. + .11*sin(3.*a + gS*1.7) + .06*sin(5.*a - gS*2.3) + .03*sin(9.*a + gS)); p.z += gA.w*(l/R)*(l/R); float d2 = l - w, th = gA.y, d = length(vec2(max(d2 + th, 0.), p.z*(d2 > -th ? 1. : .9))) - th; gM = 0.;
  d = smin(d, egg3(p - vec3(0., 0., .2), vec3(w*.62, w*.60, th*1.7)), 3.); float y = egg3(p - vec3(R*.05, -R*.03, th*.75), vec3(R*.40, R*.40, gA.z)); if(y < d + .25) gM = 1.; return smin(d, y, 1.2)*.75;
}

float pan(vec3 p){
  float R = gA.x, D = gA.y, L = gA.z; vec2 q = vec2(length(p.xy), p.z), a = vec2(0.), b = vec2(R*.80, 0.), c = vec2(R, D); float in_ = 0., d = min(seg2(q, a, b), seg2(q, b, c)) - 2.1; d = smin(d, length(q - c) - 3., 2.5); gM = gA.w > .5 && (q.y < -.2 || (q.x - R*.80)*D - q.y*(R*.20) > 0.) ? 5. : 4.;
  vec3 h = p - vec3(R + L*.5, 0., D*.80); float u = clamp(h.x/L + .5, 0., 1.), wide = mix(R*.105, R*.155, smoothstep(.15, 1., u)); float e = box3(h, vec3(L*.5 + 2., wide, 3.2 + 1.2*u), 2.8); e = smax(e, -(length(h.xy - vec2(L*.5 - R*.13, 0.)) - R*.062), 1.2); float d0 = d; d = smin(d, e, 6.); if(e < d0) gM = 4.; return d*.92;
}
float ball(vec3 p){ gM = gA.w; float d = egg3(p, gA.xyz); if(gB.x > 0.) d = smax(d, p.y - gB.x*gA.y, 1.5); return d*.9; }
float block(vec3 p){ gM = 0.; return box3(p, gA.xyz, gA.w); }
float stick(vec3 p){ gM = 0.; vec3 e = vec3(gA.x*.5, 0., 0.); p.y -= gA.w*(1. - pow(p.x/max(e.x, .1), 2.)); return stick3(p, -e, e, gA.y, gA.z)*.9; }
float ring(vec3 p){ gM = 0.; return length(vec2(length(p.xy) - gA.x, p.z)) - gA.y; }
vec2 bend2(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x + s*p.y, -s*p.x + c*p.y); }

float cook(vec3 p0){ vec3 p = p0/gC.x;
  float melt = gB.w; if(melt > 0.){ float y = clamp((p.y + 60.)/110., 0., 1.), run = melt*(14. + 42.*n3(vec3(p.x*.062, 3.7, 3.)) + 10.*n3(vec3(p.x*.21, 8.1, 3.)))*y*(.4 + .6*y); p.y -= run; p.x /= 1. + .5*melt*y; p.z /= 1. + .3*melt; }
  float a = atan(p.y, p.x) + .5236, k = 1.0472, n = floor(a/k + .5), b = n*k - .5236; vec2 u = bend2(p.xy, b); float w = h12(vec2(n, 3.1)), droop = melt*(.35 + .5*w); vec3 q = vec3(u.x - 42. + 3.*w, u.y, p.z + 8. - .0042*(u.x - 24.)*(u.x - 24.)*(1. - droop*4.) - .010*u.y*u.y - 2.*w);
  float d = 1e5; take(d, egg3(q, vec3(23.5, 21.5 - 1.5*w, 5.6))*.80, 1.); float groove = (abs(q.y) - .9)*.8; if(q.z > 0. && d < 3.) d += .7*smoothstep(1.4, 0., abs(q.y))*smoothstep(-18., 6., -q.x);
  float f = egg3(p - vec3(0., 0., 2.), vec3(32., 30., 14.))*.9; f = smin(f, egg3(p - vec3(0., 13., 8.), vec3(15., 10., 8.)), 9.); take(d, f, 0.);
  if(p.z > 0. && f < 4.){
    float open = gA.x, evil = gA.y; vec2 e = vec2(abs(p.x) - 11.5, p.y + 7.); if(evil > 0.) e = bend2(e, .22*evil); vec2 s2 = vec2(4.6 + 2.2*evil, 9.2*max(gA.w, .10)); float el = (length(e/s2) - 1.)*min(s2.x, s2.y); if(evil > .5) el = max(el, -(e.y + 5. + e.x*.62));
    vec2 look = vec2((p.x > 0. ? 1. : -1.)*gB.x*2.2, gB.y*3.4); float pu = length(e - look*vec2(p.x > 0. ? 1. : -1., 1.)*vec2(1., 1.)) - 1.7; if(el < .5){ d = max(d, -max(el, -(p.z - 12.4)))*1.; gM = d > f - .2 && el < .1 ? 2. : gM; if(gA.w > .3 && (evil > .3 ? pu < 0. : length(e - vec2(-1.2, -4.6)) < 1.5)) gM = 3.; }
    float cur = gA.z, W = 13. + 8.*evil + 3.*open, mx = p.x/W, y0 = 11. - cur*4.*(1. - mx*mx)*-1. - 2.*evil, low = y0 + (2.2 + 15.*open)*sqrt(max(0., 1. - mx*mx)), up = y0 - 1.; if(abs(mx) < 1.){ float mo = max(p.y - low, up - p.y); if(mo < 0.){ d = max(d, p.z - 13.5 - (open > .2 ? -3. : 0.)); gM = 2.; if(open > .12){ float t = abs(fract(p.x/(5. - evil) + .5) - .5)*2., len = mix(2.6, 5.2, evil)*(evil > .4 ? 1. - t : 1.); if(p.y - up < len || (evil > .4 && low - p.y < len)) gM = 3.; else if(p.y > mix(y0, low, .62)) gM = 6.; } } }
  }

  vec3 h = p - vec3(1., -27., -1.); h.xy = bend2(h.xy, gB.z); h.y += 14.; float band = smax(length(h.xz*vec2(1., 1.15)) - 20.5, abs(h.y) - 11., 3.); float puff = 1e5; for(int i = 0; i < 5; i++){ float g = float(i)*1.2566 + .4; puff = smin(puff, length((h - vec3(17.*cos(g), -22. - 3.*sin(g*2.), 13.*sin(g)))*vec3(1., 1.12, 1.)) - 15.5, 5.); } puff = smin(puff, length(h - vec3(0., -30., 0.)) - 17., 7.); take(d, smin(band, puff, 2.5)*.9, 3.);
  return d*.82*gC.x;
}

float vine(vec3 p){ gM = 0.; vec3 A = gA.xyz, C = gB.xyz; vec3 a = -A, b = 2.*A, c = A, d0 = vec3(0.); float best = 1e5; vec3 P0 = A, P1 = vec3(0.), P2 = C, last = P0; for(int i = 1; i <= 7; i++){ float t = float(i)/7.; vec3 X = mix(mix(P0, P1, t), mix(P1, P2, t), t); vec3 q = p - last, e = X - last; float h = clamp(dot(q, e)/dot(e, e), 0., 1.); best = min(best, length(q - e*h) - mix(gA.w, gB.w, t - (1. - h)/7.)); last = X; } return best*.9; }

float trap(vec3 p){
  float R = gA.x, f = gA.y*1.42, side = p.y < 0. ? -1. : 1.; vec3 q = vec3(p.x, abs(p.y), p.z); q.yz = bend2(q.yz, f); float a = atan(q.y, q.x), l = length(q.xy), w = R*(1. + .06*sin(3.*a + gS*1.7 + side) + .03*sin(7.*a)); float th = gA.w, d = length(vec2(max(max(l - w, -q.y - 1.) + th, 0.), q.z)) - th; gM = q.z > th*.35 && l < w*.80 && gA.y > .12 ? 6. : 0.;
  float yolk = egg3(q - vec3(0., 0., th*.6), vec3(R*.42, R*.42, 5.5*(1. - .5*gA.y))); if(gA.y < .5){ if(yolk < d + .2) gM = 1.; d = smin(d, yolk, 1.2); }
  if(gA.z > .5){ float n = 9., k = 3.14159/n, i = clamp(floor(a/k), 0., n - 1.), b = (i + .5)*k; vec2 u = bend2(q.xy, b); float len = gA.z*(.75 + .5*h12(vec2(i, side + 2.))); float t = cone3(vec3(u, q.z), vec3(R*.90, 0., 0.), vec3(R*.98, 0., len), 2.7, .35); take(d, t, 3.); }
  return d*.78;
}

float button(vec3 p){ gM = 4.; return box3(p, gA.xyz, 2.4); }

float puff(vec3 p){ float d = 1e5, R = gA.x; for(int i = 0; i < 5; i++){ vec3 h = vec3(h12(vec2(float(i), gS)), h12(vec2(float(i) + 7., gS)), h12(vec2(float(i) + 13., gS))) - .5; d = smin(d, length(p - h*R*(1.1 + gA.y)) - R*(.62 - .22*gA.y), R*.3); } gM = 3.; return (d + 1.6*n3(p*1.1 + gS*3.) + .9*n3(p*2.7) - 1.2)*.7; }

float fat(vec3 p){ gM = 0.; float d = max(p.z - gA.y - .5*(n3(vec3(p.xy*.16, gS*9.)) - .5), length(p.xy) - gA.x); d = max(d, .4 - p.z); if(p.z > gA.y - 4. && gA.z > 0.){ vec2 c = floor(p.xy/6.); for(int i = 0; i < 9; i++){ vec2 q = c + vec2(i % 3, i / 3) - 1.; float r = h12(q + gS*17.3), r2 = h12(q*1.7 + gS*5.1 + 9.), R = 6.*(.12 + .40*r2)*gA.z*step(.40, r); if(R > .3) d = smin(d, length(p - vec3((q + .5)*6. + 2.*vec2(r - .5, r2 - .5), gA.y - R*.35)) - R, 1.1); } } return d*.8; }
`;

const LIGHT = `
#define S(k, r) texelFetch(uPb, ivec2(k, r), 0)
float shaded(vec3 p, vec3 n, vec3 l, float own, float in_, out float near){
  float s = 1., k = uX[8].w; near = 1.; int N = int(uX[12].x + .5);
  for(int i = 0; i < N; i++){
    vec4 A = S(i, 0), B = S(i, 1); float kind = floor(B.w/1000.), who = B.w - kind*1000.; if(abs(who - own) < .5 || abs(who - in_) < .5) continue; vec3 o = A.xyz - p; float w = 1.;
    if(kind < .5){ float b = dot(o, l), c = dot(o, o); if(b > 0.) w = smoothstep(-.35, .75, (sqrt(max(c - b*b, 0.)) - A.w)*k/b + .10); float q = sqrt(c); near *= 1. - .85*clamp(dot(n, o)/q*.5 + .5, 0., 1.)*min(1., A.w*A.w/c); }
    else if(kind < 1.5){ vec3 e = B.xyz - A.xyz, q = p - A.xyz; float a = dot(q, l), b = dot(l, e), c = dot(e, e), f = dot(q, e); vec2 h = vec2(b*f - a*c, f - a*b)/max(c - b*b, 1e-3); h.x = max(h.x, .01); h.y = clamp(h.y, 0., 1.); w = smoothstep(-.35, .75, (length(A.xyz + e*h.y - p - l*h.x) - A.w)*k/h.x + .10); }
    else { float b = dot(l, B.xyz), h = dot(o, B.xyz)/(abs(b) < .02 ? .02 : b); if(h > 0.) w = smoothstep(-1., 1., (length(p + l*h - A.xyz) - A.w)*k/(h + 3.)); float q = length(o); near *= 1. - .55*clamp(dot(n, o)/q*.5 + .5, 0., 1.)*min(1., .5*A.w*A.w/(q*q)); }
    s = min(s, w);
  } return s; }

float pool(vec3 at){ float r = length(vec2(at.x -${GROUND[0] - 40}., (at.z - ${GROUND[2] - 40}.)*.8 + (at.y - ${GROUND[1]}.)*.55)); return mix(1., smoothstep(620., 120., r), uX[9].w); }
vec3 waxy(vec3 base, vec3 at, vec3 n, vec3 v, float dull, float lit, float ao){ lit *= pool(at);
  vec3 l = uX[8].xyz, h = normalize(l + v); float nl = dot(n, l), a = max(nl + .28, 0.)/1.28, up = .5 - .5*n.y; vec3 warm = pow(vec3(a), mix(vec3(1.), vec3(.72, 1.12, 1.30), .7)), o = base*(uX[9].rgb*warm*mix(.10, 1., lit)*mix(.10, 1., lit) + mix(uX[11].rgb, uX[10].rgb, up)*ao);
  float g = mix(46., 9., dull), f = pow(1. - max(dot(n, v), 0.), 4.); o += uX[9].rgb*lit*(pow(max(dot(n, h), 0.), g)*mix(.34, .05, dull)*step(0., nl)) + uX[10].rgb*f*mix(.55, .22, dull)*ao;
  for(int i = 0; i < 4; i++){ vec3 e = uX[i].xyz - at; float d2 = dot(e, e), R = uX[i].w; e *= inversesqrt(d2); float w = max(dot(n, e) + .30, 0.)/1.30, q = R*R/(R*R + d2); o += uX[4 + i].rgb*q*q*(base*w + pow(max(dot(n, normalize(e + v)), 0.), g)*mix(.22, .03, dull))*mix(.4, 1., ao); } return o; }

vec3 hard(vec3 base, vec3 at, vec3 n, vec3 v, float rough, float glass, float lit, float ao){ lit *= pool(at);
  vec3 l = uX[8].xyz, r = reflect(-v, n); float nl = max(dot(n, l), 0.), s = smoothstep(mix(.93, .45, rough), mix(.985, 1.05, rough), dot(r, l)), f = mix(.045, .24, 1. - glass) + .75*pow(1. - max(dot(n, v), 0.), 5.); vec3 o = base*(uX[9].rgb*nl*lit + mix(uX[11].rgb, uX[10].rgb, .5 - .5*n.y)*ao);
  o += f*(uX[9].rgb*s*mix(2.6, .75, rough)*lit + mix(uX[11].rgb*.8, uX[10].rgb*1.5, smoothstep(-.4, .7, -r.y))*ao); for(int i = 0; i < 4; i++){ vec3 e = uX[i].xyz - at; float d2 = dot(e, e), R = uX[i].w; e *= inversesqrt(d2); float q = R*R/(R*R + d2); o += uX[4 + i].rgb*q*q*(base*max(dot(n, e), 0.) + f*1.6*pow(max(dot(r, e), 0.), mix(60., 7., rough)))*ao; } return o; }
`;

const PIECE = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Z = T(k, 1); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return;
  int b = 1 << gl_VertexID; N = (vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0)*2. - 1.)*Z.xyz; P = A.xyz + rot(T(k, 2), N); C = vec4(1.);
}`;
const MAP = `
float map(vec3 p){ return gKind == 1 ? heart(p) : gKind == 2 ? flame(p) : gKind == 3 ? egg(p) : gKind == 4 ? pan(p) : gKind == 5 ? ball(p) : gKind == 6 ? block(p) : gKind == 7 ? stick(p) : gKind == 8 ? ring(p) : gKind == 9 ? cook(p) : gKind == 11 ? vine(p) : gKind == 12 ? trap(p) : gKind == 13 ? button(p) : gKind == 16 ? fat(p) : puff(p); }
float gDent;
float skin(vec3 p){ float d = map(p); if(d < 3. && gM < 3.5) d -= gDent*((n3(p*.13 + gS*7.) - .5) + .30*(n3(p*.47 + gS*3.) - .5)); return d; }
float selfshade(vec3 p, vec3 l){ float s = 1., t = 1.6; for(int i = 0; i < 14; i++){ float d = map(p + l*t); s = min(s, d*4.5/t + .10); t += clamp(d, .9, 9.); if(s < .02 || t > 100.) break; } return smoothstep(0., 1., s); }
`;
const SHADE = `vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Z = T(k, 1), Q = T(k, 2), U = T(k, 5), V = T(k, 6), W = T(k, 7); gKind = int(A.w + .5); gA = T(k, 3); gB = T(k, 4); gC = T(k, 8); gS = Z.w; gDent = (gKind == 1 ? .050 : gKind == 3 ? .06 : gKind == 9 ? .034 : .085)*pow(max(Z.x, Z.y), .72);
  vec3 e = abs(N)/Z.xyz, f = vec3(0.), o = rot(back(Q), uEye - A.xyz), d = normalize(rot(back(Q), P - uEye)); if(e.z >= e.x && e.z >= e.y) f.z = sign(N.z); else if(e.x >= e.y) f.x = sign(N.x); else f.y = sign(N.y); if(dot(f, d) <= 0.) discard;
  vec3 m = 1./d, n0 = m*o, kk = abs(m)*Z.xyz; float t = max(max(max(-n0.x - kk.x, -n0.y - kk.y), -n0.z - kk.z), 0.), t1 = min(min(-n0.x + kk.x, -n0.y + kk.y), -n0.z + kk.z), D = 1.; bool met = false;
  for(int i = 0; i < 72; i++){ D = skin(o + d*t); if(D < .035){ met = true; break; } t += D*.92; if(t > t1) break; } if(!met) discard;
  vec3 q = o + d*t, w = A.xyz + rot(Q, q); const vec2 h = vec2(1., -1.)*.28; vec3 n = normalize(h.xyy*skin(q + h.xyy) + h.yyx*skin(q + h.yyx) + h.yxy*skin(q + h.yxy) + h.xxx*skin(q + h.xxx)); map(q); float mat = gM;
  float ao = clamp(1. - .5*max(0., 2.5 - map(q + n*2.5))/2.5 - .5*max(0., 8. - map(q + n*8.))/8., 0., 1.), own = selfshade(q + n*(.5 + .75*gDent), rot(back(Q), uX[8].xyz));

  if(mat < 3.5 && uV0.x > 0.){ vec3 a = abs(n); vec2 u = a.z > max(a.x, a.y) ? q.xy : a.x > a.y ? q.zy : q.xz; float s = gS*1.7, p0 = prints(u, s); vec2 g = vec2(prints(u + vec2(.4, 0.), s) - p0, prints(u + vec2(0., .4), s) - p0)*2.5; vec3 G = a.z > max(a.x, a.y) ? vec3(g, 0.) : a.x > a.y ? vec3(0., g.y, g.x) : vec3(g.x, 0., g.y); n = normalize(n - uV0.x*(G - n*dot(G, n))); }
  vec3 wn = rot(Q, n), v = normalize(uEye - w), base = U.rgb; float near, lit = shaded(w, wn, uX[8].xyz, id, gC.y - 1., near)*own, high = uX[12].z - w.y; ao *= near*mix(1., mix(.25, 1., smoothstep(-2., 30., high)), .5 + .5*wn.y);
  float knead = V.w*smoothstep(.44, .60, n3(q*vec3(.16, .07, .16) + n3(q*.11 + gS)*1.6 + gS*5.));
  if(gKind == 2){ float y = clamp(-q.y/gA.y, -.3, 1.), rim = 1. - abs(n.z); if(mat < 1.5){ base = mix(U.rgb, V.rgb, smoothstep(-.02, .46, y + .62*rim - .16 + .30*(n3(q*vec3(.30, .10, .30) + gS*5.) - .5))); base = mix(base, W.rgb, smoothstep(.42, .92, y + .30*rim*y + .22*n3(q*.22 + gS*9.))); } else base = vec3(.075, .008, .004); }
  else if(mat < .5) base = mix(U.rgb, V.rgb, knead); else if(mat < 1.5) base = V.rgb; else if(mat < 2.5) base = gKind == 2 ? vec3(.075, .008, .004) : vec3(.012, .010, .010); else if(mat < 3.5) base = vec3(.80, .78, .72); else if(mat > 5.5 && mat < 6.5) base = W.rgb;
  if(gKind == 13 && abs(n.z) > .7){ vec2 u = q.xy/gA.xy*.5 + .5; if(q.z < 0.) u.x = 1. - u.x; vec4 b = texelFetch(uPc, ivec2(gB.xy + floor(clamp(u, 0., .9999)*gB.zw)), 0); if(b.a > .5 && max(b.r, b.g) > .25){ base = lin(b.rgb)*1.25; mat = 0.; } }
  vec3 c; if(mat > 3.5 && mat < 4.5){ float r = n3(q*.35), r2 = n3(q*vec3(1.3, .4, 1.3) + 9.); c = hard(mix(vec3(.030, .028, .027), vec3(.095, .050, .026), .55*smoothstep(.45, .85, r)), w, normalize(wn + .10*(r2 - .5)), v, .40 + .35*r2, 0., lit, ao); }
  else if(mat > 6.5) c = hard(vec3(.30, .29, .27), w, normalize(wn + .03*(n3(q*.5) - .5)), v, .16, 0., lit, ao)*1.5;
  else if(mat > 4.5 && mat < 5.5){ float r = smoothstep(.80, .84, n3(q*.62 + 3.)); c = hard(mix(vec3(.010, .26, .075), vec3(.62, .74, .60), .75*r), w, wn, v, .10, 1., lit, ao); }
  else c = waxy(base*(.94 + .12*n3(q*1.7)), w, wn, v, mat > 1.5 && mat < 2.5 ? .05 : U.w, lit, ao);
  if(gKind == 16 && gA.w > 0.){ vec2 g = floor(gl_FragCoord.xy*1280./uRes.x/2.4); float s = h12(g + floor(uX[12].y*30.)*17.); vec3 e = shown(c); float l = dot(e, vec3(.3, .55, .15)); c = lin(mix(e, vec3(.90, .96, 1.)*(.05 + .80*step(.48, s))*mix(1., .35 + 1.5*l, .75*gB.x), gA.w)); }
  c = mix(c, vec3(1.), T(k, 7).w); vec4 z = uVP*vec4(w, 1.); gl_FragDepth = z.z/z.w*.5 + .5; return vec4(shown(c), 1.);
}`;

const ROOM = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ P = uEye + (uX[15].xyz + uX[13].xyz*(a.x*2. - 1.)*uX[13].w + uX[14].xyz*a.y*uX[14].w)*900.; N = vec3(0.); C = vec4(1.); }`;
const KITCHEN = `
const vec3 GROUND = vec3(${GROUND.join('., ')}.); const vec4 WINDOW = vec4(228., -232., 58., 62.);
void put(inout vec2 r, float d, float m){ if(d < r.x) r = vec2(d, m); }

float runs(float x){ return .30 + .95*n3(vec3(x*.026, 4., 1.)) + .32*n3(vec3(x*.095, 9., 2.)); }
vec2 room(vec3 k){
  vec2 r = vec2(1e5, 0.); float wz = k.z + 262., soft = uV1.z, col = 0., T = -1e5; if(soft > 0.){ col = runs(k.x); k.y -= uV1.w*(.60 + .75*n3(vec3(k.x*.013, k.z*.011, 5.))); k.x += soft*7.*(n3(vec3(k.y*.03, k.z*.03, 2.)) - .5); T = uV1.x + 110.*(n3(vec3(k.x*.016, 2., 7.)) - .5) + 34.*(n3(vec3(k.x*.07, 5., 3.)) - .5); }
  if(wz < 60.){ vec2 b = vec2(60., 26.), u = k.xy - vec2(0., uV1.y*col); float row = floor(u.y/b.y); u.x += b.x*.5*mod(row, 2.) + 9.*h12(vec2(row, 3.)); vec2 c = floor(u/b), f = (fract(u/b) - .5)*b; float h = h12(c + 7.3), a = (h12(c + 1.7) - .5)*.07; f = mat2(cos(a), sin(a), -sin(a), cos(a))*f; float up = mix(4. + 3.5*h, 3.4, soft); put(r, box3(vec3(f, wz - 1.), vec3(b*.5 - vec2(1.9, 1.7)*(1. - .7*soft), up), 3.6)*.85, 3. + .9*h); put(r, wz - 2., 4.);
    vec2 kw = k.xy - vec2(0., uV1.y*col*.8), w = abs(kw - WINDOW.xy) - WINDOW.zw; float hole = max(w.x, w.y); r.x = max(r.x, -hole); vec3 q = vec3(kw - WINDOW.xy, wz - 6.); float fr = max(box3(q, vec3(WINDOW.zw + 9., 9.), 3.), -box3(q, vec3(WINDOW.zw - 3., 20.), 2.)); fr = min(fr, min(box3(q + vec3(0., 0., 5.), vec3(3.2, WINDOW.w, 4.), 2.), box3(q + vec3(0., 0., 5.), vec3(WINDOW.z, 3.2, 4.), 2.))); put(r, fr, 7.); put(r, box3(q - vec3(0., WINDOW.w + 11., 12.), vec3(WINDOW.z + 18., 4.5, 17.), 3.5), 7.); if(soft > 0.){ r.x -= soft*(6.*smoothstep(.42, .78, n3(vec3(k.x*.085, 3., k.y*.005))) + 11.*exp(-pow((k.y - T - 15.)/15., 2.))); r.x = smax(r.x*.8, (T - k.y)*.55, 12.); } }
  else r.x = wz - 40.;

  put(r, box3(k - vec3(0., 60., -160.), vec3(356., 84., 101.), 7. + 12.*soft), 5.); { vec3 q = k; q.x -= 205.*clamp(floor(q.x/205. + .5), -1., 1.); q -= vec3(0., -25., -148.); put(r, length(vec2(length(q.xz) - 26., q.y)) - 4.2, 6.); put(r, length(vec2(length(q.xz) - 58., q.y + 6.)) - 3., 5.); vec3 b = vec3(abs(q.x), q.y + 8., abs(q.z)); if(b.z > b.x) b = b.zyx; put(r, box3(b - vec3(44., 0., 0.), vec3(17., 3., 3.4), 1.8), 5.); }
  put(r, box3(k - vec3(0., -13., -58.), vec3(356., 3.4, 3.4), 3.2), 6.);

  { vec2 b = vec2(52., 46.), u = k.xz + vec2(26., 9.), c = floor(u/b), f = (fract(u/b) - .5)*b; float h = h12(c + 21.7); put(r, box3(vec3(f.x, k.y - 14. - 1.6*h, f.y), vec3(b.x*.5 - 1.2, 6., b.y*.5 - 1.2), 2.6), h*.9); put(r, 11.5 - k.y, 1.); }
  { vec3 q = k - vec3(0., 4., 38.); put(r, box3(q, vec3(132., 5., 62.), 4.6), 2.); }
  if(soft > 0.) r.x *= .78; return r;
}
vec2 near_(vec3 k){ vec2 r = room(k); if(r.x < 3.) r.x -= 1.5*(n3(k*.085) - .5) + .5*(n3(k*.31) - .5); return r; }
`;
const VIEWED = `vec4 shade(){
  vec3 o = uEye - GROUND, d = normalize(P - uEye); { float a = 6.2831853*h12(gl_FragCoord.xy + uV0.y*17.3), r = uV0.z*sqrt(h12(gl_FragCoord.yx + uV0.y*9.1 + 40.)); vec3 F = o + d*(uV0.w/dot(d, uX[15].xyz)), e = o + (uX[13].xyz*cos(a) + uX[14].xyz*sin(a))*r; d = normalize(F - e); o = e; } float t = 120.; vec2 r = vec2(0.); bool met = false; for(int i = 0; i < 110; i++){ r = near_(o + d*t); if(r.x < .06){ met = true; break; } t += r.x*.92; if(t > 3000.) break; } vec3 k = o + d*t; if(!met || k.z < -274.) discard;
  const vec2 h = vec2(1., -1.)*.5; vec3 n = normalize(h.xyy*near_(k + h.xyy).x + h.yyx*near_(k + h.yyx).x + h.yxy*near_(k + h.yxy).x + h.xxx*near_(k + h.xxx).x), w = k + GROUND, v = -d; float m = r.y, near, lit = shaded(w, n, uX[8].xyz, -1., -1., near), ao = clamp(1. - .34*max(0., 4. - room(k + n*4.).x)/4. - .34*max(0., 12. - room(k + n*12.).x)/12. - .30*max(0., 34. - room(k + n*34.).x)/34., 0., 1.);
  float s = 1., u = 4.; for(int i = 0; i < 26; i++){ float e = room(k + n*1.2 + uX[8].xyz*u).x; s = min(s, uX[8].w*e/u + .08); u += clamp(e, 2.5, 26.); if(s < .02 || u > 420.) break; } lit *= smoothstep(0., .9, s); ao *= near;
  if(m < 4.5 && uV0.x > 0.){ vec3 a = abs(n); vec2 q = a.z > max(a.x, a.y) ? k.xy : a.x > a.y ? k.zy : k.xz; float p0 = prints(q, 3.3); vec2 g = vec2(prints(q + vec2(.5, 0.), 3.3) - p0, prints(q + vec2(0., .5), 3.3) - p0)*2.; vec3 G = a.z > max(a.x, a.y) ? vec3(g, 0.) : a.x > a.y ? vec3(0., g.y, g.x) : vec3(g.x, 0., g.y); n = normalize(n - .34*uV0.x*(G - n*dot(G, n))); }
  vec3 base, c; float dull = .72, x = n3(k*.09), y = n3(k*.6);
  if(m < .95){ base = mix(vec3(.46, .37, .245), vec3(.60, .50, .345), m)*(.82 + .36*x); dull = .42; } else if(m < 1.5) base = vec3(.30, .20, .13);
  else if(m < 2.5){ float g = n3(vec3(k.x*.022, k.y*.2, k.z*.30) + n3(k*.03)*1.4); base = mix(vec3(.52, .27, .095), vec3(.34, .145, .045), smoothstep(.30, .72, g))*(.9 + .2*y); float cut = smoothstep(.10, .0, abs(fract(k.x*.014 + k.z*.031 + .35*n3(k*.02)) - .5))*step(.62, n3(k*.045 + 4.)); base *= 1. - .35*cut; }
  else if(m < 3.95){ float q = (m - 3.)/.9; base = mix(mix(vec3(.40, .095, .036), vec3(.56, .185, .070), fract(q*3.7)), vec3(.27, .070, .036), step(.80, q))*(.80 + .40*x); } else if(m < 4.5) base = vec3(.46, .33, .215)*(.8 + .4*x); else if(m > 5.5 && m < 6.5) base = vec3(.62, .33, .055); else base = vec3(.13, .24, .215)*(.8 + .4*x);
  if(m > 4.5 && m < 5.5) c = hard(mix(vec3(.022, .021, .022), vec3(.060, .034, .020), .6*smoothstep(.55, .8, x)), w, normalize(n + .06*(y - .5)), v, .46 + .3*y, 0., lit, ao); else if(m > 5.5 && m < 6.5) c = hard(base*.5, w, n, v, .35, 0., lit, ao) + base*.22*lit; else c = waxy(base, w, n, v, dull, lit, ao);
  vec4 z = uVP*vec4(w, 1.); gl_FragDepth = z.z/z.w*.5 + .5; return vec4(shown(c), 1.);
}`;

export const about = (x, y, z, deg) => {
  const l = Math.hypot(x, y, z) || 1,
    a = (deg * Math.PI) / 360,
    k = Math.sin(a) / l;
  return [x * k, y * k, z * k, Math.cos(a)];
};

export const then = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const turned = (q, v) => {
  const [x, y, z, w] = q,
    a = y * v[2] - z * v[1] + w * v[0],
    b = z * v[0] - x * v[2] + w * v[1],
    c = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)];
};
const lin = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);

export const CLAY = Object.fromEntries(
  Object.entries({
    green: '#1fae2c',
    leaf: '#4f8f2e',
    cream: '#fff0c4',
    gold: '#ffc21f',
    orange: '#f5761a',
    red: '#c8321e',
    white: '#f2ecdf',
    yolk: '#ffb300',
    lime: '#4de04a',
    moss: '#0f5a1c',
    yellow: '#ffd23a',
    skin: '#f4efe2',
    black: '#17130f',
    pink: '#d9727a',
  }).map(([k, v]) => [k, lin(v)]),
);

const at = (p) => [p[0] + GROUND[0], p[1] + GROUND[1], p[2] + GROUND[2]];
export const heart = (
  p,
  { w = 17, thick = 17, flat = 0, lean = 0, foot = 0, bite = 0, s = 0, q = [0, 0, 0, 1], c = CLAY.green, ...o } = {},
) => ({
  kind: KIND.heart,
  at: p,
  box: [w * 1.75, w * 1.75, thick * 0.95],
  A: [w, thick, flat, lean],
  B: [foot, bite, 0, 0],
  c1: c,
  dull: 0.3,
  casts: [[0, -w * 0.25, 0, w * 0.82]],
  s,
  q,
  ...o,
});
export const flame = (
  p,
  { r = 11, h = 34, bend = 0, slit = 0.26, squash = 0, s = 0, q = [0, 0, 0, 1], ...o } = {},
) => ({
  kind: KIND.flame,
  at: p,
  box: [r * 1.9 + h * 0.5, h + r * 1.1, r * 1.5],
  A: [r, h, bend, slit],
  B: [squash, 0, 0, 0],
  c1: CLAY.cream,
  c2: CLAY.orange,
  c3: CLAY.red,
  dull: 0.35,
  casts: [
    [0, 0, 0, r],
    [0, 0, 0, r * 0.8, 0, -h * 0.8, 0],
  ],
  s,
  q,
  ...o,
});
export const egg = (
  p,
  { r = 17, thick = 2.6, high = 5.2, hang = 0, s = 0, q = [0, 0, 0, 1], c = CLAY.white, yolk = CLAY.yolk, ...o } = {},
) => ({
  kind: KIND.egg,
  at: p,
  box: [r * 1.3, r * 1.3, 11 + hang],
  A: [r, thick, high, hang],
  c1: c,
  c2: yolk,
  dull: 0.22,
  casts: [[0, 0, 0, r, 0, 0, 1, 2]],
  s,
  q,
  ...o,
});
export const pan = (p, { r = 58, deep = 17, long = 76, green = 0, s = 0, q = [0, 0, 0, 1], ...o } = {}) => ({
  kind: KIND.pan,
  at: p,
  box: [r + long + 6, r + 6, deep + 6],
  A: [r, deep, long, green],
  c1: CLAY.black,
  casts: [
    [0, 0, deep * 0.5, r, 0, 0, 1, 2],
    [r, 0, deep * 0.8, 5, r + long, 0, deep * 0.8],
  ],
  s,
  q,
  ...o,
});
export const ball = (p, r, c, { s = 0, q = [0, 0, 0, 1], dull = 0.4, ...o } = {}) => {
  const R = typeof r === 'number' ? [r, r, r] : r;
  return {
    kind: KIND.ball,
    at: p,
    box: R.map((v) => v * 1.12 + 1),
    A: [...R, o.of || 0],
    B: [o.cut || 0, 0, 0, 0],
    c1: c,
    dull,
    casts: [[0, 0, 0, Math.cbrt(R[0] * R[1] * R[2])]],
    s,
    q,
    ...o,
  };
};
export const block = (p, b, r, c, { s = 0, q = [0, 0, 0, 1], dull = 0.5, ...o } = {}) => ({
  kind: KIND.block,
  at: p,
  box: b.map((v) => v + 2),
  A: [...b, r],
  c1: c,
  dull,
  casts: [],
  s,
  q,
  ...o,
});
export const stick = (p, long, ra, rb, c, { bow = 0, s = 0, q = [0, 0, 0, 1], dull = 0.45, ...o } = {}) => ({
  kind: KIND.stick,
  at: p,
  box: [long / 2 + Math.max(ra, rb) + 2, Math.max(ra, rb) + Math.abs(bow) + 2, Math.max(ra, rb) + 2],
  A: [long, ra, rb, bow],
  c1: c,
  dull,
  casts: [[-long / 2, 0, 0, Math.max(ra, rb), long / 2, 0, 0]],
  s,
  q,
  ...o,
});

export const cook = (
  p,
  {
    mouth = 0,
    evil = 0,
    smile = 1,
    eyes = 1,
    look = [0, 0],
    hat = 0.12,
    melt = 0,
    large = 1,
    s = 0,
    q = [0, 0, 0, 1],
    ...o
  } = {},
) => ({
  kind: KIND.cook,
  at: p,
  box: [70 + 34 * melt, 106 + 20 * melt, 44].map((v) => v * large),
  C: [large, 0, 0, 0],
  A: [mouth, evil, smile, eyes],
  B: [...look, hat, melt],
  c1: CLAY.skin,
  c2: CLAY.yellow,
  c3: CLAY.pink,
  dull: 0.38,
  casts: [
    [0, 0, -4, 52 * large, 0, 0, 1, 2],
    [0, -56 * large, 0, 24 * large],
  ],
  s,
  q,
  ...o,
});

export const vine = (a, b, c, ra, rb, col = CLAY.leaf, { s = 0, dull = 0.5, ...o } = {}) => {
  const A = a.map((v, i) => v - b[i]),
    C = c.map((v, i) => v - b[i]),
    R = Math.max(ra, rb) + 2;
  return {
    kind: KIND.vine,
    at: b,
    box: [0, 1, 2].map((i) => Math.max(Math.abs(A[i]), Math.abs(C[i])) + R),
    A: [...A, ra],
    B: [...C, rb],
    c1: col,
    dull,
    casts: [[...A.map((v) => v * 0.6), Math.max(ra, rb), ...C.map((v) => v * 0.6)]],
    s,
    q: [0, 0, 0, 1],
    ...o,
  };
};
export const trap = (p, { r = 24, shut = 0, teeth = 0, thick = 2.6, s = 0, q = [0, 0, 0, 1], ...o } = {}) => ({
  kind: KIND.trap,
  at: p,
  box: [r * 1.25, r * 1.25 + 3, r * 1.2 + 6],
  A: [r, shut, teeth, thick],
  c1: CLAY.lime,
  c2: CLAY.moss,
  c3: CLAY.red,
  dull: 0.22,
  casts: [[0, 0, 0, r, 0, 0, 1, 2]],
  s,
  q,
  ...o,
});

export const button = (p, { k = 1, lit = false, q = [0, 0, 0, 1], ...o } = {}) => ({
  kind: KIND.button,
  at: p,
  box: [55 * k + 2, 21 * k + 2, 9],
  A: [55 * k, 21 * k, 6, 0],
  B: [110, lit ? 126 : 0, 110, 42],
  c1: CLAY.orange,
  dull: 0.4,
  casts: [[0, 0, 0, 34 * k, 0, 0, 1, 2]],
  s: 1,
  q,
  ...o,
});

export const fat = (p, r, { high = 3, boils = 1, snow = 0, foam = 1, s = 0, q = about(1, 0, 0, 90), ...o } = {}) => ({
  kind: KIND.fat,
  at: p,
  box: [r + 1, r + 1, high + 7],
  A: [r, high, boils, snow],
  B: [foam, 0, 0, 0],
  c1: CLAY.gold,
  dull: 0.02,
  casts: [],
  s,
  q,
  ...o,
});
export const puff = (p, r, { apart = 0, s = 0, ...o } = {}) => ({
  kind: KIND.puff,
  at: p,
  box: [r * 1.5, r * 1.5, r * 1.5],
  A: [r, apart, 0, 0],
  c1: CLAY.white,
  dull: 1,
  casts: [],
  s,
  q: [0, 0, 0, 1],
  ...o,
});

export async function clay(S, { n = 128, order = 10 } = {}) {
  const buttons = await S.image('assets/hall/buttons.png'),
    A = table(S, n, 9),
    B = table(S, n, 2),
    more = new Float32Array(68),
    lib = HELP + LIGHT,
    room = swarm(S, {
      n: 1,
      lib: lib + KITCHEN,
      piece: ROOM,
      shade: VIEWED,
      texs: [A.tex, B.tex],
      order,
      fresh: true,
      vis: false,
    }),
    things = swarm(S, {
      n,
      seg: 6,
      lib: lib + SHAPES + MAP,
      piece: PIECE,
      shade: SHADE,
      texs: [A.tex, B.tex, buttons],
      order: order + 0.1,
      vis: false,
    }),
    all = [room, things];
  let shadows = 0,
    burn = [];
  const put = (T, i, r, x) => T.data.set(x, (r * T.w + i) * 4);
  for (const p of all) p.more = more;
  return {
    all,
    room,
    things,
    set(list, fires = []) {
      if (list.length > n) throw new Error(`clay: ${list.length} things`);
      A.data.fill(0);
      let k = 0;
      list.forEach((o, i) => {
        const p = at(o.at);
        put(A, i, 0, [...p, o.kind]);
        put(A, i, 1, [...o.box, o.s || 0]);
        put(A, i, 2, o.q);
        put(A, i, 3, o.A);
        put(A, i, 4, o.B || [0, 0, 0, 0]);
        put(A, i, 5, [...o.c1, o.dull ?? 0.4]);
        put(A, i, 6, [...(o.c2 || o.c1), o.knead || 0]);
        put(A, i, 7, [...(o.c3 || o.c1), o.white || 0]);
        put(A, i, 8, [(o.C || [1])[0], (o.inside ?? -1) + 1, 0, 0]);
        for (const [x, y, z, r, u = 0, v = 0, w = 0, disc] of o.casts || []) {
          if (k >= n) break;
          const a = turned(o.q, [x, y, z]),
            stick_ = !disc && (u || v || w),
            b = disc || stick_ ? turned(o.q, [u, v, w]) : [0, 0, 0];
          put(B, k, 0, [p[0] + a[0], p[1] + a[1], p[2] + a[2], r]);
          put(B, k, 1, [...(disc ? b : b.map((e, j) => p[j] + e)), (disc ? 2000 : stick_ ? 1000 : 0) + i]);
          k++;
        }
      });
      shadows = k;
      burn = fires;
      A.put();
      B.put();
    },
    show(
      c,
      {
        lamp = [-0.42, -0.74, 0.52],
        hard = 7,
        colour = [1.75, 1.42, 1.02],
        pool = 0.8,
        sky = [0.085, 0.105, 0.165],
        bounce = [0.115, 0.066, 0.036],
        clock = 0,
        print = 0.12,
        room: seen = true,
        board = 0,
        melt = [-1e4, 0, 0, 0],
      } = {},
    ) {
      const l = Math.hypot(...lamp),
        v = S.view(c),
        t = Math.tan((c.fov * Math.PI) / 360) * 1.12;
      for (let i = 0; i < 4; i++) {
        const f = burn[i] || [0, -9e3, 0, 1, [0, 0, 0]];
        more.set([...at(f), f[3]], i * 4);
        more.set([...f[4], 0], 16 + i * 4);
      }
      more.set(
        [
          ...lamp.map((e) => e / l),
          hard,
          ...colour,
          pool,
          ...sky,
          0,
          ...bounce,
          0,
          shadows,
          clock,
          GROUND[1] + board,
          0,
          ...v.r,
          (t * 16) / 9,
          ...v.d,
          t,
          ...v.fw,
          0,
        ],
        32,
      );
      for (const p of all)
        Object.assign(p, {
          vis: p === things || seen,
          v0: p === room ? [print, S.nth, (0.9 * (c.ap || 0)) / Math.sqrt(12), v.focus] : [print, 0, 0, 0],
          v1: melt,
        });
    },
    hide() {
      for (const p of all) p.vis = false;
    },
  };
}
