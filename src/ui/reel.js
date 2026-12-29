import { DITHER } from './light.js';

const WAY =
  DITHER +
  `
const vec3 GOLD = vec3(1., .72, .32), SUN = vec3(1., .93, .74), AMBER = vec3(.42, .185, .055), DEEP = vec3(.150, .058, .020);

vec4 tape(float u, float v, float n, vec2 dv, float seen, float glow){
  float c = floor(v), f = v - c, k = mod(c + n*9. + 6400., 64.), e = abs(u - .5); vec2 at = vec2(mod(k, 8.) + clamp((u - .10)/.80, .01, .99), floor(k/8.) + clamp((f - .035)/.93, .01, .99))/8.;
  vec3 p = textureGrad(uPa, at, vec2(dv.x, 0.)/8., vec2(0., dv.y)/8.).rgb; p = pow(max(p, 0.), vec3(.66))*1.18; float l = dot(p, vec3(.35, .5, .15)); p = mix(p, l*mix(GOLD, SUN, l)*1.35, .46) + AMBER*.30;
  float in_ = smoothstep(.405, .395, e)*smoothstep(.0, .035, f)*smoothstep(1., .965, f); vec3 o = mix(AMBER*.62, p, in_*seen); float w = clamp(dv.y*4., 0., 1.), hole = mix(step(.30, fract(v*4.))*step(fract(v*4.), .72), .42, w)*smoothstep(.425, .432, e)*smoothstep(.478, .471, e); o = mix(o, mix(GOLD, SUN, .5)*(.75 + .5*glow), hole*seen); return vec4(o, smoothstep(.5, .488, e));
}
vec4 draw(vec2 q){
  vec2 p = q - uV0.xy; float r = length(p), R = 300., tube = r/R, near = max(tube, 1e-4), z = 1./near, far = 1. - exp(-z*.150);
  float a = atan(p.y, p.x)/6.2831853 + .5, N = uV1.x, w = fract(a + uV0.w + .016*z)*N, n = floor(w), v = z*1.55 + uV0.z, px = 1./max(r, 1.); vec2 dv = vec2(N*px/6.283*.8, z*z/R*1.55*.8);
  vec4 T = tape(fract(w), v + h12(vec2(n, 3.)), n, dv, uV1.y, far); vec3 c = mix(mix(GOLD, SUN, .4)*(.95 + .6*vn(vec2(n*3.7, v*.7))), T.rgb, T.a);

  float r2 = .56, z2 = r2/max(tube, 1e-4), w2 = fract(a - uV0.w*1.7 + .050*z2 + .13)*3., n2 = floor(w2), u2 = fract(w2)/.24;
  if(u2 < 1. && z2 > .30){ vec4 L = tape(u2, z2*1.9 + uV0.z*1.25 + n2*5.3, n2 + 20., vec2(3.*px/6.283/.24*.8, z2*z2/(R*r2)*1.9*.8), uV1.y, far); float on = L.a; c = mix(c, L.rgb*(1.12 + .25*sin(z2*1.4 + n2*2.)), on); z = mix(z, z2, on*.6); far = 1. - exp(-z*.150); }

  float L = log2(z)*2.6 + uV0.z*.9, lane = floor(L), f = fract(L), deep = clamp(log2(max(z, .3))*.17 + .30, 0., 1.), stone = deep + .10*(h12(vec2(lane, 5.)) - .5) + .07*f + .04*(vn(vec2(p.y*z*.016 + lane*7., 2.)) - .5); vec3 wall = mix(AMBER*1.15, mix(GOLD, SUN, .25)*1.05, clamp(stone, 0., 1.)); wall += mix(GOLD, SUN, .4)*.30*smoothstep(.10, .0, f)*(.4 + .6*deep); c = mix(c, wall, 1. - uV1.y);

  c *= .62 + .55*smoothstep(0., .6, far); c += GOLD*.050; vec3 air = mix(GOLD, SUN, smoothstep(.30, .95, far)); c = mix(c, air*(1.02 + .45*far), clamp(pow(far, 1.55)*clamp(uV1.z, 0., 1.6)*.80, 0., 1.)); float lines = pow(vn(vec2(a*90., v*.10)), 5.); c += GOLD*lines*uV2.y*.75*(.3 + far);
  float door = max(r - uV1.w*1.25, 0.); c = mix(c, SUN*1.45, clamp(uV1.z, 0., 1.)*exp(-door*door/(16. + uV1.w*uV1.w*.06))); c += SUN*uV1.z*(.42*exp(-door/42.) + .20*exp(-door/170.));
  return vec4(max(c*uV2.x, 0.), 1.);
}`;

export async function reel(S, { order = 0, strips = 9 } = {}) {
  const tex = await S.image('assets/calm/reel.webp'),
    X = -60,
    p = S.add({ frag: WAY, texs: [tex], x: X, y: X, w: 1400, h: 840, order });
  return {
    p,
    show(o) {
      p.v0 = [o.at[0] - X, o.at[1] - X, o.run, o.turn];
      p.v1 = [strips, o.seen, o.light, o.door];
      p.v2 = [o.bri, o.fast, 0, 0];
    },
  };
}

export const WOUND =
  DITHER +
  `
vec3 cell(vec2 p){ vec2 g = uV0.x/ASP, c = (floor(p/g) + .5)*g, e = g*.25; return .25*(img(c + vec2(e.x, e.y)) + img(c + vec2(-e.x, e.y)) + img(c + vec2(e.x, -e.y)) + img(c - e)); }
vec3 draw(vec2 p){
  p.y = fract(p.y + uV1.x); float a = uV0.y, k = floor(uV0.z*30.), row = floor(p.y*216.), calm = smoothstep(uV2.z*.6, uV2.z, length((p - uV2.xy)*ASP));
  float y = p.y*2.1 + uV0.w, i = floor(y), b = abs(fract(y) - .5)*2., wide = (.045 + .085*h12(vec2(i, 5.)))*(.35 + .65*a), bar = smoothstep(wide, wide*.35, b), by = smoothstep(wide*3.6, wide*.4, b), w = vn(vec2(row*.17, k*2.3)) - .5, j = h12(vec2(row, k)) - .5;
  float dx = calm*(a*(by*by*(.17*w + .035*j) + .0026*j) + uV1.y*(.09*(vn(vec2(floor(row/9.)*.9, k*1.7)) - .5) + .02*j)); vec2 q = vec2(p.x + dx, p.y); float s = .0018*uV1.w + .003*a*by; vec3 c = vec3(cell(q + vec2(s, 0.)).r, cell(q).g, cell(q - vec2(s, 0.)).b);
  float n = step(1. - calm*(bar*.52 + a*.0035), h12(vec2(floor(p.x*40. + h12(vec2(row, k))*40.), row + k*7.))); c = mix(c, vec3(1.20, .98, .64)*(.45 + .8*h12(vec2(row, k + 9.))), n*min(1., a*1.5)*.85); c *= 1. - (.035 + .07*a)*mod(row, 2.); c += vec3(1., .72, .36)*by*a*.09*calm; return c*uV1.z;
}`;
