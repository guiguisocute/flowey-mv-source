import { E, lerp, sstep, norm, on, hash, spring, springs, kick, nudge, glide, rig } from '../engine/anim.js';
import { G, GY, DOT, seen, hall, trident, king, ring, burst } from '../ui/hall.js';
import { sprite, text, bubble, frame, typing, shown, spread, HALL, FL } from '../ui/pix.js';
import { KING, FLOWER, BAR, FLOOR } from './cold.js';

const at0 = (u) => KING + u,
  at = (u) => at0(u + 0.3);
export const SAY = [
  { s: ['就像……'], en: ['We could be', 'like...'], t: at0(0.6), step: 0.2, dots: 0.26, end: at0(2.1) },
  { s: ['一个真正的', '家庭……'], en: ['Like a', 'family...'], t: at0(2.25), step: 0.17, dots: 0.26, end: at0(4.65) },
].map((x) => {
  const times = typing(x.s.join(''), x.t, x.step, x.dots);
  return { ...x, times, shows: spread(x.en, x.s, times) };
});
export const UP = at(4.4),
  S1 = at(6.05),
  S2 = at(6.75),
  BACK = at(7.2),
  HIT = at(7.45),
  DUST = at(8.75),
  SOUL = DUST + 0.62,
  BEATS = [at(10.55), at(11.3), at(11.85)],
  OVER = at(10.3),
  LAST = at(12.35),
  SHATTER = at(13.25);

export const PELLETS = 40,
  EVERY = 1 / 30;
const SX = 640,
  SY = GY(166);

const cam = rig([
  [KING, { x: 700, y: 268, zoom: 1.3 }],
  [KING + 0.1, { x: 706, y: 262, zoom: 1.36 }, 6, 2],
  [UP - 0.4, { x: 640, y: 360, zoom: 1 }, 1.15, 2],
  [S1, { zoom: 1.045 }, 0.26, 0.75],
  [S2, { zoom: 1.1, y: 356 }, 0.26, 0.75],
  [BACK, { zoom: 1.075 }, 0.2, 1],
  [HIT, { zoom: 1.2, y: 346 }, 0.2, 0.62],
  [HIT + 0.16, { zoom: 2.25, y: 214 }, 1.5, 2],
  [DUST + 0.3, { zoom: 1.5, y: SY + 6 }, 1.9, 2],
  [LAST, { zoom: 1.36, y: SY + 16 }, 0.24, 0.55],
  [LAST + 0.38, { zoom: 1.3, y: 432 }, 0.9, 2],
]);
export const REST = { x: 640, y: 432, zoom: 1.3 },
  GROUND = REST.y + (FLOOR - 360) / REST.zoom;

export const DROP = DUST + 0.62,
  CLANG = DROP + 0.72;
const jolt = (t, at, a, r = 0.1) => (t > at ? kick(t - at, r, 0.16) * a : 0);

const PULL = 1500,
  way = (i) => {
    const a = (i / 9) * 6.283 + hash(i) * 0.6,
      r = 170 + 150 * hash(i + 9);
    let t = 0,
      x = SX + Math.cos(a) * 8,
      y = SY + Math.sin(a) * 8,
      vx = Math.cos(a) * r,
      vy = Math.sin(a) * r * 0.7 - 170,
      w = 900 * (hash(i + 3) - 0.5),
      rz = 0;
    const o = [];
    for (let n = 0; n < 3; n++) {
      const h = GROUND - 5 - y,
        d = (-vy + Math.sqrt(vy * vy + 2 * PULL * h)) / PULL;
      if (n > 1) w = (Math.round((rz + w * d) / 90) * 90 - rz) / d;
      o.push([t, x, y, vx, vy, rz, w]);
      t += d;
      x += vx * d;
      y = GROUND - 5;
      rz += w * d;
      vy = -(vy + PULL * d) * (0.3 - 0.06 * hash(i + 20));
      vx *= 0.45;
      w *= 0.5;
    }
    o.push([t, x, y, 0, 0, Math.round(rz / 90) * 90, 0]);
    return o;
  },
  WAYS = Array.from({ length: 9 }, (_, i) => way(i));

export const shard = (i, v) => {
  const w = WAYS[i];
  let k = 0;
  while (k < 3 && v >= w[k + 1][0]) k++;
  const [t, x, y, vx, vy, rz, r] = w[k],
    s = v - t;
  return k === 3 ? [x, y, rz] : [x + vx * s, y + vy * s + 0.5 * PULL * s * s, rz + r * s];
};

export const TOUCH = WAYS.flatMap((w) =>
  [1, 2].map((k) => [SHATTER + w[k][0], k === 1 ? 1 : 0.35, (w[k][1] - 640) / 300]),
);

