import { clamp, lerp, norm, sstep } from '../engine/anim.js';
import { SHOTS } from '../data/shots.js';
import { FACES } from '../data/faces.js';

const HZ = 480,
  line = (L) => (t) => {
    if (t <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++)
      if (t < L[i][0]) return lerp(L[i - 1][1], L[i][1], norm(t, L[i - 1][0], L[i][0]));
    return L.at(-1)[1];
  };

export const contest = ({ from, until, presses, jerk, pull, heaves, end, stands }) => {
  const N = Math.ceil((until - from) * HZ),
    b = [0.5],
    a = [line(stands)(0.5)],
    r0 = [0],
    r1 = [0],
    P = line(pull),
    T = line(stands),
    w = (2 * Math.PI) / 0.15,
    dt = 1 / HZ;
  let s = 0.5,
    x = a[0],
    v = 0,
    o = 0,
    h = 0;
  for (let i = 1; i <= N; i++) {
    const t = from + i * dt;
    let mine = 0,
      his = P(t);
    for (const p of presses) if (t >= p && t < p + 0.035) mine += jerk / 0.035;
    for (const [z, k] of heaves) if (t >= z && t < z + 0.06) his += k / 0.06;
    s = clamp(s + (mine - his) * dt, 0.02, 0.98);
    const e = lerp(s, end, sstep(t, until - 0.05, until));
    v += (w * w * (T(e) - x) - 1.6 * w * v) * dt;
    x += v * dt;
    o += mine * dt * 90;
    h += his * dt * 90;
    b.push(e);
    a.push(x);
    r0.push(o);
    r1.push(h);
  }
  const at = (l) => (t) => {
      const u = clamp((t - from) * HZ, 0, N),
        i = Math.min(N - 1, Math.floor(u));
      return lerp(l[i], l[i + 1], u - i);
    },
    own = at(r0),
    other = at(r1);
  return { from, until, presses, heaves, end, share: at(b), angle: at(a), ran: (t) => [own(t), other(t)] };
};

export const presses = (B, n, s, k, d = 1) => Array.from({ length: k }, (_, i) => B(n, s + i * d));

