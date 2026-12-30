import { swarm, table } from '../engine/swarm.js';
import { glyph } from './pix.js';

const LIB = `vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }
float letter(float g, vec2 p){ if(p.x < 0. || p.y < 0. || p.x >= 16. || p.y >= 20.) return 0.; int k = int(g + .5); return texelFetch(uPa, ivec2((k & 31)*16 + int(p.x), (k >> 5)*20 + int(p.y)), 0).a; }`;

const STREAM = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), E = T(k, 2), G = T(k, 3); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0. || G.x <= B.w) return; float t = mix(B.w, G.x, a.x), s = 1. - t;
  vec3 c = A.xyz*s*s + 2.*B.xyz*s*t + E.xyz*t*t, d = normalize(2.*s*(B.xyz - A.xyz) + 2.*t*(E.xyz - B.xyz)), x = normalize(cross(d, uEye - c)); float w = mix(A.w, E.w, t)*1.22, L = length(B.xyz - A.xyz) + length(E.xyz - B.xyz); P = c + x*w*a.y; C = vec4(t*L, a.y*w, w/1.22, 1.);
}`;

const BURNS = `
float wave(float L, float t, float s, float k){ return sin(L*.021*k - t*41. + s*1.7 + k*2.1)*.5 + sin(L*.052 - t*67.*k + s*3.1)*.28 + (vn(vec2(L*.03 - t*30., s*9. + k*5.)) - .5)*.9; }
vec4 shade(){
  int k = int(id + .5); vec4 G = T(k, 3); float D = uV1.y; if(G.y < 0.) return abs(C.y) < C.z ? vec4(vec3(.155, .004, .014)*-G.y, -G.y) : vec4(0.); float L = (floor(C.x/D) + .5)*D, x = (floor(C.y/D) + .5)*D, W = C.z, t = floor(uV1.x*30.)/30., s = sign(x), r = abs(x)/W; if(G.w != 0. && s == sign(G.w) && C.x < abs(G.w) + 5.*wave(x, t, 3., 1.)) r = min(r, .4);
  float b0 = .50 + .055*wave(L, t, s, 1.), b1 = .66 + .06*wave(L, t, s + 4., 1.3), b2 = .82 + .07*wave(L, t, s + 8., .8), b3 = 1.02 + .10*wave(L, t, s + 12., 1.1); if(r > b3) return vec4(0.);
  vec3 c = r < b0 ? vec3(1.) : r < b1 ? vec3(.82, .90, .98) : r < b2 ? vec3(.50, .72, .97) : vec3(.17, .37, .80);
  float q = D*1., col = floor(x/(17.*q)), row = L/(12.*q) - t*(39. + 13.5*h12(vec2(col, 3. + id))) + 7.*h12(vec2(col, id)), g = floor(h12(vec2(col + 31.*id, floor(row)))*uV1.z), m = letter(g, floor(vec2(x/q - col*17., fract(row)*12. + 3.))); if(m > .5) c = r < b0 ? vec3(.80, .89, 1.) : r < b1 ? vec3(1.) : r < b2 ? vec3(.93, .97, 1.) : vec3(.72, .86, 1.);
  float e = (1. - (C.x/max(length(T(k, 1).xyz - T(k, 0).xyz) + length(T(k, 2).xyz - T(k, 1).xyz), 1.)))/max(G.z, 1e-3); if(G.z > 0. && h12(vec2(floor(x/(D*2.5)), floor(L/(D*2.5) - t*140.))) > e) return vec4(0.);
  if(G.w != 0. && T(k, 1).w > 0. && h12(vec2(floor(x/(D*2.5)) + 9., floor(L/(D*2.5) - t*140.))) > (C.x/max(length(T(k, 1).xyz - T(k, 0).xyz) + length(T(k, 2).xyz - T(k, 1).xyz), 1.) - T(k, 1).w)/.14) return vec4(0.);
  if(uV1.w > .5 && r < b0) c = mix(c, vec3(.90, .95, 1.), step(.5, fract(t*15.))); return vec4(c*G.y, 1.);
}`;

const CRUMB = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 4), B = T(k, 5), M = T(k, 6); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*16. - 8., a.y*10.)*A.w; float r = B.y + M.w*uV0.x, c = cos(r), s = sin(r); q.y *= B.z; P = A.xyz + M.xyz*uV0.x + vec3(q.x*c - q.y*s, q.x*s + q.y*c, 0.); C = vec4(a.x*16., a.y*10. + 10., B.w, 1.);
}`,
  READ =
    'vec4 shade(){ vec4 B = T(int(id + .5), 5); if(letter(B.x, floor(C.xy)) < .5) return vec4(0.); return vec4(mix(vec3(1.), vec3(.36, .62, 1.), C.z), 1.); }';

