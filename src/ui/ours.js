import { swarm, table } from '../engine/swarm.js';

const LIB = 'vec4 T(int r){ return texelFetch(uPb, ivec2(0, r), 0); }',
  PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec4 A = T(0), B = T(1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(B.x <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y)*(B.xy + 60.); P = A.xyz + vec3(q, 0.); C = vec4(q, 0., 1.); }`,
  SEEN = `

vec2 dent(int side, float u, int n){ vec2 o = vec2(0.); for(int i = 0; i < n; i++){ vec4 D = T(2 + i); if(int(D.x + .5) != side) continue; float d = (u - D.y)/D.w; if(abs(d) >= 1.) continue; o += vec2(D.z*(1. - abs(d)), -sign(d)*D.z/D.w); } return o; }
vec4 shade(){
  vec4 A = T(0), B = T(1); float d = A.w; int n = int(B.w + .5); vec2 p = (floor(C.xy/d) + .5)*d; vec2 t = dent(0, p.x, n), r = dent(1, p.y, n), b = dent(2, p.x, n), l = dent(3, p.y, n);
  float e = min(min((p.y + B.y - t.x)/sqrt(1. + t.y*t.y), (B.y - b.x - p.y)/sqrt(1. + b.y*b.y)), min((p.x + B.x - l.x)/sqrt(1. + l.y*l.y), (B.x - r.x - p.x)/sqrt(1. + r.y*r.y))); if(e < 0.) return vec4(0.); if(e < B.z*d) return vec4(uV1.rgb, 1.); vec3 c = vec3(0.);
  for(int i = 0; i < int(uV2.x + .5); i++){ vec4 W = T(int(uV2.y + .5) + 2*i), K = T(int(uV2.y + .5) + 2*i + 1); float x = (p.x - W.x)/(W.z - W.x); if(x < 0. || x > 1.) continue; float y = mix(W.y, W.w, x) + K.x*4.*x*(1. - x), m = ((W.w - W.y) + K.x*4.*(1. - 2.*x))/(W.z - W.x); if(abs(p.y - y)/sqrt(1. + m*m) < d*1.05){ float r = fract(x*1.6 - uV2.z*1.1 + float(i)*.37), g = smoothstep(.80, .97, r)*step(r, .985); c = max(c, K.yzw*(.40 + .30*step(.5, fract((p.x + p.y)/(d*8.)))) + g*uV2.w*mix(K.yzw, vec3(1.), .6)); } }
  return vec4(min(c, vec3(1.)), 1.);
}`;

export function ours(S, { order = 10.07, most = 24, wires = 8 } = {}) {
  const A = table(S, 1, 2 + most + 2 * wires),
    p = swarm(S, { n: 1, seg: 1, lib: LIB, piece: PLACE, shade: SEEN, texs: [null, A.tex], order, vis: false });
  let on = false,
    inn = [0, 0, 0, 0];
  return {
    p,
    set(q) {
      A.data.fill(0);
      on = !!q && q.w > 0;
      if (on) {
        const D = (q.dents || []).filter((d) => Math.abs(d[2]) > 0.2).slice(0, most);
        A.data.set([q.x, q.y, q.z, q.dot ?? 1.5, q.w, q.h, q.line ?? 4, D.length], 0);
        D.forEach((d, i) => A.data.set(d, 8 + 4 * i));
        const L = q.wires || [];
        L.forEach((w, i) => A.data.set([...w.a, ...w.b, w.sag || 0, ...w.c], 4 * (2 + most + 2 * i)));
        inn = [L.length, 2 + most, q.time || 0, q.runs ?? 0];
      }
      A.put();
    },
    show({ colour = [1, 1, 1] } = {}) {
      p.vis = on;
      p.v1 = [...colour, 0];
      p.v2 = inn;
    },
  };
}

export const pushed = (dents, side, u) =>
  dents.reduce(
    (o, [k, at, deep, wide]) => (k === side && Math.abs(u - at) < wide ? o + deep * (1 - Math.abs(u - at) / wide) : o),
    0,
  );
