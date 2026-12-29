import { swarm, table } from '../engine/swarm.js';
import { axes } from './lake.js';

const LIB = `vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }
float heart(vec2 d){ if(d.x < 0. || d.y < 0. || d.x >= 16. || d.y >= 16.) return 0.; d = floor(d) + .5; int r = int(d.y); int c = 8 + (r < 4 ? 0 : r < 5 ? 1 : r < 7 ? -1 : r < 9 ? 1 : r < 11 ? -1 : r < 13 ? 1 : 0); return textureLod(uPa, (vec2(16.) + d*14.)/vec2(1792., 512.), 0.).a > .5 ? (int(d.x) < c ? 1. : 2.) : 0.; }`;
const PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 d = vec2(a.x - .5, a.y*.5)*30., q = d*A.w/16.; float c = cos(R.z), s = sin(R.z); q = vec2(q.x*c - q.y*s, q.x*s + q.y*c);
  P = A.xyz + uV0.xyz*q.x + uV1.xyz*q.y; C = vec4(d, 0., 1.);
}`,
  SEEN = `
bool half_(vec2 d, float side, vec4 R){ vec2 q = d - vec2(side*R.x, .35*R.x), o = vec2(0., 6.); q -= o; float a = -side*R.y, c = cos(a), s = sin(a); q = vec2(q.x*c - q.y*s, q.x*s + q.y*c) + o; return heart(q + 8.) == (side < 0. ? 1. : 2.); }
bool any_(vec2 d, vec4 R){ return half_(d, -1., R) || half_(d, 1., R); }
vec4 shade(){
  int k = int(id + .5); vec4 R = T(k, 1), G = T(k, 2); vec2 d = C.xy; vec3 red = mix(vec3(1., 0., 0.)*R.w, G.rgb, G.w); if(any_(d, R)) return vec4(red, 1.);
  for(int i = 0; i < 8; i++){ float a = 6.2832*float(i)/8.; if(any_(d + vec2(cos(a), sin(a)), R)) return vec4(0., 0., 0., 1.); } return vec4(0.);
}`;

export async function halves(S, { n = 40, order = 39 } = {}) {
  const sheet = await S.image('assets/calm/souls.png', true),
    A = table(S, n, 3),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PLACE, shade: SEEN, texs: [sheet, A.tex], order, vis: false });
  p.fresh = true;
  return {
    p,
    set(L, c) {
      if (L.length > n) throw new Error(`halves: ${L.length} of ${n}`);
      const { r, d, o } = axes(c),
        far = (q) => q.at[0] * o[0] + q.at[1] * o[1] + q.at[2] * o[2],
        row = (i, k, v) => A.data.set(v, (k * n + i) * 4);
      A.data.fill(0);
      [...L]
        .sort((a, b) => far(a) - far(b))
        .forEach((q, i) => {
          row(i, 0, [...q.at, q.h]);
          row(i, 1, [q.apart ?? 2, q.lean ?? 0.2, q.r || 0, q.bri ?? 1]);
          row(i, 2, [...(q.c || [1, 1, 1]), q.lay || 0]);
        });
      A.put();
      p.vis = L.length > 0;
      p.v0 = [...r, 0];
      p.v1 = [...d, 0];
    },
  };
}
