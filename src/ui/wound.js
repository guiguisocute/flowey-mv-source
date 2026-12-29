import { clamp, hash, lerp } from '../engine/anim.js';
import { swarm, table } from '../engine/swarm.js';
import { FRONT, REAR, CHASSIS, SIDE, K, MX, MY, RIM, GASH } from '../data/wound.js';

const f3 = (v) => `vec3(${v.map((x) => x.toFixed(3)).join(', ')})`,
  f4 = (v) => `vec4(${v.map((x) => x.toFixed(3)).join(', ')})`;

export const LAYERS = 7,
  STEP_ = 1.7;

export const MORE = 2 + LAYERS;

export const PIECES = `
  else if(k == 11){ P = vec3(mix(lo.x + 3., hi.x - 3., q.x), mix(lo.y + 3., hi.y - 3., q.y), 8. - DEEP); N = vec3(0., 0., 1.); C = vec4(P.xy - lo - 3., 5., 1.); }
  else if(k == 12){ P = vec3(mix(-108., 167., q.x), mix(16., 124., q.y), -54.); N = vec3(0., 0., 1.); C = vec4(P.xy - vec2(-108., 16.), 6., 1.); }
  else if(k > 12){ P = vec3(mix(-128., 128., q.x), mix(-118., 142., q.y), -${STEP_}*float(k - 12)); C = vec4(0., 0., 7., 1.); }`;

export const HOLES = (W) => `
const int NB = ${W.length}; const vec4 BA[NB] = vec4[NB](${W.map((q) => f4([...q[0], q[2]])).join(', ')}), BB[NB] = vec4[NB](${W.map((q) => f4([...q[1], q[3]])).join(', ')}); const vec3 CA[NB] = vec3[NB](${W.map((q) => f3(q[4])).join(', ')}), CB[NB] = vec3[NB](${W.map((q) => f3(q[5])).join(', ')});
const vec4 FR = ${f4(FRONT)}, RE = ${f4(REAR)}, CH = ${f4(CHASSIS)}, SI = ${f4(SIDE)};

vec3 here(vec3 P_){ return inverse(mat3(uWm))*(P_ - uWm[3].xyz); }
float bone(vec3 p){ float m = 1e9; for(int i = 0; i < NB; i++){ vec3 a = BA[i].xyz, u = BB[i].xyz - a; float t = clamp(dot(p - a, u)/dot(u, u), 0., 1.); m = min(m, length(p - a - u*t) - mix(BA[i].w, BB[i].w, t)); } return m; }

vec3 shines(vec3 p, vec3 n, float wide){ vec3 o = vec3(0.); for(int i = 0; i < NB; i++){ vec3 a = BA[i].xyz, u = BB[i].xyz - a; float t = clamp(dot(p - a, u)/dot(u, u), 0., 1.); vec3 d = a + u*t - p; float l = length(d) + 1e-3, r = max(l - mix(BA[i].w, BB[i].w, t), 0.); o += mix(CA[i], CB[i], t)*(.25 + .75*max(dot(n, d/l), 0.))/(1. + r*r/(wide*wide)); } return o; }

float torn_(vec2 g){ float a = vn(vec2(g.x*.045, g.y*.34)), b = vn(vec2(g.x*.03 + 9., g.y*1.1)); return .8 + 5.*a + 11.*b*b*b + 1.6*h12(floor(g.yy*1.7)); }
vec2 onto(vec2 p){ return vec2(${MX.toFixed(2)}, ${MY.toFixed(2)}) + ${K.toFixed(4)}*p; }

float open_(vec2 p, float lod){ vec2 u = onto(p); return u.x < 3. || u.y < 3. || u.x > FR.z - 3. || u.y > FR.w - 3. ? 0. : 1. - textureLod(uPd, u/vec2(textureSize(uPd, 0)), lod).a; }

vec3 fibre(vec2 g){ float a = vn(vec2(g.x*.06, g.y*1.3)), b = vn(vec2(g.x*.16 + 5., g.y*3.1)); return mix(vec3(.46, .30, .17), vec3(.86, .69, .47), a*.75 + b*.35)*(.80 + .32*b); }

vec3 within(vec3 col, vec3 p, vec3 n, vec3 to, vec3 see, float white, float hot, float e){
  float far = max(-p.z, 0.), sky = (.60*open_(p.xy, 5.) + .40*open_(p.xy + see.xy*far/max(see.z, .3), 3.))*(.40 + .60*exp(-far/80.)), t = far/max(to.z, .05), sun = to.z > .03 ? open_(p.xy + to.xy*t, clamp(log2(1. + t*.09), 0., 5.))*max(dot(n, to), 0.) : 0.; vec2 c = min(p.xy - vec2(-142., -127.), vec2(203., 127.) - p.xy); float ao = (.38 + .62*smoothstep(0., 36., min(c.x, c.y)))*(.40 + .60*smoothstep(0., 24., e));
  vec3 l = shines(p, n, 15.); return col*((.075 + white*(1.10*sky + .85*sun))*ao + .62*l) + .022*l + hot*(col*1.6 + .25)*(.35 + .65*exp(-e/34.));
}`;

