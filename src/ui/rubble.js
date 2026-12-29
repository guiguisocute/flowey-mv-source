import { hash } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { GROUND, soil } from './earth.js';
import { SIXES } from './rush.js';

const ROUND = [
  [0, 1],
  [84, 5],
  [176, 8],
  [286, 11],
  [414, 14],
  [566, 16],
  [748, 18],
  [970, 20],
  [1270, 22],
  [1660, 22],
];

const slabs = (seed) => {
  const P = ROUND.flatMap(([r, n], i) =>
    Array.from({ length: n }, (_, j) => {
      const h = (k) => hash(seed * 7.7 + i * 31.3 + j * 3.1 + k * 1.7) - 0.5,
        a = ((j + 0.5 * (i % 2) + 0.62 * h(1)) / n) * 2 * Math.PI,
        w = r * (1 + 0.2 * h(2));
      return [w * Math.cos(a), w * Math.sin(a)];
    }),
  );
  return P.map((p) => {
    let V = [
      [-2700, -1900],
      [2700, -1900],
      [2700, 1900],
      [-2700, 1900],
    ];
    for (const q of P) {
      if (q === p) continue;
      const n = [q[0] - p[0], q[1] - p[1]],
        d = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2,
        side = (v) => v[0] * n[0] + v[1] * n[1] - d,
        O = [];
      V.forEach((v, i) => {
        const w = V[(i + 1) % V.length],
          a = side(v),
          b = side(w);
        if (a <= 0) O.push(v);
        if (a * b < 0) {
          const u = a / (a - b);
          O.push([v[0] + (w[0] - v[0]) * u, v[1] + (w[1] - v[1]) * u]);
        }
      });
      V = O;
      if (V.length < 3) break;
    }
    return { c: [0, 1].map((k) => V.reduce((a, v) => a + v[k], 0) / V.length), V };
  });
};

const LIB = `vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); } const vec3 SOUL[6] = vec3[6](${SIXES.map((c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`).join(', ')});
mat3 about(vec3 u, float a){ float c = cos(a), s = sin(a), t = 1. - c; return mat3(t*u.x*u.x + c, t*u.x*u.y + s*u.z, t*u.x*u.z - s*u.y, t*u.x*u.y - s*u.z, t*u.y*u.y + c, t*u.y*u.z + s*u.x, t*u.x*u.z + s*u.y, t*u.y*u.z - s*u.x, t*u.z*u.z + c); }`,
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), E = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(E.y <= 0.) return; bool side = B.z > .5; float n = B.w, h1 = h12(vec2(n, 1.)), h2 = h12(vec2(n, 2.)), h3 = h12(vec2(n, 3.)), h4 = h12(vec2(n, 4.));
  vec2 m = B.xy, e = a.y < 0. ? A.xy : A.zw, w = side ? e : mix(m, e, a.x), d = m - uV4.xy; float far = length(d), t = max(0., uV3.x - far/8000.), run = (1. - exp(-2.1*t))/2.1; vec2 out_ = far > 1. ? d/far : vec2(h1 - .5, h2 - .5);
  mat3 R = about(normalize(vec3(h1 - .5, h2 - .5, .35*(h3 - .5))), t*(2.2 + 7.*h4)*(h3 < .5 ? 1. : -1.)); vec3 q = R*vec3(w - m, side ? E.y*(.5 - a.x) : E.y*.5);
  P = vec3(m, -E.y*.5) + q + vec3(out_*(420. + 1500.*exp(-far/330.) + 500.*h2), -(500. + 1700.*h1 + 1500.*exp(-far/260.)))*run + vec3(0., 700.*t*t, uV3.y*step(1e-4, uV3.x));
  vec2 g = normalize(vec2(A.w - A.y, A.x - A.z) + 1e-5); if(dot(g, e - m) < 0.) g = -g; N = R*(side ? vec3(g, 0.) : vec3(0., 0., 1.)); C = vec4(side ? vec2(a.y*.5*E.z, a.x*E.y) : w, side ? 2. + a.x : a.x, 1.);
}`,
  SHADE =
    GROUND +
    `
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1), E = T(k, 2); float far = length(B.xy - uV4.xy), loose = clamp((uV3.x - far/8000.)*9., 0., 1.), open = uV3.z*smoothstep(0., 240., uV3.w - far)*(1.35 - .75*smoothstep(150., 1000., far)), ang = atan(B.y - uV4.y, B.x - uV4.x)/6.2831853 + .5; vec3 n = normalize(N), glow = SOUL[int(floor(fract(ang + .08*h12(vec2(B.w, 8.)))*5.999))];
  if(C.z < 1.5){
    float e = (1. - C.z)*E.x, jag = open*(.30 + 1.5*vn(C.xy*.050) + .6*vn(C.xy*.19)); if(e < jag) return uV3.x < 0. ? vec4(mix(glow, vec3(1.), .30 + .55*step(e, jag*.45)), 1.) : vec4(0.); vec3 c = ground((floor(C.xy/1.6) + .5)*1.6); float l = max(0., dot(n, normalize(vec3(-.42, -.62, .66)))); c *= mix(1., uV4.z*(.45 + 1.1*l*l), loose);
    float near = open > 0. ? 1. - smoothstep(0., 12. + 2.4*open, e - jag) : 0.; c += glow*floor(near*4.)/4.*.42*min(1., open/8.); c += glow*.10*loose*max(0., -n.z*.3 + abs(n.x)); return vec4(mix(c, vec3(1.), uV4.w), 1.); }
  float z = C.z - 2.; vec3 t = textureLod(uPa, vec2(C.x/900. + B.w*.37, C.y/500. + B.w*.21), .6).rgb; float l = .30 + .9*max(0., dot(n, normalize(vec3(-.42, -.72, .30)))); t *= vec3(.95, .78, .66)*l*uV1.x*mix(1.1, uV4.z*.9, loose)*(1. - .35*z); return vec4(mix(t + glow*.12*loose*(1. - z), vec3(1.), uV4.w), 1.);
}`;

