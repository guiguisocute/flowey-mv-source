import { E, SIX, clamp } from '../engine/anim.js';
import { swarm } from '../engine/swarm.js';
import { FRIENDS } from '../data/friends.js';
import { BLOWS, RUNS, COMES, BREAKS, LOCKS, LAST, BURSTS, left, ghost, karma } from '../scenes/life.js';

const SHEET = typeof Image === 'undefined' ? null : new Image();
if (SHEET) {
  SHEET.src = 'assets/end/friends.png';
  await SHEET.decode();
}

export const AT = [640, 31],
  FIRST = [600, 18],
  SECOND = [760, 22];

const BAR = `
float hz(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y)*a.z); }
vec4 draw(vec2 q){
  vec2 p = floor((q - uSize*.5)/2.)*2. + 1., h = uV0.zw*.5; float row = floor(p.y/4.); if(hz(vec2(row, uV2.y)) > .45) p.x += floor((hz(vec2(row + 9., uV2.y)) - .5)*2.*uV1.y/2.)*2.;
  float side = p.x < 0. ? -1. : 1.; p.x -= side*uV1.z; if(side*p.x < 0.) return vec4(0.);
  vec2 a = abs(p) - h; float d = max(a.x, a.y); if(d > 4. + uV1.w) return vec4(0.); bool one = uV2.x > .5, two = uV2.x > 1.5; if(d > 4.) return vec4(vec3(two ? 0. : 1.), 1.); if(d > 0.) return vec4(vec3(two ? 1. : 0.), 1.);
  float u = (p.x + h.x)/(2.*h.x); bool on = u < uV0.x, ill = !on && u < uV2.z, was = !on && !ill && u < uV0.y; vec3 c = on ? vec3(.08, .94, .12) : ill ? vec3(1., 0., 1.) : was ? vec3(1.) : vec3(.70, .015, .02);
  if(one) c = vec3(on || was || ill && mod(p.x + p.y - 2., 8.) < 4. ? (two ? 0. : 1.) : (two ? .72 : .22));
  if(uV2.w > 0.){ float x = p.x/h.x, k = floor((p.x + h.x)/46.), m = (k + .5)*46. - h.x + 26.*(hz(vec2(k, 3.)) - .5), z = m + (p.y)*(.9*(hz(vec2(k, 5.)) - .5)*2.) + 5.*(step(0., p.y) - .5)*(hz(vec2(k, 8.)) > .5 ? 1. : -1.); if(abs(p.x - z) < 1.6 && hz(vec2(k, 11.)) < uV2.w) c = vec3(0.); }
  return vec4(mix(c, vec3(two ? 0. : 1.), uV1.x), 1.);
}`;

const DIGIT = `
float at(vec2 u){ return u.x < 0. || u.y < 0. || u.x >= uV0.z || u.y >= uV0.w ? 0. : texelFetch(uPa, ivec2(uV0.xy + u), 0).a; }
vec4 draw(vec2 q){ vec2 u = floor(q/uSize*(uV0.zw + 6.)) - 3.; if(at(u) > .5) return vec4(texelFetch(uPa, ivec2(uV0.xy + u), 0).r > .5 ? uV1.rgb : vec3(0.), 1.); for(float y = -uV1.a; y <= uV1.a; y++) for(float x = -uV1.a; x <= uV1.a; x++) if(at(u + vec2(x, y)) > .5) return vec4(1.); return vec4(0.); }`;

