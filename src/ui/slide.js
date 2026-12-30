import { swarm } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { DOTS, FL, glyph } from './pix.js';

export const W = 200,
  H = 110,
  K = 3,
  AT = [340, 84],
  SOIL = 101,
  HOLE = [640, AT[1] + SOIL * K],
  SIDE = 160;

export const TEXT = [60, 160],
  GAP = 2,
  LEAD = 18;
const LAMP = `
float lampAt(vec2 g, vec4 l, float edge){ vec2 d = (g - l.xy)*vec2(1., 1.25); float b = min(min(g.x, 200. - g.x), min(g.y, 110. - g.y)); return l.z/(1. + dot(d, d)/(l.w*l.w))*mix(1. - edge, 1., smoothstep(-2., 30., b)); }`;

const PAPER =
  DITHER +
  LAMP +
  `
bool mine(int k, ivec2 c){ if(c.x < 0 || c.y < 0 || c.x > 199 || c.y > 109) return false; if(uV1.x < .5) return k == 0; bool r = c.x >= int(texelFetch(uPb, ivec2(c.y, 110), 0).r*255. + .5), b = c.y >= int(texelFetch(uPb, ivec2(c.x, 111), 0).r*255. + .5); return ((k & 1) == 1) == r && (k > 1) == b; }
vec2 onto(int k, vec2 p){ vec2 m = uV1.x < .5 ? vec2(100., 55.) : vec2((k & 1) == 1 ? 150. : 50., k > 1 ? 83. : 28.), d = p - uX[k].xy - m; float s = sin(uX[k].z), o = cos(uX[k].z); return vec2(o*d.x + s*d.y, o*d.y - s*d.x) + m; }
float shade(vec2 p){
  if(uV1.w <= 0.) return 0.; vec2 d = floor(p) + .5 - uX[5].xy; d.x -= uX[6].z*smoothstep(0., 13.*uX[5].w, -d.y); vec2 c = d/uX[5].zw + vec2(uX[4].z*.5, uX[4].w); if(c.x < 0. || c.y < 0. || c.x >= uX[4].z || c.y >= uX[4].w) return 0.;
  vec4 t = texelFetch(uPa, ivec2(uX[4].xy + c), 0); return t.a > .5 && t.r > .3 ? uV1.w : 0.;
}
vec4 one(vec2 p){
  vec4 o = vec4(0.);
  for(int k = 0; k < 4; k++){
    if(k > 0 && uV1.x < .5) break; vec2 u = onto(k, p); ivec2 c = ivec2(floor(u)); if(!mine(k, c)){ if(o.a > 0. && mine(k, ivec2(floor(onto(k, p + vec2(1.5, -2.)))))) o.rgb *= .45; continue; }
    vec2 g = vec2(c) + .5; float age = .6*vn(g*.05 + 3.) + .4*vn(g*.17), L = lampAt(p, uV0, uV1.z)*uX[k].w; vec3 col = vec3(.749, .506, .141)*(.90 + .16*age + .07*(h12(g) - .5));
    ivec2 e = c - ivec2(uX[6].xy); bool eye = c.x > 48 && c.x < 73 && c.y > 39 && c.y < 66; if(uV1.y > .5){ vec4 f = eye && !(e.x > 56 && e.x < 65 && e.y > 48 && e.y < 57) && c.x > 56 && c.x < 65 && c.y > 48 && c.y < 57 ? vec4(0.) : texelFetch(uPb, eye && e.x > 56 && e.x < 65 && e.y > 48 && e.y < 57 ? e : c, 0); if(f.a > .5) col = f.rgb; }
    if(uV1.x > .5 && !(mine(k, c + ivec2(1, 0)) && mine(k, c - ivec2(1, 0)) && mine(k, c + ivec2(0, 1)) && mine(k, c - ivec2(0, 1))) && c.x > 0 && c.y > 0 && c.x < 199 && c.y < 109) col = vec3(.90, .74, .47);
    L *= 1. - .72*shade(p); o = vec4(col*(steps(L/1.45, 11., vec2(c))*1.45 + .035), 1.);
  }
  return o;
}
vec4 draw(vec2 q){ vec2 p = (q -${(24).toFixed(1)}*${K}.)/${K}., f = (abs(gx) + abs(gy))/${K}.*.25; return .25*(one(p + f*vec2(-1., -.5)) + one(p + f*vec2(1., .5)) + one(p + f*vec2(-.5, 1.)) + one(p + f*vec2(.5, -1.))); }`;

