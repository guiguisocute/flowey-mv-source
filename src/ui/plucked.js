import { hash, lerp } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { PARTS } from '../data/giant.js';

const OPEN = [
    [270, 33, 81, 8],
    [221, 33, 81, 7.6],
    [308, 33, 84, 8],
    [142, 33, 84, 8.4],
    [104, 33, 87, 8.4],
    [46, 33, 83, 8.4],
  ],
  [X0, Y0] = [PARTS.daisy[0][0] + 88, PARTS.daisy[0][1] + 89];

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), X = T(k, 1), Y = T(k, 2), R = T(k, 3), M = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  float x = a.x - .5; vec3 n = cross(X.xyz, Y.xyz); P = A.xyz + M.xyz*uV0.x + (X.xyz*x + Y.xyz*a.y*R.w/(R.z - R.y) + n*X.w*(x*x*2. - .17))*A.w; N = normalize(n - X.xyz*X.w*4.*x); C = vec4(a.x, a.y, 0., 1.);
}`,
  PETAL = `
vec4 shade(){
  int k = int(id + .5); vec4 R = T(k, 3); float x = C.x, y = C.y, cut = T(k, 4).w, e = x - cut - .16*(vn(vec2(y*2.6 + id*7., 3.)) - .5), w = mix(.46, 1., smoothstep(0., .62, x))*sqrt(max(0., 1. - pow(max(0., (x - .74)/.26), 2.))); if(abs(y) > w || cut > 0. && e < 0.) return vec4(0.);
  vec2 d = vec2(cos(R.x), sin(R.x)), q = vec2(${X0}., ${Y0}.) + d*mix(R.y, R.z, x) + vec2(-d.y, d.x)*y*R.w*.9; vec3 c = texelFetch(uPa, ivec2(floor(q)), 0).rgb; if(cut > 0.) c *= mix(vec3(.13, .08, .06), vec3(1.), smoothstep(.02, .20, e));
  return vec4(c*(.58 + .42*abs(normalize(N).z))*T(k, 2).w, 1.);
}`;

export const plucked = (s0, at, n, { seed = 0, side = 0, v = 1500, long = 44 } = {}) =>
  Array.from({ length: n }, (_, i) => {
    const h = (k) => hash(seed * 17.3 + i * 5.9 + k * 2.3),
      a = 6.283 * ((i + 0.7 * h(0)) / n),
      w = v * (0.55 + 0.6 * h(1)),
      m = side || (Math.cos(a) < 0 ? -1 : 1);
    return {
      s0,
      at,
      v: [w * Math.cos(a) * 0.8 + 380 * side, w * Math.sin(a) * 0.62 - 420, 260 + 900 * h(2)],
      drift: m * lerp(20, 90, h(3)),
      swing: [lerp(24, 60, h(4)), lerp(0.7, 1.15, h(5)), 6.283 * h(6)],
      fall: lerp(330, 470, h(7)),
      a: a + 1.2 * (h(8) - 0.5),
      turn: 5 * (h(9) - 0.5),
      flip: lerp(3.5, 8, h(10)) * (h(11) < 0.5 ? -1 : 1),
      g: 6.283 * h(12),
      long: long * lerp(0.8, 1.15, h(13)),
      bent: lerp(0.1, 0.34, h(14)),
      of: (i + Math.floor(6 * h(15))) % 6,
      cut: h(16) < 0.4 ? lerp(0.25, 0.5, h(17)) : 0,
    };
  });

const fallen = (b, v) => {
  const d = 0.12 * (1 - Math.exp(-v / 0.12)),
    g = v - 0.32 * (1 - Math.exp(-v / 0.32)),
    [S, T, f] = b.swing,
    u = (6.283 * v) / T + f,
    on = 1 - Math.exp(-v / 0.3),
    al = b.a + b.turn * v + 0.35 * on * Math.sin(u),
    be = 0.75 * on * Math.cos(u) + 0.3,
    ga = b.g + b.flip * v * (0.4 + 0.6 * Math.exp(-v / 0.4)),
    ca = Math.cos(al),
    sa = Math.sin(al),
    cb = Math.cos(be),
    sb = Math.sin(be),
    X = [ca * cb, sa * cb, sb],
    Z = [-sa, ca, 0],
    K = [X[1] * Z[2] - X[2] * Z[1], X[2] * Z[0] - X[0] * Z[2], X[0] * Z[1] - X[1] * Z[0]],
    c = Math.cos(ga),
    n = Math.sin(ga);
  return {
    p: [
      b.at[0] + b.v[0] * d + b.drift * g + S * on * (Math.sin(u) - Math.sin(f)),
      b.at[1] + b.v[1] * d + b.fall * g - 0.3 * S * on * Math.abs(Math.cos(u)),
      b.at[2] + b.v[2] * d,
    ],
    X,
    Y: Z.map((q, i) => q * c + K[i] * n),
  };
};

export async function petalfall(S, { n = 48, order = 23, low = 900 } = {}) {
  const sheet = await S.image('assets/giant/parts.png'),
    A = table(S, n, 5),
    p = swarm(S, { n, seg: 4, lib: LIB, piece: PIECE, shade: PETAL, texs: [sheet, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L, since) {
      A.data.fill(0);
      many = 0;
      for (const b of L) {
        const v = since(b);
        if (v < 0) continue;
        const q = fallen(b, v),
          z = fallen(b, v + 0.0092);
        if (q.p[1] > low) continue;
        if (many >= n) throw new Error(`petals: more than ${n}`);
        const row = (r, x) => A.data.set(x, (r * n + many) * 4),
          R = OPEN[b.of];
        row(0, [...q.p, b.long * (0.35 + 0.65 * Math.min(1, v / 0.07))]);
        row(1, [...q.X, b.bent]);
        row(2, [...q.Y, 1.06 * lerp(0.74, 1, Math.exp(-v / 0.9))]);
        row(3, [(R[0] * Math.PI) / 180, R[1], R[2], R[3]]);
        row(4, [...z.p.map((x, i) => x - q.p[i]), b.cut]);
        many++;
      }
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}
