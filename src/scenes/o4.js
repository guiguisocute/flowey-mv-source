import art from '../assets/sprites.json' with { type: 'json' };
import { E, clamp, lerp, sstep, norm, hash, spring, kick, nudge, rig, round } from '../engine/anim.js';
import { K, GAP } from '../ui/slide.js';
import { sprite, text, typing, shown, spread, frame } from '../ui/pix.js';
import { osc } from '../ui/rubber.js';
import { DITHER, SHAFTS } from '../ui/light.js';
import { RIPPLE } from '../ui/hole.js';
import { glass, pieces, CRACKED, GK } from '../ui/crack.js';
import { wall, back, FACE, SNOW, PLACE, THROAT, CORNER, PT } from '../ui/wall.js';
import { OFF } from './o3.js';

const { HEART } = art.O4;

export const FROM = OFF + 0.2,
  STAR = round(2, 0.5),
  TURN = STAR + 0.13,
  BOX = round(2, 1),
  WIPE = round(2, 2),
  BURST = round(3);

export const STEP = [
    [WIPE, 0.05],
    [11.66, 0.075],
    [12.02, 0.13],
    [12.34, 0.18],
    [12.6, 0.25],
    [12.93, 0.315],
    [13.2, 0.4],
    [13.46, 0.49],
    [13.7, 0.59],
    [13.92, 0.7],
    [14.1, 0.81],
    [14.25, 0.92],
    [14.37, 1.0],
  ],
  OUT = 12.34,
  BACK = 13.2;
const crackAt = (t) =>
  STEP.reduce((a, [s, v], i) => a + (v - (i ? STEP[i - 1][1] : 0)) * E.out(norm(t, s, s + 0.07)), t < WIPE ? -1 : 0);

export const DIVE = 18.12;

export const SAY = [
    {
      s: ['你以为逃回旧存档就能赢？'],
      t: 14.66,
      times: typing('你以为逃回旧存档就能赢？', 14.66, 0.15).map((x, i) => x + (i > 2 ? 0.12 : 0) + (i > 7 ? 0.12 : 0)),
    },
    { s: ['你真的很蠢。'], times: [0, 0.2, 0.4, 0.6, 1.0, 1.06].map((x) => round(3, 3) + x) },
  ].map((q) => ({ ...q, t: q.times[0] })),
  OLD = ['You think your old SAVE FILE', 'is going to save you?'],
  OLDS = spread(OLD, SAY[0].s, SAY[0].times),
  IDIOT = ['You', 'really', 'ARE', 'an', 'idiot.'];

export const FACES = [
  [BURST - 2, FACE.grin, 1e5],
  [BURST + 0.36, FACE.grin1, 600, [116, 62]],
  [round(3, 1) - 0.21, SNOW, 900],
  [round(3, 1), FACE.king],
  [round(3, 1) + 0.42, FACE.king_, 170, [117, 80]],
  [round(3, 2) - 0.18, SNOW, 900],
  [round(3, 2), FACE.mom],
  [round(3, 2) + 0.42, FACE.mom_, 170, [116, 66]],
  ...SAY[1].times.slice(0, 5).map((s, i) => [s, FACE.jaw + i, 1100, [116, 78 + 5 * i]]),
];

const S0 = [640, 436],
  FOOT = [640, 566],
  C0 = [214, 82],
  CR = [(C0[0] + 0.5) * GK, (C0[1] + 0.5) * GK];
const cam = rig([
  [FROM, { x: 640, y: 486, zoom: 2.0 }],
  [STAR, { x: 640, y: 480, zoom: 1.86 }, 0.4, 1],
  [BOX - 0.06, { x: 640, y: 344, zoom: 1.2 }, 0.26, 0.85],
  [WIPE, { x: 640, y: 322, zoom: 1.3 }, 0.2, 0.7],
  [WIPE + 0.6, { x: 640, y: 360, zoom: 1.0 }, 3.2, 2],
  [BURST, { x: 640, y: 358, zoom: 0.975 }, 0.12, 0.7],
  [BURST + 0.3, { x: 640, y: 356, zoom: 1.02 }, 2.0, 2],
  ...[
    [372, 1.12],
    [388, 1.2],
    [420, 1.32],
    [452, 1.44],
    [506, 1.6],
  ].map(([y, zoom], i) => [SAY[1].times[i], { x: 640, y, zoom }, i < 4 ? 0.16 : 0.24, 0.75]),
]);

