import { swarm, table } from '../engine/swarm.js';

export const JADE = [0.04, 0.95, 0.42];

const LINE = 'vec3(0., .065, .040)',
  LIB = `vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }
float sm(float a, float b, float k){ float h = clamp(.5 + .5*(b - a)/k, 0., 1.); return mix(b, a, h) - k*h*(1. - h); }

vec2 form(vec2 p, float L, float h){
  float t = (L - p.x)/h, y = abs(p.y), head = max(.926*y - .3775*t - .9*sin(3.1416*clamp(t/26., 0., 1.)), .798*(t - 18.) - .602*y);
  float shaft = max(y - 1.9 - .5*smoothstep(28., 6., p.x), max(3. - p.x, 12. - t)), knob = (abs(p.x - 11.)/11. + y/4.6 - 1.)*4.; return vec2(sm(sm(shaft, head, .5), knob, .5), head);
}`,
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;

  vec3 d = B.xyz - A.xyz, t = normalize(d), c = cross(t, normalize(A.xyz + d*.5 - uEye)), f = normalize(cross(t, vec3(0., 0., -1.)) + vec3(1e-4, 0., 0.)); float sharp = length(c); vec3 s = c/max(sharp, 1e-4); if(dot(s, f) < 0.) s = -s; s = normalize(mix(f, s, smoothstep(.06, .24, sharp)) + 1e-5); float x = mix(-2., B.w + 2., a.x); P = A.xyz + t*x*A.w + s*a.y*14.*A.w; C = vec4(x, a.y*14., 0., 1.);
}`,
  CUT = `
float px(vec2 p, float h){ return max(fwidth(p.y), fwidth(p.x)/h); }
float in_(float d, float e){ return smoothstep(.5*e, -.5*e, d); }
bool gone(vec2 p, float L, float cut){ float b = T(int(id + .5), 3).z; return cut > 0. && p.x > L - cut + 1.8*(h12(vec2(floor(p.y*1.2), id)) - .5) || b > 0. && p.x < b + 2.6*(h12(vec2(floor(p.y*1.2), id + 7.)) - .5); }`,
  SOLID =
    CUT +
    `
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1), G = T(k, 2), H = T(k, 3); vec2 p = C.xy; float h = max(1., H.y), e = px(p, h); if(gone(p, B.w, H.x)) return vec4(0.); vec2 f = form(p, B.w, h); float o = max(.55, 1.4*e), a = in_(f.x - o, e); if(a <= .004) return vec4(0.);
  float t = (B.w - p.x)/h, white = max(in_(f.y + 2.1, e), in_(max(abs(p.y) - .72, max(7. - p.x, 6. - t)), e)); if(H.x > 0. && p.x > B.w - H.x - 1.8 || H.z > 0. && p.x < H.z + 2.4) white = 1.; return vec4(mix(${LINE}, mix(G.rgb, vec3(1.), max(white, G.w)), in_(f.x, e)), 1.)*a;
}`,
  PLAIN =
    CUT +
    `
float there(){ int k = int(id + .5); vec4 B = T(k, 1), H = T(k, 3); vec2 p = C.xy; float h = max(1., H.y); return gone(p, B.w, H.x) ? 0. : in_(form(p, B.w, h).x, px(p, h)); }`;

export async function spears(S, { n = 64, order = 22 } = {}) {
  const A = table(S, n, 4),
    E = table(S, n, 4),
    o = { n, seg: 1, lib: LIB, piece: PIECE, vis: false },
    p = swarm(S, { ...o, texs: [null, A.tex], shade: SOLID, order });

  const q = swarm(S, {
      ...o,
      texs: [null, E.tex],
      shade: PLAIN + 'vec4 shade(){ return vec4(vec3(1. - there()), 1.); }',
      order: order - 0.002,
      blend: 'min',
    }),
    r = swarm(S, {
      ...o,
      texs: [null, E.tex],
      shade: PLAIN + 'vec4 shade(){ return vec4(T(int(id + .5), 2).rgb*there(), 0.); }',
      order: order - 0.001,
      blend: 'add',
    });
  let many = [0, 0];
  const put = (Z, L) => {
    if (L.length > n) throw new Error(`spears: ${L.length} of ${n}`);
    Z.data.fill(0);
    L.forEach((k, i) => {
      const row = (j, v) => Z.data.set(v, (j * n + i) * 4);
      let e = k.end;
      if (!e) {
        const l = k.long / Math.hypot(...k.from);
        e = k.tip.map((v, j) => v + k.from[j] * l);
      }
      const long = Math.hypot(...k.tip.map((v, j) => v - e[j])),
        s = Math.min(k.s, long / 64);
      row(0, [...e, s]);
      row(1, [...k.tip, long / s]);
      row(2, [...(k.c || JADE), k.white > 0.5 ? 1 : 0]);
      row(3, [k.cut || 0, k.head || 1, k.butt || 0, 0]);
    });
    Z.put();
    return L.length;
  };
  return {
    p,
    set(L) {
      many = [
        put(A, L),
        put(
          E,
          L.flatMap((k) =>
            k.was
              ? [0.52, 0.3].flatMap((f, i) => {
                  const w = k.was(i + 1);
                  return w ? [{ ...k, ...w, c: (k.c || JADE).map((v) => v * f), cut: w.cut || 0 }] : [];
                })
              : [],
          ),
        ),
      ];
    },
    shut() {
      p.vis = many[0] > 0;
      q.vis = r.vis = many[1] > 0;
    },
  };
}

const RINGED = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec2 q = vec2(a.x*2. - 1., a.y)*(uV0.w + 2.2*uV1.z); P = uV0.xyz + vec3(q, 0.); N = vec3(0., 0., 1.); C = vec4(q, 0., 1.); }`,
  CIRCLE = `
vec4 shade(){
  vec2 q = C.xy; float r = length(q), R = uV0.w, px = uV3.w, a = atan(q.y, q.x), open = abs(mod(a + 1.5708 + 3.1416, 6.2832) - 3.1416)/3.1416, d = abs(r - R); vec3 G = uV2.z > .5 ? vec3(1.) : uV3.rgb; vec4 o = vec4(0.);
  #define IN(d_) smoothstep(.5*px, -.5*px, d_)
  if(open < uV2.x) o = vec4(mix(mix(${LINE}, G, IN(d - 2.3*px)), vec3(1.), IN(d - .8*px)), 1.)*IN(d - 3.5*px);
  if(uV2.y > .01){ float b = mod(a - uV1.x + 3.1416, 6.2832) - 3.1416, L = uV1.y*uV2.y, m = b/L, W = uV1.z, k = r - R - .30*W, wide = W*.5*pow(max(0., 1. - m*m), .42), x = max(abs(k) - wide, (abs(b) - L)*R), c = max(abs(k) - wide*.40, (abs(b) - L*.80)*R); float s = IN(x - 1.6*px); o = mix(o, vec4(mix(mix(${LINE}, G, IN(x)), vec3(1.), IN(c)), 1.), s); }
  return o;
}`;

export function shield(S, { order = 35 } = {}) {
  const p = swarm(S, { n: 1, seg: 1, piece: RINGED, shade: CIRCLE, order, vis: false });
  return {
    p,
    set(q) {
      p.vis = !!q;
      if (!q) return;
      p.v0 = [...q.at, q.r];
      p.v1 = [q.turn, q.half, q.thick, 0];
      p.v2 = [q.open, q.there, q.hard > 0.5 ? 1 : 0, 0];
      p.v3 = [...(q.c || JADE), q.px];
    },
  };
}
