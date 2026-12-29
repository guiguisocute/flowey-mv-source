import { swarm, table } from '../engine/swarm.js';
import { HALF, LANCE } from '../data/lance.js';

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(D.x <= 0.) return;
  vec3 p = A.xyz + T(k, 3).xyz*uV0.x, q = B.xyz + T(k, 4).xyz*uV0.x, w = mix(p, q, a.x); P = w + normalize(cross(q - p, uEye - w))*a.y*${HALF}.*D.x*mix(1., T(k, 6).x, a.x); C = vec4(mix(A.w, B.w, a.x), a.y*${HALF}.*D.y, 0., 1.);
}`,
  SHADE = `
vec4 seen(vec2 u, vec4 L, vec2 z, vec2 gx, vec2 gy){ float x = u.x < L.y ? u.x : L.y + mod(u.x - L.y, L.z); return u.x < 0. || abs(u.y) > ${HALF - 1}. ? vec4(0.) : textureGrad(uPa, vec2(x, L.x + u.y)/z, gx, gy); }
vec3 fired(vec3 o, float d, vec2 u, float clock){ float f = .78 + .40*h12(u + floor(clock*12.)*3.7); return d < 6. ? vec3(1., .96, .74) : d < 15. ? min(vec3(1., .54, .10)*f, vec3(1.)) : d < 22. ? vec3(.72, .13, .02)*f : o*mix(vec3(.13, .09, .075), vec3(1.), smoothstep(26., 96., d)); }
vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), B = T(k, 1), D = T(k, 2), E = T(k, 3), F = T(k, 4), L = T(k, 5); gl_FragDepth = .9 - id*.01;
  vec2 u = C.xy, z = vec2(textureSize(uPa, 0)), gx = dFdx(u)/z, gy = dFdy(u)/z, q = floor(u/3.); vec4 t = seen(u, L, z, gx, gy); if(t.a < .5) return vec4(0.);
  int f = int(D.z + .5); float d = 999., n = 34.*vn(q*.13 + D.w*7.) + 12.*vn(q*.5 + D.w*3.) + 5.*h12(q + D.w); if((f & 1) == 1) d = min(d, q.x*3. - A.w - n); if((f & 2) == 2) d = min(d, B.w - q.x*3. - n); if(d < 0.) return vec4(0.);
  if(E.w > .5) return vec4(1.); float w = uV1.w, e = min(min(seen(u + vec2(w, 0.), L, z, gx, gy).a, seen(u - vec2(w, 0.), L, z, gx, gy).a), min(seen(u + vec2(0., w), L, z, gx, gy).a, seen(u - vec2(0., w), L, z, gx, gy).a)); vec3 c = e < .5 && d > 90. ? uV1.rgb : t.rgb/max(t.a, .5);
  c *= mix(vec3(1.), vec3(.17, .12, .10), L.w); for(int j = 0; j < 2; j++){ vec4 o = j == 0 ? uV2 : uV3; if(o.w > 0.){ float r = length(o.xyz - P)/uV4.w; c += c*uV4.rgb*o.w/(1. + r*r*r*r); } } c = min(c*F.w, vec3(1.)); return vec4(f > 0 ? fired(c, d, q, uT) : c, 1.);
}`;

export const thick = (points) => points / 82;

export async function lances(S, { n = 32, order = 20.5, rim = [0.86, 0.8, 0.69], cut = 3, deep = false } = {}) {
  const sheet = await S.image('assets/end/lance.png', true),
    A = table(S, n, 7),
    p = swarm(S, {
      n,
      seg: 8,
      lib: LIB,
      piece: PIECE,
      shade: deep ? SHADE.replace(/gl_FragDepth[^;]*;/, '') : SHADE,
      texs: [sheet, A.tex],
      order,
      vis: false,
      fresh: !deep,
    });
  let many = 0,
    fires = [];
  return {
    p,
    set(L, lit = []) {
      if (L.length > n) throw new Error(`lances: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      fires = lit;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        const { y, head, tile } = LANCE[q.k];
        row(i, 0, [...q.a, q.x[0]]);
        row(i, 1, [...q.b, q.x[1]]);
        row(i, 2, [q.s, q.flip || 1, q.burns || 0, q.seed ?? i]);
        row(i, 3, [...(q.da || [0, 0, 0]), q.white ? 1 : 0]);
        row(i, 4, [...(q.db || [0, 0, 0]), q.bri ?? 1]);
        row(i, 5, [y, head, tile, q.singed || 0]);
        row(i, 6, [q.taper ?? 1, 0, 0, 0]);
      });
      A.put();
    },
    shut(u) {
      Object.assign(p, {
        vis: many > 0,
        v0: [u, 0, 0, 0],
        v1: [...rim, cut],
        v2: fires[0] || [0, 0, 0, 0],
        v3: fires[1] || [0, 0, 0, 0],
        v4: [1.05, 0.42, 0.06, 95],
      });
    },
  };
}
