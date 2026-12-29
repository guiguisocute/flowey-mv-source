import { swarm, table } from '../engine/swarm.js';
import { HOME } from '../data/home.js';
import { WILTED } from '../data/wilted.js';

const LIB = 'vec4 T(int r){ return texelFetch(uPc, ivec2(int(id + .5), r), 0); }',
  PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = texelFetch(uPc, ivec2(k, 0), 0), B = texelFetch(uPc, ivec2(k, 1), 0), F = texelFetch(uPc, ivec2(k, 2), 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.z <= 0. || F.w <= 0.) return;
  vec2 q = vec2(mix(-2., B.z + 2., a.x), mix(-2., B.w + 2., a.y*.5 + .5)) - F.xy; q.x *= A.w; float c = cos(F.z), s = sin(F.z); P = vec3(A.xy + vec2(q.x*c - q.y*s, q.x*s + q.y*c)*A.z, 0.); C = vec4(mix(-2., B.z + 2., a.x), mix(-2., B.w + 2., a.y*.5 + .5), 0., 1.);
}`,
  SEEN = `
vec4 at(vec2 c, vec4 B, bool he){ if(c.x < 0. || c.y < 0. || c.x >= B.z || c.y >= B.w) return vec4(0.); ivec2 i = ivec2(B.xy + floor(c)); return he ? texelFetch(uPb, i, 0) : texelFetch(uPa, i, 0); }
vec4 shade(){
  vec4 B = T(1), F = T(2), L = T(3), R = T(4), D = T(5), M = T(6); bool he = D.w > .5; vec2 c = floor(C.xy) + .5; vec4 t = at(c, B, he); if(t.a < .5) return vec4(0.); if(h12(c + 5.) > F.w) return vec4(0.);
  vec3 o = t.rgb; if(he){ int k = int(t.g*8.5 + .5); float burn = smoothstep(.18, .95, t.b)*M.x; o = t.r < .5 ? vec3(.055, .030, .022) : k == 7 ? vec3(1., .975, .87) : k > 0 ? vec3(1., .80, .16) : vec3(.36, .74, .27); if(t.r > .5) o = mix(o, vec3(.17, .125, .105), burn); }
  float dark = dot(o, vec3(.3, .5, .2)); o = mix(o, L.rgb, L.a*(dark < .06 ? .85 : 1.));

  float e = max(step(at(c + vec2(sign(D.x)*sign(T(0).w), 0.), B, he).a, .5)*step(.15, abs(D.x)), step(at(c + vec2(0., sign(D.y)), B, he).a, .5)*step(.15, abs(D.y))); o = mix(o*D.z, R.rgb, e*R.a); return vec4(o, 1.);
}`;
const CELLS = new Map(WILTED.map((n, i) => [n, [(i % 8) * 64, Math.floor(i / 8) * 64, 64, 64, 32, 60]]));

export const cellOf = (n) => HOME[n] || CELLS.get(n);

export async function pals(S, { n = 24, order = 20 } = {}) {
  const [home, he] = await Promise.all([
      S.image('assets/calm/home.png', true),
      S.image('assets/calm/wilted.png', true),
    ]),
    A = table(S, n, 7),
    p = swarm(S, {
      n,
      seg: 1,
      lib: LIB,
      piece: PLACE,
      shade: SEEN,
      texs: [home, he, A.tex],
      order,
      vis: false,
      w: 0,
      h: 0,
      px: 0,
      py: 0,
    });
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`pals: ${L.length} of ${n}`);
      A.data.fill(0);
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        const c = cellOf(q.name);
        if (!c) throw new Error('no drawing ' + q.name);
        const own = !HOME[q.name],
          [fx, fy] = q.pivot || [c[4], c[5]];
        row(i, 0, [...q.at, q.dot, q.flip ? -1 : 1]);
        row(i, 1, c.slice(0, 4));
        row(i, 2, [fx, fy, q.turn || 0, q.a ?? 1]);
        row(i, 3, [...(q.c || [0, 0, 0]), q.lay || 0]);
        row(i, 4, [...(q.rim || [1, 0.85, 0.5]), q.edge ?? 0]);
        row(i, 5, [...(q.from || [0, -1]), q.bri ?? 1, own ? 1 : 0]);
        row(i, 6, [q.burnt ?? 0, 0, 0, 0]);
      });
      A.put();
      p.vis = L.length > 0;
    },
  };
}
