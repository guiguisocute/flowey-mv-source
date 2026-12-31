import { loadImage } from '../engine/images.js';
const MID = [51.5, 29.5],
  WIDE = 1.284;

const PART = [
    [36, 39, 42, 8],
    [57, 63, 42, 13],
    [0, 99, 99, 0],
  ],
  LINE = [12, 79];

const far = (u) => 1 - Math.pow(1 - u, 1.7),
  soon = (k) => 1 - Math.pow(1 - k, 1 / 1.7),
  unit = (x) => Math.max(0, Math.min(1, x));

let cells = null;
async function drawing() {
  if (!cells) {
    const im = await loadImage('assets/giant/screens.png');
    const cv = document.createElement('canvas');
    cv.width = 100;
    cv.height = 106;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, -800, -318);
    cells = Uint8Array.from(
      { length: 10600 },
      ((px) => (_, i) => (px[i * 4] < 128 ? 1 : 0))(g.getImageData(0, 0, 100, 106).data),
    );
  }
  return cells;
}

export async function smile({ w, h, k, at, e, starts, lasts }) {
  const C = await drawing(),
    ink = (c, r) => c >= 0 && r >= 0 && c < 100 && r < 106 && C[r * 100 + c] === 1,
    spot = (c, r) => [at[0] + (c - MID[0]) * WIDE * e, at[1] + (r - MID[1]) * e];
  const part = (c, r) => PART.findIndex(([a, b, l]) => c >= a && c <= b && r <= l),
    time = (c, r) => {
      const n = part(c, r),
        [, , last, top] = PART[n],
        v = n < 2 ? (r - top) / (last - top) : (c - LINE[0]) / LINE[1];
      return starts[n] + lasts[n] * soon(unit(v));
    };
  const line = Array.from({ length: LINE[1] + 1 }, (_, i) => {
    let n = 0,
      y = 0;
    for (let r = 0; r < 106; r++)
      if (ink(LINE[0] + i, r) && part(LINE[0] + i, r) === 2) {
        n++;
        y += r;
      }
    return n ? y / n : null;
  });
  for (let i = 1; i < line.length; i++) line[i] ??= line[i - 1];
  const when = new Float32Array(w * h).fill(-1),
    near = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = Math.floor(((x + 0.5) * k - at[0]) / (WIDE * e) + MID[0] + 0.5),
        r = Math.floor(((y + 0.5) * k - at[1]) / e + MID[1] + 0.5);
      if (ink(c, r)) {
        when[y * w + x] = time(c, r);
        near[y * w + x] = y * w + x;
      }
    }

  const off = (i, j) => ((i % w) - (j % w)) ** 2 + (Math.floor(i / w) - Math.floor(j / w)) ** 2,
    ask = (x, y, l) => {
      const i = y * w + x;
      for (const [a, b] of l)
        if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) {
          const j = near[(y + b) * w + x + a];
          if (j >= 0 && (near[i] < 0 || off(i, j) < off(i, near[i]))) near[i] = j;
        }
    };
  for (let n = 0; n < 2; n++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++)
        ask(x, y, [
          [-1, 0],
          [-1, -1],
          [0, -1],
          [1, -1],
        ]);
      for (let x = w - 1; x >= 0; x--) ask(x, y, [[1, 0]]);
    }
    for (let y = h - 1; y >= 0; y--) {
      for (let x = w - 1; x >= 0; x--)
        ask(x, y, [
          [1, 0],
          [1, 1],
          [0, 1],
          [-1, 1],
        ]);
      for (let x = 0; x < w; x++) ask(x, y, [[-1, 0]]);
    }
  }
  const along = (u) => {
    const i = Math.max(0, Math.min(line.length - 1.001, u * (line.length - 1))),
      n = Math.floor(i);
    return line[n] + (line[n + 1] - line[n]) * (i - n);
  };
  return {
    when,
    near,
    brush(s, lead = 0.05, hurry = lead) {
      const v = far(unit((s - starts[2]) / lasts[2])),
        P = [
          [spot(38, 8), spot(38, 42)],
          [spot(61, 13), spot(59.5, 42)],
          [spot(LINE[0], line[0]), spot(LINE[0] + LINE[1] * v, along(v))],
        ],
        n = starts.findLastIndex((x) => s >= x);
      if (n < 0) return P[0][0];
      const [a, b] = P[n],
        q = n < 2 ? far(unit((s - starts[n]) / lasts[n])) : 1,
        go = n < 2 ? Math.max(starts[n] + lasts[n], starts[n + 1] - lead) : 0,
        to = n < 2 ? unit((s - go) / Math.min(hurry, starts[n + 1] - go)) : 0;
      return b.map((x, i) => {
        const y = a[i] + (x - a[i]) * q;
        return to ? y + (P[n + 1][0][i] - y) * to * to * (3 - 2 * to) : y;
      });
    },
  };
}
