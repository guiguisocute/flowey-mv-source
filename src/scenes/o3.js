import { lerp, sstep, hash, spring, kick, rig, round } from '../engine/anim.js';
import { slide, K, SIDE, TEXT, GAP, LEAD } from '../ui/slide.js';
import { text, typing, shown, over, frame } from '../ui/pix.js';
import { osc } from '../ui/rubber.js';
import { SHAFTS } from '../ui/light.js';

export const OPEN = 5.06,
  INTO = round(1, 1),
  FROM = 5.96,
  CRACK = round(1, 2),
  BREATH = round(1, 3),
  OFF = round(2);
export const LINES = ['有一天，他们全部', '消失得无影无踪。'],
  KEEP = 3,
  TYPE = typing(LINES.join(''), 5.2, 0.068).map((x, i) => x + (i > 3 ? 0.12 : 0)),
  EN = ['One day, they all', 'disappeared', 'without a trace.'],
  SHOWS = [
    ['One day, ', 0, 4],
    ['they all', 4, 8],
    ['disappeared', 8, 11],
    ['without a trace.', 11, 16],
  ].flatMap(([l, a, b]) => over(l, TYPE.slice(a, b), TYPE[b]));

export const LAST = 7.86,
  GONE = 8.1,
  UP = [7.72, 7.82, 7.9, 7.98, 8.06, 8.13],
  MENU = [8.36, 8.48, 8.6],
  SWELL = [8.98, 9.08, 9.17, 9.25, 9.33, 9.4, 9.47, 9.54],
  CHOSEN = round(1, 5.5);
const T = { crack: CRACK, breath: BREATH, echo: CRACK + 0.09, last: LAST, gone: GONE + 0.02 };

export const lamp = (t) => {
  const j = Math.floor(t * 10);
  return [
    100 + 16 * Math.sin(t * 1.3),
    46 + 6 * Math.sin(t * 2.1 + 1),
    1.16 * (1 - 0.07 * hash(j) - (hash(j + 40) > 0.9 ? 0.12 : 0)),
    92,
  ];
};

export const look = (t) => (t < 6.02 ? [4, 0] : t < 6.1 ? [2, 1] : [0, 2]);

export const written = (S, o) =>
  text(S, EN, { x: SIDE + TEXT[0] * K, y: TEXT[1] * K, k: K, gap: GAP, lead: LEAD, order: 3, ...o });
export const WHOLE = [
  [0, 0, 0, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 1],
  [0, 0, 0, 1],
];
const TORN = [
  [-5, -3, -0.03, 0.93],
  [6, -4, 0.027, 1.03],
  [-7, 4, 0.021, 1.05],
  [5, 6, -0.033, 0.9],
];

const cam = rig([
  [FROM, { x: 640, y: 360, zoom: 1 }],
  [CRACK, { x: 640, y: 338, zoom: 1.07 }, 0.24, 0.7],
  [BREATH, { x: 640, y: 330, zoom: 1.24 }, 1.3, 2],
  [8.2, { x: 640, y: 352, zoom: 1.06 }, 0.5, 1],
  [9.0, { x: 640, y: 330, zoom: 1.18 }, 0.9, 2],
  [9.5, { x: 640, y: 292, zoom: 1.75 }, 0.24, 1],
]);

