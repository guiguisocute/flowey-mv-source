import { swarm, table } from '../engine/swarm.js';
import { FRIENDS } from '../data/friends.js';

const MADE = { sweet: [0, 0], fire: [1, 1], neo: [2, 2], bone: [3, 0] },
  INKS = [
    [0, 0, 0],
    [0.58, 0.13, 0.96],
    [0.84, 0.62, 1.0],
    [1, 1, 1],
    [0, 0, 0],
    [1.0, 0.36, 0.03],
    [1.0, 0.8, 0.08],
    [1, 1, 1],
    [0, 0, 0],
    [1.0, 0.24, 0.76],
    [1.0, 0.95, 0.05],
    [1, 1, 1],
    [0, 0, 0],
    [0.1, 0.8, 1.0],
    [1, 1, 1],
    [1, 1, 1],
  ].flatMap((c) => [...c, 0]);

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), R = T(k, 1), B = T(k, 2), M = T(k, 4); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return;
  vec2 q = vec2(a.x - .5, a.y*.5)*R.zw*A.w*B.yz; float r = B.x + M.w*uV0.x, c = cos(r), s = sin(r); vec2 w = vec2(q.x*c - q.y*s, q.x*s + q.y*c); vec3 D = T(k, 7).xyz; P = A.xyz + M.xyz*uV0.x; if(dot(D, D) > 0.){ D = normalize(D); P += normalize(cross(D, uEye - A.xyz))*w.x - D*w.y; } else P += vec3(w, 0.); C = vec4(a.x*R.z, (a.y*.5 + .5)*R.w, r, 1.);
}`,
  SHADE = `
vec4 at(vec4 R, vec2 u){ return u.x < 0. || u.y < 0. || u.x >= R.z || u.y >= R.w ? vec4(0.) : texelFetch(uPa, ivec2(R.xy + u), 0); }
float high(vec4 R, vec2 u){ vec4 t = at(R, u); return t.a*t.r*t.b; }
vec4 shade(){
  int k = int(id + .5); vec4 R = T(k, 1), B = T(k, 2), G = T(k, 3), I = T(k, 5), O = T(k, 6), H = T(k, 7); vec2 u = floor(C.xy); vec4 t = at(R, u); if(t.a < .5) return vec4(0.); bool line = t.r < .5; int m = int(G.x*4. + .5);
  if(line && B.w > .5 && B.w < 1.5){ if(min(min(at(R, u + vec2(1., 0.)).a, at(R, u - vec2(1., 0.)).a), min(at(R, u + vec2(0., 1.)).a, at(R, u - vec2(0., 1.)).a)) < .5) return vec4(0.); if(O.w < .5 && I.w < .5) return vec4(uX[m + 1].rgb*H.w, 1.); }
  if(I.w > 1.5) return vec4(vec3(line ? 1. : 0.), 1.); if(I.w > .5) return vec4(1.); if(O.w > .5 && O.w < 1.5) return vec4(O.rgb*H.w, 1.); if(line) return vec4(I.rgb, 1.);
  if(B.w > .5){ float d = floor(t.g*255./16. + .5), tick = floor(uT*12.), v = d/G.y + G.w*(vn(vec2(u.x*.17 + id*7., u.y*.14 + tick*.8)) - .5); return vec4(uX[m + (v > .68 ? 3 : v > .34 ? 2 : 1)].rgb*H.w, 1.); }
  vec2 g = vec2(high(R, u + vec2(1., 0.)) - high(R, u - vec2(1., 0.)), high(R, u + vec2(0., 1.)) - high(R, u - vec2(0., 1.))); g.x *= sign(B.y); float c = cos(C.z), s = sin(C.z); g = vec2(g.x*c - g.y*s, g.x*s + g.y*c); float key = dot(normalize(vec3(-g, .50)), normalize(vec3(-.50, -.72, .52)));
  return vec4((key < G.z ? uX[m + 1].rgb : u.y >= G.y ? uX[m + 2].rgb : O.w > 1.5 ? O.rgb : uX[m + 3].rgb)*H.w, 1.);
}`;

export async function friends(S, { n = 400, order = 24 } = {}) {
  const sheet = await S.image('assets/end/friends.png', true),
    A = table(S, n, 8),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PIECE, shade: SHADE, texs: [sheet, A.tex], order, vis: false });
  p.more = new Float32Array(68);
  p.more.set(INKS);
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`friends: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        const [ink, light] = MADE[q.m] || [0, 0];
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, FRIENDS[q.k]);
        row(i, 2, [q.r || 0, q.sx ?? 1, q.sy ?? 1, q.light ?? light]);
        row(i, 3, [ink, light ? q.deep || 4 : (q.low ?? 999), q.dark ?? 0.2, q.wild ?? (light ? 0.4 : 0)]);
        if (q.to) row(i, 4, q.to);
        row(i, 5, [...(q.ink || [0, 0, 0]), q.flash || 0]);
        row(i, 6, q.c || !q.m ? [...(q.c || [1, 1, 1]), q.m ? 2 : 1] : [0, 0, 0, 0]);
        row(i, 7, [...(q.axis || [0, 0, 0]), q.bri ?? 1]);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}

export const echoes = (q, was, inks, eye) =>
  inks.flatMap((c, i) => {
    const p = was(i + 1);
    if (!p) return [];
    const k = (eye[2] - q.z + 3 * (i + 1)) / (eye[2] - p[2]);
    return [
      {
        ...q,
        m: undefined,
        light: (MADE[q.m] || [0, 0])[1],
        c,
        flash: 0,
        to: undefined,
        x: eye[0] + (p[0] - eye[0]) * k,
        y: eye[1] + (p[1] - eye[1]) * k,
        z: eye[2] + (p[2] - eye[2]) * k,
        s: q.s * k,
        r: p[3] ?? q.r,
      },
    ];
  });

export const DRAWING = 1 / 30,
  drawing = (t) => Math.floor(t * 30 + 1e-6);
