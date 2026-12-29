import { swarm, table } from '../engine/swarm.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';
export const MAGENTA = [1, 0.1, 0.72],
  CYAN = [0.04, 0.74, 1],
  LIGHT = [1, 0.97, 1],
  GOLD = [1, 0.74, 0.12],
  PINK = [1, 0.31, 0.85],
  DEEP = [0.44, 0.06, 0.62];

const CONE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(T(k, 2).w <= 0.) return;
  float L = length(B.xyz - A.xyz), w = mix(A.w, B.w, a.x); vec3 c = mix(A.xyz, B.xyz, a.x), d = (B.xyz - A.xyz)/L; P = c + normalize(cross(d, uEye - c))*w*a.y; C = vec4(a.x*L, a.y*w, w, 1.);
}`,
  AIR = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), B = T(k, 1), K = T(k, 2), E = T(k, 3); float D = E.z*uRes.y/720., L = length(B.xyz - A.xyz); vec2 o = (floor(gl_FragCoord.xy/D) + .5)*D - gl_FragCoord.xy; vec3 c = C.xyz + dFdx(C.xyz)*o.x + dFdy(C.xyz)*o.y;
  float v = abs(c.y/c.z), u = c.x/L, e = .34*B.w; if(v > 1. || u < 0.) return vec4(0., 0., 0., 1.); float t = v < .26 ? 1. : v < .62 ? .60 : .32; if(E.x > -1.5) t *= u < .07 ? 2.2 : u < .22 ? 1.45 : u < .55 ? 1. : .78;
  if(E.x > .5){ vec2 q = vec2((c.x - L + e)/e, c.y/(c.z*.96)); float r = dot(q, q); if(q.x > 0. && r > .94) return vec4(0., 0., 0., 1.); if(r < .94) t = r < .42 ? 1.9 : 1.45; } else if(E.x > -.5) t *= u < .72 ? 1. : u < .88 ? .55 : .25;
  vec2 g = floor((P.xy + P.z*.31 + vec2(5., -9.)*uT)/5.); float m = h12(g + id*13.7); t += step(.9962, m)*E.y*(.5 + .5*sin(uT*2.6 + m*900.)); return vec4(K.rgb*K.w*t, 1.);
}`;

export function cones(S, { n = 24, order = 20.9 } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, {
      n,
      seg: 16,
      lib: LIB,
      piece: CONE,
      shade: AIR,
      texs: [null, A.tex],
      order,
      blend: 'add',
      vis: false,
    });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`cones: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w[0]]);
        row(i, 1, [...q.b, q.w[1]]);
        row(i, 2, [...q.c, q.bri ?? 0.2]);
        row(i, 3, [q.pool ? 1 : q.shaft ? -2 : q.ends ? -1 : 0, q.dust ?? 1.6, q.dot ?? 3, 0]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

const LONG = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), n = int(uN.y + 1.5), m = int(a.x*uN.y + .5); vec4 A = T(k*n + m, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(T(k*n, 1).w <= 0.) return;
  vec3 d = T(k*n + min(m + 1, n - 1), 0).xyz - T(k*n + max(m - 1, 0), 0).xyz, e = uEye - A.xyz, s = cross(d, e); float l = length(s); P = A.xyz + (l > 1e-3 ? s/l : vec3(0., 1., 0.))*A.w*a.y; C = vec4(a.x, a.y*A.w, A.w, 1.);
}`,
  TWO = `
vec4 shade(){ int k = int(id + .5)*int(uN.y + 1.5); float u = C.x, v = abs(C.y/max(C.z, 1e-4)); return vec4(u < .46 && v < .46 ? vec3(1.) : u < .70 ? T(k, 1).rgb : T(k, 2).rgb, 1.); }`,
  GLOW = `
vec4 shade(){ int k = int(id + .5)*int(uN.y + 1.5); float u = C.x, v = abs(C.y/max(C.z, 1e-4)), l = (exp(-v*v*5.) - .0067)*pow(1. - u, 1.15)*smoothstep(40., 300., length(uEye - P)); return vec4(mix(mix(T(k, 1).rgb, T(k, 2).rgb, u), vec3(1.), smoothstep(.36, .04, v)*(1. - u)*.85)*l*1.4, 0.); }`;