async function bytes(url) {
  const im = new Image();
  im.src = url;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  return { w: c.width, h: c.height, px: g.getImageData(0, 0, c.width, c.height).data };
}
const noise = (n, seed, big) => {
  let v = 0;
  const r = (i) => {
    const x = Math.sin((i + seed) * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  return Array.from({ length: n }, (_, i) => {
    v += (r(i) - 0.5) * 2.6;
    v *= 0.93;
    if (r(i + 900) > 0.93) v += (r(i + 1700) - 0.5) * big;
    return v;
  });
};

const NAMES = [
    ...[4, 3, 2, 1, 0].map((i) => 'floweysink_' + i),
    'flowey_0',
    'flowey_1',
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'floweygrow_' + i),
  ],
  CELL = 40;

async function grown(S) {
  const px = new Uint8Array(CELL * NAMES.length * CELL * 4),
    size = [];
  for (const [n, name] of NAMES.entries()) {
    const im = await bytes(`${FL}Overworld/spr_${name}.png`);
    size.push([im.w, im.h]);
    for (let y = 0; y < im.h; y++)
      for (let x = 0; x < im.w; x++) {
        const s = (y * im.w + x) * 4,
          [r, g, b, a] = im.px.slice(s, s + 4);
        if (a < 128) continue;
        const c =
          r > 200 && b > 200
            ? [255, 226, 160]
            : r > 200 && g > 120
              ? [232, 166, 54]
              : g > 120 && r < 200
                ? [128, 100, 34]
                : [30, 12, 3];
        px.set([...c, 255], (y * CELL * NAMES.length + n * CELL + x) * 4);
      }
  }
  return { tex: S.data(CELL * NAMES.length, CELL, px), size, cell: (n) => [n * CELL, 0, ...size[n]] };
}

const PLANT =
  DOTS +
  `
vec4 at(ivec2 c){ return c.x < 0 || c.y < 0 || c.x >= int(uV0.z) || c.y >= int(uV0.w) ? vec4(0.) : texelFetch(uPa, ivec2(uV0.xy) + c, 0); }
vec4 draw(vec2 q){ float k = uV0.z/uSize.x, b = uV0.w - 2.; vec2 f = (abs(gx) + abs(gy))*k, p = q*k; if(uV2.x > .5 && p.y > b - .5*f.y){ float m = mod(max(p.y - b, 0.), 6.); p.y = min(b - min(m, 6. - m), b - .5*f.y); }
  vec4 o = dots(uPa, p, f, uV0); ivec2 c = ivec2(floor(p)); vec2 d = uV1.xy - (vec2(c) + .5)/k; float l = length(d); d /= max(l, 1.); ivec2 e = ivec2(abs(d.x) > .38 ? sign(d.x) : 0., abs(d.y) > .38 ? sign(d.y) : 0.); vec4 me = at(c); float v = 1.; if(me.r > .3){ if(at(c + e).a < .5 || at(c + e).r < .3) v = 1.16; else if(at(c - e).r < .3) v = 1. - uV1.w; } o.rgb *= v*uV1.z; return o; }`;

const DUST =
  LAMP +
  `
const vec3 PAL[4] = vec3[4](vec3(130., 75., 26.), vec3(74., 39., 10.), vec3(47., 21., 5.), vec3(99., 48., 19.));
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  vec4 d = floor(texelFetch(uPa, ivec2(int(i) & 255, int(i) >> 8), 0)*255. + .5); int b = int(d.z), kind = (b >> 1) & 3, part = b >> 3; vec2 c = vec2(d.x + float(b & 1)*256. - 60., d.y), o = vec2(${SIDE}., 0.) + (c + .5)*${K}., H = uV1.xy; float h = h12(vec2(i, 3.)), h2 = h12(vec2(i, 8.)), t = uT, k = 1.; P = N = vec3(0.); C = vec4(0.);
  vec2 g = c - vec2(60., 28.); vec3 col; float go;
  if(kind == 0){
    if(t < uV0.x) return; vec3 own = PAL[part]/255.; float L = lampAt(g, uV2, uV3.x); int q = int(d.w); vec2 m = vec2((q & 1) == 1 ? 150. : 50., q > 1 ? 83. : 28.), v = g + .5 - m, to = uX[q].xy + mat2(cos(uX[q].z), sin(uX[q].z), -sin(uX[q].z), cos(uX[q].z))*v - v; if(g.x > 56. && g.x < 65. && g.y > 48. && g.y < 57.) o += uV3.yz*${K}.; go = uV0.x + .06 + .50*g.y/110. + .13*h*h; float s = t - go;
    if(s <= 0.) o += to*${K}.;
    else {
      float slip = floor(min(s/.10, 1.)*3. + .5)/3., hr = h12(vec2(c.y, 5.)) - .5; o += to*${K}. + vec2(hr*slip*24.*(.4 + h), -slip*4.*h2); float ground = ${AT[1]}. + ${SOIL}.*${K}. - 7.*h*h2*h2 - 5.*h2*h2*h2*smoothstep(90., 0., abs(o.x - (o.x < H.x ? 520. : 805.))), T = sqrt(max(ground - o.y, 0.)/560.)*(.85 + .3*h2), f = min(max(s - .08, 0.)/T, 1.);
      o.x += (h - .5)*46.*f*(1. - .3*f); o.y = mix(o.y, ground, f*f); float r = t - uV0.y - .02 - .0011*abs(o.x - H.x) - .16*h2;
      if(r > 0.){ float e = r/(.30 + .30*h); if(e >= 1.) return; float j = e*e; o = vec2(mix(o.x, H.x, j), mix(o.y, H.y + 3., j) - 34.*h2*h2*sin(3.1416*e)*(1. - .4*e)); k = 1. - .45*e; } own *= .75 + .75*h; k *= .95; }
    col = own*(L + .06);
  } else {
    float from = kind == 3 ? uV0.z + .60*sqrt((d.w + float(part)*.2)/uV0.w) : uV0.x, w = kind == 3 ? mix(.34, .15, d.w/uV0.w) : .95; if(t < from) return; col = vec3(w); if(kind == 3 && t < from + .05) col = vec3(.8);
    float far = length(o - H); go = kind == 1 ? uV0.x + .03 + .34*h : (kind == 2 ? uV1.z + .10*h : uV0.y + .03 + far*.00052 + .10*h); float s = t - go;
    if(s > 0. && kind == 1){ float f = s/.62; o += vec2((h - .5)*70.*f, 420.*s*s - 26.*s*h2); col *= 1. - f; if(f >= 1.) return; }
    else if(s > 0.){ float e = s/min(.34 + .26*h + far*.0004, max(uV1.w - go, .12)); if(e >= 1.) return; vec2 v = o - H; float r = length(v), w2 = atan(v.y, v.x) + (.5 + 1.1*h2)*e*e*(v.x < 0. ? -1. : 1.); r *= 1. - pow(e, 2.1); o = H + vec2(cos(w2), sin(w2)*mix(1., .8, e))*r; k = 1. - .4*e; col = mix(col, vec3(.86, .60, .20)*(.5 + .6*h), smoothstep(420., 60., r)); }
  }
  P = vec3(o + vec2(a.x - .5, a.y*.5)*${K}.*k*1.003, .2); N = vec3(0., 0., 1.); C = vec4(col, 1.);
}`;

function dotsOf(str, x, y) {
  const o = [];
  let e = 0;
  [...str].forEach((c, n) => {
    const g = glyph(c);
    g.rows.forEach((r, j) => {
      for (let i = 0; i < 16; i++) if (r & (1 << (15 - i))) o.push([x + e + i + g.x, y + j + g.y, n]);
    });
    e += g.w + (g.w > 8 ? GAP : 0);
  });
  return o;
}

export async function slide(S, { lines, order = 2, dust = true, ...o }) {
  const im = await bytes('assets/intro/panel.png'),
    px = new Uint8Array(W * 112 * 4),
    G = await grown(S),
    pal = [130, 74, 47, 99],
    D = [],
    M = 24;
  px.set(im.px.subarray(0, W * H * 4));
  noise(H, 11, 26).forEach((v, y) => px.set([Math.round(99 + v), 0, 0, 255], (110 * W + y) * 4));
  noise(W, 47, 22).forEach((v, x) => px.set([Math.round(57 + v * 0.8), 0, 0, 255], (111 * W + x) * 4));
  const paper = S.add({
    frag: PAPER,
    texs: [G.tex, S.data(W, 112, px)],
    w: (W + 2 * M) * K,
    h: (H + 2 * M) * K,
    x: AT[0] - M * K,
    y: AT[1] - M * K,
    order,
    vis: false,
    ...o,
  });
  paper.more = new Float32Array(68);
  const plant = S.add({ frag: PLANT, texs: [G.tex], w: 10, h: 10, order: order + 0.02, vis: false, ...o });
  let fall = null,
    n = 0;
  if (dust) {
    const word = lines[2],
      wideOf = (str) => [...str].reduce((a, c) => a + glyph(c).w + (glyph(c).w > 8 ? GAP : 0), 0),
      put = (list, kind, dx, copy) =>
        list.forEach(([x, y, l]) => {
          const X = x + 60;
          if (X < 0 || X > 500 || y < 0 || y > 239) return;
          D.push([X & 255, y, (X >> 8) | (kind << 1) | ((kind === 3 ? l : 0) << 3), copy]);
        });
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (px[(y * W + x) * 4 + 3]) {
          const X = x + 60 + TEXT[0];
          D.push([
            X & 255,
            y + 28,
            (X >> 8) | (pal.indexOf(px[(y * W + x) * 4]) << 3),
            (x >= px[(110 * W + y) * 4] ? 1 : 0) + (y >= px[(111 * W + x) * 4] ? 2 : 0),
          ]);
        }
    put(dotsOf(lines[0], ...TEXT), 1, 0, 0);
    put(dotsOf(lines[1], TEXT[0], TEXT[1] + LEAD), 1, 0, 0);
    const wx = TEXT[0],
      wy = TEXT[1] + 2 * LEAD,
      wide = wideOf(word) + 10;
    put(dotsOf(word, wx, wy), 2, 0, 0);

    const E = [];
    for (let r = -11; r <= 2; r++)
      for (let c = -2; c <= 2; c++) {
        const x = wx + c * wide,
          y = wy + r * LEAD;
        if (
          y > 236 ||
          y < -12 ||
          (r === 0 && c === 0) ||
          ((r === -1 || r === -2) && x < 206 && x + wide > TEXT[0]) ||
          (y > 10 && y < 146 && x + wide > 54 && x < 268)
        )
          continue;
        E.push([x, y, Math.hypot((x - wx) * 0.8, (y - wy) * 1.3) + (r < 0 ? 40 : 0)]);
      }
    E.sort((a, b) => a[2] - b[2]).forEach(([x, y], i) => put(dotsOf(word, x, y), 3, 0, i));
    n = E.length;
    const rows = Math.ceil(D.length / 256),
      a = new Uint8Array(256 * rows * 4);
    D.forEach((d, i) => a.set(d, i * 4));
    fall = swarm(S, {
      n: D.length,
      piece: DUST,
      shade: 'vec4 shade(){ return C; }',
      texs: [S.data(256, rows, a)],
      order: order + 0.01,
      ...o,
    });
    fall.more = new Float32Array(68);
  }
  return {
    paper,
    plant,
    fall,
    echoes: n,

    set(t, { lamp, edge = 0.5, pieces, torn, eye = [0, 0], shadow, who, T }) {
      paper.vis = true;
      paper.v0 = lamp;
      paper.v1 = [torn ? 1 : 0, t < T.crack ? 1 : 0, edge, shadow ? shadow.much : 0];
      const m = paper.more;
      pieces.forEach((p, i) => m.set(p, i * 4));
      m.set([...eye, 0, 0], 24);
      if (shadow) {
        m.set(G.cell(shadow.n), 16);
        m.set([shadow.at[0], shadow.at[1], shadow.k * (shadow.sx || 1), shadow.k], 20);
        m[26] = shadow.lean || 0;
      }
      if (fall) {
        fall.vis = t >= T.crack && t < T.gone;
        fall.v0 = [T.crack, T.breath, T.echo, n];
        fall.v1 = [...HOLE, T.last, T.gone];
        fall.v2 = lamp;
        fall.v3 = [edge, ...eye, 0];
        fall.more.set(m.subarray(0, 16));
      }
      plant.vis = !!who;
      if (who) {
        const c = G.cell(who.n),
          k = who.k,
          w = c[2] * k,
          h = c[3] * k,
          x = HOLE[0] + (who.x || 0) - w / 2,
          y = HOLE[1] - h + k,
          [, , l, r] = pieces,
          end = AT[1] + K * (H + (l[1] + 50 * Math.sin(l[2]) + r[1] - 50 * Math.sin(r[2])) / 2),
          root = who.n ? Math.max(0, end - y - h) / (who.sy || 1) : 0;
        Object.assign(plant, { w, h: h + root, x, y, px: w / 2, py: h, sx: who.sx || 1, sy: who.sy || 1 });
        plant.v0 = c;
        plant.v2 = [root > 0 ? 1 : 0, 0, 0, 0];
        plant.v1 = [AT[0] + lamp[0] * K - x, AT[1] + lamp[1] * K - y, who.light || 1, 0.3];
      }
    },
  };
}
