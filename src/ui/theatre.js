import { swarm, table } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { DOTS } from './pix.js';
import { DOTS_AT, FLAT_AT } from '../data/ruins.js';

export const FLOOR = 640,
  SKY = -900,
  SKIN = [-2360, -800, 2440, 668];
const f1 = (v) => v.toFixed(1),
  vec = (r) => `vec4(${r.map(f1).join(', ')})`;

export const STANDS = {
  far: { x: 640, z: -690, k: 3.7, cut: [322, 70, -0.05, -84, 8, -0.006] },
  near: { x: 640, z: -440, k: 3.6, cut: [302, 58, 0.075, 92, 6, 0.055] },
  tree: { x: 96, z: -238, k: 2.75, cut: [160, 206, 0.2, 66, 10, 0.17] },
  wall: { x: 1300, z: -196, k: 3.1, cut: [90, 64, 0.28, 128, 14, 0.03] },
};

export const onCard = (n, u, v) => {
  const q = STANDS[n],
    r = FLAT_AT[n];
  return [q.x + (u - r[2] / 2) * q.k, FLOOR + (v - r[3]) * q.k, q.z];
};

const LAMPS =
  DITHER +
  DOTS +
  `
vec4 T(int i, int r){ return texelFetch(uPc, ivec2(i, r), 0); }
float covered(vec3 P, vec3 L){
  float s = 0.; for(int k = 0; k < 4; k++){ vec4 A = uX[2*k], R = uX[2*k + 1]; if(A.w <= 0. || A.z < P.z + 12.) continue; vec3 Q = L + (P - L)*((A.z - L.z)/(P.z - L.z)); vec2 u = (Q.xy - A.xy)/A.w + vec2(R.z*.5, R.w); if(u.x < 0. || u.y < 0. || u.x > R.z || u.y > R.w) continue; s = max(s, texture(uPb, (R.xy + u)/vec2(textureSize(uPb, 0))).r); }
  if(uV5.w > 0. && uV5.z > P.z + 12.){ vec3 Q = L + (P - L)*((uV5.z - L.z)/(P.z - L.z)); s = max(s, smoothstep(1.3, .70, length((Q.xy - uV5.xy)*vec2(1., .8))/uV5.w)); } return s;
}
vec3 lamps(vec3 c, vec3 P, vec3 N, vec2 g, float reach){
  vec3 A = pow(max(c, vec3(0.)), vec3(2.2)), L = uV4.rgb, F = vec3(mix(640., P.x, .55), 652., 270.), d = (F - P)*vec3(.35, 1., 1.); float l = length(d); L += uV0.rgb*max(dot(N, d/l), 0.)/(1. + l*l/(reach*reach))*(1. - uV0.w*covered(P, F));
  d = uV1.xyz - P; l = length(d); L += uV2.rgb*uV1.w*max(dot(N, d/l), 0.)/(1. + l*l/(uV2.w*uV2.w)); d = uV3.xyz - P; l = length(d); L += vec3(1., .035, .03)*uV3.w*(.3 + .7*max(dot(N, d/max(l, 1.)), 0.))/(1. + l*l/16900.);
  return stepped(pow(A*L, vec3(.4545)), uV4.w, g);
}`;

