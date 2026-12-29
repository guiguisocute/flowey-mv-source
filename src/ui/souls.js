import { swarm, table } from '../engine/swarm.js';
import { axes } from './lake.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1), F = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || F.x <= 0.) return; float turn = R.z, c = cos(turn), s = sin(turn); vec2 q = vec2(a.x - .5, a.y*.5)*A.w*${(256 / 224).toFixed(4)}; q.x *= F.w; q = vec2(q.x*c - q.y*s, q.x*s + q.y*c); if(F.y > 0.) q.y = -q.y;
  P = A.xyz + uV0.xyz*q.x + uV1.xyz*q.y; C = vec4(a.x, a.y*.5 + .5, 0., 1.);
}`,
  SEEN = `
vec4 shade(){
  int k = int(id + .5); vec4 R = T(k, 1), G = T(k, 2), F = T(k, 3); vec2 u = C.xy; if(F.y > 0.) u.x += F.y*(.055*sin(u.y*21. - F.z*5.) + .030*sin(u.y*47. + F.z*8.)); if(u.x < .01 || u.x > .99) return vec4(0.);
  vec4 t = texture(uPa, (R.xy + u)*vec2(1./7., .5)); vec3 c = mix(t.rgb*R.w, G.rgb*t.a, G.w); return vec4(c, t.a)*F.x;
}`;

export async function souls(S, { n = 160, order = 40 } = {}) {
  const sheet = await S.image('assets/calm/souls.png', true),
    A = table(S, n, 4),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PLACE, shade: SEEN, texs: [sheet, A.tex], order, vis: false });
  p.fresh = true;
  return {
    p,
    set(L, c) {
      if (L.length > n) throw new Error(`souls: ${L.length} of ${n}`);
      const { r, d, o } = axes(c),
        far = (q) => q.at[0] * o[0] + q.at[1] * o[1] + q.at[2] * o[2],
        row = (i, k, v) => A.data.set(v, (k * n + i) * 4);
      A.data.fill(0);
      [...L]
        .sort((a, b) => far(a) - far(b))
        .forEach((q, i) => {
          row(i, 0, [...q.at, q.h]);
          row(i, 1, [...q.tile, q.r || 0, q.bri ?? 1]);
          row(i, 2, [...(q.c || [1, 1, 1]), q.lay || 0]);
          row(i, 3, [q.a ?? 1, q.wave || 0, q.clock || 0, q.turn ?? 1]);
        });
      A.put();
      p.vis = L.length > 0;
      p.v0 = [...r, 0];
      p.v1 = [...d, 0];
    },
  };
}
