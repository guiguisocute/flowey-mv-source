import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';

const BEAD = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0), M = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y); P = A.xyz + M.xyz*uV3.w + vec3(q*A.w, 0.); C = vec4(q, A.w, 1.); }`,
  BEADED = `
vec4 shade(){
  int k = int(id + .5); vec4 M = T(k, 1); vec2 g = floor(C.xy*C.z/1.5) + .5, q = g*1.5/C.z; float d = length(q); if(d > 1.) return vec4(0.); if(M.w > .5 && M.w < 2.5){ return h12(g + id) < M.w - 1. ? vec4(vec3(.93, .93, .90)*(d > .93 ? .8 : 1.), 1.) : vec4(0.); }
  vec3 n = vec3(q, sqrt(1. - d*d)), c = M.w > 2.5 ? mix(vec3(.20, .26, .05), vec3(.62, .72, .26), smoothstep(-.2, 1.1, dot(q, normalize(vec2(.5, .8))))) : mix(vec3(.46, .055, .035), vec3(.98, .56, .30), smoothstep(-.2, 1.1, dot(q, normalize(vec2(.5, .8))))); vec3 o = lit(c, n, P, .8, .25, g); o = max(o, c*(C.z > 4.2 ? .42 : .66)); if(C.z > 4.2 && length(q - vec2(-.34, -.40)) < .24) o = vec3(.93, .90, .84); return vec4(o*(d > .86 ? .55 : 1.), 1.);
}`;

const STRING = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); P = vec3(0.); N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return; float u = a.x; vec3 d = B.xyz - A.xyz, m = vec3(0., B.w, 0.), p = A.xyz + d*u + m*4.*u*(1. - u), e = d + m*4.*(1. - 2.*u); vec2 s = normalize(vec2(-e.y, e.x) + 1e-5); float w = mix(A.w, D.x, u)*(.22 + .78*pow(abs(u*2. - 1.), 2.2)) + .5*A.w*pow(max(sin(u*37. + D.z*5.), 0.), 12.); P = p + vec3(s*a.y*w, 0.); C = vec4(u, a.y, length(d), 1.); }`,
  STRUNG = `
vec4 shade(){ int k = int(id + .5); vec4 D = T(k, 2); if(h12(floor(vec2(C.x*C.z/3., 0.)) + D.z) > D.y) return vec4(0.); vec3 n = vec3(0., C.y, sqrt(max(1. - C.y*C.y, 0.))), c = mix(vec3(.86, .60, .40), vec3(1., .97, .90), D.w); vec3 o = max(lit(c, n, P, .4, .4, gl_FragCoord.xy), c*mix(.38, .86, D.w)); return vec4(C.y < -.25 && C.y > -.7 ? max(o, vec3(.80, .74, .64)) : o, 1.); }`;

export function glue(S, him, { n = 900, m = 24, order = 10.05 } = {}) {
  const A = table(S, n, 2),
    B = table(S, m, 3),
    base = { x: 0, y: 0, px: 0, py: 0, s: 1, order };
  him.lend(swarm(S, { n, seg: 1, lib: LIGHT, piece: BEAD, shade: BEADED, texs: [null, null, A.tex], ...base }));
  him.lend(swarm(S, { n: m, seg: 30, lib: LIGHT, piece: STRING, shade: STRUNG, texs: [null, null, B.tex], ...base }));
  return {
    set(beads, strings) {
      if (beads.length > n || strings.length > m)
        throw new Error(`glue: ${beads.length} beads, ${strings.length} strings`);
      A.data.fill(0);
      B.data.fill(0);
      beads.forEach((b, i) => {
        A.data.set([b.x, b.y, b.z, b.r], i * 4);
        A.data.set([...(b.to || [0, 0, 0]), b.green ? 3 : b.disc === undefined ? 0 : 1 + b.disc], (n + i) * 4);
      });
      strings.forEach((b, i) => {
        B.data.set([...b.a, b.w], i * 4);
        B.data.set([...b.b, b.sag || 0], (m + i) * 4);
        B.data.set([b.v ?? b.w, b.there ?? 1, b.n || i, b.white || 0], (2 * m + i) * 4);
      });
      A.put();
      B.put();
    },
  };
}
