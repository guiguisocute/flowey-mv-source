import { HALL, sprite } from './pix.js';
import { HOME } from '../data/home.js';

const X = 58,
  Y = 50,
  K = 2,
  INK = [0.1, 0.09, 0.1];
export async function deck(S, { order = 61 } = {}) {
  const [sheet, digits] = await Promise.all([
      S.image('assets/calm/home.png', true),
      S.image(HALL + 'digits.png', true),
    ]),
    over = (p) => {
      p.over = true;
      return p;
    };
  const sign = over(sprite(S, sheet, { rect: HOME.rew.slice(0, 4), k: K, order, vis: false, x: X, y: Y })),
    nums = Array.from({ length: 4 }, () => over(sprite(S, digits, { rect: [0, 0, 8, 10], k: K, order, vis: false }))),
    dots = [0, 1].map(() =>
      over(S.add({ frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }', w: 4, h: 4, order, vis: false })),
    );

  return {
    show(secs, white = 0, lit = true) {
      const on = secs !== null,
        s = Math.max(0, secs || 0),
        m = Math.floor(s / 60),
        r = Math.floor(s % 60),
        lay = [...INK, white];
      sign.vis = on && lit;
      sign.v1 = lay;
      [Math.floor(m / 10), m % 10, Math.floor(r / 10), r % 10].forEach((n, i) => {
        const p = nums[i];
        p.vis = on;
        p.v0 = [n * 8, 0, 8, 10];
        p.v1 = lay;
        p.x = X + 128 + 20 * i + (i > 1 ? 14 : 0);
        p.y = Y + 9;
      });
      dots.forEach((p, i) => {
        p.vis = on;
        p.v0 = [...INK.map((c) => 1 + (c - 1) * white), 0];
        p.x = X + 170;
        p.y = Y + 14 + 9 * i;
      });
    },
  };
}
