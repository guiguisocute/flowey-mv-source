import { swarm, table } from '../engine/swarm.js';
import { DITHER } from './light.js';

const PIECE = `
vec4 T(int k, int r){ return texelFetch(uPa, ivec2(k, r), 0); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), L = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(L.w <= 0.) return;
  P = mix(A.xyz, B.xyz, a.x); vec3 s = cross(B.xyz - A.xyz, uEye - P); s /= max(length(s), 1e-3); float r = mix(A.w, B.w, a.x); P += s*a.y*r; C = vec4(a.x*length(B.xyz - A.xyz), a.y*r, a.x, 1.); N = vec3(r, a.y, L.w);
}`;
const SHADE = `
vec4 shade(){
  int k = int(id + .5); vec3 c = texelFetch(uPa, ivec2(k, 2), 0).rgb; vec2 q = floor(C.xy/2.4); float y = q.y*2.4/max(N.x, 1.), e = max(1. - abs(y), 0.), dust = .62 + .55*vn(vec2(C.x*.016 - uT*.9 + id*7., C.y*.045 + uT*.35)) + .55*step(.985, h12(q + floor(uT*12.)*3.1 + id*17.));
  float v = N.z*e*e*(3. - 2.*e)*dust*exp(-1.5*C.z)*smoothstep(0., .10, C.z)*smoothstep(1., .55, C.z); return vec4(c*steps(min(v, 1.), 16., q), 0.);
}`;

export function beams(S, { n = 12, order = 10.3 } = {}) {
  const D = table(S, n, 3);
  const plate = swarm(S, { n, seg: 6, lib: DITHER, piece: PIECE, shade: SHADE, texs: [D.tex], order, blend: 'add' });
  return {
    plate,
    set(list) {
      D.data.fill(0);
      if (list.length > n) throw new Error(`beams: ${list.length} of ${n}`);
      list.forEach((q, i) => {
        const put = (r, v) => D.data.set(v, (r * n + i) * 4);
        put(0, [...q.a, q.r[0]]);
        put(1, [...q.b, q.r[1]]);
        put(2, [...(q.c || [0.74, 0.84, 1]), q.k]);
      });
      D.put();
    },
  };
}
