import { swarm, table } from '../engine/swarm.js';
import { text, line, sprite } from './pix.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';

const STRIP = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), G = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || G.y <= G.x) return;
  float t = mix(G.x, G.y, a.x), L = length(B.xyz - A.xyz), w = mix(A.w, B.w, t); vec3 c = mix(A.xyz, B.xyz, t), d = (B.xyz - A.xyz)/L; P = c + normalize(cross(d, uEye - c))*w*a.y; C = vec4(t*L, a.y*w, w, 1.);
}`;

const RAY = `
vec4 shade(){
  int k = int(id + .5); vec4 G = T(k, 2), K = T(k, 3), E = T(k, 4); float D = K.w, n = floor(C.z/D), r = floor(abs(C.y)/D), s = n - r; if(n < 3.) return vec4(s < 1. && n > 1. ? vec3(0.) : mix(K.rgb, vec3(1.), G.z), 1.);
  if(s < 1.) return vec4(0., 0., 0., 1.); if(s < 2.) return vec4(1.); float run = floor(C.x/D) - floor(uV0.x*E.w), z = abs(fract((run - 1.5*r)/22.) - .5)*2., u = r/max(n - 2., 1.) + .20*(z - .5) + .14*(h12(vec2(floor(run/4.), floor(r/2.) + 31.*id)) - .5);
  vec3 c = u < .20 ? vec3(1.) : u < .74 ? K.rgb : E.rgb; return vec4(mix(c, vec3(1.), G.z), 1.);
}`;

const LIT = `
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1), K = T(k, 3), E = T(k, 4); float D = K.w*uRes.y/720., L = length(B.xyz - T(k, 0).xyz), e = .36*B.w; vec2 o = (floor(gl_FragCoord.xy/D) + .5)*D - gl_FragCoord.xy; vec3 c = C.xyz + dFdx(C.xyz)*o.x + dFdy(C.xyz)*o.y;
  vec2 q = vec2((c.x - L + e)/e, c.y/(c.z*.96)); bool pool = dot(q, q) < .94; if(abs(q.y) > 1. || q.x > 0. && !pool) return vec4(0., 0., 0., 1.); return vec4(K.rgb*E.w*(pool ? 1.8 : 1.), 1.);
}`;

export function beams(S, { n = 40, order = 46, light = false } = {}) {
  const A = table(S, n, 5),
    p = swarm(S, {
      n,
      seg: 24,
      lib: LIB,
      piece: STRIP,
      shade: light ? LIT : RAY,
      texs: [null, A.tex],
      order,
      vis: false,
      ...(light ? { blend: 'add' } : {}),
    });
  let many = 0;
  return {
    p,
    set(L, t = 0) {
      if (L.length > n) throw new Error(`beams: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      p.v0 = [t, 0, 0, 0];
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [...q.a, q.w[0]]);
        row(i, 1, [...q.b, q.w[1]]);
        row(i, 2, [q.from ?? 0, q.to ?? 1, q.white || 0, i]);
        row(i, 3, [...(q.c || [1, 1, 0.02]), q.dot || 3]);
        row(i, 4, [...(q.c2 || [1, 0.31, 0.85]), light ? (q.bri ?? 0.2) : (q.run ?? 260)]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}

export const bolt = (a, b, { n = 7, wild = 60, w = 5, seed = 0, hash, to = 1, ...o }) => {
  const P = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      e = Math.sin(Math.PI * u);
    return a.map(
      (v, k) => v + (b[k] - v) * u + (k < 2 ? (hash(seed * 7.7 + i * 3.1 + k * 17) - 0.5) * 2 * wild * e : 0),
    );
  });
  return P.slice(1)
    .map((q, i) => ({ a: P[i], b: q, w: [w, w], white: i % 2 ? 0.9 : 0.35, ...o }))
    .slice(0, Math.ceil(n * to));
};

const FINDER = `
float box(vec2 q, vec2 a, vec2 b){ return step(a.x, q.x)*step(q.x, b.x)*step(a.y, q.y)*step(q.y, b.y); }
float corners(vec2 q, vec2 m, vec2 h, float l, float w){ vec2 d = abs(q - m); return step(d.x, h.x)*step(d.y, h.y)*max(step(h.x - w, d.x)*step(h.y - l, d.y), step(h.y - w, d.y)*step(h.x - l, d.x)); }
float thin(vec2 q){ float o = mix(40., 0., uV0.x); return max(corners(q, vec2(640., 360.), vec2(624., 344.) + o, 34., 2.), uV1.z > 0. ? corners(q, uV1.xy, uV1.zw, 13., 2.) : 0.); }
float marks(vec2 q, float w){ float o = mix(60., 0., uV0.x); return max(corners(q, vec2(640., 360.), vec2(616., 336.) + o + w, 84. + 2.*w, 6. + 2.*w), uV1.z > 0. ? corners(q, uV1.xy, uV1.zw + w, 34. + 2.*w, 6. + 2.*w) : 0.); }
vec4 draw(vec2 q){
  if(uV2.y > .5){ q = floor(q/2.)*2. + 1.; vec2 r = q - vec2(37., 33.); return length(r) < 5.5 ? vec4(1., .07, .05, 1.)*uV0.y : vec4(.82)*thin(q)*.85; }
  q = floor(q/3.)*3. + 1.5; float a = marks(q, 0.), b = marks(q, 3.); vec2 r = q - vec2(62., 53.); float disc = length(floor(abs(r)/3.)*3.), d = step(disc, 12.5)*uV0.y, k = step(disc, 16.); bool focus = uV1.z > 0. && corners(q, uV1.xy, uV1.zw, 34., 6.) > .5;
  if(d > .5) return vec4(1., .07, .05, 1.); if(a > .5) return vec4(focus && uV2.x > .5 ? vec3(1., 1., .02) : vec3(1.), 1.); return max(b, k) > .5 ? vec4(0., 0., 0., 1.) : vec4(0.);
}`;