const CARDS = `
vec3 spun(vec3 v, vec3 r){ float c = cos(r.z), s = sin(r.z); v.xy = vec2(v.x*c - v.y*s, v.x*s + v.y*c); c = cos(r.x); s = sin(r.x); v.yz = vec2(v.y*c - v.z*s, v.y*s + v.z*c); c = cos(r.y); s = sin(r.y); v.xz = vec2(v.x*c + v.z*s, v.z*c - v.x*s); return v; }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), l = k % 3, j = k/3; vec4 A = T(j, 0), R = T(j, 1), V = T(j, 2), W = T(j, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || (l > 0 && W.w <= 0.)) return;
  vec2 u = vec2(a.x, a.y*.5 + .5)*R.zw, d = (u - V.xy)*A.w; vec3 r = W.xyz + vec3(V.w > .5 ? 1.570796 : 0., 0., 0.); P = A.xyz + spun(vec3(d, -float(l)*W.w), r); N = spun(vec3(0., 0., 1.), r); C = vec4(u, float(l), 1.);
}`;
const CARD = `
vec4 shade(){
  int j = int(id + .5)/3; vec4 R = T(j, 1), V = T(j, 2), X = T(j, 4), Y = T(j, 5), Z = T(j, 6); vec2 u = C.xy, f = abs(dFdx(u)) + abs(dFdy(u)); if(u.x < 0. || u.y < 0. || u.x >= R.z || u.y >= R.w) return vec4(0.);
  float e1 = dot(X.xy, u) - X.z, e2 = dot(Y.xy, u) - Y.z; if(e1 < 0. || e2 < 0.) return vec4(0.); vec4 t = dots(uPa, u, f, R); if(t.a < .5) return vec4(0.); float lit = 0.; vec3 c = t.rgb/t.a; c = mix(c, vec3(c.r*.60, c.g*.8 + .035, c.b*.8 + .06), smoothstep(.22, .50, c.r - max(c.g, c.b)));
  if(C.z > .5) c = vec3(.50, .41, .31)*(C.z > 1.5 ? .62 : 1.); else { c *= .93 + .12*h12(floor(u*.5) + R.xy); if(min(X.w > 0. ? e1 : 99., Y.w > 0. ? e2 : 99.) < 1.4 + 3.*uX[12].x){ c = vec3(.93, .88, .80); lit = uX[12].x; } }
  vec3 n = normalize(N); if(dot(n, uEye - P) < 0.) n = -n; vec3 o = lamps(c*V.z, P, n, floor(u), 430.); return vec4(max(o, c*max(Z.x, lit)), 1.);
}`;

export function cards(S, sheets, max = 40, { order = 2, ...o } = {}) {
  const A = table(S, max, 7),
    row = (i, r, x) => A.data.set(x, (r * max + i) * 4),
    p = swarm(S, {
      n: max * 3,
      seg: 1,
      lib: LAMPS,
      piece: CARDS,
      shade: CARD,
      texs: [...sheets, A.tex],
      order,
      vis: false,
      ...o,
    });
  return {
    p,
    set(L) {
      if (L.length > max) throw new Error('theatre: ' + L.length + ' cards');
      A.data.fill(0);
      L.forEach((q, i) => {
        const R = FLAT_AT[q.n];
        row(i, 0, [...q.at, q.k]);
        row(i, 1, R);
        row(i, 2, [...(q.pin || [R[2] / 2, R[3]]), q.light ?? 1, q.lie ? 1 : 0]);
        row(i, 3, [...(q.r || [0, 0, 0]), q.thick ?? 2.6]);
        [0, 1].forEach((j) => row(i, 4 + j, q.cut && q.cut[j] ? [...q.cut[j], 1] : [0, 0, -1, 0]));
        row(i, 6, [q.own || 0, 0, 0, 0]);
      });
      A.put();
    },
  };
}

export function halves(n, { slip = 0, lift = 0, light = 1, cut = true, ...o } = {}) {
  const q = STANDS[n],
    foot = [q.x, FLOOR + lift, q.z];
  if (!cut) return [{ n, at: foot, k: q.k, light, ...o }];
  const [u, v, m, along, down, turn] = q.cut,
    l = Math.hypot(1, m),
    N = [-m / l, 1 / l],
    c = N[0] * u + N[1] * v,
    at = onCard(n, u, v),
    d = [1 / l, m / l];
  return [
    { n, at: foot, k: q.k, light, cut: [[...N, c]], ...o },
    {
      n,
      at: [at[0] + d[0] * along * slip, at[1] + lift + d[1] * along * slip + down * slip, q.z + 5 + 16 * slip],
      k: q.k,
      pin: [u, v],
      light,
      cut: [[-N[0], -N[1], -c]],
      r: [-0.1 * slip, 0, turn * slip],
      ...o,
    },
  ];
}

