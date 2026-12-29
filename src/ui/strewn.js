const HEART =
  'float dot2(vec2 v){ return dot(v, v); } float sdHeart(vec2 p){ p.x = abs(p.x); if(p.y + p.x > 1.) return sqrt(dot2(p - vec2(.25, .75))) - .35355; return sqrt(min(dot2(p - vec2(0., 1.)), dot2(p - .5*max(p.x + p.y, 0.))))*sign(p.x - p.y); }\n';

export const BURST = `
vec4 draw(vec2 q){ vec2 p = q - uSize*.5; float t = uV0.y, d = length(p), a = atan(p.y, p.x), far = uV1.x, F = uV0.x + far*(1. - exp(-t/.085)), k = exp(-t/.16), ray = .45 + .75*vn(vec2(a*5.5 + uV0.z, 3.)) , band = exp(-pow((d - F*ray)/(7. + 26.*t/.16*k + 6.), 2.)), clod = smoothstep(.36, .62, vn(vec2(a*13. + uV0.z, d/11. - t*26.)));
  float sand = 5.4*k*band*clod, clear = -7.*smoothstep(F*.92, F*.35, d)*exp(-t/.055); return vec4(clear + sand*(1. - uV0.w), sand*uV0.w, 0., 0.); }`;

export const HOLES = `
vec4 draw(vec2 q){ float T = 0.; for(int i = 0; i < 17; i++){ vec4 h = uX[i]; if(h.w <= 0.) continue; vec2 p = q - h.xy; float r = h.z*h.w; if(abs(p.x) > r + 12. || abs(p.y) > r + 12.) continue; float d = length(p), a = atan(p.y, p.x); d += h.z*.26*(vn(vec2(a*2.4 + float(i)*7., 1.)) - .5) + h.z*.12*(vn(vec2(a*7. + float(i), 5.)) - .5); T += -9.*smoothstep(r + 1.1, r - 1.1, d) + 1.3*exp(-pow((d - r - 2.6)/2., 2.)); } return vec4(T, 0., 0., 0.); }`;

export const LINE = `
vec4 draw(vec2 q){ float e = min(q.y, uSize.y - q.y), w = uV0.y*(1. - uV0.x)*sqrt(clamp(e/max(uV0.z, .01), 0., 1.)), d = abs(q.x - uSize.x*.5) + 1.6*(vn(vec2(q.y/5., 3.)) - .5); return vec4((-8.*smoothstep(w + 1.2, w - 1.2, d) + .9*exp(-pow((d - w - 2.6)/2.2, 2.))*(1. - uV0.x))*smoothstep(-1., 3., e)*step(.05, w), 0., 0., 0.); }`;

export const FALSE =
  HEART +
  `
vec4 draw(vec2 q){
  vec2 p = q - uSize*.5; float S = uV0.x, s = uV0.z, k = floor(uV0.y + .5); p += S*.05*(vec2(vn(p/(4. + S*.12) + s*3.1), vn(p/(4. + S*.12) - s*5.7)) - .5) + S*.05*(vec2(h12(vec2(s, 1.)), h12(vec2(s, 2.))) - .5); vec2 u = p/S + vec2(0., .58); float d = sdHeart(k == 2. ? vec2(u.x, 1.16 - u.y) : u);
  if(k == 0.) d = min(d, length(u - vec2(0., .98)) - .27); if(k == 1.) d = min(sdHeart((u - vec2(.20, 0.))*1.08), sdHeart((u + vec2(.20, 0.))*1.08)); if(k == 3.) d = max(d, -sdHeart((vec2(u.x, 1.02 - u.y) - vec2(0., .10))*2.1)/2.1); if(k == 4.) for(int i = 0; i < 5; i++){ float x = (float(i) - 2.)*.21 + .05*h12(vec2(s, float(i))), l = .92 + .55*h12(vec2(float(i), s + 4.)); d = min(d, length(vec2(u.x - x, u.y - clamp(u.y, .7, l))) - .062); }
  d = d*S + (1. - uV0.w)*S*.62 + 3.4*(vn(p/3.4 + s) - .5); return vec4(-6.*smoothstep(6.6, 3.6, d + 2.*(vn(p/6.) - .5))*uV0.w + .9*exp(-pow((d - 9.)/2.6, 2.))*uV0.w, smoothstep(1.2, -1.2, d)*(3. + 2.4*(1. - exp(min(d, 0.)/(3. + S*.10)))), 0., 0.);
}`;

