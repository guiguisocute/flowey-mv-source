import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';

const ROWS = 60,
  Z0 = 130,
  Z1 = 2060;
const BED =
    LIGHT +
    `
float clod(vec2 q){ return 15.*vn(q*.011) + 9.*vn(q*.031 + 7.) + 4.*vn(q*.083 + 3.); }
float ground(vec2 q){ return uV4.x + uV4.y*min(q.y, uV4.z) - clod(q); }`,
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ float z = (i + a.y*.5 + .5)/uN.x; z = mix(${Z0}., ${Z1}., z*(.55 + .45*z)); vec2 q = vec2(mix(-900., 2180., a.x), z); P = vec3(q.x, ground(q), q.y); N = normalize(vec3(ground(q + vec2(4., 0.)) - ground(q - vec2(4., 0.)), -8., ground(q + vec2(0., 4.)) - ground(q - vec2(0., 4.)))); C = vec4(q, 0., 1.); }`,
  SHADE = `
vec4 shade(){
  vec2 q = floor(C.xy/2.2), u = q*2.2/vec2(760., -760.*.558); float l = .4; vec2 e = vec2(1.6/760., 0.); vec3 c = textureLod(uPa, u, l).rgb; float g = dot(c, vec3(.3, .59, .11)), gx = dot(textureLod(uPa, u + e, l).rgb, vec3(.3, .59, .11)) - g, gz = dot(textureLod(uPa, u - e.yx*1.8, l).rgb, vec3(.3, .59, .11)) - g;
  vec3 n = normalize(normalize(N) + vec3(-gx, 0., -gz)*5.); if(n.y > 0.) n = -n; vec3 o = lit(c*vec3(1.12, .98, .90), n, P, .35, .03, q); float rim = smoothstep(${Z0}., ${Z0 + 60}., C.y); return vec4(o*(.4 + .6*rim), 1.);
}`;

export async function bed(S, him, low, flat, { order = 10.02, ...o } = {}) {
  const t = await S.image('assets/garden/soil.jpg'),
    gl = S.gl;
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
  return him.lend(
    swarm(S, {
      n: ROWS,
      seg: 120,
      lib: BED,
      piece: PIECE,
      shade: SHADE,
      texs: [t],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      v4: [low(0), (low(flat) - low(0)) / flat, flat, 0],
      ...o,
    }),
  );
}
export const BED_Z = [Z0, Z1];

const CLODS = 44,
  THROWN = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i)/${CLODS}; float j = i - float(k*${CLODS}); vec4 A = T(k, 0), B = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w < 0. || B.x <= 0.) return; float t = A.w + uV3.w*.0092, g = h12(vec2(j, B.w)), h = h12(vec2(j + 91., B.w)), l = h12(vec2(j + 17., B.w + 3.)), w = 6.2831853*h12(vec2(j + 5., B.w + 8.));
  vec3 v = vec3(cos(w)*B.y*(.25 + .75*g), -B.x*(.35 + .65*h)*(1. - .35*g), sin(w)*B.y*.7*(.25 + .75*g)); P = A.xyz + v*t + vec3(0., 820.*t*t, 0.); float s = B.z*(.25 + .75*l*l)*step(P.y, A.y + 30.), r = w + (g - .5)*18.*t; if(s <= 0.) return;
  vec2 q = vec2(a.x*2. - 1., a.y); P += vec3(turn(q*s*vec2(1., .5 + .5*g), r), 0.); N = vec3(r, j, 1.); C = vec4(q, s, 1.);
}`,
  CLOD = `
vec4 shade(){
  float s = C.z; vec2 g = (floor(C.xy*s/1.6) + .5)*1.6/s; float d = length(g), edge = .62 + .38*vn(vec2(atan(g.y, g.x)*2.2 + N.y*7., N.y)); if(d > edge) return vec4(0.); vec3 c = textureLod(uPa, vec2(.37, .61)*N.y + g*.03, 1.).rgb*2., n = normalize(vec3(turn(g, N.x), .55)); return vec4(lit(c, n, P, .9, .03, g*s), 1.);
}`;

export async function clods(S, him, { n = 10, order = 10.025 } = {}) {
  const t = await S.image('assets/garden/soil.jpg'),
    A = table(S, n, 2);
  him.lend(
    swarm(S, {
      n: n * CLODS,
      seg: 1,
      lib: LIGHT,
      piece: THROWN,
      shade: CLOD,
      texs: [t, null, A.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
    }),
  );
  return {
    set(list) {
      if (list.length > n) throw new Error(`clods: ${list.length} of ${n}`);
      A.data.fill(0);
      for (let i = 0; i < n; i++) A.data.set([0, 0, 0, -1], i * 4);
      list.forEach((b, i) => {
        A.data.set([b.x, b.y, b.z, b.age], i * 4);
        A.data.set([b.hard ?? 620, b.wide ?? 260, b.size ?? 13, b.seed ?? i], (n + i) * 4);
      });
      A.put();
    },
  };
}
