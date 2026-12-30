import art from '../assets/sprites.json' with { type: 'json' };
import { FACES as NAMES } from '../data/faces.js';

const { GAME, OVER } = art.LAUGH;

export const DOT = [40 / 3, 12],
  CORNER = [445 / 1.5, 54];

export const M = [32, 5],
  NEAR = 4.85;

export const JAW = [0, 4, 10, 17];

const HA = [
  '#....#....##..',
  ...Array(2).fill('#....#...#..#.'),
  ...Array(4).fill('#....#..#....#'),
  '######..#....#',
  '#....#..######',
  ...Array(6).fill('#....#..#....#'),
];
const CELL = [20, 18],
  FACE = [64, 58],
  LETTERS = 20,
  FACES = 43;

const WALL = `
float face(vec2 c){ vec2 u = floor(c/uV4.x + vec2(31.5, 21.5)); if(u.x < 0. || u.y < 0. || u.x >= ${FACE[0]}. || u.y >= ${FACE[1]}.) return uV4.w; vec4 f = texelFetch(uPa, ivec2(u) + ivec2(${FACE[0]}*int(uV3.x), ${FACES}), 0); return f.a < .5 ? uV4.w : f.r > .5 ? 1. : .02; }
float ink(vec2 q){
  float n = exp2(uV2.x), shiver = uV1.z*(uV2.x > .5 ? clamp(uV2.y, 0., 1.) : 1.), run = uV2.z*n, best = 0.; vec2 P = (q - uV0.xy)/uV0.zw*n; P.y += run; bool first = uV2.x < .5, apart = !first && uV2.y < .999; if(first && P.y > 11.) P.x -= .25*(1. - uV1.x); if(uV4.z > 0.) P.x += floor((h12(vec2(floor(P.y/3.), uV1.w)) - .5)*2.*uV4.z)*step(.62, h12(vec2(floor(P.y/3.) + 7., uV1.w)));
  vec2 J = floor(P*.5), base = apart ? J*2. : floor(P - .5);
  for(int k = 0; k < 4; k++){
    vec2 I = base + vec2(k & 1, k >> 1), C = I + .5; float s = uV2.w; if(apart){ C = mix(J*2. + 1., C, uV2.y); s *= mix(2., 1., uV2.y); } float thin = apart ? mix(.42, 1., clamp(uV2.y, 0., 1.)) : 1.; vec2 at = C - vec2(0., run); float b = 1., gone = uV1.x;
    if(first){ bool letter = I.x >= 0. && I.y >= 0. && I.x < 52. && I.y < 22. && texelFetch(uPa, ivec2(I) + ivec2(0, ${LETTERS}), 0).r > .5; if(!letter){ float up = clamp((I.y + .5 + 1.2*h12(I + 3.) - uV1.y)*.9, 0., 1.); if(up <= 0.) continue; s *= up; gone = 1.; } }
    else if(uV2.x > 1.5 && uV3.y > 0.){ vec2 c = at - uV3.zw; b = mix(1., face(c), uV3.y); gone -= .24*step(.9, b)*uV3.y; float x = (length(c*vec2(1., .9)) - uV5.x)/uV5.z; s *= 1. + uV5.y*exp(-x*x); }
    vec2 d = P - C; if(shiver > 0.){ vec3 j = vec3(h12(I*1.7 + uV1.w), h12(I.yx*2.3 + uV1.w + 9.), h12(I*3.1 + uV1.w*1.3)) - .5; d -= j.xy*2.*shiver; float a = j.z*7.*shiver, c = cos(a), e = sin(a); d *= uV0.zw; d = vec2(d.x*c + d.y*e, d.y*c - d.x*e)/uV0.zw; }
    vec2 g = floor((d/s + .5)*vec2(${CELL[0]}., ${CELL[1]}.)); if(g.x < 0. || g.y < 0. || g.x >= ${CELL[0]}. || g.y >= ${CELL[1]}.) continue; if(texelFetch(uPa, ivec2(g), 0).g <= 1. - gone) best = max(best, b*thin);
  } return best;
}
vec4 draw(vec2 q){ vec2 f = (abs(gx) + abs(gy))*.25; float v = (ink(q + f*vec2(-1., -.5)) + ink(q + f*vec2(1., .5)) + ink(q + f*vec2(-.5, 1.)) + ink(q + f*vec2(.5, -1.)))*.25; return vec4(vec3(v)*uV4.y, 1.); }`;

