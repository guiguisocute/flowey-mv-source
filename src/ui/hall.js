import { swarm } from '../engine/swarm.js';
import { DOTS, HALL, FL, sprite } from './pix.js';

export const G = 1.448,
  GX = (x) => 640 + (x - 480) * G,
  GY = (y) => 360 + (y - 200.34) * G,
  DOT = 2 * G;
export const J = 1.4387,
  JX = (x) => 640 + (x - 480) * J,
  JY = (y) => 360 + (y - 204.95) * J;

export const D = 360 / Math.tan((13 * Math.PI) / 180),
  far = (z) => (D - z) / D;

export const deep = (x, y, z) => {
  const f = far(z);
  return { x: 640 + (x - 640) * f, y: 360 + (y - 360) * f, z, s: f, px: 0, py: 0 };
};

export const seen = (c, sx, sy, z = 0) => {
  const m = D / (D / c.zoom - z);
  return [c.x + (sx - 640) / m, c.y + (sy - 360) / m, m];
};
export const JARS = {
    green: [194, 125],
    yellow: [222, 170],
    orange: [252, 215],
    empty: [288, 260],
    purple: [692, 200],
    blue: [726, 150],
    aqua: [760, 100],
  },
  KINDS = ['green', 'yellow', 'orange', 'purple', 'blue', 'aqua'];

export const soulAt = (k) => [JX(JARS[k][0]), JY(JARS[k][1] - 31)];

const COLUMN = `
const vec3 STONE = vec3(.145, .114, .192), LOW = vec3(.102, .078, .141), GOLD = vec3(.431, .322, .125);
vec4 draw(vec2 q){
  vec2 k = vec2(42., uSize.y/uSize.x*42.)/uSize, w = q*k, f = (abs(gx) + abs(gy))*k; float v = clamp((w.y - 2.)/(uSize.y*k.y - 2.), 0., 1.), a = v < .75 ? 1. : 1. - (v - .75)*4.*uV0.y;
  vec4 o = vec4(mix(STONE, LOW, min(v/.75, 1.)), 1.)*a*clamp(.5 + (19. - abs(w.x - 21.))/f.x, 0., 1.); float g = clamp(.5 + (3. - w.y)/f.y, 0., 1.); o = mix(o, vec4(GOLD, 1.), g); o.rgb *= uV0.x; return o;
}`;
const LIGHT = `vec4 draw(vec2 q){ vec3 c = textureGrad(uPa, q/uSize, gx/uSize, gy/uSize).rgb; return vec4(c*uV0.rgb, 1.); }`;

export async function hall(S) {
  const [lt, jt] = await Promise.all([S.image(HALL + 'hall_light.png'), S.image(HALL + 'jars.png', true)]),
    names = Object.keys(JARS),
    all = (f) => Object.fromEntries(names.map((k, i) => [k, f(k, i, ...JARS[k])]));
  const light = S.add({ frag: LIGHT, texs: [lt], w: 1280, h: 720, ...deep(0, 0, -420), v0: [1, 1, 1, 0], order: 0 });
  const columns = all((k, i, x, y) =>
    S.add({
      frag: COLUMN,
      w: 42 * J,
      h: (446 - y) * J,
      ...deep(JX(x - 21), JY(y - 2), -170),
      v0: [0.76, 1, 0, 0],
      order: 1,
    }),
  );
  const jars = all((k, i, x, y) =>
    sprite(S, jt, {
      rect: [0, i * 31, 15, 31],
      k: 2 * J,
      order: 2,
      v2: [0, 0, 0, 0.8],
      ...deep(JX(x - 15), JY(y - 62), -150),
    }),
  );
  return { light, columns, jars };
}

export async function trident(S) {
  const t = await S.image(HALL + 'trident.png', true);
  return sprite(S, t, { k: G, order: 6, x: GX(244), y: GY(204) });
}