export const PIERCED = ({ knows = '', wall, white, hot, to, after = '' }) => `
vec4 pierced(){
  int what = int(C.z + .5); vec3 X = normalize(uWm[0].xyz), Y = normalize(uWm[1].xyz), Z = normalize(uWm[2].xyz), see = normalize(uEye - P), p = here(P), n = normalize(N), col; mat3 A = mat3(X, Y, Z); vec2 at_ = what == 7 ? (p.xy + vec2(149.4, 132.3))/.9 : C.xy; ${knows}
  float e = bone(p), own = .32, rim = 1., shine = 0., fresh = 0.; bool in_ = false; vec2 q = floor(at_*1.4);
  if(what == 0 || what == 7){
    vec2 w = onto(p.xy); if(w.x < 0. || w.y < 0. || w.x >= FR.z || w.y >= FR.w) return vec4(0.); ivec2 s = ivec2(w); vec4 t = texelFetch(uPd, s, 0), m = texelFetch(uPe, s, 0); if(t.a < .5 || (w.y < 11. && texelFetch(uPd, s + ivec2(4, 6), 0).a*texelFetch(uPd, s + ivec2(-4, 6), 0).a < .5)) return vec4(0.); bool glass = m.a > .72 && m.a < .92; vec2 g = abs(p.x) > 118. || p.x < -100. && abs(p.y) < 70. ? p.yx : p.xy; e -= glass ? 2. + 4.*vn(p.xy*.2) : torn_(g); if(e < 0.) return vec4(0.);
    vec3 k = vec3(m.rg*2. - 1.004, 0.); k.z = sqrt(max(1. - dot(k.xy, k.xy), 0.)); n = normalize(A*k); col = t.rgb; rim = m.b < .999 && m.b > 0. ? .8 : 0.; fresh = m.a < .70 ? 1. : 0.; float f = vn(vec2(g.x*.05, g.y*1.2)); if(!glass && e < 7.){ float u = smoothstep(7., 1., e + 4.*f); col = mix(col, fibre(g), u); fresh = max(fresh, u); n = normalize(n + Y*(f - .5)*1.2*u); } if(glass) shine = 1.5;
    if(what == 7){ float deep = -p.z; col = glass ? mix(vec3(.16, .24, .21), vec3(.62, .78, .72), h12(vec2(floor(p.x*1.3), floor(p.y*1.3)))) : (fract(deep*.29) < .5 ? vec3(.80, .62, .41) : vec3(.44, .30, .18))*(.72 + .5*vn(p.xy*.5 + deep)); fresh = glass ? .6 : 1.; own = .7; n = normalize(n + .6*Z*(h12(q) - .5) + .5*X*(vn(p.yx*.7) - .5)); rim = 0.; }
  } else if(what < 5){
    vec2 g = what == 3 ? C.xy : C.yx; e -= torn_(g)*(what == 4 ? .45 : .6); if(e < 0.) return vec4(0.); in_ = dot(n, see) < 0.; if(in_){ n = -n; vec2 u = what == 3 || what == 4 ? vec2(C.y/128., p.y/254. + .5) : vec2(C.y/128., (p.x + 142.)/345.); vec4 t = texture(uPd, (SI.xy + 2. + clamp(u, 0., 1.)*(SI.zw - 4.))/vec2(textureSize(uPd, 0))); col = t.rgb; } else { ${wall} } float f = vn(vec2(g.x*.05, g.y*1.2)); if(what < 4 && e < 7.){ float u = smoothstep(7., 1., e + 4.*f); col = mix(col, fibre(g), u); fresh = u; }
  } else { bool back = what == 5; vec4 R = back ? RE : CH; vec2 u = C.xy/(back ? vec2(339., 248.) : vec2(275., 108.)); ivec2 s = ivec2(R.xy + clamp(u, vec2(0.), vec2(.9999))*R.zw); vec4 t = texelFetch(uPd, s, 0), m = texelFetch(uPe, s, 0); e -= 3.5*vn(p.xy*.16) + 1.5*h12(floor(p.xy*.5)); if(t.a < .5 || e < 0.) return vec4(0.); vec3 k = vec3(m.rg*2. - 1.004, 0.); k.z = sqrt(max(1. - dot(k.xy, k.xy), 0.)); n = normalize(A*k); col = t.rgb*1.15; if(e < 3.) col *= .45; in_ = true; }
  vec3 o, m = vec3(dot(n, X), dot(n, Y), dot(n, Z)); if(in_) o = within(col, p, m, vec3(dot(${to}, X), dot(${to}, Y), dot(${to}, Z)), vec3(dot(see, X), dot(see, Y), dot(see, Z)), ${white}, ${hot}, max(e, 0.));
  else { float near = mix(smoothstep(0., 30., bone(p)), 1., .75*fresh); o = light_(col*mix(.42, 1., near)*(1. + .45*fresh), n, P, rim*near, shine, q, mix(own, .85, fresh)) + (col + .03)*shines(p, m, 11.)*.42; if(what == 7) o += ${hot}*(col + .2)*.8; }
  ${after} return vec4(o, 1.);
}`;

