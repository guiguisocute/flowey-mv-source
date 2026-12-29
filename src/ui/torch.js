import { swarm, table } from '../engine/swarm.js';

const VERT = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = texelFetch(uPb, ivec2(k, 0), 0), B = texelFetch(uPb, ivec2(k, 1), 0), M = texelFetch(uPb, ivec2(k, 2), 0); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y); float c = cos(B.y), s = sin(B.y); P = A.xyz + M.xyz*uV0.x + vec3(q.x*c - q.y*s, q.x*s + q.y*c, 0.)*A.w; C = vec4(q*.5 + .5, 0., 1.); }`,
  SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 B = texelFetch(uPb, ivec2(k, 1), 0); vec2 q = floor(C.xy*96.) + .5; float w = .030; vec2 u = (q + w*96.*(vec2(vn(q*.11 + vec2(id, uT*7.)), vn(q*.11 + vec2(uT*7., id))) - .5)*2.)/96.; if(u.x < .01 || u.y < .01 || u.x > .99 || u.y > .99) return vec4(0.);
  float n = floor(B.x + .5); vec4 t = textureLod(uPa, (vec2(mod(n, 3.), floor(n/3.)) + u)/3., .6); if(t.a < .5) return vec4(0.); if(B.w > 0. && vn(q*.13 + id*3.) < B.w) return vec4(0.); vec3 c = t.rgb/t.a; return vec4(min(c*B.z, vec3(1.)), 1.);
}`;

export async function flames(S, { n = 240, order = 10.045 } = {}) {
  const t = await S.image('assets/bloom/fire.png', true),
    D = table(S, n, 3),
    p = swarm(S, {
      n,
      seg: 1,
      piece: VERT,
      shade: SHADE,
      texs: [t, D.tex],
      order,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      s: 1,
      vis: false,
    });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`flames: ${L.length} of ${n}`);
      D.data.fill(0);
      many = L.length;
      const row = (i, r, v) => D.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, [Math.max(0, Math.min(8, Math.floor(q.age * 9))), q.r || 0, q.bri ?? 1.1, q.gone || 0]);
        if (q.to) row(i, 2, [...q.to, 0]);
      });
      D.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}
