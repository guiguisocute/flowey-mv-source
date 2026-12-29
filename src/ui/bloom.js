import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';
import { FLESH } from './trap.js';
import { PARTS } from '../data/giant.js';

const ACROSS = 14,
  SECT = 14,
  DEEP = 46,
  STRIPS = 5 * ACROSS + SECT + DEEP,
  SEG = 96,
  F5 = Math.PI / 5;

const SHAPE =
  LIGHT +
  `
const float F5 = ${F5.toFixed(7)};

vec2 arc(float a, float b, float t){ float k = b - a; return abs(k) < .02 ? vec2(cos(a + k*t*.5), sin(a + k*t*.5))*t : vec2(sin(a + k*t) - sin(a), cos(a) - cos(a + k*t))/k; }
vec2 rolled(float t){ return vec2(cos(t), sin(t)); }

float broad(float t){ return t < .26 ? 1. : pow(max(1. - pow((t - .26)/.74, 1.35), 0.), .85); }

float pleat(float j, float l, float w, float ph){ float d = exp(-l/170.), f = w*9.42 + .9*sin(l*.011 + j*3. + ph*.6) + j; return 4.*d*cos(f) - 22.*pow(abs(w), 10.)*exp(-l/420.) + 9.*exp(-w*w*40.)*exp(-l/300.); }
vec4 row(int k, float j){ return T(k, j < .5 ? 3 : 2); }

vec3 petal(int k, float j, float t, float w){
  vec4 A = T(k, 1), B = row(k, j), S = T(k, 8), O = T(k, 4); float star = T(k, 2).w, l = t*B.z, f = F5*mix(1., broad(t), star); vec2 a = arc(B.x, B.y, t)*B.z; float r = max(A.w + a.x, 0.), z = a.y; vec2 q = r*vec2(cos(f*w), sin(f*w));
  if(j < .5 && B.w > 0.){ float s = smoothstep(0., 420., l), y = w*mix(r*sin(f), B.w, s); q = vec2(mix(q.x, r + 26.*w*w*s, smoothstep(0., 260., l)) + s*(8.*sin(l*.019 + O.x) + 3.*sin(l*.041 + O.x*1.7 + w*2.)), y); vec4 N = T(k, 9); if(N.z > 0.){ float d = length(vec2(l - N.x, (w - N.y)*B.w))/N.z; q.x += N.w*exp(-d*d); } }
  else { z += star*(t*(26.*sin(t*9. + j*2. + O.x*.5) + 46.*w*w) - 10.*exp(-w*w*60.)*smoothstep(0., .1, t)); }
  z += star*pleat(j, l, w, O.x)*(j < .5 && B.w > 0. ? .6 : 1.);
  float g = j*2.*F5 + 1.5707963, c = cos(g), n = sin(g); return vec3((q.x*c - q.y*n)*S.x, (q.x*n + q.y*c)*S.y, z*S.z);
}

vec3 lip(int k, float f, float s){ vec4 A = T(k, 1), O = T(k, 4), S = T(k, 8); float a = mix(-.95, 3.5, s), g = cos(5.*(f - 1.5707963)), fat = 1. - .06*g + O.w*.16*sin(2.*f - O.z) + O.w*.09*sin(5.*f + O.z*1.7), r = (A.x + A.y)*(1. - .035*g) - A.y*fat*cos(a); return vec3(rolled(f)*r*S.xy, A.z*fat*sin(a)*S.z); }
float gorge(float d){ return .12*d + .88*d*d; }

vec3 throat(int k, float f, float d){ vec4 A = T(k, 1), O = T(k, 4), D = T(k, 5), S = T(k, 8); float z = gorge(d)*D.x, r = A.x + .40*A.y + T(k, 6).w*smoothstep(0., 1., d*1.1), n = pow(.5 + .5*sin(z*.0125 - O.x + .35*sin(f*2. + z*.004)), 2.5); r *= 1. - O.y*n*smoothstep(0., .10, d) + .03*sin(f*3. + z*.006); if(d > .9995 && T(k, 14).y < .5) r = 0.; return vec3(rolled(f)*r*S.xy, (-.80*A.z - z)*S.z); }
vec3 put(int k, vec3 p){ vec4 A = T(k, 0); return vec3(turn(p.xy, A.w), p.z) + A.xyz + T(k, 7).xyz*uV3.w; }
`;
const PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${STRIPS}, j = int(i) - k*${STRIPS}; vec4 A = T(k, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(T(k, 1).w <= 0.) return; vec3 p, u, v; float tau = 6.2831853;
  if(j < ${5 * ACROSS}){ float n = float(j/${ACROSS}), w = (float(j % ${ACROSS}) + a.y*.5 + .5)/${ACROSS}.*2. - 1., t = n < .5 && T(k, 3).w > 0. ? pow(a.x, 1.5) : pow(a.x, 1.2), e = .004, t0 = max(t - e, 0.), t1 = min(t + e, 1.); p = petal(k, n, t, w); u = petal(k, n, t1, w) - petal(k, n, t0, w); v = petal(k, n, max(t, .003), min(w + .03, 1.)) - petal(k, n, max(t, .003), max(w - .03, -1.)); N = cross(u, v); C = vec4(t*row(k, n).z, w, 1. + n, 1.); }
  else if(j < ${5 * ACROSS + SECT}){ if(T(k, 1).y <= 0.) return; float s = (float(j - ${5 * ACROSS}) + a.y*.5 + .5)/${SECT}., f = a.x*tau; p = lip(k, f, s); u = lip(k, f + .02, s) - lip(k, f - .02, s); v = lip(k, f, s + .02) - lip(k, f, s - .02); N = cross(u, v)*-1.; C = vec4(a.x, s, 7., 1.); }
  else { if(T(k, 1).x <= 0.) return; float d = (float(j - ${5 * ACROSS + SECT}) + a.y*.5 + .5)/${DEEP}., f = a.x*tau; p = throat(k, f, d); u = throat(k, f + .02, d) - throat(k, f - .02, d); v = throat(k, f, d + .004) - throat(k, f, max(d - .004, 0.)); N = cross(v, u)*-1.; C = vec4(a.x, gorge(d)*T(k, 5).x, 8., 1.); }
  P = put(k, p); N = vec3(turn(N.xy, A.w), N.z); N /= max(length(N), 1e-6);
}`;

const HAIRS = 1500,
  EDGE = 420,
  SPAN = 1500,
  HAIR = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${HAIRS + EDGE}, n = int(i) - k*${HAIRS + EDGE}; vec4 A = T(k, 0), H = T(k, 11); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(T(k, 1).w <= 0. || H.y <= 0. || T(k, 3).w <= 0.) return; float f = float(n), h0 = h12(vec2(f, 1.7)), h1 = h12(vec2(f, 5.3)), h2 = h12(vec2(f, 9.1)), h3 = h12(vec2(f, 13.7)); if(h2 > H.z) return;
  float roll = T(k, 5).w + T(k, 7).w*uV3.w, j = 0., l, w; if(n < ${HAIRS}){ l = 40. + mod(h0*${SPAN}. - roll, ${SPAN}.); w = (h1*2. - 1.)*.985; } else { j = 1. + floor(h3*4.); l = 330. + mod(h0*800. - roll, 800.); w = (h1 < .5 ? -1. : 1.)*(.93 + .07*h12(vec2(f, 3.3))); }
  float L = row(k, j).z, t = l/L; if(t >= .97) return; vec3 p = petal(k, j, t, w), u = petal(k, j, t + .004, w) - petal(k, j, t - .004, w), v = petal(k, j, t, min(w + .04, 1.)) - petal(k, j, t, max(w - .04, -1.)), up = normalize(cross(u, v)), e = normalize(u);
  vec4 Z = T(k, 12); float flat_ = j < .5 && Z.w > 0. ? 1. - .85*smoothstep(Z.w, Z.w*.5, length(vec2(l - Z.x - Z.w*.35, w*T(k, 3).w - Z.y))) : 1., s = a.x, x = -H.x*(.72 + .5*h3) + H.w*sin(uT*31. + f)*.12, lie = x;
  vec3 side = normalize(v)*(h3 - .5)*1.1; float len = H.y*(.6 + .8*h2)*flat_; vec3 dir = normalize(up*(1. - .55*abs(lie)*s) + e*lie*(.55 + 1.1*s) + side*s); p += dir*len*s + up*1.; vec3 q = put(k, p), see = normalize(uEye - q), D = vec3(turn(dir.xy, A.w), dir.z), c = cross(D, see); float wide = 1.5*(1. - s*s*s);
  P = q + c/max(length(c), 1e-3)*a.y*max(wide, .35); N = normalize(mix(see, vec3(turn(up.xy, A.w), up.z), .5)); C = vec4(s, 0., h3, 1.);
}`,
  HAIRY = `
vec4 shade(){ int k = int(id)/${HAIRS + EDGE}; vec3 col = mix(vec3(.46, .15, .17), vec3(.95, .88, .70), C.x*(.4 + .8*C.z))*(1. - .35*abs(a.y)); return vec4(lit(col*T(k, 6).rgb, normalize(N), P, 1., .2, floor(gl_FragCoord.xy/2.)), 1.); }`;