export async function ray(S, { says = [], bits = '', n = 4, crumbs = 160, order = 10.05, dot = 1 } = {}) {
  const pairs = [...new Set(says)],
    ones = [...new Set([...bits])],
    L = [...pairs, ...ones],
    rows = Math.ceil(L.length / 32),
    px = new Uint8Array(512 * rows * 20 * 4);
  L.forEach((s, i) => {
    const X = (i & 31) * 16,
      Y = (i >> 5) * 20;
    [...s].forEach((ch, k, a) => {
      const g = glyph(ch);
      g.rows.forEach((r, y) => {
        for (let j = 0; j < 16; j++)
          if (r & (1 << (15 - j))) {
            const x = j + (a.length > 1 ? 8 * k : 4) + g.x;
            if (x >= 0 && x < 16)
              px.fill(255, ((Y + y + g.y) * 512 + X + x) * 4, ((Y + y + g.y) * 512 + X + x) * 4 + 4);
          }
      });
    });
  });
  const N = Math.max(n, crumbs),
    A = table(S, N, 7),
    t = S.data(512, rows * 20, px),
    p = swarm(S, { n, seg: 40, lib: LIB, piece: STREAM, shade: BURNS, texs: [t, A.tex], order, vis: false }),
    q = swarm(S, {
      n: crumbs,
      seg: 1,
      lib: LIB,
      piece: CRUMB,
      shade: READ,
      texs: [t, A.tex],
      order: order + 0.001,
      vis: false,
    });
  let many = [0, 0],
    air = [0, 0];
  return {
    p,
    q,
    letters: L.length,
    set(R, C = [], { time = 0, blink = false } = {}) {
      if (R.length > n || C.length > crumbs) throw new Error(`ray: ${R.length}, ${C.length}`);
      A.data.fill(0);
      many = [R.length, C.length];
      air = [time, blink ? 1 : 0];
      const row = (i, r, v) => A.data.set(v, (r * N + i) * 4);
      R.forEach((o, i) => {
        const b = o.b || o.a.map((v, j) => (v + o.c[j]) / 2);
        row(i, 0, [...o.a, o.w[0]]);
        row(i, 1, [...b, o.from || 0]);
        row(i, 2, [...o.c, o.w[1]]);
        row(i, 3, [o.to ?? 1, o.bri ?? 1, o.fray || 0, o.open || 0]);
      });
      C.forEach((o, i) => {
        row(i, 4, [o.x, o.y, o.z, o.s]);
        row(i, 5, [
          ones.length ? pairs.length + (o.g % ones.length) : o.g % L.length,
          o.r || 0,
          o.sy ?? 1,
          o.blue || 0,
        ]);
        if (o.to) row(i, 6, o.to);
      });
      A.put();
    },
    shut(u) {
      p.vis = many[0] > 0;
      q.vis = many[1] > 0;
      p.v0 = q.v0 = [u, 0, 0, 0];
      p.v1 = [air[0], dot, pairs.length, air[1]];
    },
  };
}
