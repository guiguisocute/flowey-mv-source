import { glyph } from './pix.js';

export function readout(S, paint, W = 230, H = 178) {
  const px = new Uint8Array(W * H * 4);
  for (let i = 3; i < px.length; i += 4) px[i] = 255;
  const lin = (c) => c.map((v) => Math.round(255 * v ** 2.2)),
    dot = (x, y, c) => {
      if (x >= 0 && y >= 0 && x < W && y < H) px.set(c, ((H - 1 - y) * W + x) * 4);
    },
    box = (x, y, w, h, c) => {
      const l = lin(c);
      for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) dot(i, j, l);
    };
  const wide = (str) => [...str].reduce((a, ch) => a + ((glyph(ch) || { w: 8 }).w >= 16 ? 17 : 9), -1);
  paint({
    W,
    H,
    box,
    wide,
    text(str, x, y, k, c) {
      let X = x ?? Math.round((W - wide(str) * k) / 2);
      for (const ch of str) {
        const g = glyph(ch);
        if (g)
          g.rows.forEach((r, j) => {
            for (let i = 0; i < 16; i++)
              if (r & (1 << (15 - i))) box(X + (i + (g.w < 16 ? g.x : 0)) * k, y + (j + g.y) * k, k, k, c);
          });
        X += ((g || { w: 8 }).w >= 16 ? 17 : 9) * k;
      }
    },
  });
  return S.data(W, H, px);
}
