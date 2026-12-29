import { swarm, table } from '../engine/swarm.js';
import { FRIENDS } from '../data/friends.js';

const [X, Y, W, H] = FRIENDS.bone,
  END = 9,
  LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), M = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || M.w >= 1.) return;
  float x = mix(M.w, 1., a.x); vec3 d = B.xyz - A.xyz, c = mix(A.xyz, B.xyz, x); float L = length(d); P = c + normalize(cross(d/L, uEye - c))*${(W / 2).toFixed(1)}*A.w*a.y + M.xyz*uV0.x; C = vec4((a.y*.5 + .5)*${W}., x*L/A.w, L/A.w, 1.);
}`,
  SHADE = `
vec4 at(float x, float y, float n){ if(x < 0. || y < 0. || x > ${W - 1}. || y >= n) return vec4(0.); float r = y < ${END}. ? y : y >= n - ${END}. ? ${H}. - (n - y) : ${Math.floor(H / 2)}.; return texelFetch(uPa, ivec2(${X}. + x, ${Y}. + r), 0); }
vec4 shade(){
  int k = int(id + .5); vec4 K = T(k, 2); float n = max(floor(C.z + .5), ${2 * END}.), x = floor(C.x), y = floor(C.y*n/C.z); vec4 t = at(x, y, n); if(t.a < .5) return vec4(0.); bool line = t.r < .5; if(K.w > .5) return vec4(1.);
  if(line) return vec4(0., 0., 0., 1.); if(dot(K.rgb, vec3(1.)) < 2.9) return vec4(K.rgb, 1.); vec4 r = at(x + 1., y, n); return vec4(r.a < .5 || r.r < .5 ? uV1.rgb : vec3(1.), 1.);
}`;
export const BLUE = [0.08, 0.7, 1],
  BONE = [1, 1, 1];

export async function bones(S, { n = 200, order = 24, edge = [0.28, 0.62, 1] } = {}) {
  const sheet = await S.image('assets/end/friends.png', true),
    A = table(S, n, 4),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PIECE, shade: SHADE, texs: [sheet, A.tex], order, vis: false });
  p.v1 = [...edge, 0];
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`bones: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.s]);
        row(i, 1, [...q.b, 1]);
        row(i, 2, [...(q.c || BONE), q.flash ? 1 : 0]);
        row(i, 3, [...(q.to || [0, 0, 0]), q.in || 0]);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}

const STROKES = {
  C: [
    [0, 0, 0, 6],
    [0, 0, 4, 0],
    [0, 6, 4, 6],
  ],
  O: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 0, 4, 0],
    [0, 6, 4, 6],
  ],
  L: [
    [0, 0, 0, 6],
    [0, 6, 4, 6],
  ],
  D: [
    [0, 0, 0, 6],
    [0, 0, 3, 0],
    [0, 6, 3, 6],
    [4, 1, 4, 5],
  ],
  U: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 6, 4, 6],
  ],
  E: [
    [0, 0, 0, 6],
    [0, 0, 4, 0],
    [0, 3, 3, 3],
    [0, 6, 4, 6],
  ],
};

export const spelt = (word) => {
  let x = 0;
  const out = [];
  for (const c of word) {
    if (c === ' ') {
      x += 3;
      continue;
    }
    for (const [a, b, d, e] of STROKES[c]) out.push([x + a, b, x + d, e]);
    x += 5.6;
  }
  return { strokes: out, wide: x - 1.6 };
};
