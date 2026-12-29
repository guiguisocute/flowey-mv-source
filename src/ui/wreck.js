import { hash } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { WRECK, SHEET } from '../data/wreck.js';
import { THICK } from '../data/wound.js';
import { qmul, qx, qz } from './voxel.js';

export const KINDS = Object.keys(WRECK);

export const ROUNDS = ['cap', 'coil', 'valve0', 'valve1', 'knob', 'wires', 'core', 'spring'];

const LIB = `
#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
`,
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Q = T(k, 1), R = T(k, 2), M = T(k, 3), H = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec3 at = A.xyz + M.xyz*(uV0.x - .5), h = vec3(R.zw*.5, H.x)*A.w, X = rot(Q, vec3(h.x, 0., 0.)), Y = rot(Q, vec3(0., h.y, 0.)), Z = rot(Q, vec3(0., 0., h.z)), e = uEye - at; float far = length(e); e /= far;
  vec3 r = normalize(vec3(e.z, 0., -e.x) + vec3(1e-5, 0., 0.)), u = cross(e, r); float x = abs(dot(X, r)) + abs(dot(Y, r)) + abs(dot(Z, r)), y = abs(dot(X, u)) + abs(dot(Y, u)) + abs(dot(Z, u)), z = abs(dot(X, e)) + abs(dot(Y, e)) + abs(dot(Z, e)); if(far < 1.3*z + 4.) return; P = at + e*z + r*(a.x*2. - 1.)*(x*1.02 + .5) + u*a.y*(y*1.02 + .5); C = vec4(M.w, 0., 0., 1.);
}`;

export const FIND = `
float high(vec2 p, vec4 R){ vec2 u = p + R.zw*.5; return u.x < 0. || u.y < 0. || u.x >= R.z || u.y >= R.w ? -4. : textureLod(uPc, (R.xy + u)/vec2(${SHEET.map((v) => v.toFixed(1)).join(', ')}), 0.).r*36.4286 - .35; }
bool find(out vec3 W, out vec3 n, out vec3 col, out vec2 dot_){
  int k = int(id + .5); vec4 A = T(k, 0), Q = T(k, 1), R = T(k, 2), M = T(k, 3), H = T(k, 4), back = vec4(-Q.xyz, Q.w); vec3 at = A.xyz + M.xyz*(uV0.x - .5), ray = normalize(P - uEye), o = rot(back, uEye - at)/A.w, d = rot(back, ray), h = vec3(R.zw*.5, H.x), i = 1./(d + vec3(equal(d, vec3(0.)))*1e-6), a0 = (-h - o)*i, b0 = (h - o)*i, lo = min(a0, b0), hi = max(a0, b0); W = n = col = vec3(0.); dot_ = vec2(0.);
  float t0 = max(max(lo.x, lo.y), max(lo.z, 0.)), t1 = min(min(hi.x, hi.y), hi.z), st = (t1 - t0)/40., t = t0, was = t0; if(t1 <= t0) return false; bool hit = false; for(int j = 0; j <= 40; j++){ t = t0 + st*float(j); vec3 p = o + d*t; if(abs(p.z) < high(p.xy, R)){ hit = true; break; } was = t; } if(!hit) return false;
  for(int j = 0; j < 6; j++){ float m = .5*(t + was); vec3 p = o + d*m; if(abs(p.z) < high(p.xy, R)) t = m; else was = m; }
  vec3 p = o + d*t; float s = p.z < 0. ? -1. : 1.; vec2 g = vec2(high(p.xy + vec2(1.2, 0.), R) - high(p.xy - vec2(1.2, 0.), R), high(p.xy + vec2(0., 1.2), R) - high(p.xy - vec2(0., 1.2), R))/2.4; vec3 m = normalize(vec3(-g, s)); if(dot(m, d) > 0.) m = normalize(m - 1.02*dot(m, d)*d);
  ivec2 u = ivec2(R.xy + clamp(p.xy + R.zw*.5, vec2(0.), R.zw - 1.)); vec4 c = texelFetch(uPa, u, 0); for(int j = 1; j < 5 && c.a < .5; j++) c = texelFetch(uPa, u - ivec2(round(m.xy*float(j)*1.3)), 0); if(c.a < .5) c.rgb = vec3(.2);
  W = uEye + ray*t*A.w; n = normalize(rot(Q, m)); col = c.rgb; dot_ = p.xy; vec4 q = uVP*uGm*vec4(W, 1.); gl_FragDepth = q.z/q.w*.5 + .5; return true;
}`;
const SHADE =
  FIND +
  `
