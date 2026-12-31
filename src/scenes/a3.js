import { loadImage } from '../engine/images.js';
import { E, bar as B, clamp, lerp, norm, sstep, hash, kick, spring, springs, rig, wander } from '../engine/anim.js';
import { giant, FACE as PIC } from '../ui/giant.js';
import { body, EYES, LOOPS, RINGS } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import { shots, lines } from '../ui/shots.js';
import { sprite, text, line, SOUL } from '../ui/pix.js';
import { TAPE, LAPIS } from '../ui/light.js';
import { SHOTS } from '../data/shots.js';
import { SEEDS } from '../data/fruit.js';
import { at0, dot, LIFESIZE } from './m1.js';
import { LIFE } from './m3.js';
import { SMALL, FULL } from './a2.js';

export const CALL = [0, 1, 2, 3].map((n) => B(90 + n)),
  SNOW = B(94),
  END = B(95);

export const siren = (t) => {
  if (t < CALL[0] || t >= SNOW) return 0;
  const u = t - CALL.findLast((c) => t >= c);
  return (0.5 + 0.5 * sstep(u, 0, 0.17)) * (1 - sstep(u, 1.07, 1.15));
};

export const BURST = CALL[0] + 0.05,
  GULPS = [B(90, 6), B(90, 10)],
  IN = B(90, 13),
  THUD = CALL[1],
  JUMP = B(91, 8),
  PRESSED = CALL[2],
  AGAIN = [B(92, 8), B(92, 11.5)],
  TURNS = [B(92), B(92, 5), B(92, 10)],
  NAMED = B(92, 10.6),
  ROLLS = [CALL[3], B(93, 4)],
  TRAP = B(93, 9);

const RAD = Math.PI / 180,
  HALF = Object.fromEntries([1, 2].map((id) => [id, LOOPS.filter((h) => h.loop === id && !h.side).map((h) => h.len)])),
  LEN = (id) => HALF[id][0] + HALF[id][1];
const on = (id, l) => {
    const [cx, cy, rx, ry, a, b] = RINGS[id],
      w = lerp(a, b, l / LEN(id));
    return [cx + rx * Math.cos(w), cy + ry * Math.sin(w)];
  },
  along = (id, deg) => {
    const [, , , , a, b] = RINGS[id];
    return ((deg * RAD - a) / (b - a)) * LEN(id);
  };
const WAY = (() => {
    const Q = [
      [1, along(1, 55), along(1, 262)],
      [2, along(2, 110), LEN(2)],
    ];
    let s = 0;
    return Q.map(([id, a, b], i) => {
      const q = { id, a, b, s0: s, s1: s + Math.abs(b - a) },
        e = on(id, b),
        n = Q[i + 1] ? on(Q[i + 1][0], Q[i + 1][1]) : [300, 62];
      s = q.s1 + Math.hypot(n[0] - e[0], n[1] - e[1]);
      return { ...q, end: e, next: n, s2: s };
    });
  })(),
  TOTAL = WAY.at(-1).s2;
const lightAt = (s) => {
  for (const q of WAY) {
    if (s <= q.s1) return on(q.id, q.a + Math.sign(q.b - q.a) * Math.max(0, s - q.s0));
    if (s <= q.s2) {
      const k = (s - q.s1) / (q.s2 - q.s1);
      return [lerp(q.end[0], q.next[0], k), lerp(q.end[1], q.next[1], k)];
    }
  }
  return [300, 62];
};
const swallowed = (t) => {
  let s = 0;
  for (const g of GULPS) s += (TOTAL / GULPS.length) * spring(t - g, 0.22, 0.62);
  return clamp(s, 0, TOTAL);
};

const CHORDS = [CALL[0], THUD, PRESSED];
export const weight = (t) =>
  CHORDS.reduce((m, z) => {
    const d = t - z;
    return d < 0 ? m : Math.max(m, E.out(norm(d, 0, 0.09)) * (1 - E.io(norm(d, 0.22, 0.95))));
  }, 0);

const F = 1559.3,
  turn = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)],
  HEART = [316, 80],
  P = at0(...HEART, 0),
  FAR = 0.3;
const cam = rig([
  [0, { x: 640, y: 390.6, zoom: 0.797 }],
  [CALL[0] + 0.1, { y: 92, zoom: 1.9 }, 0.85, 1],
  [THUD, { zoom: 1.95 }, 1.4, 1],
]);