export async function rubble(S, { order = 1.1, seed = 5, hit = [0, 0] } = {}) {
  const L = slabs(seed).flatMap((q, n) => {
    const V = q.V.map((v) => [v[0] + hit[0], v[1] + hit[1]]),
      c = [q.c[0] + hit[0], q.c[1] + hit[1]],
      big = Math.sqrt(
        Math.abs(
          V.reduce((a, v, i) => {
            const w = V[(i + 1) % V.length];
            return a + v[0] * w[1] - w[0] * v[1];
          }, 0),
        ) / 2,
      ),
      thick = 24 + 0.28 * Math.min(300, big);
    return V.flatMap((v, i) => {
      const w = V[(i + 1) % V.length],
        len = Math.hypot(w[0] - v[0], w[1] - v[1]);
      if (len < 0.5) return [];
      const h = Math.abs((w[0] - v[0]) * (c[1] - v[1]) - (w[1] - v[1]) * (c[0] - v[0])) / len;
      return [0, 1].map((side) => [
        [...v, ...w],
        [...c, side, n],
        [h, thick, len, 0],
      ]);
    });
  });
  const t = await soil(S),
    A = table(S, L.length, 3),
    p = swarm(S, { n: L.length, seg: 1, lib: LIB, piece: PIECE, shade: SHADE, texs: [t, A.tex], order, vis: false });
  L.forEach((q, i) => q.forEach((v, r) => A.data.set(v, (r * L.length + i) * 4)));
  A.put();
  return {
    p,
    show(o) {
      p.vis = !!o && (o.age ?? -1) < 1.6;
      if (!p.vis) return;
      const { at, z, seen = 1, wide = 900, hole = {} } = o,
        [hx, hy] = hole.at || at;
      Object.assign(p, { x: at[0], y: at[1], z });
      p.v0 = [hx - at[0], hy - at[1], hole.r || 300, hole.deep || 0];
      p.v1 = [seen, wide, hole.ran || 0, hole.seed || 3];
      p.v2 = [1, 0, 0, 0];
      p.v3 = [o.age ?? -1, o.flown || 0, o.open || 0, o.ran || 0];
      p.v4 = [hit[0], hit[1], o.bright ?? 1, o.white || 0];
    },
  };
}
