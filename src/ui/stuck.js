import { sprite } from './pix.js';
import { SEEDS } from '../data/fruit.js';
import { SHOTS } from '../data/shots.js';
import { see } from '../scenes/m2.js';

const BRAND = `
float red(ivec2 p, vec4 r){ if(p.x < 0 || p.y < 0 || p.x >= int(r.z) || p.y >= int(r.w)) return 0.; vec4 t = texelFetch(uPa, ivec2(r.xy) + p, 0); return step(.5, t.a)*step(.5, t.r); }
float ink(ivec2 p){ return max(red(p, uV0), red(p - ivec2(int(uV0.z) - 1, 0), uV1)); }
vec4 draw(vec2 q){
  float D = uV3.x, heat = uV2.x, k = floor(uV2.y*18.); vec2 P = (q - uSize*.5)/D + vec2(uV0.z + uV1.z - 1., uV0.w)*.5, f = floor(P); ivec2 p = ivec2(f); float me = ink(p), far = 9., deep = 9.;
  for(int j = -7; j <= 7; j++) for(int i = -7; i <= 7; i++){ float l = length(vec2(i, j)), v = ink(p + ivec2(i, j)); if(v > .5) far = min(far, l); else deep = min(deep, l); }
  float n = vn(f*.42 + 3.), m = vn(f*.17 + uV2.z*1.7), crawl = vn(f*.33 + vec2(0., k*.55)), speck = h12(floor(f/2.) + 11.); vec3 o = vec3(0.); float a = 0.;
  if(me > .5){
    float t = .34 + .62*heat + .10*(deep - 2.) + .28*(crawl - .5) - .16*n; o = mix(vec3(.52, .010, .006), vec3(1., .07, .015), smoothstep(.15, .50, t)); o = mix(o, vec3(1., .50, .08), smoothstep(.62, .92, t)); o = mix(o, vec3(1., .95, .74), smoothstep(.98, 1.22, t)); if(speck > .86 && heat < .5) o *= .35; a = 1.; }
  else if(far < 3.7 + 1.6*n){ o = vec3(.020, .010, .009); if(h12(f + floor(k/3.)) > .972 - .05*heat && far > 1.5) o = vec3(.95, .22, .04); a = 1.; }
  else { float g = clamp(1. - (far - 3.)/5.5, 0., 1.); o = vec3(1., .16, .04)*g*g*(.22 + .60*heat); a = .55*g; }

  vec2 s = f*vec2(.16, .10) + vec2(.35*sin(f.y*.13 + k*.21), k*.17); float up = clamp((uV0.w*.35 - P.y)/uV0.w + .35, 0., 1.), wide = smoothstep(.62, .20, abs(P.x/(uV0.z + uV1.z) - .5)), puff = floor(smoothstep(.50, .86, vn(s) + .16*up)*wide*4.)/4.*(1. - up*.85)*.42; if(me < .5){ o = mix(o, vec3(.30, .28, .29), puff); a = max(a, puff); }
  float lost = step(uV2.w, h12(f + 7.)); return vec4(o, a)*(1. - lost);
}`;

export const glue = (p, c, at, w, h) => {
  const v = see(c, at),
    k = 360 / Math.tan((c.fov * Math.PI) / 360) / v[2];
  p.w = w * k;
  p.h = h * k;
  p.x = v[0] - p.w / 2;
  p.y = v[1] - p.h / 2;
  p.vis = true;
  return k;
};

export async function glassed(S, sheet, { hands = 4, order = 56, fist = 1.02, tip = [14, 12] } = {}) {
  const over = { over: true, vis: false },
    dots = await S.image('assets/fight/shots.png', true),
    brand = S.add({ frag: BRAND, texs: [dots], ...over, order, w: 300, h: 300, v0: SHOTS.n1, v1: SHOTS.n6 }),
    H = Array.from({ length: hands }, (_, i) =>
      sprite(S, sheet, { rect: SEEDS.poke, k: fist, ...over, order: order + 9 - i * 0.1 }),
    );
  return {
    brand(c, q) {
      brand.vis = !!q;
      if (!q) return;
      const k = glue(brand, c, q.at, 66 * q.dot, 60 * q.dot);
      brand.x += (q.dx || 0) * k;
      brand.y += (q.dy || 0) * k;
      brand.rz = q.turn || 0;
      brand.v2 = [q.heat, q.time, q.n, q.there ?? 1];
      brand.v3 = [q.dot * k, 0, 0, 0];
    },

    hands(L) {
      H.forEach((p, i) => {
        const q = L[i];
        p.vis = !!q;
        if (!q) return;
        p.px = tip[0] * fist;
        p.py = tip[1] * fist;
        p.x = q.tip[0] - p.px;
        p.y = q.tip[1] - p.py;
        p.rz = q.turn;
        p.s = q.s || 1;
        p.a = q.a ?? 1;
        p.v1 = [0.01, 0.004, 0.006, q.black || 0];
      });
    },
  };
}
