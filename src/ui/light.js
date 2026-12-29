import { SOUL } from './pix.js';

export const ROUND = ['orange', 'yellow', 'green', 'aqua', 'blue', 'purple'];

export const EMBER = [1, 0.44, 0.03],
  LAPIS = [0.13, 0.38, 1],
  HONEY = [1, 0.7, 0.05],
  SIX = `const vec3 SIX[9] = vec3[9](${[...ROUND.map((k) => SOUL[k]), EMBER, LAPIS, HONEY].map((c) => `vec3(${c.map((v) => v.toFixed(4)).join(', ')})`).join(', ')});\n`;

export const DITHER = `
float bayer(vec2 q){ ivec2 i = ivec2(floor(q)) & 3; const float B[16] = float[16](0., 8., 2., 10., 12., 4., 14., 6., 3., 11., 1., 9., 15., 7., 13., 5.); return (B[i.x + 4*i.y] + .5)/16.; }
float steps(float v, float n, vec2 q){ return floor(clamp(v, 0., 1.)*n + bayer(q))/n; }
vec3 stepped(vec3 c, float n, vec2 q){ float m = max(c.r, max(c.g, c.b)); return m < 1e-4 ? vec3(0.) : c*(steps(min(m, 1.), n, q)*max(m, 1.)/m); }
`;

const POOL =
  SIX +
  DITHER +
  `vec4 draw(vec2 q){ vec2 g = floor(q/uV0.x), c = (g + .5)*uV0.x; vec3 o = vec3(0.); for(int i = 0; i < 6; i++){ vec4 L = uX[i]; if(L.w <= 0.) continue; vec2 d = c - L.xy; float f = 1./(1. + dot(d, d)/(L.z*L.z)); o += SIX[i]*L.w*f*f; } return vec4(stepped(o*uV0.y, uV0.z, g), 0.); }`;
export const pools = (S, o = {}) => {
  const p = S.add({ frag: POOL, w: 1280, h: 720, blend: 'add', vis: false, v0: [2.896, 0.3, 7, 0], ...o });
  p.more = new Float32Array(68);
  return p;
};

export const TAPE = `
vec3 draw(vec2 p){
  float a = uV0.x; if(a <= .001) return img(p); float row = floor(p.y*180.), k = floor(uV0.y*20.), band = exp(-pow((p.y - uV0.z)/uV0.w, 2.)), low = smoothstep(.90, 1., p.y);
  float block = vn(vec2(floor(row/7.)*.83, k*1.9)) - .5, line = h12(vec2(row, k)) - .5, dx = a*(.030*block*block*sign(block)*4. + .004*line + band*(.055 + .05*line) + low*low*(.10 + .05*line)); vec2 q = vec2(p.x + dx, p.y + a*.004*sin(p.y*9. + k));
  vec3 c = vec3(img(q + vec2(.0045*a, 0.)).r, img(q).g, img(q - vec2(.006*a, 0.)).b); float g = dot(c, vec3(.3, .55, .15)); c = mix(c, vec3(g), a*(.35 + .5*band));
  float s = step(.80, h12(vec2(floor(p.x*46. + h12(vec2(row, k + 3.))*30.), row + k*7.)))*(band*.9 + low*.7)*a; c = mix(c, vec3(.34, .37, .40), s) * (1. - .25*a*mod(row, 2.));
  if(uV1.x > 0.){ float y = p.y*7. + 1.6*vn(vec2(k*2.3, 4.)), b = floor(y), end = h12(vec2(b + 9., k)), away = length((p - uV1.zw)*vec2(1.78, 1.)); vec3 o = img(q); float mid = (b + .3)/7., free = step(uV2.x, mid)*step(mid, uV2.y); bool soul = away < .12 && o.r > .30 && o.g < o.r*.35 && o.b < o.r*.35; if(soul) c = o; else if(free < .5 && h12(vec2(b, k*3.1)) < uV1.x && fract(y) < .35 + .65*end){ vec2 g = floor(vec2((p.x + line*.02)*128., p.y*144.)); c = vec3(.92, .97, 1.)*uV1.y*step(.52, h12(g + k*17.)); } }
  return c;
}`;

export const PAUSE = `
vec3 draw(vec2 p){
  float a = uV0.x; vec3 o = img(p); if(a <= .001) return o; float k = floor(uV0.y*25.), row = floor(p.y*240.), bar = smoothstep(.050, .012, abs(p.y - .945 - .010*h12(vec2(k, 1.))));
  float away = length((p - uV1.xy)*vec2(1.7778, 1.)); if(away < uV1.z && o.r > .25 && o.g < o.r*.35 && o.b < o.r*.35) return o;
  vec2 q = p + a*vec2(.0014*(h12(vec2(row, k)) - .5) + bar*.030*(vn(vec2(row*.5, k*3.1)) - .5), .0005*(mod(k, 2.)*2. - 1.)); vec3 c = img(q); float l = dot(c, vec3(.36, .50, .14));
  c = mix(c, (l*.96 + .05*l*l)*vec3(.50, .96, 1.10), a*.90); c = mix(c, vec3(.62, .74, .78), step(.70, h12(vec2(floor(p.x*64. + h12(vec2(row, k))*40.), row + k*7.)))*bar*a*.8); return c*(1. - .20*a*mod(row, 2.));
}`;