export const away = (W) => (p) =>
  W.reduce((m, [a, b, r0, r1]) => {
    const u = b.map((v, i) => v - a[i]),
      l = u[0] ** 2 + u[1] ** 2 + u[2] ** 2,
      t = clamp(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1] + (p[2] - a[2]) * u[2]) / l);
    return Math.min(m, Math.hypot(...p.map((v, i) => v - a[i] - u[i] * t)) - lerp(r0, r1, t));
  }, 1e9);
const unit = (v) => {
    const l = Math.hypot(...v) || 1;
    return v.map((x) => x / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),
  mix = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));

const inCase = ([x, y, z], more = 0) => {
  if (z > more || z < -236 - more) return false;
  const h = z < -128 ? (-128 - z) / 108 : 0,
    ix = z < -128 ? 30 + 66 * h : 0,
    iy = z < -128 ? 22 + 48 * h : 0;
  return x > -142 + ix - more && x < 203 - ix + more && y > -127 + iy - more && y < 127 - iy + more;
};

export const shards = (W) => {
  const far = away(W),
    L = [];
  RIM.forEach(([x, y, nx, ny, open], i) => {
    const h = (k) => hash(i * 5.31 + k * 1.77 + 2);
    if (h(0) < 0.24 || open > 0.6 || open < 0.28) return;
    const wide = 5 + 9 * h(1),
      long = (12 + 26 * h(2) ** 1.4) * (h(3) < 0.2 ? 1.5 : 1),
      lean = h(4) < 0.16 && x < -40 ? 0.35 + 0.6 * h(5) : -(0.25 + 1.0 * h(5)),
      at = [x - nx * 3, y - ny * 3, -1.5 - 2 * h(6)],
      a = 0.7 * (h(7) - 0.5),
      d = [nx * Math.cos(a) - ny * Math.sin(a), nx * Math.sin(a) + ny * Math.cos(a)],
      v = [d[0] * Math.cos(lean) * long, d[1] * Math.cos(lean) * long, Math.sin(lean) * long];
    if (far(at) < 4 || [0.5, 0.8, 1].some((k) => far(plus(at, v, k)) < 3)) return;
    L.push({
      at,
      u: [-ny * wide, nx * wide, 3 * (h(8) - 0.5)],
      v,
      skew: 1.1 * (h(9) - 0.5),
      blunt: h(10) < 0.45 ? 0.2 + 0.5 * h(11) : 0,
      n: i,
    });
  });
  return L;
};

