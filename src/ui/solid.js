import { swarm, table } from '../engine/swarm.js';
import art from '../assets/sprites.json' with { type: 'json' };

const { HEART } = art;

const AT = `
vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }`;
const PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; P = A.xyz + T(k, 3).xyz*uV0.x + vec3(vec2(a.x*2. - 1., a.y)*14.*A.w, 0.); C = vec4(0., 0., 0., 1.);
}`;
const SHADE = `
const int ROW[16] = int[16](${HEART.map((r) => [...r].reduce((n, c, x) => n + (c === '#' ? 2 ** x : 0), 0)).join(', ')});
bool lies(ivec2 c){ return c.x >= 0 && c.y >= 0 && c.x < 16 && c.y < 16 && ((ROW[c.y] >> c.x) & 1) == 1; }
bool wide(ivec2 c){ for(int y = -1; y < 2; y++) for(int x = -1; x < 2; x++) if(lies(c + ivec2(x, y))) return true; return false; }

int met(vec3 o, vec3 v, float h, float more){
  v = mix(v, vec3(1e-5), lessThan(abs(v), vec3(1e-5))); vec3 b = vec3(8. + more, 8. + more, h + more), e = -o/v, d = abs(b/v), p = e - d, q = e + d; float t = max(p.x, max(p.y, p.z)), end = min(q.x, min(q.y, q.z)); if(t >= end) return 0;
  int hit = p.z >= max(p.x, p.y) ? 1 : 2; vec2 g = o.xy + v.xy*(t + 1e-3) + 8.; ivec2 c = ivec2(floor(g)), s = ivec2(sign(v.xy)); vec2 far = 1./abs(v.xy), m = (vec2(c) + max(vec2(s), 0.) - g)/v.xy;
  for(int i = 0; i < 44; i++){ if(more > 0. ? wide(c) : lies(c)) return hit; float n = min(m.x, m.y); if(t + n >= end) return 0; hit = 2; if(m.x < m.y){ c.x += s.x; m.x += far.x; } else { c.y += s.y; m.y += far.y; } } return 0;
}
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Q = T(k, 1), B = T(k, 2); vec3 at = A.xyz + T(k, 3).xyz*uV0.x, w = T(k, 4).xyz*uV0.x; float l = length(w);
  if(l > 1e-6){ vec4 d = vec4(w/l*sin(.5*l), cos(.5*l)); Q = vec4(d.w*Q.xyz + Q.w*d.xyz + cross(d.xyz, Q.xyz), d.w*Q.w - dot(d.xyz, Q.xyz)); }
  vec4 R = vec4(-Q.xyz, Q.w); vec3 o = rot(R, uEye - at)/A.w, v = normalize(rot(R, P - uEye)); int m = met(o, v, B.x, 0.);
  if(m > 0) return vec4((m == 1 ? vec3(1., 0., 0.) : vec3(.64, 0., .015))*B.z, 1.); return B.y > 0. && met(o, v, B.x, 1.) > 0 ? vec4(vec3(.03, .02, .02)*B.y, B.y) : vec4(0.);
}`;

export function solid(S, { n = 1, order = 20.47 } = {}) {
  const A = table(S, n, 5),
    p = swarm(S, { n, seg: 1, lib: AT, piece: PIECE, shade: SHADE, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`solid: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, q.q);
        row(i, 2, [Math.max(0.02, (q.thick ?? 5) / 2), q.edge ?? 1, q.bri ?? 1, 0]);
        if (q.to) row(i, 3, q.to);
        if (q.spin) row(i, 4, q.spin);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}
