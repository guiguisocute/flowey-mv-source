import { swarm, table } from '../engine/swarm.js';
import { models } from '../data/voxmodels.js';
import { qmul, qx, qz, qrot } from './voxel.js';

const LIB = `
#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec4 cube(int from, ivec3 n, ivec3 g){ int j = from + g.x + n.x*(g.y + n.y*g.z); return floor(texelFetch(uPa, ivec2(j & 2047, j >> 11), 0)*255. + .5); }
`;
const PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return;
  int b = 1 << gl_VertexID; N = vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0)*T(k, 2).xyz; P = A.xyz + T(k, 4).xyz*(uV0.x - .5) + A.w*rot(T(k, 1), N - T(k, 3).xyz); C = vec4(1.);
}`;
const SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Q = T(k, 1), M = T(k, 2), O = T(k, 3), V = T(k, 4), G = T(k, 5); ivec3 n = ivec3(M.xyz + .5); int from = int(M.w + .5); vec3 c = A.xyz + V.xyz*(uV0.x - .5), e = rot(vec4(-Q.xyz, Q.w), uEye - c)/A.w + O.xyz, d = normalize(N - e);

  vec3 r = N/M.xyz - .5, b = abs(r), s = b.x >= b.y && b.x >= b.z ? vec3(sign(r.x), 0., 0.) : b.y >= b.z ? vec3(0., sign(r.y), 0.) : vec3(0., 0., sign(r.z)); if(dot(s, d) <= 0.) discard;
  d = mix(d, vec3(1e-6), lessThan(abs(d), vec3(1e-6))); vec3 i = 1./d, lo = min(-e*i, (M.xyz - e)*i); float t = max(max(lo.x, lo.y), max(lo.z, 0.)); vec3 w = lo.x >= t ? vec3(-sign(d.x), 0., 0.) : lo.y >= t ? vec3(0., -sign(d.y), 0.) : vec3(0., 0., -sign(d.z));
  ivec3 st = ivec3(sign(d)), g = clamp(ivec3(floor(e + d*(t + 1e-3))), ivec3(0), n - 1); vec3 dl = abs(i), m = (vec3(g) + step(vec3(0.), d) - e)*i; vec4 v = vec4(0.); bool got = false, by = false, left = false; float ts = -1., tl = 0.;
  for(int j = 0; j < 260; j++){
    v = cube(from, n, g); if(v.a > 1.5){ got = true; break; } if(v.a > .5){ if(ts < 0.) ts = t; by = true; } else if(by){ by = false; left = true; tl = t; }
    if(m.x < m.y && m.x < m.z){ t = m.x; m.x += dl.x; g.x += st.x; w = vec3(-float(st.x), 0., 0.); if(g.x < 0 || g.x >= n.x) break; } else if(m.y < m.z){ t = m.y; m.y += dl.y; g.y += st.y; w = vec3(0., -float(st.y), 0.); if(g.y < 0 || g.y >= n.y) break; } else { t = m.z; m.z += dl.z; g.z += st.z; w = vec3(0., 0., -float(st.z)); if(g.z < 0 || g.z >= n.z) break; }
  }
  if(!got && ts < 0.) discard; bool line = !got || left && t - tl > 1.2; if(line) t = ts; vec3 at = c + A.w*rot(Q, e + d*t - O.xyz), o; if(dot(uV1.xyz, uV1.xyz) > .5 && dot(at - uV2.xyz, uV1.xyz) > 0.) discard; vec4 q = uVP*vec4(at, 1.); gl_FragDepth = .5 + .5*q.z/q.w; if(line) return vec4(vec3(V.w > .5 ? 1. : 0.), 1.);
  vec3 wn = rot(Q, w), see = normalize(uEye - at), key = normalize(vec3(-.40, -.74, .54)), col = v.rgb/255.;
  if(v.a < 127.5){

    float far = min((229.5 - v.g)/32.86, v.g > 158.5 ? 1.98 : 7.), part = clamp(floor(far), 0., 6.), f = .5 + .5*dot(wn, vec3(-.25, -.85, .46)), k = uX[9 + int(part)].w, e = abs(far - part - .5)*2.; vec3 b = e <= k ? uX[9 + int(part)].rgb : vec3(1., .23, .165); o = f > .82 ? mix(b, vec3(1.), .30) : f > .40 ? b : b*.58; if(v.b > 127.) o = b*.62;
    if(v.r > 127. && fract(far + uX[16].w) < uX[16].z) o = mix(b, vec3(1.), .80); if(k > 0. && k < 1. && e < k + .02 && e > k - .13) o = vec3(1.); float w = abs(v.g - uX[16].x)/max(uX[16].y, .01); if(w < 1.) o = w < .55 ? vec3(1.) : mix(o, vec3(1.), .55);
  } else if(v.a < 254.5){ float on = O.w < -.5 ? step(mod(v.a - 128. - floor(.5 - O.w), 3.), .5) : step(v.a - 128., O.w + .01), h = G.w*(.80 + .20*max(dot(wn, see), 0.)); o = on > .5 ? mix(min(col*G.rgb*h, 1.), vec3(1.), clamp(h - 1., 0., .85)) : col*G.rgb*.13 + .02; }
  else { vec3 L = uX[8].rgb*mix(vec3(uX[8].w)*vec3(.92, .88, 1.18), vec3(1.), clamp(.42 + .74*dot(wn, key), 0., 1.)); for(int j = 0; j < 4; j++){ vec4 l = uX[2*j]; if(l.w <= 0.) continue; vec3 to = l.xyz - at; float f = length(to); L += uX[2*j + 1].rgb*floor(max(dot(wn, to/f), 0.)*3. + .55)/3./(1. + f*f/(l.w*l.w)); } o = col*L; if(col.g > .7 && dot(wn, normalize(see + key)) > .982) o = vec3(1.); o = min(o, 1.); }
  return vec4(mix(o, vec3(1.), V.w), 1.);
}`;

