import { line, LINE } from './pix.js';

const BOX = `
float ink(vec2 u){ u = floor(u); float o = 0.; if(u.x < 0.) return 0.; if(u.y >= 0. && u.y < ${LINE}. && u.x < uV1.x) o = texelFetch(uPa, ivec2(u), 0).a; u.y -= uV3.w; if(u.y >= 0. && u.y < ${LINE}. && u.x < uV1.y) o = texelFetch(uPb, ivec2(u), 0).a; return o; }
float bar(vec2 u){ if(uV2.x < .5) return 0.; float n = uV3.z > .5 ? uV1.y : uV1.x; u = floor(u) - vec2(n + 2., uV3.z*uV3.w + 1.); return step(0., u.x)*step(u.x, 8.)*step(0., u.y)*step(u.y, 14.); }
float frame(vec2 p, vec2 h, float w){ vec2 d = abs(p) - h; return step(max(d.x, d.y), 0.)*step(-w, max(d.x, d.y)); }
vec4 draw(vec2 q){
  vec2 Z = uSize - 2.*uV5.w; q -= uV5.w; if(uV5.z > 0.){ vec2 c = Z*.5 + uV5.xy, d = q - c; float r = max(dot(d, d), 1.), a = .55*uV5.z/(r + 26000.), m = cos(a), n = sin(a); d *= sqrt(1. + uV5.z/r); q = c + vec2(d.x*m - d.y*n, d.x*n + d.y*m); }
  float D = uV0.w, k = floor(uV0.z*30.), slab = floor(q.y/(D*4.)), r = h12(vec2(slab, k)), torn = uV3.x; vec2 p = q - Z*.5; if(r > 1. - .75*torn) p.x += (h12(vec2(slab + 9., k)) - .5)*torn*150.; if(uV3.y < 1. && h12(floor(p/(D*6.)) + 3.) > uV3.y) return vec4(0.);
  vec2 h = Z*.5 - 26.; float rag = (vn(vec2(floor(p.x/D)*.13, 2.)) + .6*vn(vec2(floor(p.x/D)*.47, k*.7)) - .8)*D*7.*(1. - uV0.x*.88); h.y = max(h.y*uV0.x, D*.8); p.y += rag; h.x *= min(1., .35 + uV0.x*1.2);
  float a = uV2.w*D, R = frame(p + vec2(a, 0.), h, D*1.05), C = frame(p - vec2(a, 0.), h, D*1.05); bool in_ = abs(p.x) < h.x && abs(p.y) < h.y; vec3 o = vec3(0.); float al = 0.;
  if(in_){ float l = mod(floor(q.y/D), 2.), n = vn(vec2(p.x*.012, p.y*.05 - uV0.z*2.)); o = vec3(.155, .004, .014)*(1. + uV4.w)*(.70 + .5*n)*(.82 + .18*l); al = .93; }
  vec2 u = (p + Z*.5 - vec2(26. + D*8., 0.))/D; u.y -= Z.y*.5/D - (uV3.w + ${LINE}.)*.5 + .5; if(uV0.x > .6 && in_){
    float x0 = uV1.z, line_ = uV1.w; bool fresh = uV2.y < .085 && u.x >= x0 && (line_ > .5 ? u.y > uV3.w - 1. : u.y <= uV3.w - 1.); vec2 s = vec2(uV2.w, 0.); float A = ink(u + s), B = ink(u - s), W = max(bar(u + s), 0.), V = max(bar(u - s), 0.); A = max(A, W); B = max(B, V);
    vec3 c = vec3(1., .10, .13)*A + vec3(.02, .90, .92)*B; if(fresh) c = max(c, vec3(1., .93, .86)*max(A, B)); o = mix(o, c, max(A, B)); al = max(al, max(A, B));
    if(uV4.z > 0. && u.x > uV4.x - 2. && u.x < mix(uV4.x - 2., uV4.y + 2., uV4.z) && abs(u.y - 9. + .06*(u.x - uV4.x)) < 1.6){ o = vec3(1., .03, .06); al = 1.; } }
  vec3 f = vec3(1., .05, .085)*R + vec3(.0, .62, .66)*C; if(R + C > 0.){ o = max(o*.4, f*(uV0.x < .5 ? 1.3 : 1.)); al = 1.; } o = mix(o, vec3(1., .96, .93)*al, uV2.z); return vec4(o*(uV2.z > 0. ? 1. : 1.), al);
}`;

export function order(S, lines, was = lines) {
  const L = lines.map((s) => line(S, s)),
    at = [],
    of = [];
  let a = 0;
  lines.forEach((l, j) => {
    const w = was[j],
      m = [...w].length,
      e = L[j].n,
      up = (i) =>
        Array.isArray(w) ? (i ? w[i - 1] : 0) : m === e || i <= 2 ? i : 2 + Math.round(((i - 2) * (e - 2)) / (m - 2));
    for (let i = 0; i < m; i++) {
      at.push([j, L[j].ends[up(i)], L[j].ends[up(i + 1)]]);
      of.push(a + up(i + 1));
    }
    a += e;
  });
  return { L, n: at.length, at, of, text: lines.join('') };
}

export function prompt(S, { w = 850, h = 190, dot = 3.6, order: o = 10.05 } = {}) {
  const p = S.add({ frag: BOX, w, h, x: 640 - w / 2, y: 0, order: o, vis: false, texs: [null, null] });
  return {
    p,
    w,
    h,
    dot,
    show(q) {
      p.vis = !!q && (q.open ?? 1) > 0;
      if (!p.vis) return;
      const {
          what,
          n = 0,
          open = 1,
          hard = 0,
          time,
          cursor = 1,
          age = 9,
          white = 0,
          apart = 1,
          torn = 0,
          left = 1,
          strike = null,
          red = 0,
          x = 640,
          y = 266,
          z = 200,
          sink = null,
          r = 0,
          s = 1,
          wide: W = w,
        } = q,
        k = Math.min(n, what.n),
        last = k ? what.at[k - 1] : [0, 0, 0],
        two = what.L.length > 1,
        done = (j) => {
          let e = 0;
          for (let i = 0; i < k; i++) if (what.at[i][0] === j) e = what.at[i][2];
          return e;
        };
      const m = sink ? 420 : 0;
      Object.assign(p, {
        x: x - W / 2 - m,
        y: y - h / 2 - m,
        w: W + 2 * m,
        h: h + 2 * m,
        px: W / 2 + m,
        py: h / 2 + m,
        rz: r,
        s,
        v5: sink ? [(sink[0] - x) / s, (sink[1] - y) / s, sink[2] / s / s, m] : [0, 0, 0, 0],
        z,
        texs: [what.L[0].tex, (what.L[1] || what.L[0]).tex],
        v0: [open, hard, time, dot],
        v1: [q.upto ?? done(0), two ? done(1) : 0, last[1], last[0]],
        v2: [cursor, age, white, apart],
        v3: [torn, left, last[0], two ? LINE + 2 : 0],
        v4: [strike ? strike[0] : 0, strike ? strike[1] : 0, strike ? strike[2] : 0, red],
      });
    },
  };
}
