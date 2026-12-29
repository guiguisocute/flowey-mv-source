import { swarm, table } from '../engine/swarm.js';
import { models } from '../data/voxmodels.js';
import { qmul, qz, qrot } from './voxel.js';
import * as SHAPE from '../data/tridentshape.js';
export const { SEAT, HOLE, LONG } = SHAPE;

export const NEON = [
    [0.75, 0.22, 1.0],
    [0.125, 0.4, 1.0],
    [0.09, 0.94, 1.0],
    [0.09, 1.0, 0.35],
    [1.0, 0.94, 0.125],
    [1.0, 0.48, 0.08],
    [1.0, 0.13, 0.2],
  ],
  RED = NEON[6],
  PART = LONG / 7,
  mids = (i) => LONG - PART * (i + 0.5);

let made = null;
const cubes = () =>
  (made ||= (() => {
    const all = [];
    for (const k of ['trishaft', 'trihead']) {
      const {
          n: [X, Y, Z],
          o,
          px,
        } = models()[k],
        at = (i, j, l) => (i + X * (j + Y * l)) * 4,
        is = (i, j, l) => i >= 0 && j >= 0 && l >= 0 && i < X && j < Y && l < Z && px[at(i, j, l) + 3] > 1;
      for (let l = 0; l < Z; l++)
        for (let j = 0; j < Y; j++)
          for (let i = 0; i < X; i++)
            if (is(i, j, l)) {
              const e = at(i, j, l);
              all.push({
                g: px[e + 1],
                y: j + 0.5 - o[1],
                z: l + 0.5 - o[2],
                dark: px[e + 2] > 127,
                shell: [
                  [1, 0, 0],
                  [-1, 0, 0],
                  [0, 1, 0],
                  [0, -1, 0],
                  [0, 0, 1],
                  [0, 0, -1],
                ].some(([a, b, c]) => !is(i + a, j + b, l + c)),
              });
            }
    }
    const rod = all.filter((q) => (q.g > 13 && q.g < 157) || (q.g > 181 && Math.abs(q.y) < 4)),
      n = rod.length,
      mx = rod.reduce((a, q) => a + q.g, 0) / n,
      my = rod.reduce((a, q) => a + q.y, 0) / n,
      m = rod.reduce((a, q) => a + (q.g - mx) * (q.y - my), 0) / rod.reduce((a, q) => a + (q.g - mx) ** 2, 0),
      lean = Math.atan(m),
      to = [0.5, my + m * (SEAT - mx)],
      c = Math.cos(lean),
      s = Math.sin(lean),
      L = [];
    const chance = (i, k) => {
      const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    all.forEach((q, i) => {
      const a = q.g - SEAT,
        b = q.y - to[1],
        x = c * a + s * b,
        y = c * b - s * a,
        far = Math.min((229.5 - q.g) / 32.86, q.g > 158.5 ? 1.98 : 6.99),
        part = Math.max(0, Math.floor(far)),
        ring = part * 8 + Math.floor((far - part) * (part > 1 ? 4 : 6)),
        knot = q.g > 156 && q.g < 173 && Math.abs(y) < 13 && Math.abs(x) < 9;
      let best = { k: 99, mid: [0, 0], turn: 0, wide: 6, off: Math.hypot(x, y) };
      if (!knot)
        for (const [x0, y0, w0, x1, y1, w1] of SHAPE.BONES) {
          const ux = x1 - x0,
            uy = y1 - y0,
            u = Math.max(0, Math.min(1, ((x + SEAT - x0) * ux + (y - y0) * uy) / (ux * ux + uy * uy))),
            p = [x0 + ux * u - SEAT, y0 + uy * u],
            off = Math.hypot(x - p[0], y - p[1]),
            wide = Math.max(1.6, w0 + (w1 - w0) * u);
          if (off / wide < best.k) best = { k: off / wide, mid: p, turn: Math.atan2(uy, ux), wide, off };
        }
      const across = -Math.sin(best.turn) * (x - best.mid[0]) + Math.cos(best.turn) * (y - best.mid[1]),
        side = (Math.round(Math.atan2(q.z, across) / (Math.PI / 2)) * Math.PI) / 2,
        row = (core) => [
          [x, y, q.z, (q.dark ? 1 : 0) + (knot ? 2 : 0) + (core ? 8 : 0)],
          [...best.mid, best.turn, part],
          [ring, side, best.wide, chance(i, 1)],
          [chance(i, 2), far, chance(i, 3), 0],
        ];
      if (q.shell) L.push(row(false));
      if (Math.hypot(best.off, q.z) < (knot ? 3.2 : 1.35)) L.push(row(true));
    });
    return { L, lean, to };
  })());

export const model = (b) => {
  const { lean, to } = cubes(),
    c = Math.cos(lean),
    s = Math.sin(lean);
  return {
    at: qrot(b.q, [-c * to[0] - s * to[1], s * to[0] - c * to[1], 0]).map((v, i) => b.at[i] + b.s * v),
    q: qmul(b.q, qz((-lean * 180) / Math.PI)),
    s: b.s,
  };
};

const B = SHAPE.BONES,
  K = B.length,
  vec = (v) => `vec3(${v.map((x) => x.toFixed(3)).join(', ')})`;

const LIB = `
const int K = ${K}; const vec3 A[K] = vec3[K](${B.map((b) => vec(b.slice(0, 3))).join(', ')}), Z[K] = vec3[K](${B.map((b) => vec(b.slice(3))).join(', ')}), OLD = vec3(1., .23, .165);
const float SEAT = ${SEAT.toFixed(2)}, LONG = ${LONG.toFixed(2)}, PART = ${PART.toFixed(4)};
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec3 about(vec3 v, vec3 a, float w){ float c = cos(w), s = sin(w); return v*c + cross(a, v)*s + a*dot(a, v)*(1. - c); }
vec3 filled(int i, float far){ i = clamp(i, 0, 6); vec4 c = uX[i]; if(c.w >= 1.) return c.rgb; float e = abs(far - float(i) - .5)*2.; vec3 o = e <= c.w ? c.rgb : OLD; if(c.w > 0. && e < c.w + .02 && e > c.w - .13) o = vec3(1.); return o; }
vec3 hue(float x){ float far = clamp((LONG - x)/PART, .001, 6.999), g = far - .5, i = floor(g), w = .5*max(uV2.z, .02); return mix(uX[clamp(int(i), 0, 6)].rgb, uX[clamp(int(i) + 1, 0, 6)].rgb, smoothstep(.5 - w, .5 + w, g - i)); }
float pulse(float x, float soft){ float o = 0.; for(int j = 0; j < 4; j++){ vec4 q = uX[14 + j/2]; vec2 p = (j & 1) == 0 ? q.xy : q.zw; if(p.y <= 0.) continue; float v = x - p.x; o += p.y*(v > 0. ? exp(-v*v/(7. + soft*soft)) : exp(v/(17. + soft))); } return o; }
`;
const CUBE = `
#define T(k, r) texelFetch(uPa, ivec2((k) & 2047, ((k) >> 11)*4 + (r)), 0)
const vec3 X = vec3(1., 0., 0.);
float turned(vec4 st, float ring){ return st.y*(mod(ring, 2.) < .5 ? 1. : -1.); }
`;
const PIECE = `${CUBE}
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 H = T(k, 0), B = T(k, 1), R = T(k, 2), G = T(k, 3), st = uX[7 + int(B.w + .5)]; P = N = vec3(0.); C = vec4(0.); float x = H.x + SEAT, up = pulse(x, 0.), open = st.x + uV4.y*up; bool core = H.w > 7.5, knot = mod(H.w, 8.) > 1.5; if(st.x < 0. || x < uV3.x || x > uV3.y || core && open + st.z < .02) return;
  int b = 1 << gl_VertexID; N = vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0); vec3 v = N - .5, mid = vec3(B.xy, 0.), o = H.xyz - mid, ax = vec3(cos(B.z), sin(B.z), 0.), out_ = vec3(-ax.y, ax.x, 0.)*cos(R.y) + vec3(0., 0., sin(R.y)); v = about(v, vec3(0., 0., 1.), ${'${LEAN}'});
  if(!core){
    vec3 r = o - ax*dot(o, ax), wild = normalize(vec3(R.w, G.x, G.z) - .5 + 1e-3); r /= max(length(r), .5); o += out_*open*(2.2 + 1.05*R.z) + (r*(1.5 + 10.*R.w*R.w) + wild*(1. + 4.*G.x))*st.z;
    v = about(v, wild, st.z*(1.5 + 4.*G.x)); v *= 1. - .14*clamp(open*.7, 0., 1.) + .16*clamp(open - 1., 0., 1.);
  } else v *= .96 + .3*min(up, 1.);
  float w = core ? 0. : turned(st, R.x); vec3 c = about(mid + o, X, w); mid = about(mid, X, w); ax = about(ax, X, w); v = about(v, X, w); P = uV0.xyz + uV0.w*rot(uV1, c + v);

  vec3 e = rot(vec4(-uV1.xyz, uV1.w), uEye - uV0.xyz)/uV0.w, d = normalize(c - e), q = cross(d, ax); float l = length(q), near = knot ? length(cross(mid - e, d)) : l > .06 ? abs(dot(mid - e, q))/l : length(o); if(uV5.z > 0. && !knot) near = mix(length(o), near, smoothstep(.12, .12 + uV5.z, l)); C = vec4(near/R.z, up, clamp(open*.8 + st.z, 0., 1.), 1.);
}`;
const SHADE = `${CUBE}
vec4 shade(){
  int k = int(id + .5); vec4 H = T(k, 0), B = T(k, 1), R = T(k, 2), G = T(k, 3), st = uX[7 + int(B.w + .5)]; float x = H.x + SEAT, near = C.x, up = C.y, clear = C.z; bool core = H.w > 7.5, dark = mod(H.w, 2.) > .5;
  vec3 r = N - .5, b = abs(r), du = dFdx(P), dv = dFdy(P), wn = normalize(cross(du, dv)); if(dot(wn, uEye - P) < 0.) wn = -wn; vec2 uv = b.x >= b.y && b.x >= b.z ? r.yz : b.y >= b.z ? r.xz : r.xy;

  float px = min(length(du), length(dv))/uV0.w, line = (1. - smoothstep(.045, .045 + max(px, .02), .5 - max(abs(uv.x), abs(uv.y))))*smoothstep(.42, .16, px), f = .5 + .5*dot(wn, vec3(-.25, -.85, .46)); vec3 c = mix(filled(int(B.w + .5), G.y), hue(x), st.w);

  vec3 old = f > .82 ? mix(c, vec3(1.), .30) : f > .40 ? c : c*.58; if(dark) old = c*.62; if(clear > 0.){ vec3 to = uV0.xyz + uV0.w*rot(uV1, about(vec3(B.xy, 0.), X, turned(st, R.x))) - P; float far = length(to)/uV0.w, in_ = dot(wn, to/max(far*uV0.w, 1e-3)); vec3 hot = mix(c, vec3(1.), .62); old *= 1. - .62*clear*smoothstep(.25, -.6, in_); old = mix(old, hot, clamp(1.6*max(in_, 0.)*clear/(1. + .006*far*far), 0., .95)); old = mix(old, c, line*.7*clear); }

  float run = vn(vec2(floor(x)*.085 - uX[16].z*.085, H.y*.8 + 31.*sign(H.z))), wide = .25 + .08*uX[16].x + .20*min(up, 1.) + .10*(run - .5); vec3 lit = near < wide ? vec3(1.) : near < wide + .22 ? mix(c, vec3(1.), .42) : near < .98 ? c*(.88 + .16*f) : c*(.58 + .22*f); lit = mix(lit, near < wide ? mix(c, vec3(1.), .30) : near < .98 ? mix(c, vec3(1.), .34) : c, line*.8); lit = mix(lit, vec3(1.), clamp(up*.9 - .4, 0., .5));
  vec3 col = core ? mix(mix(vec3(1.), mix(c, vec3(1.), .6), line*.6), vec3(1., .06, .12), uV5.x*clamp(1.6*up, 0., 1.))*uV4.z : mix(old, lit, st.w); if(uV2.x > 0.) col = mix(col, mix(c, vec3(1.), .30 + .45*smoothstep(.62, .12, near))*(.86 + .14*f), uV2.x);
  return vec4(mix(col, vec3(1.), uX[16].w)*uV3.w, uV4.x);
}`;
const SKY =
  'void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec4 w = inverse(uVP)*vec4(a.x*2. - 1., a.y, .5, 1.); P = w.xyz/w.w; N = vec3(0.); C = vec4(1.); }';
const AIR = `

void bone(int i, vec3 o, vec3 d, out float h, out float s, out float I){
  vec3 a = vec3(A[i].xy, 0.), u = vec3(Z[i].xy, 0.) - a, w = o - a; float L = length(u); u /= L; float b = dot(d, u), dw = dot(d, w), uw = dot(u, w), k2 = max(1. - b*b, 1e-3), s0 = (uw - b*dw)/k2, k = sqrt(k2);
  s = clamp(s0, 0., L); h = length(w + d*max(b*s - dw, 0.) - u*s); float h0 = length(w + d*max(b*s0 - dw, 0.) - u*s0), g = sqrt(h0*h0 + 4.4); I = (atan((L - s0)*k/g) + atan(s0*k/g))/(g*k); s /= L;
}

float comes(int i){ vec4 s = uX[7 + clamp(i, 0, 6)]; return s.x < 0. ? 0. : mix(min(.9*s.x + .9*s.z, 1.5), 1. + .35*min(s.x, 1.), s.w); }
float much(float x){ float g = clamp((LONG - x)/PART, .001, 6.999) - .5, i = floor(g); return mix(comes(int(i)), comes(int(i) + 1), smoothstep(.25, .75, g - i)); }
vec4 shade(){
  vec4 back = vec4(-uV1.xyz, uV1.w); vec3 o = rot(back, uEye - uV0.xyz)/uV0.w + vec3(SEAT, 0., 0.), d = normalize(rot(back, P - uEye)), sum = vec3(0.), at = vec3(0.); gl_FragDepth = 0.; float all = 0., h, s, I, near = 1e-6;
  for(int j = 0; j < K; j++){ bone(j, o, d, h, s, I); float x = mix(A[j].x, Z[j].x, s), w = mix(A[j].z, Z[j].z, s)*.16 + .45, up = 1. + 1.5*min(pulse(x, 1.3*h), 1.4); I = 2.*(1. - exp(-.62*I*w)); float l = (1.15*I*I + .34*uV2.w*I)*up*(much(x) + .55*min(pulse(x, 1.3*h), 1.)*uV5.y)*smoothstep(uV3.x - 7., uV3.x + 1., x)*smoothstep(uV3.y + 7., uV3.y - 1., x); float r = .8*h; vec3 c = (2.*hue(x) + hue(x - r) + hue(x + r) + .5*hue(x - 2.2*r) + .5*hue(x + 2.2*r))/5.; sum += mix(c, vec3(1.), min(.11*I*I*up, .42))*l; all += l; float n = 1./(1. + h*h*h*h*1e-3); near += n; at += n*(o + d*max(dot(vec3(mix(A[j].xy, Z[j].xy, s), 0.) - o, d), 0.)); } at /= near;
  float mist = mix(1., .55 + .9*vn(at.xy*.045 + vec2(-uX[16].y*.9, uX[16].y*.35))*(.6 + .8*vn(at.xy*.12 - vec2(uX[16].y*1.7, 0.))), uV3.z), k = uV2.y*uV4.w*(1. + .9*uX[16].x)*mix(mist, 1., clamp(all - .35, 0., 1.)); vec3 c = sum/max(all, 1e-5); float l = max(all*k - .012, 0.); l = 1. - exp(-1.15*l);
  return vec4(c*l*uV3.w, l*uV2.x);
}`;

const MELTS = `
float when_(float x, float chance){ float u = x < SEAT ? (SEAT - x)/SEAT : (x - SEAT)/(LONG - SEAT); return uX[14].w*(.80*(1. - clamp(u, 0., 1.)) + .20*chance); }`;
const WLIB =
  LIB.replace(/float pulse\(float x, float soft\)\{.*\n/, 'float pulse(float x, float soft){ return 0.; }\n') + MELTS;
const WPIECE = PIECE.replace(
  'P = uV0.xyz + uV0.w*rot(uV1, c + v);',
  `float left_ = 1.; vec3 gone = vec3(0.); { float m = uV5.w > 0. ? (uV5.w - when_(x, G.x))*.0789474 : -1.; if(m > 0.){ float T = uX[15].x*(.55 + .45*G.z), far = m/T; if(far >= 1.) return; float go = m - 1.1*(1. - exp(-m/1.1)), sw = 1. - exp(-m*m/2.); vec3 b = (uV0.xyz + uV0.w*rot(uV1, c))/150., ax_ = normalize(vec3(R.w, G.x, G.z) - .5 + 1e-3); gone = uX[14].xyz*(.45 + .9*R.w)*go + vec3(sin(b.y*2.3 + .9*m + b.x), cos(b.x*2.1 + .8*m), sin(b.x + b.y + m))*30.*sw + vec3(sin(2.9*m + G.x*6.28), cos(2.4*m + G.z*6.28), 0.)*7.*sw + vec3(0., 26.*(1. - exp(-m*1.1))*G.x, 0.); left_ = mix(1., .20 + .22*G.z, smoothstep(0., .30, far))*smoothstep(1., .72, far); v = about(v, ax_, (R.w - .5)*7.*go); } } P = uV0.xyz + uV0.w*rot(uV1, c + v*left_) + gone;`,
);
if (WPIECE === PIECE || WLIB === LIB + MELTS) throw new Error('trident: the white one');
const WSHADE = `${CUBE}
vec4 shade(){
  int k = int(id + .5); vec4 H = T(k, 0), B = T(k, 1), G = T(k, 3); float x = H.x + SEAT, near = C.x; bool core = H.w > 7.5; vec3 r = N - .5, b = abs(r), du = dFdx(P), dv = dFdy(P), wn = normalize(cross(du, dv)); if(dot(wn, uEye - P) < 0.) wn = -wn; vec2 uv = b.x >= b.y && b.x >= b.z ? r.yz : b.y >= b.z ? r.xz : r.xy;
  float px = min(length(du), length(dv))/uV0.w, line = (1. - smoothstep(.045, .045 + max(px, .02), .5 - max(abs(uv.x), abs(uv.y))))*smoothstep(.42, .16, px), f = clamp(.5 + .62*dot(wn, vec3(.50, -.72, .48)), 0., 1.); vec3 c = hue(x); float full = clamp((max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b)))*1.25, 0., 1.), loose = uV5.w > 0. ? smoothstep(0., 3., uV5.w - when_(x, G.x)) : 0.;
  vec3 deep = pow(c, vec3(1.25)), glass = near < .24 ? mix(c, vec3(1.), .74) : near < .52 ? mix(c, vec3(1.), .34) : near < .80 ? mix(deep, c, .5) : deep; glass = mix(glass*(.80 + .20*f), vec3(1.), .10*f*f + .26*line);
  vec3 snow = mix(vec3(.60, .65, .74), vec3(1., .998, .99), smoothstep(.05, .95, f)) - .05*line*(1. - uX[15].y); snow = mix(snow, vec3(1.), max(uX[15].y*.75, loose*.5)); vec3 col = core ? vec3(1.) : mix(snow, glass, full); return vec4(mix(col, vec3(1.), uX[16].w), 1.)*uV4.x;
}`;
const WAIR = AIR.replace(
  'float l = (1.15*I*I',
  'float l = (uV5.w > 0. ? 1. - smoothstep(-2., 9., uV5.w - when_(x, .5)) : 1.)*(1.15*I*I',
);
if (WAIR === AIR) throw new Error('trident: the air of the white one');

export const SHUT = [0, 0, 0, 0],
  LIGHT = [0, 0, 0, 1],
  NONE = [-1, 0, 0, 0];

export function trident(S, { order = 45.42, inWhite = false } = {}) {
  const { L, lean } = cubes(),
    n = L.length,
    rows = Math.ceil(n / 2048),
    tab = table(S, 2048, rows * 4);
  L.forEach((q, i) => q.forEach((v, r) => tab.data.set(v, (((i >> 11) * 4 + r) * 2048 + (i & 2047)) * 4)));
  tab.put();
  const more = new Float32Array(68),
    o = { lib: inWhite ? WLIB : LIB, x: 0, y: 0, px: 0, py: 0, vis: false },
    body = swarm(S, {
      ...o,
      n,
      seg: 6,
      piece: (inWhite ? WPIECE : PIECE).replace('${LEAN}', (-lean).toFixed(6)),
      shade: inWhite ? WSHADE : SHADE,
      texs: [tab.tex],
      order,
    }),
    [air, veil] = [-0.01, 0.01].map((v) =>
      swarm(S, { ...o, n: 1, seg: 1, piece: SKY, shade: inWhite ? WAIR : AIR, blend: 'add', order: order + v }),
    );
  for (const p of [body, air, veil]) p.more = more;
  return {
    body,
    air,
    veil,
    show(b) {
      for (const p of [body, air, veil]) p.vis = !!b;
      if (!b) return;
      more.fill(0);
      for (let i = 0; i < 7; i++) {
        more.set(b.parts ? b.parts[i] : [...NEON[i], 1.02], 4 * i);
        more.set(b.states ? b.states[i] : LIGHT, 28 + 4 * i);
      }
      if (inWhite) more.set([...(b.wind || [0, 0, 0]), b.melts || 1, b.lasts || 3, b.night || 0], 56);
      else
        (b.pulses || [])
          .filter((p) => p[1] > 0.01)
          .slice(-4)
          .forEach((p, i) => more.set(p, 56 + 2 * i));
      more.set([b.charge || 0, b.clock || 0, b.run ?? 60 * (b.clock || 0), b.white || 0], 64);
      const dim = b.dim ?? 1;
      body.blend = dim < 1 ? 'add' : undefined;
      air.blend = b.pale > 0 ? undefined : 'add';
      air.soft = b.pale > 0;
      veil.vis = !(b.pale > 0) && dim >= 1;
      [
        [body, 1],
        [air, 1],
        [veil, b.veil ?? 0.2],
      ].forEach(([p, k]) =>
        Object.assign(p, {
          v0: [...b.at, b.s],
          v1: b.q,
          v2: [b.pale || 0, b.air ?? 1, b.blend ?? 1, b.reach ?? 1],
          v3: [...((p !== body && b.airs) || b.span || [-99, 999]), b.mist ?? 0.8, dim],
          v4: [dim < 1 ? 0 : 1, b.lift ?? 0.3, b.core ?? 1, k],
          v5: [b.red || 0, b.leak || 0, b.round || 0, b.melting || 0],
        }),
      );
    },
  };
}

export const bones = (b) => [
  ...SHAPE.BONES.map(([x0, y0, w0, x1, y1, w1]) => [
    spot(b, x0, y0),
    spot(b, x1, y1),
    (w0 + 0.7) * b.s,
    (w1 + 0.7) * b.s,
  ]),
  [spot(b, SEAT), spot(b, SEAT + 1), 6.4 * b.s, 6.4 * b.s],
];
export const spot = (b, u, v = 0, w = 0) => qrot(b.q, [u - SEAT, v, w]).map((a, i) => b.at[i] + b.s * a),
  nose = (b) => qrot(b.q, [1, 0, 0]);

const HOOP = `
#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 M = T(k, 0), D = T(k, 1), G = T(k, 3); P = N = vec3(0.); C = vec4(0.); if(M.w <= 0. || G.y <= 0.) return; vec3 z = normalize(D.xyz), x = normalize(abs(z.y) > .95 ? cross(z, vec3(1., 0., 0.)) : cross(vec3(0., 1., 0.), z)), y = cross(z, x);
  float u = G.x + a.x*min(G.y, 1.), w = u*6.2831853; vec3 e = x*cos(w) + y*sin(w), t = y*cos(w) - x*sin(w), p = M.xyz + e*M.w, v = normalize(uEye - p), s = normalize(cross(t, v))*a.y; float b = abs(dot(z, v)), m = dot(e, normalize(cross(z, v) + 1e-5)), far = 7.; if(dot(s, e - v*dot(e, v)) < 0.) far = min(7., b*sqrt(b*b*m*m + 1. - m*m)*M.w/D.w); P = p + s*D.w*far; N = vec3(u, 0., 0.); C = vec4(a.y*far, a.x, float(k), 1.);
}`;
const HOOPED = `
vec4 shade(){ int k = int(C.z + .5); vec4 c = T(k, 2), G = T(k, 3), W = T(k, 4); float v = abs(C.x), run = fract(N.x - G.z), b = G.w > 0. ? .42 + 1.5*exp(-(1. - run)/G.w) : 1., ends = G.y < 1. ? smoothstep(0., .06, C.y)*smoothstep(1., .90, C.y) : 1., l = 1.5*exp(-v*v*1.4) + .42*exp(-v*.75) - .42*exp(-7.*.75), core = smoothstep(1.0, .45, v)*W.y; if(uV0.w > 0.) l *= smoothstep(uV0.w*.7, uV0.w*1.3, length(cross(normalize(P - uEye), uV0.xyz - uEye))); return vec4(mix(c.rgb, vec3(1.), min(core*b, 1.))*l*b*c.w*ends, 0.); }`;

export function hoops(S, { n = 32, order = 45.5, seg = 120 } = {}) {
  const A = table(S, n, 5),
    p = swarm(S, {
      n,
      seg,
      lib: '',
      piece: HOOP,
      shade: '#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)\n' + HOOPED,
      texs: [null, A.tex],
      blend: 'add',
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
    });
  let many = 0;
  return {
    p,
    set(L, free = null) {
      p.v0 = free || [0, 0, 0, 0];
      if (L.length > n) throw new Error(`hoops: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      L.forEach((q, i) =>
        [
          [...q.at, q.r],
          [...q.out, q.w],
          [...q.c, q.lit ?? 1],
          [q.from || 0, q.arc ?? 1, q.run || 0, q.tail || 0],
          [0, q.core ?? 1, 0, 0],
        ].forEach((v, r) => A.data.set(v, (r * n + i) * 4)),
      );
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