export function finder(S, { thin = false } = {}) {
  const p = S.add({ frag: FINDER, w: 1280, h: 720, x: 0, y: 0, over: true, order: 63, vis: false }),
    live = text(S, ['LIVE'], { x: thin ? 48 : 84, y: thin ? 25 : 40, k: thin ? 1.25 : 2.5, over: true, order: 64 }),
    who = text(S, ['MTT'], { x: thin ? 1222 : 1158, y: thin ? 25 : 40, k: thin ? 1.25 : 2.5, over: true, order: 64 });
  return {
    show(o) {
      p.vis = !!o;
      live.show(o && o.open > 0.6 ? 99 : 0, { a: 1, v1: [1, 1, 1, 1] });
      who.show(o && o.open > 0.6 ? 99 : 0, { a: 1, v1: [1, 1, 1, 1] });
      if (!o) return;
      p.v0 = [o.open, o.live ? 1 : 0, 0, 0];
      p.v1 = o.at || [0, 0, 0, 0];
      p.v2 = [o.found ? 1 : 0, thin ? 1 : 0, 0, 0];
    },
  };
}

export function rating(S, { x = 44, y = 86, k = 2.5, k2 = 3.5 } = {}) {
  const o = { over: true, order: 64 },
    name = text(S, ['RATINGS'], { x, y, k, ...o }),
    D = line(S, '01234567890'),
    X = x + 56 * k + 10,
    Y = y - 12,
    W = 8 * k2,
    cell = () => sprite(S, D.tex, { k: k2, x: X, y: Y, rect: [0, 0, 8, 20], vis: false, ...o }),
    P = [0, 1, 2, 3, 4].map(() => [cell(), cell()]);
  return {
    show(v, { a = 1, gold = 0, up = 0 } = {}) {
      const on = v !== null && v !== undefined,
        c = [1, lerp3(1, 0.8, gold), lerp3(1, 0.1, gold), 1];
      name.show(on ? 99 : 0, { a, v1: c });
      P.forEach((q, i) => {
        const unit = 10 ** (4 - i),
          all = on ? v / unit : 0,
          whole = Math.floor(all),
          below = i === 4 ? all - whole : Math.max(0, ((v || 0) % unit) - (unit - 1)),
          f = below,
          d = ((whole % 10) + 10) % 10;
        q.forEach((p, j) => {
          const n = (d + j) % 10,
            h = 20 * k2 * (j - f) * 0.8,
            cut = [Math.max(0, -h), Math.max(0, h)];
          p.vis = on && (j === 0 || f > 0.02) && (i > 0 || v >= 9999.5);
          p.x = X + (i - (v < 9999.5 ? 1 : 0)) * W;
          p.v0 = [8 * n, 0, 8, 20];
          p.v1 = c;
          p.a = a;
          p.y = Y + h - 5 * k * up;
          p.clip = [0, cut[0], W, 20 * k2 - cut[1]];
        });
      });
    },
  };
}
const lerp3 = (a, b, k) => a + (b - a) * k;

