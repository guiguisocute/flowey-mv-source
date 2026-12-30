import { swarm, table } from '../engine/swarm.js';
import { glyph } from './pix.js';

const AT = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }';
const PLACE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1), M = T(k, 6), G = T(k, 5); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(B.x <= 0. || B.w <= 0.) return; float m = 12.*B.z, low = max(G.z, 0.)*1.2;
  vec2 q = vec2((a.x*2. - 1.)*(B.x + m), mix(-B.y - m, B.y + m + low, a.y*.5 + .5)); float r = A.w + M.w*uV0.x, c = cos(r), s = sin(r); P = A.xyz + M.xyz*uV0.x + vec3(q.x*c - q.y*s, q.x*s + q.y*c, 0.); C = vec4(q, 0., 1.);
}`;

const SEEN = `
int code(int k, int i){ vec4 W = T(k, 2); float v = floor(W[i/3]/pow(256., float(i - 3*(i/3)))); return int(mod(v, 256.) + .5); }
float ink(int k, vec2 p, vec4 L, float wide){ float n = L.x, d = L.w; bool up = L.z > .5; vec2 u = p/d + (up ? vec2(8., n*wide*.5 - .5) : vec2(n*wide*.5 - .5, 8.)); float x = up ? u.y : u.x, one = wide; int i = int(floor(x/one)); if(i < 0 || float(i) >= L.y || i > 11) return 0.; x -= float(i)*one; vec2 v = up ? vec2(u.x, x) : vec2(x, u.y); if(!up && wide < 12.) v += vec2(4., 2.); if(up && wide < 16.) v.y += 4.; if(v.x < 0. || v.x >= 16. || v.y < 0. || v.y >= 20.) return 0.; int g = code(k, i); return texelFetch(uPa, ivec2((g & 31)*16 + int(v.x), (g >> 5)*20 + int(v.y)), 0).a; }
float edge(vec2 p, vec2 h, float w){ float d = max(abs(p.x) - h.x, abs(p.y) - h.y); return step(d, 0.)*step(-w, d); }

