import { swarm, table } from '../engine/swarm.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';

export const FLAMES = [
  [
    [1, 0.8, 0.08],
    [1, 0.36, 0.03],
  ],
  [
    [0.8, 0.52, 1],
    [0.52, 0.1, 0.96],
  ],
  [
    [0.42, 0.84, 1],
    [0.08, 0.36, 1],
  ],
];

const LONG = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), n = int(uN.y + 1.5), m = int(a.x*uN.y + .5); vec4 A = T(k*n + m, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(T(k*n, 1).w <= 0.) return;
  vec3 d = T(k*n + min(m + 1, n - 1), 0).xyz - T(k*n + max(m - 1, 0), 0).xyz, e = uEye - A.xyz, s = cross(d, e); float l = length(s); P = A.xyz + (l > 1e-3 ? s/l : vec3(0., 1., 0.))*A.w*1.08*a.y; C = vec4(a.x, a.y*1.08, 0., 1.);
}`,
  FIRE = `

float lick(float x, float n){ float i = floor(x), f = fract(x), h = h12(vec2(i, n)); return (.35 + .65*h)*pow(min(f/.76, (1. - f)/.24), 1.25); }
vec4 shade(){
  int k = int(id + .5)*int(uN.y + 1.5); vec4 A = T(k, 1), B = T(k, 2), E = T(k, 3); float D = max(B.w*uRes.y/720., 1.); vec2 o = (floor(gl_FragCoord.xy/D) + .5)*D - gl_FragCoord.xy; float u = C.x + dFdx(C.x)*o.x + dFdy(C.x)*o.y, v = C.y + dFdx(C.y)*o.x + dFdy(C.y)*o.y;
  if(u < 0. || u > 1.) return vec4(0.); float n = E.x + (v < 0. ? 3. : 11.), x = u*E.z - E.y + (v < 0. ? .43 : 0.), b = sqrt(clamp(u/.07, 0., 1.))*pow(1. - u, .55), r = abs(v);
  if(u > .5 && vn(vec2(x*2.1, v*1.7 + E.x*5.)) < (u - .5)*1.35) return vec4(0.);
  if(r < b*(.13 + .16*E.w + .34*lick(x*1.25 + .2, n + 40.))*(1. - .9*u)) return vec4(1.);
  if(r < b*(.30 + .42*lick(x*1.1 + .5, n + 20.))) return vec4(A.rgb, 1.);
  return r < b*(.48 + .52*lick(x, n)) ? vec4(B.rgb, 1.) : vec4(0.);
}`;

export function whirl(S, { n = 24, seg = 24, order = 45.25 } = {}) {
  const m = seg + 1,
    A = table(S, n * m, 4),
    p = swarm(S, { n, seg, lib: LIB, piece: LONG, shade: FIRE, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    seg,
    set(L) {
      if (L.length > n) throw new Error(`whirl: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n * m + i * m) * 4);
      L.forEach((q, i) => {
        const [c, c2] = typeof q.c === 'number' ? FLAMES[q.c] : q.c;
        q.way.forEach((v, j) => A.data.set([...v, q.w], (i * m + j) * 4));
        row(i, 1, [...c, 1]);
        row(i, 2, [...c2, q.dot ?? 3]);
        row(i, 3, [q.seed || 0, q.run || 0, q.long ?? 6, q.white ?? 0.5]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
