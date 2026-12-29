import { swarm, table } from '../engine/swarm.js';

const HALF = [0, 0.44, 0.66, 0.96];

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 3), E = T(k, 4); P = vec3(0.); N = vec3(0.); C = vec4(0.); if(A.w <= 0. || D.y <= D.x) return;
  vec3 d = B.xyz - A.xyz; float l = length(d) + 1e-4, z = mix(D.x, D.y, a.x); vec3 t = d/l, c = A.xyz + d*z, s = normalize(cross(t, uEye - c) + vec3(1e-5, 0., 0.)); float px = length(uEye - c)/(uV0.x > 0. ? uV0.x : 1559.3), w = B.w*px*(1. + .4*clamp(D.z - 1.2, 0., 1.)), m = w + 1.7*px; P = c + s*a.y*m; N = vec3(mix(E.x, E.y, z), E.z, 0.); C = vec4(w, a.y*m, px, 1. - mix(T(k, 2).w, D.w, a.x));
}`,
  COMMON = `
float cover(float w){ return smoothstep(w + .5*C.z, w - .5*C.z, abs(C.y)); }`,
  UNDER =
    COMMON +
    `
vec4 shade(){ return vec4(mix(vec3(1.), vec3(.05, 0., .08), .52*C.w*cover(C.x + .9*C.z)), 1.); }`,
  OVER =
    COMMON +
    `
vec4 shade(){ int k = int(id + .5); vec3 c = T(k, 2).rgb; float lit = T(k, 3).z, u = N.x, g = vn(vec2(u*1.3 + N.y*17.3, N.y*3.1 + uT*.5)), b = smoothstep(.60, .92, vn(vec2(u*3.1 + N.y*31.7, N.y + uT*1.7))), more = clamp(lit - 1.1, 0., 1.);
  return vec4(min(mix(c, vec3(1.), max(.7*b, more))*(min(lit, 1.15)*(.52 + .40*g + .40*b) + .55*more), vec3(1.))*cover(C.x)*C.w, 0.); }`;

export function silk(S, { n = 900, order = 12 } = {}) {
  const A = table(S, n, 5),
    o = { n, seg: 1, lib: LIB, piece: PIECE, texs: [null, A.tex], vis: false },
    p = swarm(S, { ...o, shade: UNDER, order, blend: 'min' }),
    q = swarm(S, { ...o, shade: OVER, order: order + 0.001, blend: 'add' });
  let many = 0;
  return {
    p,
    q,
    set(L) {
      if (L.length > n) throw new Error(`silk: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((k, i) => {
        const long = Math.hypot(k.b[0] - k.a[0], k.b[1] - k.a[1], k.b[2] - k.a[2]) / 100;
        row(i, 0, [...k.a, 1]);
        row(i, 1, [...k.b, k.fine ?? HALF[k.w ?? 1]]);
        row(i, 2, [...(k.c || [1, 1, 1]), k.gone?.[0] ?? 0]);
        row(i, 3, [k.from ?? 0, k.to ?? 1, k.lit ?? 1, k.gone?.[1] ?? 0]);
        row(i, 4, [...(k.u || [0, long]), (k.seed ?? i * 0.37) % 61, 0]);
      });
      A.put();
    },
    show(f = 0) {
      p.vis = q.vis = many > 0;
      p.v0 = q.v0 = [f, 0, 0, 0];
    },
  };
}