const PIECES = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  float cols = ceil(uV1.x/uV0.w), c = mod(i, cols), r = floor(i/cols); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); vec2 p = (vec2(c, r) + .5)*uV0.w - uV1.xy*.5; if(p.y > uV1.y*.5) return;
  bool slabs = uV2.x > .5; float slab = floor(c/7.), t = uV0.x, h1 = h12(vec2(i, 1.7)), h2 = h12(vec2(i, 5.1)), h3 = h12(vec2(i, 9.3)), s1 = h12(vec2(slab, 2.2)), s2 = h12(vec2(slab, 7.7)); float T = slabs ? .85 + .4*s2 : .35 + .75*h3; if(t > T) return;
  if(slabs && h1 < .86){ vec2 m = vec2((slab + .5)*7.*uV0.w - uV1.x*.5, 0.), o = p - m; float w = (s1 - .5)*13.*t, k = cos(w), n = sin(w); o = m + vec2(o.x*k - o.y*n, o.x*n + o.y*k) + vec2((s1 - .5)*240. + m.x*.55, -110. - 230.*s2)*t + vec2(0., 1150.*t*t); P = vec3(uV0.yz + o + vec2(a.x - .5, a.y*.5)*uV0.w*1.2, 0.); C = vec4(1., r < .5 || r > ceil(uV1.y/uV0.w) - 1.5 ? 9. : h1*.5, t < .05 ? 1. : 0., 1.); return; }
  vec2 v = slabs ? vec2((h1 - .93)*5200. + p.x*.5, -160. - 260.*h2) : vec2(p.x*2.1 + (h1 - .5)*900., (h2 - .62)*900.)*uV1.w, o = p + v*t*(slabs ? 1. : exp(-t*1.1)) + vec2(0., 1100.*t*t); float s = uV0.w*(t > .7*T ? .5 : 1.);
  P = vec3(uV0.yz + o + vec2(a.x - .5, a.y*.5)*s, 0.); C = vec4((p.x/uV1.x + .5) < uV1.z ? 1. : 0., h1, t < .05 ? 1. : 0., 1.);
}`,
  PIECED = `