export const splinters = (W) => {
  const far = away(W),
    L = [],
    push = (at, d, o) => {
      const long = Math.hypot(...d);
      if (far(at) < -1.5 || [0.25, 0.5, 0.75, 1].some((u) => far(plus(at, d, u)) < 0.5) || long < 5) return;
      L.push({ at, d, bend: [0, 0, 0], wide: 1.6, dark: 0, n: L.length, ...o });
    },
    h_ = (i) => (k) => hash(i * 7.13 + k * 1.93 + 5);

  const edge = (side, n, seed) => {
    for (let i = 0; i < n; i++) {
      const h = h_(seed + i),
        u = ((i + h(0)) / n) * (GASH.length - 1),
        j = Math.min(GASH.length - 2, Math.floor(u)),
        [y, xl, xr] = mix(GASH[j], GASH[j + 1], u - j),
        z = -0.5 - 9 * h(5);
      let x = side > 0 ? xl : xr;
      while (far([x, y, z]) < 5) x -= side;
      const long = 6 + 22 * h(1) ** 1.6,
        up = 0.55 * (h(2) - 0.5),
        out = h(3) < 0.55 ? -(0.1 + 0.7 * h(4)) : 0.1 + 0.6 * h(4);
      push(
        [x - side * 2.5, y, z],
        unit([side, up, out]).map((v) => v * long),
        { bend: [0, 1.6 * (h(7) - 0.5), 2 * (h(8) - 0.5)], wide: 0.8 + 1.5 * h(9), dark: h(10) < 0.35 ? 0.6 : 0 },
      );
    }
  };
  edge(1, 34, 10);
  edge(-1, 34, 60);

  for (const [w, [a, b, r0, r1]] of W.entries()) {
    const ax = unit(plus(b, a, -1)),
      long = Math.hypot(...plus(b, a, -1)),
      n = Math.ceil(long / 1.5);
    let was = inCase(a);
    if (long < 12) continue;
    const side = unit(cross(ax, Math.abs(ax[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])),
      other = cross(ax, side);
    for (let i = 1; i <= n; i++) {
      const c = mix(a, b, i / n),
        is = inCase(c);
      if (is === was) continue;
      was = is;
      const r = lerp(r0, r1, i / n),
        out = !is,
        seed = 200 + w * 40 + i,
        m = Math.round(9 + r * 0.55);
      for (let j = 0; j < m; j++) {
        const h = h_(seed + j * 1.31),
          t = (6.283 * (j + 0.8 * h(0))) / m,
          e = side.map((v, k) => v * Math.cos(t) + other[k] * Math.sin(t));
        let p = plus(c, e, r + 2.5 + 3 * h(1));
        let k = 0;
        const in0 = inCase(p);
        while (k < 16 && inCase(plus(p, ax, k)) === in0 && inCase(plus(p, ax, -k)) === in0) k++;
        if (k > 15) continue;
        p = plus(p, ax, inCase(plus(p, ax, k)) !== in0 ? k : -k);
        if (p[2] > -4 && ((Math.abs(p[0]) < 104 && Math.abs(p[1]) < 78) || p[1] > 74)) continue;
        for (let m_ = 0; m_ < 8 && far(p) < 5; m_++) p = plus(p, e, 1);
        const l = (out ? 10 : 7) + (out ? 24 : 15) * h(2) ** 1.6,
          way = unit(
            plus(
              plus(
                ax.map((v) => v * (0.55 + 0.6 * h(3))),
                e,
                (out ? 0.65 : 0.15) * (0.4 + h(4)),
              ),
              [h(5) - 0.5, h(6) - 0.5, h(7) - 0.5],
              0.5,
            ),
          );
        push(
          p,
          way.map((v) => v * l),
          { bend: e.map((v) => v * (out ? 3 : -1.5) * h(8)), wide: 0.9 + 1.9 * h(9), dark: h(10) < 0.4 ? 0.7 : 0 },
        );
      }
    }
  }
  return L;
};

const T_ = '#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)\n',
  CORNERS =
    T_ +
    'vec2 corner(int j, vec4 B, vec4 D){ return j == 0 ? vec2(-1., 0.) : j == 1 ? vec2(1., 0.) : j == 2 ? vec2(B.w - .5*D.w, 1.) : vec2(B.w + .5*D.w, 1. - .35*D.w); }\n';
const GLASS =
    CORNERS +
    `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5), v = gl_VertexID; vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); vec3 n = normalize(cross(B.xyz, D.xyz)); if(n.z < 0.) n = -n; const int J[16] = int[16](0, 1, 2, 3, 3, 0, 0, 0, 1, 1, 3, 3, 2, 2, 0, 0); int j = J[v]; bool deep = v > 6 && (v & 1) == 1; vec2 c = corner(j, B, D); P = A.xyz + B.xyz*c.x + D.xyz*c.y + n*(deep ? -1.6 : 1.6); N = n; C = vec4(c.x*length(B.xyz), c.y*length(D.xyz), v > 5 ? 1. : 0., 1.);
}`,
  SPLIT =
    T_ +
    `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); float x = a.x; vec3 e = (inverse(uWm)*vec4(uEye, 1.)).xyz, c = A.xyz + B.xyz*x + D.xyz*x*x, t = normalize(B.xyz + 2.*D.xyz*x), s = normalize(cross(t, e - c)); float w = D.w*mix(1.1, .72, x)*(.78 + .44*h12(vec2(floor(x*6.), B.w))); P = c + s*a.y*w; N = t; C = vec4(x*length(B.xyz), a.y, w, 1.);
}`;

const GLAZED = ({ want, knows = '', hot, W }) =>
    CORNERS +
    want +
    HOLES(W) +
    `
float side(vec2 p, vec2 a, vec2 b){ vec2 u = b - a, v = p - a; return length(v - u*clamp(dot(v, u)/dot(u, u), 0., 1.)); }
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); vec2 at_ = C.xy; ${knows} vec3 see = normalize(uEye - P), n = normalize(cross(dFdx(P), dFdy(P))), p = here(P); if(dot(n, see) < 0.) n = -n; vec2 g = vec2(length(B.xyz), length(D.xyz)), c0 = corner(0, B, D)*g, c1 = corner(1, B, D)*g, c2 = corner(3, B, D)*g, c3 = corner(2, B, D)*g; float e = min(min(side(C.xy, c1, c2), side(C.xy, c2, c3)), side(C.xy, c3, c0)); bool rim = C.z > .5;

  vec2 d = normalize(D.xy + 1e-4); vec3 dirt = textureLod(uPd, onto(A.xy - d*(6. + C.y) + normalize(B.xy)*C.x)/vec2(textureSize(uPd, 0)), 0.).rgb, col = rim ? mix(vec3(.30, .43, .38), vec3(.80, .94, .89), h12(floor(C.xy*1.2) + float(k))) : dirt*.9 + .02; float chip = smoothstep(2.2, .3, e + 1.4*(vn(C.xy*.8 + float(k)) - .4)); if(!rim) col = mix(col, vec3(.74, .88, .83), chip*.85);
  vec3 o = light_(col, n, P, 0., rim ? .8 : .7, floor(C.xy*2.), .55) + (col + .05)*shines(p, normalize(vec3(dot(n, normalize(uWm[0].xyz)), dot(n, normalize(uWm[1].xyz)), dot(n, normalize(uWm[2].xyz)))), 13.)*(rim ? .75 : .5) +${hot}*(col + .1)*(rim ? .9 : .35); return vec4(o, 1.);
}`,
  SPLITTED = ({ want, knows = '', hot, W }) =>
    T_ +
    want +
    HOLES(W) +
    `
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2), E = T(k, 3); vec2 at_ = vec2(C.x, C.y*C.z); ${knows} vec3 see = normalize(uEye - P), t = normalize(N), s = normalize(cross(t, see)), u = cross(s, t); float v = C.y, f = vn(vec2(C.x*.22, v*2.6 + B.w)), L = length(B.xyz), s0 = 1.5*fract(B.w*3.7) - .75, tip = 1. - .62*abs(v - s0) - .16*h12(vec2(floor(v*5.), B.w)); if(abs(v) > .74 + .5*f || C.x > L*tip) return vec4(0.);   vec3 n = normalize(s*(v*.8 + (f - .5)*.9) + u*.75), p = here(P), col = fibre(vec2(C.x*2.2 + B.w*7., v*C.z*1.1 + B.w)); if(v > .25 && E.x > .5) col = mix(col, vec3(.19, .11, .065), .85); col *= .62 + .38*smoothstep(0., 7., C.x);
  vec3 o = light_(min(col*1.55, vec3(1.)), n, P, 0., .15, floor(at_*2.), .92) + (col + .03)*shines(p, normalize(vec3(dot(n, normalize(uWm[0].xyz)), dot(n, normalize(uWm[1].xyz)), dot(n, normalize(uWm[2].xyz)))), 11.)*.30 +${hot}*(col + .1)*.5; return vec4(o, 1.);
}`;

export function round(S, W, { base, lib = '', texs, want, knows, hot, order, goes = () => 1e6 }) {
  const G = shards(W),
    P = splinters(W),
    a = table(S, G.length, 3),
    b = table(S, P.length, 4),
    put = (T, i, r, v) => T.data.set(v, (r * T.w + i) * 4);
  G.forEach((q, i) => {
    put(a, i, 0, [...q.at, goes(plus(q.at, q.v, 0.5))]);
    put(a, i, 1, [...q.u, q.skew]);
    put(a, i, 2, [...q.v, q.blunt]);
  });
  P.forEach((q, i) => {
    put(b, i, 0, [...q.at, goes(plus(q.at, q.d, 0.5))]);
    put(b, i, 1, [...q.d, (q.n * 0.731) % 19]);
    put(b, i, 2, [...q.bend, q.wide]);
    put(b, i, 3, [q.dark, 0, 0, 0]);
  });
  a.put();
  b.put();
  const t = (T) => [texs[0], T.tex, texs[2], texs[3], texs[4]],
    glass = swarm(S, {
      ...base,
      n: G.length,
      seg: 7,
      lib,
      piece: GLASS,
      shade: GLAZED({ want, knows, hot, W }),
      texs: t(a),
      order,
    }),
    wood = swarm(S, {
      ...base,
      n: P.length,
      seg: 6,
      lib,
      piece: SPLIT,
      shade: SPLITTED({ want, knows, hot, W }),
      texs: t(b),
      order,
    });
  return { all: [glass, wood], G, P };
}
