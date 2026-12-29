import { hash } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { glyph } from './pix.js';

export const WIDE = 104,
  HIGH = 54,
  NX = 16,
  NY = 9,
  TITLE = 9;
const MANY = NX * NY;

export const letters = (word, big) => {
  const out = [],
    G = [...word].map(glyph),
    w = G.reduce((a, g) => a + g.w, 0) * big - big;
  let x = Math.round((WIDE - w) / 2);
  let top = 99,
    low = 0;
  for (const g of G) {
    g.rows.forEach((r, y) => {
      for (let i = 0; i < 16; i++)
        if (r & (1 << (15 - i))) {
          out.push([x + (i + g.x) * big, y * big]);
          top = Math.min(top, y * big);
          low = Math.max(low, y * big + big);
        }
    });
    x += g.w * big;
  }
  const y0 = Math.round(TITLE + (HIGH - TITLE - (low - top)) / 2) - top;
  return out.map(([a, b]) => [a, b + y0]);
};

const LIB = `
#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)
const vec2 GRID = vec2(${NX}., ${NY}.), SIZE = vec2(${WIDE}., ${HIGH}.);`,
  PIECE = `
vec2 corner(vec2 c, float n){ vec2 j = vec2(h12(c*1.7 + n), h12(c*2.3 + n + 7.)) - .5; if(c.x < .5 || c.x > GRID.x - .5) j.x = 0.; if(c.y < .5 || c.y > GRID.y - .5) j.y = 0.; return (c + j*.72)/GRID*SIZE; }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5)/${MANY} + int(uV0.x), m = int(i + .5) % ${MANY}; vec4 A = T(k, 0), X = T(k, 1), Y = T(k, 2), H = T(k, 3), W = T(k, 4); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return;
  vec2 c = vec2(float(m % ${NX}), float(m/${NX})), u = corner(c + vec2(a.x, a.y*.5 + .5), X.w), mid = .25*(corner(c, X.w) + corner(c + 1., X.w) + corner(c + vec2(1., 0.), X.w) + corner(c + vec2(0., 1.), X.w)); vec2 o = (u - mid)*A.w, w = (mid - SIZE*.5)*A.w; float t = H.x, one = float(m) + 17.*X.w;
  if(t < 0.){ P = A.xyz + X.xyz*(o.x + w.x) + Y.xyz*(o.y + w.y); C = vec4(u, float(k), 1.); return; }
  vec2 d = mid - H.yz; float l = length(d) + .5, h = h12(vec2(one, 1.)), h2 = h12(vec2(one, 5.)), h3 = h12(vec2(one, 9.)), T_ = .34 + .62*h3; t = max(t - l*.00045, 0.); if(t > T_) return; vec3 out_ = (X.xyz*d.x + Y.xyz*d.y)/l; float e = (1. - exp(-2.6*t))/2.6;
  vec3 v = out_*(340. + 1050.*h*h)*(1. + 14./l) + W.xyz*(.30 + .85*h2), ax = normalize(vec3(h - .5, h2 - .5, .5*(h3 - .5)) + 1e-3); float g = (4. + 13.*h)*(h3 > .5 ? 1. : -1.)*t, cs = cos(g), sn = sin(g), s = 1. - .75*smoothstep(.45, 1., t/T_); vec3 r = (X.xyz*o.x + Y.xyz*o.y)*s; r = r*cs + cross(ax, r)*sn + ax*dot(ax, r)*(1. - cs);
  P = A.xyz + X.xyz*w.x + Y.xyz*w.y + v*e + r; N = vec3(a.x, a.y, t/T_); C = vec4(u, float(k), 1.);
}`,
  SHADE = `
vec3 read(ivec2 u, int w){ return u.x < 0 || u.y < 0 || u.x >= ${WIDE} || u.y >= ${HIGH} ? vec3(0.) : texelFetch(uPa, u + ivec2(0, w*${HIGH}), 0).rgb; }
vec4 shade(){
  if(P.z < uV0.y || P.z >= uV0.z) return vec4(0.); int k = int(C.z + .5); vec4 A = T(k, 0), H = T(k, 3), W = T(k, 4); int word = int(T(k, 2).w + .5); vec2 u = floor(C.xy); float tick = floor(uT*30.), slab = floor(u.y/4.), n = h12(vec2(slab, tick + A.x)); if(n > 1. - .8*W.w) u.x += floor((h12(vec2(slab + 9., tick)) - .5)*W.w*34.); if(W.w > 0. && h12(floor(u/7.) + A.x) < .5*W.w - .12) return vec4(0.);
  vec3 r = read(ivec2(u) + ivec2(1, 0), word), c = read(ivec2(u) - ivec2(1, 0), word), m = read(ivec2(u), word); float in_ = mod(u.y, 2.), dark = .72 + .5*vn(vec2(u.x*.05, u.y*.2 - uT*2.)); vec4 o = vec4(vec3(.20, .004, .018)*dark*(.80 + .20*in_), uV1.x);
  if(m.g + r.g > 0.) o = vec4(m.g > 0. ? vec3(1., .035, .06)*(.86 + .14*in_) : vec3(.62, .02, .04), 1.); else if(c.g > 0.) o = vec4(0., .62, .66, 1.); if(m.b > .5) o = vec4(.10, 0., .01, 1.);
  vec3 i = vec3(1., .12, .15)*r.r + vec3(.02, .90, .92)*c.r; if(r.r + c.r > 0.) o = vec4(m.r > .5 ? vec3(1., .95, .90) : i, 1.); o = mix(o, vec4(1., .97, .95, 1.), H.w);
  if(H.x >= 0.){ float e = min(min(N.x, 1. - N.x)*${(WIDE / NX).toFixed(2)}, (1. - abs(N.y))*${(HIGH / NY / 2).toFixed(2)}), hot = step(H.x, .017); o.a = max(o.a, .8); if(e < .75) o = vec4(mix(vec3(1., .05, .06), vec3(1., .95, .85), hot), 1.)*(1. - .6*N.z); o *= smoothstep(1., .72, N.z); }
  return vec4(o.rgb*o.a, o.a)*uV0.w;
}`;

