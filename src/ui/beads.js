import { swarm, table } from '../engine/swarm.js';

const AT = `
vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }`;
const PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y)*(1.02 + uV4.w); P = A.xyz + T(k, 3).xyz*uV0.x + vec3(q*A.w, 0.); C = vec4(q, 0., 1.);
}`;
const SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Q = T(k, 1), B = T(k, 2); vec2 p = C.xy; float r = length(p), px = fwidth(p.x); if(r > 1. + uV4.w) return vec4(0.); if(r > 1.) return vec4(uV4.rgb*B.y, 1.);
  vec3 n = vec3(p, sqrt(max(1. - r*r, 0.))), m = normalize(n - cross(T(k, 4).xyz*uV0.x, n)), d = rot(vec4(-Q.xyz, Q.w), m), up = uV3.xyz; float l = length(d.xy), th = acos(clamp(d.z, -1., 1.))/3.14159265; th = th < .26*B.x ? th/B.x : mix(.26, 1., (th - .26*B.x)/(1. - .26*B.x));
  vec4 t = textureLod(uPa, .5 + .5*min(th, .985)*(l > 1e-4 ? d.xy/l : vec2(0.)), max(0., log2(81.5*px/max(n.z, .22)))); vec3 S = A.xyz + T(k, 3).xyz*uV0.x + n*A.w, V = normalize(S - uEye), f = normalize(n + .075*(vec3(vn(d.xy*17. + d.z*5.), vn(d.yz*17. + 9.), .5) - .5));
  const vec3 L = vec3(-.381, -.622, .684); vec3 a = pow(t.rgb, vec3(2.2)), o = a*(.17 + .92*pow(max(dot(n, L)*.8 + .2, 0.), 1.25)), c = uV1.xyz - S; float e = length(c); c /= e; o += a*uV2.rgb*uV1.w*.42*max(dot(n, c) + .12, 0.);
  vec3 h = normalize(L - V); float g = max(dot(f, h), 0.); o += vec3(1., .98, .95)*(.11*pow(g, 9.) + .24*pow(g, 48.) + .55*pow(max(dot(normalize(n + (f - n)*.35), h), 0.), 420.))*t.a;
  vec3 R = reflect(V, normalize(n + (f - n)*.25)); if(R.z < -.02){ vec2 w = (S.xy + R.xy*((uV1.z - S.z)/R.z) - uV1.xy)/uV0.yz; o += uV2.rgb*uV1.w*.62*smoothstep(1.22, .85, max(abs(w.x), abs(w.y)))*t.a; }
  float q = 1. - n.z, s = dot(n, up); o += q*q*q*mix(vec3(.30, .235, .15), vec3(.020, .026, .036), smoothstep(-.35, .25, s))*t.a; o *= mix(.30, 1., smoothstep(-1., .10, s))*(1. - .55*exp(-(1. - r)*A.w/1.3)); o *= mix(1., smoothstep(.27, .66, r), B.z);
  return vec4(pow(min(o, vec3(1.)), vec3(.4545))*B.y, 1.);
}`;

export async function beads(S, { n = 120, order = 20.45, rim = [0.8, 0.74, 0.64], cut = 0.024 } = {}) {
  const skin = await S.image('assets/desk/bead.png'),
    A = table(S, n, 5),
    p = swarm(S, { n, seg: 1, lib: AT, piece: PIECE, shade: SHADE, texs: [skin, A.tex], order, vis: false });
  let many = 0,
    V = [];
  return {
    p,
    set(L, { set = [640, 40, 330, 120, 92], glow = 1, colour = [0.84, 0.93, 1], up = [0, -0.883, 0.469] } = {}) {
      if (L.length > n) throw new Error(`beads: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.r]);
        row(i, 1, q.q);
        row(i, 2, [q.cap ?? 1, q.light ?? 1, q.behind || 0, 0]);
        if (q.to) row(i, 3, q.to);
        if (q.spin) row(i, 4, q.spin);
      });
      A.put();
      V = [
        [set[3], set[4], 0],
        [set[0], set[1], set[2], glow],
        [...colour, 0],
        [...up, 0],
      ];
    },
    shut(u) {
      p.vis = many > 0;
      if (many) [p.v0, p.v1, p.v2, p.v3, p.v4] = [[u, ...V[0]], V[1], V[2], V[3], [...rim, cut]];
    },
  };
}