export function ribbons(S, { n = 12, seg = 14, order = 20.65, light = false } = {}) {
  const m = seg + 1,
    A = table(S, n * m, 3),
    p = swarm(S, {
      n,
      seg,
      lib: LIB,
      piece: LONG,
      shade: light ? GLOW : TWO,
      texs: [null, A.tex],
      order,
      vis: false,
      ...(light ? { blend: 'add' } : {}),
    });
  let many = 0;
  return {
    p,
    seg,
    set(L) {
      if (L.length > n) throw new Error(`ribbons: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      L.forEach((q, i) => {
        q.way.forEach((v, j) => A.data.set([...v, q.w * (1 - j / seg) ** 0.8], (i * m + j) * 4));
        A.data.set([...(q.c || PINK), 1], (n * m + i * m) * 4);
        A.data.set([...(q.c2 || DEEP), 1], (2 * n * m + i * m) * 4);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const IMPACT = `
vec3 draw(vec2 p){
  vec3 o = img(p); float to = length((p - uV2.xy)*vec2(1.7778, 1.)); if(to < uV2.z && o.r > .25 && o.g < o.r*.42 && o.b < o.r*.42) return vec3(1., 0., 0.);
  vec2 g = (floor(p*vec2(640., 360.)) + .5)/vec2(640., 360.), d = (g - uV1.xy)*vec2(1.7778, 1.), e = vec2(1.6/640., 1.6/360.); float l = dot(img(g), vec3(.36, .50, .14)), lx = dot(img(g + vec2(e.x, 0.)) - img(g - vec2(e.x, 0.)), vec3(.36, .50, .14)), ly = dot(img(g + vec2(0., e.y)) - img(g - vec2(0., e.y)), vec3(.36, .50, .14)), edge = step(.20, abs(lx) + abs(ly));
  float r = length(d), a = (atan(d.y, d.x)/6.2831853 + .5)*uV1.w, k = floor(a), h = h12(vec2(k, uV0.z*7. + 1.)), h2 = h12(vec2(k, uV0.z*7. + 4.)), s = step(.45, h)*step(uV1.z*(.7 + 1.2*h2), r)*step(abs(fract(a) - .5), (.10 + .36*h2)*smoothstep(uV1.z*.6, 1.1, r));
  float w = step(uV0.w, l); if(uV0.x < .5) w = max(uV2.w < -.5 ? w*(1. - edge) : w, s); else w = max((1. - w)*(1. - s) - edge, 0.); return uV2.w > .5 ? mix(vec3(.01, .02, .09), vec3(.80, .97, 1.), w*uV0.y) : vec3(w*uV0.y);
}`;

export const GLARE = `
vec3 draw(vec2 p){ vec3 o = img(p); float to = length((p - uV2.xy)*vec2(1.7778, 1.)); if(to < uV2.z && o.r > .25 && o.g < o.r*.42 && o.b < o.r*.42) return vec3(1., 0., 0.); return mix(min(o*(1. + uV0.y) + uV0.y*.10*o*o, vec3(1.)), vec3(1., .97, 1.), uV0.x); }`;

export const paper = (
  s,
  s0,
  SIX,
  hash,
  put,
  { n = 120, T = 1.15, inks = [MAGENTA, CYAN, GOLD, [1, 1, 1], PINK] } = {},
) =>
  Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(i * 7.3 + k * 1.9 + 3),
      v = (s - s0) * SIX - 0.16 * h(9),
      left = i % 2;
    if (v < 0 || v > T) return null;
    const D = (1 - Math.exp(-v * 3.4)) / 3.4,
      x = (left ? -30 : 1310) + (left ? 1 : -1) * (300 + 2700 * h(1)) * D + 26 * Math.sin(v * (5 + 4 * h(2)) + i),
      y = 740 - (1500 + 1700 * h(3)) * D + 330 * v * v * (0.7 + 0.6 * h(4)),
      far = 820 + 700 * h(5),
      p = put(x, y, far),
      k = far / 1559.3,
      gone = Math.min(1, (T - v) / 0.2);
    return {
      k: 'dot',
      x: p[0],
      y: p[1],
      z: p[2],
      s: (13 + 9 * h(6)) * k * gone,
      sx: 0.12 + 0.88 * Math.abs(Math.cos(v * (9 + 8 * h(7)) + i)),
      sy: 0.62,
      r: 6.28 * h(8) + v * (h(1) - 0.5) * 9,
      c: inks[i % inks.length],
    };
  }).filter(Boolean);