export const STEP = 0.02,
  LANE = (order, i) => order - 0.01 + STEP * i;
export function panes(S, words, { n = 10, whole = 2, order = 45.2, near = 45.5 } = {}) {
  const px = new Uint8Array(WIDE * HIGH * words.length * 4),
    dot = (w, x, y, c) => {
      if (x >= 0 && y >= 0 && x < WIDE && y < HIGH) px[((w * HIGH + y) * WIDE + x) * 4 + c] = 255;
    };
  words.forEach(([word, big], w) => {
    for (let y = 0; y < HIGH; y++)
      for (let x = 0; x < WIDE; x++) {
        px[((w * HIGH + y) * WIDE + x) * 4 + 3] = 255;
        if (x < 2 || y < 2 || x >= WIDE - 2 || y >= HIGH - 2 || y < TITLE) dot(w, x, y, 1);
      }
    for (let i = 0; i < 5; i++)
      for (const a of [i, 4 - i]) {
        dot(w, WIDE - 10 + a, 2 + i, 2);
        dot(w, WIDE - 9 + a, 2 + i, 2);
      }
    for (let i = 0; i < 3; i++)
      for (let x = 5; x < 34 + 9 * hash(w * 3.3 + i); x++)
        if (hash(x * 1.7 + i * 5.1 + w) > 0.3) dot(w, x, 3 + 2 * i - (i ? 0 : 0), 2);
    for (const [x, y] of letters(word, big))
      for (let j = 0; j < big; j++) for (let i = 0; i < big; i++) dot(w, x + i, y + j, 0);
  });
  const sheet = S.data(WIDE, HIGH * words.length, px),
    A = table(S, n, 5),
    plate = (count, order) =>
      swarm(S, {
        n: count * MANY,
        seg: 1,
        lib: LIB,
        piece: PIECE,
        shade: SHADE,
        texs: [sheet, A.tex],
        order,
        soft: true,
        x: 0,
        y: 0,
        px: 0,
        py: 0,
        vis: false,
      }),
    W = Array.from({ length: whole }, (_, i) => plate(1, order + STEP * i)),
    far = plate(n - whole, order + STEP * whole),
    close = plate(n - whole, near),
    ALL = 1e9;
  let deep = [],
    broken = 0,
    z0 = 0;
  return {
    set(L, split = 0) {
      const is = L.filter((q) => !(q.age >= 0)).sort((a, b) => a.at[2] - b.at[2]),
        was = L.filter((q) => q.age >= 0).sort((a, b) => a.age - b.age);
      if (is.length > whole || was.length > n - whole)
        throw new Error(`panes: ${is.length} whole, ${was.length} broken`);
      A.data.fill(0);
      deep = is.map((q) => q.at[2]);
      broken = was.length;
      z0 = split;
      [...is.map((q, i) => [q, i]), ...was.map((q, i) => [q, whole + i])].forEach(([q, i]) =>
        [
          [...q.at, q.s],
          [...q.x, q.seed || 0],
          [...q.y, q.word],
          [q.age ?? -1, ...(q.hit || [WIDE / 2, HIGH / 2]), q.white || 0],
          [...(q.wind || [0, 0, 0]), q.torn || 0],
        ].forEach((v, r) => A.data.set(v, (r * n + i) * 4)),
      );
      A.put();
    },
    lane: (z) => deep.filter((d) => d < z).length,
    show() {
      W.forEach((p, i) => {
        p.vis = i < deep.length;
        p.v0 = [i, -ALL, ALL, 1];
        p.v1 = [i ? 0.86 : 0.64, 0, 0, 0];
      });
      far.vis = close.vis = broken > 0;
      far.v0 = [whole, -ALL, z0, 1];
      close.v0 = [whole, z0, ALL, 0.62];
      far.v1 = close.v1 = [0.64, 0, 0, 0];
    },
  };
}
