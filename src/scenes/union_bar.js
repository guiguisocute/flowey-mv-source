import { SIX, E, norm, clamp } from '../engine/anim.js';
import { LOW, place, pt } from './end.js';
import * as U from './union.js';
import { INKS, PIC, past } from './union_kit.js';

const { PETALS, CUT } = U,
  FAR = 1000;

export const OPENS = [86, 88.2],
  SHUTS = [CUT + 1.6, CUT + 3.4];

const RUN = 7,
  OWN = 10.5,
  SIDE = [-1, 1, -1, 1, 1, -1];

export const SLIDES = [
  ...PETALS.map(([, when, who]) => ({ when, who, side: SIDE[who], run: RUN })),
  { when: CUT, who: 7, side: -1, run: OWN },
];

export const struck = (k, s) => {
  const q = SLIDES.find((b) => b.who === k);
  return s < q.when ? 0 : Math.exp(-past(s, q.when) / 0.13);
};

export const panel = (s, l) => {
  if (s < OPENS[0] || s >= SHUTS[1]) return null;
  const open = E.outs(norm(s, ...OPENS)),
    gone = norm(s, ...SHUTS),
    hit = SLIDES.reduce((a, b) => (s >= b.when ? Math.max(a, Math.exp(-past(s, b.when) / 0.06)) : a), 0);
  const bars = SLIDES.flatMap((b) => {
    const from = b.when - b.run,
      v = past(s, b.when),
      own = b.who === 7,
      c = own ? [1, 1, 1] : INKS[b.who][0];
    if (s < from || s < OPENS[1] - 0.2) return [];
    if (v < -1e-6) return [{ u: (b.side * (b.when - s)) / b.run, c }];

    const f = Math.floor((s - b.when) / PIC + 1e-3);
    if (own) return [{ u: 0, c, turned: f >= 3 && Math.floor(f / 3) % 2 === 1, a: 1 - gone }];
    const T = 1.7 * SIX,
      w = clamp(v / T);
    return w >= 1
      ? []
      : [{ u: 0, c, white: f < 2 ? 1 : 0, sx: 1 + 1.6 * E.out(w), sy: 1 + 0.42 * E.out(w), a: 1 - w * w }];
  });
  return {
    at: place(l, LOW[0], LOW[1], FAR),
    s: 1.4 * pt(FAR) * (1 + 0.035 * hit),
    open,
    thin: 1 - E.in(gone),
    a: 1 - gone,
    bars,
  };
};
