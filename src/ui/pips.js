import { swarm, table } from '../engine/swarm.js';
import { SEEDS } from '../data/fruit.js';

const AT = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';
const FLAT = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1), B = T(k, 2), M = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  vec2 q = vec2(a.x - .5, a.y*.5)*R.zw*A.w*vec2(1., B.y); float r = B.x + M.w*uV0.x, c = cos(r), s = sin(r), l = T(k, 3).w; q = vec2(q.x*c - q.y*s, q.x*s + q.y*c); P = A.xyz + M.xyz*uV0.x + vec3(q.x, q.y*cos(l), q.y*sin(l)); C = vec4(a.x*R.z, (a.y*.5 + .5)*R.w, 0., 1.);
}`;

const SEEN = `
vec4 shade(){
  int k = int(id + .5); vec4 R = T(k, 1), B = T(k, 2), G = T(k, 3), M = T(k, 4); if(C.x < 0. || C.y < 0. || C.x >= R.z || C.y >= R.w) return vec4(0.); vec2 z = vec2(textureSize(uPa, 0)), o = R.xy + C.xy; vec4 t = texture(uPa, o/z); if(t.a < .5) return vec4(0.); if(B.w > 0. && vn(floor(C.xy)*.11 + id*7.) < B.w) return vec4(0.);
  float w = uV1.w*(1. - smoothstep(9., 24., length(M.xy))), e = min(min(texture(uPa, (o + vec2(w, 0.))/z).a, texture(uPa, (o - vec2(w, 0.))/z).a), min(texture(uPa, (o + vec2(0., w))/z).a, texture(uPa, (o - vec2(0., w))/z).a)); return vec4((w > .3 && e < .5 ? uV1.rgb : t.rgb/max(t.a, .5)*G.rgb)*B.z, 1.);
}`;

export async function pips(
  S,
  { n = 320, order = 20.5, rim = [0.8, 0.74, 0.64], cut = 2.2, file = 'assets/fruit/seeds.png', names = SEEDS } = {},
) {
  const sheet = await S.image(file, true),
    A = table(S, n, 5),
    p = swarm(S, { n, seg: 1, lib: AT, piece: FLAT, shade: SEEN, texs: [sheet, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    sheet,
    set(L) {
      if (L.length > n) throw new Error(`pips: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, names[q.k]);
        row(i, 2, [q.r || 0, q.flat ?? 1, q.light ?? 0.9, q.gone || 0]);
        row(i, 3, [...(q.tint || [1, 1, 1]), q.lean || 0]);
        if (q.to) row(i, 4, q.to);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
      p.v1 = [...rim, cut];
    },
  };
}