export const CLOVER = `
vec4 draw(vec2 q){ vec2 u = q/uSize; if(min(min(u.x, u.y), min(1. - u.x, 1. - u.y)) < .004) return vec4(0.); vec3 c = texture(uPa, vec2((uV0.x + u.x)*.25, u.y)).rgb; float on_ = smoothstep(.985, .90, min(c.r, c.b)); return vec4(-6.*on_*uV0.y, 0., on_*(.06 + 1.5*-log(clamp(dot(c, vec3(.30, .55, .15))*1.12, .03, 1.)))*uV0.y, 0.); }`;

export const BUTTON = `
vec4 draw(vec2 q){ vec2 u = (q - uSize*.5)/uV0.y + vec2(55., 21.); float out_ = max(max(-u.x, u.x - 110.), max(-u.y, u.y - 42.))*uV0.y; vec4 t = texture(uPa, (vec2(110., uV0.x > .5 ? 126. : 0.) + clamp(u, vec2(.5), vec2(109.5, 41.5)))/vec2(440., 168.)); float on_ = smoothstep(.30, .55, max(t.r, max(t.g, t.b))*t.a)*step(out_, 0.); float in_ = smoothstep(1., -1., out_); return vec4(uV0.z*(6.*smoothstep(7., 1., out_ + 5.*(vn(q/4.) - .5)) + 60.*in_ - 150.*on_), -20.*in_, 0., 0.); }`;

export const HAND = `
vec4 at(vec2 q, float l){ if(q.x > uV0.x - 2.){ float k = mod(q.x - uV0.x + 2., 2.*uV0.z); q.x = uV0.x - 2. - (k < uV0.z ? k : 2.*uV0.z - k); } vec2 u = q/uV0.xy; return u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec4(0.) : textureLod(uPa, u, l); }
vec4 draw(vec2 q){ float l = log2(max(max(length(dFdx(q)), length(dFdy(q))), 1.)); vec4 c = at(q, max(0., l - .25)); if(c.a < .004) return vec4(0.); vec3 b = pow(c.rgb/c.a, vec3(.94))*uV0.w; float edge = 1. - smoothstep(.52, .98, at(q + vec2(0., 6.), 4.6).a), lum = dot(b, vec3(.35, .5, .15)); b += uV1.rgb*edge*(.16 + .75*lum); return vec4(b*c.a, c.a); }`;

export const ECHO = `
vec4 draw(vec2 q){ vec2 p = (q - uSize*.5)/uV0.x; p.y = -p.y; float k = uV0.y, a = abs(p.x), n = 1.3*(1. - k)*(vn(q/3. + uV0.z) - .5)*4., d = max(max(a - 8., -p.y - 7.), max(a + p.y - 8.6, -p.y - 7. + 2.6*step(a, 2.) + step(6., a))) + n; float in_ = smoothstep(.5, -.5, d); return vec4(-6.*k*smoothstep(1.9, 1.1, d), in_*1.5*k*k, -3.*in_, 0.); }`;

export const GATHER = `
vec4 draw(vec2 q){ vec2 p = q - uSize*.5; float S = uV0.w, d = length(p), t = uV0.y, k = uV0.x, T = 0., Y = 0.; vec2 n = p/max(d, 1.); if(d > S) return vec4(0.);
  for(int i = 0; i < 3; i++){ float m = 17. + 8.*float(i), a = atan(p.y, p.x)/6.28318*m, c = floor(a + .5), h = h12(vec2(mod(c, m), float(i)*7. + uV0.z)), u = fract(t*(.30 + .22*h) + h*7.), far = S*(1. - u*u)*(.62 + .38*h), w = (1.1 + 2.0*h)*(.45 + .55*k), side = abs(a - c)/m*6.28318*d, l = d - far, L_ = 16. + 60.*u; float o = smoothstep(w + 1., w - .6, side)*smoothstep(-3., 1., l)*smoothstep(L_, L_*.35, l)*smoothstep(0., .22, u)*step(26., d); T -= 6.5*o; Y += o*step(.55, h)*2.4*smoothstep(w, 0., side); }
  for(int i = 0; i < 2; i++){ float u = fract(t*.25 + .5*float(i)), r = mix(S*.80, 22., u*(2. - u)), w = mix(1.0, 4.4, u)*(.5 + .5*k), e = abs(d - r + 2.*(vn(p/6.) - .5)); T += (-6.5*smoothstep(w + 1.2, w - 1., e) + .9*exp(-pow((e - w - 2.5)/2., 2.)))*smoothstep(0., .25, u)*k; }
  return vec4(T, Y, 0., 0.); }`;

