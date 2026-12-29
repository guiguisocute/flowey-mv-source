import { swarm, table } from '../engine/swarm.js';
import { place, pt } from '../scenes/end.js';

export const SIXES = [
  [1, 0.42, 0.05],
  [0.62, 0.16, 1],
  [0.05, 0.92, 0.4],
  [1, 0.84, 0.08],
  [0.1, 0.36, 1],
  [0.12, 0.84, 1],
];
const SOULS = `const vec3 SOUL[6] = vec3[6](${SIXES.map((c) => `vec3(${c.map((v) => v.toFixed(3)).join(', ')})`).join(', ')});`;

const RUSH =
  SOULS +
  `
float pn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); float a = mod(i.x, per), b = mod(i.x + 1., per); return mix(mix(h12(vec2(a, i.y)), h12(vec2(b, i.y)), f.x), mix(h12(vec2(a, i.y + 1.)), h12(vec2(b, i.y + 1.)), f.x), f.y); }
vec4 draw(vec2 q){
  vec2 p = ((floor(q/uV0.z) + .5)*uV0.z - uV0.xy)/uV0.w; float r = length(p) + .01, a = atan(p.y, p.x)/6.2831853 + .5, al = uV2.w; vec3 o = vec3(0.);
  if(uV2.x > 0.){
    float g = log(r/640.), x = a*6. + 1.15*g + uV1.z, y = 2.1*g - uV1.y; x += 1.3*(pn(vec2(x, y*.55 + 3.), 6.) - .5); y += .8*(pn(vec2(x*2., y*1.3 + 9.), 12.) - .5);
    float d = .56*pn(vec2(x*2., y*1.15), 12.) + .29*pn(vec2(x*4., y*2.5 + 5.), 24.) + .15*pn(vec2(x*9., y*4.7 + 2.), 54.) + .11*(pn(vec2(x*15., y*1.5), 90.) - .5) + .05*(pn(vec2(x*38., y*3.1), 228.) - .5) - .34*(1. - smoothstep(uV3.x, uV3.x*3.4, r)) - .32*(1. - uV2.x); vec3 c = SOUL[int(mod(floor(x), 6.))];
    float t = d > .655 ? 1. : d > .590 ? .46 : d > .520 ? .17 : 0.; o = c*t*uV2.y;
  }
  for(int j = 0; j < 2; j++){
    float n = j == 0 ? 76. : 128., v = a*n + float(j)*.5, i = mod(floor(v), n), f = fract(v) - .5, h = h12(vec2(i, 3. + float(j) + uV3.w)), z = (.35 + 1.5*h)*560./r, u = (z + uV1.x*(j == 0 ? 1. : .72))/3.6 + 7.*h, m = floor(u), k = fract(u), long_ = uV3.z*(.35 + .65*h12(vec2(i + 5., m)));
    if(r < uV3.x || h12(vec2(i*1.7 + float(j)*31., m)) > uV1.w || k > long_) continue; if(uX[0].z > 0.){ float b = ((i + .5 - float(j)*.5)/n - .5)*6.2831853, g = dot(uX[0].xy, vec2(cos(b), sin(b))); if(g > 0. && abs(uX[0].x*sin(b) - uX[0].y*cos(b)) < uX[0].z && r > g - uX[0].z) continue; } float w = uV3.y*(.035 + .13*h12(vec2(i, m + 20.)))*pow(sin(3.14159*k/long_), .6); if(abs(f) > w) continue;
    float hc = h12(vec2(i, m + 9.)); o = (hc < uV2.z ? vec3(1.) : SOUL[int(floor(h12(vec2(i, m + 13.))*5.999))])*min(uV1.w*14., 1.); al = max(al, min(uV1.w*14., 1.)); }
  return vec4(o, al);
}`;
const DEEP = 16000,
  WIDE = 2300,
  HIGH = 1900;

export function rush(S, { order = 0.5, near = 0, dot = 2.4 } = {}) {
  const far = near || DEEP,
    k = pt(far),
    more = new Float32Array(68),
    p = S.add({ frag: RUSH, w: WIDE * k, h: HIGH * k, order, vis: false, more });
  return {
    p,
    show(o) {
      p.vis = !!o;
      if (!o) return;
      const c = place(o.l, 640, 360, far),
        v = place(o.l, ...o.at, far),
        k = pt(far, o.l);
      Object.assign(p, { w: WIDE * k, h: HIGH * k });
      Object.assign(p, { x: c[0] - p.w / 2, y: c[1] - p.h / 2, z: c[2] });
      p.v0 = [v[0] - p.x, v[1] - p.y, dot * k, k];
      p.v1 = [o.run || 0, o.drift || 0, o.turn || 0, o.lines ?? 0.5];
      p.v2 = [near ? 0 : (o.storm ?? 0), o.bri ?? 1, o.white ?? 0.6, near ? 0 : 1];
      p.v3 = [o.core ?? 70, o.thick ?? 1, o.long ?? 0.6, o.seed || 0];
      more.set(o.free ? [o.free[0] - o.at[0], o.free[1] - o.at[1], o.free[2]] : [0, 0, 0]);
    },
  };
}

