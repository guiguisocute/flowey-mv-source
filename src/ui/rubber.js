import { loadImage } from '../engine/images.js';
import { swarm } from '../engine/swarm.js';
import { DOTS, HALL } from './pix.js';
import { KINDS } from './hall.js';
import { SIX, ROUND } from './light.js';
import { FACES } from '../data/faces.js';

export const osc = (q, T, D) => (q > 0 ? Math.exp(-q / D) * Math.cos((q * 2 * Math.PI) / T) : 0),
  wob = (q, T, D) => (q > 0 ? Math.exp(-q / D) * Math.sin((q * 2 * Math.PI) / T) : 0);

const FLOWER =
  DOTS +
  `
const vec2 RIM = vec2(12.4, 10.8);
vec4 cell(vec2 d, vec2 f){ return dots(uPa, d, f, vec4(uV0.xy, 64., 64.)); }
vec4 stem(vec2 d, vec2 f){ return dots(uPa, d, f, vec4(uV4.xy, 64., 64.)); }
vec4 draw(vec2 q){
  vec2 foot = vec2(uSize.x*.5, uSize.y - 24.), f = (abs(gx) + abs(gy))/uV0.z, p = vec2(q.x - foot.x, foot.y - q.y)/uV0.z; float sq = uV1.z, K = uV1.x, up = uV3.z, low = uV3.y, H = uV4.z; p = vec2(p.x*sqrt(sq), p.y/sq); vec4 o = vec4(0.);
  float b0 = clamp(p.y/(19. + up), 0., 1.); p.x -= floor(uV3.w*sin(6.28318*b0)*smoothstep(0., .1, b0) + .5);
  if(p.y < low + up + 3. && p.y > -5.){
    float b = smoothstep(0., 19. + up, p.y), y = p.y; if(up > .5 && p.y >= 6.){ y = mod(abs(p.y - up - 6.), 2.*H); y = 6. + min(y, 2.*H - y); }
    float x = (p.x - uV1.y*b*b)/mix(1., uV1.w, smoothstep(2., 7., p.y)); if(abs(x) < mix(9., 4.6, smoothstep(9., 11., y))) { vec4 c = stem(vec2(32. + x, 60. - y), f); o = vec4(c.rrr, c.a); } }
  vec2 c = vec2(uV1.y, 19.5 + up + 11.5*K), v = p - c; float an = atan(v.y, v.x), wave = 1. + uV2.x*cos(2.*(an - uV2.y)) + uV2.z*cos(3.*(an - uV2.w));
  v /= wave; float r = length(v/RIM), s = r < K ? r/K : 1. + (r - K)/uV3.x; vec2 u = r > 1e-4 ? v*(s/r) : v/K; float y = 31. + u.y;
  if(y > low && s < 2.7){
    vec2 d = vec2(32. + u.x, 60. - y); vec4 h = cell(d, f*clamp(s/max(r, .05), .2, 1.2)); if(h.a > 0.){
      int k = int(texelFetch(uPa, ivec2(uV0.xy + d), 0).g*255./30. + .5); vec3 w = vec3(1.); if(k > 0){ vec4 e = uX[k - 1]; w = mix(w, e.rgb, e.a); } o = vec4(w*h.r, h.a) + o*(1. - h.a);
    }
  }
  return o*vec4(vec3(.97), 1.);
}`;

const HANG = {
  rise0: 5,
  rise1: 5,
  rise2: 5,
  rise3: 5,
  rise4: 5,
  rise5: 11,
  rise6: 15,
  grin0: 14,
  grin1: 13,
  toskull1: 10,
  maw0: 11,
  maw1: 10,
  maw2: 9,
  maw3: 11,
};