export const rolled = (t) =>
  90 * spring(t - ROLLS[0], 0.19, 0.6) +
  90 * spring(t - ROLLS[1], 0.19, 0.6) +
  34 * E.in(norm(t, TRAP + 0.1, END)) * (1 - sstep(t, END - 0.42, END - 0.03));
export const lens = (t) => {
  const q = cam(Math.min(t, TRAP)),
    roll = rolled(t),
    c = { x: q.x, y: q.y, z: 0, zoom: q.zoom, yaw: 0, pitch: 0, roll, fov: 26 };
  if (t <= TRAP) return c;
  const back = E.io(norm(t, TRAP, SNOW - 0.06)),
    u = norm(t, SNOW + 0.04, END - 0.05);
  c.zoom = Math.exp(
    u > 0 ? lerp(Math.log(FAR), Math.log(FULL), u ** 2.0) : lerp(Math.log(q.zoom), Math.log(FAR), back),
  );
  const s = turn((P[0] - q.x) * q.zoom, (P[1] - q.y) * q.zoom, -Math.PI),
    k = 1 - sstep(back, 0, 0.8),
    [dx, dy] = turn((s[0] * k) / c.zoom, (s[1] * k) / c.zoom, roll * RAD);
  c.x = P[0] - dx;
  c.y = P[1] - dy;
  return c;
};

const room = (X, Y, c, d) => {
  const k = F / d,
    [x, y] = turn((X - 640) / k, (Y - 360) / k, c.roll * RAD);
  return [c.x + x, c.y + y, c.z + F / c.zoom - d];
};

const SIDE = 100,
  REST = SIDE - 5 - 21;
const middle = (t) => {
  const r = Math.min(180, rolled(Math.min(t, TRAP))),
    [x, y] = turn(0, 180, -r * RAD),
    v = Math.max(0, t - TRAP - 0.06);
  return [640 + x, 360 + y - 2600 * v * v];
};

const inBox = (t) => {
  if (t < THUD) return [0, lerp(-20, REST, norm(t, IN + 0.03, THUD) ** 2)];
  if (t < JUMP) return [0, REST];
  if (t < PRESSED) {
    const u = norm(t, JUMP, PRESSED - 0.075),
      k = norm(t, PRESSED - 0.075, PRESSED);
    return [0, REST - 104 * (u < 0.62 ? 1 - (1 - u / 0.62) ** 2 : 1) * (1 - k * k)];
  }
  const u = norm(t, ...AGAIN);
  return [0, REST - 30 * 4 * u * (1 - u)];
};
export const heartAt = (t) => {
  if (t < IN) {
    const k = norm(t, CALL[0] + 0.28, IN);
    return [640, lerp(579, 520, k)];
  }
  const m = middle(t);
  if (t < ROLLS[0]) {
    const h = inBox(t);
    return [m[0] + h[0], m[1] + h[1]];
  }
  if (t < TRAP) {
    const a = rolled(t) * RAD,
      l = rolled(t - 0.035) * RAD,
      g = [-Math.sin(l), Math.cos(l)],
      h = [clamp(1.5 * g[0], -1, 1) * REST, clamp(1.5 * g[1], -1, 1) * REST],
      [x, y] = turn(h[0], h[1], -a);
    return [m[0] + x, m[1] + y];
  }
  const v = t - TRAP,
    y0 = 180 + REST;
  return [
    640 + 5 * Math.sin(v * 7) * sstep(v, 0.1, 0.5),
    lerp(y0 + 106 * (1 - Math.exp(-((v / 0.21) ** 2))), 360, sstep(t, SNOW, END - 0.1)),
  ];
};

const FIRST = (LIFESIZE * F) / (F / 0.797 - 1100);
export const sizeAt = (t) =>
  t < TRAP
    ? lerp(FIRST, 2.73, E.io(norm(t, CALL[0] + 0.1, IN)))
    : lerp(
        lerp(2.73, 1.9, sstep(t, TRAP, SNOW)),
        (SMALL * F) / (F / FULL - 1.5),
        E.in(norm(t, SNOW + 0.25, END - 0.04)),
      );

