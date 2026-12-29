import { swarm } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { WILTED, LAMPS, PETALS } from '../data/wilted.js';

const X0 = -260,
  Y0 = -160,
  W = 1800,
  H = 1060,
  F = (v) => v.toFixed(1),
  CELL = new Map(WILTED.map((n, i) => [n, [(i % 8) * 64, Math.floor(i / 8) * 64]]));

const LIGHTS =
  DITHER +
  `
vec3 thing(vec2 c, float a, float b){ if(uX[1].w <= 0.) return vec3(0.); float d = length(max(abs(c - uX[0].xy) - uX[0].zw, 0.)); return uX[1].rgb*uX[1].w*(a*exp(-d/34.) + b*exp(-d/150.)); }
vec3 runs(vec2 c){ if(uX[2].w <= 0.) return vec3(0.); float d = (length(c - uX[2].xy) - uX[2].z)/uX[3].w; return uX[3].rgb*uX[2].w*(exp(-d*d) + .45*exp(-abs(min(d, 0.))*.45)*step(d, 0.)); }
vec3 six(float a){ a = fract(a)*6.; vec3 C[6] = vec3[6](vec3(1., .42, .20), vec3(1., .78, .25), vec3(.35, .95, .45), vec3(.30, .92, 1.), vec3(.32, .48, 1.), vec3(.86, .42, 1.)); int i = int(a); return mix(C[i], C[(i + 1) % 6], smoothstep(0., 1., fract(a))); }
vec3 hole(vec2 c, float reach){ if(uX[4].w <= 0.) return vec3(0.); vec2 d = c - uX[4].xy; float r = length(d); return mix(six(atan(d.y, d.x)/6.2831853 + uV0.w*.06), vec3(1., .93, .82), .45)*uX[4].w*exp(-max(r - uX[4].z, 0.)/reach); }
`;

const NIGHT =
  LIGHTS +
  `
vec4 draw(vec2 q){
  float D = uV0.z; vec2 w = q + vec2(${F(X0)}, ${F(Y0)}), g = floor((w - uV0.xy)/D), c = (g + .5)*D, l = uV1.xy, d = c - l; float grain = h12(g + 11.), rough = .70 + .50*vn(g*vec2(.13, .31)) + .34*(grain - .5), r = length(d);

  float hi = max(-l.y, 10.), z = c.y*3.3, e = hi*hi*hi/pow(hi*hi + d.x*d.x + z*z, 1.5), lies = uV2.w*smoothstep(-96., -40., c.y); vec3 o = uV2.rgb*uV1.z*e*rough*.74*lies; if(grain > .985) o *= 2.1;

  float mist = .72 + .56*vn(c*.013 + vec2(uV0.w*.10, -uV0.w*.06)), a = abs(d.x)/(d.y + 22.), cone = d.y > -14. ? smoothstep(1.05, .35, a)*exp(-max(d.y, 0.)/105.) : 0.; o += uV2.rgb*uV1.z*mist*(mix(.30, .20, uV1.w)*exp(-r/38.) + .105*exp(-r/125.) + .30*uV1.w*cone);
  o += thing(c, .20*mist, .055*mist + .10*rough*lies) + runs(c)*(.055*mist + .16*rough*lies*smoothstep(260., 60., abs(c.x))) + hole(c, 90.)*(.10*mist) + hole(c, 240.)*.12*rough*lies*smoothstep(330., 80., abs(c.x));
  return vec4(stepped(max(o - .016, 0.), 22., g), 1.);
}`;

const HEAD = [0.5, -29.5],
  NECK = [-1.0, -17.5];