export async function flower(S, { k = 4.3, ...o } = {}) {
  const t = await S.image('assets/flowey/flower.png', true),
    p = S.add({ frag: FLOWER, texs: [t], w: 560, h: 560, order: 13, vis: false, ...o }),
    at = new Map(FACES.map((n, i) => [n, [(i % 8) * 64, Math.floor(i / 8) * 64]]));
  let now = null;
  return {
    p,
    k,
    face(n) {
      if (n && !at.has(n)) throw new Error('no face ' + n);
      now = n;
    },
    get now() {
      return now;
    },
    put(
      x,
      y,
      {
        swell = 1,
        sway = 0,
        sq = 1,
        stem = 1,
        two = [0, 0],
        three = [0, 0],
        petals = 1,
        dye = [],
        neck = 0,
        bend = 0,
      } = {},
    ) {
      p.vis = !!now;
      if (!now) return;
      p.x = x - p.w / 2;
      p.y = y - p.h + 24;
      p.px = p.w / 2;
      p.py = p.h - 24;
      p.v0 = [...at.get(now), k, 0];
      p.v1 = [swell, sway, sq, stem];
      p.v2 = [...two, ...three];
      const torn = /^maw|skull/.test(now);
      p.v3 = [petals, HANG[now] ?? 17, neck, bend];
      p.v4 = [...at.get(torn && neck > 0 ? 'maw2' : now), torn ? 6.5 : 12, 0];
      const m = new Float32Array(68);
      dye.forEach((c, i) => c && m.set(c, i * 4));
      p.more = m;
    },

    maw: (neck = 0) => (26 + neck) * k,
  };
}

const GUM = `
vec2 D_, B_, U_, V_, H_; float Ra, S_;
bool rubber(vec2 p, out vec2 uv){
  float s1 = dot(p, D_) + Ra - uV1.z, x = s1/S_, st = S_/(2.*Ra); if(dot(p, D_) > uV1.y || s1 < 0. || x > 1.) return false; float thin = inversesqrt(clamp(st, .5, 4.))*mix(1. + .25*uV2.z, 1. - .45*uV2.z, x);
  uv = (U_*((x - .5)*2.*Ra) + V_*(dot(p, B_)/thin))/H_*5.5 + 5.5; return uv.x >= 0. && uv.y >= 0. && uv.x < 11. && uv.y < 11. && texelFetch(uPa, ivec2(uv), 0).a > .5;
}
vec4 one(vec2 i){
  float k = uV0.z, st = S_/(2.*Ra), tone; vec2 p = i*k, uv, n; if(!rubber(p, uv)) return vec4(0.); tone = texelFetch(uPa, ivec2(uv), 0).r;
  if(abs(st - 1.) > .06 || abs(uV2.x - 1.) > .06) tone = !rubber(p + vec2(k, 0.), n) || !rubber(p - vec2(k, 0.), n) || !rubber(p + vec2(0., k), n) || !rubber(p - vec2(0., k), n) ? .07 : 1.;
  return vec4(mix(uV3.rgb, vec3(1.), .25*smoothstep(1.2, 2.6, st))*tone*uV3.a, 1.);
}
vec4 draw(vec2 q){
  float k = uV0.z, t = uV0.w; vec2 p = q - uV0.xy; D_ = vec2(cos(uV1.x), sin(uV1.x)); B_ = vec2(-D_.y, D_.x); H_ = 5.5*k*uV2.y*vec2(1./uV2.x, uV2.x);
  U_ = vec2(cos(t)*D_.x + sin(t)*D_.y, cos(t)*D_.y - sin(t)*D_.x); V_ = vec2(-U_.y, U_.x); Ra = abs(U_.x)*H_.x + abs(U_.y)*H_.y; S_ = max(2.*Ra + uV1.w - uV1.z, .3*Ra);
  vec2 f = min(max((abs(gx) + abs(gy))/k, vec2(1e-3)), vec2(1.)), a = p/k + .5 - f*.5, b = p/k + .5 + f*.5, i0 = floor(a), i1 = floor(b), w = (b - i1)/f*step(.5, i1 - i0); vec4 o = one(i0)*(1. - w.x)*(1. - w.y);
  if(w.x > 0.) o += one(vec2(i1.x, i0.y))*w.x*(1. - w.y); if(w.y > 0.) o += one(vec2(i0.x, i1.y))*(1. - w.x)*w.y; if(w.x > 0. && w.y > 0.) o += one(i1)*w.x*w.y; return o;
}`;

