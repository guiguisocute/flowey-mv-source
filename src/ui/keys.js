import { swarm, table } from '../engine/swarm.js';
import { LIGHT } from './giant.js';
import { DOTS, HALL, glyph } from './pix.js';
import { qmul, qx, qy, qz, qrot } from './voxel.js';
import { DESK } from '../data/desk.js';

export const U = 70,
  WIDE = 11.5,
  DEEP = 5,
  FOUR = ['fight', 'act', 'item', 'mercy'];
const line = (s) => [...s].map((c) => [c, 1]),
  ROWS = [
    [...line('1234567890'), ['back', 1.5]],
    [['tab', 0.5], ...line('QWERTYUIOP'), ['[', 1]],
    [['caps', 0.75], ...line('ASDFGHJKL'), ['enter', 1.75]],
    [['shift', 1.25], ...line('ZXCVBNM,.'), ['shift2', 1.25]],
    [
      ['left', 0.75],
      ['fight', 1.6],
      ['act', 1.6],
      ['space', 3.6],
      ['item', 1.6],
      ['mercy', 1.6],
      ['right', 0.75],
    ],
  ];

export const KEYS = {};
ROWS.forEach((r, j) => {
  let x = -WIDE / 2;
  for (const [n, w] of r) {
    KEYS[n] = { i: Object.keys(KEYS).length, u: (x + w / 2) * U, v: (j - DEEP / 2 + 0.5) * U, w: w * U, row: j };
    x += w;
  }
});
export const NAMES = Object.keys(KEYS).sort((a, b) => KEYS[a].i - KEYS[b].i),
  HIGH = 34,
  FOOT = 4,
  GAP = 7,
  INSET = 9.5,
  DOWN = 19;

export const board = ({ at, tilt = 62, roll = 0, yaw = 0 }) => ({ at, q: qmul(qmul(qy(yaw), qz(roll)), qx(tilt)) });

export const out = (b, u, v, w = 0) => {
  const p = qrot(b.q, [u, v, w]);
  return [b.at[0] + p[0], b.at[1] + p[1], b.at[2] + p[2]];
};
export const into = (b, p) =>
  qrot([-b.q[0], -b.q[1], -b.q[2], b.q[3]], [p[0] - b.at[0], p[1] - b.at[1], p[2] - b.at[2]]);

export const top = (b, n, h = 0, press = 0) => out(b, KEYS[n].u, KEYS[n].v, FOOT + HIGH - DOWN * press + h);

export const behind = (b, e, p, w = FOOT + HIGH) => {
  const a = into(b, e),
    c = into(b, p),
    k = (w - a[2]) / (c[2] - a[2]),
    u = a[0] + (c[0] - a[0]) * k,
    v = a[1] + (c[1] - a[1]) * k;
  let best = null,
    d = 1e9;
  for (const n of NAMES) {
    const q = KEYS[n],
      x = Math.max(0, Math.abs(u - q.u) - q.w / 2),
      y = Math.max(0, Math.abs(v - q.v) - U / 2),
      l = Math.hypot(x, y) + 1e-3 * Math.hypot(u - q.u, v - q.v);
    if (l < d) {
      d = l;
      best = n;
    }
  }
  return { n: best, off: d, u, v };
};

const SIGNS = {
  back: '4:4,5:3-4,6:2-3,7:1-14,8:1-14,9:2-3,10:3-4,11:4',
  enter: '2:13-14,3:13-14,4:4 13-14,5:3-4 13-14,6:2-3 13-14,7:1-14,8:1-14,9:2-3,10:3-4,11:4',
  shift: '3:7-8,4:6-9,5:5-10,6:4-11,7:3-12,8:6-9,9:6-9,10:6-9,11:6-9',
  caps: '7:6-9,8:6-9',
  tab: '7:6-9,8:6-9',
};
SIGNS.shift2 = SIGNS.shift;
function letters(S) {
  const px = new Uint8Array(256 * 64 * 4),
    dot = (i, x, y) => {
      const X = (i % 16) * 16 + x,
        Y = (i >> 4) * 16 + y;
      if (x >= 0 && x < 16 && y >= 0 && y < 16) px.fill(255, (Y * 256 + X) * 4, (Y * 256 + X) * 4 + 4);
    };
  for (const n of NAMES) {
    const { i } = KEYS[n],
      s = SIGNS[n];
    if (s)
      for (const r of s.split(',')) {
        const [y, xs] = r.split(':');
        for (const p of xs.split(' ')) {
          const [a, b = a] = p.split('-').map(Number);
          for (let x = a; x <= b; x++) dot(i, x, +y);
        }
      }
    else if (n.length === 1) {
      const g = glyph(n);
      let x0 = 16,
        x1 = 0,
        y0 = 16,
        y1 = 0;
      g.rows.forEach((r, y) => {
        for (let x = 0; x < 16; x++)
          if (r & (1 << (15 - x))) {
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
          }
      });
      g.rows.forEach((r, y) => {
        for (let x = 0; x < 16; x++)
          if (r & (1 << (15 - x))) dot(i, x + Math.round((15 - x0 - x1) / 2), y + Math.round((15 - y0 - y1) / 2));
      });
    }
  }
  return S.data(256, 64, px);
}

