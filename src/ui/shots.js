import { swarm, table } from '../engine/swarm.js';
import { SHOTS } from '../data/shots.js';

const AT = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';
const FLAT = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1), B = T(k, 2), M = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  vec2 q = vec2(a.x - .5, a.y*.5)*R.zw*A.w*B.yz; float r = B.x + M.w*uV0.x, c = cos(r), s = sin(r); P = A.xyz + M.xyz*uV0.x + vec3(q.x*c - q.y*s, q.x*s + q.y*c, 0.); C = vec4(a.x*R.z, (a.y*.5 + .5)*R.w, 0., 1.);
}`;

const DOTTED = `
vec4 shade(){ if(uV1.z > uV1.x && (P.x < uV1.x || P.y < uV1.y || P.x > uV1.z || P.y > uV1.w)) return vec4(0.); int k = int(id + .5); vec4 R = T(k, 1), B = T(k, 2), G = T(k, 3); vec2 u = floor(C.xy); if(u.x < 0. || u.y < 0. || u.x >= R.z || u.y >= R.w) return vec4(0.); vec4 t = texelFetch(uPa, ivec2(R.xy + u), 0); if(t.a < .5) return vec4(0.); return vec4(mix(t.rgb, G.rgb, B.w)*G.w, 1.); }`;

export async function shots(S, { n = 480, order = 20, clip = [0, 0, 0, 0] } = {}) {
  const sheet = await S.image('assets/fight/shots.png', true),
    A = table(S, n, 5),
    p = swarm(S, { n, seg: 1, lib: AT, piece: FLAT, shade: DOTTED, texs: [sheet, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`shots: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, SHOTS[q.k]);
        row(i, 2, [q.r || 0, q.sx ?? 1, q.sy ?? 1, q.lay || 0]);
        row(i, 3, [...(q.c || [1, 1, 1]), q.bri ?? 1]);
        if (q.to) row(i, 4, q.to);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
      p.v1 = clip;
    },
  };
}

export const edged = (q) =>
  Array.from({ length: 8 }, (_, k) => ({
    ...q,
    x: q.x + q.s * Math.round(Math.cos((k * Math.PI) / 4) * 1.4),
    y: q.y + q.s * Math.round(Math.sin((k * Math.PI) / 4) * 1.4),
    z: q.z - 0.4,
    c: [0.03, 0.02, 0.02],
    lay: 1,
    bri: 1,
  }));

const THIN = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), G = T(k, 2), D = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || G.w <= 0.) return; float u = mix(D.x, D.y, a.x);
  if(B.w > 0.){ float f = u*6.2831853; vec2 e = vec2(cos(f), sin(f)); P = A.xyz + vec3(e*(B.w + a.y*A.w*.5), 0.); C = vec4(u*B.w*6.2831853, a.y, 0., 1.); }
  else { vec3 d = B.xyz - A.xyz; vec2 s = normalize(vec2(-d.y, d.x) + 1e-5); P = A.xyz + d*u + vec3(s*a.y*A.w*.5, 0.); C = vec4(u*length(d), a.y, 0., 1.); }
}`;
const LINED =
  'vec4 shade(){ int k = int(id + .5); vec4 G = T(k, 2), D = T(k, 3); if(D.z > 0. && mod(C.x - D.w, D.z*2.) > D.z) return vec4(0.); return vec4(G.rgb*G.w, 1.); }';

const WARNS = [
  [1, 0.36, 0.048],
  [1, 1, 0],
  [1, 0, 0],
];

export const warned = (s) => WARNS[((Math.floor(s * 60 + 1e-4) % 3) + 3) % 3];

export const coloured = (T) => Math.min(0.68 * T, T - 0.1);
export const ringed = (s, T) => {
  const white = coloured(T);
  return s < white ? { c: warned(s), g: s < 1 / 30 ? 0.12 : 0.55 + 0.35 * (s / white) } : { c: [1, 1, 1], g: 1 };
};

export function lines(S, { n = 64, order = 21 } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, { n, seg: 72, lib: AT, piece: THIN, shade: LINED, texs: [null, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`lines: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w]);
        row(i, 1, q.r ? [0, 0, 0, q.r] : [...q.b, 0]);
        row(i, 2, [...q.c, q.g ?? 1]);
        row(i, 3, [q.from ?? 0, q.to ?? 1, q.dash || 0, q.run || 0]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