const CIRCLES = [
    [196, 20, 132],
    [140, 15, 112],
    [88, 10, 92],
    [30, 6, 74],
  ],
  MOST = 20,
  THORNS = 27,
  SPINE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${4 * MOST + THORNS}, n = int(i) - k*${4 * MOST + THORNS}, c = n/${MOST}, m = n % ${MOST}; vec4 A = T(k, 0), Z = T(k, 12);
  if(n >= ${4 * MOST}){
    m = n -${4 * MOST}; vec4 G = T(k, 15); float g = G[m % 3]; P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(g <= 0. || T(k, 1).x <= 0.) return; float h = h12(vec2(float(m), 4.7)), h2 = h12(vec2(float(m), 9.9)), s = a.x, f = (float(m) + .5 + .5*(h - .5))/${THORNS}.*6.2831853; vec3 b = lip(k, f, .16 + .10*h2), to = vec3(T(k, 14).zw, G.w), d = to - b; float L = length(d), len = max(L - 12., 6.)*g; d /= L;
    vec3 p = b + d*len*s + vec3(rolled(f + 1.5708)*(h2 - .5)*30., 26. + 20.*h)*sin(3.14159*min(s*1.02, 1.))*g, p1 = b + d*len*(s + .02) + vec3(rolled(f + 1.5708)*(h2 - .5)*30., 26. + 20.*h)*sin(3.14159*min((s + .02)*1.02, 1.))*g; vec3 q = put(k, p), see = normalize(uEye - q), D = normalize(put(k, p1) - q), x = cross(D, see); x /= max(length(x), 1e-3); P = q + x*a.y*max((6.5 + 2.5*h)*(1. - pow(s, 1.6))*(.5 + .5*g), .3); N = x; C = vec4(s, a.y, h, 1.); return; } float g = T(k, 13)[c]; P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(g <= 0. || T(k, 3).w <= 0.) return; const vec3 R[4] = vec3[4](${CIRCLES.map((q) => `vec3(${q.map((v) => v + '.').join(', ')})`).join(', ')}); if(float(m) >= R[c].y) return;
  float h = h12(vec2(float(n), 3.1)), h2 = h12(vec2(float(n), 8.3)), gap = c == 3 ? 0. : 1.15, f = 1.5707963 + gap*.5 + (float(m) + .5 + .35*(h - .5))/R[c].y*(6.2831853 - gap), r = R[c].x*(1. + .10*(h2 - .5)), L = T(k, 3).z, W = T(k, 3).w, l = Z.x + r*sin(f), w = (Z.y + r*cos(f))/W; vec3 p = petal(k, 0., l/L, w), u = petal(k, 0., l/L + .004, w) - petal(k, 0., l/L - .004, w), v = petal(k, 0., l/L, w + .04) - petal(k, 0., l/L, w - .04), up = normalize(cross(u, v)), in_ = -normalize(normalize(u)*sin(f) + normalize(v)*cos(f));
  float s = a.x, len = R[c].z*(.85 + .3*h)*g, b = Z.z*(.55 + .5*s); vec3 d = up*cos(b) + in_*sin(b); p += d*len*s - up*3.; vec3 q = put(k, p), see = normalize(uEye - q), D = normalize(vec3(turn(d.xy, A.w), d.z)), x = cross(D, see); x /= max(length(x), 1e-3); float wide = 7.*(.55 + .45*g)*(1. - pow(s, 1.25))*(1. + .5*exp(-s*22.));
  P = q + x*a.y*max(wide, .3); N = x; C = vec4(s, a.y, h, 1.);
}`,
  SPINY = `
