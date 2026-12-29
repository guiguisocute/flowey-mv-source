import { E, clamp, lerp, norm, sstep } from '../engine/anim.js';
import { ours as frame } from '../ui/ours.js';
import { souls } from '../ui/souls.js';
import { lantern } from '../ui/lantern.js';
import { burst } from '../ui/hall.js';
import { breath } from '../ui/rubber.js';
import { BLACKHOLE } from '../ui/hole.js';
import { SHAFTS } from '../ui/light.js';
import { HALL, sprite, text, line, shown } from '../ui/pix.js';
import * as M from './spared.js';
export * from './spared.js';
const {
  START,
  END,
  MERCIES,
  KEY,
  CLICKS,
  MOTOR,
  RUSTLES,
  LINES,
  GONE,
  ANSWER,
  LETTERS,
  FROM,
  CELL,
  KB,
  HALF,
  FIGHT,
  SPARE,
  DRAWN,
  FOOT,
  K,
  ANCHORS,
  TAKEN,
  lens,
  world,
  picture,
  lamp,
  warmth,
  shiver,
  press,
  lights,
  hole,
  held,
  flies,
  beside,
  roots,
  heart,
  lost,
  letter,
  face,
  typed,
  CUTS,
} = M;

export const SOFT = BLACKHOLE.replace(
  'vec3 c0 = lin(SIX[k])',
  'vec3 c0 = mix(mix(lin(SIX[k]), lin(SIX[(k + 1) % 6]), smoothstep(.10, .95, u)), vec3(1., .86, .66), .30)',
);
const WHITE = [1, 0.96, 0.88],
  WARM = [1, 0.84, 0.42],
  KT = 2.4,
  KL = 2,
  mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)),
  SIX_ = [
    [1, 0.55, 0.3],
    [1, 0.84, 0.35],
    [0.45, 0.95, 0.55],
    [0.42, 0.92, 1],
    [0.48, 0.6, 1],
    [0.88, 0.55, 1],
  ],
  hue = (x) => {
    const a = (((x % 1) + 1) % 1) * 6,
      i = Math.floor(a);
    return mix3(SIX_[i % 6], SIX_[(i + 1) % 6], a - i);
  };
const GROW = 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
  LEFT = DRAWN + 28,
  TALL = 16 * KT,
  PITCH = 17 * KT;