export const stand = (dir, up = [0, -1, 0], roll = 0) => {
  const len = (v) => {
      const n = Math.hypot(...v);
      return v.map((a) => a / n);
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    X = len(dir),
    k = X.reduce((s, v, i) => s + v * up[i], 0);
  let y = up.map((v, i) => -(v - k * X[i]));
  if (Math.hypot(...y) < 1e-3) y = Math.abs(X[2]) < 0.9 ? cross(X, [0, 0, 1]) : cross(X, [1, 0, 0]);
  const Y = len(y),
    Z = cross(X, Y),
    t = X[0] + Y[1] + Z[2];
  let q;
  if (t > 0) {
    const s = 2 * Math.sqrt(t + 1);
    q = [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4];
  } else if (X[0] > Y[1] && X[0] > Z[2]) {
    const s = 2 * Math.sqrt(1 + X[0] - Y[1] - Z[2]);
    q = [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s];
  } else if (Y[1] > Z[2]) {
    const s = 2 * Math.sqrt(1 + Y[1] - X[0] - Z[2]);
    q = [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s];
  } else {
    const s = 2 * Math.sqrt(1 + Z[2] - X[0] - Y[1]);
    q = [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s];
  }
  return roll ? qmul(q, qx(roll)) : q;
};

export const between = (a, b, k) => {
  const d = a.reduce((s, v, i) => s + v * b[i], 0),
    o = a.map((v, i) => v * (1 - k) + (d < 0 ? -b[i] : b[i]) * k),
    n = Math.hypot(...o);
  return o.map((v) => v / n);
};

export const on = (b, v) => qrot(b.q, v).map((a, i) => b.at[i] + b.s * a);

export const cannon = (b, { slide = 0, open = 0, spin = 0, ...o } = {}) => [
  { ...b, k: 'arm', ...o },
  { ...b, k: 'barrel', at: on(b, [58 - slide, 0, 0]), ...o },
  ...Array.from({ length: 8 }, (_, i) => {
    const r = qx(i * 45 + 22.5 + spin);
    return {
      ...b,
      k: 'leaf',
      at: on(
        b,
        [58 - slide + 29, 0, 0].map((v, j) => v + qrot(r, [0, -15.5, 0])[j]),
      ),
      q: qmul(b.q, qmul(r, qz(-open))),
      ...o,
    };
  }),
];

export const MOUTH = [58 + 50, 0, 0];

export function vox(S, { n = 48, order = 20.7, ...o } = {}) {
  const M = models(),
    place = {};
  let sum = 0;
  for (const [k, m] of Object.entries(M)) {
    place[k] = sum;
    sum += m.px.length / 4;
  }
  const rows = Math.ceil(sum / 2048),
    px = new Uint8Array(2048 * rows * 4);
  for (const [k, m] of Object.entries(M)) px.set(m.px, place[k] * 4);
  const A = table(S, n, 6),
    more = new Float32Array(68),
    p = swarm(S, {
      n,
      seg: 6,
      lib: LIB,
      piece: PIECE,
      shade: SHADE,
      texs: [S.data(2048, rows, px), A.tex],
      order,
      vis: false,
      ...o,
    });
  p.more = more;
  let many = 0,
    plane = null;
  return {
    p,
    set(L, { lamps = [], all = [1, 1, 1], low = 0.42, bands = [], wave = null, cut = null } = {}) {
      if (L.length > n) throw new Error(`vox: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((b, i) => {
        const m = M[b.k];
        row(i, 0, [...b.at, b.s]);
        row(i, 1, b.q);
        row(i, 2, [...m.n, place[b.k]]);
        row(i, 3, [...m.o, b.charge ?? 99]);
        row(i, 4, [...(b.to || [0, 0, 0]), b.white || 0]);
        row(i, 5, [...(b.c || [1, 1, 1]), b.heat ?? 1]);
      });
      A.put();
      more.fill(0);
      lamps.slice(0, 4).forEach(([at, c, reach], i) => more.set([...at, reach, ...c, 0], 8 * i));
      more.set([...all, low], 32);
      bands.forEach((b, i) => more.set(b, 36 + 4 * i));
      more.set(wave || [-99, 0, 0, 0], 64);
      p.v1 = cut ? [...cut[0], 0] : null;
      p.v2 = cut ? [...cut[1], 0] : null;
      plane = cut;
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
      if (plane) {
        p.v1 = [...plane[0], 0];
        p.v2 = [...plane[1], 0];
      }
    },
  };
}