const HANG = `
float line_(float x){ return uX[8].y + uX[8].z*(x - uX[8].x) + 5.*sin(x*.021) + 3.*sin(x*.047 + 2.); }
float lens(vec4 a, float x){ float q = a.y > 0. ? (x - a.x)/a.y : 9.; return a.z*pow(max(1. - q*q, 0.), .72); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float n = uN.x*.5; bool up = i < n - .5; float s = up ? (n - 1. - i + (a.y < 0. ? 1. : 0.))/n : (i - n + (a.y < 0. ? 0. : 1.))/n, x = mix(${f1(SKIN[0])}, ${f1(SKIN[2])}, a.x), y0 = line_(x), y = mix(y0, up ? ${f1(SKIN[1])} : ${f1(SKIN[3])}, pow(s, 2.2)), d = abs(y - y0);
  float h = max(lens(uX[9], x), lens(uX[10], x)), e = exp(-d/330.), c = exp(-d/44.), H = min(h, 230.); P = vec3(x, y + (up ? -.60 : .40)*h*e, ${f1(SKY)} + H*(.50*c + .08*e)); float g = H*(.50/44.*c + .08/330.*e); N = normalize(vec3(0., up ? -g : g, 1.)); C = vec4(x, y, up ? -d : d, 1.);
}`;
const PAINTED = `
vec4 shade(){
  vec2 g = floor(C.xy/5.), w = (g + .5)*5.; float v = (w.y - ${f1(SKIN[1])})/${f1(SKIN[3] - SKIN[1])}, x = w.x - 640., d = abs(C.z); vec3 c = mix(vec3(.115, .090, .235), vec3(.300, .240, .480), smoothstep(.36, .84, v)); c = mix(c, vec3(.74, .56, .66), smoothstep(.60, .99, v)*exp(-x*x/(700.*700.))*.85);
  float s = 0.; for(float i = 0.; i < 7.; i++){ float a = -900. + 300.*i + 90.*sin(i*7.), q = (x - a - (v - .1)*(380.*sin(i*3.1)))/(34. + 40.*fract(i*.37)); s += exp(-q*q)*(.35 + .65*fract(i*.61)); } c += vec3(.085, .080, .150)*steps(clamp(s, 0., 1.)*smoothstep(.02, .22, v)*smoothstep(.80, .30, v), 5., g);
  vec2 b = floor(w/70.), o = (vec2(h12(b + 3.), h12(b + 9.)) - .5)*44.; vec2 r = abs(w - (b + .5)*70. - o); if(h12(b*1.7) > .80 && v < .72 && r.x + r.y < 11. && min(r.x, r.y) < 3.) c = vec3(.62, .86, .88);
  vec2 fold = abs(fract((w + vec2(200., 60.))/vec2(450., 366.)) - .5)*vec2(450., 366.); c *= 1. + .16*step(min(fold.x, fold.y), 2.6) - .13*smoothstep(26., 0., min(fold.x, fold.y));
  if(d < 6. + 2.*h12(g) + 16.*uX[12].x){ float q = (C.x - uX[8].x)/1420. + .5; if(q < uX[8].w*1.02 && uX[8].w > 0.) c = vec3(.95, .91, .84)*(1. + 2.*uX[12].x); } vec3 n = normalize(N); if(dot(n, uEye - P) < 0.){ n = -n; c = vec3(.80, .75, .68); } vec3 p = lamps(c, P, n, g, 760.); return vec4(max(p, stepped(c*max(uX[11].x, d < 24. ? uX[12].x : 0.), uV4.w, g)), 1.);
}`;
export const sky = (S, sheets, { order = 2.1, ...o } = {}) => {
  const p = swarm(S, {
    n: 40,
    seg: 160,
    lib: LAMPS,
    piece: HANG,
    shade: PAINTED,
    texs: sheets,
    order,
    vis: false,
    ...o,
  });
  p.more = new Float32Array(68);
  return p;
};