const COUNT = NAMES.length * 2 + 5,
  BOX =
    LIGHT +
    DOTS +
    `
const int ALL = ${COUNT};
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
float mirror(float x){ return 1. - abs(mod(x, 2.) - 1.); }

float ends(float x, float w){ const float s =${(U - GAP).toFixed(1)}; float a = x + w*.5, b = w*.5 - x, r = min(.35*s, w*.5); if(a < r) return a/s; if(b < r || w <= 2.*r) return 1. - b/s; float n = max(1., floor((w - 2.*r)/(.3*s)/2.)*2. + 1.); return .35 + .3*mirror((a - r)/(w - 2.*r)*n); }
`,
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Z = T(k, 2); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0.) return;
  int b = 1 << gl_VertexID; N = vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0) - .5; vec3 l = N*Z.xyz; if(N.z > 0.) l.xy -= sign(l.xy)*Z.w; P = A.xyz + rot(T(k, 1), l); C = vec4(l, 1.);
}`,
  SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 Q = T(k, 1), Z = T(k, 2), K = T(k, 3), G = T(k, 4), E = T(k, 5), lamp = T(ALL, 0), tint = T(ALL, 1), wide = T(ALL, 4); vec3 l = C.xyz, fw = fwidth(l), e = abs(N), n, col, W = T(ALL, 5).xyz; vec2 h = Z.xy*.5 - Z.w; bool up = e.z >= e.x && e.z >= e.y; if(up && N.z < 0.) discard;
  float lod = max(log2(max(max(fw.x, min(fw.y, 2.*fw.x)), .01)*2.03), 0.), own = 0., ao = mix(.20, 1., smoothstep(-.5, .42, N.z)), shine = 0.; vec2 q = floor(up ? l.xy/1.4 : vec2(e.x >= e.y ? l.y : l.x, l.z)/1.4);
  if(up) n = vec3(0., 0., 1.); else if(e.x >= e.y) n = normalize(vec3(sign(N.x)*Z.z, 0., Z.w)); else n = normalize(vec3(0., sign(N.y)*Z.z, Z.w));
  if(K.x < .5){
    ivec2 v = ivec2(int(K.z)%4, int(K.z)/4); vec2 c = vec2(ends(l.x, Z.x), l.y/Z.y + .5); col = textureLod(uPa, (vec2(v) + clamp(c, .015, .985))*128./1024., min(lod, 4.)).rgb; shine = .10;
    if(up){ vec2 r = l.xy/h; n = vec3(-r.x*.26, -r.y*.14, 1.); vec2 o = smoothstep(h - 3.4, h, abs(l.xy)); n.xy += sign(l.xy)*o*.8; n = normalize(n); }
    if(K.y < -.5){ col = vec3(dot(col, vec3(.3, .59, .11)))*vec3(.16, .15, .15); shine = .35; }
    if(up && K.y < -.5){ vec2 u = l.xy/.80 + vec2(55., 21.); vec4 t = dots(uPd, u, fw.xy/.80, vec4(110.*(-K.y - 1.), 0., 110., 42.)); col = mix(col, t.rgb/max(t.a, .01), t.a); own = .55*t.a*max(t.r, t.g)*(1. - .85*G.x); }
    else if(up){ vec2 u = floor(l.xy/2.1 + 8.); if(u.x >= 0. && u.y >= 0. && u.x < 16. && u.y < 16.){ int s = int(K.y + .5); float a = texelFetch(uPb, ivec2(s%16, s/16)*16 + ivec2(u), 0).a, worn = vn(u*.55 + K.w*9.); col = mix(col, vec3(.11, .075, .055), a*mix(.95, .30, smoothstep(.72, .86, worn))); } }
    col = mix(col, vec3(dot(col, vec3(.3, .59, .11)))*.62, G.x);
    if(up && E.x > 0.){
      vec2 p = l.xy; float w = 21., y = E.x*13.5*(1. - pow(min(abs(p.x)/w, 1.), 2.2)), d = y - abs(p.y - .8); if(abs(p.x) < w && d > 0.){ vec2 b = p - E.yz; float r = length(b); if(r < 11.*E.w) b *= .72; col = textureLod(uPa, (vec2(${
        DESK.eye
          ? DESK.eye
              .slice(0, 2)
              .map((v) => v + '.')
              .join(', ')
          : '0., 0.'
      }) + clamp(.5 + b/46., .02, .98)*256.)/1024., 0.).rgb*(.45 + .55*smoothstep(0., 5., d + 2.*step(0., p.y))); shine = 0.; n = normalize(vec3(p/40., 1.)); } else if(d > -2.6 && abs(p.x) < w + 2.) col *= .42; }
    if(up && G.y > 0. && abs(l.y + .10*l.x) < 2.6 && l.x < mix(-h.x, h.x, G.y)){ col = vec3(1., .03, .05); own = 1.; }
  } else if(K.x < 1.5){ vec2 c = vec2(mirror(l.x/300. + .3), mirror(l.y/300. + .8)); col = textureLod(uPa, (vec2(512., 0.) + clamp(c, .01, .99)*512.)/1024., lod*.9).rgb*.72; ao = .62; }
  else if(K.x < 2.5){ float a = vn(l.xy*.035 + K.w), b = vn(l.xy*.21 + 5.); col = vec3(.80, .72, .57)*(.66 + .34*a)*(.88 + .18*b); shine = .10; ao = mix(.35, 1., N.z + .5); if(up){ vec2 o = smoothstep(h - 4., h, abs(l.xy)); n = normalize(vec3(sign(l.xy)*o*.8, 1.)); } }
  else { vec2 p = abs(l.xy); col = up && min(p.x, p.y) < 3. && max(p.x, p.y) < 11. ? vec3(.60, .47, .30) : vec3(.15, .11, .09); }
  vec3 wn = rot(Q, n), A = pow(col, vec3(2.2)), o = pow(lit(col, wn, P, up ? .20 : .55, shine, q), vec3(2.2)), d = lamp.xyz - P; float m = length(d); d /= m; o += (A*(.10 + .90*max(dot(wn, d), 0.)) + shine*.5*pow(max(dot(wn, normalize(d + normalize(uEye - P))), 0.), 22.))*tint.rgb*lamp.w*fall(m, tint.w); o *= ao*G.z;
  if(K.x < .5) for(int j = 6; j < 9; j++){ vec4 D = T(k, j); if(D.x > 0.){ vec2 a = l.xy - D.zw; o *= 1. - D.x*exp(-dot(a, a)/(D.y*D.y)); } }
  for(int j = 0; j < 2; j++){ vec4 s = T(ALL, 2 + j); if(s.w <= 0.) continue; vec3 a = P - s.xyz; a -= W*dot(a, W); float r = j == 0 ? wide.x : wide.y; o *= 1. - s.w*exp(-dot(a, a)/(r*r)); }
  o = max(o, A*own); o = mix(o, vec3(1.), G.w); float x = max(o.r, max(o.g, o.b)); if(x < 2e-5) return vec4(0., 0., 0., 1.); float y = pow(x, .4545); return vec4(pow(o/x, vec3(.4545))*(y > 1. ? y : steps(y, uV3.z, q)), 1.);
}`;

