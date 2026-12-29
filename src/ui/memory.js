import { DITHER } from './light.js';

const PLACE =
  DITHER +
  `
const vec3 GOLD = vec3(1., .74, .33), SUN = vec3(1., .93, .74), NIGHT = vec3(.17, .075, .055);
vec4 on(vec4 a, vec4 b){ return a*(1. - b.a) + b; }
vec4 ink(vec3 c, bool b){ return b ? vec4(c, 1.) : vec4(0.); }
bool heart(vec2 p, float r){ p /= r; p.y = -p.y + .12; float x = p.x*p.x, y = p.y*p.y, k = x + y - 1.; return k*k*k - x*y*p.y < 0.; }
float rag(float x, float n){ return h12(vec2(floor(x/2.), n)); }

vec4 ground(vec2 c, float wide, out vec2 w, out float side){
  vec2 q = (c - vec2(0., 50.))/vec2(wide, 13.); float e = length(q) + (rag(c.x, 3.) - .5)*.07; w = vec2(c.x*50./max(c.y, 20.), 2500./max(c.y, 20.)); side = 0.; if(e < 1.) return vec4(1.);
  float low = 50. + 13.*sqrt(max(1. - q.x*q.x, 0.)), deep = 3. + 5.*rag(c.x, 8.)*sqrt(max(1. - q.x*q.x, 0.)); if(abs(q.x) < .985 && c.y >= low - 1. && c.y < low + deep){ side = 1. - (c.y - low)/deep*.55; return vec4(1.); } return vec4(0.);
}
vec4 snow(vec2 g, vec2 c, float t){
  vec4 o = vec4(0.); vec2 w; float side;

  float dip = -12. - 25.*pow(c.x/80., 2.); if(abs(c.x) < 80.){ o = ink(NIGHT*1.6, abs(c.y - dip) < .8); float k = floor((c.x + 80.)/10.); vec2 b = vec2(-75. + k*10., 0.); b.y = -12. - 25.*pow(b.x/80., 2.) + 2.5; vec2 d = abs(c - b); float bl = .72 + .28*step(.35, fract(t*1.3 + k*.37)); vec3 C[4] = vec3[4](vec3(1., .42, .30), vec3(1., .86, .38), vec3(.55, .95, .60), vec3(.52, .78, 1.)); o = on(o, ink(mix(C[int(mod(k, 4.))], SUN, .30)*1.25*bl, d.x < 1.6 && d.y < 1.6)); float gl = exp(-length(c - b)/4.5)*.6; if(o.a < .5 && gl > bayer(g)*.9) o = vec4(C[int(mod(k, 4.))]*.55, 1.); }

  for(int i = 0; i < 4; i++){ float x0 = float[4](-104., 106., -83., 85.)[i], y0 = float[4](43., 43., 47., 47.)[i], h = float[4](74., 70., 92., 88.)[i], v = (y0 - c.y)/h, dx = abs(c.x - x0); if(v < 0. || v > 1.) continue; float n = 4., f = fract(v*n), half_ = (1. - v)*(12.5 + 13.*(1. - f)) + .8; bool in_ = v < .07 ? dx < 2.6 : dx < half_; if(!in_) continue; bool white = v > .07 && f < .20 + .18*rag(c.x + 7.*float(i), 5.); vec3 dark = i < 2 ? vec3(.44, .22, .15) : vec3(.23, .105, .085); float to = sign(-x0)*(c.x - x0); vec3 k = white ? mix(vec3(.90, .66, .56), SUN, step(half_*.1, to)) : dark; if(v > .07 && to > half_ - 1.6) k = GOLD*1.1; o = on(o, vec4(k, 1.)); }
  vec4 f = ground(c, 98., w, side); if(f.a > .5){ float l = .62 + .30*vn(w*vec2(.09, .16)) - .20*smoothstep(44., 62., c.y) + .25*exp(-abs(c.x)/26.); vec3 k = mix(vec3(.80, .52, .46), vec3(1., .93, .80), steps(l, 4., g)); if(side > 0.) k = mix(vec3(.36, .17, .14), vec3(.62, .36, .30), steps(side*.8, 3., g)); if(h12(g + 2.) > .985 && side == 0.) k = vec3(1.25, 1.18, 1.); o = on(o, vec4(k, 1.)); }

  float r = 30.*(1. + .035*sin(t*5.2)); vec2 h = c - vec2(0., -3.); bool in1 = heart(h, r), in2 = heart(h, r - 3.2); if(in1 && !in2) o = on(o, vec4(mix(vec3(1., .46, .44), vec3(1., .84, .70), step(.55, fract(atan(h.y, h.x)*1.9 - t*.8)))*1.15, 1.)); else if(in2 && !heart(h, r - 6.5) && bayer(g) < .32) o = on(o, vec4(vec3(1., .62, .50)*.9, 1.));
  for(int i = 0; i < 9; i++){ float k = float(i), u = fract(t*.21 + h12(vec2(k, 2.))), x = (h12(vec2(k, 7.)) - .5)*150.; x += sign(x)*22.; vec2 d = c - vec2(x + 3.*sin(u*9. + k), 38. - 74.*u); if(heart(floor(d) + .5, 2.2 + 1.6*h12(vec2(k, 4.))) && u < .92) o = on(o, vec4(mix(vec3(1., .52, .46), SUN, h12(vec2(k, 5.))*.6)*1.1, 1.)); }
  return o;
}

vec3 flame(float v, float n){ return v < .34 + .14*n ? vec3(1., .95, .62)*1.15 : v < .62 + .16*n ? vec3(1., .72, .18)*1.05 : vec3(.98, .33, .07); }
vec4 fires(vec2 c, float t, float base, float tall, float s){ float x = floor(c.x/2.)*2., tt = floor(t*15.)/15., h = tall*(.40 + .75*vn(vec2(x*.060 + s, tt*1.5)) + .42*vn(vec2(x*.19 - s, tt*3.2 + 7.)) - .20); float y = base - c.y; if(y < 0. || y > h) { float spark = step(.9965, h12(floor(vec2(c.x*.5, c.y*.5 + tt*46.)) + s))*step(y, h + 34.)*step(0., y); return vec4(vec3(1., .74, .28), 1.)*spark; } return vec4(flame(y/h, vn(vec2(x*.16, y*.09 - tt*4.)) - .5), 1.); }
vec4 kitchen(vec2 g, vec2 c, float t){
  float open_ = smoothstep(9., 40., abs(c.x)), end_ = smoothstep(108., 90., abs(c.x)); vec4 o = end_ > 0. ? fires(c, t, 44., (8. + 60.*open_)*end_, 3.) : vec4(0.); if(o.a > .5) o.rgb *= .74; vec2 w; float side;

  bool post = abs(abs(c.x) - 96.) < 4.5 && c.y < 47. && c.y > -66.; float roof = -62. + abs(c.x)*.16; bool beam = c.y > roof && c.y < roof + 8. && abs(c.x) < 108.; if(post || beam){ vec3 k = mix(vec3(.20, .075, .040), vec3(.38, .15, .07), step(.55, vn(c*vec2(beam ? .09 : .5, beam ? .5 : .09)))); if((post && sign(-c.x)*(c.x - sign(c.x)*96.) > 2.6) || (beam && c.y > roof + 6.)) k = vec3(1., .60, .20); o = on(o, vec4(k, 1.)); } if(abs(c.x) < 106.){ vec4 b = fires(c, t, roof + 1., 15., 11.); o = on(o, b); }
  vec4 f = ground(c, 100., w, side); if(f.a > .5){ float k = mod(floor(w.x/11.) + floor(w.y/9.), 2.); vec3 a = mix(vec3(.47, .17, .07), vec3(.95, .56, .24), k); a = mix(a, vec3(1., .80, .42), .5*exp(-abs(c.x)/30.)*step(bayer(g), .8)); if(side > 0.) a = mix(vec3(.19, .06, .03), vec3(.42, .16, .06), steps(side, 3., g)); o = on(o, vec4(a, 1.)); }

  vec2 s = c - vec2(58., 50.); if(abs(s.x) < 17. && s.y < 0. && s.y > -30.){ vec3 k = vec3(.34, .155, .115); if(s.x < -14.6) k = vec3(1., .66, .28); if(s.y < -27.) k = vec3(.62, .33, .21); if(abs(s.x) < 11. && abs(s.y + 13.) < 8.) k = abs(s.x) < 9.5 && abs(s.y + 13.) < 6.5 ? flame(clamp((-s.y - 6.)/15. + .25*vn(vec2(s.x*.3, t*4.)), 0., 1.), 0.) : vec3(.15, .055, .04); if(s.y > -26. && s.y < -23. && mod(floor(s.x + 20.), 7.) < 3. && abs(s.x) < 13.) k = vec3(.95, .52, .20); o = on(o, vec4(k, 1.)); }
  vec2 p = s + vec2(0., 30.); if(abs(p.x) < 11. && p.y < 0. && p.y > -12.){ vec3 k = mix(vec3(.30, .22, .22), vec3(.62, .48, .42), step(p.x, -5.)); if(p.y < -10.4) k = vec3(.90, .74, .58); o = on(o, vec4(k, 1.)); } if(abs(p.x) > 10. && abs(p.x) < 14. && p.y > -9. && p.y < -6.) o = on(o, vec4(.30, .22, .22, 1.));
  for(int i = 0; i < 6; i++){ float x = -8. + 3.2*float(i), l = 3. + 6.*h12(vec2(float(i), 9.)), y0 = -11.; float cx = x + 1.6*sin(p.y*.6 + float(i)*2. + t*5.); if(abs(p.x - cx) < .9 && p.y > y0 - 3. && p.y < y0 + l) o = on(o, vec4(1., .88, .46, 1.)); }
  vec4 b = fires(p + vec2(0., 11.), t, 0., 25.*smoothstep(12., 5., abs(p.x)), 21.); if(abs(p.x) < 11.) o = on(o, b); return o;
}
vec4 labor(vec2 g, vec2 c, float t){
  const vec3 TEAL = vec3(.30, .78, .66), DEEP = vec3(.055, .150, .135); vec4 o = vec4(0.); vec2 w; float side;

  if(abs(c.x) < 100. && c.y > -62. + 3.*rag(c.x, 4.) && c.y < 44. && !(abs(c.x) < 30. && c.y > -30.)){ vec3 k = DEEP*(1.1 + .5*step(.5, fract(c.y/14.)))*(.9 + .3*vn(c*.10)); if(mod(floor(c.x + 200.), 25.) < 1.) k *= .55; if(abs(c.x) < 34.5 && c.y > -34.5) k = abs(c.x) < 31.6 && c.y > -31.6 ? vec3(.80, 1., .82) : vec3(.16, .36, .31); float gl = exp(-max(abs(c.x) - 34., 0.)/16.)*smoothstep(-52., -20., c.y); k += TEAL*.34*steps(gl, 4., g); o = vec4(k, 1.); }

  for(int i = 0; i < 2; i++){ vec2 d = c - vec2(i == 0 ? -66. : 66., 44.); if(abs(d.x) > 13.5 || d.y > 0. || d.y < -66.) continue; bool cap = d.y > -7. || d.y < -60.; vec3 k; if(cap) k = mix(vec3(.13, .26, .24), vec3(.42, .66, .56), step(6., d.x*(i == 0 ? 1. : -1.))); else if(abs(d.x) > 12.) k = vec3(.62, .95, .80); else { float up = fract(t*.30 + h12(vec2(floor(d.x/3.), float(i)))), by = -8. - 50.*up; k = mix(vec3(.10, .36, .30), vec3(.26, .72, .56), steps(.35 + .5*exp(-abs(d.x)/7.) - .25*vn(d*.13 + t*.2), 4., g)); vec2 b = d - vec2(2.*sin(t*.5 + float(i)*2.), -31. + 3.*sin(t*.8 + float(i))); float body = length(b/vec2(7.5, 13. + 3.*sin(b.x*.9 + t))); if(body < 1.) k = vec3(.045, .13, .12); if(body < 1. && abs(abs(b.x) - 2.6) < 1.1 && abs(b.y + 6.) < 1.1) k = vec3(.86, 1., .88); if(abs(d.y - by) < 1. && h12(vec2(floor(d.x/3.), 9.)) > .55) k = vec3(.80, 1., .88); if(d.x*(i == 0 ? -1. : 1.) > 7. && d.x*(i == 0 ? -1. : 1.) < 9.) k = mix(k, vec3(.85, 1., .9), .5); } o = on(o, vec4(k, 1.)); }
  vec4 f = ground(c, 102., w, side); if(f.a > .5){ float k = mod(floor(w.x/14.) + floor(w.y/11.), 2.); vec3 a = mix(vec3(.12, .29, .26), vec3(.20, .43, .37), k); a = mix(a, vec3(.78, 1., .82), .75*steps(exp(-abs(c.x)/(16. + .5*(c.y - 40.)))*1.1, 4., g)); if(side > 0.) a = mix(vec3(.03, .085, .08), vec3(.10, .24, .21), steps(side, 3., g)); o = on(o, vec4(a, 1.)); }

  float m = vn(vec2(c.x*.030 + t*.35, c.y*.075)) * .7 + vn(vec2(c.x*.075 - t*.55, c.y*.15 + 4.))*.45, lies = smoothstep(4., 46., c.y)*(1. - smoothstep(60., 68., c.y))*smoothstep(110., 86., abs(c.x)); m = m*lies*(.55 + .45*smoothstep(12., 60., abs(c.x))); if(m > .30 + .16*bayer(g)) o = on(o, vec4(mix(TEAL*.62, vec3(.74, 1., .88), step(.52, m)), 1.)*.72);

  float u = uV1.z; if(u > -.05){ float r = 4.8*(1. + .5*exp(-u*7.) + .06*sin(t*8.)); if(heart(c - vec2(22., 8. - 5.*(1. - exp(-u*4.))), r)) o = on(o, vec4(vec3(1., .46, .44)*1.15, 1.)); } return o;
}
vec4 barrier(vec2 g, vec2 c, float t){
  vec4 o = vec4(0.); vec2 w; float side; vec2 d = vec2(abs(c.x)/1.0, max(-c.y*.82, c.y*1.25)); float k = max(d.x, d.y); if(k > 14. && k < 84. && c.y < 47.){ float r = fract(log(k)*3.4 - t*.85), much = 1. - smoothstep(50., 84., k); vec3 a = mix(vec3(1., .70, .34), vec3(1., .97, .86)*1.15, step(.52, r)); if(much > bayer(g)) o = vec4(a*mix(.62, 1., much), 1.); }
  vec4 f = ground(c, 118., w, side); if(f.a > .5){ float l = .30 + .9*exp(-abs(c.x)/34.) - .012*(c.y - 40.); vec3 a = mix(vec3(.50, .25, .13), vec3(1., .90, .66), steps(l, 5., g)); if(side > 0.) a = mix(vec3(.18, .075, .035), vec3(.44, .21, .10), steps(side, 3., g)); o = on(o, vec4(a, 1.)); } return o;
}
vec4 draw(vec2 q){
  float D = uV0.z, t = uV1.x; vec2 g = floor((q - uV0.xy)/D), c = g + .5; int k = int(uV0.w + .5); vec4 o = k == 0 ? snow(g, c, t) : k == 1 ? kitchen(g, c, t) : k == 2 ? labor(g, c, t) : barrier(g, c, t); if(o.a <= 0.) return vec4(0.); if(uV1.y < 1. && bayer(g.yx + 1.) >= uV1.y) return vec4(0.); return vec4(o.rgb*uV1.w, o.a);
}`;
const X = -60;

export const memory = (S, { order = 10 } = {}) => {
  const p = S.add({ frag: PLACE, x: X, y: X, w: 1400, h: 840, order, vis: false });
  return {
    p,
    show(o) {
      p.vis = !!o && o.a > 0;
      if (!p.vis) return;
      p.v0 = [o.at[0] - X, o.at[1] - X, o.dot, o.kind];
      p.v1 = [o.clock, o.a, o.u ?? 0, o.bri ?? 1];
    },
  };
};