async function build(S) {
  const H = await hall(S),
    K = await king(S),
    tri = await trident(S),
    R = await ring(S);
  const P = await Promise.all([0, 1].map((i) => S.image(`${FL}Attacks/spr_spinbullet_${i}.png`, true))),
    one = P.map((t) => sprite(S, t, { k: DOT, order: 11, vis: false }));
  const st = await S.image(HALL + 'soul_white.png', true),
    cell = (i, o = {}) => sprite(S, st, { rect: [16 * i, 0, 16, 16], k: DOT, order: 8, vis: false, ...o }),
    soul = cell(0),
    half = [cell(1), cell(2)],
    bits = WAYS.map((_, i) => cell(3 + (i % 4), { order: 10 }));
  const halo = S.add({
    frag: 'vec4 draw(vec2 q){ vec2 u = (q/uSize - .5)*2.; float g = pow(max(1. - length(u), 0.), 2.4); return vec4(uV0.rgb*g*uV0.a, 0.); }',
    w: 420,
    h: 420,
    blend: 'add',
    order: 7,
    vis: false,
  });
  burst(S, 90, {
    order: 10,
    v0: [SX, GY(150), HIT, 300],
    v1: [DOT, 20, 240, 0.62],
    v2: [1, 1, 1, 1],
    v3: [0, 0, 120, 90],
  });
  burst(S, 50, {
    order: 10,
    v0: [SX, SY, SHATTER, 190],
    v1: [DOT, 10, 420, 0.75],
    v2: [1, 1, 1, 1],
    v3: [0, -20, 20, 20],
  });
  [0, 1].forEach((i) =>
    S.add({
      html: '<div style="background:#000;width:1280px;height:90px"></div>',
      wrap: false,
      w: 1280,
      h: 90,
      k: 1,
      x: 0,
      y: i ? FLOOR : BAR - 90,
      over: true,
      order: 50,
    }),
  );

  const TK = 2.667,
    says = SAY.map((q, i) => {
      const w = [110, 94][i],
        h = 50,
        x = 792,
        y = GY(82) - 15 * TK;
      return {
        ...q,
        b: bubble(S, w, h, { k: TK, order: 16, beak: 15, x, y, vis: false }),
        w: text(S, q.en, { k: TK, x: x + 16 * TK, y: y + 7 * TK, lead: 18, color: [0, 0, 0], order: 17 }),
      };
    });

  const wide = springs([
      [0, 150],
      [S1, 130, 0.2, 0.8],
      [S2, 111, 0.2, 0.8],
      [BACK, 123, 0.16, 1],
    ]),
    slam = (t) => E.in(norm(t, HIT - 0.075, HIT)),
    radius = (t) => lerp(wide(t), 14, slam(t)) - 2 * norm(t, UP + 1.1, HIT);
  const turn = (t) =>
    0.3 * Math.min(t - UP, S1 - UP) +
    0.32 * spring(t - S1, 0.22, 0.8) +
    0.32 * spring(t - S2, 0.22, 0.8) +
    0.1 * Math.max(0, t - S1);

  const oneAt = (t) => {
    const a = -Math.PI / 2 + turn(Math.min(t, HIT)),
      r = (wide(Math.min(t, HIT)) - 2) * G,
      k = glide(t - OVER, 1.2),
      f = E.in(norm(t, LAST - 0.5, LAST)),
      x = 640 + Math.cos(a) * r,
      y = GY(164) + Math.sin(a) * r,
      hx = SX,
      hy = GY(74) + Math.sin(t * 2.3) * 3 - 10 * sstep(t, LAST - 0.72, LAST - 0.5);
    return [lerp(lerp(x, hx, k), SX, f), lerp(lerp(y, hy, k), SY - 26, f)];
  };
  let spin = 0,
    open = false,
    big = false,
    soft = false;

  return {
    cuts: [HIT, LAST, SHATTER],
    dom(t, fx) {
      spin = frame(t, 15, 2);
      big = t >= S1;
      open = t >= HIT + 0.03;
      soft = t < SAY[1].t - 0.1;
      const u = t - KING;
      Object.assign(fx, { bloom: 0.14, black: 1 - sstep(u, 0.05, 0.8) });
      if (on(t, HIT, HIT + 0.032)) {
        fx.invert = 1;
        fx.mono = 1;
      }
      const breath = sstep(t, DUST + 0.1, DUST + 1.1) * (1 - sstep(t, DUST + 1.6, DUST + 2.3));
      fx.chroma += 0.004 * breath;
      fx.vignette += 0.35 * breath + 0.2 * sstep(t, SOUL, SOUL + 1.4);
    },
    pose(t, c, w) {
      Object.assign(c, cam(t));
      c.x += jolt(t, S1, 3) + jolt(t, S2, 4) + jolt(t, HIT, 16) + jolt(t, LAST, 12) + jolt(t, SHATTER, 5);
      c.y += jolt(t, HIT + 0.012, -11, 0.085) + jolt(t, LAST + 0.01, 8, 0.08);
      c.roll += jolt(t, HIT, 0.9, 0.16) + jolt(t, LAST, -0.7, 0.16);
      const dim = 1 - 0.5 * sstep(t, DUST + 0.2, SOUL + 1.2),
        m = seen(c, 640, FLOOR + 14);
      H.light.v0 = [dim, dim, dim, 0];
      for (const k in H.columns) H.columns[k].v0 = [0.76 * lerp(1, dim, 0.8), 1, 0, 0];
      for (const k in H.jars) H.jars[k].v2 = [0, 0, 0, 0.8 * lerp(1, dim, 0.7)];

      const hurt = t > HIT ? kick(t - HIT, 0.075, 0.1) * 9 : 0,
        nod = t < UP - 0.2 && Math.sin((t - KING) * 2.4) < -0.1 ? DOT / 2 : 0,
        faces = [K.soft, K.smile, K.eyes];
      for (const p of [K.body, ...faces]) {
        p.v1 = [DUST, 1.22, p.rest.v1[2], p.rest.v1[3]];
        p.v2 = [m[0], m[1], hurt, p === K.body ? 0 : nod];
        p.vis = t < DUST + 2.6;
      }
      K.soft.vis &&= soft;
      K.smile.vis &&= !open && !soft;
      K.eyes.vis &&= open;
      tri.x += t > HIT ? kick(t - HIT, 0.09, 0.12) * 3 : 0;
      tri.v2 = [0, 0, 0, 0.45 + 0.55 * dim];
      {
        const s = Math.max(0, t - DROP);
        tri.y += 750 * s * s;
        tri.rz = 16 * s * s + 9 * s;
        tri.vis = s < 1;
      }
      for (const q of says) {
        const k = spring(t - q.t + 0.06, 0.2, 0.62),
          go = sstep(t, q.end - 0.07, q.end);
        if (t < q.t - 0.06 || go >= 1) continue;
        const by = q.b.h * (15 / 50);
        Object.assign(q.b, { vis: true, px: 0, py: by, s: k * (1 - 0.5 * go), a: 1 - go });
        if (go <= 0) q.w.show(shown(q.shows, t));
      }

      R.vis = t >= UP && t < HIT;
      R.v0 = [640, GY(164), radius(t) * G, turn(t)];
      R.v1 = [DOT, big ? 1 + spin : 0, PELLETS, 0];
      R.v2 = [t - UP, (wide(t) - 2 * norm(t, UP + 1.1, HIT)) * G, EVERY, 0];
      const q = one[spin],
        [ox, oy] = oneAt(t);
      if (t >= HIT && t < LAST)
        Object.assign(q, { vis: true, x: ox - q.w / 2, y: oy - q.h / 2, s: lerp(0.8, 1, glide(t - OVER, 1.2)) });

      const s = t - SOUL,
        near = sstep(t, LAST - 0.8, LAST),
        beat = BEATS.reduce((a, b) => a + nudge(t - b, 0.07) + 0.7 * nudge(t - b - 0.17, 0.07), 0),
        sh = near * 1.6 * Math.sin(t * 90);
      if (s > 0 && t < LAST)
        Object.assign(soul, {
          vis: true,
          x: SX - soul.w / 2 + sh,
          y: SY - soul.h / 2 + Math.sin(t * 1.9) * 2.5,
          s: (0.4 + 0.6 * spring(s, 0.34, 0.6)) * (1 + 0.13 * beat),
        });
      if (s > 0 && t < SHATTER)
        Object.assign(halo, {
          vis: true,
          x: SX - 210,
          y: SY - 210,
          v0: [0.8, 0.84, 1, (0.2 + 0.16 * beat) * spring(s, 0.5, 1) * (t > LAST ? 1.6 : 1)],
        });
      if (on(t, LAST, SHATTER))
        half.forEach((p, i) => {
          const d = i ? 1 : -1,
            o = 1 + Math.min(3, Math.floor((t - LAST) / 0.05));
          Object.assign(p, {
            vis: true,
            x: SX - p.w / 2 + d * o * DOT * 0.5 + (i ? DOT * 6.5 : 0) + kick(t - LAST, 0.07, 0.1) * 5,
            y: SY - p.h / 2 + d * o * 1.2,
            rz: d * o * 1.5,
          });
        });
      if (t >= SHATTER)
        bits.forEach((p, i) => {
          const [x, y, rz] = shard(i, t - SHATTER);
          Object.assign(p, { vis: true, x: x - p.w / 2, y: y - p.h / 2, rz });
        });
    },
  };
}
export const O0 = [{ id: 'o0', name: '冷开场 · 羊爸', t0: KING, t1: FLOWER, build }];
