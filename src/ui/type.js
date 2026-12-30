import { swarm, table } from '../engine/swarm.js';
import TYPE from '../assets/type.json' with { type: 'json' };

const RAD = Math.PI / 180,
  EM = TYPE.cell - 2 * TYPE.pad,
  LAST = TYPE.cols * TYPE.rows - 1;

export const LINE = 120;

export const WIDE = 56,
  HIGH = 96,
  STEP = WIDE,
  DOT = [WIDE / 8, HIGH / 9];

export const from = (along, up) => {
  const a = along * RAD,
    e = up * RAD,
    o = [-Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)],
    r = [Math.sin(a), Math.cos(a), 0];
  return { r, d: [o[1] * r[2] - o[2] * r[1], o[2] * r[0] - o[0] * r[2], o[0] * r[1] - o[1] * r[0]], o };
};

export const seenAt = ({ r, d, o, look, at }, p) =>
  [r, d, o].map((v, i) => at[i] + v[0] * (p[0] - look[0]) + v[1] * (p[1] - look[1]) + v[2] * (p[2] - look[2]));

export const stand = ([a, b, c], [d, e, f], [g, h, i]) => {
  const w = Math.sqrt(Math.max(0, 1 + a + e + i)) / 2,
    x = Math.sqrt(Math.max(0, 1 + a - e - i)) / 2,
    y = Math.sqrt(Math.max(0, 1 - a + e - i)) / 2,
    z = Math.sqrt(Math.max(0, 1 - a - e + i)) / 2,
    m = Math.max(w, x, y, z);
  return m === w
    ? [(f - h) / (4 * w), (g - c) / (4 * w), (b - d) / (4 * w), w]
    : m === x
      ? [x, (d + b) / (4 * x), (g + c) / (4 * x), (f - h) / (4 * x)]
      : m === y
        ? [(d + b) / (4 * y), y, (h + f) / (4 * y), (g - c) / (4 * y)]
        : [(g + c) / (4 * z), (h + f) / (4 * z), z, (b - d) / (4 * z)];
};

export const dots = (ch) => {
  const k = TYPE.at.indexOf(ch),
    L = [];
  if (k < 0) throw new Error('type: no letter ' + ch);
  for (let r = 0; r < 9; r++) {
    const row = parseInt(TYPE.dots.slice(18 * k + 2 * r, 18 * k + 2 * r + 2), 16);
    for (let c = 0; c < 8; c++) if (row & (1 << (7 - c))) L.push([(c - 3.5) * DOT[0], (r - 4) * DOT[1]]);
  }
  return L;
};