export async function laugh(S, o = {}) {
  const W = FACE[0] * JAW.length,
    H = FACES + FACE[1],
    px = new Uint8Array(W * H * 4),
    put = (x, y, r, g, a = 255) => px.set([r, g, 0, a], (y * W + x) * 4),
    ink = [];
  HA.forEach((r, y) => [...r].forEach((c, i) => c === '#' && ink.push([i + 3, y + 2])));
  const d = Array.from({ length: CELL[0] * CELL[1] }, (_, i) =>
      Math.min(...ink.map(([x, y]) => Math.hypot(x - (i % CELL[0]), y - Math.floor(i / CELL[0])))),
    ),
    top = Math.max(...d);
  d.forEach((v, i) => put(i % CELL[0], Math.floor(i / CELL[0]), v ? 0 : 255, Math.ceil((v / top) * 255)));
  GAME.forEach((r, y) => [...r].forEach((c, x) => c === '#' && put(x, LETTERS + y, 255, 0)));
  OVER.forEach((r, y) => [...r].forEach((c, x) => c === '#' && put(x + 2, LETTERS + 12 + y, 255, 0)));
  const im = new Image();
  im.src = 'assets/flowey/flower.png';
  await im.decode();
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = FACE[1];
  const c = cv.getContext('2d', { willReadFrequently: true }),
    rows = (i, name, a, b, y) => {
      const q = NAMES.indexOf(name);
      c.drawImage(im, (q % 8) * 64, Math.floor(q / 8) * 64 + a, 64, b - a, i * 64, y, 64, b - a);
    };
  JAW.forEach((n, i) => {
    if (!n) return rows(i, 'grin0', 8, 44, 0);
    rows(i, 'maw1', 8, 35, 0);
    for (let j = 0; j < n; j++) rows(i, 'maw1', 34, 35, 27 + j);
    rows(i, 'maw1', 35, 48, 27 + n);
  });
  const f = c.getImageData(0, 0, W, FACE[1]).data;
  for (let i = 0; i < W * FACE[1]; i++)
    if (f[i * 4 + 3] > 127) put(i % W, FACES + Math.floor(i / W), f[i * 4] > 127 ? 255 : 0, 0);
  const p = S.add({ frag: WALL, texs: [S.data(W, H, px)], w: 1280, h: 720, px: 640, py: 360, vis: false, ...o }),
    z0 = [CORNER[0] + M[0] * DOT[0], CORNER[1] + M[1] * DOT[1]],
    place = (near) => {
      const u = near <= 1 ? 0 : (1 - 1 / near) / (1 - 1 / NEAR);
      return [z0[0] + (640 - z0[0]) * u - M[0] * DOT[0] * near, z0[1] + (360 - z0[1]) * u - M[1] * DOT[1] * near];
    };
  return {
    p,
    on(near, [x, y]) {
      const [a, b] = place(near);
      return [a + (x - CORNER[0]) * near, b + (y - CORNER[1]) * near, near];
    },
    row(near, y) {
      return (y - place(near)[1]) / (DOT[1] * near);
    },
    set({
      near = 1,
      eaten = 0,
      tide = 99,
      shiver = 0,
      n = 0,
      times = 0,
      apart = 1,
      run = 0,
      size = 1,
      face = 0,
      seen = 0,
      k = 1,
      light = 1,
      slip = 0,
      dim = 0.2,
      ring = [0, 0, 5],
      up = [0, 0],
    }) {
      const [a, b] = place(near);
      p.vis = true;
      p.v0 = [a, b, DOT[0] * near, DOT[1] * near];
      p.v1 = [eaten, tide, shiver, n];
      p.v2 = [times, apart, run, size];
      p.v3 = [face, seen, M[0] * 4 + up[0], M[1] * 4 + up[1]];
      p.v4 = [k, light, slip, dim];
      p.v5 = [...ring, 0];
    },
  };
}
