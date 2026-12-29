import { swarm, table } from '../engine/swarm.js';

const AT = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';
const PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), U = T(k, 2), W = T(k, 3), M = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(dot(U.xyz, U.xyz) <= 0.) return;
  P = A.xyz + M.xyz*uV0.x + U.xyz*(a.x*2. - 1.) + W.xyz*a.y; N = normalize(cross(U.xyz, W.xyz)); C = vec4(a.x*2. - 1., a.y, 0., 1.);
}`;

const SEEN = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), R = T(k, 1), U = T(k, 2), W = T(k, 3), M = T(k, 4), F = T(k, 5); vec2 z = vec2(textureSize(uPa, 0)), h = R.zw*.5, q = C.xy, o = R.xy + h + q*h; if(o.x < R.x || o.y < R.y || o.x >= R.x + R.z || o.y >= R.y + R.w) return vec4(0.);
  vec4 t = texture(uPa, o/z); if(t.a < .5) return vec4(0.); if(M.w > 0. && vn(floor(q*h)*.09 + id*7.) < M.w) return vec4(0.); vec3 c = t.rgb/max(t.a, .5), e = normalize(uEye - P), n = normalize(N); bool rear = dot(n, e) < 0.; if(rear) n = -n;
  float w = W.w, d = min(h.x - abs(q.x*h.x), h.y - abs(q.y*h.y)); bool rim = w > .3 && min(min(texture(uPa, (o + vec2(w, 0.))/z).a, texture(uPa, (o - vec2(w, 0.))/z).a), min(texture(uPa, (o + vec2(0., w))/z).a, texture(uPa, (o - vec2(0., w))/z).a)) < .5; if(rim) return vec4(uV2.rgb*A.w, 1.);
  if(rear && U.w > .5){ float r = smoothstep(.52, .70, vn(q*h*.035 + 3.) *.6 + vn(q*h*.12)*.4 + .25*exp(-d/26.)); c = mix(vec3(.060, .058, .062)*(1. + .5*vn(q*h*.3)), vec3(.32, .135, .055)*(.5 + .9*vn(q*h*.22)), r); } else if(rear && U.w > -.5) c *= .55;
  c = mix(c, vec3(dot(c, vec3(.3, .6, .1))), F.w); vec3 l = normalize(uV1.xyz - P), m = normalize(l + e); float g = pow(max(dot(n, m), 0.), 60.); c = c*A.w*(.62 + .38*max(dot(n, e), 0.)) + vec3(1., .98, .94)*g*F.z*uV1.w*(.75 + .25*vn(q*h*.05));
  if(F.x > 0.){ float b = F.x*1.5 - min(d/h.y, 1.)*1.15 + .75*(vn(q*h*.045 + 9.) - .5) + .30*(vn(q*h*.16) - .5), k0 = smoothstep(.06, .34, b), k1 = smoothstep(.26, .62, b); c = mix(c, c*vec3(.66, .43, .22), k0); c = mix(c, vec3(.035, .028, .026)*(1. + vn(q*h*.4)), k1*.96); }
  if(F.y > 0.) c = mix(c, uV3.rgb, F.y*clamp(exp(-d/9.)*(.75 + .5*vn(vec2(q.x*7. + q.y*5., uT*17.))), 0., 1.)); return vec4(min(c, vec3(1.)), 1.);
}`;

export async function cards(
  S,
  { n = 128, order = 10.02, file, names, edge = [0.8, 0.74, 0.64], fire = [1, 0.62, 0.2] },
) {
  const sheet = await S.image(file, true),
    A = table(S, n, 6),
    p = swarm(S, { n, seg: 1, lib: AT, piece: PLACE, shade: SEEN, texs: [sheet, A.tex], order, vis: false });
  let many = 0,
    lamp = [320, 0, 1400, 0.5];
  return {
    p,
    set(L, light) {
      if (L.length > n) throw new Error(`cards: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      if (light) lamp = light;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.p, q.light ?? 0.95]);
        row(i, 1, names[q.k]);
        row(i, 2, [...q.u, q.back || 0]);
        row(i, 3, [...q.v, q.rim || 0]);
        row(i, 4, [...(q.to || [0, 0, 0]), q.gone || 0]);
        row(i, 5, [q.soot || 0, q.fire || 0, q.gleam || 0, q.grey || 0]);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
      p.v1 = lamp;
      p.v2 = [...edge, 0];
      p.v3 = [...fire, 0];
    },
  };
}

export const V = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: (a) => {
    const l = Math.hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mix: (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
};

export const hang = (into, left) => [
  -Math.sin(left),
  Math.cos(left) * Math.cos(into),
  -Math.cos(left) * Math.sin(into),
];

export const link = (a, b, eye, size, s, long = 1) => {
  const d = V.unit(V.add(b, a, -1)),
    m = V.mix(a, b, 0.5),
    w = V.unit(V.cross(d, V.add(eye, m, -1)));
  return { p: m, u: V.mul(w, (size[0] * s) / 2), v: V.mul(d, (size[1] * s * long) / 2) };
};