const [WIDE, HIGH] = [320, 48],
  [L, R, TOP, LOW] = [54, 262, 17, 31],
  KEY = [4, 9, 28],
  [HX, HY] = SHOTS.heart,
  BAR = `
vec4 draw(vec2 q){
  vec2 d = floor(q/2.); vec4 o = vec4(0.); float open = uV0.y, mid = ${((L + R) / 2).toFixed(1)}, half_ = ${((R - L) / 2).toFixed(1)}*open;

  if(uV1.w < .5 && open > .02){
    float x = abs(d.x + .5 - mid), top =${TOP}., low = ${LOW}.; if(x < half_ + 4. && d.y >= top - 4. && d.y < low + 4.) o = vec4(0., 0., 0., 1.); if(x < half_ + 2. && d.y >= top - 2. && d.y < low + 2.) o = vec4(1.);
    if(x < half_ && d.y >= top && d.y < low){
      float at = mix(mid - half_, mid + half_, uV0.x), y = abs(d.y + .5 - (top + low)*.5); bool ours = d.x + .5 < at; float run = floor(ours ? uV1.x : uV1.y), g = ours ? d.x - run + floor(y) : d.x + run - floor(y), near = 1. - clamp(abs(d.x + .5 - at)/9., 0., 1.);
      vec3 c = ours ? vec3(.02, .20, .92) : vec3(.72, .02, .09), l = ours ? vec3(.22, .62, 1.) : vec3(1., .30, .26); bool arrow = mod(g, 13.) < 5.; c = arrow ? l : c; c = mix(c, l*1.05, step(.55, near)); if(d.y < top + 1.) c = mix(c, vec3(1.), .30); if(d.y > low - 3.) c *= .72; o = vec4(c, 1.);
      if(uV3.x != 0. && mod(floor(uV3.y*30.), 2.) < .5) o.rgb = mix(o.rgb, vec3(1.), uV3.x > 0. ? .75 : .25);
    }
    float at = floor(mix(mid - half_, mid + half_, uV0.x)); if(open > .9 && d.y >= top - 6. && d.y < low + 6. && d.x >= at - 3. && d.x < at + 4.) o = vec4(0., 0., 0., 1.); if(open > .9 && d.y >= top - 5. && d.y < low + 5. && d.x >= at - 2. && d.x < at + 3.) o = vec4(1.);

    if(open > .5){ vec2 h = d - vec2(${L - 12}., ${(TOP + LOW) / 2 - 8}.); float ink = 0., rim = 0.; for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 p = h + vec2(i, j); if(p.x >= 0. && p.y >= 0. && p.x < 16. && p.y < 16. && texelFetch(uPa, ivec2(p) + ivec2(${HX}, ${HY}), 0).a > .5){ rim = 1.; if(i == 0 && j == 0) ink = 1.; } } if(rim > .5) o = vec4(0., 0., 0., 1.); if(ink > .5) o = vec4(mix(vec3(.10, .34, 1.), vec3(1.), uV0.w*.75), 1.); }

    if(open > .5){ vec2 f = d - vec2(${R + 24 - 32}., ${(TOP + LOW) / 2 - 26}.) - vec2(0., uV2.z); if(f.x >= 4. && f.x < 60. && f.y >= 6. && f.y < 45.){ vec4 t = texelFetch(uPb, ivec2(f + uV2.xy), 0); if(t.a > .5) o = vec4(vec3(step(.5, t.r)), 1.); } }
  }

  float down = floor(uV0.w*3. + .5), only = uV1.w; vec2 k = d - vec2(only > .5 ?${WIDE / 2 - KEY[2] / 2}. : ${(L - KEY[2] - 14 - KEY[0]).toFixed(1)}, ${KEY[1]}. + down); float n = ${KEY[2]}., up = step(.5, only > .5 ? open : step(.5, open)); vec2 e = min(k, n - 1. - k);
  bool cut_ = e.x + e.y < 2.; if(up > .5 && !(uV3.x < 0. && only < .5 && mod(floor(uV3.y*24.), 2.) < .5)){
    if(k.x >= 0. && k.x < n && k.y >= n - 2. && k.y < n + 3. - down && !(k.y > n && (k.x < 1. || k.x > n - 2.))) o = vec4(.42, .34, 0., 1.);
    if(e.x >= 0. && e.y >= 0. && !cut_){ bool rim = e.x < 3. || e.y < 3. || e.x + e.y < 6.; vec2 c = k - (n - 1.)*.5; if(uV0.z > 1.5) c.x = -c.x; else if(uV0.z > .5) c = c.yx; float ax = abs(c.y); bool arrow = c.x > -8. && c.x < 1. && ax < 2.6 || c.x >= 0. && c.x < 8. && ax < 8. - c.x; bool lit = down > 1.5; vec3 y = vec3(1., .95, .06); o = vec4(rim ? (lit ? vec3(1., 1., .72) : y) : arrow ? (lit ? vec3(1.) : y) : lit ? y*.86 : vec3(0.), 1.); if(lit && !rim && arrow) o.rgb = vec3(0.); }
  }
  o.rgb = mix(o.rgb, vec3(1.)*o.a, uV1.z*step(.5, o.a)); return o;
}`;

export async function tug(S, { x = 640, y = 612, ...o } = {}) {
  const [dots, faces] = await Promise.all([
      S.image('assets/fight/shots.png', true),
      S.image('assets/flowey/flower.png', true),
    ]),
    p = S.add({
      frag: BAR,
      texs: [dots, faces],
      w: 2 * WIDE,
      h: 2 * HIGH,
      x: x - ((L + R) / 2) * 2,
      y: y - HIGH,
      over: true,
      order: 62,
      vis: false,
      ...o,
    }),
    X = p.x,
    Y = p.y;
  return {
    p,
    set(q) {
      p.vis = !!q && (q.open ?? 1) > 0.02;
      if (!p.vis) return;
      const {
          share = 0.5,
          open = 1,
          way = 'right',
          press = 0,
          ran = [0, 0],
          flash = 0,
          only = false,
          face = 'evil0',
          shift = 0,
          won = 0,
          clock = 0,
          dx = 0,
          dy = 0,
        } = q,
        i = FACES.indexOf(face);
      if (i < 0) throw new Error('tug: no face ' + face);
      p.x = only ? x - WIDE : X + dx;
      p.y = Y + dy;
      p.v0 = [share, open, { right: 0, down: 1, left: 2 }[way], press];
      p.v1 = [...ran, flash, only ? 1 : 0];
      p.v2 = [(i % 8) * 64, Math.floor(i / 8) * 64, shift, 0];
      p.v3 = [won, clock, 0, 0];
    },
  };
}
