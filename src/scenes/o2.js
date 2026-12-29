import { E, clamp, lerp, sstep, norm, hash, kick, nudge, spring, rig, round } from '../engine/anim.js';
import { steam, BUTTON } from '../ui/steam.js';
import { alter, UNDERFOOT } from '../ui/logo.js';
import { osc } from '../ui/rubber.js';
import { frame, shown } from '../ui/pix.js';
import { slide } from '../ui/slide.js';
import { his, mark } from '../ui/hand.js';
import { HEART as MIDDLE, RIPPLE } from '../ui/hole.js';
import { SHAFTS } from '../ui/light.js';
import art from '../assets/sprites.json' with { type: 'json' };
import { SNAP, H0 } from './o1.js';
import { OPEN, INTO, FROM, LINES, KEEP, TYPE, WHOLE, lamp, look, written } from './o3.js';

const { HEARTPATH } = art;

export const BLOW = [0, 1, 2].map((b) => round(0, b)),
  TRY = 0.56,
  BREATH = 2.4,
  CLICK = round(1);

export const STROKES = { starts: [0, 0.15, 0.8], lasts: [0.055, 0.055, 0.24] };
export const TO = [BUTTON[0] + 47, BUTTON[1] + 3];

const GO = round(0, 3),
  under = (k) => [UNDERFOOT[k] - 9, 199];
export const JERK = [
  [GO, 978, 208],
  [GO + 0.2, 862, 199],
  [GO + 0.4, ...under('R')],
  [GO + 0.6, ...under('D')],
  [GO + 0.8, ...under('N')],
  [GO + 1.0, ...under('U')],
  [GO + 1.2, ...under('F')],
  [GO + 1.42, 380, 250],
  [GO + 1.8, ...TO],
];

export const TAKES = Object.fromEntries(['R', 'D', 'N', 'U', 'F'].map((k, i) => [k, GO + 0.46 + 0.2 * i]));
export const FACE = { at: [1143, 148], e: 2.45 };
const BACK = [2.06, 1150, 232],
  HAND = 2.6;
const way = (t) => {
  let p = BACK.slice(1);
  for (const [s, x, y] of JERK) {
    const k = E.outs(norm(t, s, s + 0.17));
    if (k <= 0) break;
    p = [lerp(p[0], x, k), lerp(p[1], y, k)];
  }
  return p;
};

const cam = rig([
  [0, { x: 640, y: 360, zoom: 1 }],
  [0.3, { x: 840, y: 240, zoom: 1.42 }, 1.0, 2],
  [BLOW[2], { x: 880, y: 226, zoom: 1.56 }, 0.5, 1],
  [BREATH, { x: 747, y: 300, zoom: 1.2 }, 1.5, 2],
  [3.8, { x: 766, y: 290, zoom: 1.25 }, 1.3, 2],
  [CLICK, { x: 340, y: 288, zoom: 2.3 }, 0.22, 0.6],
  [CLICK + 0.1, { x: 640, y: 372, zoom: 1.06 }, 0.36, 1],
  [INTO - 0.035, { x: 640, y: 372, zoom: 2.25 }, 0.075, 0.85],
]);

const view = (t) => {
  const c = cam(t);
  [...BLOW, CLICK, INTO].forEach((b, i) => {
    if (t > b) {
      const k = kick(t - b, 0.12, 0.16);
      c.zoom *= 1 + 0.004 * Math.abs(k);
      c.y += k * [4, 3, 4, 5, 6][i];
    }
  });
  c.x = clamp(c.x, 640 / c.zoom, 1280 - 640 / c.zoom);
  c.y = clamp(c.y, 360 / c.zoom, 720 - 360 / c.zoom);
  return c;
};
const seen = ([x, y], t) => {
  const c = view(t);
  return [0.5 + ((x - c.x) * c.zoom) / 1280, 0.5 + ((y - c.y) * c.zoom) / 720];
};
const IN = 1 / 2.25;

