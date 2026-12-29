import art from '../assets/sprites.json' with { type: 'json' };
import { E, lerp, norm, spring } from '../engine/anim.js';
import { SIX } from './light.js';

const { UNDERTALE, F, Y, W, O, HEART } = art.LOGO;

const cut = (x, w) => UNDERTALE.map((r) => r.slice(x, x + w)),
  bare = (l) => l.map((r) => r.replace(/r/g, '.'));

const STAYS = [
    ['E', 32, cut(32, 8)],
    ['TALE', 52, cut(52, 38)],
  ],
  OLD = [
    ['U', 0, cut(0, 10)],
    ['N', 11, cut(11, 10)],
    ['D', 22, cut(22, 9)],
    ['R', 41, bare(cut(41, 10))],
  ],
  NEW = [
    ['F', -12, F],
    ['L', -3, cut(73, 8)],
    ['O', 6, O],
    ['W', 18, W],
    ['Y', 41, Y],
  ];

const IN_R = [46.5, 3.5],
  IN_O = [11.5, 4.5],
  ALL = [...STAYS, ...OLD, ...NEW, ['heart', 0, HEART]];

export const BOARD = [128, 60],
  ROW = 24;
const LEFT = { UNDERTALE: 0, FLOWEYTALE: 12 };

const rows = (name) => {
  if (name === 'UNDERTALE') return UNDERTALE;
  const g = Array.from({ length: 9 }, () => Array(102).fill('.'));
  for (const [, x, l] of [...STAYS, ...NEW])
    l.forEach((r, y) =>
      [...r].forEach((c, i) => {
        g[y][x + 12 + i] = c;
      }),
    );
  HEART.forEach((r, y) =>
    [...r].forEach((c, i) => {
      if (c === 'r') g[y + 3][22 + i] = c;
    }),
  );
  return g.map((r) => r.join(''));
};
const INK = { '#': [252, 252, 252], '+': [176, 176, 176], r: [224, 42, 42] };

export function print(put, name) {
  const one = (l, x, y) => l.forEach((r, j) => [...r].forEach((c, i) => INK[c] && put(x + i, y + j, ...INK[c])));
  if (name) one(rows(name), 0, ROW);
  else ALL.forEach(([, , l], i) => one(l, ...PLACE[i]));
}
const PLACE = (() => {
  let x = 0,
    y = ROW;
  return ALL.map(([, , l]) => {
    const w = l[0].length;
    if (x + w > BOARD[0]) {
      x = 0;
      y += 12;
    }
    const p = [x, y];
    x += w + 2;
    return p;
  });
})();

export const still = (name) => {
  const n = rows(name)[0].length;
  return `
bool title(vec2 z, out vec4 o){
  vec2 t = (z - vec2(${(704.5 - 9 * LEFT[name]).toFixed(1)}, 205.8))/vec2(9., 8.); o = vec4(0., 0., 0., 1.); if(!(t.x > -1. && t.y > -1. && t.x < ${n + 1}. && t.y < 10.)) return false;
  vec2 c = floor(t); vec4 m = c.x < 0. || c.y < 0. || c.x > ${n - 1}. || c.y > 8. ? vec4(0.) : texelFetch(uPa, ivec2(c) + ivec2(0, ${ROW}), 0); if(m.a > .5){ o = vec4(m.rgb, 1.); return true; }
  bool near = false; for(int i = -1; i < 2; i++) for(int j = -1; j < 2; j++){ vec2 e = c + vec2(i, j); if(e.x >= 0. && e.y >= 0. && e.x < ${n}. && e.y < 9.) near = near || texelFetch(uPa, ivec2(e) + ivec2(0, ${ROW}), 0).a > .5; } return near;
}`;
};

