import { swarm } from '../engine/swarm.js';
import { clamp, lerp, sstep } from '../engine/anim.js';
import { PIN } from '../data/pinball.js';

const WAVES = 15,
  BALL = 150;

const smax = (a, b, k) =>
  k * Math.log(Math.exp((a - Math.max(a, b)) / k) + Math.exp((b - Math.max(a, b)) / k)) + Math.max(a, b);

export function drawn([x, y], [gx, gy], k, twist = 0) {
  const dx = x - gx,
    dy = y - gy,
    r = Math.hypot(dx, dy) + 1e-3,
    on = clamp(k / 60),
    near = smax(r - k * (1 - Math.exp(-((r / 170) ** 2))), lerp(-400, (BALL * r) / (r + 90), on), 26),
    r1 = lerp(r, Math.min(near, r), on),
    th = Math.atan2(dy, dx) + twist * Math.exp(-r1 / 260);
  return [gx + r1 * Math.cos(th), gy + r1 * Math.sin(th), 0.12 * Math.sqrt(Math.max(0, r * r - r1 * r1))];
}

const SHEET = `
float saw(float x){ return abs(fract(x)*2. - 1.); }

float creased(vec2 p){ p += 26.*(vec2(vn(p/150.), vn(p/150. + 31.)) - .5); float z = 0.; for(int i = 0; i < 5; i++){ float t = float(i)*1.13 + .4, l = 74. + 41.*float(i); z += (saw(dot(p, vec2(cos(t), sin(t)))/l + t*3.7) - .5)*l*.17; } return z; }

float ball(vec3 u){ float R = 1.2; for(int i = 0; i < 24; i++){ vec3 r = vec3(h12(vec2(i, 1.7)), h12(vec2(i, 7.3)), h12(vec2(i, 13.9))) - .5; float c = dot(u, normalize(r)); if(c > .3) R = min(R, (.80 + .22*h12(vec2(i, 19.1)))/c); }
  for(int i = 0; i < 5; i++){ vec3 r = normalize(vec3(h12(vec2(i, 31.7)), h12(vec2(i, 37.3)), h12(vec2(i, 43.9))) - .5); float f = 1.3 + .75*float(i); R -= .27/f*(1. - smoothstep(0., .42, saw(dot(u, r)*f + float(i)*.37))); } return R; }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  vec2 n = uN.yx, g = vec2(floor(a.x*n.x + .5), i + step(0., a.y)), j = vec2(h12(g + 3.1), h12(g + 17.7)) - .5; j *= .62*step(.5, g)*step(g, n - .5); vec2 uv = (g + j)/n, p = uv*vec2(1280., 720.), d = p - uV0.xy; float r = length(d) + 1e-3, k = uV0.z, on = clamp(k/60., 0., 1.);
  float A = r - k*(1. - exp(-r*r/28900.)), B = mix(-400.,${BALL}.*r/(r + 90.), on), M = max(A, B), near = 26.*log(exp((A - M)/26.) + exp((B - M)/26.)) + M, r1 = mix(r, min(near, r), on), e = sqrt(max(0., 1. - r1*r1/(r*r)));
  float th0 = atan(d.y, d.x), th = th0 + uV1.x*exp(-r1/260.), f = th0/6.2831853*${WAVES}. + .30*sin(th0*3. + 1.) + .22*sin(th0*5. + 2.2) + .16*sin(r/83. + 2.*sin(th0*2.)), up = saw(f), h = 3.14159/${WAVES}.*r*e;
  P = vec3(uV0.xy + r1*vec2(cos(th), sin(th)), h*(up - .25)*(1. - .35*uV0.w)); vec3 o = vec3(h12(g*1.7), h12(g*2.3 + 9.), h12(g*3.1 + 5.)) - .5; P += (o*vec3(5., 5., 7.) + vec3(0., 0., 1.5*creased(p)))*uV1.y*min(1., .25 + e*1.6);

  vec2 u = d/r, m = (step(0., d)*vec2(1280., 720.) - uV0.xy)/(u + 1e-4*sign(u)); float w = 3.14159*min(1., r/max(1., min(abs(m.x), abs(m.y)))); vec3 q = vec3(sin(w)*cos(th), sin(w)*sin(th), cos(w)); P = mix(P, vec3(uV0.xy, 0.) +${BALL}.*ball(q)*q, uV0.w); P.xy += vec2(uV1.w, uV2.w); N = vec3(0., 0., 1.); C = vec4(uv, e, 1. + up);
}`;
const PAPER = `vec4 shade(){
  vec3 n = normalize(cross(dFdx(P), dFdy(P))); if(n.z < 0.) n = -n; vec3 o = texture(uPa, vec2(C.x, 1. - C.y)).rgb;
  float e = C.z, lit = max(dot(n, uV2.xyz), 0.), s = (.40 + .75*lit)/(.40 + .75*uV2.z);
  vec2 q = C.xy*vec2(1280., 720.), edge = min(q, vec2(1280., 720.) - q); float cut = min(edge.x, edge.y);
  o = mix(o, vec3(.84, .83, .78), .85*smoothstep(7., 5., cut)*step(.01, e)); s = mix(s, s*s*1.08, uV0.w); s = mix(1., s*mix(mix(.66, 1.04, smoothstep(0., .8, C.w - 1.)), 1., uV0.w), smoothstep(0., .18, max(e, uV0.w))); return vec4(pow(max(o*min(s, 1.22)*uV1.z, 0.), vec3(1./2.2)), 1.);
}`;

