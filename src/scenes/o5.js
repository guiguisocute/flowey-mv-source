import { E, clamp, lerp, sstep, norm, hash, last, kick, round } from '../engine/anim.js';
import { steam } from '../ui/steam.js';
import { wall, FACE } from '../ui/wall.js';
import { works, MID } from '../ui/works.js';
import { page, STEP, STILL } from '../ui/page.js';
import { RIPPLE } from '../ui/hole.js';
import { pieces } from '../ui/crack.js';
import { giant, stage, FACE as PIC } from '../ui/giant.js';
import { body } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { DITHER } from '../ui/light.js';
import art from '../assets/sprites.json' with { type: 'json' };

const { HEARTPATH } = art;

export const FROM = round(3, 5),
  HIT = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => FROM + 0.1 * i),
  PAGE = HIT[3],
  LAND = round(4),
  SMILE = round(4, 1),
  THROUGH = round(4, 2);

const jerk = (v, T = 0.1) => (v <= 0 ? 0 : 1 - Math.pow(1 - clamp(v / T), 3.2));

const WAY = [
  [640, 398, 3.9],
  [604, 378, 1.5],
  [420, 386, 0.8],
  [...MID, 0.507],
];
const cam = (t) => {
  const o = [...WAY[0]];
  HIT.slice(0, 3).forEach((s, i) => {
    const u = jerk(t - s),
      [a, b] = [WAY[i], WAY[i + 1]];
    for (const k of [0, 1]) o[k] += (b[k] - a[k]) * u;
    o[2] *= Math.pow(b[2] / a[2], u);
  });
  return o;
};
const CLOSE = 0.075;

const seen = (t) => {
  const k = t < LAND ? 1 : STEP ** (1 - jerk(t - LAND, 0.16)),
    u = norm(t, THROUGH - 0.3, THROUGH),
    n = 1 - CLOSE * u * u;
  return [STILL[0] * (1 - k) + 640 * (1 - n) * k, STILL[1] * (1 - k) + 366 * (1 - n) * k, k * n];
};

const nested = (t) => HIT.slice(3).reduce((a, s) => a + jerk(t - s), t >= LAND ? 1 : 0);

export const CRACK = [
  [THROUGH - 0.29, 0.1],
  [THROUGH - 0.21, 0.14],
  [THROUGH - 0.145, 0.2],
  [THROUGH - 0.09, 0.25],
  [THROUGH - 0.04, 0.31],
];

const HOPS = [
    [LAND, 668, 396],
    [LAND + 0.4, 566, 262],
    [LAND + 0.6, 484, 180],
    [SMILE - 0.09, 474, 124],
  ],
  HAND = 2.6;

export const PETAL = [3, 0, 4, 1, 5, 2].map((k) => THROUGH + 0.13 + 0.034 * k),
  LEAN = [THROUGH + 0.42, THROUGH + 0.52],
  RED = [THROUGH + 0.1, round(4, 3)],
  DEAD = THROUGH + 0.66,
  BREATH = round(4, 3.75),
  SNOW = BREATH + 0.06,
  HEAD = BREATH + 0.64,
  END = round(5);

export const CLAWS = (g, i, p, u, tick = 0) =>
    g === 'arm'
      ? {
          s: 1.72,
          dz: -230,
          dx: (p.side ? 1 : -1) * lerp(70, 20, u),
          dy: -950 + 330 * u,
          dr: -0.16 + 0.2 * u + tick * (p.side ? 0.03 : -0.02),
        }
      : g === 'bark'
        ? { dz: -150, dx: (i % 3) * 14 - 14, a: 0.3 + 0.16 * hash(i) + 0.16 * u, fat: 0.7 }
        : null,
  CAM = { x: 640, y: 30, zoom: 0.64 * Math.exp(0.78) };

export const FLAT = { s: (461.6 * 0.356) / 115, square: 60, pic: 0.92, w: 115, h: 65 };
const EYE = stage(318, 62),
  WIDE = 461.6 * 0.356 * 2,
  S0 = WIDE / 1280,
  NEAR = 1280 / WIDE / (1 - CLOSE);