const FLOWER =
  LIGHTS +
  `
vec4 cell(vec2 d){ ivec2 i = ivec2(floor(d + vec2(32., 60.))); if(i.x < 0 || i.y < 0 || i.x > 63 || i.y > 63) return vec4(0.); return texelFetch(uPa, ivec2(uV3.xy) + i, 0); }
vec2 bow(vec2 a, vec2 b, vec2 c, float u){ return mix(mix(a, b, u), mix(b, c, u), u); }
float along(vec2 p, vec2 a, vec2 b, vec2 c, out float at){ float m = 1e9; at = 0.; vec2 o = a; for(int i = 1; i <= 22; i++){ vec2 n = bow(a, b, c, float(i)/22.), e = n - o; float u = clamp(dot(p - o, e)/max(dot(e, e), 1e-4), 0., 1.), d = length(p - o - e*u); if(d < m){ m = d; at = (float(i) - 1. + u)/22.; } o = n; } return m; }
vec4 draw(vec2 q){
  float D = uV0.z; vec2 w = q + vec2(${F(X0)}, ${F(Y0)}), g = floor((w - uV0.xy)/D), p = g + .5, c = p*D; vec4 t = vec4(0.); float on = 0., part = 0., burn = 0.; bool root = false; vec2 foot = vec2(uV5.w, 0.);
  if(uV3.z < .5){ t = cell(p - uV4.xy); on = t.a; part = t.g*8.5; burn = t.b; }
  else if(uV3.z > 1.5){ vec2 v = (p - uV4.xy)/uV4.w; float cr = cos(uV4.z), sr = sin(uV4.z); v = vec2(cr*v.x + sr*v.y, -sr*v.x + cr*v.y); if(max(abs(v.x), abs(v.y)) < 34.) t = cell(v + vec2(0., -26.)); on = t.a; part = t.g*8.5; burn = t.b; }
  else {
    vec2 v = p - uV4.xy, dir = uV5.xy, no = vec2(-dir.y, dir.x); float s = uV4.w, a = dot(v, dir)/s, b = dot(v, no)*sqrt(s); v = dir*a + no*b; float cr = cos(uV4.z), sr = sin(uV4.z); vec2 h = vec2(cr*v.x + sr*v.y, -sr*v.x + cr*v.y), bl = vec2(cr*dir.x + sr*dir.y, -sr*dir.x + cr*dir.y); float rr = length(h/vec2(12.2, 9.8));
    h -= bl*uV5.z*smoothstep(.95, 1.9, rr); if(h.y < 11.5 && abs(h.x) < 25. && h.y > -21.) { t = cell(h + vec2(${F(HEAD[0])}, ${F(HEAD[1])})); on = t.a; part = t.g*8.5; burn = t.b; }
    if(on < .5){
      vec2 nk = vec2(${F(NECK[0] - HEAD[0])}, ${F(NECK[1] - HEAD[1])}), n = vec2(cr*nk.x - sr*nk.y, sr*nk.x + cr*nk.y); n = uV4.xy + n; float at, len = max(length(n - foot), 6.), wide = clamp(2.2*pow(19./len, .42), 1.02, 2.4), m = along(p, foot + vec2(.5, -1.), foot + vec2(.5, -7. - .16*len), n, at); if(m < wide + 1.6){ t = vec4(step(m, wide), 0., 0., 1.); on = 1.; part = 0.; }
      vec2 f = p - foot; if(f.y > -5.5){ vec4 k = cell(f); if(k.a > 0. && (k.r > .5 || on < .5)){ t = k; on = 1.; part = 0.; } }
    }
  }
  for(int i = 0; i < 3; i++){ vec4 R = uX[5 + 2*i], K = uX[6 + 2*i]; if(K.y <= 0. || t.r > .5) continue; float at, m = along(p, foot + vec2(.5, -1.5), R.zw, R.xy, at); if(at <= K.y && m < 1.55){ float thorn = step(.90, h12(vec2(floor(at*17.), float(i)))); if(m < .78 + .75*thorn){ t = vec4(1., 0., 0., 1.); on = 1.; part = 0.; burn = 0.; root = true; } else if(on < .5){ t = vec4(0., 0., 0., 1.); on = 1.; } } if(K.x > .5 && K.y > .97){ vec2 e = abs(p - R.xy - vec2(0., .5)); if(e.x < 3. && e.y < 1.5 && mod(floor(p.x - R.x + 9.) + floor(p.y - R.y + 9.), 2.) < .5){ t = vec4(1., 0., 0., 1.); on = 1.; part = 0.; burn = 0.; root = true; } } }
  if(on < .5) return vec4(0.); if(t.r < .5) return vec4(0., 0., 0., 1.);
  int k = int(part + .5); float r = length(c - uV1.xy), near = 1./(1. + r*r/14000.), own = k == 7 ? 1.18 : k > 0 ? 1.02 : .74; vec3 ink = k == 7 ? vec3(.96, .97, 1.) : k > 0 ? vec3(.97, .93, .80) : vec3(.80, .88, .74); ink = mix(ink, vec3(1.), uV3.w); ink = mix(ink, vec3(.135, .100, .090), smoothstep(.18, .95, burn)*(1. - .6*uV3.w)*.94);
  float lit = uV1.z*own*mix(1., near, uV1.w*(k == 7 ? .25 : 1.)); if(root) lit = max(uV1.z, .75)*.92; lit = floor(lit*16. + .5)/16.; vec3 o = uV2.rgb*lit; float under = smoothstep(-150., 10., c.y);
  o += thing(c, .9, .62*(.35 + .65*under)) + runs(c)*.42 + hole(c, 170.)*.55; return vec4(min(ink*o, vec3(1.05)), 1.);
}`;

