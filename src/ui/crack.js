import { swarm } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { WW, WH, MIDDLE, FACE } from './wall.js';

export const GW = 427,
  GH = 240,
  GK = 3;

export function glass(
  S,
  { x, y, seed = 1, rays = 13, rings = [15, 38, 74, 118, 172], wide = 0.085, bend = 0.95, sides = 0.3, knots = 4.5 },
) {
  let q = seed;
  const r = () => {
      q = (q * 16807) % 2147483647;
      return q / 2147483647;
    },
    seg = [],
    R = [];
  for (let i = 0; i < 9; i++) r();
  for (let i = 0; i < rays; i++) {
    let a = ((i + 0.35 + 0.5 * r()) / rays) * 2 * Math.PI,
      X = x,
      Y = y,
      d = 0;
    const a0 = a,
      P = [[X, Y, 0]];
    while (X > -12 && Y > -12 && X < GW + 12 && Y < GH + 12) {
      const l = 5 + 8 * r();
      a = a0 + (a - a0) * 0.6 + (r() - 0.5) * bend;
      X += Math.cos(a) * l;
      Y += Math.sin(a) * l;
      d += l;
      P.push([X, Y, d]);
    }
    R.push(P);
  }
  const born = (d) => Math.pow(d / 262, 0.92) * 0.93,
    line = (a, b, ta, tb) => seg.push([a[0], a[1], b[0], b[1], ta, tb]),
    at = (P, d) => P.reduce((o, p) => (Math.abs(p[2] - d) < Math.abs(o[2] - d) ? p : o));
  R.forEach((P, i) => {
    const late = 0.05 * r();
    for (let k = 1; k < P.length; k++) {
      line(P[k - 1], P[k], born(P[k - 1][2]) + late, born(P[k][2]) + late);
      if (k > 1 && r() < sides) {
        let a = Math.atan2(P[k][1] - P[k - 1][1], P[k][0] - P[k - 1][0]) + (r() < 0.5 ? -1 : 1) * (0.5 + 0.6 * r()),
          [X, Y] = P[k],
          t = born(P[k][2]) + 0.05;
        for (let n = 0; n < 2 + 3 * r(); n++) {
          const l = 4 + 6 * r(),
            Z = [X + Math.cos(a) * l, Y + Math.sin(a) * l];
          line([X, Y], Z, t, t + 0.05);
          [X, Y] = Z;
          t += 0.05;
          a += (r() - 0.5) * 0.9;
        }
      }
    }
  });
  for (const d of rings)
    for (let i = 0; i < rays; i++) {
      const A = at(R[i], d * (0.86 + 0.28 * r())),
        B = at(R[(i + 1) % rays], d * (0.86 + 0.28 * r()));
      if (A[2] < d * 0.6 || B[2] < d * 0.6) continue;
      let p = A,
        t = born(Math.max(A[2], B[2])) + 0.03 + 0.05 * r();
      const n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 9));
      for (let k = 1; k <= n; k++) {
        const u = k / n,
          j = k < n ? knots : 0,
          Z = [A[0] + (B[0] - A[0]) * u + (r() - 0.5) * j, A[1] + (B[1] - A[1]) * u + (r() - 0.5) * j];
        line(p, Z, t, t + 0.012);
        p = Z;
        t += 0.012;
      }
    }
  const F = new Float32Array(GW * GH).fill(9);
  for (const [ax, ay, bx, by, ta, tb] of seg) {
    const m = 11,
      dx = bx - ax,
      dy = by - ay,
      L = dx * dx + dy * dy + 1e-6;
    for (let Y = Math.max(0, Math.floor(Math.min(ay, by) - m)); Y < Math.min(GH, Math.max(ay, by) + m); Y++)
      for (let X = Math.max(0, Math.floor(Math.min(ax, bx) - m)); X < Math.min(GW, Math.max(ax, bx) + m); X++) {
        const u = Math.max(0, Math.min(1, ((X + 0.5 - ax) * dx + (Y + 0.5 - ay) * dy) / L)),
          d = Math.hypot(X + 0.5 - ax - dx * u, Y + 0.5 - ay - dy * u),
          v = ta + (tb - ta) * u + Math.max(0, d - 0.55) * wide * (1 + 0.5 * u);
        if (v < F[Y * GW + X]) F[Y * GW + X] = v;
      }
  }

  const id = new Int16Array(GW * GH).fill(-1),
    M = [];
  for (let s = 0; s < id.length; s++)
    if (id[s] < 0 && F[s] > 1) {
      const st = [s],
        n = M.length;
      let sx = 0,
        sy = 0,
        c = 0;
      id[s] = n;
      while (st.length) {
        const p = st.pop(),
          X = p % GW,
          Y = (p / GW) | 0;
        sx += X;
        sy += Y;
        c++;
        for (const [nx, ny] of [
          [X + 1, Y],
          [X - 1, Y],
          [X, Y + 1],
          [X, Y - 1],
        ])
          if (nx >= 0 && ny >= 0 && nx < GW && ny < GH) {
            const o = ny * GW + nx;
            if (id[o] < 0 && F[o] > 1) {
              id[o] = n;
              st.push(o);
            }
          }
      }
      M.push([sx / c, sy / c, c]);
    }
  const px = new Uint8Array(GW * GH * 4),
    run = [];
  for (let i = 0; i < F.length; i++) {
    const v = Math.max(0, Math.min(65535, Math.round((F[i] / 2) * 65535)));
    px.set([v >> 8, v & 255, Math.max(0, Math.min(255, id[i] + 1)), 255], i * 4);
  }
  for (let Y = 0; Y < GH; Y++)
    for (let X = 0; X < GW;) {
      const n = id[Y * GW + X];
      let e = X + 1;
      while (e < GW && id[Y * GW + e] === n) e++;
      if (n >= 0) run.push([X, e, Y, n]);
      X = e;
    }
  return { tex: S.data(GW, GH, px), px, run, mid: M };
}