export const lineAt = (cut, x) => cut[1] + cut[2] * (x - cut[0]);

const STRUNG = `
vec4 T(int i, int r){ return texelFetch(uPa, ivec2(i, r), 0); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; float t = a.x; vec3 p = mix(A.xyz, B.xyz, t); vec2 e = normalize(B.xy - A.xy + 1e-4), s = vec2(-e.y, e.x); p.xy += s*B.w*4.*t*(1. - t); float turn = D.w > .5 ? cos(t*11. + uT*.9) : 1.;
  P = p + vec3(s*a.y*.5*A.w*(D.w > .5 ? max(abs(turn), .16) : 1.), 0.); C = vec4(D.rgb*(D.w > .5 ? (turn > 0. ? .74 + .26*abs(turn) : .46 + .2*abs(turn)) : 1.), 1.);
}`;
export function strings(S, max = 40, { order = 2.2, ...o } = {}) {
  const A = table(S, max, 3),
    p = swarm(S, {
      n: max,
      seg: 24,
      piece: STRUNG,
      shade: 'vec4 shade(){ return vec4(C.rgb, 1.); }',
      texs: [A.tex],
      order,
      vis: false,
      ...o,
    });
  return {
    p,
    set(L) {
      A.data.fill(0);
      L.slice(0, max).forEach(([a, b, w, c, bow = 0, ribbon = 0], i) => {
        A.data.set([...a, w], i * 4);
        A.data.set([...b, bow], (max + i) * 4);
        A.data.set([...c, ribbon], (2 * max + i) * 4);
      });
      A.put();
    },
  };
}

const DEEP = 4,
  TWO =
    DITHER +
    DOTS +
    `const vec4 KNIFE = ${vec(DOTS_AT.knife)}, AID = ${vec(DOTS_AT.aid)}; vec4 K(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); } vec3 turned(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }`;