const PIECES = `
vec2 node(vec2 g){ vec2 j = vec2(h12(g*1.7 + 3.1), h12(g*2.3 + 7.7)) - .5; return (g + (g.x < .5 || g.y < .5 || g.x > 9.5 || g.y > 6.5 ? vec2(0.) : j*.85))/vec2(10., 7.); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  vec2 g = vec2(mod(i, 10.), floor(i/10.)), u = node(g + vec2(step(0., a.y), a.x)), m = (g + .5)/vec2(10., 7.), d = m - vec2(.5, .55); float t = uV0.x, h = h12(vec2(i, 3.)), h2 = h12(vec2(i, 9.)), h3 = h12(vec2(i, 17.));
  vec3 T = vec3(d*vec2(1900., 1300.)*(.5 + h) + vec2(0., -300.*h3), 500. + 2600.*h2*h2)*(1. - exp(-t*2.4))/2.4; T.y += 900.*t*t; vec3 ax = normalize(vec3(h - .5, h2 - .5, .4*(h3 - .5))); float w = (4. + 10.*h3)*t*(h > .5 ? 1. : -1.), c = cos(w), q = sin(w); vec3 o = vec3((u - m)*vec2(230., 178.), 0.), z = vec3(0., 0., 1.);
  P = vec3((m - .5)*vec2(230., 178.), 0.) + o*c + cross(ax, o)*q + ax*dot(ax, o)*(1. - c) + T; N = z*c + cross(ax, z)*q + ax*ax.z*(1. - c); C = vec4(u, a.x, a.y);
}`,
  PICTURED = `
vec4 shade(){
  vec3 n = normalize(N); float back = step(n.z, 0.); if(n.z < 0.) n = -n; ivec2 at = ivec2(int(mod(uV0.y, 10.))*100, int(uV0.y/10.)*106) + ivec2(clamp(C.xy*vec2(100., 84.) + vec2(0., 9.), vec2(0.), vec2(99., 105.))); vec3 k = texelFetch(uPa, at, 0).rgb*(1. - .6*back); bool rim = C.z < .07 || C.z > .93 || abs(C.w) > .88;
  float g = pow(max(dot(n, normalize(vec3(-.35, -.5, .8))), 0.), 24.); return vec4(rim ? vec3(.80, .93, 1.)*(.45 + .55*n.z) : k*(.45 + .55*n.z) + vec3(.9, .97, 1.)*g*.6, 1.);
}`;

export async function splinters(S, { order = 25.5 } = {}) {
  const p = swarm(S, {
    n: 70,
    seg: 1,
    piece: PIECES,
    shade: PICTURED,
    texs: [await S.image('assets/giant/screens.png')],
    order,
    vis: false,
  });
  return {
    p,
    show(o) {
      p.vis = !!o && o.age >= 0 && o.age < 1.6;
      if (p.vis) Object.assign(p, { x: o.x, y: o.y, z: o.z, s: 1, v0: [o.age, o.face, 0, 0] });
    },
  };
}

const CHUNKS = `
vec2 node(vec2 g){ vec2 j = vec2(h12(g*1.9 + 5.3), h12(g*2.7 + 1.1)) - .5; return (g + (g.x < .5 || g.y < .5 || g.x > 7.5 || g.y > 8.5 ? vec2(0.) : j*.8))/vec2(8., 9.); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float k = floor(i/4.), r = i - 4.*k; vec2 g = vec2(mod(k, 8.), floor(k/8.)), u = node(g + vec2(step(0., a.y), a.x)), m = (g + .5)/vec2(8., 9.), at = uV1.xy + m*uV1.zw, to = at - uV2.xy; float t = uV0.x, h = h12(vec2(k, 5.)), h2 = h12(vec2(k, 11.)), h3 = h12(vec2(k, 23.));
  vec3 T = vec3(normalize(to + vec2(.01, -30.))*(700. + 2100.*h) + vec2(0., -260.*h3), 260. + 2900.*h2*h2)*(1. - exp(-t*2.3))/2.3; T.y += 1050.*t*t; vec3 ax = normalize(vec3(h - .5, h2 - .5, .5*(h3 - .5))), z = vec3(0., 0., 1.); float w = (3. + 9.*h3)*t*(h2 > .5 ? 1. : -1.), c = cos(w), q = sin(w); vec3 o = vec3((u - m)*uV1.zw, 7. - r*4.5);
  P = vec3(at, 14.) + o*c + cross(ax, o)*q + ax*dot(ax, o)*(1. - c) + T; N = z*c + cross(ax, z)*q + ax*ax.z*(1. - c); C = vec4(u, r, max(abs(a.x*2. - 1.), abs(a.y)));
}`,
  CASED = `
vec4 shade(){
  vec2 p = uV1.xy + C.xy*uV1.zw, d = abs(p - uV2.xy)/uV2.zw; if(max(d.x, d.y) < .86) return vec4(0.); vec4 t = texelFetch(uPa, ivec2(uV3.xy + clamp(C.xy, 0., .999)*uV3.zw), 0); if(t.a < .5) return vec4(0.); vec3 n = normalize(N); float back = step(n.z, 0.); if(n.z < 0.) n = -n; bool rim = C.w > .9;
  if(C.z > .5 && C.z < 2.5) return vec4(vec3(.20, .165, .14)*(.5 + .6*n.z), 1.); vec3 k = mix(t.rgb, vec3(.17, .14, .12), max(back, step(2.5, C.z)))*(.45 + .75*max(dot(n, normalize(vec3(-.35, -.5, .8))), 0.)); return vec4(rim ? vec3(.86, .83, .77)*(.5 + .5*n.z) : k, 1.);
}`;

export async function casing(S, { at, tube, rect, order = 25.4 }) {
  const p = swarm(S, {
    n: 288,
    seg: 1,
    piece: CHUNKS,
    shade: CASED,
    texs: [await S.image('assets/giant/parts.png')],
    order,
    vis: false,
  });
  return {
    p,
    show(age) {
      p.vis = age !== null && age >= 0 && age < 1.5;
      if (p.vis) Object.assign(p, { v0: [age, 0, 0, 0], v1: at, v2: tube, v3: rect });
    },
  };
}