vec4 shade(){ int k = int(id)/${4 * MOST + THORNS}; vec3 see = normalize(uEye - P), n = normalize(N*C.y + see*sqrt(max(1. - C.y*C.y, 0.))); vec3 col = mix(vec3(.62, .20, .14), vec3(.17, .022, .03), smoothstep(.0, .30, C.x)); col = mix(col, vec3(1., .90, .70), smoothstep(.80, .93, C.x)); if(abs(C.y) > .80) col *= .22; vec3 o = lit(col*T(k, 6).rgb*1.5, n, P, 1., 0., floor(gl_FragCoord.xy/2.)); return vec4(o + vec3(.55, .42, .36)*smoothstep(.16, .04, abs(C.y + .34))*smoothstep(.10, .3, C.x)*(1. - C.x), 1.); }`;
const [FX, FY, FW, FH] = PARTS.flesh[0],
  TILE = 1000,
  TILE_G = 520;
const SHADE = `${FLESH}

float passes(int k, vec2 d, float in_){ vec4 M = T(k, 16); vec3 e = P - uEye; float D = max(-e.z, 1.); vec2 m = e.xy/D; mat2 J = mat2(dFdx(m), dFdy(m)); if(abs(determinant(J)) < 1e-14) return 0.; vec2 g = inverse(J)*((M.xy + m*M.z)/D + vec2(m.x*m.y, 1. + m.y*m.y)*M.w); return clamp(3.*(abs(in_*T(k, 17).x + dot(d, g)) - 16.), 0., 160.); }