const DRAW = `

vec3 pulled(vec3 P){ vec3 d = P - uV1.xyz; float k = exp(-dot(d, d)/15600.), w = 1.25*k, c = cos(w), s = sin(w); d.xy = vec2(d.x*c + d.y*s, d.y*c - d.x*s); return uV1.xyz + d*(1. - .88*k); }`;
const BLADES = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), l = k % ${DEEP}, j = k/${DEEP}; vec4 A = K(j, 0), Q = K(j, 1), L = K(j, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= .02 || L.x <= 0.) return;
  bool aid = L.y > .5; vec4 R = aid ? AID : KNIFE; vec2 u = vec2(a.x, a.y*.5 + .5); float z = (${((DEEP - 1) / 2).toFixed(1)} - float(l))*uV0.x*A.w; P = A.xyz + turned(Q, vec3((u - .5)*R.zw*2.*A.w, z)); if(L.y > 1.5) P = pulled(P); C = vec4(u*R.zw, aid ? 2. : 0., L.x);
  if(dot(turned(Q, vec3(0., 0., 1.)), uEye - A.xyz) > 0. ? l > 0 : l < ${DEEP - 1}) C.z += .5;
}`;
const BLADED = `
vec4 shade(){
  bool aid = C.z > 1., deep = fract(C.z) > .25; vec4 R = aid ? AID : KNIFE, L = K(int(id + .5)/${DEEP}, 2); if(C.x < 0. || C.y < 0. || C.x >= R.z || C.y >= R.w) return vec4(0.); vec4 t = dots(uPa, C.xy, abs(dFdx(C.xy)) + abs(dFdy(C.xy)), R); if(t.a < .5) return vec4(0.); vec3 c = t.rgb/t.a; float l = dot(c, vec3(.3, .5, .2));
  if(aid){ c = mix(vec3(.004, .05, .015), vec3(.07, .92, .17), c.g); if(deep) c = mix(c*.34, vec3(.01, .30, .06), .75);
    if(L.y > 1.5){ float r = length(P - uV1.xyz); if(h12(floor(C.xy/2.) + id) > smoothstep(6., 62., r)) return vec4(0.); c = mix(c, vec3(.72, 1., .74), .75*smoothstep(96., 22., r)); } }
  else { float cy = C.x > L.w ? 0. : L.z; vec3 k = l < .2 ? vec3(.02, .10, .14) : vec3(.235, .955, 1.)*(.52 + .52*l); c = mix(c, k, cy); if(deep) c = mix(vec3(.17, .19, .30), vec3(.05, .33, .40), cy); if(L.w < 109. && L.z > 0. && abs(C.x - L.w) < 2. && l > .2) c = vec3(1.); }
  return vec4(stepped(c*C.w, 16., floor(C.xy)), 1.);
}`;

export function blades(S, sheet, n, { order = 8 } = {}) {
  const A = table(S, n, 3);
  return {
    A,
    p: swarm(S, {
      n: n * DEEP,
      seg: 14,
      piece: BLADES,
      shade: BLADED,
      lib: TWO + DRAW,
      texs: [sheet, A.tex],
      order,
      vis: false,
      v0: [2.7, 0, 0, 0],
    }),
  };
}

const EACH = 18,
  STREAM = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), j = k/${EACH}; vec4 A = K(j, 0), L = K(j, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(L.y < 1.5 || A.w <= .02) return; vec3 d = A.xyz - uV1.xyz; float r = length(d); if(r > 460. || r < 8.) return;
  float h = h12(vec2(i, 1.)), h2 = h12(vec2(i, 2.)), h3 = h12(vec2(i, 3.)), h4 = h12(vec2(i, 4.)), f = fract(h + uV0.y*(2.2 + 1.8*h2)), q = 1. - f*f, b = (h3 - .5)*(.24 + 70./r)*q; d.xy = vec2(d.x*cos(b) - d.y*sin(b), d.x*sin(b) + d.y*cos(b)); P = pulled(uV1.xyz + d*q + vec3(0., 0., 10.));
  P.xy += vec2(a.x*2. - 1., a.y)*mix(3.4, 1.9, f)*(.7 + .7*h4)*smoothstep(0., .10, f)*smoothstep(460., 300., r); C = vec4(f, h4, 0., 1.);
}`;
export const stream = (S, A, n, o = {}) =>
  swarm(S, {
    n: n * EACH,
    seg: 1,
    lib: TWO + DRAW,
    piece: STREAM,
    shade: 'vec4 shade(){ return vec4(mix(vec3(.05, .62, .13), vec3(.70, 1., .72), C.x*C.x), 1.); }',
    texs: [null, A.tex],
    order: 9.3,
    vis: false,
    ...o,
  });

const SNOWS = [124, 86],
  BESIDE = 24,
  LEAVES = 120,
  FOUR =
    DITHER + DOTS + `const vec4 LEAF[4] = vec4[4](${[0, 1, 2, 3].map((i) => vec(DOTS_AT['leaf' + i])).join(', ')});`;