export const REWIND = `
vec3 draw(vec2 p){
  float a = uV0.x; vec3 o = img(p); float to = length((p - uV1.xy)*vec2(1.7778, 1.)), top = max(o.r, max(o.g, o.b)); if(a <= .001 || (to < .055 && o.r > .22 && o.g < o.r*.35 && o.b < o.r*.35) || (to < uV2.x && top > .09 && min(o.r, min(o.g, o.b)) < top*.5)) return o; float k = floor(uV0.y*30.), row = floor(p.y*240.), y = p.y*uV0.w + uV0.z, i = floor(y), b = abs(fract(y) - .5)*2., wide = .20 + .16*h12(vec2(i, 5.)), bar = smoothstep(wide, wide*.40, b), by = smoothstep(wide*3., wide*.4, b), calm = smoothstep(uV1.z*.55, uV1.z, length((p - uV1.xy)*vec2(1.7778, 1.)));
  float w = vn(vec2(row*.19, k*2.3)) - .5, j = h12(vec2(row, k)) - .5; vec2 q = vec2(p.x + a*calm*(by*by*(.22*w + .04*j) + .004*j), p.y + a*.0012*(mod(k, 2.)*2. - 1.));
  float l = dot(img(q), vec3(.42, .44, .14)), m = dot(img(q + vec2(.0030*a, 0.)), vec3(.42, .44, .14)); vec3 c = pow(vec3(mix(l, m, .7), l, l), vec3(1.04))*vec3(.88, 1.04, 1.13); c *= 1. - .22*mod(row, 2.)*(1. - bar);
  float s = h12(vec2(floor(p.x*58. + h12(vec2(row, k))*50.), row + k*7.)), n = calm*max(bar*.62, uV1.w*.10); c = mix(c, vec3(.60, .70, .74)*(.35 + .9*h12(vec2(row, k + 9.))), step(1. - n, s)); c *= 1. - .75*step(1. - n*.45, h12(vec2(s*91., row + k)))*calm;
  return mix(o, c, a);
}`;

export const SNOWED = `
vec3 draw(vec2 p){
  if(uV0.x <= .001) return img(p); float k = floor(uV0.y*30.), row = floor(p.y*180.), l = length((p - uV1.xy)*vec2(1.7778, 1.)), edge = uV1.z*(.62 + .75*vn(vec2(floor(row/5.)*.9, k*1.7))) + .10*(h12(vec2(row, k)) - .5); if(l > edge) return img(p);
  float s = h12(floor(vec2(p.x*320. + 40.*h12(vec2(row, k)), p.y*180.)) + k*13.), band = vn(vec2(p.y*7. - k*.8, k)); return mix(img(p), vec3(.86, .97, 1.)*(.05 + .62*step(.44, s))*(.45 + .75*band)*(1. - .55*smoothstep(edge*.55, edge, l)), uV0.x);
}`;
export const SHAFTS =
  DITHER +
  `
vec3 draw(vec2 p){
  vec3 c = img(p); if(uV0.z <= 0.) return c; vec2 g = floor(p*ASP/uV3.x); p = (g + .5)*uV3.x/ASP; vec2 d = uV0.xy - p, to = d*ASP; float n = 56., j = bayer(g.yx), w = 1., W = 0., a = atan(to.y, to.x)/6.2831853; vec3 s = vec3(0.);
  for(float i = 0.; i < n; i++){ vec3 x = img(p + d*((i + j)/n)*uV0.w); s += min(max(x - uV1.x, 0.), 2.)*w; W += w; w *= uV1.y; }
  float e = vn(vec2(a*34. + uV1.w*.9, 3.))*vn(vec2(a*13. - uV1.w*.5, 9.)); e = mix(vn(vec2((a + 1.)*34. + uV1.w*.9, 3.))*vn(vec2((a + 1.)*13. - uV1.w*.5, 9.)), e, smoothstep(-.5, -.42, a));
  s *= uV0.z*mix(1., .25 + 2.6*e, uV1.z)*uV2.rgb/W; float m = max(s.r, max(s.g, s.b)), v = pow(m, .4545), k = (v - .09)/.91; return k <= 0. ? c : c + s*pow(steps(min(k, 1.), uV2.w, g)*max(k, 1.)/v, 2.2);
}`;