export const BEAM = `
vec4 draw(vec2 q){ float x = q.x - uSize.x*.5, W = uV0.x, t = uV0.y, a = abs(x), side = sign(x), y = q.y, in_ = step(uV1.x - 3., y)*step(y, uV1.y); if(W < .3 || in_ < .5) return vec4(0.);
  float up = clamp((y - uV1.x + 3.)/(W*2.1), 0., 1.), low = uV1.w > 0. ? clamp((uV1.y - y)/(W*uV1.w), 0., 1.) : 1., e = W*mix(pow(up*(2. - up), .62), 1., 1. - uV1.z)*(.12 + .88*low*(2. - low)) + (3. + .10*W)*(vn(vec2(y/26. + t*6., side*3. + uV0.z)) - .5) + 3.*(vn(vec2(y/5. + t*14., side)) - .5), d = a - e, k = uV0.w;
  float ends = smoothstep(0., 90., y - uV1.x)*smoothstep(-2., 46., uV1.y - y), bank = 6.*exp(-pow((d - 7.)/7., 2.)) + ends*(5.*k*smoothstep(.42, .72, vn(vec2((d - t*74.)/22., y/15. + side*9.)))*exp(-max(d, 0.)/(26. + 90.*k))*step(0., d) + 4.*k*smoothstep(.55, .75, vn(vec2((d - t*120.)/9., y/6. + side*5.)))*exp(-max(d, 0.)/120.)*step(0., d));
  return vec4(-22.*smoothstep(1.5, -1.5, d) + bank, 1.7*k*ends*smoothstep(.70, .82, vn(vec2((d - t*96.)/7., y/6. + 40.)))*step(0., d)*exp(-max(d, 0.)/60.), 0., 0.); }`;

export const BLACK = `
vec4 draw(vec2 q){ float x = q.x - uSize.x*.5, W = uV0.x, t = uV0.y, y = q.y; if(W < .3 || y < uV1.x || y > uV1.y + 3.) return vec4(0.); float up = smoothstep(uV1.y + 3., uV1.y - W*1.1, y), e = W*sqrt(max(0., 1. - (1. - up)*(1. - up)))*(.16 + .84*pow(clamp((y - uV1.x)/92., 0., 1.), .7)) + (5. + .12*W)*(vn(vec2(y/19. - t*7., sign(x)*3. + uV0.z)) - .5), d = abs(x) - e;
  float line = pow(vn(vec2(x/5., y/140. - t*1.6)), 2.); return vec4(smoothstep(1.4, -1.4, d)*(12. + 14.*line) - 7.*smoothstep(7.5, 4.5, d)*smoothstep(-1., 1., d), 0., 0., 0.); }`;

export const MEET = `
vec4 draw(vec2 q){ vec2 p = q - uSize*.5; float k = uV0.x, t = uV0.y, W = uV0.w, d = length(p*vec2(1., 1.5)), T = 0., Y = 0.; vec2 n = p/max(length(p), 1.);
  float bow = p.y - .00042*p.x*p.x*sin(t*1.7)*.4, flat_ = exp(-pow(bow/(9. + .10*abs(p.x)), 2.)), run = vn(vec2(abs(p.x)/34. - t*9., p.y/5. + 7.*step(0., p.x))), far = exp(-abs(p.x)/(150.*k + 20.)); T += k*flat_*far*(9.*smoothstep(.46, .70, run) - 8.*smoothstep(.52, .30, run))*smoothstep(W*.35, W*.9, abs(p.x));
  for(int i = 0; i < 2; i++){ float m = 13. + 10.*float(i), a = atan(p.y, p.x)/6.28318*m, c = floor(a + .5), g = floor(t*3. + float(i)*.5), h = h12(vec2(mod(c, m) + g*3., uV0.z + float(i))), u = fract(t*3. + float(i)*.5), r = (40. + 230.*h)*k*(1. - pow(1. - u, 2.)), s = abs(a - c)/m*6.28318*length(p), l = abs(length(p) - r); float o = smoothstep(2.6, .8, s)*smoothstep(12. + 26.*h, 2., l)*(1. - u)*step(.45, abs(n.x)*.8 + .3*h); T -= 7.*o; Y += 3.*o*step(.5, h); }
  float core = smoothstep(1., .55, (length(p*vec2(1., 1.25)) + 12.*(vn(p/7. + t*5.) - .5))/(W*1.25*k + .1)); return vec4(T*(1. - core) - 24.*core, Y*(1. - core), 0., 0.); }`;

export const several = (T, n, o) => {
  const P = Array.from({ length: n }, () => T.lay(o));
  return {
    P,
    put(L, f) {
      if (L.length > n) throw new Error(`strewn: ${L.length} of ${n}`);
      P.forEach((p, i) => {
        p.vis = i < L.length;
        if (p.vis) f(p, L[i]);
      });
    },
  };
};

export const mid = (p, x, y, s = 1, rz = 0) =>
  Object.assign(p, { px: p.w / 2, py: p.h / 2, x: x - p.w / 2, y: y - p.h / 2, s, rz });