const LIB = `float fbm(vec2 q){ float s = 0., a = .5; for(int i = 0; i < 5; i++){ s += a*vn(q); q = mat2(1.6, 1.2, -1.2, 1.6)*q + 7.3; a *= .5; } return s; }
#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec4 back(vec4 q){ return vec4(-q.xyz, q.w); }

vec3 onto(vec3 p){ p -= uX[3].xyz; return uX[4].xyz + vec3(dot(uX[0].xyz, p), dot(uX[1].xyz, p), dot(uX[2].xyz, p)); }
vec3 page(vec3 q){ q -= uX[4].xyz; return uX[3].xyz + uX[0].xyz*q.x + uX[1].xyz*q.y + uX[2].xyz*q.z; }
float deepened(float z, float far){ return far > uV5.w ? 1. - 1e-4*(1. - z) : z; }
float misty(float far){ return uV2.w*(1. - exp(-pow(max(far - uV3.x, 0.)/uV3.y, 1.4))); }
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
vec3 shown(vec3 c){ return pow(max(c, 0.), vec3(1./2.2)); }

int gCell; vec2 gZ; vec3 gCut; float gLod;
vec3 sheet(vec2 p){ vec2 o = vec2(gCell %${TYPE.cols}, gCell / ${TYPE.cols})*${TYPE.cell}. + ${TYPE.pad}.; return textureLod(uPa, (o + (clamp(p/gZ, -.58, .58) + .5)*${EM}.)/vec2(${TYPE.cols * TYPE.cell}., ${TYPE.rows * TYPE.cell}.), gLod).rgb; }

float dist(vec2 p, out vec2 n){
  vec3 s = sheet(p); float d = (s.r*255. - 128.)*${(TYPE.range / 127 / EM).toFixed(7)}*gZ.x; n = s.gb*2. - 1.004; float l = length(n); n = l > .01 ? n/l : vec2(0., 1.);
  if(p.x - gCut.y > d){ d = p.x - gCut.y; n = vec2(1., 0.); } if(gCut.x - p.x > d){ d = gCut.x - p.x; n = vec2(-1., 0.); } return d;
}
void letter(int k){ vec4 Z = T(k, 1); gCell = int(T(k, 4).w + .5); gZ = vec2(max(Z.x, Z.y*.75), Z.y);   gCut = T(k, 6).xyz; }

bool meet(vec3 p, vec3 d, vec3 h, int most, out float t, out vec2 n){ float w = max(length(d.xy), 1e-5); t = 0.; for(int i = 0; i < most; i++){ vec3 q = p + d*t; if(abs(q.z) > h.z + .002 || any(greaterThan(abs(q.xy), h.xy + .6))) return false; float D = dist(q.xy, n); if(D < .02) return true; t += max(D, .10)/w; } return false; }
`;
const PIECE = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Z = T(k, 1); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return;
  int b = 1 << gl_VertexID; N = (vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0) - .5)*Z.xyz; P = onto(A.xyz + T(k, 4).xyz*uV0.x + rot(T(k, 2), N)); C = vec4(1.);
}`;
const SHADE = `vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Z = T(k, 1), Q = T(k, 2), G = T(k, 3), M = T(k, 5); vec3 eye = page(uEye), at = page(P), c = A.xyz + T(k, 4).xyz*uV0.x, h = Z.xyz*.5, d = normalize(rot(back(Q), at - eye)), e = abs(N)/h, n = vec3(0.); float far = length(at - eye);
  if(e.z >= e.x && e.z >= e.y) n.z = sign(N.z); else if(e.x >= e.y) n.x = sign(N.x); else n.y = sign(N.y); if(dot(n, d) >= 0.) discard;
  float t = 0., D = -9.; vec2 m = vec2(0., 1.); bool face = n.z != 0.; letter(k); gLod = clamp(log2(${EM}./gZ.x*far*uV0.y), 0., 4.);
  if(A.w < 1.5){ D = dist(N.xy, m); if(D > 0. || !face){ if(D > 0. && !meet(N, d, h, 48, t, m)) discard; face = false; n = vec3(m, 0.); } }
  vec3 q = N + d*t, w = c + rot(Q, q), wn = rot(Q, n); float ink = face ? 1. : 0.;
  if(A.w > 2.5){ G = vec4(M.rgb, 0.); if(face && n.z > 0.){ vec4 b = texelFetch(uPc, ivec2(T(k, 3).xy + floor(clamp(q.xy/Z.xy + .5, 0., .9999)*T(k, 3).zw)), 0); if(b.r > .4 && b.g < .2) b.rgb = vec3(0.); G = vec4(lin(b.rgb), .92); } ink = 1.; }

  vec3 o = mix(M.rgb, G.rgb, ink)*(uV1.w + uV3.z)*mix(.34, 1., smoothstep(.02, .30, dot(wn, uV1.xyz)))*(face ? 1. : mix(.74, 1., smoothstep(0., 7., w.z)));
  o = mix(o, G.rgb, G.w*ink); if(A.w < 1.5 && gCut.z > 0.){ float e = min(abs(q.x - gCut.x), abs(q.x - gCut.y)); o = mix(o, vec3(1., .03, .05), gCut.z*smoothstep(9., 0., e)); } o = mix(o, vec3(1.), Z.w); o = mix(o, uV2.rgb, misty(far)); vec4 z = uVP*vec4(onto(w), 1.); gl_FragDepth = deepened(z.z/z.w*.5 + .5, far); return vec4(shown(o), 1.);
}`;

const CAST = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Z = T(k, 1), Q = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec3 c = A.xyz + T(k, 4).xyz*uV0.x; vec2 lo = vec2(1e9), hi = vec2(-1e9);
  for(int j = 0; j < 8; j++){ vec3 q = c + rot(Q, (vec3(j & 1, (j >> 1) & 1, j >> 2) - .5)*Z.xyz); vec2 g = q.xy - uV1.xy*(max(q.z, 0.)/uV1.z); lo = min(lo, g); hi = max(hi, g); }
  P = onto(vec3(mix(lo, hi, vec2(a.x, a.y*.5 + .5)), 0.)); C = vec4(1.);
}`;
const SHADOW = `vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Z = T(k, 1), Q = T(k, 2); vec3 at = page(P), c = A.xyz + T(k, 4).xyz*uV0.x, h = Z.xyz*.5, l = rot(back(Q), uV1.xyz) + 1e-6, p = rot(back(Q), at - c), a1 = (-h - p)/l, b1 = (h - p)/l, lo = min(a1, b1), hi = max(a1, b1);
  float t0 = max(max(lo.x, lo.y), max(lo.z, 0.)), t1 = min(hi.x, min(hi.y, hi.z)); if(t1 <= t0) discard; letter(k); float far = length(P - uEye); gLod = clamp(log2(${EM}./gZ.x*far*uV0.y) + .5, .5, 4.); float t; vec2 n; if(A.w < 1.5 && !meet(p + l*(t0 + .01), l, h, 36, t, n)) discard;
  vec4 z = uVP*vec4(onto(at + vec3(0., 0., .35)), 1.); gl_FragDepth = far > uV5.w ? deepened(gl_FragCoord.z, far) - 3e-7 : z.z/z.w*.5 + .5; return vec4(mix(vec3(1.), uV4.rgb, uV3.w*(1. - T(k, 5).w)*(1. - misty(far))), 1.);
}`;

