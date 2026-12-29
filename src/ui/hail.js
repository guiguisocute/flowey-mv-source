import { swarm, table } from '../engine/swarm.js';

export const LUMP = 0,
  NEEDLE = 1,
  PETAL = 2,
  GOLD = 3,
  DART = 4;

export function at(b, w, o = [0, 0, 0, 0]) {
  if (w < b.b || w >= b.d) return null;
  const u = w - b.b,
    j = Math.floor(u),
    k = u - j,
    W = b.way,
    i = 4 * j;
  for (let n = 0; n < 4; n++) o[n] = W[i + n] + (W[i + 4 + n] - W[i + n]) * k;
  return o;
}

export const gap = (b, p, x, y) => {
  const dx = x - p[0],
    dy = y - p[1],
    r = b.r * p[3];
  if (b.kind === LUMP) return Math.hypot(dx, dy) - r;
  const c = Math.cos(p[2]),
    s = Math.sin(p[2]),
    u = Math.abs(dx * c + dy * s),
    v = dy * c - dx * s;
  return b.kind === NEEDLE
    ? Math.hypot(Math.max(0, u - 1.3 * r), v) - 0.62 * r
    : Math.hypot(Math.max(0, u - 0.6 * r), v) - 0.85 * r;
};

export function thing({ b, d, kind, r, how = 0, seed = 0, f, ...o }) {
  const n = Math.ceil(d - b) + 2,
    way = new Float32Array(4 * n);
  for (let j = 0; j < n; j++) way.set(f(j), 4 * j);
  return { b, d, kind, r, how, seed, way, n, ...o };
}

const LIB = 'vec4 T(int c, int k){ return texelFetch(uPa, ivec2(c, k), 0); }';
const PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(0, k), B = T(1, k); float w = uV0.x, after = B.y > .5 ? 3.4 : 0.; P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(B.x <= 0. || w < A.x || w > A.y + after) return;
  float u = min(w, A.y) - A.x; int j = int(floor(u)); vec4 p = mix(T(2 + j, k), T(3 + j, k), fract(u)); float age = w - A.y, m = age > 0. ? B.x + B.z + 16. : B.x*p.w*(A.z < .5 ? 1. : A.z > 3.5 ? 5.6 : 2.0) + 13.; vec2 q = vec2(a.x*2. - 1., a.y)*m;
  P = vec3(p.xy + q, 0.); float c = cos(p.z), s = sin(p.z); C = vec4(age > 0. ? q : vec2(q.x*c + q.y*s, -q.x*s + q.y*c), p.w, 1. + max(age, 0.));
}`;
const LAID = `
float seg(vec2 p, float l){ p.x -= clamp(p.x, -l, l); return length(p); }

float petal(vec2 p, float r){ float x = p.x/r, w = .62*sqrt(max(0., (x + 1.35)*.62))*(1. - smoothstep(.55, 1.42, x)*.92); vec2 e = vec2(abs(x - .02) - 1.36, abs(p.y/r) - w); float d = max(e.x, e.y*.86)*r; return max(d, -(length(p - vec2(1.52*r, 0.)) - .34*r)); }
vec4 shade(){
  int k = int(id + .5); vec4 A = T(0, k), B = T(1, k); float kind = A.z, age = C.w - 1., r = B.x*C.z, yellow = step(2.5, kind); vec2 p = C.xy;
  if(age > 0.){
    float R = B.x, f = R + B.z*(1. - exp(-age/.8)), d = length(p), a = atan(p.y, p.x), on_ = exp(-age/1.0), ray = .42 + .85*vn(vec2(a*2.1 + A.w*9.1, 3.)), band = exp(-pow((d - f*ray)/(2.2 + .16*R + .22*B.z*on_), 2.)), clod = smoothstep(.34, .60, vn(vec2(a*(3. + .16*B.z) + A.w*5.3, d/6. - age*4.)));
    float sand = 7.*on_*band*clod, clear = -7.*smoothstep(f*.95, f*.45, d)*exp(-age/.42); return vec4(clear + sand*(1. - yellow), sand*yellow, -3.*yellow*step(3.5, kind)*step(.2, sand), 99.);
  }
  float n = 1.7*(vn(p/3.1 + A.w*17.) - .5), d, core = 0., halo = 3.6;
  if(kind < .5){ d = length(p) - r; core = smoothstep(.44, .30, length(p)/r)*step(5., r); }
  else if(kind < 1.5){ float x = p.x/(1.9*r); d = (abs(p.y) - .62*r*sqrt(max(0., 1. - x*x)))*.9; d = max(d, abs(p.x) - 1.9*r); halo = 3.0; }
  else if(kind < 2.5) d = petal(p, r);
  else if(kind < 3.5){ d = petal(p, r); halo = 4.6; }
  else { d = seg(p + vec2(2.6*r, 0.), 2.6*r) - r*(1. + .40*clamp(p.x/(2.6*r), -1., 0.)); halo = 3.0; n *= .5; }
  float in_ = smoothstep(.9, -.9, d + n), far = smoothstep(halo + 1.1, halo - 1.1, d + n), bank = 1.3*exp(-pow((d - halo - 2.6)/1.9, 2.)), deep = 1. - exp(min(d, 0.)/(1. + .34*r));
  return yellow > .5 ? vec4(-7.*far + bank, in_*(2.4 + 3.4*deep), -3.*in_*step(3.5, kind), 99.) : vec4(-7.*far*(1. - in_) + bank + in_*(1. - core)*(9. + 14.*deep) - in_*core*7., 0., 0., 99.);
}`;

export function hail(S, list, { order = 17 } = {}) {
  const long = Math.max(...list.map((b) => b.n)) + 3,
    A = table(S, long, list.length);
  list.forEach((b, i) => {
    const o = i * long * 4;
    A.data.set([b.b, b.d, b.kind, b.seed, b.r, b.how, b.far ?? 1.2 * b.r + 10, 0], o);
    A.data.set(b.way, o + 8);
    A.data.set(b.way.subarray(-4), o + 8 + b.way.length);
  });
  A.put();
  const p = swarm(S, {
    n: list.length,
    seg: 1,
    lib: LIB,
    piece: PLACE,
    shade: LAID,
    texs: [A.tex],
    order,
    blend: 'add',
    vis: false,
  });
  return {
    p,
    show(w) {
      p.vis = w !== null;
      p.v0 = [w ?? 0, 0, 0, 0];
    },
  };
}