vec4 shade(){
  vec3 W, n, col; vec2 u; gl_FragDepth = 1.; if(!find(W, n, col, u)) return vec4(0.); vec3 see = normalize(uEye - W), L = uX[8].rgb*(.70 + .30*n.z), s = vec3(0.); float f = 1. - max(dot(n, see), 0.); f *= f*f;
  for(int j = 0; j < 4; j++){ vec4 l = uX[2*j]; if(l.w <= 0.) continue; vec3 to = l.xyz - W, c = uX[2*j + 1].rgb; float far = length(to); to /= far; c /= 1. + far*far/(l.w*l.w); L += c*(.14 + 1.06*max(dot(n, to), 0.)); s += c*(.55*pow(max(dot(n, normalize(to + see)), 0.), 28.) + .50*f*(.3 + .7*max(dot(n, to), 0.))); }
  return vec4(mix(min(col*L + s, vec3(1.)), vec3(1.), C.x), 1.);
}`;

export async function wreck(S, { n = 120, order = 20, lib = '', shade = null, more: lent = null, texs = [] } = {}) {
  const [sheet, thick] = await Promise.all(['wreck', 'wreck_h'].map((f) => S.image(`assets/end/${f}.png`, false))),
    A = table(S, n, 5),
    more = lent || new Float32Array(68),
    p = swarm(S, {
      n,
      seg: 1,
      lib: lib + LIB,
      piece: PIECE,
      shade: shade || SHADE,
      texs: [sheet, A.tex, thick, ...texs],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
    });
  p.more = more;
  let many = 0;
  return {
    p,
    set(L, { lamps = [], all = [0.5, 0.5, 0.5] } = {}) {
      if (L.length > n) throw new Error(`wreck: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      L.forEach((q, i) =>
        [
          [...q.at, q.s],
          q.q,
          WRECK[q.k],
          [...(q.to || [0, 0, 0]), q.white || 0],
          [THICK[q.k], q.n ?? i, q.goes || 0, 0],
        ].forEach((v, r) => A.data.set(v, (r * n + i) * 4)),
      );
      A.put();
      if (lent) return;
      more.fill(0);
      lamps.slice(0, 4).forEach(([at, c, r], i) => {
        more.set([...at, r], 8 * i);
        more.set(c, 8 * i + 4);
      });
      more.set(all, 32);
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}

export const lies = (k, h) => {
  const most = ROUNDS.includes(k) ? 30 : 58,
    a = 360 * h(1),
    b = most * (0.25 + 0.75 * h(2));
  return qmul(qmul(qz(a), qmul(qx(b), qz(-a))), qz(360 * h(3)));
};

export const reach = (k, s) => 0.5 * s * Math.hypot(WRECK[k][2], WRECK[k][3]);

export const cloud = (
  from,
  sizes,
  { ends, may = () => true, taken = [], kinds = KINDS, seed = 1, hang = 0.1, gap = 1.1, slow = 0.016 } = {},
) => {
  const L = [];
  sizes.forEach((s, i) => {
    const k = kinds[Math.floor(hash(seed * 7.7 + i * 3.17) * kinds.length) % kinds.length],
      r = reach(k, s);
    for (let j = 0; j < 90; j++) {
      const h = (c) => hash(seed * 11.7 + i * 5.13 + j * 17.31 + c * 1.91),
        p = ends(h);
      if (
        !p ||
        taken.some((t) => Math.hypot(p[0] - t[0], p[1] - t[1], p[2] - t[2]) < gap * (r + t[3])) ||
        !may(p, r, taken)
      )
        continue;
      taken.push([...p, r]);
      const a = [h(11) - 0.5, h(12) - 0.5, 0.8 * (h(13) - 0.5)],
        l = Math.hypot(...a);
      L.push({
        k,
        p,
        s,
        n: seed * 100 + i,
        q: lies(k, (c) => h(20 + c)),
        axis: a.map((x) => x / l),
        w: (h(14) < 0.5 ? -1 : 1) * (2 + 7 * h(15)),
        slow: (h(16) - 0.5) * 0.34,
      });
      break;
    }
  });
  const place = (b, v) => {
    const f = 1 - Math.exp(-v / hang) + slow * v;
    return b.p.map((x, c) => from[c] + (x - from[c]) * f);
  };
  return Object.assign(
    (v, u = 0.0092) =>
      v < 0
        ? []
        : L.map((b) => {
            const at = place(b, v),
              on = place(b, v + u),
              a = b.w * Math.exp(-v / 0.17) + b.slow * v,
              s = Math.sin(a / 2);
            return {
              k: b.k,
              at,
              s: b.s,
              n: b.n,
              q: qmul([b.axis[0] * s, b.axis[1] * s, b.axis[2] * s, Math.cos(a / 2)], b.q),
              to: on.map((x, c) => x - at[c]),
              white: v < 1 / 30 - 1e-4 ? 1 : 0,
            };
          }),
    { L },
  );
};

export const spray = (n, at, way, { fast = 5200, open = 0.55, big = [0.08, 0.4], seed = 1, lasts = 0.8 } = {}) => {
  const up = Math.abs(way[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (v) => {
      const l = Math.hypot(...v);
      return v.map((x) => x / l);
    },
    X = unit(cross(way, up)),
    Y = cross(way, X);
  const L = Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(seed * 11.7 + i * 5.13 + k * 1.91),
      a = 6.283 * h(0),
      r = open * h(1) ** 0.6,
      v = fast * (0.35 + 0.95 * h(2)),
      axis = unit([h(3) - 0.5, h(4) - 0.5, 0.8 * (h(5) - 0.5)]);
    return {
      k: KINDS[Math.floor(h(6) * KINDS.length) % KINDS.length],
      v: way.map((w, c) => v * (w + r * (X[c] * Math.cos(a) + Y[c] * Math.sin(a)))),
      axis,
      a0: 6.283 * h(7),
      w: (h(8) - 0.5) * 30,
      s: big[0] + (big[1] - big[0]) * h(9) ** 2.2,
      from: 30 * h(10),
      n: seed * 100 + i,
    };
  });
  return (v, u = 0.0092) =>
    v < 0 || v > lasts
      ? []
      : L.map((b) => {
          const g = b.a0 + b.w * v,
            s = Math.sin(g / 2);
          return {
            k: b.k,
            at: b.v.map((x, c) => at[c] + way[c] * b.from + x * v),
            s: b.s,
            n: b.n,
            q: [b.axis[0] * s, b.axis[1] * s, b.axis[2] * s, Math.cos(g / 2)],
            to: b.v.map((x) => x * u),
            white: v < 1 / 30 - 1e-4 ? 1 : 0,
          };
        });
};