const KING = `

void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float W = uV0.w; vec2 c = vec2(mod(i, W), floor(i/W)); vec4 t = texelFetch(uPa, ivec2(c), 0); N = vec3(0., 0., 1.); P = vec3(0.); C = vec4(0.); if(t.a < .5) return;
  float row = uV1.z + c.y*uV1.w, h = h12(c + 3.), h2 = h12(c*1.7 + 40.), hr = h12(vec2(floor(c.y), 7.)), go = uV1.x + row*uV1.y + h*.10, s = uT - go; bool ink = t.r < .5;
  vec2 o = uV0.xy + (c + .5)*uV0.z; float k = 1.;
  if(s > 0.){
    if(ink) return; float slip = min(s/.13, 1.); o.x += (hr - .5)*floor(slip*4. + .5)*uV0.z*7.*(.4 + h); o.y -= floor(slip*2.)*uV0.z*(hr*1.4);
    float d = .74 + .5*h2, e = clamp((s - .09)/d, 0., 1.); if(e >= 1.) return; vec2 to = uV2.xy + vec2((h - .5)*26., 0.), v = to - o; float g = e*e*(.35 + .65*e);
    vec2 up = vec2((h2 - .5)*150., -46. - 90.*h)*sin(3.14159*min(e*1.25, 1.))*(1. - e*.55); vec2 side = vec2(-v.y, v.x)/max(length(v), 1.)*sin(3.14159*e)*(h2 - .45)*90.;
    o += v*g + up + side; k = mix(1., .62, e); C.rgb = mix(vec3(.93), vec3(.60, .57, .66), smoothstep(0., .8, e)); C.a = 1.; if(h > .86 && e < .06) return;
  } else C = vec4(t.rgb*vec3(.925, .925, .93), 1.);
  P = vec3(o + (vec2(a.x, a.y*.5 + .5) - .5)*uV0.z*k*1.002, 0.); P.xy += uV2.zw;
}`;
export async function king(S) {
  const [b, f1, f2, f3] = await Promise.all(
    ['king_body', 'king_face_smile', 'king_face_eyes', 'king_face_soft'].map((n) => S.image(HALL + n + '.png', true)),
  );
  const mk = (tex, x, y, order) => {
    const [w, h] = tex.size,
      row0 = (y - 62) / 202;
    return swarm(S, {
      n: w * h,
      seg: 1,
      piece: KING,
      shade: 'vec4 shade(){ return C; }',
      texs: [tex],
      order,
      v0: [GX(x), GY(y), DOT, w],
      v1: [1e9, 1.2, row0, 2 / 202],
      v2: [640, 640, 0, 0],
    });
  };
  return { body: mk(b, 296, 70, 4), smile: mk(f1, 432, 63, 5), eyes: mk(f2, 432, 63, 5), soft: mk(f3, 432, 63, 5) };
}

const RING =
  DOTS +
  `

void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float w = 6.28318*i/uV1.z - 1.5707963 + uV0.w; vec2 q = vec2(a.x - .5, a.y*.5)*12.*uV1.x;
  if(uV1.y < .5){ float k = clamp((uV2.x - i*uV2.z)/.14, 0., 1.), b = k - 1.; if(k <= 0.){ P = N = vec3(0.); C = vec4(0.); return; } q *= .75*(.3 + .7*(1. + 2.70158*b*b*b + 1.70158*b*b)); } else q *= .8;
  P = vec3(uV0.xy + vec2(cos(w), sin(w))*(i < .5 && uV2.y > 0. ? uV2.y : uV0.z) + q, uV1.w); N = vec3(0., 0., 1.); C = vec4(a.x, a.y*.5 + .5, (uV2.x - i*uV2.z)*7. + i, 1.);
}`;
const PELLET =
  DOTS +
  `
vec4 shade(){ vec2 f = abs(dFdx(C.xy)) + abs(dFdy(C.xy)); if(uV1.y < .5){ vec2 q = (floor(C.xy*18.) + .5)/2. - 4.5; q = abs(mat2(cos(C.z), -sin(C.z), sin(C.z), cos(C.z))*q); return max(q.x, q.y) < 3. && q.x + q.y < 5. ? vec4(.93) : vec4(0.); } vec4 r = vec4(0., 0., 12., 12.); return (uV1.y < 1.5 ? dots(uPa, C.xy*12., f*12., r) : dots(uPb, C.xy*12., f*12., r))*.97; }`;
export async function ring(S, o = {}) {
  const T = await Promise.all([0, 1].map((i) => S.image(`${FL}Attacks/spr_spinbullet_${i}.png`, true)));
  return swarm(S, {
    n: 40,
    seg: 1,
    piece: RING,
    shade: PELLET,
    texs: T,
    order: 9,
    v0: [640, 360, 100, 0],
    v1: [DOT, 0, 40, 0],
    v2: [0, 0, 1 / 30, 0],
    ...o,
  });
}

const BURST = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float s = uT - uV0.z, h = h12(vec2(i, 1.)), h2 = h12(vec2(i, 2.)), h3 = h12(vec2(i, 3.)), d = uV1.w*(.45 + .55*h3), e = s/d; N = vec3(0., 0., 1.); P = vec3(0.); C = vec4(0.); if(s < 0. || e >= 1.) return;
  float w = 6.28318*h, v = uV0.w*(.15 + .85*h2*h2), g = 1. - pow(1. - min(e, 1.), 2.6); vec2 o = uV0.xy + (vec2(h12(vec2(i, 5.)), h12(vec2(i, 6.))) - .5)*uV3.zw + vec2(cos(w), sin(w))*v*g + uV3.xy*g*(.3 + .7*h2); o.y += uV1.z*s*s;
  float z = uV1.x*(h3 > .8 ? 2. : 1.); o = (floor(o/uV1.x) + .5)*uV1.x; P = vec3(o + vec2(a.x - .5, a.y*.5)*z, uV1.y); vec3 c = h > uV2.w ? uV2.rgb : vec3(1.); C = vec4(c, 1.)*(e > .72 && fract(e*17. + h) < .5 ? 0. : 1.);
}`;
export const burst = (S, n, o = {}) =>
  swarm(S, {
    n,
    seg: 1,
    piece: BURST,
    shade: 'vec4 shade(){ return C; }',
    v0: [0, 0, 1e9, 100],
    v1: [DOT, 0, 300, 0.7],
    v2: [1, 1, 1, 0.5],
    v3: [0, 0, 0, 0],
    ...o,
  });
