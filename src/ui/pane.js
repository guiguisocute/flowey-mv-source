import { swarm } from '../engine/swarm.js';
import { glass, GW, GH, GK } from './crack.js';
import { SIX } from './light.js';

const LINES = `
float opens(ivec2 c){ if(c.x < 0 || c.y < 0 || c.x > ${GW - 1} || c.y > ${GH - 1}) return 9.; vec4 v = texelFetch(uPa, c, 0)*255.; return (v.r*256. + v.g)/65535.*2.; }
vec4 draw(vec2 q){ if(uV0.x <= 0.) return vec4(0.); ivec2 c = ivec2(floor(q/${GK}.)); if(opens(c) <= uV0.x) return vec4(vec3(.93, .98, 1.)*uV0.y, 1.); return opens(c - ivec2(1, 1)) <= uV0.x || opens(c - ivec2(0, 1)) <= uV0.x ? vec4(0., 0., 0., .62) : vec4(0.); }`;

const FALL = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i); vec4 r = floor(texelFetch(uPb, ivec2((k & 255)*2, k >> 8), 0)*255. + .5), s = floor(texelFetch(uPb, ivec2((k & 255)*2 + 1, k >> 8), 0)*255. + .5); float x0 = r.x + r.y*256., x1 = r.z + r.w*256., y = s.x, n = s.y; vec4 m = floor(texelFetch(uPc, ivec2(int(n), 0), 0)*255. + .5); vec2 M = vec2(m.x + 256.*m.y, m.z)*${GK}.;
  vec2 g = vec2(mix(x0, x1, a.x), y + a.y*.5 + .5), o = g*${GK}., d = M - uV0.yz; float h = h12(vec2(n, 3.)), h2 = h12(vec2(n, 7.)), h3 = h12(vec2(n, 11.)), h4 = h12(vec2(n, 19.)), l = length(d), t = max(0., uV0.x - l/uV1.x - .035*h4), near = exp(-l/330.);
  vec3 T = vec3(d/max(l, 40.)*(260. + 1150.*near*(.5 + h)), (420. + 2300.*near*(.35 + h2))*(.45 + .9*h3))*uV0.w*(1. - exp(-t*2.2))/2.2; T.y += .5*uV1.y*(.72 + .5*h2)*t*t - 130.*near*t;
  vec3 ax = normalize(vec3(h - .5, h2 - .5, .30*(h3 - .5))); float w = (1.6 + 5.2*h3 + 5.*near)*t*(h4 > .5 ? 1. : -1.), c = cos(w), q = sin(w), z = 1. - c; vec3 u = vec3(o - M, 0.);
  P = vec3(M, 0.) + u*c + cross(ax, u)*q + ax*dot(ax, u)*z + T; N = vec3(0., 0., 1.)*c + cross(ax, vec3(0., 0., 1.))*q + ax*ax.z*z; C = vec4(g, t, 1.);
}`;
const SEEN =
  SIX +
  `
float whose(ivec2 c){ return floor(texelFetch(uPd, clamp(c, ivec2(0), ivec2(${GW - 1}, ${GH - 1})), 0).b*255. + .5); }
vec4 shade(){
  ivec2 c = ivec2(floor(C.xy)); vec2 u = C.xy*${GK}./vec2(1280., 720.); vec3 k = pow(max(textureLod(uPa, vec2(u.x, 1. - u.y), 0.).rgb, 0.), vec3(.4545)), n = normalize(N); float off = smoothstep(0., .05, C.z), i = whose(c), back = step(n.z, 0.); if(n.z < 0.) n = -n;
  bool rim = whose(c + ivec2(1, 0)) != i || whose(c - ivec2(1, 0)) != i || whose(c + ivec2(0, 1)) != i || whose(c - ivec2(0, 1)) != i; float g = pow(max(dot(n, normalize(vec3(-.30, -.52, .80))), 0.), 36.);
  k = k*mix(1., (.46 + .54*n.z)*(1. - .45*back), off) + vec3(.90, .97, 1.)*g*.42*off; if(rim) k = mix(k, mix(vec3(.90, .97, 1.), SIX[int(mod(i, 6.))], .55), uV1.z*(.35 + .65*off)); return vec4(k, 1.);
}`;

export function pane(
  S,
  was,
  {
    at = [640, 200],
    seed = 77,
    order = 45,
    rays = 15,
    rings = [13, 30, 54, 88, 130, 184],
    fast = 5200,
    heavy = 3600,
    strong = 1,
    shine = 0.9,
  } = {},
) {
  const G = glass(S, {
      x: at[0] / GK,
      y: at[1] / GK,
      seed,
      rays,
      rings,
      wide: 0.9,
      bend: 0.22,
      sides: 0.1,
      knots: 0.8,
    }),
    rows = Math.ceil(G.run.length / 256),
    a = new Uint8Array(512 * rows * 4),
    m = new Uint8Array(256 * 4);
  if (G.mid.length > 250) throw new Error(`pane: ${G.mid.length} pieces`);
  G.run.forEach(([x, e, y, n], i) => {
    const j = ((i >> 8) * 512 + (i & 255) * 2) * 4;
    a.set([x & 255, x >> 8, e & 255, e >> 8, y, n, 0, 255], j);
  });
  G.mid.forEach(([x, y], i) => m.set([Math.round(x) & 255, Math.round(x) >> 8, Math.round(y), 255], i * 4));
  const fall = swarm(S, {
      n: G.run.length,
      piece: FALL,
      shade: SEEN,
      texs: [was, S.data(512, rows, a), S.data(256, 1, m), G.tex],
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      order,
      vis: false,
    }),
    lines = S.add({
      frag: LINES,
      w: 1280,
      h: 720,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      order: order + 0.1,
      vis: false,
      texs: [G.tex],
    });
  fall.fresh = true;
  return {
    G,
    fall,
    lines,
    put(q) {
      fall.vis = !!q && q.fell !== null && q.fell !== undefined;
      lines.vis = !!q && !fall.vis && q.crack > 0;
      if (!q) return;
      const o = { x: q.x, y: q.y, z: q.z, s: q.s };
      if (fall.vis) Object.assign(fall, o, { v0: [q.fell, ...at, strong], v1: [fast, heavy, shine, 0] });
      if (lines.vis) Object.assign(lines, o, { v0: [q.crack, q.bright ?? 1, 0, 0] });
    },
  };
}