const LOOK = [25, 24, 23, 22, 21, 20, 27, 28, 29, 30, 30, 30, 31, 31];
const red = (t) =>
  (RED.some((r, i) => i && t > r - 0.14 && t < r) || (t > BREATH - 0.16 && t < BREATH) ? 0 : 1) *
    RED.reduce(
      (a, s, i) =>
        a + (t < s ? 0 : [0.85, 1][i] * (t - s < 0.016 ? 0.6 : Math.exp(-Math.max(t - s - 0.05, 0) / [0.5, 0.26][i]))),
      0,
    ) +
  0.34 * sstep(t, BREATH, BREATH + 1.3) * (1 - sstep(t, END - 0.75, END - 0.1));

const LURK =
  DITHER +
  `
float ell(vec2 p, vec2 r){ return (length(p/r) - 1.)*min(r.x, r.y); }
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x + s*p.y, c*p.y - s*p.x); }
vec4 draw(vec2 q){
  float D = uV0.y < 1.5 ? 5. : 10.; vec2 g = floor(q/D), p = (g + .5)*D - uSize*.5; float red = uV0.x, light = 0.; if(uV0.y < .5) return vec4(0.);
  p += (uV0.y < 1.5 ? 5. : 16.)*(vec2(vn(g*.13), vn(g*.13 + 7.)) - .5); vec2 m = vec2(abs(p.x), p.y);
  if(uV0.y < 1.5){
    p = rot(p, uV1.y); vec2 b = abs(p) - vec2(158., 88.); float off = length(max(b, 0.)), lamp = uV0.z/(1. + off*off/5200.); vec3 c = vec3(0.); float a = 0.;
    { float x = p.x - 20.*sin(p.y*.012 + .6)*smoothstep(110., 260., p.y); if(p.y > 60. && abs(x) < 15.){ float w = x/15.; c = (vec3(.42, .56, .14)*lamp*.55*(1. - .5*abs(w + .3)) + vec3(1., .055, .03)*red*.30*smoothstep(.35, 1., abs(w))); a = 1.; } }
    for(int i = 0; i < 6; i++){
      float e = i < 4 ? uX[0][i] : uX[1][i - 4], s = (i & 1) == 0 ? -1. : 1.; if(e <= 0.) continue; int k = i >> 1; vec2 at = k == 0 ? vec2(92., -148.) : k == 1 ? vec2(256., -20.) : vec2(138., 150.), R = k == 0 ? vec2(104., 64.) : k == 1 ? vec2(112., 68.) : vec2(114., 66.); float turn = k == 0 ? -.42 : k == 1 ? -.06 : .52;
      vec2 v = rot(vec2(p.x*s, p.y) - at*mix(.35, 1., e), turn), r = R*vec2(e, mix(.5, 1., e)); float u = v.x/r.x, wide = 1. - .16*u - .07*sin(u*9. + float(i)), d = ell(vec2(v.x, v.y/wide), r); if(d > 0.) continue;
      float an = atan(v.y/r.y, u + 1.35), vein = pow(abs(sin(an*15. + 1.6*fbm(v*.02 + float(i)*3.))), 8.), fold = .62 + .38*cos(v.y/r.y*2.2) - .35*vein; c = vec3(.90, .68, .13)*lamp*fold*1.15 + vec3(1., .055, .03)*red*(.10 + .34*smoothstep(-22., -2., d))*(1. - .5*vein); if(d > -5.) c *= .25; a = 1.;
    }
    return a > 0. ? vec4(stepped(c, 10., g), 1.) : vec4(0.);
  } else {
    float o = uV1.x, T = 152.; vec2 c = vec2(0., mix(70., 120., o)), R = vec2(mix(690., 800., o), mix(70., 452., o)); float x = abs(p.x)/R.x, h = x < 1. ? sqrt(1. - pow(x, 2.6)) : 0., k = floor(p.x/T + .5), f = abs(fract(p.x/T + .5) - .5)*2., k2 = floor(p.x/T), f2 = abs(fract(p.x/T) - .5)*2.;
    float up = c.y - R.y*.80*h - 40.*o + (74. + 150.*h12(vec2(k, 3.)) + (abs(k) == 2. ? 150. : 0.))*(.35 + .65*o)*(1. - pow(f, 1.7))*smoothstep(1., .8, x), low = c.y + R.y*h + 20.*o - (70. + 150.*h12(vec2(k2, 8.)))*(.35 + .65*o)*(1. - pow(f2, 1.7))*smoothstep(1., .8, x);
    if(x < 1. && p.y > up && p.y < low) return vec4(0.);
    vec2 e = rot(m - vec2(452., -372.), .34)/vec2(214., 134.); float r = length(e); if(r < 1. && e.y > -.36){ vec2 w = (m - vec2(424., -352.))/vec2(26., 30.); light = dot(w, w) < 1. ? 0. : .62 + .5*(1. - r); }
  }
  return vec4(stepped(vec3(1., .055, .03)*clamp(light*red, 0., 1.)*.80, 11., g), 1.);
}`;

