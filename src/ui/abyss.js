import { DITHER } from './light.js';

const GULLET =
  DITHER +
  `
float star(vec2 g, float n, float t){ vec2 c = floor(g/n), f = mod(g, n), h = vec2(h12(c + 3.1), h12(c + 9.7)); if(h12(c + 21.) > .42) return 0.; vec2 at = floor(3. + h*(n - 8.)); vec2 d = f - at; float s = h12(c + 5.) > .7 ? 3. : 2.; if(d.x < 0. || d.y < 0. || d.x >= s || d.y >= s) return 0.; float b = h12(c + 13.), T = 2.6 + 4.*h12(c + 17.), u = fract(t/T + b); return (.34 + .66*b*b)*(u < .035 ? 0. : 1.); }
vec4 draw(vec2 q){
  const float D = 5.; vec2 g = floor(q/D), w = (g + .5)*D - uSize*.5 - uV0.yz; float t = uV0.w; vec3 o = vec3(0.);
  if(uV0.x > 0.){
    float in_ = 1. + .035*uV1.x*sin(t*3.5), r = length(w*vec2(.80, 1.))*in_, a = atan(w.y, w.x), l = log(r + 90.); vec2 u = vec2(cos(a), sin(a)); float soft = fbm(u*2.1 + vec2(l*1.4, -t*.05)), y = l*5.4 + soft*1.5 - uV1.z, f = fract(y), ring = pow(sin(3.14159*f), 1.5), edge = smoothstep(0., .16, f)*smoothstep(1., .55, f);
    float skin = fbm(u*vec2(7., 7.) + vec2(l*9., floor(y)*3.7)), vein = pow(1. - abs(2.*fbm(u*4.3 + vec2(l*3.2, 11.)) - 1.), 6.); float v = (.16 + .95*ring*edge)*(.45 + .9*skin) + .22*vein; v *= mix(smoothstep(20., 520., r), 1., uV1.w)*(1./(1. + pow(r/1500., 2.)*1.4)); v = v*uV0.x + uV1.w*.30*uV0.x/(1. + pow(r/1300., 2.));
    o = stepped(vec3(1., .030, .018)*clamp(v, 0., 1.)*.56, 11., g);
  }
  if(uV1.y > 0.){ float s = max(star(g, 34., t), star(g + 71., 61., t*.8)); o = max(o, vec3(.80, .83, .80)*s*uV1.y); } return vec4(o, 1.);
}`;

export function abyss(S, o = {}) {
  const W = 7000,
    H = 4400,
    Z = -1500,
    p = S.add({ frag: GULLET, w: W, h: H, x: 640 - W / 2, y: 360 - H / 2, z: Z, order: 0, vis: false, ...o });
  p.set = ({ red = 0, at = [640, 300], time = 0, breath = 1, stars = 0, rings = 0, full = 0 }) => {
    p.vis = true;
    p.v0 = [red, at[0] - 640, at[1] - 360, time];
    p.v1 = [breath, stars, rings, full];
  };
  return p;
}