const TIDE = `
float pn(vec2 p, float per){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); float a = mod(i.x, per), b = mod(i.x + 1., per); return mix(mix(h12(vec2(a, i.y)), h12(vec2(b, i.y)), f.x), mix(h12(vec2(a, i.y + 1.)), h12(vec2(b, i.y + 1.)), f.x), f.y); }
const vec3 ONE[6] = vec3[6](vec3(.10, .70, 1.), vec3(.55, .12, 1.), vec3(.03, .86, .36), vec3(1., .20, .72), vec3(.10, .30, 1.), vec3(1., .36, .03)), TWO[6] = vec3[6](vec3(.62, 1., .97), vec3(.82, .56, 1.), vec3(.62, 1., .74), vec3(1., .88, .12), vec3(.42, .74, 1.), vec3(1., .82, .10));
vec4 draw(vec2 q){
  vec2 p = ((floor(q/uV0.z) + .5)*uV0.z - uV0.xy)/uV0.w; float r = length(p) + .01, a = atan(p.y, p.x)/6.2831853 + .5, y = 2.2*log(r/640.) + uV2.z, w = a*6. + .5 + .40*(pn(vec2(a*24., y*.6), 24.) - .5) + .18*(pn(vec2(a*72., y*1.7 + 4.), 72.) - .5); int i = int(mod(floor(w), 6.)); float f = abs(fract(w) - .5)*2., u = i < 4 ? uV1[i] : uV2[i - 4];
  float in_ = mix(1180., uV3.x, u)*(.74 + .52*pn(vec2(a*66., uV2.z*.5), 66.)); if(u <= 0. || r < in_) return vec4(0.);
  float n = .46*pn(vec2(a*96., y*1.1), 96.) + .30*pn(vec2(a*210., y*2.3 + 3.), 210.) + .24*pn(vec2(a*36., y*.8 + 8.), 36.) + .10*(1. - f) + .30*smoothstep(uV3.x + 190., uV3.x, r) + .22*uV2.w - .06;
  if(uV3.y > .5 && n < .66) return vec4(0.); return vec4(n > .74 ? vec3(1.) : n > .60 ? TWO[i] : n > .42 ? ONE[i] : ONE[i]*.40, 1.);
}`;

export function tides(S, { order = 0.8, near = 0, dot = 2.6 } = {}) {
  const far = near || DEEP - 200,
    k = pt(far),
    p = S.add({ frag: TIDE, w: WIDE * k, h: HIGH * k, order, vis: false });
  return {
    p,
    show(o) {
      p.vis = !!o && o.come.some((v) => v > 0);
      if (!p.vis) return;
      const c = place(o.l, 640, 360, far),
        v = place(o.l, ...o.at, far);
      Object.assign(p, { x: c[0] - p.w / 2, y: c[1] - p.h / 2, z: c[2] });
      p.v0 = [v[0] - p.x, v[1] - p.y, dot * k, k];
      p.v1 = o.come.slice(0, 4);
      p.v2 = [o.come[4], o.come[5], o.run || 0, o.white || 0];
      p.v3 = [o.free ?? 90, near ? 1 : 0, 0, 0];
    },
  };
}

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  RING = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0), X = T(k, 1), Y = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; float t = a.x*6.2831853, r = max(0., A.w + a.y*X.w); P = A.xyz + (X.xyz*cos(t) + Y.xyz*sin(t))*r; C = vec4(a.x, a.y, Y.w, 1.); }`,
  TORN = `
vec4 shade(){
  vec4 K = T(int(id + .5), 3); float u = floor(C.x*220.), v = C.y, h = h12(vec2(u, K.w)), h2 = h12(vec2(floor(C.x*36.), K.w + 5.)), g = C.z;
  if(v > .34 + .66*h*h || v < -.55 - .45*h12(vec2(u, K.w + 2.))) return vec4(0.); if(.6*h2 + .4*h < g) return vec4(0.); return vec4(v > -.18 && v < .30 ? vec3(1.) : K.rgb, 1.);
}`;

export function rings(S, { n = 12, order = 18.6 } = {}) {
  const A = table(S, n, 4),
    p = swarm(S, { n, seg: 120, lib: LIB, piece: RING, shade: TORN, texs: [null, A.tex], order, vis: false });
  let many = 0;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    unit = (v) => {
      const l = Math.hypot(...v) || 1;
      return v.map((x) => x / l);
    };
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`rings: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        const z = unit(q.out || [0, 0, 1]),
          x = unit(Math.abs(z[1]) > 0.9 ? cross(z, [1, 0, 0]) : cross(z, [0, 1, 0])),
          y = cross(z, x);
        row(i, 0, [...q.at, q.r]);
        row(i, 1, [...x, q.w]);
        row(i, 2, [...y, q.gone || 0]);
        row(i, 3, [...(q.c || [1, 1, 1]), q.seed || 0]);
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
