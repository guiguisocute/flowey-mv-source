import { swarm, table } from '../engine/swarm.js';
import { BLAST } from '../data/garden.js';

const [W, H, N, ROW] = BLAST,
  FOOT = 27,
  FIRST = 2,
  VERT = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = texelFetch(uPb, ivec2(k, 0), 0), B = texelFetch(uPb, ivec2(k, 1), 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || B.x < 0.) return; vec2 q = vec2(a.y*.5 + .5, a.x)*vec2(${W}., ${H}.), o = q - vec2(${W / 2 + FOOT}., ${H - 6}.); P = A.xyz + vec3(o.x*B.z*A.w, o.y*A.w*(B.w < -.5 ? -1. : 1.), 0.); C = vec4(q, B.x, B.y); }`,
  SHADE = `
vec4 shade(){
  vec2 f = floor(C.xy*2.)/2. + .25, w = vec2(vn(f*vec2(.31, .23) + vec2(id*7., uT*9.)), vn(f*vec2(.27, .33) + vec2(uT*7., id*3.))) - .5, q = f + w*2.6; if(q.x < 0. || q.y < 0. || q.x >= ${W}. || q.y >= ${H}.) return vec4(0.);
  float n = floor(C.z + .5); vec4 t = texelFetch(uPa, ivec2(mod(n, ${ROW}.)*${W}., floor(n/${ROW}.)*${H}.) + ivec2(q), 0); if(t.a < .5) return vec4(0.); vec3 c = t.rgb; float l = dot(c, vec3(.3, .59, .11)), hot = smoothstep(.58, .90, l);
  vec2 g = f + 5.*vec2(vn(f*.09 + vec2(id, uT*2.)), vn(f*.09 + vec2(uT*2.3, id*5.))); float b = .50*vn(g*vec2(.085, .070) + vec2(id*3., uT*3.4)) + .31*vn(g*vec2(.19, .16) + vec2(uT*1.1, uT*6.)) + .19*vn(g*.42 + vec2(id, uT*10.)); b = floor(b*11. + .5*h12(f + id))/11.; vec3 fire = b < .34 ? mix(vec3(.62, .16, .03), vec3(.93, .40, .07), b/.34) : b < .58 ? mix(vec3(.93, .40, .07), vec3(1., .74, .27), (b - .34)/.24) : mix(vec3(1., .74, .27), vec3(1., .93, .70), min((b - .58)/.22, 1.));
  return vec4(mix(c*.92, fire, hot*.88)*C.a, 1.);
}`;

export async function blasts(S, { n = 24, order = 10.04, ...o } = {}) {
  const t = await S.image('assets/garden/blast.png'),
    D = table(S, n, 2),
    p = swarm(S, {
      n,
      seg: 1,
      piece: VERT,
      shade: SHADE,
      texs: [t, D.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      ...o,
    });
  return {
    plate: p,
    set(list) {
      D.data.fill(0);
      list.slice(0, n).forEach((q, i) => {
        const f = Math.floor(q.age * 30 + 1e-6) + FIRST;
        D.data.set([q.x, q.y, q.z, q.age < 0 || f >= N ? 0 : q.s * (1 + 0.22 * Math.exp(-q.age / 0.045))], i * 4);
        D.data.set([f, q.bri ?? 1, q.flip || 1, q.down ? -1 : 0], (n + i) * 4);
      });
      D.put();
    },
  };
}

export const glare = (age) =>
  age < 0 ? 0 : (1 + 0.5 * Math.exp(-age / 0.04)) * Math.exp(-Math.max(0, age - 0.16) / 0.42);