const SHEET = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ P = onto(vec3(uX[3].xy + vec2(a.x - .5, a.y*.5)*vec2(16000., 10000.), 0.)); N = vec3(0.); C = vec4(1.); }`;
const PAGE = `vec4 shade(){
  float shade = 0.; vec3 w = page(P); vec2 g = vec2(w.x + uV0.x, w.y), f = max(fwidth(g), vec2(1e-3)); float fine = 1./(1. + dot(f, f)*.35), far = length(P - uEye);
  float a = vn(g*vec2(.09, .55) + 3.), b = vn(mat2(.8, .6, -.6, .8)*g*vec2(.12, .7)), s = vn(g*1.9); vec3 o = vec3(.80, .785, .745)*(1. + fine*(.10*(a - .5) + .10*(b - .5) + .12*(s - .5)) + .16*(fbm(g*.0037) - .5));
  o *= 1. - .40*fine*smoothstep(.90, 1., vn(g*.61 + 40.))*vn(g*2.7);
  float k = floor(g.y/${LINE}. + .5), y = abs(g.y - k*${LINE}.), three = step(abs(k), 1.5), wide = mix(1.1, 2.9, three), on = clamp((min(y + .5*f.y, wide) - max(y - .5*f.y, -wide))/f.y, 0., 1.), from = k < -.5 ? uV4.x : k < .5 ? uV4.y : uV4.z, to = k < -.5 ? uX[5].x : k < .5 ? uX[5].y : uX[5].z;

  vec2 away = -uV1.xy/uV1.z; for(int i = 6; i < 10; i++){ vec4 F = uX[i]; if(F.w <= 0.) continue; vec2 p0 = F.xy + away*F.z, e = away*150., q = w.xy - p0; float u = clamp(dot(q, e)/dot(e, e), 0., 1.), d = length(q - e*u), r = F.w*(1. + 1.6*u), soft = 2. + 14.*u + .10*F.z; shade = max(shade, smoothstep(r + soft, r - soft*.4, d)*pow(1. - u, 1.2)*exp(-F.z/160.)); }
  float ink = .82 + .30*(vn(g*vec2(.16, 1.3)) - .5); if(three > .5) o = mix(o, lin(uV5.rgb), on*ink*uV4.w*smoothstep(-2., 2., w.x - from)*smoothstep(-2., 2., to - w.x)); else o = mix(o, vec3(.30, .44, .68), on*.62);
  gl_FragDepth = deepened(gl_FragCoord.z, far); vec3 day = shown(o*(uV1.w + uV3.z)); day = min(day, mix(day, vec3(.50, .51, .59), shade)); return vec4(mix(day, uV2.rgb, misty(far)), 1.);
}`;

export const INK = [0.01, 0.007, 0.016],
  METAL = [0.3, 0.235, 0.48],
  WHITE = [1, 1, 1];

export const letter = (ch, x, y, { z = 0, em = HIGH, h = 20, ...o } = {}) => {
  const ours = ch === '♥',
    cell = ours ? LAST : TYPE.at.indexOf(ch);
  if (cell < 0) throw new Error('type: no letter ' + ch);
  return { cell, c: [x, y, z + h / 2], z: [ours ? em : (em * WIDE) / HIGH, em, h], ...o };
};

export const slab = (c, z, o = {}) => ({ kind: 2, c, z, ...o });

const ENDS = [
    [0, 1, -1, 0, 1, 1],
    [-1, 0, 0, 1, 0, -1],
    [0, 0, -1, 1, 1, 0],
  ],
  struck = (a, b, y, n, { h = 20, em = HIGH, ...o }) =>
    [
      [-4, 4],
      [0, 4],
      [3.5, 3],
    ].map(([m, rows], i) => {
      const e = ENDS[n % 3],
        k = em / HIGH,
        R = em / 12,
        l = a + (e[i] * DOT[0] - WIDE / 2 + 5) * k,
        r = b + (e[i + 3] * DOT[0] + WIDE / 2 - 9) * k;
      return slab([(l + r) / 2, y + (m + 0.5) * R, h * 0.7], [r - l, rows * R + 2, h * 1.4], o);
    });

export const word = (s, x, y, o = {}) => {
  const a = [...s],
    at = (i) => x + (i - (a.length - 1) / 2) * STEP * ((o.em ?? HIGH) / HIGH);
  return a.flatMap((ch, i) => {
    if (ch === ' ') return [];
    if (ch !== '\u2588') return [letter(ch, at(i), y, o)];
    if (a[i - 1] === ch) return [];
    let j = i;
    while (a[j + 1] === ch) j++;
    return struck(at(i), at(j), y, i + j + a.length, o);
  });
};

export const button = (x, y, { k = 2, h = 20, sunk = 0, lit = false, ...o } = {}) => ({
  kind: 3,
  c: [x, y, h / 2 - sunk],
  z: [110 * k, 42 * k, h],
  ink: [110, lit ? 126 : 0, 110],
  own: 42,
  metal: [0.012, 0.01, 0.012],
  ...o,
});

export async function type(S, { n = 256, order = 10 } = {}) {
  const [tex, buttons] = await Promise.all([S.image('assets/type/dots.png'), S.image('assets/hall/buttons.png')]),
    A = table(S, n, 7),
    more = new Float32Array(68),
    o = { n, lib: LIB, texs: [tex, A.tex, buttons], vis: false },
    page = swarm(S, { ...o, n: 1, piece: SHEET, shade: PAGE, order }),
    dark = swarm(S, { ...o, piece: CAST, shade: SHADOW, order: order + 0.1, blend: 'min' }),
    lead = swarm(S, { ...o, seg: 6, piece: PIECE, shade: SHADE, order: order + 0.2 }),
    all = [page, dark, lead];
  const row = (i, r, x) => A.data.set(x, (r * n + i) * 4);
  for (const p of all) p.more = more;
  return {
    all,
    set(list) {
      if (list.length > n) throw new Error(`type: ${list.length} letters`);
      A.data.fill(0);
      list.forEach((q, i) => {
        row(i, 0, [...q.c, q.kind || 1]);
        row(i, 1, [...q.z, q.white || 0]);
        row(i, 2, q.q || [0, 0, 0, 1]);
        row(i, 3, [...(q.ink || INK), q.own || 0]);
        row(i, 4, [...(q.v || [0, 0, 0]), q.cell || 0]);
        row(i, 5, [...(q.metal || METAL), q.pale || 0]);
        row(i, 6, [q.from ?? -1e4, q.to ?? 1e4, q.hot || 0, 0]);
      });
      A.put();
    },
    show(
      c,
      { r, d, o: near, look, at, fov = 50, zoom = 1, ap = 0 },
      {
        ran = 0,
        later = 0,
        nth = 0,
        sun = [0.46, 0.42, 0.78],
        strong = 0.8,
        day = 0.42,
        soft = 0.02,
        fog = [1, 1, 1],
        most = 1,
        start = 700,
        scale = 1500,
        shade = 1,
        dark: dusk = [0.8, 0.775, 0.875],
        lines = [-1e6, -1e6, -1e6],
        ends = [1e6, 1e6, 1e6],
        line = 0.9,
        violet = [0.62, 0.16, 0.74],
        clock = 0,
        open = 1e9,
        feet = [],
      } = {},
    ) {
      Object.assign(c, { x: at[0], y: at[1], z: at[2], zoom, yaw: 0, pitch: 0, roll: 0, fov, ap });
      more.set([...r, 0, ...d, 0, ...near, 0, ...look, 0, ...at, 0, ...ends, 0]);
      for (let i = 0; i < 4; i++) more.set(feet[i] || [0, 0, 0, 0], 24 + 4 * i);
      const l = Math.hypot(...sun),
        s = sun.map((v) => v / l),
        g = Math.hypot(s[0], s[1]),
        u = [s[1] / g, -s[0] / g, 0],
        w = [-s[2] * u[1], s[2] * u[0], s[0] * u[1] - s[1] * u[0]],
        a = 6.2831853 * ((nth * 0.7548776662 + 0.2) % 1),
        e = soft * Math.sqrt((nth * 0.5698402909 + 0.5) % 1),
        L = s.map((v, i) => v + e * (Math.cos(a) * u[i] + Math.sin(a) * w[i])),
        k = Math.hypot(...L);
      for (const p of all)
        Object.assign(p, {
          vis: true,
          v0: [p === page ? ran : later, (2 * Math.tan((fov / 2) * RAD)) / S.H, 0, clock],
          v1: [...L.map((v) => v / k), strong],
          v2: [...fog, most],
          v3: [start, scale, day, shade],
          v4: p === page ? [...lines, line] : [...dusk, 0],
          v5: [...violet, open],
        });
    },
    hide() {
      for (const p of all) p.vis = false;
    },
  };
}