vec3 smeared(sampler2D t, vec2 h, float lod, float run, float tile, float texels){ vec3 c = vec3(0.); lod = max(lod, log2(max(run/8.*texels/tile, 1.))); for(int i = 0; i < 8; i++){ vec3 v = textureLod(t, h + vec2(0., (float(i) - 3.5)/8.*run/tile), lod).rgb; c += v*v; } return sqrt(c/8.); }
vec4 shade(){
  int k = int(id)/${STRIPS}, kind = int(C.z + .5); vec4 D = T(k, 5), G = T(k, 6); float dot_ = max(D.z, .5), roll = D.w + T(k, 7).w*uV3.w, run0 = passes(k, vec2(dFdx(C.x), dFdy(C.x)), 1.), run1 = passes(k, vec2(dFdx(C.y), dFdy(C.y)), -1.), run = kind == 8 ? run1 : run0, still = 1. - smoothstep(4., 40., run), far = pow(mix(1., .10 + .90*smoothstep(250., 1700., length(uEye - P)), T(k, 17).y), .45), l0, l1, l2; vec3 see = normalize(uEye - P), n = normalize(N), col, o; bool back = dot(n, see) < 0.; vec2 q, z, e; if(back) n = -n;
  if(kind < 6){
    float j = float(kind - 1), l = C.x, w = C.y; vec4 B = row(k, j); float star = T(k, 2).w, wide = j < .5 && B.w > 0. ? B.w : 300., t = l/B.z; if(j < .5 && star > .95) back = false;
    if(back){
      q = floor(vec2(l, w*wide)/dot_); float g = (j*2. + w)*F5 + 1.5707963, r = max(1. - t, 0.); vec2 u = .5 + .5*r*rolled(g); col = texelFetch(uPe, ivec2(vec2(${FX}., ${FY}.) + vec2(${(FW * 0.1).toFixed(1)}, ${(FH * 0.24).toFixed(1)}) + u*vec2(${(FW * 0.8).toFixed(1)}, ${(FH * 0.72).toFixed(1)})), 0).rgb*1.12; float seam = smoothstep(.80, 1., abs(w)); col = mix(col, vec3(.30, .11, .10), .75*seam*smoothstep(0., .1, star)); o = lit(col*G.rgb, n, P, 1., .08, q); return vec4(o, 1.); }
    vec2 c = vec2(.5 + .5*w, (l + roll)/${TILE}. + .37*j); q = vec2(floor((l + roll)/dot_), floor(w*wide/dot_)); vec2 h = vec2(.5 + .5*(q.y + .5)*dot_/wide, (q.x + .5)*dot_/${TILE}. + .37*j); float lod = max(log2(max(max(length(dFdx(c)), length(dFdy(c))), dot_/${TILE}.)*1300.) - .4, 0.); e = vec2(dot_*1.3)/vec2(2.*wide, ${TILE}.);
    col = textureLod(uPa, h, lod).rgb; l0 = grey(col); l1 = grey(textureLod(uPa, h + vec2(0., e.y), lod).rgb); l2 = grey(textureLod(uPa, h + vec2(e.x, 0.), lod).rgb); n = rough(n, l0, l1, l2, 1.4*still); if(run > 1.){ col = smeared(uPa, h, lod, run, ${TILE}., 1536.); l0 = grey(col); }
    float fold = pleat(j, l, w, T(k, 4).x)*star; col *= clamp(.96 + fold*.030, .42, 1.18); vec4 H = T(k, 10); if(j < .5 && H.z > 0.){ vec2 d = vec2((l - H.x)*.8, (w - H.y)*wide)/H.z; col *= 1. - H.w*smoothstep(1., .25, length(d)); } float free = smoothstep(.22, .34, t)*star, rim_ = smoothstep(.86, .99, abs(w) + .05*(vn(q*.2) - .5)); if(j < .5 && B.w > 0.) free = smoothstep(200., 420., l); col = mix(col, vec3(.30, .05, .07)*(.45 + .8*l0), rim_*free); col *= mix(.55, 1., smoothstep(0., .035, 1. - abs(w) + free))*mix(.16, 1., smoothstep(-20., 150., l));
    o = lit(col*G.rgb, n, P, 1., .05, q)*far; if(D.y > 0.) o = max(o, col*G.rgb*steps(D.y, uV3.z, q)); return vec4(o, 1.);
  }
  if(kind == 7){
    if(back) return vec4(0.); vec4 A = T(k, 1); float round_ = 6.2831853*(A.x + A.y), up = 3.4*A.y; q = floor(vec2(C.x*round_, C.y*up)/dot_); vec2 h = (q + .5)*dot_/vec2(round_, up); float lod = max(log2(dot_/round_*1024.), 0.); col = textureLod(uPd, h, lod).rgb; l0 = grey(col); l1 = grey(textureLod(uPd, h + vec2(dot_/round_, 0.), lod).rgb); l2 = grey(textureLod(uPd, h + vec2(0., dot_/up), lod).rgb); float b0 = vn(q*.13) + .5*vn(q*.31), b1 = vn((q + vec2(1.5, 0.))*.13) + .5*vn((q + vec2(1.5, 0.))*.31), b2 = vn((q + vec2(0., 1.5))*.13) + .5*vn((q + vec2(0., 1.5))*.31); n = rough(n, b0, b1, b2, .9);
    float wet = smoothstep(.30, .72, l0); col = mix(col, vec3(.30, .03, .05), .85*wet); col *= mix(.18, 1., smoothstep(.04, .34, C.y))*mix(.30, 1., smoothstep(1., .80, C.y)); o = lit(col*G.rgb*.70, n, P, 1., .10 + 1.1*wet*wet, q)*far; if(D.y > 0.) o = max(o, col*G.rgb*steps(D.y, uV3.z, q)); return vec4(o, 1.);
  }

  if(back) return vec4(0.); float r = T(k, 1).x, wide = 6.2831853*r; vec2 c = vec2(C.x*3., (C.y - roll)/${TILE_G}.); q = floor(vec2(C.x*wide, C.y - roll)/dot_); vec2 h = (q + .5)*dot_/vec2(wide/3., ${TILE_G}.); float lod = max(log2(max(max(length(dFdx(c)), length(dFdy(c))), dot_/${TILE_G}.)*1024.) - .3, 0.); lod = min(lod, 7.);
  col = textureLod(uPb, h, lod).rgb; l0 = grey(col); l1 = grey(textureLod(uPb, h + vec2(dot_*3./wide, 0.), lod).rgb); l2 = grey(textureLod(uPb, h + vec2(0., dot_/${TILE_G}.), lod).rgb); n = rough(n, l0, l1, l2, 1.9*still); if(run > 1.){ col = smeared(uPb, h, lod, run, ${TILE_G}., 1024.); l0 = grey(col); } col *= mix(.45, 1., smoothstep(0., 60., C.y))*vec3(1.12, .72, .68)*(.45 + .95*smoothstep(.22, .62, l0));
  float dusk = T(k, 14).x; o = far*lit(col*G.rgb, n, P, 0., .5*(1. - dusk), q)*mix(1., .02 + .36*exp(-C.y/90.), dusk); float deep = exp(-C.y/T(k, 5).x*2.6)*T(k, 8).w; if(deep > .003) o = max(o, shown(pow(col, vec3(2.2))*vec3(1.25, .20, .16)*deep*(.35 + .65*max(dot(n, vec3(0., 0., 1.)), 0.)), q)); return vec4(o, 1.);
}`;

export async function blooms(S, him, { n = 1, order = 9.9, ...o } = {}) {
  const [a, b, r, parts] = await Promise.all(
      ['bloom/skin.jpg', 'bloom/gullet.jpg', 'bloom/ring.jpg', 'giant/parts.png'].map((f) => S.image(`assets/${f}`)),
    ),
    D = table(S, n, 18),
    gl = S.gl,
    RAD = Math.PI / 180;
  for (const [t, x, y] of [
    [a, gl.CLAMP_TO_EDGE, gl.REPEAT],
    [b, gl.MIRRORED_REPEAT, gl.REPEAT],
    [r, gl.REPEAT, gl.CLAMP_TO_EDGE],
  ]) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, x);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, y);
  }
  const p = him.lend(
    swarm(S, {
      n: n * STRIPS,
      seg: SEG,
      lib: SHAPE,
      piece: PIECE,
      shade: SHADE,
      texs: [a, b, D.tex, r, parts],
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      order,
      ...o,
    }),
  );
  const fur = him.lend(
    swarm(S, {
      n: n * (HAIRS + EDGE),
      seg: 4,
      lib: SHAPE,
      piece: HAIR,
      shade: HAIRY,
      texs: [null, null, D.tex],
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      order: order + 0.002,
      ...o,
    }),
  );
  const spines = him.lend(
    swarm(S, {
      n: n * (4 * MOST + THORNS),
      seg: 12,
      lib: SHAPE,
      piece: SPINE,
      shade: SPINY,
      texs: [null, null, D.tex],
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      order: order + 0.003,
      ...o,
    }),
  );
  return {
    plate: p,
    set(L) {
      if (L.length > n) throw new Error(`blooms: ${L.length} of ${n}`);
      D.data.fill(0);
      L.forEach((q, i) => {
        const row = (r, v) => D.data.set(v, (r * n + i) * 4),
          way = ([u, v, l, w = 0]) => [u * RAD, v * RAD, l, w];
        row(0, [q.x, q.y, q.z || 0, q.turn || 0]);
        row(1, [q.hole || 0, q.thick || 0, q.high || 0, q.foot]);
        row(2, [...way(q.petals).slice(0, 3), q.star ?? 1]);
        row(3, q.tongue ? way(q.tongue) : [...way(q.petals).slice(0, 3), 0]);
        row(4, [q.wave || 0, q.swallow || 0, ...(q.wobble || [0, 0])]);
        row(5, [q.deep || 3000, q.own || 0, q.dot || 1.8, q.roll || 0]);
        row(6, [...(q.tint || [1, 1, 1]), q.belly || 0]);
        row(7, q.to || [0, 0, 0, 0]);
        row(8, [q.wide ?? 1, q.tall ?? 1, q.puff ?? 1, q.end || 0]);
        row(9, q.press || [0, 0, 0, 0]);
        row(10, q.shade || [0, 0, 0, 0]);
        row(11, q.hair || [0, 0, 0, 0]);
        row(12, q.spines || [0, 0, 0, 0]);
        row(13, q.up || [0, 0, 0, 0]);
        row(14, [q.dusk || 0, q.open ? 1 : 0, ...(q.holds || [0, 0]).slice(0, 2)]);
        row(15, [...(q.thorns || [0, 0, 0]), q.holds ? q.holds[2] : 0]);
        row(16, (q.goes || [0, 0, 0, 0]).slice(0, 4));
        row(17, [q.goes ? q.goes[4] : 0, q.near || 0, 0, 0]);
      });
      D.put();
      p.vis = L.length > 0;
      fur.vis = L.some((q) => q.hair && q.hair[1] > 0);
      spines.vis = L.some((q) => (q.up && q.up.some((v) => v > 0)) || (q.thorns && q.thorns.some((v) => v > 0)));
    },
  };
}

export const shut = (foot, a, b) => {
  const R = Math.PI / 180,
    k = (b - a) * R;
  return -foot / ((Math.sin(b * R) - Math.sin(a * R)) / k);
};

export const onTongue = (q, l, w = 0) => {
  const R = Math.PI / 180,
    [a, b, L, W] = q.tongue,
    t = l / L,
    k = (b - a) * R,
    u = a * R,
    [ax, ay] =
      Math.abs(k) < 0.02
        ? [Math.cos(u + k * t * 0.5) * t, Math.sin(u + k * t * 0.5) * t]
        : [(Math.sin(u + k * t) - Math.sin(u)) / k, (Math.cos(u) - Math.cos(u + k * t)) / k],
    r = Math.max(q.foot + ax * L, 0),
    ph = q.wave || 0,
    st = (x, c, d) => {
      const v = Math.max(0, Math.min(1, (x - c) / (d - c)));
      return v * v * (3 - 2 * v);
    },
    s = st(l, 0, 420),
    g = st(l, 0, 260),
    broad = t < 0.26 ? 1 : Math.max(1 - ((t - 0.26) / 0.74) ** 1.35, 0) ** 0.85,
    f = F5 * (1 + (broad - 1) * (q.star ?? 1)),
    cx = r * Math.cos(f * w);
  let x =
    cx +
    (r + 26 * w * w * s - cx) * g +
    s * (8 * Math.sin(l * 0.019 + ph) + 3 * Math.sin(l * 0.041 + ph * 1.7 + w * 2));
  const y = w * (r * Math.sin(f) + (W - r * Math.sin(f)) * s);
  if (q.press && q.press[2]) {
    const d = Math.hypot(l - q.press[0], (w - q.press[1]) * W) / q.press[2];
    x += q.press[3] * Math.exp(-d * d);
  }
  return [q.x - y * (q.wide ?? 1), q.y + x * (q.tall ?? 1), (q.z || 0) + ay * L * (q.puff ?? 1)];
};