vec4 shade(){ return vec4(C.z > .5 ? vec3(1.) : C.y > 5. ? vec3(0.) : C.x > .5 ? vec3(.08, .94, .12) : C.y > .42 ? vec3(.86, .02, .03) : C.y > .14 ? vec3(1.) : vec3(0.), 1.); }`;

const BACK =
  'vec4 draw(vec2 q){ vec2 p = floor(q/3.); float w = uSize.x/6., x = mod(p.x, w), h = uSize.y/6.; return abs(p.y - h + .5) < x*h/w + .5 ? vec4(1.) : vec4(0.); }';

const RED = [1, 0.05, 0.04],
  NUMBERS = BLOWS.filter((b) => b.at);

const leap = (v) =>
  v < 0.26 ? Math.sin((Math.PI * v) / 0.26) : v < 0.4 ? 0.22 * Math.sin((Math.PI * (v - 0.26)) / 0.14) : 0;

export function bossbar(S) {
  const sheet = S.canvas(SHEET),
    o = { over: true, vis: false },
    W = 1000,
    H = 60,
    it = S.add({ ...o, frag: BAR, w: W, h: H, x: AT[0] - W / 2, y: AT[1] - H / 2, order: 59.5 }),
    pieces = swarm(S, { ...o, n: 620, seg: 1, piece: PIECES, shade: PIECED, order: 59.6 }),
    back = S.add({ ...o, frag: BACK, w: 48, h: 30, order: 59.7 }),
    kr = S.add({ ...o, frag: DIGIT, texs: [sheet], w: 10, h: 10, order: 59.7 }),
    digits = Array.from({ length: 44 }, () => S.add({ ...o, frag: DIGIT, texs: [sheet], w: 10, h: 10, order: 63.5 }));
  return {
    show(t, { hide = false, ink = 0, life = null, was = null, torn = 0, back: rewinds = 0, numbers = [] } = {}) {
      it.vis = pieces.vis = back.vis = kr.vis = false;
      for (const p of digits) p.vis = false;
      if (hide || t < COMES) return;
      const d = Math.floor(t * 30 + 1e-6),
        second = t >= LOCKS - 1.4 * SIX,
        [w, h] = second ? SECOND : FIRST,
        hit = BLOWS.findLast((b) => t >= b.t - 1e-6),
        v = hit ? t - hit.t : 9,
        hard = hit ? (hit.at ? clamp(hit.k / 2.2, 0.5, 1.4) : 0.25) : 0,
        come = t - COMES,
        lock = t - LOCKS,
        now = life ?? left(t),
        ill = life === null ? karma(t) : 0,
        then = Math.max(now, was ?? (life === null ? ghost(t) : 0)) + ill;

      if (t < BREAKS || (second && t < BURSTS)) {
        const drop =
            come < 0.5 ? -70 * (1 - E.out(clamp(come / 0.16))) + 9 * Math.exp(-come / 0.09) * Math.sin(come * 40) : 0,
          jolt =
            (v < 0.22 ? hard * (d % 2 ? 7 : -7) * Math.exp(-v / 0.1) : 0) +
            (lock > 0 && lock < 0.25 ? (d % 2 ? 9 : -9) * Math.exp(-lock / 0.09) : 0),
          end = t - LAST;
        it.vis = true;
        it.x = AT[0] - W / 2 + jolt + (end > 0 ? (d % 2 ? 6 : -6) : 0);
        it.y = AT[1] - H / 2 + drop + (v < 0.22 ? 4 * hard * Math.exp(-v / 0.07) * ((d >> 1) % 2 ? 1 : -1) : 0);
        it.v0 = [now > 0 && now < 0.02 && ink === 0 && d % 8 > 5 ? 0 : now, then, w, h];
        it.v1 = [
          Math.max(lock >= 0 ? Math.exp(-lock / 0.07) : 0, come < 0.07 ? 1 : 0),
          torn,
          lock < 0 && second ? 300 * (-lock / (1.4 * SIX)) ** 1.6 : 0,
          second ? 2 : 0,
        ];
        it.v2 = [ink, d, ill > 0 ? now + ill : 0, end > 0 ? clamp(end / 0.18) : 0];

        if (ill > 0) {
          const R = FRIENDS.kr,
            k = 2,
            new_ = karma(t - 0.034) <= 0;
          kr.vis = true;
          kr.w = (R[2] + 6) * k;
          kr.h = (R[3] + 6) * k;
          kr.x = it.x + W / 2 + w / 2 + 13 - 5 * k;
          kr.y = it.y + H / 2 - kr.h / 2;
          kr.v0 = R;
          kr.v1 = [...(ink ? [1, 1, 1] : new_ ? [1, 1, 1] : [1, 0, 1]), 0];
        }
      }
      const broke = t - (t >= LAST ? BURSTS : BREAKS);
      if (broke >= 0 && broke < 1.4) {
        const slabs = t < LAST;
        pieces.vis = true;
        pieces.v0 = [broke, AT[0], AT[1], slabs ? 6 : 6.4];
        pieces.v1 = [...(slabs ? [FIRST[0], 30] : SECOND), slabs ? 1 : 0, slabs ? 1 : 1.25];
        pieces.v2 = [slabs ? 1 : 0, 0, 0, 0];
      }
      if (rewinds > 0) {
        back.vis = d % 6 < 4;
        back.x = AT[0] - w / 2 - 74;
        back.y = AT[1] - 15;
      }

      let i = 0;
      const put = (q, age, n, runs) => {
        const s = String(n),
          D = [...s].map((c) => FRIENDS['n' + c]),
          k = 1.25 * q.k * (1 + 0.55 * Math.exp(-age / 0.045)),
          wide = D.reduce((a, R) => a + (R[2] - 2) * k, 0),
          up = runs || q.still ? 0 : (16 + 13 * q.k) * leap(age),
          left_ = q.T - age,
          shake = age < 0.12 ? (d % 2 ? 1 : -1) * 2.4 * q.k * Math.exp(-age / 0.05) : 0;
        if (left_ < 0.12 && d % 2) return;
        let x = q.at[0] - wide / 2 + shake;
        for (const [j, R] of D.entries()) {
          const p = digits[i++];
          if (!p) return;
          const late = runs || q.still ? 0 : 3.5 * q.k * (leap(Math.max(0, age - 0.022 * j)) - leap(age));
          p.vis = true;
          p.w = (R[2] + 6) * k;
          p.h = (R[3] + 6) * k;
          p.x = x - 3 * k;
          p.y = q.at[1] - (R[3] * k) / 2 - up - late;
          p.v0 = R;
          p.v1 = [...(ink ? [1, 1, 1] : age < 1 / 30 ? [1, 1, 1] : q.c || RED), q.line ?? (q.k > 2.5 ? 1 : 0)];
          x += (R[2] - 2) * k;
        }
      };
      for (const q of [...NUMBERS, ...numbers]) {
        const age = t - q.t;
        if (age >= -1e-6 && age < q.T) put(q, Math.max(0, age), q.n, false);
      }
      for (const q of RUNS)
        if (t >= q.t && t < q.t1 + q.T) {
          const over = t - q.t1;
          put(
            over < 0 ? { ...q, T: 9 } : { ...q, k: q.k * 1.35 },
            over < 0 ? (((t - q.t) * 15) % 1) / 15 + 0.03 : over,
            q.n(Math.min(t, q.t1)),
            over < 0,
          );
        }
    },
  };
}
