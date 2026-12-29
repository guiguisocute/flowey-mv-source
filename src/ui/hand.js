import { CURSOR, HEART as MIDDLE } from './hole.js';
import { SIX } from './light.js';
import { smile } from './smile.js';
import { table } from '../engine/swarm.js';

const OURS =
  CURSOR +
  `
vec4 draw(vec2 q){
  vec2 n = uV1.xy, m = vec2(-n.y, n.x), o = (q - uV0.xy)/uV0.z - AM; float a = dot(o, n), b = dot(o, m), L = uV1.z; const float h = 10.;
  if(L > .01 && a > -h){ float k = (sqrt(h*h + L*(a + h)) - h)/L; a = 2.*h*k - h; b *= 1. + .9*k*k*L/(2.*h); }
  float d = arrow(AM + n*a + m*b), w = max(fwidth(d), .02), c = clamp(.5 - (d - .6)/w, 0., 1.), white = clamp(.5 - (d + .45)/w, 0., 1.); return vec4(vec3(white), 1.)*c*smoothstep(uV2.z - 1., uV2.z + 1., length(q - uV2.xy));
}`;

export function ours(S, { order = 61 } = {}) {
  const p = S.add({ frag: OURS, w: 1280, h: 720, over: true, order, vis: false });
  p.set = ({ at, s, hole, long }) => {
    const dx = hole[0] - at[0] - MIDDLE[0] * s,
      dy = hole[1] - at[1] - MIDDLE[1] * s,
      l = Math.max(1e-3, Math.hypot(dx, dy));
    p.vis = true;
    p.v0 = [...at, s, 0];
    p.v1 = [dx / l, dy / l, long, 0];
    p.v2 = [...hole, 0];
  };
  return p;
}

const R = 230,
  HIS =
    CURSOR +
    `
vec4 draw(vec2 q){
  vec2 ux = dFdx(q), uy = dFdy(q), d = (q - ${R}.)/uV0.x, w = uV1.xy; float l = length(w); if(l > .001){ vec2 n = w/l, m = vec2(-n.y, n.x); d = n*dot(d, n)/(1. + l) + m*dot(d, m)*(1. + l*.5); }
  vec4 c = cursor(d, uV0.y, uV0.z, uV0.w, 1.); if(c.a > 0.) return vec4(c.rgb, 1.); float e = length(q/${R}. - 1.); if(e >= .995) return vec4(0.);
  vec2 o = (q -${R}.)/uV0.x - AM; float r = max(length(o), 4.); o *= uV1.z/r*exp(-r/uV1.w)*uV0.x*smoothstep(.99, .75, e);
  return vec4(textureLod(uBack, (gl_FragCoord.xy + inverse(mat2(ux, uy))*o)/uRes, 0.).rgb, 1.);
}`;

export function his(S, o = {}) {
  const p = S.add({ frag: HIS, back: true, w: 2 * R, h: 2 * R, vis: false, ...o });
  p.set = ({ at, s, form = 1, clock, heat = 0.3, sx = 0, sy = 0, pull = 3, reach = 16 }) => {
    p.vis = true;
    p.x = at[0] - R;
    p.y = at[1] - R;
    p.v0 = [s, form, clock, heat];
    p.v1 = [sx, sy, pull, reach];
  };
  return p;
}

const MARK =
  SIX +
  `vec4 draw(vec2 q){
  vec2 g = floor(q/uV0.y); vec4 m = texelFetch(uPa, ivec2(g), 0); float u = uV0.x - m.x, h = h12(g + 3.); if(u < 0. || m.y > 14.) return vec4(0.); vec3 hot = SIX[int(mod(m.x*17. + h*1.5, 6.))];
  if(m.y < .5) return vec4(mix(vec3(.985), mix(hot, vec3(1.), .3), step(.12 + .88*h, exp(-u/.10)*1.1)), 1.);
  float v = u - m.y*.011, fly = step(.80 + .012*m.y, h12(g*1.7 + 11.))*step(0., v)*step(v, .05 + .14*h); if(fly > 0.) return vec4(hot, 1.);
  return m.y < 2.3 ? vec4(0., 0., 0., 1.) : vec4(0.);
}`;

export async function mark(S, { at, e, starts, lasts, k = 2, ...o }) {
  const w = Math.ceil((112 * e) / k) + 16,
    h = Math.ceil((94 * e) / k) + 16,
    x = at[0] - (w * k) / 2,
    y = at[1] - 21.5 * e - 8 * k,
    M = await smile({ w, h, k, at: [at[0] - x, at[1] - y], e, starts, lasts }),
    T = table(S, w, h);
  for (let i = 0; i < w * h; i++) {
    const j = M.near[i];
    T.data.set([M.when[j], Math.hypot((i % w) - (j % w), Math.floor(i / w) - Math.floor(j / w)), 0, 0], i * 4);
  }
  T.put();
  const p = S.add({ frag: MARK, texs: [T.tex], w: w * k, h: h * k, x, y, vis: false, ...o });
  p.set = (s) => {
    p.vis = s >= 0;
    p.v0 = [s, k, 0, 0];
  };
  p.brush = (s, ...a) => {
    const [bx, by] = M.brush(s, ...a);
    return [bx + x, by + y];
  };
  return p;
}