export async function keys(S, him, { order = 10.03, ...o } = {}) {
  const [photo, four] = await Promise.all([S.image('assets/desk/caps.png'), S.image(HALL + 'buttons.png', true)]),
    A = table(S, COUNT + 1, 9),
    row = (i, r, v) => A.data.set(v, (r * A.w + i) * 4);
  const p = him.lend(
      swarm(S, {
        n: COUNT,
        seg: 6,
        lib: BOX,
        piece: PIECE,
        shade: SHADE,
        texs: [photo, letters(S), A.tex, four],
        order,
        x: 0,
        y: 0,
        px: 0,
        py: 0,
        s: 1,
        vis: false,
        ...o,
      }),
    ),
    n = NAMES.length,
    X = (WIDE * U) / 2,
    Y = (DEEP * U) / 2,
    M = 30;

  const REST = [
    [0, 0, -9, 2 * X + 2 * M, 2 * Y + 2 * M, 18, 0, 1],
    [0, -Y - M / 2 - 2, 4, 2 * X + 2 * M + 8, M, 36, 4, 2],
    [0, Y + M / 2 + 2, 0, 2 * X + 2 * M + 8, M, 28, 4, 2],
    [-X - M / 2 - 2, 0, 2, M, 2 * Y + 4, 32, 4, 2],
    [X + M / 2 + 2, 0, 2, M, 2 * Y + 4, 32, 4, 2],
  ];
  return {
    p,
    set({
      board: b,
      press = {},
      gone = {},
      grey = {},
      struck = {},
      light = {},
      white = {},
      eyes = {},
      lies = {},
      lamp = {},
      shades = [],
      clock = 0,
    }) {
      A.data.fill(0);
      NAMES.forEach((name, i) => {
        const k = KEYS[name],
          q = press[name] || 0,
          [d, lx = 0, ly = 0] = Array.isArray(q) ? q : [q],
          f = gone[name],
          out_ = name in gone,
          four_ = FOUR.indexOf(name),
          e = eyes[name];
        if (!out_ || f) {
          row(i, 0, [...(out_ ? f.at : out(b, k.u, k.v, FOOT + HIGH / 2 - DOWN * d)), 1]);
          row(i, 1, out_ ? f.q : lx || ly ? qmul(b.q, qmul(qy(lx), qx(-ly))) : b.q);
          const z = out_ ? (f.s ?? 1) : 1;
          row(i, 2, [(k.w - GAP) * z, (U - GAP) * z, HIGH * z, INSET * z]);
        }
        row(i, 3, [0, four_ < 0 ? i : -1 - four_, (i * 7 + k.row * 3) % 16, i]);
        row(i, 4, [grey[name] || 0, struck[name] || 0, light[name] ?? 1, white[name] || 0]);
        if (e) row(i, 5, [e[0], e[1] || 0, e[2] || 0, e[3] ?? 1]);
        if (lies[name])
          (typeof lies[name][0] === 'number' ? [lies[name]] : lies[name])
            .slice(0, 3)
            .forEach((v, j) => row(i, 6 + j, v));
        if (out_) {
          row(n + i, 0, [...out(b, k.u, k.v, 7), 1]);
          row(n + i, 1, b.q);
          row(n + i, 2, [26, 26, 14, 3]);
          row(n + i, 3, [3, 0, 0, i]);
          row(n + i, 4, [0, 0, 1, 0]);
        }
      });
      REST.forEach(([u, v, w, a, c, h, inset, what], j) => {
        const i = 2 * n + j;
        row(i, 0, [...out(b, u, v, w), 1]);
        row(i, 1, b.q);
        row(i, 2, [a, c, h, inset]);
        row(i, 3, [what, 0, 0, 3 + 7 * j]);
        row(i, 4, [0, 0, 1, 0]);
      });
      const { at = [640, 100, 700], strength = 1, colour = [0.8, 0.92, 1], reach = 700 } = lamp;
      row(COUNT, 0, [...at, strength]);
      row(COUNT, 1, [...colour, reach]);
      const w = [1, 1];
      shades.slice(0, 2).forEach(([x, y, z, dark, wide], j) => {
        row(COUNT, 2 + j, [x, y, z, dark]);
        w[j] = wide;
      });
      row(COUNT, 4, [...w, clock, 0]);
      row(COUNT, 5, [...qrot(b.q, [0, 0, 1]), 0]);
      A.put();
    },
    show(on = true) {
      p.vis = on;
    },
  };
}
