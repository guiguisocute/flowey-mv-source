import { swarm, table } from '../engine/swarm.js';
import { axes } from './lake.js';

const LIB =
    '#define T(k, r) texelFetch(uPb, ivec2(k, r), 0)\nbool heart(ivec2 d){ return d.x >= 0 && d.y >= 0 && d.x < 16 && d.y < 16 && texelFetch(uPa, ivec2(16) + d*14 + 7, 0).a > .5; }\n',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); P = N = vec3(0.); C = vec4(0.); if(A.w <= 0. || B.w <= .003) return; float c = cos(D.y), s = sin(D.y); vec2 q = vec2(a.x*2. - 1., a.y), r = vec2(q.x*c - q.y*s, q.x*s + q.y*c)*A.w; P = A.xyz + uV0.xyz*r.x + uV1.xyz*r.y; N = vec3(D.z, D.w, 0.); C = vec4(q, D.x, 1.);
}`,
  SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1); vec2 q = C.xy; float a = 1., m = 0.; if(C.z > 1.5){ float r = length(q); a = max(exp(-r*r*3.4) - .034, 0.)*1.035; }
  else if(C.z > .5){ float R = max(N.y, 2.); vec2 g = floor(abs(q)*(R + .5) + .5); vec2 w = vec2(1. - g.x/R, 1. - g.y/R); if(max(g.x, g.y) > R || !(g.y <= floor(w.x*w.x*w.x*R*.34) || g.x <= floor(w.y*w.y*w.y*R*.34))) return vec4(0.); float f = max(g.x, g.y)/R; m = smoothstep(.42, .10, f); a = smoothstep(1.25, .55, f); }
  if(C.z > 2.5){
    vec2 e = (q*.5 + .5)*16., f = fract(e) - .5; ivec2 d = ivec2(floor(e)); if(!heart(d)) return vec4(0.); int in_ = 0; for(int r = 1; r < 4; r++){ if(heart(d + ivec2(r, 0)) && heart(d - ivec2(r, 0)) && heart(d + ivec2(0, r)) && heart(d - ivec2(0, r))) in_ = r; else break; }
    float up = clamp(.5 - (float(d.x) - 7.5)*.025 - (float(d.y) - 7.)*.055, 0., 1.), px = fwidth(e.x), line = (1. - smoothstep(.05, .05 + max(px, .02), .5 - max(abs(f.x), abs(f.y))))*smoothstep(.5, .16, px), run = smoothstep(2.1, .4, abs(float(d.x) + float(d.y)*.8 - 46.*N.x + 6.));
    vec3 c = B.rgb, o = in_ == 0 ? pow(c, vec3(1.5))*(.72 + .28*up) : in_ == 1 ? pow(c, vec3(1.15))*(.88 + .12*up) : in_ == 2 ? mix(c, vec3(1.), .10 + .12*up) : mix(c, vec3(1.), .26 + .20*up); if((d.x == 3 || d.x == 4) && d.y > 1 && d.y < 5 || d.y == 2 && d.x == 5) o = mix(o, vec3(1.), .72); return vec4(mix(o, vec3(1.), max(.24*line, .72*run)), 1.)*B.w;
  }
  return vec4(mix(B.rgb, vec3(1.), m*N.x), 1.)*a*B.w;
}`;

export async function glints(S, { n = 400, order = 30 } = {}) {
  const sheet = await S.image('assets/calm/souls.png', true),
    A = table(S, n, 3),
    p = swarm(S, {
      n,
      seg: 1,
      lib: LIB,
      piece: PIECE,
      shade: SHADE,
      texs: [sheet, A.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
    });
  p.soft = true;
  return {
    p,
    set(L, c) {
      if (L.length > n) throw new Error(`glints: ${L.length} of ${n}`);
      const { r, d } = axes(c);
      A.data.fill(0);
      L.forEach((q, i) =>
        [
          [...q.at, q.r],
          [...q.c, q.a ?? 1],
          [q.k || 0, q.turn || 0, q.core ?? 1, q.dots || 5],
        ].forEach((v, j) => A.data.set(v, (j * n + i) * 4)),
      );
      A.put();
      p.vis = L.length > 0;
      p.v0 = [...r, 0];
      p.v1 = [...d, 0];
    },
  };
}

const LINE = (N) => `
vec4 R(int i, int r){ return texelFetch(uPb, ivec2(clamp(i, 0, ${N}), r), 0); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int w = int(i + .5), j = int(a.x*${N}. + .5); vec4 A = R(j, 2*w); P = N = vec3(0.); C = vec4(0.); if(uX[w].w <= 0.) return; vec3 d = R(j + 1, 2*w).xyz - R(j - 1, 2*w).xyz; float l = length(d); if(l < 1e-4) d = vec3(1., 0., 0.); vec3 s = normalize(cross(d, uEye - A.xyz) + 1e-5); float h = R(j, 2*w + 1).x; P = A.xyz + s*a.y*h; C = vec4(a.y, A.w, float(w), 1.);
}`,
  LINED = `
vec4 shade(){ int w = int(C.z + .5); float v = abs(C.x), in_ = smoothstep(.55, .25, v), out_ = pow(max(1. - v, 0.), 1.6)*.42; vec3 c = mix(uX[w].rgb, vec3(1.), .30*in_*C.y); return vec4(c, 1.)*max(in_, out_)*C.y*uX[w].w; }`;

export function trails(S, { n = 6, N = 240, order = 29 } = {}) {
  const A = table(S, N + 1, 2 * n),
    more = new Float32Array(68),
    p = swarm(S, {
      n,
      seg: N,
      lib: '',
      piece: LINE(N),
      shade: LINED,
      texs: [null, A.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      vis: false,
    });
  p.more = more;
  p.soft = true;
  let many = 0;
  return {
    p,
    set(L) {
      A.data.fill(0);
      more.fill(0);
      many = L.length;
      L.forEach((q, w) => {
        more.set([...q.c, q.a ?? 1], 4 * w);
        q.pts.forEach((v, j) => {
          A.data.set(v.slice(0, 4), (2 * w * (N + 1) + j) * 4);
          A.data[((2 * w + 1) * (N + 1) + j) * 4] = v[4];
        });
      });
      A.put();
    },
    show() {
      p.vis = many > 0;
    },
  };
}