async function cubes(S) {
  const im = await loadImage('assets/fight/shots.png');
  const [sx, sy, w, h] = SHOTS.heart,
    cv = Object.assign(document.createElement('canvas'), { width: w, height: h }),
    g = cv.getContext('2d');
  g.drawImage(im, sx, sy, w, h, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data,
    D = 5,
    K = 10,
    out = [];
  for (let a = 0; a <= 180; a += 7.5) {
    const c = Object.assign(document.createElement('canvas'), { width: 460, height: 356 }),
      x = c.getContext('2d'),
      n = Math.cos(a * RAD),
      m = Math.sin(a * RAD),
      L = [];
    x.fillStyle = '#000';
    x.fillRect(0, 0, 460, 356);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        if (px[(j * w + i) * 4 + 3] > 128)
          for (let k = 0; k < D; k++) L.push([i - (w - 1) / 2, j - (h - 1) / 2, k - (D - 1) / 2]);
    L.sort((p, q) => -p[0] * m + p[2] * n + q[0] * m - q[2] * n);
    const face = (X0, X1, y, v) => {
      const l = Math.min(X0, X1),
        r = Math.max(X0, X1),
        t = [0.1, 0.34, 1].map((q) => Math.round(255 * Math.min(1, q * v) ** 2.2));
      x.fillStyle = `rgb(${t})`;
      x.fillRect(
        230 + l * K,
        356 - (178 + 26 + (y + 0.5) * K),
        Math.max(0, (r - l) * K - (r - l > 0.5 ? 1 : 0)),
        K - 1,
      );
    };
    for (const [i, j, k] of L) {
      const s = n >= 0 ? 0.5 : -0.5,
        e = 0.92 + 0.16 * hash(i * 3.1 + j * 7.7 + k);
      if (Math.abs(n) > 0.01) face((i - 0.5) * n + (k + s) * m, (i + 0.5) * n + (k + s) * m, j, 1.05 * e);
      if (m > 0.01) face((i - 0.5) * n + (k - 0.5) * m, (i - 0.5) * n + (k + 0.5) * m, j, 0.48 * e);
    }
    out.push(S.canvas(c));
  }
  return (a) => out[Math.round((((a % 180) + 180) % 180) / 7.5)];
}

const spun = springs([
  [0, 0],
  [TURNS[0], 40, 0.34, 0.6],
  [TURNS[1], 90, 0.32, 0.7],
  [TURNS[2], 180, 0.4, 0.72],
]);

const FIST = 1.02,
  TIP = [14, 12],
  SPOT = [214, 668],
  WORDS = '档案 2 已读取';

async function build(S) {
  const [him, turned, seeds] = await Promise.all([giant(S), cubes(S), S.image('assets/fruit/seeds.png', true)]),
    deep = abyss(S),
    fly = await shots(S, { n: 2 }),
    thin = lines(S, { n: 110 }),
    glass = { order: 62, over: true },
    wide = 96;
  const plain = (o) =>
      S.add({
        frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
        order: 60,
        over: true,
        vis: false,
        x: 640 - wide / 2,
        y: 672,
        w: wide,
        h: 26,
        ...o,
      }),
    was = plain({ v0: [0.47, 0, 0, 0] }),
    life = plain({ order: 61, v0: [1, 1, 0.02, 0] });
  const chan = text(S, ['CH 03'], { x: 660, y: -72, z: 3, k: 2, color: [0.55, 1, 0.62], order: 13 }),
    back_ = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(0., .012, .004, 1.); }',
      order: 12.9,
      vis: false,
      x: 654,
      y: -71,
      z: 2.8,
      w: chan.w + 11,
      h: 28,
    });
  const ends = line(S, WORDS).ends,
    letters = [...WORDS].map((c, i) =>
      c === ' ' ? null : text(S, [c], { x: 44 + ends[i] * 2.75, y: 644, k: 2.75, ...glass }),
    ),
    finger = sprite(S, seeds, { rect: SEEDS.poke, k: FIST, ...glass, order: 63, vis: false });
  const dust = Array.from({ length: 84 }, (_, i) => {
    const h = (k) => hash(i * 7.9 + k),
      a = 6.283 * h(1),
      r = 90 + 1100 * h(2) ** 1.3;
    return [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a), 260 + 4300 * h(3), 5 + 9 * h(4), 0.5 + 0.5 * h(5)];
  });
  let st = null;
  const state = (t) => {
    const i = CALL.findLastIndex((c) => t >= c),
      u = t - CALL[Math.max(0, i)],
      s = swallowed(t),
      g = GULPS.findLastIndex((q) => t >= q);
    return {
      i,
      u,
      s,
      gulp: g < 0 ? 0 : Math.exp(-(t - GULPS[g]) / 0.09),
      snow: t >= SNOW,
      dark: t >= SNOW ? 1 - Math.floor(norm(t, B(94, 0.6), B(94, 3.2)) * 5 + 1e-6) / 5 : 1,
      light: siren(t),
      blink: i < 2 ? (Math.floor(u / 0.21053) % 2 ? 0.3 : 1) : 1,
      w: weight(t),
    };
  };
  return {
    cuts: [CALL[0]],
    dom(t, fx) {
      const s = (st = state(t)),
        L = lightAt(s.s),
        tick = Math.floor(t * 30),
        v = t - CALL[0],
        all = s.dark,
        tint = all < 1 ? [all, all, all] : undefined,
        front = [],
        burst = t >= BURST ? Math.exp(-(t - BURST) / 0.16) : 0,
        low = 24 * s.w;

      const seen = (q) => {
        const k = lens(q),
          h = heartAt(q),
          w = room(h[0], h[1], k, Math.min(520, F / k.zoom - 2));
        return dot(...w);
      };
      const target = (id) => {
        const q = Math.floor(t * 9 + hash(id * 1.3)) / 9;
        if (q < BURST + 0.05) return [325, 390];
        if (q < GULPS[0]) return [193, 130];
        if (q < IN) return lightAt(swallowed(q));
        return seen(q);
      };
      const look = (g, i) => {
        const [ex, ey] = g === 'eye' ? [i ? 447 : 194, 131] : g === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
          T = target(g === 'eye' ? 40 + i : g === 'flip' ? 50 + i : i),
          size = g === 'eye' ? [17, 9] : g === 'flip' ? [5, 7] : [24, 12],
          m = Math.min(1, Math.hypot(T[0] - ex, T[1] - ey) / 60);
        let a = Math.atan2(T[1] - ey, T[0] - ex);
        if (g === 'eyes') a -= EYES[i][4] * RAD;
        return [size[0] * m * Math.cos(a), size[1] * m * Math.sin(a)];
      };
      const how = (g, i, o) => {
        if (g === 'mon' || g === 'burst') return null;
        if (g === 'tv' || g === 'screen') return { dy: 0.45 * low };
        if (all <= 0) return null;
        const m = o && o.side ? 1 : -1;
        if (g === 'jaw') return { dx: m * lerp(5, -8, s.w), dy: 0.6 * low, tint };
        if (g === 'dodder') return null;
        if (g === 'arm') return { dy: 70 * s.w + 420 * (1 - E.out(norm(v, 0.05, 0.55))), dr: 0.16 * s.w, tint };
        if (g === 'eye' || g === 'flip' || g === 'socket') return { dy: 0.8 * low, tint };
        if (g === 'six') return { glow: 0.1, dy: low, tint: tint && o.tint ? o.tint.map((x) => x * all) : tint };
        if (g === 'loops' && !o.side && o.loop < 3) {
          const q = WAY.find((w) => w.id === o.loop),
            l = q.a + Math.sign(q.b - q.a) * (s.s - q.s0),
            off = Math.max(0, q.s0 - s.s, s.s - q.s1),
            run = t >= GULPS[0] - 0.02 && t < IN + 0.1,
            near = run ? clamp(1 - off / 34) : 0,
            first =
              o.loop === 1
                ? Math.max(0.55, s.light) *
                  sstep(t, BURST - 0.01, BURST + 0.05) *
                  (t < IN ? 1 : 0.62) *
                  (burst > 0.35 ? 0.55 + 0.75 * (tick % 2) : 1)
                : t >= IN
                  ? 0.34 * s.light
                  : 0,
            jump = o.loop === 1 ? burst : 0;
          return {
            soul: 7,
            glow: 1.8 * near,
            gulp: near > 0 ? l - (o.half ? HALF[o.loop][0] : 0) : -1,
            tail: Math.sign(q.b - q.a) * 70,
            base: 1.9 * first,
            through: 0.9,
            tint,
            fat: 1 + 0.06 * first + 0.4 * jump,
            dx: 9 * jump * (hash(tick) - 0.7),
            dy: 0.7 * low + 9 * jump * (hash(tick + 3) - 0.5),
          };
        }
        const x = o && o.tint;
        return { dy: low, ...(tint ? { tint: x ? x.map((y) => y * all) : tint } : {}) };
      };
      const [parts, hoses] = body(t, {
        how,
        wild: v < 0.1 ? 1.2 : 0.4 + 0.3 * (1 - s.w),
        look,
        lid: (i, you) => (you ? 3 : s.w > 0.9 ? 1 : hash(Math.floor(t * 9) * 1.7 + i * 5.1) < 0.03 ? 1 : 3),
      });

      const w = s.light,
        lamp = s.snow
          ? [318, 84, 190, (1.9 + 1.4 * Math.exp(-(t - SNOW) / 0.12)) * (0.85 + 0.3 * hash(Math.floor(t * 22)))]
          : [318, 84, 190, v < 0.05 ? 1.6 : 0.12 + 1.9 * w * (0.8 + 0.2 * s.blink)],
        colour = s.snow || v < 0.05 ? [0.84, 0.93, 1] : [1, 0.075, 0.05];
      if (!s.snow) {
        const ring = 1.0 * w * sstep(t, BURST - 0.01, BURST + 0.05) * (1 + 1.6 * burst);
        if (ring > 0) front.push([194, 131, 14 + 60 * burst, (t < IN ? 4.2 : 2.6) * ring, LAPIS, 62 + 70 * burst]);
        if (t >= GULPS[0] && t < IN) front.push([L[0], L[1], 24, 3.4 + 2 * s.gulp, LAPIS, 70]);
        if (t >= IN) front.push([316, 84, 70, 1.1 + 1.6 * Math.exp(-(t - IN) / 0.4), LAPIS, 100]);
        front.push([320, 250, 230, 0.55 + 0.5 * s.w, [0.86, 0.93, 1], 230]);
      }

      const solid = t >= PRESSED && !s.snow,
        beat = 1 + 0.5 * kick(t - IN, 0.24, 0.25) + 0.9 * spring(t - THUD, 0.16, 0.5),
        near_ = solid ? Math.min(...TURNS.map((z) => (t >= z ? t - z : 9))) : 9,
        tear =
          14 * Math.exp(-Math.max(0, t - THUD) / 0.06) * (t >= THUD ? 1 : 0) +
          10 * Math.exp(-near_ / 0.06) +
          (t >= TRAP && !s.snow ? 6 : 0);
      if (solid) him.behind(turned(spun(t)));
      him.set(parts, hoses, {
        lamp,
        colour,
        reach: s.snow ? 165 : lerp(330, 200, sstep(t, TRAP + 0.05, SNOW)),
        red: [320, 200, 0.42 * all, 460],
        face: v < 0.05 ? PIC.laugh + 17 : PIC.alarm + 2,
        late: PIC.alarm + 2,
        bright: s.snow ? 1.05 : 1.25,
        snow: s.snow ? 1 : 0.03 + (solid ? 0.35 * Math.exp(-near_ / 0.05) : 0),
        torn: tear,
        desk: solid ? 1 : 0,
        alarm: {
          red: s.snow ? 0 : w * s.blink,
          up: 7 * spring(t - THUD, 0.16, 0.5),
          words: t < THUD,
          heart: beat,
          light: 1.25,
          seen: 0,
          wave: 0,
        },
        clock: t,
        depth: 640,
        all: 0.022 * all,
        front: front.slice(0, 4),
      });
      Object.assign(fx, { vignette: 0.26, bloom: 0.14 + 0.05 * w });
      const blow = [THUD, PRESSED].reduce((a, z) => a + (t >= z ? Math.exp(-(t - z) / 0.08) : 0), 0);
      fx.chroma += 0.007 * blow;
      if (v < 0.4 || (t >= ROLLS[0] && t < ROLLS[1] + 0.25) || t >= TRAP) fx.least = 16;
      if (v < 0.16)
        fx.trip = [
          {
            frag: TAPE,
            v0: [0.6 * (1 - v / 0.16), t, hash(Math.floor(t * 24)), 0.07],
            v1: [0, 0, 0, 0],
            v2: [0, 0, 0, 0],
          },
        ];
      else delete fx.trip;
    },
    pose(t, c) {
      const s = st,
        q = lens(t),
        v = t - CALL[0],
        hit = [CALL[0], THUD, PRESSED].reduce((a, z, i) => a + [0.6, 1, 1.3][i] * kick(t - z, 0.15, 0.2), 0),
        lock = ROLLS.reduce((a, z) => a + kick(t - z - 0.1, 0.1, 0.25), 0);
      Object.assign(c, q);
      c.y += (5 * wander(t * 1.1, 8) + 16 * hit) / c.zoom;
      c.x += (5 * wander(t * 1.3, 3) + 6 * lock) / c.zoom;
      c.roll += 0.8 * lock + 0.7 * kick(t - TRAP, 0.14, 0.2);
      him.shut(0);
      deep.set({
        red: (0.16 + 0.22 * s.light) * s.dark,
        at: [640, 560],
        time: t,
        breath: 1,
        stars: 0,
        rings: 0.3 * t,
        full: 0.5,
      });

      const d = Math.min(520, F / c.zoom - 1.6),
        k = F / d,
        L = [],
        open = E.out(norm(t, IN, IN + 0.09)),
        roll = Math.min(180, rolled(Math.min(t, TRAP))) * RAD,
        m = middle(t),
        W = (x, y, e = 0) => {
          const [a, b] = turn(x, y, -roll);
          return room(m[0] + a, m[1] + b, c, d + e);
        },
        white = [1, 1, 1],
        sag = 9 * Math.max(0, hit) + 5 * s.w;
      if (open > 0 && m[1] > -200) {
        const x = SIDE * open,
          y = SIDE,
          side = (a, b, z = 0) => L.push({ a: W(...a, z), b: W(...b, z), w: 5 / k, c: white, g: 1 });
        L.push({ a: W(-x, 0, 3), b: W(x, 0, 3), w: (2 * y) / k, c: [0, 0, 0], g: 1 });
        side([-x, -y - 2.5], [-x, y + 2.5]);
        side([x, -y - 2.5], [x, y + 2.5]);
        if (t < ROLLS[0]) {
          side([-x, y], [0, y + sag]);
          side([0, y + sag], [x, y]);
        } else side([-x, y], [x, y]);
        const o = (t >= TRAP ? 112 * spring(t - TRAP, 0.2, 0.3) : 0) * RAD;
        side([-x, -y], [-x + x * Math.cos(o), -y - x * Math.sin(o)]);
        side([x, -y], [x - x * Math.cos(o), -y - x * Math.sin(o)]);
      }

      if (t > TRAP) {
        const eye = c.z + F / c.zoom,
          on_ = sstep(t, TRAP + 0.15, SNOW);
        for (const [x, y, z, r, b] of dust) {
          const far = eye - z;
          if (far < 60 || far > 4200) continue;
          const g = on_ * b * clamp(1.15 - far / 3600) * 0.8;
          L.push({ a: [x - r / 2, y, z], b: [x + r / 2, y, z], w: r, c: [0.62, 0.76, 1], g });
        }
      }
      thin.set(L);
      thin.show();

      const h = heartAt(t),
        blue = t >= IN,
        z = sizeAt(t) / k,
        flat =
          0.34 * [THUD, PRESSED].reduce((a, q_) => a + (t >= q_ ? Math.exp(-(t - q_) / 0.055) : 0), 0) +
          0.1 * s.w * (blue ? 1 : 0),
        p = room(h[0], h[1] + 10 * flat * (blue ? 1.6 : 0), c, d - 0.6),
        pop = blue ? Math.exp(-(t - IN) / 0.07) : 0;
      fly.set([
        {
          k: 'heart',
          x: p[0],
          y: p[1],
          z: p[2],
          s: z,
          r: c.roll * RAD,
          sx: 1 + flat,
          sy: 1 - 0.8 * flat,
          c: blue ? (pop > 0.35 ? [1, 1, 1] : SOUL.blue) : [1, 0, 0],
          lay: 1,
          bri: blue ? 1.15 : 1,
        },
      ]);
      fly.shut(0);

      letters.forEach((l, i) => {
        if (!l) return;
        const a = 0.03 + 0.055 * i,
          u = Math.max(0, v - a),
          dy = 1500 * u * u;
        l.show(dy < 160 ? 9 : 0, { dy, rz: 150 * (hash(i + 3) - 0.5) * u * 3 });
      });
      {
        const u = Math.max(0, v - 0.02),
          dy = 2600 * u * u;
        finger.vis = dy < 760;
        finger.px = TIP[0] * FIST;
        finger.py = TIP[1] * FIST;
        finger.x = SPOT[0] - finger.px - 330 * u;
        finger.y = SPOT[1] - finger.py + dy;
        finger.rz = -147 - 40 * u;
      }
      was.vis = life.vis = true;
      life.clip = [0, 0, wide * LIFE.at(-1)[1], 26];
      const named = t >= NAMED && t < SNOW;
      chan.show(named ? 99 : 0, { dy: 0.9 * 24 * s.w });
      back_.vis = named;
      back_.y += 0.9 * 24 * s.w;
    },
  };
}
export const A3 = [{ id: 'a3', name: '警报 3 · 一切往下掉', t0: CALL[0], t1: END, build }];