export const CRACKED =
  DITHER +
  `
float opens(ivec2 c){ if(c.x < 0 || c.y < 0 || c.x > ${GW - 1} || c.y > ${GH - 1}) return 9.; vec4 v = texelFetch(uPa, c, 0)*255.; return (v.r*256. + v.g)/65535.*2.; }
vec3 behind(vec2 w, vec2 g){
  vec2 d = (w - (uV1.zw + .5)*${GK}.)/vec2(560., 420.); float n = vn(w*.011 + vec2(uV1.y*.5, -uV1.y*.3))*.6 + vn(w*.03 - vec2(0., uV1.y*.9))*.4, L = uV1.x*(.30 + .95*n)/(1. + dot(d, d)*1.6); vec3 c = vec3(.34, .007, .005)*L;
  vec2 s = floor((w - uV2.xy)/uV2.z + vec2(${MIDDLE[0]}., ${MIDDLE[1]}.)); if(s.x >= 1. && s.y >= 1. && s.x < ${WW - 1}. && s.y < ${WH - 1}.){
    ivec2 q = ivec2(s) + ivec2(0, ${FACE.grin * WH}); vec4 t = texelFetch(uPb, q, 0); vec2 G = vec2(texelFetch(uPb, q + ivec2(1, 0), 0).g - texelFetch(uPb, q - ivec2(1, 0), 0).g, texelFetch(uPb, q + ivec2(0, 1), 0).g - texelFetch(uPb, q - ivec2(0, 1), 0).g)*6.; vec3 v = normalize(vec3(-G, 1.));
    float k = (.10 + 1.5*pow(max(dot(v, normalize(vec3(-.42, -.62, .60))), 0.), 1.7))*t.b, u = max(dot(v, normalize(vec3(.08, .82, .40))), 0.)*t.b; if(t.r > .5 || t.g > .22) c = (t.r > .5 ? vec3(.30, .110, .080)*k + vec3(.26, .009, .005)*u : vec3(.004, .001, .001)*(.3 + k) + vec3(.010, 0., 0.)*u)*uV2.w*(.55 + .6*n); }
  float m = max(c.r, .001); return c*(steps(m, 9., g)/m);
}
vec3 draw(vec2 p){
  vec2 w = (p*vec2(1280., 720.) - vec2(640., 360.))/uV0.z + uV0.xy, g = floor(w/${GK}.); ivec2 c = ivec2(g); float t = opens(c), k = uV0.w; vec3 o = img(p);
  if(t <= k) return behind(w, g); if(k <= 0.) return o;
  float l = 0., f = 0.; for(int i = -3; i < 4; i++) for(int j = -3; j < 4; j++){ if(i == 0 && j == 0) continue; if(opens(c + ivec2(i, j)) <= k){ float r = length(vec2(i, j)); l += 1./(r*r*r); if(r < 1.2) f = max(f, (i < 0 || j < 0) ? 1. : .45); } }
  o += vec3(.62, .012, .008)*uV1.x*steps(min(l*.30, 1.), 6., g); return f > 0. ? mix(o, vec3(.74, .085, .055)*(.22 + .78*f)*min(uV1.x*1.6, 1.), .88) : o;
}`;

