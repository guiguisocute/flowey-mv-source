import { hash, clamp } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PUFF = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), M = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || M.y <= .004) return; vec3 e = normalize(uEye - A.xyz), R = normalize(vec3(e.z, 0., -e.x)), U = cross(e, R);
  float c = cos(M.x), n = sin(M.x); vec2 q = vec2(a.x*2. - 1., a.y); C = vec4(q, 0., 1.); q = vec2(q.x*c - q.y*n, q.x*n + q.y*c)*A.w; P = A.xyz + R*q.x + U*q.y;
}`,
  GREY = `
vec4 shade(){
  int k = int(id + .5); vec4 M = T(k, 1), K = T(k, 2); float r = length(C.xy), n = vn(C.xy*2.1 + M.z*13. + vec2(0., M.w*1.6)), m = vn(C.xy*5.3 - M.z*7. + M.w), d = smoothstep(1., .15, r + .55*(n - .5) + .28*(m - .5));
  return vec4(K.rgb*(.55 + .75*n + 2.4*K.w*smoothstep(.75, .1, r + .5*(m - .5))), 1.)*d*M.y;
}`;

export function smoke(S, { n = 80, order = 20.6, soft = false } = {}) {
  const A = table(S, n, 3),
    p = swarm(S, {
      n,
      seg: 1,
      lib: LIB,
      piece: PUFF,
      shade: GREY,
      texs: [null, A.tex],
      order,
      vis: false,
      fresh: false,
      soft,
    });
  let many = 0;
  return {
    p,
    n,
    set(L) {
      many = Math.min(n, L.length);
      A.data.fill(0);
      L.slice(0, n).forEach((q, i) => {
        const row = (r, v) => A.data.set(v, (r * n + i) * 4);
        row(0, [...q.p, q.r]);
        row(1, [q.turn || 0, q.k, (q.n || 0) % 53, q.age || 0]);
        row(2, [...(q.c || [0.17, 0.17, 0.19]), q.hot || 0]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const plume = (
  t,
  at,
  {
    from = -1e9,
    to = 1e9,
    rate = 26,
    T = 1.25,
    up = 130,
    big = 1,
    k = 0.6,
    c,
    hot = 0,
    seed = 1,
    wind = [0, 0, 0],
    wide = 60,
  } = {},
) => {
  const L = [];
  for (let n = Math.floor(t * rate), i = 0; i < rate * T; i++, n--) {
    const at_ = n / rate,
      v = t - at_;
    if (at_ < from) break;
    if (at_ > to || v > T) continue;
    const h = (j) => hash(n * 3.3 + j * 1.7 + seed * 11.9),
      u = v / T,
      p = at(at_, h);
    L.push({
      p: [
        p[0] + (wide * (h(2) - 0.5) + 26 * big * Math.sin(v * 3 + n)) * v + wind[0] * v,
        p[1] - up * v * (0.7 + 0.6 * h(3)) + wind[1] * v,
        p[2] - 10 + wind[2] * v,
      ],
      r: (20 + 92 * u ** 0.7) * big,
      turn: 6 * h(4) + 0.6 * v,
      k: k * (1 - u) ** 1.3 * clamp(v / 0.08),
      n: (n % 53) * 0.7,
      age: v,
      c,
      hot: hot * Math.exp(-v / 0.12),
    });
  }
  return L;
};