async function gameWindow(S) {
  const page = S.add({
      html: '<div style="position:relative;width:1280px;height:720px"><div style="position:absolute;left:160px;top:0;width:960px;height:720px;background:#000"></div></div>',
      wrap: false,
      w: 1280,
      h: 720,
      k: 0.5,
      order: 3,
      vis: false,
    }),
    night = S.add({
      html: '<div style="width:1280px;height:720px;background:#000"></div>',
      wrap: false,
      w: 1280,
      h: 720,
      k: 0.1,
      order: 2.5,
      vis: false,
    });
  const soft = S.add({
    html: '<div style="position:relative;width:1200px;height:1000px"><div style="position:absolute;left:120px;top:80px;width:960px;height:766px;box-shadow:0 26px 90px rgba(0,0,0,.75),0 0 3px rgba(0,0,0,.8)"></div></div>',
    wrap: false,
    w: 1200,
    h: 1000,
    k: 0.5,
    x: 40,
    y: -126.5,
    parent: page,
    order: 2.9,
    vis: false,
  });
  const bar = S.add({
    html: `<div style="position:relative;width:960px;height:47px;background:#f3f3f3;border-radius:10px 10px 0 0;font:18px 'Segoe UI','Microsoft YaHei UI',sans-serif;color:#1b1b1b"><svg style="position:absolute;left:15px;top:12px" width="23" height="23" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${HEARTPATH}" fill="#ff0000"/></svg><div style="position:absolute;left:49px;top:0;line-height:46px">FLOWEYTALE</div><svg style="position:absolute;right:0;top:0" width="207" height="47" viewBox="0 0 207 47" fill="none" stroke="#1b1b1b" stroke-width="1.6"><path d="M27 23.500h15M96 16h15v15h-15zM165 16l15 15M180 16l-15 15"/></svg></div>`,
    wrap: false,
    w: 960,
    h: 47,
    k: 2.5,
    x: 160,
    y: -46.5,
    parent: page,
    order: 3.01,
    vis: false,
  });
  const P = await slide(S, { lines: LINES, keep: KEEP, dust: false, parent: page, order: 3.02 }),
    W = written(S, { parent: page, order: 3.05 });
  return (t) => {
    const s = t - OPEN;
    if (s < 0) return;
    const e = spring(s + 0.01, 0.24, 0.55),
      a = E.out(norm(s, 0, 0.05));
    for (const p of [page, soft, bar]) {
      p.vis = true;
      p.a = a;
    }
    Object.assign(page, {
      x: (TO[0] - 640) * (1 - e),
      y: 12 + (TO[1] - 372) * (1 - e),
      px: 640,
      py: 360,
      s: IN * Math.max(0.02, e),
    });
    P.set(t, {
      lamp: lamp(t),
      pieces: WHOLE,
      torn: false,
      eye: look(t),
      T: { crack: 99, breath: 99, echo: 99, last: 99, gone: 99 },
    });
    P.paper.a = a;
    W.show(shown(TYPE, t));
    const n = sstep(t, INTO - 0.05, INTO + 0.12);
    if (n > 0) {
      night.vis = true;
      night.a = n;
      bar.a = a * (1 - n);
    }
  };
}

