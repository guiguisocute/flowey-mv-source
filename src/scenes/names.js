import { sstep } from '../engine/anim.js';
import { line, sprite } from '../ui/pix.js';
import * as G from './ending.js';

export const ROLES = [
  ['Original game', 'UNDERTALE', 'Toby Fox'],
  ['Original music', 'Toby Fox "Your Best Nightmare", "Finale"'],
  ['Remix', 'DM DOKURO "g a r d e n"'],
  ['Director', 'guiguisocute'],
  ['Script', 'guiguisocute', 'Claude Opus 5.6', 'Gemini 4 Neon'],
  ['Visuals, camera, code', 'Claude Opus 5.6'],
  ['Sound effects', 'UNDERTALE', 'Claude Opus 5.6'],
  ['Music analysis, listening', 'GPT-6.3 Astra', 'Gemini 4 Neon'],
  ['Art assets', 'UNDERTALE', 'Nano Banana 3', 'Codex'],
];
const BIG = 6,
  K = 2,
  PITCH = 48,
  MIDDLE = 452,
  BESIDE = 22,
  APART = 14,
  GREY = [0.541, 0.561, 0.604],
  PALE = [0.933, 0.941, 0.957];

async function build(S) {
  const over = (p) => {
      p.over = true;
      return p;
    },
    before = G.WORD.map((_, i) => G.WORD.slice(0, i).join(' ').length + (i && i < 3 ? 1 : 0)),
    all = before.at(-1) + 3,
    word = G.WORD.map((s, i) =>
      over(
        sprite(S, line(S, s).tex, {
          k: BIG,
          order: 10,
          vis: false,
          x: 640 + (before[i] - all / 2) * 8 * BIG,
          y: 360 - 9.5 * BIG,
        }),
      ),
    );
  const top = 360 - (PITCH * ROLES.length) / 2 + (PITCH - 16 * K) / 2,
    rows = ROLES.map(([what, ...who], i) => {
      const y = top + i * PITCH,
        a = line(S, what, 0),
        P = [over(sprite(S, a.tex, { k: K, order: 10, vis: false, x: MIDDLE - a.w * K, y, v1: [...GREY, 1] }))];
      let x = MIDDLE + BESIDE * K;
      for (const n of who) {
        const l = line(S, n, 0);
        P.push(over(sprite(S, l.tex, { k: K, order: 10, vis: false, x, y, v1: [...PALE, 1] })));
        x += (l.w + APART) * K;
      }
      return P;
    });
  return {
    cuts: G.LETTERS,
    dom(t, fx) {
      Object.assign(fx, { bloom: 0, vignette: 0, chroma: 0, grain: 0, shutter: 0 });
    },
    pose(t, c, w) {
      Object.assign(c, { x: 640, y: 360, zoom: 1 });
      w.bg = [0, 0, 0, 1];
      word.forEach((p, i) => {
        p.vis = t >= G.LETTERS[i] && t < G.GONE + 0.4;
        p.a = 1 - sstep(t, G.GONE, G.GONE + 0.4);
      });
      rows.forEach((P, i) => {
        const a = sstep(t, G.NAMES + 0.07 * i, G.NAMES + 0.07 * i + 0.45) * (1 - sstep(t, G.OUT, G.OUT + 0.7));
        for (const p of P) {
          p.vis = a > 0;
          p.a = a;
        }
      });
    },
  };
}
export const NAMED = [{ id: 'names', name: '未完待续 · 名单', t0: G.BLACK, t1: G.END, build }];