const FALLEN = {
  piece: `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec4 A = uX[2*int(i)], B = uX[2*int(i) + 1]; P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(B.y <= 0.) return; vec2 q = A.xy + vec2(a.x*2. - 1., a.y)*13.*uV0.z*A.w; P = vec3(uV0.xy + q, 0.); C = vec4(q, i, 1.); }`,
  shade: `
vec4 shade(){ int i = int(C.z + .5); vec4 A = uX[2*i], B = uX[2*i + 1]; float D = uV0.z; vec2 p = ((floor(C.xy/D) + .5)*D - A.xy)/D/A.w; float cr = cos(A.z), sr = sin(A.z); p = vec2(cr*p.x + sr*p.y, -sr*p.x + cr*p.y); ivec2 k = ivec2(floor(p + 8.)); if(k.x < 0 || k.y < 0 || k.x > 15 || k.y > 15) return vec4(0.); vec4 t = texelFetch(uPa, ivec2(16*int(B.x + .5) + k.x, ${PETALS} + k.y), 0); if(t.a < .5) return vec4(0.); if(t.r < .5) return vec4(0., 0., 0., 1.); vec3 ink = mix(vec3(.97, .93, .80), vec3(.17, .125, .105), smoothstep(.55, .75, t.b*.8 + B.w*.6 + .22*(h12(floor(C.xy/D) + 3.) - .5))); return vec4(ink*mix(vec3(.80, .89, 1.), vec3(1., .90, .66), B.z)*B.y, 1.); }`,
};

export async function lantern(S, { at = [640, 430], k = 3.75, order = 4 } = {}) {
  const T = await S.image('assets/calm/wilted.png', true),
    o = { x: X0, y: Y0, w: W, h: H, texs: [T] },
    night = S.add({ ...o, frag: NIGHT, order }),
    flower = S.add({ ...o, frag: FLOWER, order: order + 3 }),
    fallen = swarm(S, { n: 8, seg: 1, ...FALLEN, texs: [T], order: order + 2, vis: false, x: 0, y: 0, px: 0, py: 0 });
  fallen.soft = true;
  for (const p of [night, flower, fallen]) p.more = new Float32Array(68);
  let now = 'w0';
  const lit = (m, { thing, ring, hole } = {}) => {
    m.fill(0, 0, 20);
    if (thing) m.set([thing.x - at[0], thing.y - at[1], thing.w, thing.h, ...thing.c, thing.a], 0);
    if (ring) m.set([ring.x - at[0], ring.y - at[1], ring.r, ring.a, ...ring.c, ring.wide], 8);
    if (hole) m.set([hole.x - at[0], hole.y - at[1], hole.r, hole.a], 16);
  };
  return {
    night,
    flower,
    fallen,
    at,
    k,
    face(n) {
      if (!CELL.has(n)) throw new Error('no drawing ' + n);
      now = n;
    },
    get now() {
      return now;
    },
    lampOf: (n) => LAMPS[n],
    show(
      t,
      { lamp, shift = [0, 0], pull = null, fly = null, roots = [], lights = {}, ground = 1, pale = 0, hides = 1 },
    ) {
      const c = lamp.colour || [0.82, 0.9, 1],
        v0 = [...at, k, t % 900];
      night.v0 = flower.v0 = v0;
      night.v1 = [lamp.dx * k, lamp.dy * k, lamp.bright, lamp.falls ?? 0];
      night.v2 = [...c, ground];
      lit(night.more, lights);
      lit(flower.more, lights);
      flower.v1 = [lamp.dx * k, lamp.dy * k, lamp.bright, hides];
      flower.v2 = [...c, 0];
      const cell = CELL.get(now),
        W3 = (m) => {
          flower.v3 = [...cell, m, pale];
        };
      if (fly) {
        W3(2);
        flower.v4 = [fly.x, fly.y, fly.turn, fly.size];
        flower.v5 = [1, 0, 0, 0];
      } else if (pull) {
        W3(1);
        flower.v4 = [pull.x, pull.y, pull.turn, pull.long];
        flower.v5 = [...pull.dir, pull.blow, pull.foot || 0];
      } else {
        W3(0);
        flower.v4 = [Math.round(shift[0]), Math.round(shift[1]), 0, 1];
        flower.v5 = [1, 0, 0, 0];
      }
      flower.more.fill(0, 20, 44);
      roots
        .slice(0, 3)
        .forEach((r, i) => flower.more.set([...r.end, ...r.by, r.holds ? 1 : 0, r.grown, 0, 0], 20 + i * 8));
    },

    lost(L) {
      fallen.vis = L.length > 0;
      fallen.v0 = [...at, k, 0];
      fallen.more.fill(0);
      L.slice(0, 8).forEach((q, i) =>
        fallen.more.set([q.x, q.y, q.turn, q.size ?? 1, q.which, q.bright, q.warm ?? 0, q.black ?? 0], i * 8),
      );
    },
  };
}
export { HEAD, NECK };