const FLOATS = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); N = vec3(0., 0., 1.); P = vec3(0.); C = vec4(0.); vec2 q = vec2(a.x*2. - 1., a.y);
  if(k < ${SNOWS[0] * SNOWS[1]}){ if(uV0.x > 1.6) return; vec2 c = vec2(float(k % ${SNOWS[0]}), float(k/${SNOWS[0]})), z = vec2(1280./${f1(SNOWS[0] - 2 * BESIDE)}, 720./${f1(SNOWS[1])}), s = (c + vec2(${f1(0.5 - BESIDE)}, .5))*z - vec2(640., 360.); float h = h12(c + .3), h2 = h12(c*1.7 + 9.), h3 = h12(c*2.3 + 4.), h4 = h12(c*3.1 + 7.); if(h > .56) return;
    float d = uV0.z*mix(.55, 7.5, h3*h3*h3); if(length(s*vec2(1., 1.05) - vec2(0., 12.)) < 185.) d = max(d, uV0.z*1.03); P = uV2.xyz + vec3(s/uV2.w, -1.)*d; float t = max(0., uV0.x - .02 - .10*h2 - .00022*abs(s.x)), g = clamp(1.5 - uV0.x*1.1 - h4*.4, 0., 1.);
    P.y += (420. + 380.*h4)*min(1., d/260.)*t*t*3.2; P.x += (h - .3)*60.*t; if(P.y >${f1(FLOOR - 3)} || g <= 0.) return; P.xy += q*z*.5/uV2.w*d*g*vec2(1.04, .94 + 1.6*min(t, .6)); C = vec4(h2, h4, c.y/${f1(SNOWS[1])}, 2. + a.x*.9); return; }
  k -= ${SNOWS[0] * SNOWS[1]}; if(float(k) >= uV1.x) return; float j = float(k); vec3 h = vec3(h12(vec2(j, 1.)), h12(vec2(j, 2.)), h12(vec2(j, 3.))); float h4 = h12(vec2(j, 4.)), h5 = h12(vec2(j, 5.)), h6 = h12(vec2(j, 6.)); const vec3 Z = vec3(1500., 900., 640.);
  vec3 M = h*Z + vec3((h4 - .5)*34., 26. + 30.*h5, (h6 - .5)*22.)*uV0.w; M = mod(M, Z) + vec3(-110., -240., -420.); float wide = abs(cos(uV0.w*(.35 + .4*h4) + h5*6.28)), r = h5*6.283 + uV0.w*(h4 - .5)*1.5, c = cos(r), n = sin(r), s = mix(1.9, 2.8, h5); vec4 R = LEAF[int(mod(floor(h4*4.) + uV0.y, 4.))]; vec2 m = q*R.zw*.5*s; m.x *= max(wide, .15);
  P = M + vec3(m.x*c - m.y*n, m.x*n + m.y*c, 0.); C = vec4((q*.5 + .5)*R.zw, float(int(mod(floor(h4*4.) + uV0.y, 4.))), 1.);
}`;
const FLOATED = `
vec4 shade(){ if(C.w > 1.5){ vec3 c = C.x < .62 ? vec3(.36, .97, .95) : C.x < .82 ? vec3(.25, .74, .58) : vec3(.20, .40, .78); float flat_ = clamp(1. - uV0.x*3., 0., 1.), x = (C.w - 2.)/.9; c = mix(c, x < .40 ? vec3(.18, .98, .62) : x < .62 ? vec3(.40, .92, .96) : vec3(.20, .56, 1.), flat_*.92); float b = mix(.42 + .58*C.y, 1.12, flat_*.75)*mix(.62 + .38*smoothstep(.55, .1, abs(C.z - .46)), C.z < .33 ? .52 : .66 + .40*smoothstep(.24, .04, abs(C.z - .47)), flat_); return vec4(c*b, 1.); }
  vec4 R = LEAF[int(C.z + .5)]; if(C.x < 0. || C.y < 0. || C.x >= R.z || C.y >= R.w) return vec4(0.); vec4 t = dots(uPa, C.xy, abs(dFdx(C.xy)) + abs(dFdy(C.xy)), R); if(t.a < .5) return vec4(0.); return vec4(stepped(t.rgb/t.a*uV1.y, 14., floor(C.xy)), 1.); }`;
export function floats(S, sheet, { order = 9 } = {}) {
  return swarm(S, {
    n: SNOWS[0] * SNOWS[1] + LEAVES,
    seg: 1,
    lib: FOUR,
    piece: FLOATS,
    shade: FLOATED,
    texs: [sheet],
    order,
    vis: false,
  });
}

const CRUMBS = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float h = h12(vec2(i, 1.)), h2 = h12(vec2(i, 2.)), h3 = h12(vec2(i, 3.)), h4 = h12(vec2(i, 4.)), at = (i + h)/uN.x*uV0.y, s = uV0.x - at; N = vec3(0., 0., 1.); P = vec3(0.); C = vec4(0.); if(s <= 0. || s > .75 + .5*h4) return;
  P = mix(uV1.xyz, uV2.xyz, at/uV0.y) + vec3((h - .5)*150.*s + (h2 - .5)*30., (h3 - .5)*26. - 60.*h2*s + 560.*s*s, 14. + (h4 - .5)*90.*s); P.y = min(P.y, ${f1(FLOOR - 2)}); P.xy += vec2(a.x*2. - 1., a.y)*mix(1.6, 5., h3*h3)*clamp((.75 + .5*h4 - s)*4., 0., 1.); C = vec4(h2, h3, 0., 1.);
}`;
export const crumbs = (S, o = {}) =>
  swarm(S, {
    n: 210,
    seg: 1,
    piece: CRUMBS,
    shade: 'vec4 shade(){ return vec4(mix(vec3(.10, .62, .70), vec3(.45, 1., 1.), C.x), 1.); }',
    order: 9.2,
    vis: false,
    v0: [-1, 1, 0, 0],
    ...o,
  });

