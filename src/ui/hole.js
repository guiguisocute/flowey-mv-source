import { SIX, DITHER } from './light.js';

export const BLACKHOLE =
  SIX +
  DITHER +
  `
vec4 disc(vec3 c, vec3 n, vec3 e2, vec2 g){
  float r = length(c), ri = uV1.w, ro = uV2.x, f = atan(dot(c, e2), c.x), T = uV1.z, tl = uV2.w;
  if(r < ri){ if(r < ri - tl) return vec4(0.); float u = abs(fract(f*14./6.2831853 - T*.04) - .5)*2., w = (ri - r)/max(tl, 1e-3); return u < 1.06 - w ? vec4(vec3(.92, .88, .78)*mix(1.25, .32, steps(w, 3., g))*uV2.y, 1.) : vec4(0.); }
  float s = (f - T*.55)*.9549297 + 1.6*log(r/ri), u = fract(s), lobe = pow(max(sin(3.1415927*u), 0.), .55), edge = mix(ro, ri + (ro - ri)*(.16 + .84*lobe), uV2.z); if(r > edge) return vec4(0.);
  int k = int(mod(floor(s), 6.)); float w = .34, ring = floor((r - ri)/w), rr = ri + (ring + .5)*w, q = (r - ri)/(edge - ri), m = floor(rr*5.), seg = mod(floor((f - T*9.*pow(rr, -1.5))*m/6.2831853), m), h = h12(vec2(seg + 3., ring*17. + 5.));
  if(h < .06 + .46*q*q) return vec4(0.); vec3 t = cross(n, c)/r; float beam = pow(1./(1. - .50*t.z*sqrt(ri/r)), 1.5), L = mix(1.30, .46, sqrt(q))*(.42 + .85*h)*mix(1., beam, uV3.w)*(1. - .5*step(abs(u - .5), .05)*step(.3, q)*uV2.z);
  L = min(steps(L*.60, 5., g), q < .16 ? 1. : q < .34 ? .8 : .6 + .2*step(.86, h)); vec3 c0 = lin(SIX[k]), o = L < .21 ? c0*.09 : L < .41 ? c0*.36 : L < .61 ? c0 : L < .81 ? mix(c0, vec3(1.), .28)*1.7 : mix(c0, vec3(1.), .70)*2.8; return vec4(o*uV2.y, 1.);
}
vec3 draw(vec2 p){
  vec3 c0 = img(p); float D = uV0.w, R = uV0.z, B = uV3.x; if(R <= 0.) return c0; float b0 = length((p - uV0.xy)*ASP)/R*2.598; if(b0 > B) return c0;
  vec2 g = floor(p*ASP/D), pc = (g + .5)*D, u = (pc - uV0.xy*ASP)/R*2.598; float cr = cos(uV1.y), sr = sin(uV1.y); mat2 M = mat2(cr, -sr, sr, cr); u = M*u; float h2 = dot(u, u), A = 0.; bool in_ = false;
  vec3 n = vec3(0., sin(uV1.x), cos(uV1.x)), e2 = vec3(0., cos(uV1.x), -sin(uV1.x)), x = vec3(u, 15.), v = vec3(0., 0., -1.), col = vec3(0.);
  for(int i = 0; i < 96; i++){
    float r2 = dot(x, x), r = sqrt(r2); if(r < 1.02){ in_ = true; break; } if(r > 15.6 && dot(x, v) > 0.) break;
    float dt = clamp(.12*r - .03, .05, 1.8); v -= 1.5*h2*x/(r2*r2*r)*dt; vec3 y = x + v*dt; float s0 = dot(x, n), s1 = dot(y, n);
    if(s0*s1 < 0.){ vec4 q = disc(mix(x, y, s0/(s0 - s1)), n, e2, g); col += (1. - A)*q.a*q.rgb; A += (1. - A)*q.a; if(A > .99) break; } x = y;
  }
  if(!in_ && A < .99){
    vec3 back = vec3(0.); if(v.z < -.06){ vec2 w = (x.xy + v.xy*((-uV3.y - x.z)/v.z))*M; vec2 to = uV0.xy + w*R/2.598/ASP, plain = h12(g + 7.) < smoothstep(B, B*.4, b0)*uV3.z ? pc/ASP : p; to = mix(plain, to, smoothstep(B, B*.42, b0)); vec2 o = max(-to, to - 1.); back = img(clamp(to, .001, .999))*smoothstep(.12, 0., max(o.x, o.y)); }
    float b = sqrt(h2), e = D/R*2.598; back += vec3(1., .95, .88)*2.2*uV2.y*step(b, 2.64 + e*1.1)*step(.25, h12(g + floor(uV1.z*3.))); col += (1. - A)*back;
  }
  return col;
}`;

export const RIPPLE = `vec3 draw(vec2 p){ vec2 d = (p - uV0.xy)*ASP; float r = max(length(d), 1e-3), e = r - uV0.w, w = uV0.z*cos(e/uV1.x*6.28318)*exp(-abs(e)/uV1.x*1.3); vec2 o = d/r*w/ASP; if(abs(w) < 1e-5) return img(p); return vec3(img(clamp(p + o*(1. + uV1.y), .001, .999)).r, img(clamp(p + o, .001, .999)).g, img(clamp(p + o*(1. - uV1.y), .001, .999)).b); }`;

export const HEART = [3.9, 8.6];

export const CURSOR =
  SIX +
  `
const vec2 AR[7] = vec2[7](vec2(0.), vec2(0., 15.5), vec2(3.7, 12.), vec2(6.2, 17.9), vec2(8.8, 16.8), vec2(6.3, 11.1), vec2(11.5, 11.1)), AM = vec2(${HEART.map((v) => v.toFixed(1)).join(', ')});
float arrow(vec2 p){ float d = dot(p, p), s = 1.; for(int i = 0, j = 6; i < 7; j = i, i++){ vec2 e = AR[j] - AR[i], w = p - AR[i], b = w - e*clamp(dot(w, e)/dot(e, e), 0., 1.); d = min(d, dot(b, b)); bvec3 c = bvec3(p.y >= AR[i].y, p.y < AR[j].y, e.x*w.y > e.y*w.x); if(all(c) || all(not(c))) s = -s; } return s*sqrt(d); }
vec4 cursor(vec2 u, float form, float clock, float heat, float D){
  vec2 g = floor(u/D), c = (g + .5)*D, o = c - AM; float r = length(o), d = mix(r - 6.8, arrow(c), form); if(d < 0.) return vec4(0., 0., 0., 1.);
  float a = atan(o.y, o.x)/6.2831853, h = h12(g + floor(clock*20.)*7.); if(d < D) return vec4(mix(SIX[int(mod(floor((a + clock*.35)*6.), 6.))], vec3(1.), h < .70 ? 1. : .3), 1.);
  float s = (a - clock*.55)*6. + 1.3*log(max(r, 1.)), edge = (6.5 + 7.*heat)*pow(max(sin(3.14159*fract(s)), 0.), .7), q = (d - D)/max(edge, .01); if(q > 1. || h12(vec2(floor(s*4.), floor(d/D + clock*22.))) < .12 + .62*q*q) return vec4(0.);
  return vec4(SIX[int(mod(floor(s), 6.))]*mix(1., .5, q), 1.);
}`;