async function build(S) {
  const P = await slide(S, { lines: EN }),
    W = written(S),
    at = (s, x, y, color, extra) =>
      text(S, [s], { x: SIDE + x * K, y: y * K, k: K, gap: GAP, color, order: 3, ...extra }),
    white = [1, 1, 1],
    menu = [
      [at('Flowey', 68, 160, white), at('LV 9999', 134, 160, white), at('9999:99', 203, 160, white)],
      [at('My World', 68, 178, white), at('TOKEN: ∞', 187, 178, white)],
      [at('Continue', 84, 203, white), at('Restart', 174, 203, white)],
    ],
    go = at('Continue', 84, 203, [1, 1, 0]);
  let face = 0,
    shake = 0,
    sq = 1;
  return {
    cuts: [CRACK, OFF],
    dom(t, fx) {
      face =
        t < UP[0]
          ? -1
          : t < UP[5]
            ? UP.findLastIndex((x) => t >= x)
            : t < SWELL[0]
              ? t > 8.3 && t < 8.96
                ? 5 + frame(t, 5, 2)
                : 5
              : 7 + SWELL.findLastIndex((x) => t >= x);
      shake = Math.floor(t * 9);
      if (face >= 0)
        sq =
          1 +
          (face < 5 ? 0.1 : 0.16) *
            osc(t - (face < 5 ? UP[face] : face < 7 ? UP[5] : SWELL[face - 7]) + 0.001, 0.24, 0.12);
      Object.assign(fx, { bloom: 0.1, vignette: 0.16 + 0.1 * sstep(t, BREATH, 8.2) });
      fx.chroma += 0.01 * Math.exp(-Math.max(0, t - CRACK) / 0.09) * (t > CRACK ? 1 : 0);
      if (t > CRACK && t < OFF)
        fx.trip = [
          {
            frag: SHAFTS,
            v0: [0.5, 0.36, (0.05 + 0.05 * sstep(t, BREATH, 8)) * (1 - 0.8 * sstep(t, 8.25, 8.4)), 0.7],
            v1: [0.3, 0.955, 0.9, t],
            v2: [1, 1, 1, 9],
            v3: [4 / 720, 0, 0, 0],
          },
        ];
    },
    pose(t, c, w) {
      Object.assign(c, cam(t));
      const dark = t >= OFF,
        s = t - CRACK;
      if (s > 0) {
        c.y += 13 * kick(s, 0.13, 0.16);
        c.roll += 0.7 * kick(s, 0.17, 0.18);
      }
      const open = s > 0 ? 1.3 * spring(s, 0.14, 0.4) - 0.3 * sstep(s, 0.1, 0.4) + 0.35 * sstep(t, UP[0], UP[5]) : 0,
        pieces =
          s > 0
            ? TORN.map((p, i) => {
                const j = shake * 7 + i * 13,
                  q = 0.45 * sstep(t, BREATH, BREATH + 0.3);
                return [
                  p[0] * open + (hash(j) - 0.5) * q * 2,
                  p[1] * open + (hash(j + 3) - 0.5) * q * 2,
                  p[2] * open + (hash(j + 5) - 0.5) * 0.008 * q,
                  lerp(1, p[3], Math.min(1, open)),
                ];
              })
            : WHOLE;
      const L = lamp(t);
      let me = null,
        shadow = null;
      if (face >= 0 && !dark) {
        me = { n: face, k: 6, sy: sq, sx: 1 / Math.sqrt(sq), light: 1.05 };
        if (face >= 3) {
          const g = spring(t - UP[4], 0.75, 0.6);
          shadow = {
            n: 14,
            at: [100, 102],
            k: lerp(1.0, 2.62, g),
            much: 0.95 * sstep(t, UP[3], UP[5] + 0.1),
            lean: 51 * g + 3 * Math.sin(t * 1.7),
          };
        }
      }
      P.set(t, { lamp: L, pieces, torn: s > 0, eye: look(t), shadow, who: me, T });
      if (dark) {
        P.paper.vis = P.fall.vis = false;
        P.set(t, { lamp: L, pieces, torn: true, who: { n: 14, k: 6, light: 0.42 * Math.exp(-(t - OFF) / 0.075) }, T });
        P.paper.vis = P.fall.vis = false;
      }
      if (s <= 0) W.show(shown(SHOWS, t));
      menu.forEach((row, i) => {
        const q = t - MENU[i];
        if (q < 0 || dark) return;
        const dx = q < 0.05 ? -9 : q < 0.1 ? 3 : 0;
        row.forEach((x, k) => {
          if (i === 2 && k === 0 && t >= CHOSEN) return;
          x.show(99, { dx });
        });
      });
      if (t >= CHOSEN && !dark) go.show(99, { dx: 3 * osc(t - CHOSEN, 0.12, 0.06) });
    },
  };
}
export const O3 = [{ id: 'o3', name: '重启 · 无影无踪', t0: FROM, t1: OFF + 0.2, build }];