async function build(S) {
  const P = await steam(S, { order: 1, live: true }),
    M = await mark(S, { ...FACE, ...STROKES, order: 1.015 }),
    Q = his(S, { order: 2.2 }),
    win = await gameWindow(S);
  const ring = S.add({
    frag: 'vec4 draw(vec2 q){ float r = length(q - uSize*.5), w = clamp(uV0.y - abs(r - uV0.x), 0., 1.); return vec4(vec3(.72, .86, 1.)*w*uV0.z, 0.); }',
    w: 90,
    h: 90,
    x: TO[0] - 45,
    y: TO[1] - 45,
    blend: 'add',
    order: 2,
    vis: false,
  });

  const size = (t) =>
      (HAND / Math.pow(cam(t).zoom, 0.6)) *
      (0.12 + 0.88 * spring(t - SNAP + 0.012, 0.22, 0.36)) *
      (1 - 0.16 * nudge(t - CLICK + 0.045, 0.045)),
    first = M.brush(-1),
    end = BACK.slice(1);
  const tip = (t) => {
    if (t < BLOW[1]) {
      const k = E.outs(norm(t, TRY, TRY + 0.17)),
        z = size(t);
      return [0, 1].map((i) => lerp(H0[i] - MIDDLE[i] * z, first[i], k));
    }
    if (t < JERK[0][0]) {
      const a = M.brush(t - BLOW[1], 0.3, 0.1),
        k = E.outs(norm(t, BACK[0], BACK[0] + 0.15));
      return [0, 1].map((i) => lerp(a[i], end[i], k));
    }
    return way(t);
  };
  const STEPS = [SNAP, TRY, ...STROKES.starts.map((x) => BLOW[1] + x), BACK[0], ...JERK.map(([x]) => x), CLICK],
    behind = (x, y) => Math.abs(x - FACE.at[0]) < 122 && Math.abs(y - FACE.at[1] - 10) < 74;

  const turns = [],
    turn = (x, y, n) =>
      (turns[n] ??= (() => {
        const d = Math.hypot(x - FACE.at[0], y - FACE.at[1] - 10);
        if (hash(n + 3) < 0.62) return BLOW[2] + 0.1 + d / 1150;
        const k = JERK.findIndex(([, to]) => to < x + 40);
        return JERK[k < 0 ? JERK.length - 1 : k][0] + 0.06 + 0.12 * hash(n + 40);
      })());
  let run = false;
  return {
    cuts: [...BLOW, CLICK, INTO],
    dom(t, fx) {
      run = t >= CLICK;
      const dim = 1 - 0.12 * sstep(t, BREATH, 4.2) * (run ? 0 : 1),
        s = t - SNAP,
        k = t - CLICK,
        trip = [];
      P.each((x, y, n) => {
        if (behind(x, y)) {
          const u = t - BLOW[1] - 0.12 * hash(n + 9);
          return [0, 0, 0, u < 0 ? 0.415 : u < 0.05 ? 0.9 : 0];
        }
        const u = t - turn(x, y, n);
        return u < 0
          ? [0, 0, 0, 0.415 * dim]
          : [
              1,
              u < 0.16 || (run && frame(t + 0.3 * hash(n), 9, 2)) ? 1 : 0,
              0.95 * dim * (1 + 0.8 * Math.exp(-u / 0.07)),
              0,
            ];
      });
      Object.assign(fx, { bloom: 0.06, vignette: 0.14 + 0.28 * sstep(t, BLOW[1], 4.4) });
      fx.chroma += 0.006 * [...BLOW, CLICK, INTO].reduce((a, b) => a + (t > b ? Math.exp(-(t - b) / 0.07) : 0), 0);
      const wave = (at, u, f, len) => {
        if (u > 0 && u < 0.6)
          trip.push({
            frag: RIPPLE,
            v0: [...seen(at, t), f * Math.exp(-u / 0.18) * Math.min(1, u / 0.02), 0.03 + 1.6 * u],
            v1: [len, 0.35, 0, 0],
          });
      };
      if (s < 0.35)
        trip.push({
          frag: SHAFTS,
          v0: [...seen(H0, t), 0.34 * Math.exp(-s / 0.08), 0.8],
          v1: [0.5, 0.955, 1, s],
          v2: [1, 1, 1, 9],
          v3: [4 / 720, 0, 0, 0],
        });
      wave(H0, s, 0.024, 0.22);
      wave(TO, k, 0.012, 0.16);
      fx.trip = trip;
    },
    pose(t, c, w) {
      Object.assign(c, view(t));
      P.pose(t, { running: run, pop: run ? t - CLICK : t - SNAP });
      M.set(t - BLOW[1]);
      P.hero.v0 = [0, t, 1 + 0.25 * BLOW.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) / 0.22) : 0), 0), 0];
      if (!run) P.go.bri = 1 + 0.18 * sstep(t, 4.2, 4.5);
      P.now.vis = t >= TAKES.F;
      const s = t - SNAP,
        at = tip(t),
        [x0, y0] = tip(t - 0.004),
        l = Math.hypot(at[0] - x0, at[1] - y0),
        m = l > 0.5 ? Math.min(1.1, l / 22) / l : 0,
        since = t - STEPS.findLast((x) => t >= x || x === SNAP);
      alter(
        P.hero.more,
        t,
        TAKES,
        [0, 1].map((i) => at[i] + MIDDLE[i] * size(t)),
      );
      Q.set({
        at,
        s: size(t),
        form: spring(s - 0.05, 0.17, 0.45),
        clock: t,
        heat: 0.3 + 0.6 * Math.exp(-since / 0.09) + 0.5 * Math.exp(-s / 0.2),
        sx: (at[0] - x0) * m,
        sy: (at[1] - y0) * m,
        pull: 3 + 16 * osc(s, 0.26, 0.13) + 5 * nudge(since, 0.05),
        reach: 16 + 10 * Math.exp(-s / 0.3),
      });
      const q = (t - CLICK) / 0.4;
      if (q > 0 && q < 1) {
        ring.vis = true;
        ring.v0 = [4 + 34 * E.out(q), 1.7, 0.8 * (1 - q), 0];
      }
      win(t);
    },
  };
}
export const O2 = [{ id: 'o2', name: '桌面 · 黑洞就是光标', t0: SNAP, t1: FROM, build }];
