import { swarm, table } from '../engine/swarm.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), G = T(k, 2), D = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || D.y <= D.x) return;
  vec3 d = B.xyz - A.xyz; float l = length(d.xy) + 1e-4, w = (B.w*.5 + (G.w > .5 ? 1. : 0.) + .8)*A.w, pad = A.w*.5/l; vec2 s = vec2(-d.y, d.x)/l; float u = mix(D.x - pad, D.y + pad, a.x);
  P = A.xyz + d*u + vec3(s*a.y*w, G.w > .5 ? -.8 : 0.); C = vec4(u*length(d), a.y*w, 0., 1.);
}`,
  SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), B = T(k, 1), G = T(k, 2), D = T(k, 3); float g = A.w, half_ = (B.w*.5 + (G.w > .5 ? 1. : 0.))*g, off;
  if(D.z > .5) off = (floor(C.y/g + .5*mod(B.w, 2.)) + .5 - .5*mod(B.w, 2.))*g;
  else { vec2 q = (floor(P.xy/g) + .5)*g, d = B.xy - A.xy; if(abs(d.x) >= abs(d.y)){ float u = (q.x - A.x)/(abs(d.x) < 1e-3 ? 1e-3 : d.x); if(u < D.x || u > D.y) return vec4(0.); off = q.y - (floor((A.y + d.y*u)/g) + .5)*g; } else { float u = (q.y - A.y)/d.y; if(u < D.x || u > D.y) return vec4(0.); off = q.x - (floor((A.x + d.x*u)/g) + .5)*g; } if(mod(B.w, 2.) < .5) off += .25*g; }
  if(abs(off) > half_) return vec4(0.); return vec4(G.w > .5 ? vec3(0.) : G.rgb, 1.);
}`;

export function threads(S, { n = 900, order = 12 } = {}) {
  const A = table(S, 2 * n, 4),
    p = swarm(S, { n: 2 * n, seg: 1, lib: LIB, piece: PIECE, shade: SHADE, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`threads: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * 2 * n + i) * 4);
      L.forEach((q, j) => {
        for (const k of [0, 1]) {
          const i = 2 * j + k;
          row(i, 0, [...q.a, q.g ?? 4]);
          row(i, 1, [...q.b, q.w ?? 1]);
          row(i, 2, [...(q.c || [1, 1, 1]), k]);
          row(i, 3, [q.from ?? 0, q.to ?? 1, q.free ? 1 : 0, 0]);
        }
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
