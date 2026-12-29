import { swarm, table } from '../engine/swarm.js';
import { hash } from '../engine/anim.js';

export const CYAN = [0.1, 0.8, 1],
  PALE = [0.52, 1, 0.95],
  WHITE = [1, 1, 1];
const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';

const COLUMN = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), G = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || G.y <= G.x) return;
  float t = mix(G.x, G.y, a.x), L = length(B.xyz - A.xyz), w = mix(A.w, B.w, t); vec3 c = mix(A.xyz, B.xyz, t), d = (B.xyz - A.xyz)/L; P = c + normalize(cross(d, uEye - c))*w*a.y; C = vec4(t*L, a.y*w, w, 1.);
}`,
  HARD = `
vec4 shade(){
  int k = int(id + .5); vec4 K = T(k, 2), G = T(k, 3); float D = K.w, x = floor(C.x/D), r = floor(abs(C.y)/D), n = min(floor(C.z/D), ceil(C.z/D*.40) + floor(x*.8)), tick = floor(uT*30. + .01);
  float e = floor(h12(vec2(floor(x/3.) + 17.*G.w, tick + (C.y > 0. ? 53. : 0.)))*(1.6 + G.z)), s = n - r; if(s < e) return vec4(0.); return vec4(s < e + 2. ? K.rgb : vec3(1.), 1.);
}`;

export function columns(S, { n = 24, order = 46 } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, { n, seg: 24, lib: LIB, piece: COLUMN, shade: HARD, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`columns: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w[0]]);
        row(i, 1, [...q.b, q.w[1]]);
        row(i, 2, [...(q.c || CYAN), q.dot || 4]);
        row(i, 3, [q.from ?? 0, q.to ?? 1, q.rag ?? 1.4, i]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const RIM = [0.75, 0.965, 1],
  AIR = [0.5, 0.91, 1];
const BROAD = `
vec4 shade(){
  int k = int(id + .5); vec4 K = T(k, 2), G = T(k, 3); float D = K.w, L = length(T(k, 1).xyz - T(k, 0).xyz), x = floor(C.x/D)*D, r = (floor(abs(C.y)/D) + .5)*D;
  float n = (vn(vec2(x*.012 - uT*26., G.w*7.3)) - .5)*.26 + (vn(vec2(x*.05 + uT*44., G.w*3.1 + 9.)) - .5)*.15, w = C.z*.86*(1. + n)*min(1., .30 + x/(16.*D))*sqrt(clamp((L*G.y - x)/(G.z*D), 0., 1.)); if(r > w) return vec4(0.); return vec4(r < w*.78 ? vec3(1.) : K.rgb, 1.);
}`,
  ROUND = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  float L = length(B.xyz - A.xyz), x = mix(-A.w, L + A.w, a.x); vec3 d = (B.xyz - A.xyz)/L, c = A.xyz + d*x; P = c + normalize(cross(d, uEye - c))*A.w*a.y; C = vec4(x, a.y*A.w, A.w, L);
}`,
  HALO = `
vec4 shade(){ vec4 K = T(int(id + .5), 2); float d = length(vec2(C.x - clamp(C.x, 0., C.w), C.y))/C.z; if(d >= 1.) return vec4(0., 0., 0., 1.); float g = 1. - d*d; return vec4(K.rgb*K.w*g*g*exp(-2.2*d), 1.); }`;

export function blades(S, { n = 14, order = 20.7 } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, { n, seg: 24, lib: LIB, piece: COLUMN, shade: BROAD, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`blades: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w[0]]);
        row(i, 1, [...q.b, q.w[1]]);
        row(i, 2, [...(q.c || RIM), q.dot || 4]);
        row(i, 3, [0, q.to ?? 1, q.tip ?? 24, i]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export function halos(S, { n = 32, order = 20.75 } = {}) {
  const A = table(S, n, 3),
    p = swarm(S, {
      n,
      seg: 1,
      lib: LIB,
      piece: ROUND,
      shade: HALO,
      texs: [null, A.tex],
      order,
      blend: 'add',
      vis: false,
    });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`halos: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w]);
        row(i, 1, [...q.b, 0]);
        row(i, 2, [...(q.c || AIR), q.k ?? 0.5]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

const less = (a, b) => a.map((v, i) => v - b[i]),
  unit = (v) => {
    const n = Math.hypot(...v) || 1;
    return v.map((x) => x / n);
  };

export const head = (at, to, open, s, o = {}) => {
  const dir = unit(less(to, at));
  return {
    q: {
      k: open <= 0.01 ? 'blaster' : `blast${Math.min(4, Math.floor(open * 4.99))}`,
      x: at[0],
      y: at[1],
      z: at[2],
      s,
      r: -Math.PI / 2,
      m: 'bone',
      axis: dir,
      dark: -1,
      ...o,
    },
    dir,
    mouth: at.map((v, i) => v + dir[i] * 20 * s),
  };
};

const IRIS = ['..ccc..', '.ccccc.', 'ccc#ccc', '.ccccc.', '..ccc..'];
export const eye = (at, s, open, fire, d) => {
  const out = [],
    put = (x, y, size, c, z = 0) =>
      out.push({ k: 'dot', x: at[0] + x * s, y: at[1] + y * s, z: at[2] + z, s: size * s, c });
  IRIS.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === '#' || c === '.' || Math.abs(j - 2) > 2.5 * open) return;
      put(i - 3, j - 2, 1, PALE, 2);
    }),
  );
  if (fire > 0.01)
    for (let i = 0; i < 46; i++) {
      const h = (k) => hash(i * 5.3 + k * 1.9),
        life = 9 + 8 * h(1),
        u = ((d + life * h(2)) % life) / life,
        big = i % 3 ? 1 : 0,
        k = fire * (big ? 1 : 0.62),
        y = -1.2 - 9.5 * k * u ** 0.8,
        x = (h(3) - 0.5) * 6 * (1 - 0.72 * u) + (2.2 + 4.6 * k) * u * u + 0.7 * Math.sin(d * 0.9 + i) * u;
      put(
        Math.round(x * 2) / 2,
        Math.round(y * 2) / 2,
        u < 0.35 ? 1.5 : u < 0.7 ? 1 : 0.5,
        big ? (u < 0.28 ? PALE : CYAN) : WHITE,
        big ? 0 : 1,
      );
    }
  return out;
};