export const shells = (S, o = {}) =>
  S.add({
    frag:
      DITHER +
      `vec4 draw(vec2 q){ vec2 g = floor(q/4.), w = (g + .5)*4.; float s = 0.; for(float i = 0.; i < 9.; i++){ vec2 d = (w - vec2(uSize.x*.5 + (i - 4.)*124.9, uSize.y*.70))/vec2(80., 64.); s += (.85 + .15*h12(vec2(i, floor(uV0.w*9.))))/(1. + 9.*dot(d, d)) * max(0., 1. - .30*dot(d, d)); } vec2 e = smoothstep(vec2(0.), vec2(90., 50.), min(q, uSize - q)); return vec4(uV0.rgb*steps(clamp(s, 0., 1.)*e.x*e.y, 22., g), 0.); }`,
    w: 1320,
    h: 240,
    x: -20,
    y: 482,
    z: 262,
    blend: 'add',
    vis: false,
    v0: [1, 0.6, 0.3, 0],
    ...o,
  });

export const gulps = (S, o = {}) =>
  S.add({
    frag:
      DITHER +
      `vec4 draw(vec2 q){ vec2 g = floor(q/4.), w = (g + .5)*4. - uSize*.5; float u = uV0.x, r = length(w), a = atan(w.y, w.x) + 3.1416, s = 0.; if(u < 1.){ float R = mix(138., 12., u*u), k = u*(.30 + .70*u); s = smoothstep(6., 0., abs(r - R))*k*(.45 + .55*step(.4, h12(vec2(floor((a + .010*r)*6.2), uV0.y)))) + .5*smoothstep(8., 0., abs(r - R*1.42))*k*step(.55, h12(vec2(floor((a + .014*r)*9.), uV0.y + 3.))); } else { float v = u - 1.; s = exp(-r/(15. + 30.*v))*(1. - v)*(1. - v)*1.6; } return vec4(mix(vec3(.08, .92, .22), vec3(.80, 1., .84), clamp(s*s, 0., 1.))*uV0.z*steps(clamp(s, 0., 1.), 6., g), 0.); }`,
    w: 320,
    h: 320,
    blend: 'add',
    vis: false,
    v0: [0, 0, 0, 0],
    ...o,
  });

export const halo = (S, o = {}) =>
  S.add({
    frag:
      DITHER +
      `vec4 draw(vec2 q){ vec2 g = floor(q/uV0.w), w = (g + .5)*uV0.w - uSize*.5; float d = length(w)/uSize.x*2., f = max(0., 1. - d); return vec4(uV0.rgb*steps(f*f*uV1.x, 40., g), 0.); }`,
    w: 1800,
    h: 1800,
    blend: 'add',
    vis: false,
    v0: [0.2, 0.8, 0.85, 10],
    v1: [0.4, 0, 0, 0],
    ...o,
  });