vec2 drop(float x, float y, float L, float D, float seed){ vec2 o = vec2(0.); float c0 = floor(x/(D*7.)); for(int j = -1; j <= 1; j++){ float c = c0 + float(j), r = h12(vec2(c, seed)); if(r < .42) continue; float m = (c + .15 + .7*h12(vec2(c, seed + 3.)))*D*7., l = L*(.16 + .84*h12(vec2(c, seed + 7.))*r), w = D*(.7 + .7*r)*(1. - .45*clamp(y/l, 0., 1.)), b = D*(1.1 + 1.1*r)*clamp(l/(12.*D), 0., 1.); bool on = (y < l && abs(x - m) < w) || length(vec2(x - m, (y - l)*.75)) < b; if(on){ o = vec2(1., (x - m)/max(b, w)); break; } } return o; }
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1), L = T(k, 3), Q = T(k, 4), G = T(k, 5), E = T(k, 7), R = T(k, 8), F = T(k, 9); float D = B.z, tick = floor(uV1.y*30.); vec2 p = (floor(C.xy/D) + .5)*D, h = B.xy*B.w, mid = F.xy*B.xy*(1. - B.w);
  float slab = floor(p.y/(D*4.)); if(G.y > 0. && h12(vec2(slab + G.w, tick)) > 1. - .75*G.y) p.x += (h12(vec2(slab + 9., tick + G.w)) - .5)*G.y*min(B.x, 220.); vec2 q = p - mid; bool in_ = abs(q.x) < h.x && abs(q.y) < h.y; vec3 o = vec3(0.); float al = 0.;
  if(F.z > 0. && h12(floor(p/(D*5.)) + G.w) < F.z) return vec4(0.);
  if(in_ && Q.z > 0.){ float l = mod(floor(p.y/D), 2.), n = vn(vec2(p.x*.02 + G.w, p.y*.05 - uV1.y*2.)); o = vec3(.155, .004, .014)*(.80 + .6*n)*(.80 + .20*l)*Q.z; al = Q.z; }
  if(in_ && Q.x > 0.){ float s = Q.y, sc = abs(E.y); vec2 z = vec2(textureSize(uPc, 0)), g = p/sc*vec2(sign(E.y), 1.) + R.zw*.5; bool on = g.x > 0. && g.y > 0. && g.x < R.z && g.y < R.w; vec4 t = on ? textureLod(uPc, (R.xy + g)/z, 4.6*(1. - s)) : vec4(0.); vec3 c = t.a > .02 ? t.rgb/t.a : vec3(.16, .03, .04);
    vec2 e = floor(p/(D*(s < .55 ? 3. : 1.5))) + floor(s*8.)*13.7 + G.w; vec3 n = vec3(h12(e), h12(e*1.31 + 4.), h12(e*.77 + 9.)); n = mix(vec3(dot(n, vec3(.333))), n, .80)*mix(.46, .85, s); float w = smoothstep(.05, .95, s), a = mix(.96, step(.5, t.a), smoothstep(.40, .80, s)); vec3 pic = mix(n, c, w); if(a > .02){ o = mix(o, pic, a); al = max(al, a); } }
  float a = E.w*D; if(L.y > 0. && in_){ float A = ink(k, p + vec2(a, 0.), L, E.x), V = ink(k, p - vec2(a, 0.), L, E.x), m = max(A, V); if(m > .5){ vec3 c = F.w > .5 ? vec3(1.) : vec3(1., .10, .13)*A + vec3(.02, .90, .92)*V; if(G.x < .085 && F.w < .5) c = max(c, vec3(1., .93, .86)*.9); o = c; al = 1.; }
    else if(F.w < .5){ float b = max(max(ink(k, p + vec2(a + L.w, L.w), L, E.x), ink(k, p + vec2(-a - L.w, -L.w), L, E.x)), max(ink(k, p + vec2(-a - L.w, L.w), L, E.x), ink(k, p + vec2(a + L.w, -L.w), L, E.x))); if(b > .5){ o *= .18; al = max(al, .9); } } }
  if(E.z > 0.){ float w = E.z*D*1.02, r = edge(q + vec2(a, 0.), h, w), c = edge(q - vec2(a, 0.), h, w); vec2 t = abs(abs(q) - h + vec2(w*.5)); bool grip = B.w > .98 && max(t.x, t.y) < D*(1.3 + E.z) ; if(grip){ r = c = 1.; } if(r + c > 0.){ o = r > 0. ? vec3(1., .05, .085) : vec3(0., .50, .54); if(grip) o = vec3(1., .92, .90); al = 1.; } }
  if(G.z != 0.){ float y = G.z > 0. ? q.y - h.y : q.y + h.y; if(y > 0. && abs(q.x) < h.x){ vec2 d = drop(q.x, y, abs(G.z), D, G.w); if(d.x > 0.){ o = mix(vec3(.50, .010, .022), vec3(.20, .0, .008), smoothstep(-.6, .7, d.y)); if(d.y < -.35 && d.y > -.75) o = vec3(.95, .30, .30); al = 1.; } } }
  if(al <= 0.) return vec4(0.); o = mix(o, vec3(1., .96, .93)*al, Q.w); if(uV1.x > 0.){ float g = dot(o, vec3(.3, .59, .11)); o = mix(o, mix(vec3(g), vec3(.62)*al, .55), uV1.x); } return vec4(min(o, vec3(1.)), al);
}`;

export async function frames(S, { n = 48, order = 10.06, words = [], file, names = {} } = {}) {
  const set_ = [...new Set(words.flatMap((w) => [...w]))],
    at = new Map(set_.map((c, i) => [c, i])),
    rows = Math.ceil(set_.length / 32) || 1,
    px = new Uint8Array(512 * rows * 20 * 4);
  if (set_.length > 255) throw new Error('frames: too many letters');
  set_.forEach((ch, i) => {
    const g = glyph(ch);
    if (!g) throw new Error('no letter for ' + ch);
    const X = (i & 31) * 16,
      Y = (i >> 5) * 20;
    g.rows.forEach((r, y) => {
      for (let j = 0; j < 16; j++)
        if (r & (1 << (15 - j))) {
          const x = g.w < 16 ? j + 4 + g.x : j;
          if (x >= 0 && x < 16) px.fill(255, ((Y + y + g.y) * 512 + X + x) * 4, ((Y + y + g.y) * 512 + X + x) * 4 + 4);
        }
    });
  });
  const sheet = file ? await S.image(file, true) : null,
    A = table(S, n, 10),
    p = swarm(S, {
      n,
      seg: 1,
      lib: AT,
      piece: PLACE,
      shade: SEEN,
      texs: [S.data(512, rows * 20, px), A.tex, sheet],
      order,
      vis: false,
    }),
    codes = new Map(
      words.map((w) => {
        const c = [0, 0, 0, 0];
        [...w].forEach((ch, i) => {
          c[Math.floor(i / 3)] += at.get(ch) * 256 ** (i % 3);
        });
        return [w, [c, [...w].length]];
      }),
    );
  let many = 0,
    air = [0, 0];
  return {
    p,
    set(L, { pale = 0, time = 0 } = {}) {
      if (L.length > n) throw new Error(`frames: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      air = [pale, time];
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        const [c, l] = codes.get(q.word) || [[0, 0, 0, 0], 0],
          d = q.dot ?? 3;
        if (q.word && !l) throw new Error('frames: unknown word ' + q.word);
        row(i, 0, [q.x, q.y, q.z, q.r || 0]);
        row(i, 1, [q.w, q.h, d, q.open ?? 1]);
        row(i, 2, c);
        row(i, 3, [l, Math.min(l, q.m ?? l), q.up ? 1 : 0, q.size ?? d]);
        row(i, 4, [q.pic ? 1 : 0, q.step || 0, q.fill ?? 0.93, q.white || 0]);
        row(i, 5, [q.age ?? 9, q.torn || 0, q.drops || 0, q.seed ?? i]);
        if (q.to) row(i, 6, q.to);
        row(i, 7, [q.wide ?? 17, q.scale ?? 1, q.line ?? 1, q.apart ?? 0.8]);
        if (q.pic) row(i, 8, names[q.pic]);
        row(i, 9, [...(q.from || [-1, -1]), q.gone || 0, q.ours ? 1 : 0]);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
      p.v1 = [...air, 0, 0];
    },
  };
}