const OURS = `vec4 draw(vec2 q){ float l = floor(q.y/6.), t = floor(uV0.z*24.); q.x += (h12(vec2(l, t)) - .5)*uV0.y*(h12(vec2(floor(l/5.), t + 7.)) < .35 ? 1. : .08); vec3 c = pow(max(textureGrad(uPa, vec2(q.x/1280., 1. - q.y/720.), vec2(gx.x/1280., -gx.y/720.), vec2(gy.x/1280., -gy.y/720.)).rgb, 0.), vec3(.4545)); return vec4(c*uV0.x*(1. - .10*mod(l, 2.)*uV0.w), 1.); }`;

async function build(S) {
  const P = await steam(S, { order: 2, name: 'FLOWEYTALE' }),
    B = await works(S, { order: 0 });
  Object.assign(P.root, { clip: [0, 0, 1280, 688], z: 60, shadow: { blur: 70, a: 0.7, y: 26 } }).seal();

  const W = await wall(
      S,
      [
        [8, FACE.jaw + 4, 1e5],
        [10.5, FACE.grin1, 1e5],
      ],
      { order: -5 },
    ),
    still = [10, 12].map((t) => S.kept(t)),
    IN = 1 / 2.25,
    gw = 960 * IN,
    gh = 720 * IN,
    gx = 640 - gw / 2,
    gy = 372 - gh / 2;
  const win = S.add({
    html: `<div style="position:relative;width:${gw}px;height:${gh + 21}px;background:#000;border-radius:5px 5px 0 0;overflow:hidden"><div style="position:absolute;left:0;top:0;width:100%;height:21px;background:#f3f3f3;font:8.200px 'Segoe UI';color:#1b1b1b"><svg style="position:absolute;left:7px;top:5px" width="10.500" height="10.500" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${HEARTPATH}" fill="#ff0000"/></svg><div style="position:absolute;left:22px;top:0;line-height:20.500px">FLOWEYTALE</div><svg style="position:absolute;right:0;top:0" width="92" height="21" viewBox="0 0 207 47" fill="none" stroke="#1b1b1b" stroke-width="1.800"><path d="M27 23.500h15M96 16h15v15h-15zM165 16l15 15M180 16l-15 15"/></svg></div></div>`,
    wrap: false,
    w: gw,
    h: gh + 21,
    k: 4,
    x: gx,
    y: gy - 21,
    z: 110,
    order: 3,
    shadow: { blur: 34, a: 0.75, y: 12 },
  });
  const face = S.add({
    frag: 'vec4 draw(vec2 q){ vec2 u = vec2((q.x/uSize.x*960. + 160.)/1280., q.y/uSize.y); return vec4(pow(max(textureGrad(uPa, vec2(u.x, 1. - u.y), gx/uSize*.75, gy/uSize).rgb, 0.), vec3(.4545))*uV0.x, 1.); }',
    texs: [still[0]],
    w: gw,
    h: gh,
    x: 0,
    y: 21,
    parent: win,
    order: 3.1,
  });
  const was = S.kept(PAGE - 0.004),
    O = await page(S, was, { order: 40 }),
    end = S.kept(THROUGH - 0.004),
    him = await giant(S, { desk: end }),
    deep = abyss(S),
    he = S.add({ frag: LURK, w: 3000, h: 1900, x: EYE[0] - 1500, y: EYE[1] - 950, z: -300, order: 1, vis: false }),
    ours = S.add({
      frag: OURS,
      texs: [end],
      w: 1280,
      h: 720,
      s: S0,
      x: EYE[0] - 640,
      y: EYE[1] - 360,
      z: 1.5,
      order: 20,
      vis: false,
    }),
    fly = pieces(S, O.pane, end, { order: 30, x: EYE[0] - 640 * S0, y: EYE[1] - 360 * S0, s: S0, px: 0, py: 0 });
  he.more = new Float32Array(68);
  const inside = [P.root, P.hero, P.go, P.stop, P.task, win, face, ...B.all],
    lean = (t) => (t > DEAD ? 0 : t < LEAN[0] ? 0 : t < LEAN[1] ? 0.06 : 0.15),
    out = (t, s) =>
      t < s ? 0 : 1 + 0.28 * Math.exp(-(t - s) / 0.07) * Math.sin((t - s) * 36) - Math.exp(-(t - s) / 0.018);

  const hang = (t) => {
    const step = (a, b) => Math.floor(E.io(norm(t, a, b)) * 5 + 0.001) / 5;
    return t < BREATH - 0.1 ? 0 : 0.85 + 0.15 * step(BREATH, BREATH + 0.5);
  };
  let glow = 0,
    who = 0,
    jaw = 0,
    light = 0;
  const night = (t, fx) => {
    glow = 1.25 * red(t);
    who = t < THROUGH + 0.05 ? 0 : t < DEAD + 0.1 ? 1 : t < RED[1] - 0.1 ? 0 : t < BREATH - 0.1 ? 2 : 0;
    jaw = t < RED[1] + 0.034 ? 0.12 : t < RED[1] + 0.084 ? 0.55 : t < RED[1] + 0.15 ? 1.08 : 1;
    const s = t - THROUGH,
      tick = t > BREATH ? [0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0][Math.floor(t * 7) % 11] : 0,
      u = hang(t),
      dead = t >= DEAD && t < SNOW,
      blow = t >= RED[1] && t < RED[1] + 0.07,
      k = Math.floor((t - HEAD) * 8),
      pic = t < HEAD ? 0 : PIC.old + LOOK[clamp(k, 0, LOOK.length - 1)],
      flick = 0.8 + 0.4 * hash(Math.floor(t * 24)),
      on =
        t < DEAD - 0.1
          ? 1
          : t < DEAD
            ? [0.25, 0.9, 0.12, 0.5][Math.floor((t - DEAD + 0.1) * 40) % 4]
            : dead
              ? blow
                ? 0.5
                : 0
              : 0.75 * E.out(norm(t, SNOW, SNOW + 0.5));
    const how = (g, i, p) =>
        g === 'bark' && t < BREATH - 0.1 && (t > RED[1] - 0.1 || Math.abs(p.p[0][0] - 320) < 190)
          ? null
          : g === 'mon'
            ? { dr: lean(t) }
            : g === 'screen'
              ? { ...FLAT, dr: lean(t) }
              : CLAWS(g, i, p, u, tick),
      [parts, hoses] = body(t, { how, wild: 0, creep: 0.35 });
    const sinks = t < HEAD && t >= SNOW;
    light = on;
    him.set(parts, hoses, {
      lamp: [318, 90, 110, (t < DEAD ? 1.0 : blow ? 0.1 : 0.34) * on * flick],
      reach: 70,
      red: [320, 160, 1.1 * red(t), 520],
      face: pic,
      late: pic,
      bright: t < DEAD ? 0 : Math.max(on, dead ? 0.05 : 0) * (t > SNOW ? 0.85 + 0.15 * flick : 1),
      snow:
        t < DEAD
          ? 0.05
          : dead
            ? 1
            : sinks
              ? lerp(0.22, 1, sstep(t, SNOW + 0.08, HEAD - 0.12))
              : lerp(0.75, 0.16, sstep(t, HEAD, HEAD + 0.7)),
      hold: sinks
        ? hash(Math.floor(t * 12) + 5) > 0.55
          ? 0.5 * hash(Math.floor(t * 12))
          : 0
        : last(
            [
              [0, 0],
              [HEAD, 0],
              [HEAD + 0.24, 0.2],
              [HEAD + 0.29, 0.06],
              [HEAD + 0.33, 0],
            ],
            t,
            0,
          ),
      torn: sinks ? 3 + 8 * hash(Math.floor(t * 15)) : 1.5 + 5 * (hash(Math.floor(t * 9)) > 0.8 ? 1 : 0),
      desk: t < DEAD || sinks ? 1 : 0,
      clock: t,
      depth: 900,
    });
    fx.vignette = 0.28;
    fx.bloom = 0.16;
    fx.chroma += 0.012 * Math.exp(-s / 0.09) + 0.006 * (t > RED[1] ? Math.exp(-(t - RED[1]) / 0.06) : 0);
    if (s < 0.3) fx.most = 1.4;
  };
  const outside = (t, c) => {
    const s = t - THROUGH,
      u = E.out(norm(s, 0, 0.34)),
      v = sstep(t, THROUGH + 0.5, END);
    if (t < RED[1] - 0.1) {
      c.zoom = Math.exp(lerp(Math.log(NEAR), Math.log(1.24 - 0.1 * norm(s, 0.2, 0.7)), u));
      c.x = EYE[0];
      c.y = EYE[1] + lerp(6 * S0, 14, u);
      c.yaw = 2.2 * Math.sin(s * 1.4) * u;
      c.pitch = -1.4 * Math.sin(s * 1.1) * u;
      c.roll = 4 * Math.exp(-s / 0.14) * Math.sin(s * 17);
    } else {
      c.zoom = 0.64 * Math.exp(0.78 * sstep(t, BREATH + 0.2, END) ** 1.5);
      c.x = 640;
      c.y = lerp(140, 30, v);
      c.yaw = 2.6 * Math.sin(s * 0.9 - 0.7);
      c.pitch = -1.6 * Math.sin(s * 0.7 - 0.5);
      if (t > RED[1]) {
        c.y += 16 * kick(t - RED[1], 0.13, 0.18);
        c.zoom *= 1 + 0.02 * kick(t - RED[1], 0.1, 0.16);
      }
    }
    for (const p of [...inside, ...O.all]) p.vis = false;
    him.shut(0);
    deep.set({
      red: glow,
      at: [640, 200],
      time: t,
      breath: 1,
      stars: sstep(s, 0.1, 0.45) * (1 - 0.6 * Math.min(1, red(t))),
      rings: 0.25 * t,
      full: 1,
    });
    he.vis = who > 0;
    he.z = who === 1 ? -8 : -300;
    he.v0 = [glow, who, light, t];
    he.v1 = [jaw, lean(t), 0, 0];
    PETAL.forEach((x, i) => {
      he.more[i] = out(t, x);
    });
    ours.vis = t < DEAD;
    ours.rz = (lean(t) * 180) / Math.PI;
    ours.v0 = [light, t > DEAD - 0.1 ? 90 : 0, t, sstep(s, 0.06, 0.25)];
    if (t < RED[1] - 0.1) fly.set(THROUGH, [640, 360, 1], [640, 360], 13, 0.55, t);
  };
  let n = 0;

  const watched = (t, c) => {
    for (const p of inside) p.vis = false;
    const s = t - SMILE,
      see = S.keeping ? [0, 0, 1] : seen(t),
      hand = { heat: 1, pull: 3 };
    const pull = (dx, dy, m) => {
      const l = Math.hypot(dx, dy);
      if (l > 0.5) {
        hand.sx = (dx / l) * m;
        hand.sy = (dy / l) * m;
      }
    };
    if (s >= 0) {
      const [x, y] = O.brush(s),
        [p, q] = O.brush(s + 0.004);
      pull(p - x, q - y, Math.min(1.1, Math.hypot(p - x, q - y) / 22));
      hand.x = (x - see[0]) / see[2];
      hand.y = (y - see[1]) / see[2];
      hand.s = HAND / see[2];
      if (s > 0.5) hand.heat = 0.35 + 0.65 * Math.exp(-(s - 0.5) / 0.12);
    } else if (t >= LAND) {
      const k = HOPS.findLastIndex(([x]) => t >= x),
        v = t - HOPS[k][0],
        u = jerk(v, k ? 0.1 : 0.16),
        [, x, y] = HOPS[k],
        [p, q] = k ? HOPS[k - 1].slice(1) : STILL;
      hand.x = lerp(p, x, u);
      hand.y = lerp(q, y, u);
      hand.s = HAND * (k ? 1 : u * (1 + 1.1 * Math.exp(-v / 0.07) * Math.sin(Math.min(1, v / 0.22) * Math.PI)));
      hand.heat = 0.3 + (k ? 0.5 : 0.7) * Math.exp(-v / (k ? 0.07 : 0.2));
      pull(x - p, y - q, 0.9 * Math.exp(-v / 0.022));
    }
    O.set({
      see,
      deep: nested(t),
      load: t < LAND ? HIT.slice(3).filter((q) => t >= q + 0.05).length + 1 : Math.floor((t - LAND - 0.15) / 0.035),
      clock: t,
      since: s >= 0 ? s : null,
      mad: Math.min(8, Math.floor((t - LAND - 0.42) / 0.045)) * (t > LAND + 0.42),
      tick: t >= 19.569,
      thin: S.keeping ? 0.5 : 1,
      crack: CRACK.reduce((o, [q, v]) => o + (t >= q ? v * E.out(norm(t, q, q + 0.05)) : 0), 0),
      shift: 2 + 5 * norm(t, CRACK[0][0], THROUGH),
      hand: hand.s ? hand : null,
    });
  };
  return {
    cuts: [...HIT, LAND, SMILE, ...CRACK.map(([q]) => q), THROUGH, RED[1], ...LEAN],
    dom(t, fx) {
      n = clamp(Math.floor((t - FROM) / 0.1 + 1e-6), 0, 7);
      if (S.keeping) return;
      if (t >= THROUGH) {
        night(t, fx);
        return;
      }
      face.texs = [still[n % 2]];
      const h = t - (t < LAND ? HIT[n] : LAND);
      if (t < PAGE) {
        fx.vignette = 0.16;
        fx.bloom = 0.08;
      } else {
        fx.vignette = 0;
        fx.bloom = 0;
        fx.grain = 0;
        fx.chroma = 0;
        if (t > SMILE) fx.chroma = 0.006 * CRACK.reduce((a, [q]) => a + (t > q ? Math.exp(-(t - q) / 0.04) : 0), 0);
      }
      fx.chroma += 0.009 * Math.exp(-h / 0.035);
      const v = t - LAND;
      if (v > 0 && v < 0.4)
        fx.trip = [
          {
            frag: RIPPLE,
            v0: [
              lerp(STILL[0], 668, 0.8) / 1280,
              lerp(STILL[1], 396, 0.8) / 720,
              0.008 * Math.exp(-v / 0.1) * Math.min(1, v / 0.02),
              0.06 + 1.7 * v,
            ],
            v1: [0.2, 0.3, 0, 0],
          },
        ];
    },
    pose(t, c, w) {
      if (t >= THROUGH) {
        outside(t, c);
        return;
      }
      if (S.keeping && t < FROM) {
        for (const p of inside) p.vis = false;
        const open = t < 11;
        Object.assign(c, open ? { y: 400, zoom: 1.0 } : { y: 340, zoom: 1.04 });
        W.set({ out: open ? 118 : 84, light: 1.15, under: 1.3, lamp: -0.4 });
        return;
      }
      if (t >= PAGE) {
        watched(t, c);
        return;
      }
      const [x, y, zoom] = cam(t),
        h = t - HIT[n];
      Object.assign(c, { x, y, zoom });
      c.roll = (n % 2 ? 1 : -1) * 1.6 * Math.exp(-h / 0.035);
      c.y += (14 / zoom) * kick(h, 0.09, 0.05);
      P.pose(t, { running: true });
      P.go.vis = false;
      P.task.vis = false;
      P.hero.v0 = [1.01, t, 0.42, 0];
      P.hero.v1 = [n % 2 ? 0 : 1, 1, 0, 0];
      face.v0 = [1 + 0.35 * Math.exp(-h / 0.03), 0, 0, 0];
      B.set({ his: [1, 2, 4][n], lines: [0, 4, 9][n], wide: [0, 1, 4][n] });
    },
  };
}
export const O5 = [
  { id: 'o5', name: '一层层摔出来 · 你的页面 · 他在上面画了脸 · 你的显示器就是他的头', t0: FROM, t1: END, build },
];