const FLOOR =
  DITHER +
  `
vec4 draw(vec2 q){
  vec2 g = floor(q/${K}.), c = (g + .5)*${K}., d = (c - uV0.xy)*vec2(1., 2.2), e = (c - uV1.xy)*vec2(1., 1.25), f = c - uV2.xy; float L = uV0.z/(1. + dot(d, d)/(uV0.w*uV0.w)), R = uV1.z/(1. + dot(e, e)/(uV1.w*uV1.w)), n = .82 + .36*vn(g*.09) ; L *= L; R *= R; vec2 p = (c - uV2.xy + vec2(0., 6.))*vec2(1., 2.4); float A = uV3.x/(1. + dot(p, p)/14000.); A *= A;
  float v = (f.y + 4.)/uV2.w; if(v >= 0. && v < 1.){ vec2 s = vec2(f.x/(${K}.*(1. + 1.5*v)) + 10., 29.5 - v*29.); if(s.x >= 0. && s.x < 20. && texelFetch(uPa, ivec2(vec2(uV2.z, 0.) + s), 0).a > .5){ L *= .10 + .5*v; R *= .15 + .4*v; } }
  return vec4(stepped((vec3(.92, .80, .22)*L + vec3(.95, .06, .035)*R + vec3(.30, .32, .40)*A)*n, 9., g), 1.);
}`;

const CHILD = `
vec4 at(ivec2 c){ return c.x < 0 || c.y < 0 || c.x > 19 || c.y > 29 ? vec4(0.) : texelFetch(uPa, ivec2(uV0.xy) + c, 0); }
vec4 draw(vec2 q){ ivec2 c = ivec2(floor(q/${K}.)); vec4 o = at(c); if(o.a < .5) return vec4(0.); float r = at(c + ivec2(0, -1)).a < .5 ? 1. : (at(c + ivec2(1, 0)).a < .5 || at(c + ivec2(-1, 0)).a < .5) ? .62 : (at(c + ivec2(0, -2)).a < .5 ? .3 : 0.); return vec4(o.rgb*uV1.y + uV2.rgb*r*uV1.x*(.35 + .65*o.rgb), 1.); }`;

