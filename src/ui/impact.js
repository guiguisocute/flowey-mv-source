import { swarm, table } from '../engine/swarm.js';
import { hash } from '../engine/anim.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y)*A.w*2.3; P = A.xyz + vec3(q, 0.); C = vec4(q, 0., 1.); }`,
  DRAWN = `
const float R[6] = float[6](1.05, 1.42, 1.22, .84, .46, 0.), E[6] = float[6](.50, .40, .36, .34, .33, .3), I[6] = float[6](.93, .91, .84, .72, 0., 0.);
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), G = T(k, 1), B = T(k, 2); float D = B.x; int n = int(G.w + .5); vec2 c = (floor(C.xy/D) + .5)*D/A.w, d = abs(c);
  if(n < 5){ float v = pow(d.x/R[n], E[n]) + pow(d.y/R[n], E[n]); if(v < I[n]) return vec4(1.); if(v < 1.) return vec4(G.rgb, 1.); }
  if(B.y > .5 && n > 0){ float m = float(n) - 1., r = length(c), a = (atan(c.y, c.x)/6.2831853 + B.z + 1.)*B.y, i = mod(floor(a), B.y), h = h12(vec2(i, B.w)), u = h12(vec2(i, B.w + 9.)), off = abs(fract(a) - .5 - .5*(h - .5))*6.2831853/B.y*r, r0 = (.40 + .27*m)*(.8 + .4*u), r1 = r0 + (.62 - .07*m)*(.6 + .7*h), w = (.050 - .007*m)*(.7 + .6*u)*sin(3.14159*clamp((r - r0)/(r1 - r0), 0., 1.)); if(r > r0 && r < r1 && off < max(w, .5*D/A.w)) return vec4(mod(i, 2.) < .5 ? vec3(1.) : G.rgb, 1.); }
  return vec4(0.);
}`;

export function impacts(S, { n = 48, order = 24.6 } = {}) {
  const A = table(S, n, 3),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PIECE, shade: DRAWN, texs: [null, A.tex], order, vis: false });
  p.fresh = true;
  let many = 0;
  return {
    p,
    set(L) {
      const all = L.filter((q) => q.age >= 0 && q.age < 0.2);
      if (all.length > n) throw new Error(`impacts: ${all.length} of ${n}`);
      A.data.fill(0);
      many = all.length;
      all.forEach((q, i) => {
        A.data.set([...q.at, q.r], i * 4);
        A.data.set([...q.c, Math.floor(q.age * 30 + 1e-6)], (n + i) * 4);
        A.data.set([q.dot, q.rays || 0, q.turn || 0, q.seed || 0], (2 * n + i) * 4);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const squares = (
  s0,
  at,
  n,
  { v = 520, by = [0, -120, 0], deep = 260, c = [[1, 1, 1]], big = 3, T = [0.22, 0.55], seed = 0, dot = 1.9 },
) =>
  Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(seed * 13.7 + i * 7.3 + k * 1.9),
      a = 6.283 * h(0),
      w = v * (0.25 + 0.75 * h(1));
    return {
      s0,
      at,
      v: [w * Math.cos(a) + by[0], 0.85 * w * Math.sin(a) + by[1], deep * (h(3) - 0.3) + by[2]],
      T: T[0] + (T[1] - T[0]) * h(2),
      s: dot * Math.max(1, Math.round(big * h(4) ** 1.6)),
      c: c[Math.floor(h(5) * c.length)],
    };
  });

export const flown = (L, s, SIX, fall = 900) =>
  L.flatMap((b) => {
    const v = (s - b.s0) * SIX;
    if (v < 0 || v > b.T) return [];
    const d = 0.16 * (1 - Math.exp(-v / 0.16));
    return [
      {
        k: 'dot',
        x: b.at[0] + b.v[0] * d,
        y: b.at[1] + b.v[1] * d + fall * v * v,
        z: b.at[2] + b.v[2] * d,
        s: b.s * (v > 0.65 * b.T ? 0.5 : 1),
        c: b.c,
      },
    ];
  });