export const LIVE =
  SIX +
  `
const vec4 RECT[${ALL.length}] = vec4[${ALL.length}](${ALL.map(([, , l], i) => `vec4(${PLACE[i][0]}., ${PLACE[i][1]}., ${l[0].length}., ${l.length}.)`).join(', ')});
const float PUT[${ALL.length}] = float[${ALL.length}](${ALL.map(([, x]) => x.toFixed(1)).join(', ')});
vec4 cell(int i, ivec2 c){ vec4 r = RECT[i]; return c.x < 0 || c.y < 0 || c.x >= int(r.z) || c.y >= int(r.w) ? vec4(0.) : texelFetch(uPa, ivec2(r.xy) + c, 0); }
bool title(vec2 z, out vec4 o){
  vec2 t = (z - vec2(704.5, 205.8))/vec2(9., 8.); o = vec4(0., 0., 0., 1.); if(t.x < -16. || t.x > 92. || t.y < -7. || t.y > 20.) return false; bool any = false;
  for(int i = 0; i < ${ALL.length}; i++){
    vec4 r = RECT[i], X = i < 2 ? vec4(0.) : uX[i - 2]; vec2 p = vec2(t.x - PUT[i], t.y); float hot = 0.; bool heart = i == ${ALL.length - 1};
    if(i > 1 && i < 6){ float s = X.x; if(s >= 1. || (s > 0. && t.y > X.z)) continue;
      if(s > 0.){ float to = X.z + 1.5, f = smoothstep(mix(9., -3., min(1., s*2.)), X.z, t.y), top = to*s*s*s, low = mix(9., to, 1. - (1. - s)*(1. - s)); p = vec2((t.x - mix(PUT[i] + r.z*.5, X.y, f))/mix(1., .08, f) + r.z*.5, 9.*(t.y - top)/(low - top)); } }
    else if(heart) p = (t - X.xy)/X.z + 1.5;
    else if(i > 5){ if(X.y <= .02) continue; p = vec2((p.x - r.z*.5)/X.x + r.z*.5, 9. - (9. - p.y)/X.y); hot = X.z; }
    if(p.x < -1. || p.y < -1. || p.x > r.z + 1. || p.y > r.w + 1.) continue; ivec2 c = ivec2(floor(p)); vec4 m = cell(i, c);
    if(m.a > .5){ float h = h12(vec2(c) + float(i)*7.3); o.rgb = hot > 0. ? mix(m.rgb, mix(SIX[int(mod(float(c.x + c.y)*.5 + h*2. + float(i), 6.))], vec3(1.), .25), step(.10 + .9*h, hot*1.15)) : m.rgb; any = true; continue; }
    if(heart && X.w < .5) continue; bool near = false; for(int a = -1; a < 2; a++) for(int b = -1; b < 2; b++) near = near || cell(i, c + ivec2(a, b)).a > .5; if(near){ if(heart) o.rgb = vec3(0.); any = true; }
  }
  return any;
}`;

export const UNDERFOOT = Object.fromEntries(
  [
    ['R', 46],
    ['D', 26.5],
    ['N', 16],
    ['U', 5],
    ['F', -8],
  ].map(([k, x]) => [k, (704.5 + 9 * x) / 1.5]),
);
const TAKEN = 0.17,
  AFTER = 0.1;

export function alter(X, t, T, mouth) {
  const m = [(mouth[0] * 1.5 - 704.5) / 9, (mouth[1] * 1.5 - 205.8) / 8];
  OLD.forEach(([k], i) => X.set([norm(t, T[k], T[k] + TAKEN), m[0], m[1], 0], i * 4));
  const born = { Y: T.R + AFTER, W: T.D + AFTER, O: T.N + AFTER, L: T.U + AFTER, F: T.F };
  NEW.forEach(([k], i) => {
    const u = t - born[k],
      g = u < 0 ? 0 : spring(u + 0.012, 0.2, 0.45);
    X.set([1 + 0.3 * (1 - g), g, u < 0 ? 0 : Math.exp(-u / 0.13), 0], (4 + i) * 4);
  });

  const a = spring(t - T.D + 0.02, 0.22, 0.5) * (t > T.D - 0.02 ? 1 : 0),
    b = E.out(norm(t, T.N - 0.02, T.N + 0.12)),
    mid = 26.5,
    x = lerp(lerp(IN_R[0], mid, a), IN_O[0], b),
    y = lerp(IN_R[1], IN_O[1], b),
    u = t - T.N - AFTER,
    held = u > 0 ? 0.35 * Math.exp(-u / 0.09) * Math.cos(u * 30) : 0;
  X.set([x, y, 1 + held + (t > T.R ? 0.45 * Math.exp(-(t - T.R) / 0.07) : 0), t > T.R ? 1 : 0], 36);
}