async function build(S) {
  const sheet = await S.image('assets/intro/people.png', true),
    hp = new Uint8Array(7 * 7 * 4);
  HEART.forEach((r, y) => [...r].forEach((c, x) => c === '#' && hp.set([255, 0, 0, 255], (y * 7 + x) * 4)));
  const floor = S.add({ frag: FLOOR, texs: [sheet], w: 1280, h: 720, order: 0 }),
    star = sprite(S, sheet, { rect: [40, 0, 18, 18], k: K, order: 2, vis: false }),
    spark = sprite(S, sheet, { rect: [60, 0, 10, 10], k: K, order: 2, vis: false }),
    child = S.add({ frag: CHILD, texs: [sheet], w: 20 * K, h: 30 * K, order: 6, vis: false });
  const BW = 666,
    BH = 258,
    BX = 640 - BW / 2,
    BY = 120,
    box = S.add({
      html: `<div style="box-sizing:border-box;width:${BW}px;height:${BH}px;background:#000;border:9px solid #fff"></div>`,
      wrap: false,
      w: BW,
      h: BH,
      k: 1,
      x: BX,
      y: BY,
      order: 4,
      vis: false,
    }),
    say = (s, x, y, color = [1, 1, 1], o = {}) =>
      text(S, [s], { x, y, k: K, gap: GAP, color, parent: box, order: 5, ...o });
  const first = [
      say('FRISK', 54, 30),
      say('LV 1', 270, 30),
      say('504:09', 468, 30),
      say('Context Snapshot - 99.8%', 54, 92),
      say('Save', 114, 178),
      say('Return', 390, 178),
    ],
    heart = sprite(S, S.data(7, 7, hp), { k: 4.5, parent: box, order: 5.1, vis: false }),
    wiped = [
      say('FILE DELETED', BW / 2, 62, [1, 1, 1], { center: true }),
      say('CONTEXT WIPED', BW / 2, 138, [1, 0.1, 0.07], { center: true }),
    ];
  const G = glass(S, { x: C0[0], y: C0[1], seed: 4242 }),
    was = S.kept(BURST),
    fly = pieces(S, G, was, { order: 30 }),
    red = back(S, { order: 0.1 }),
    W = await wall(S, FACES, { order: 1, quiet: [38, 101, 194, 121] });
  const line = text(S, OLD, { x: 640, y: 572, k: 3.25, center: true, order: 20 }),
    KI = 2.75,
    big = IDIOT.map((w) => {
      const x = text(S, [w], { x: 0, y: 0, k: KI, order: 21 });
      x.P[0].h *= 2;
      return x;
    }),
    mids = [IDIOT.slice(0, 2), IDIOT.slice(2)].flatMap((row, j) =>
      row.map((w, i) => [
        8 *
          KI *
          (row.slice(0, i).join(' ').length + (i ? 1 : 0) + w.length / 2 - row.join(' ').length / 2 + (j ? 0.3 : 0)),
        (j ? 1 : -1) * 11.5 * KI - 6,
      ]),
    );
  let jit = 0,
    small = false;
  const starLight = (t) =>
      0.84 *
      E.out(norm(t, STAR, STAR + 0.1)) *
      (1 + 0.25 * Math.exp(-Math.max(0, t - STAR) / 0.12)) *
      (t < WIPE ? 1 : t < OUT ? [0.75, 0.5, 0.62, 0.3][frame(t, 9, 4)] : 0),
    redLight = (t) =>
      t < WIPE
        ? 0
        : (0.35 + 0.85 * clamp(crackAt(t))) *
          (1 + 0.5 * STEP.reduce((a, [s]) => a + (t > s ? Math.exp(-(t - s) / 0.08) : 0), 0));

  const save = (t) => {
    floor.vis = true;
    const L = starLight(t),
      R = redLight(t),
      a = sstep(t, FROM, FROM + 0.12),
      away = t < TURN || t >= BACK,
      tremble = t > OUT ? (hash(jit) - 0.5) * 3 : 0;
    floor.v0 = [...S0, L, 150];
    floor.v1 = [...CR, 0.62 * R, 330];
    floor.v2 = [...FOOT, away ? 0 : 20, lerp(120, 170, clamp(crackAt(t)))];
    floor.v3 = [0.85 * a * (1 - 0.6 * sstep(t, STAR, STAR + 0.2)), 0, 0, 0];
    const turn = t - (t < BACK ? TURN : BACK),
      sq = 1 + (turn > 0 ? 0.1 * osc(turn, 0.2, 0.08) : 0);
    child.vis = a > 0.01;
    child.a = a;
    Object.assign(child, {
      x: FOOT[0] - 10 * K + (tremble > 0.5 ? K / 2 : tremble < -0.5 ? -K / 2 : 0),
      y: FOOT[1] - 30 * K,
      px: 10 * K,
      py: 30 * K,
      sy: sq,
      sx: 1 / sq,
    });
    child.v0 = [away ? 0 : 20, 0, 20, 30];
    child.v1 = [
      Math.min(1.2, L + R) * (t < BACK ? 1 : 0.7),
      clamp(0.42 + 0.3 * (1 - sstep(t, STAR, STAR + 0.2)) - 0.2 * sstep(t, WIPE, BACK), 0.16, 1),
      0,
      0,
    ];
    const k = R / (L + R + 1e-3);
    child.v2 = [1, lerp(0.86, 0.1, k), lerp(0.3, 0.06, k), 0];
    const s = t - STAR,
      fall = norm(t, STAR - 0.2, STAR),
      y =
        s < 0
          ? lerp(S0[1] - 330, S0[1], fall * fall)
          : S0[1] - 34 * Math.abs(Math.sin((s * Math.PI) / 0.26)) * Math.exp(-s / 0.13),
      st = small ? spark : star,
      dead = t >= OUT;
    if (fall > 0) {
      st.vis = true;
      const q = s < 0 ? 1.25 : 1 - 0.4 * osc(s, 0.22, 0.1);
      Object.assign(st, {
        x: S0[0] - st.w / 2,
        y: y - st.h / 2 - 8,
        px: st.w / 2,
        py: st.h,
        sy: q,
        sx: 1 / Math.sqrt(q),
      });
      st.v2 = dead ? [0, 0, 0, 0.22] : [0, 0, 0, t < WIPE ? 1 : 0.5 + 0.5 * L];
      if (dead) st.v1 = [0.4, 0.38, 0.36, 0.9];
    }
    const o = t - BOX;
    if (o < 0) return;
    const p = spring(o, 0.2, 0.42),
      hit = t - WIPE;
    Object.assign(box, {
      vis: true,
      px: BW / 2,
      py: BH,
      s: 1,
      sx: 0.55 + 0.45 * spring(o, 0.17, 0.5),
      sy: Math.max(0.02, p),
      x: BX,
      y: BY + 5 * nudge(hit, 0.05),
    });
    if (o < 0.04) return;
    if (hit < 0) {
      first.forEach((x) => x.show(99));
      Object.assign(heart, { vis: true, x: 66, y: 190, px: 16, py: 16, s: 1 - 0.3 * nudge(t - WIPE + 0.05, 0.05) });
    } else {
      const g = hit < 0.045 ? 14 : hit < 0.09 ? -9 : hit < 0.13 ? 4 : 0;
      wiped.forEach(
        (x, i) => (i === 0 || hit > 0.34) && x.show(99, { dx: i ? (t - WIPE - 0.34 < 0.06 ? -10 : 0) : g }),
      );
    }
  };
  return {
    cuts: [STAR, BOX, WIPE, ...STEP.map((s) => s[0]), BURST, ...FACES.map((e) => e[0])],
    dom(t, fx) {
      jit = Math.floor(t * 14);
      small = t > STAR && frame(Math.min(t, OUT) - STAR, 5, 2) === 1;
      fx.bloom = 0.12;
      if (S.keeping) return;
      const c = cam(t),
        trip = [];
      if (t < BURST) {
        fx.vignette = 0.2;
        const k = crackAt(t);
        if (t < WIPE) {
          const s = t - STAR;
          if (s > 0 && s < 0.5)
            trip.push({
              frag: RIPPLE,
              v0: [0.5, 0.5 + ((S0[1] - c.y) * c.zoom) / 720, 0.008 * Math.exp(-s / 0.14), 0.05 + 0.9 * s],
              v1: [0.14, 0.35, 0, 0],
            });
          fx.trip = trip;
          return;
        }
        const hold = Math.min(t, STEP.at(-1)[0] + 0.03),
          n = Math.floor(hold * 7),
          still = t < STEP.at(-3)[0] ? 0 : t < STEP.at(-2)[0] ? 0.6 : 1;
        fx.chroma += 0.007 * STEP.reduce((a, [s], i) => a + (t > s ? Math.exp(-(t - s) / 0.05) * (i ? 0.5 : 1) : 0), 0);
        trip.push({
          frag: CRACKED,
          texs: [G.tex, W.texs[0]],
          v0: [c.x, c.y, c.zoom, k],
          v1: [redLight(t) * 0.9, hold, ...C0],
          v2: [
            lerp(640 + 90 * Math.sin(n * 0.9) + 30 * (hash(n) - 0.5), PLACE[0], still),
            lerp(270 + 26 * (hash(n + 60) - 0.5), PLACE[1], still),
            lerp(6.8, PLACE[2], still),
            sstep(t, 12.0, 13.4),
          ],
        });
        trip.push({
          frag: SHAFTS,
          v0: [0.5 + ((CR[0] - c.x) * c.zoom) / 1280, 0.5 + ((CR[1] - c.y) * c.zoom) / 720, 0.3 * clamp(k * 1.6), 0.55],
          v1: [0.1, 0.95, 1, hold],
          v2: [1, 0.12, 0.08, 9],
          v3: [4 / 720, 0, 0, 0],
        });
        fx.trip = trip;
        return;
      }
      const blows = [BURST, round(3, 1), round(3, 2), ...SAY[1].times.slice(0, 5)],
        h = t - blows.findLast((b) => t >= b);
      fx.vignette = 0.24;
      fx.bloom = 0.14;
      fx.chroma += 0.01 * Math.exp(-h / 0.07);
      trip.push({
        frag: SHAFTS,
        v0: [0.5, 0.42, 0.1 + 0.1 * Math.exp(-h / 0.2), 0.6],
        v1: [0.25, 0.95, 1, t],
        v2: [1, 0.55, 0.5, 9],
        v3: [4 / 720, 0, 0, 0],
      });
      if (h < 0.5)
        trip.push({
          frag: RIPPLE,
          v0: [0.5, 0.42, 0.012 * Math.exp(-h / 0.15) * Math.min(1, h / 0.02), 0.08 + 1.5 * h],
          v1: [0.2, 0.35, 0, 0],
        });
      fx.trip = trip;
    },
    pose(t, c, w) {
      const keep = !!S.keeping;
      Object.assign(c, cam(keep ? BURST - 0.001 : t));
      if (t < BURST || keep) {
        for (const [i, [s]] of STEP.entries())
          if (t > s && !keep) {
            c.x += (hash(i + 5) - 0.5) * 9 * kick(t - s, 0.09, 0.14);
            c.y += (i ? 5 : 12) * kick(t - s, 0.1, 0.14);
          }
        c.y += t > STAR ? 5 * kick(t - STAR, 0.11, 0.16) : 0;
        save(keep ? BURST - 0.001 : Math.min(t, STEP.at(-1)[0] + 0.03));
        return;
      }
      const s = t - BURST,
        blows = [BURST, round(3, 1), round(3, 2), ...SAY[1].times.slice(0, 5)],
        n = blows.findLastIndex((b) => t >= b),
        h = t - blows[n],
        last5 = n > 2;
      c.y += (n === 0 ? 16 : last5 ? 9 : 11) * kick(h, 0.12, 0.17);
      c.yaw = 5 * Math.sin((t - BURST) * 1.1) * sstep(s, 0.2, 1);
      c.pitch = 2.5 * Math.sin((t - BURST) * 0.8 + 1) * sstep(s, 0.2, 1);
      c.roll += (n % 2 ? 1 : -1) * 0.7 * kick(h, 0.15, 0.16);
      red.vis = true;
      red.v0 = [0.75 + 0.5 * Math.exp(-h / 0.15), t];
      const from = n ? [116, last5 ? 80 : 56] : [(CR[0] - CORNER[0]) / PT, (CR[1] - CORNER[1]) / PT];
      W.set({
        out:
          (62 + 34 * sstep(t, round(3, 3), 18.1)) * (1 + 0.05 * Math.sin(t * 2.9)) +
          (last5 ? 26 : 34) * Math.exp(-h / 0.16) * Math.cos(h * 18),
        light: lerp(0.42, 1, E.out(norm(s, 0, 0.16))) * (1 + 0.25 * Math.exp(-h / 0.09)),
        red: 1 - E.out(norm(s, 0.02, 0.34)),
        from,
        wave: [(last5 ? 9 : 17) * Math.exp(-h / 0.24), 40 + 1500 * h, 210],
        under: 0.75 + 1.1 * Math.exp(-h / 0.13),
        lamp: Math.sin((t - BURST) * 1.7 - 0.6),
      });
      if (s < 1.6) fly.set(BURST, [640, 360, 1], CR, 1, 1);
      if (t >= SAY[0].t && t < round(3, 3) - 0.06) line.show(shown(OLDS, t));

      const T5 = SAY[1].times,
        y = THROAT.reduce((v, to, i) => (i && t > T5[i] ? lerp(v, to, spring(t - T5[i], 0.14, 0.7)) : i ? v : to), 0),
        gone = E.in(norm(t, DIVE, DIVE + 0.17));
      if (gone < 1)
        big.forEach((x, i) => {
          const q = t - T5[i];
          if (q < 0) return;
          x.show(99);
          const p = x.P[0],
            at = 641 + mids[i][0],
            up = mids[i][1] * (1 - gone);
          Object.assign(p, {
            px: p.w / 2,
            py: p.h / 2,
            z: 150 - 500 * gone,
            x: lerp(at, 648, gone) - p.w / 2,
            y: y + up - p.h / 2,
            s: (1 + 0.8 * Math.exp(-q / 0.045)) * (1 - gone),
          });
          if (i < 5 && t < T5[4] + 0.5) p.x += (hash(jit * 5 + i) - 0.5) * 3;
        });
      const u = norm(t, DIVE, 18.45);
      if (u > 0) {
        const z = Math.exp(2.3 * u * u * (1.2 - 0.2 * u)),
          k = 1 - 1 / z;
        c.zoom *= z;
        c.y = lerp(c.y, THROAT[4], Math.min(1, k * 1.25));
        c.yaw *= 1 - u;
        c.pitch *= 1 - u;
      }
    },
  };
}
export const O4 = [{ id: 'o4', name: '存档 · 裂开 · 翻牌巨脸', t0: FROM, t1: round(3, 5), build }];