const SHARD = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i); vec4 r = floor(texelFetch(uPb, ivec2((k & 255)*2, k >> 8), 0)*255. + .5), s = floor(texelFetch(uPb, ivec2((k & 255)*2 + 1, k >> 8), 0)*255. + .5); float x0 = r.x + r.y*256., x1 = r.z + r.w*256., y = s.x, n = s.y; vec4 m = floor(texelFetch(uPc, ivec2(int(n), 0), 0)*255. + .5); vec2 M = vec2(m.x + 256.*m.y, m.z)*${GK}.;
  vec2 o = vec2(mix(x0, x1, a.x), y + a.y*.5 + .5)*${GK}.; float t = uV2.x > 0. ? uV2.x : uT - uV0.x, h = h12(vec2(n, 3.)), h2 = h12(vec2(n, 7.)), h3 = h12(vec2(n, 11.)); vec2 d = M - uV1.xy; float l = length(d); vec3 v = vec3(d/max(l, 30.)*(260. + 420.*h)*uV1.z, (520. + 1500.*h2*h2)*uV1.z)*(1. + .8*exp(-l/160.));
  float e = 1. - exp(-t*2.6); vec3 T = v*(e/2.6 + .25*t); T.y += 420.*t*t*h3; vec3 ax = normalize(vec3(h - .5, h2 - .5, .35*(h3 - .5))); float w = (2.2 + 5.*h3)*(e/2.6 + .35*t), c = cos(w), q = sin(w), z = 1. - c; vec3 u = vec3(o - M, 0.);
  P = vec3(M, 0.) + u*c + cross(ax, u)*q + ax*dot(ax, u)*z + T; N = vec3(0., 0., 1.)*c + cross(ax, vec3(0., 0., 1.))*q + ax*ax.z*z; vec2 b = vec2(a.x < .5 ? 0. : 1., 0.); C = vec4((o - uV0.yz)*uV0.w/vec2(1280., 720.) + .5, x1 - x0, 1.);
}`;
const PIECE = `
vec4 shade(){
  vec2 u = C.xy; vec3 c = u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1. ? vec3(0.) : textureLod(uPa, vec2(u.x, 1. - u.y), 0.).rgb; vec3 n = normalize(N); if(n.z < 0.) n = -n; float g = pow(max(dot(n, normalize(vec3(-.35, -.55, .76))), 0.), 26.), e = min(a.x, 1. - a.x)*C.z;
  c = pow(max(c, 0.), vec3(.4545))*(.55 + .45*n.z) + vec3(.020, .012, .016) + vec3(1., .30, .24)*g*.55*uV1.w; if(e < .9) c += vec3(.85, .10, .07)*uV1.w; return vec4(c, 1.);
}`;

export function pieces(S, G, was, o = {}) {
  const rows = Math.ceil(G.run.length / 256),
    a = new Uint8Array(512 * rows * 4),
    m = new Uint8Array(256 * 4);
  G.run.forEach(([x, e, y, n], i) => {
    const j = ((i >> 8) * 512 + (i & 255) * 2) * 4;
    a.set([x & 255, x >> 8, e & 255, e >> 8, y, n, 0, 255], j);
  });
  G.mid
    .slice(0, 256)
    .forEach(([x, y], i) => m.set([Math.round(x) & 255, Math.round(x) >> 8, Math.round(y), 255], i * 4));
  const p = swarm(S, {
    n: G.run.length,
    piece: SHARD,
    shade: PIECE,
    texs: [was, S.data(512, rows, a), S.data(256, 1, m)],
    vis: false,
    ...o,
  });
  p.set = (t0, cam, at, much, light, now = t0) => {
    p.vis = true;
    p.v0 = [t0, ...cam];
    p.v1 = [...at, much, light];
    p.v2 = [now - t0, 0, 0, 0];
  };
  return p;
}