async function build(S) {
  const [he, Q, sheet] = await Promise.all([
    lantern(S, { at: FOOT, k: K, order: 4 }),
    souls(S, { n: 1, order: 58 }),
    S.image(HALL + 'buttons.png', true),
  ]);
  Q.p.over = true;
  const box = frame(S, { order: 30 }),
    button = (col, x) =>
      [0, 1].map((on) => ({
        x,
        p: sprite(S, sheet, { rect: [330 * col, 42 * on, ...CELL], k: KB, order: 31, vis: false, px: 0, py: 0 }),
      })),
    two = [button(0, FIGHT), button(1, SPARE)],
    says = LINES.map((q) => text(S, [q.s], { k: KL, order: 34 })),
    letters = [...ANSWER].map((ch) => {
      const l = line(S, ch);
      return sprite(S, l.tex, { k: KT, order: 33, vis: false, px: 0, py: 0 });
    }),
    bar = S.add({ frag: GROW, w: 3.2, h: 36, order: 33, vis: false, px: 0, py: 0, v0: [1, 1, 1, 0] });
  const dirt = RUSTLES.map((r, i) => {
      const [x, y] = i < 2 ? ANCHORS[i] : [8, 0];
      return burst(S, i < 2 ? 26 : 60, {
        order: 8,
        v0: [FOOT[0] + x * K, FOOT[1] + y * K, r - 0.01, i < 2 ? 70 : 120],
        v1: [K, 0, 520, i < 2 ? 0.6 : 0.8],
        v2: [0.34, 0.34, 0.4, 0.72],
        v3: [i < 2 ? 60 : 150, -110, 14, 5],
      });
    }),
    wind = breath(S, 210, { order: 12 });

  const lay = (p, c, x, y, k = 1, o = {}) => {
    const [X, Y] = world(c, x, y);
    return Object.assign(p, { vis: true, x: X, y: Y, s: k / c.zoom, px: 0, py: 0, ...o });
  };

  const inRoom = (t, c) => {
    const h = hole(t);
    return h && [...world(c, h.x, h.y), h.r / c.zoom];
  };

  const him = (t, c) => {
    const h = inRoom(t, c);
    if (!h || t < MOTOR) return { head: null };
    if (t < RUSTLES[2]) {
      const q = held(t, h);
      return { pull: q, head: [FOOT[0] + q.x * K, FOOT[1] + q.y * K] };
    }
    const c0 = lens(RUSTLES[2]),
      h0 = inRoom(RUSTLES[2], c0),
      q = held(RUSTLES[2] - 1e-4, h0),
      f = flies(t, h, [FOOT[0] + q.x * K, FOOT[1] + q.y * K]);
    return {
      fly: { x: (f.x - FOOT[0]) / K, y: (f.y - FOOT[1]) / K, turn: f.turn, size: f.size },
      head: [f.x, f.y],
      u: f.u,
    };
  };

  const framed = (t) => {
    const b = M.box(t),
      h = hole(t),
      shut = M.shuts(t);
    return {
      ...b,
      x: h ? lerp(b.x, h.x, shut) : b.x,
      y: h ? lerp(b.y, h.y, shut) : b.y,
      w: b.w * (1 - shut),
      h: b.h * (1 - 0.7 * shut),
      left: b.there && shut < 0.995 ? 1 - shut : 0,
    };
  };
  const spin = (t) => 1.5 * Math.max(0, t - KEY) + 1.1 * Math.max(0, t - MOTOR) ** 1.35;
  return {
    cuts: CUTS,
    dom(t, fx) {
      const c = lens(t),
        b = framed(t),
        [x, y] = world(c, b.x, b.y),
        z = c.zoom;
      he.face(face(t)[1]);
      box.set(b.left ? { x, y, z: 0, w: b.w / z, h: b.h / z, dot: 1.2 / z, line: Math.round(lerp(5, 4, b.k)) } : null);
      Object.assign(fx, { bloom: 0.2, knee: 0.55, vignette: 0.2, chroma: 0.0005, grain: 0.018, shutter: 0.16 });
      const h = hole(t);
      if (!h) return;
      fx.least = 12;
      const p = [h.x / 1280, h.y / 720, h.r / 720],
        d = M.dive(t),
        young = sstep(t, CLICKS[1], CLICKS[1] + 0.08);
      fx.trip = [
        {
          frag: SOFT,
          v0: [...p, 4 / 720],
          v1: [lerp(1.22, 0.98, h.open) + 0.05 * Math.sin(t * 1.3), -0.42 + 0.06 * Math.sin(t * 0.9), spin(t), 3],
          v2: [lerp(3.1, 5.9, h.open), 1.0 * young, 0.12, 0],
          v3: [11, 5, 0.03, 1],
        },
      ];
      if (d < 0.9)
        fx.trip.push({
          frag: SHAFTS,
          v0: [p[0], p[1], 0.1 * h.open * (1 - d), 0.55],
          v1: [0.75, 0.95, 1, t * 1.3],
          v2: [1, 0.94, 0.84, 9],
          v3: [4 / 720, 0, 0, 0],
        });
    },
    pose(t, c, w) {
      Object.assign(c, lens(t));
      w.bg = [0, 0, 0, 1];
      const z = c.zoom,
        h = hole(t),
        room = inRoom(t, c),
        { pull, fly, head, u: gone = 0 } = him(t, c),
        b = framed(t),
        lit = lights(t),
        wm = clamp(warmth(t)),
        ours = M.turn(t),
        glow = E.soft(norm(t, M.ASKS, M.ASKS + 0.7));

      const [name] = [face(t)[1]],
        [lx, ly] = he.lampOf(name),
        sh = shiver(t),
        hangs = { w0: 1, w1: 0.95, w2: 0.9, w3: 0.45 }[name] ?? 0.12,
        at = head ? [(head[0] - FOOT[0]) / K, (head[1] - FOOT[1]) / K] : [lx + sh[0], ly + sh[1]],
        bright = lamp(t) * (1 - 0.75 * gone) * (t < TAKEN ? 1 : 0),
        colour = mix3([0.76, 0.87, 1], [1, 0.93, 0.8], wm);
      const last = MERCIES.findLast((n) => t >= n) ?? 1e9,
        since = t - last,
        [bx, by] = world(c, b.x, b.y),
        from = world(c, SPARE, b.y),
        wave = LETTERS.reduce((a, q) => a + (t >= q ? 0.1 * Math.exp(-(t - q) / 0.2) : 0), 0);
      const glows = {
        thing: {
          x: bx,
          y: by,
          w: b.w / z,
          h: b.h / z,
          c: mix3(WHITE, WARM, 0.8 * lit),
          a: glow * b.left * (0.12 + 0.1 * ours + 0.42 * lit + 0.18 * b.k + wave),
        },
        ring:
          since >= 0 && since < 1.7
            ? { x: from[0], y: from[1] - 14, r: 24 + 560 * since, a: 0.95 * Math.exp(-since / 0.36), c: WARM, wide: 42 }
            : null,
        hole: room ? { x: room[0], y: room[1], r: room[2] * 1.2, a: 0.95 * h.open * (1 - M.dive(t)) } : null,
      };
      he.show(t, {
        lamp: { dx: at[0], dy: at[1], bright, falls: head ? 0 : hangs, colour },
        shift: sh,
        pull,
        fly,
        roots: fly ? [] : roots(t),
        lights: glows,
        ground: sstep(t, M.GLOWS[0], M.GLOWS[1]) * (1 - 0.9 * M.dive(t)),
        pale: 0,
        hides: 0.9,
      });
      he.flower.vis = t > M.GLOWS[0] && t < TAKEN;
      he.night.vis = t > M.GLOWS[0];
      he.lost(
        t < M.GLOWS[0]
          ? []
          : lost(t, room || [902, 226]).map((q) => {
              const hi = 90,
                e = hi ** 3 / Math.pow(hi * hi + (q.x - at[0] * K) ** 2 + (3.3 * q.y) ** 2, 1.5);
              return {
                ...q,
                bright: Math.min(1, (0.34 + 1.0 * e) * bright + 0.25 * lit + (q.u > 0 ? 0.55 : 0)),
                warm: wm,
              };
            }),
      );
      wind.vis = !!h && h.pulls > 0 && M.dive(t) < 0.5;
      if (wind.vis) {
        wind.v0 = [room[0], room[1], 0.85 * h.pulls, 640];
        wind.v1 = [K, 2, lerp(0.95, 0.6, norm(t, MOTOR, RUSTLES[2])), 0.45];
        wind.v2 = [0.9, 0, 0, 0];
      }
      dirt.forEach((p, i) => {
        p.vis = t >= RUSTLES[i] - 0.02 && t < RUSTLES[i] + 0.9;
      });

      says.forEach((q, i) => {
        const n = shown(LINES[i].times, t),
          a = 1 - sstep(t, GONE[i], GONE[i] + (i === 2 ? 0.45 : 0.14));
        if (!n || a <= 0) return;
        const [X, Y] = world(c, 640 - q.w / 2, 116);
        q.show(n, { x: X, y: Y, s: 1 / z, px: 0, py: 0, a, v2: [0, 0, 0, i < 2 ? 0.92 : 0.66] });
      });

      box.show({ colour: [1, 1, 1].map((v) => v * glow * lerp(lerp(0.34, 0.92, ours), 0.95, b.k)) });
      [M.fight(t), M.spare(t)].forEach((q, i) => {
        if (q.a <= 0) return;
        const { x, p } = two[i][q.on ? 1 : 0];
        lay(p, c, x - HALF[0], b.y - HALF[1] + (i ? 3.2 * press(t) : 0), 1, {
          v2: [0, 0, 0, q.a * lerp(0.5, 0.92, ours) + (i ? 0.3 * lit : 0)],
        });
      });
      const n = typed(t);
      letters.forEach((p, i) => {
        if (i >= n) return;
        const x = LEFT + i * PITCH,
          q = letter(t, i, x + 8 * KT, FROM[1]);
        if (q.a <= 0.01) return;
        const s = q.size,
          hot = Math.exp(-(t - LETTERS[i]) / 0.14) + 1.4 * (q.hot ?? 0),
          o = { a: q.a, v1: [...hue(q.hue ?? 0), q.dyed], v2: [0, 0, 0, 0.93 + 0.25 * hot] },
          X = q.x - 8 * KT * s,
          Y = q.y - TALL * 0.5 * s;
        p.over = q.off;
        if (q.off) Object.assign(p, { vis: true, x: X, y: Y, s, px: 0, py: 0, ...o });
        else lay(p, c, X, Y, s, o);
      });
      if (M.blinks(t)) lay(bar, c, LEFT + n * PITCH + 4, FROM[1] - 18, 1);

      const o = heart(t, head && h && beside(picture(c, ...head), [h.x, h.y]));
      Q.set(o.a > 0 ? [{ at: [o.x, o.y, 0], h: o.h, tile: [0, 0], clock: t, a: o.a }] : [], c);
      Q.p.v0 = [1, 0, 0, 0];
      Q.p.v1 = [0, 1, 0, 0];
    },
  };
}
export const MERCY = [{ id: 'mercy', name: '尾声 · 仁慈与誓言', t0: START, t1: END, build }];
