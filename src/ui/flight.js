import { swarm, table } from '../engine/swarm.js';
import { NEON, SEAT } from './trident.js';

export const BOW = `
const vec3 NEON[7] = vec3[7](${NEON.map((c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`).join(', ')});
vec3 bow(float h){ h = fract(h)*7.; int i = int(h); return mix(NEON[i], NEON[(i + 1) % 7], smoothstep(.15, .85, h - float(i))); }
float pn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); float a = mod(i.x, per), b = mod(i.x + 1., per); return mix(mix(h12(vec2(a, i.y)), h12(vec2(b, i.y)), f.x), mix(h12(vec2(a, i.y + 1.)), h12(vec2(b, i.y + 1.)), f.x), f.y); }`;

const ROUND = `
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec3 at(float k, float u){ float x = mix(uV2.x, uV2.y, u), fine = step(1.5, k), r = mix(uV2.z, uV2.w, pow(u, 1.25))*(1. + .34*fine), w = uV3.y + k*3.14159265 + fine*1.5708 + uV3.x*(uV2.x - x)*(1. + .22*fine); return uV0.xyz + uV0.w*rot(uV1, vec3(x - ${SEAT.toFixed(2)}, r*cos(w), r*sin(w))); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float u = a.x*min(uV4.z, 1.), e = .004; vec3 p = at(i, u), t = at(i, min(u + e, 1.)) - at(i, max(u - e, 0.)), v = uEye - p, s = normalize(cross(t, v) + vec3(1e-5)); float w = min(mix(uV3.z, uV3.w, u)*uV0.w, length(v)*.0042)*(i > 1.5 ? .42 : 1.);   P = p + s*a.y*w*6.; N = vec3(length(v), length(cross(normalize(t + vec3(1e-5)), normalize(v))), 0.); C = vec4(a.y*6., u, i, uV4.z > 0. ? 1. : 0.);
}`,
  STRAND = `
vec4 shade(){ float v = abs(C.x), u = C.y, k = C.z, fine = step(1.5, k), run = fract(u*2.6 - uV4.y + k*.37), bead = pow(max(1. - run, 0.), 5.), l = 1.35*exp(-v*v*1.5) + .40*exp(-v*.8) - .40*exp(-4.8), ends = smoothstep(0., .035, u)*(1. - smoothstep(.55, 1., u))*(uV4.z < 1. ? smoothstep(uV4.z, uV4.z - .06, u) : 1.); vec3 c = bow(.93 - u*.95 + k*.5 - uV4.y*.12);
  return vec4(mix(c, vec3(1.), clamp(smoothstep(.95, .25, v)*(.42 + .7*bead), 0., 1.))*l*(.75 + 1.3*bead)*uV4.x*ends*smoothstep(.22, .85, N.y)*smoothstep(uV4.w*.45, uV4.w, N.x)*(1. - .35*fine), 0.); }`;

export function strands(S, { order = 45.35, seg = 260 } = {}) {
  const p = swarm(S, {
    n: 4,
    seg,
    lib: '',
    piece: ROUND,
    shade: BOW + STRAND,
    blend: 'add',
    order,
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    vis: false,
  });
  return {
    p,
    show(b) {
      p.vis = !!b && (b.on ?? 1) > 0;
      if (!p.vis) return;
      const { from = 178, to = -330, r = [9, 74], turns = 5, w = [0.8, 2.4] } = b;
      Object.assign(p, {
        v0: [...b.at, b.s],
        v1: b.q,
        v2: [from, to, ...r],
        v3: [(2 * Math.PI * turns) / (from - to), b.spin || 0, ...w],
        v4: [b.lit ?? 1, b.run || 0, b.on ?? 1, b.near ?? 110],
      });
    },
  };
}

const LIB = '#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)\n',
  RING = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 M = T(k, 0), D = T(k, 1); P = N = vec3(0.); C = vec4(0.); if(M.w <= 0. || T(k, 2).x <= 0.) return; vec3 z = normalize(D.xyz), x = normalize(abs(z.y) > .95 ? cross(z, vec3(1., 0., 0.)) : cross(vec3(0., 1., 0.), z)), y = cross(z, x); float w = a.x*6.2831853; P = M.xyz + (x*cos(w) + y*sin(w))*max(M.w + a.y*D.w, 0.); N = vec3(length(uEye - P), 0., 0.); C = vec4(a.x, a.y, float(k), 1.);
}`,
  RINGED = `
vec4 shade(){
  int k = int(C.z + .5); vec4 A = T(k, 2), K = T(k, 3); float v = C.y, u = C.x, n = .50*pn(vec2(u*22., v*1.1 + A.w), 22.) + .30*pn(vec2(u*58., v*2.3 + A.w*1.7), 58.) + .20*pn(vec2(u*140., v*5. - A.w), 140.), far = v - .46;
  float line = exp(-far*far*900.) + .30*exp(-abs(far)*16.), cloud = smoothstep(-1., .10, v)*smoothstep(.62, .40, v)*smoothstep(.34, .80, n + .22*v); vec3 c = mix(bow(A.z + .42 - v*.62), K.rgb, K.w), d = mix(bow(A.z + u*2.), K.rgb, K.w);
  return vec4((mix(c, vec3(1.), .30 + .5*smoothstep(.55, .95, n))*cloud*A.y*.85 + mix(d, vec3(1.), .62*line)*line*(.45 + .9*n))*A.x*smoothstep(20., 150., N.x)*(uV0.w > 0. ? mix(uV1.x, 1., smoothstep(uV0.w*.7, uV0.w*1.5, length(cross(normalize(P - uEye), uV0.xyz - uEye)))) : 1.), 0.);
}`;

export function booms(S, { n = 28, order = 45.3, near = false } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, {
      n,
      seg: 128,
      lib: LIB,
      piece: RING,
      shade: BOW + RINGED,
      texs: [null, A.tex],
      blend: 'add',
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
      fresh: near,
    });
  let many = 0;
  return {
    p,
    set(L, free = null, keep = 0) {
      p.v0 = free || [0, 0, 0, 0];
      p.v1 = [keep, 0, 0, 0];
      if (L.length > n) throw new Error(`booms: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      L.forEach((q, i) =>
        [
          [...q.at, q.r],
          [...q.out, q.w],
          [q.lit ?? 1, q.mist ?? 1, q.hue || 0, (q.seed || 0) % 53],
          [...(q.c || [1, 1, 1]), q.own || 0],
        ].forEach((v, r) => A.data.set(v, (r * n + i) * 4)),
      );
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const WARP = `
vec3 draw(vec2 p){
  vec2 k = vec2(1.7778, 1.), d = (p - uV0.xy)*k; float r = length(d), m = 1. - uV0.z*(1. - smoothstep(0., .92, r)), e = smoothstep(.18, 1.05, r); vec2 q = uV0.xy + d*m/k, to = (uV0.xy - q)*uV0.w*e; float j = h12(gl_FragCoord.xy + 7.)*.125; vec3 o = vec3(0.);
  for(int i = 0; i < 8; i++){ float u = float(i)/8. + j; vec2 a = q + to*u, s = (a - uV0.xy)*uV1.x*e; o += vec3(img(clamp(a + s, .001, .999)).r, img(clamp(a, .001, .999)).g, img(clamp(a - s, .001, .999)).b); } return o/8.;
}`;