export function sheet(S, tex, { order = 30, n = [72, 128] } = {}) {
  const p = swarm(S, { n: n[0], seg: n[1], piece: SHEET, shade: PAPER, texs: [tex], order, vis: false, fresh: true }),
    l = Math.hypot(-0.52, -0.6, 0.72);
  p.crush = (k, { at = [640, 360], ball = 0, twist = 0, crease = 1, bright = 1, away = [0, 0] } = {}) => {
    p.vis = true;
    p.v0 = [...at, k, ball];
    p.v1 = [twist, crease * sstep(k, 0, 80), bright, away[0]];
    p.v2 = [-0.52 / l, -0.6 / l, 0.72 / l, away[1]];
  };
  return p;
}

const [AXIS, CX, CY, HALF, WIDER] = PIN.fist,
  [ARM_W, ARM_H, STEM, STEM_AT] = PIN.arm,
  num = (v) => v.toFixed(5),
  FORE = 0.98,
  BACK = 1.9,
  SIDE = 0.62,
  PALM = 0.418;

const GRASP = (
  n,
) => `vec2 at(vec2 e){ return vec2(${num(CX)}, ${num(CY)}) + e.x*vec2(${num(Math.cos(AXIS))}, ${num(Math.sin(AXIS))}) + e.y*vec2(${num(-Math.sin(AXIS))}, ${num(Math.cos(AXIS))}); }
vec4 pic(vec2 p, float i, float lod){ vec2 in_ = step(vec2(.002), p)*step(p, vec2(.998)); vec2 u = vec2((p.x + i)/${n}., p.y); return in_.x*in_.y < .5 ? vec4(0.) : lod < 0. ? texture(uPa, u) : textureLod(uPa, u, lod); }
vec4 body(vec2 e){ vec2 p = at(e); vec4 o = mix(pic(p, uV0.x, -1.), pic(p, uV0.y, -1.), uV0.z);
  if(o.a < 1. && e.x > .03){ float w = log(1. + ${num(WIDER / HALF)}*e.x)/${num(WIDER)}, v = e.y/((${num(HALF)} + ${num(WIDER)}*e.x)*${num(ARM_H / 2 / STEM)}); if(abs(v) < .995) o += texture(uPb, vec2((w*${num(STEM)} + ${num(STEM_AT)})/${num(ARM_W)}, .5 + .5*v))*(1. - o.a); } return o; }
float dark(vec2 e, float b){ float s = 0., l = log2(max(1., b*520.)); for(int i = 0; i < 12; i++){ float t = float(i)*2.39996, r = b*sqrt((float(i) + .5)/12.); vec2 q = e + r*vec2(cos(t), sin(t)); s += max(mix(pic(at(q), uV0.x, l).a, pic(at(q), uV0.y, l).a, uV0.z), step(.10, q.x)*smoothstep(b*.6 + .004, -b*.6, abs(q.y) - ${num(HALF)} - ${num(WIDER)}*q.x)); } return s/12.; }
vec4 draw(vec2 q){ vec2 e = q/uV0.w - vec2(${num(FORE)}, ${num(SIDE)}); vec4 o = uV2.x > .5 ? body(e) : vec4(0.); if(o.a < 1. && uV1.z > 0.) o += vec4(0., 0., 0., uV1.z*dark(e - uV1.xy, uV1.w))*(1. - o.a); return o; }`;

export const tip = ([x, y], from, size) => {
  const u = x - CX,
    v = y - CY,
    a = u * Math.cos(AXIS) + v * Math.sin(AXIS) + PALM,
    b = v * Math.cos(AXIS) - u * Math.sin(AXIS);
  return [size * (a * Math.cos(from) - b * Math.sin(from)), size * (a * Math.sin(from) + b * Math.cos(from))];
};

export async function grasp(S, { order = 50, file = 'assets/type/hands.png', of = 3 } = {}) {
  const gl = S.gl,
    texs = await Promise.all([S.image(file, true), S.image('assets/pinball/arm.png', true)]);
  gl.bindTexture(gl.TEXTURE_2D, texs[1]);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  const [shade, hand] = [0, 1].map((i) =>
    S.add({ frag: GRASP(of), texs, w: 100, h: 100, px: 50, py: 50, order: order + 0.1 * i, vis: false }),
  );
  const put = (p, g, [X, Y, Z], zoom) => {
    p.vis = !!g;
    if (!g) return;
    const { at, from, size, pose = 0, dark = 0, soft = 1 } = g,
      i = Math.min(of - 2, Math.floor(pose));
    p.w = (FORE + BACK) * size;
    p.h = 2 * SIDE * size;
    p.px = FORE * size;
    p.py = SIDE * size;
    p.x = X + (at[0] + PALM * size * Math.cos(from) - 640) / zoom - p.px;
    p.y = Y + (at[1] + PALM * size * Math.sin(from) - 360) / zoom - p.py;
    p.z = Z;
    p.s = 1 / zoom;
    p.rz = (from * 180) / Math.PI;
    p.v0 = [i, i + 1, pose - i, size];
    p.v1 = [0, 0, dark, soft / size];
    p.v2 = [p === hand ? 1 : 0, 0, 0, 0];
  };
  return {
    all: [shade, hand],
    hold(h, s = null, { at = [640, 360, 0], zoom = 1 } = {}) {
      put(shade, s, at, zoom);
      put(hand, h && { ...h, dark: 0 }, at, zoom);
    },
  };
}