export async function jelly(S, { order = 14 } = {}) {
  const im = await loadImage(HALL + 'souls.png');
  const cv = document.createElement('canvas');
  cv.width = 66;
  cv.height = 11;
  const g2 = cv.getContext('2d');
  g2.drawImage(im, 0, 0);
  const px = g2.getImageData(0, 0, 11, 11).data,
    bytes = new Uint8Array(11 * 11 * 4),
    COL = ROUND.map((k) =>
      [...g2.getImageData(KINDS.indexOf(k) * 11 + 5, 3, 1, 1).data].slice(0, 3).map((v) => v / 255),
    );
  for (let i = 0; i < 121; i++) if (px[i * 4 + 3]) bytes.set([px[i * 4 + 1] > 100 ? 255 : 18, 0, 0, 255], i * 4);
  const t = S.data(11, 11, bytes),
    W = 320,
    p = ROUND.map(() => S.add({ frag: GUM, texs: [t], w: W, h: W, order, vis: false }));
  return {
    set(i, { x, y, k, turn = 0, dir = 0, far = 1e4, tail = 0, tip = 0, thin = 0, sq = 1, size = 1, light = 1 }) {
      Object.assign(p[i], { vis: true, x: x - W / 2, y: y - W / 2 });
      p[i].v0 = [W / 2, W / 2, k, turn];
      p[i].v1 = [dir, far, tail, tip];
      p[i].v2 = [sq, size, thin, 0];
      p[i].v3 = [...COL[i], light];
    },
  };
}

const SKIN = `
float edge(float x){ float h = 0.; for(int i = 0; i < 4; i++){ vec4 b = uX[i]; if(b.z <= 0.) continue; float u = (x - b.x)/b.z; h += b.y/pow(1. + u*u, b.w); } float d = abs(x - 640.), e = d - uV0.y; h += uV0.x*cos(e/uV0.z*6.28318)*exp(-abs(e)/uV0.z*.8); return h; }
vec4 draw(vec2 q){ float y0 = uSize.y - 90., h = edge(q.x), sl = (edge(q.x + 1.) - edge(q.x - 1.))*.5, d = (q.y - (y0 - h))/sqrt(1. + sl*sl), w = abs(gy.y) + abs(gx.y), c = clamp(.5 + d/w, 0., 1.); if(c <= 0.) return vec4(0.);
  float up = clamp(h/70., 0., 1.); vec3 l = vec3(.42, .38, .50)*exp(-d/3.2)*up*uV0.w*(.55 - .45*clamp(sl, -1., 1.)) + vec3(.09, .08, .12)*exp(-d/26.)*up*uV0.w; return vec4(l*c, c); }`;
export const skin = (S, o = {}) => {
  const p = S.add({
    frag: SKIN,
    w: 1280,
    h: 330,
    x: 0,
    y: 633.4 + 90 - 330,
    over: true,
    order: 51,
    v0: [0, 0, 60, 1],
    ...o,
  });
  p.more = new Float32Array(68);
  return p;
};

export const breath = (S, n = 150, o = {}) =>
  swarm(S, {
    n,
    seg: 1,
    piece:
      SIX +
      `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float h = h12(vec2(i, 1.)), h2 = h12(vec2(i, 2.)), h3 = h12(vec2(i, 3.)), T = uV1.z*(.7 + .6*h3), x = uT/T + h2, e = fract(x), n = floor(x), w = 6.28318*h12(vec2(i, n + 5.)), r0 = uV0.w*(.35 + .65*h12(vec2(i, n + 9.))); P = N = vec3(0.); C = vec4(0.); if(h > uV0.z) return;
  float g = 1. - pow(e, 2.4), r = r0*g; w += (1. - g)*uV2.x; vec2 d = vec2(cos(w), sin(w)), b = vec2(-d.y, d.x); float z = uV1.x*(h3 > .75 ? 1.6 : 1.), l = z*(1. + 9.*e*e*e*(1. - .5*e)); P = vec3(uV0.xy + d*(r + (a.x - .5)*l) + b*a.y*.5*z*mix(1., .55, e), uV1.y);
  C = vec4(mix(vec3(.62, .60, .70), SIX[int(h2*5.99)], uV1.w), smoothstep(0., .14, e)*smoothstep(1., .93, e));
}`,
    shade: 'vec4 shade(){ return vec4(C.rgb, 1.)*C.a; }',
    order: 12,
    vis: false,
    v0: [640, 360, 0, 520],
    v1: [3, 0, 0.6, 0],
    v2: [0.9, 0, 0, 0],
    ...o,
  });
