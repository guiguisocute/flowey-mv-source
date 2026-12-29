import { SIX, E, clamp, lerp, norm, hash } from '../engine/anim.js';
import { DRAWING } from '../ui/friends.js';
import { SH, add, mix3, place, pt, HOME } from './end.js';
import * as U from './union.js';
import { PIC, INKS, past, SILK } from './union_kit.js';
import { nailsAt } from './union_b.js';
import { stood, HEADS, SPIDER, FLEET, ARM, NINE, FIRES } from './union_f.js';

const { CUT, END } = U,
  FAR = 900,
  K = pt(FAR),
  BORN = CUT + 3 * PIC,
  WHITE = [1, 1, 1],
  BLUE = [0.1, 0.42, 1];

const SIXTH = [
    { a: 190, here: 121.4, seat: [320, 634], goes: 56, off: [330, 830] },
    { a: 286, here: 126.1, seat: [774, 573], goes: 16, off: [1400, 300] },
    { a: 254, here: 122.2, seat: [464, 571], goes: 40, off: [-120, -90] },
    { a: 325, here: 125.5, seat: [900, 600], goes: 48, off: [1420, 90] },
    { a: 350, here: 122.9, seat: [974, 633], goes: 24, off: [880, 830] },
    { a: 222, here: 121.8, seat: [389, 600], goes: 32, off: [-160, 330] },
  ],
  ROUND = [238, 150],
  SITS = [8.2, 11.5],
  CALLED = [END + 12];

export const HERE = SIXTH.map((q) => [q.here, Math.cos((q.a * Math.PI) / 180)]).sort((a, b) => a[0] - b[0]);

const placeOf = (k, s) => {
  const q = SIXTH[k],
    e = s - END,
    sway = [5 * Math.sin(0.33 * s + 1.7 * k), 5 * Math.sin(0.47 * s + 2.3 * k)],
    a = ((q.a + 3 * Math.sin(0.21 * s)) * Math.PI) / 180,
    late = 1.7 * (1 - Math.abs(q.seat[0] - HOME[0]) / 334),
    sit = E.io(norm(e, SITS[0] + late, SITS[1] + 0.6 * late)),
    off = norm(e, q.goes - 3.3, q.goes - 1.8),
    back =
      (-22 / Math.hypot(q.off[0] - q.seat[0], q.off[1] - q.seat[1])) *
        Math.sin(Math.PI * clamp(off / 0.45)) *
        (off < 0.45 ? 1 : 0) +
      E.in(off);

  const x = lerp(HOME[0] + ROUND[0] * Math.cos(a), q.seat[0], sit) + sway[0],
    y = lerp(HOME[1] + ROUND[1] * Math.sin(a), q.seat[1], sit) + sway[1] * lerp(1, 0.6, sit);
  return [lerp(x, q.off[0], back), lerp(y, q.off[1], back), off];
};

const PARTS = [
  FIRES.map((p) => [stood(...p), 9, 0]),
  [[stood(SPIDER[0], SPIDER[1], SPIDER[2]), SPIDER[3], 2.35]],
  nailsAt(CUT - 0.01),
  [[stood(ARM[0], ARM[1], ARM[2]), 3.4, 0], ...FLEET.map((p) => [stood(...p), 2.4, 0])],
  NINE.map((p) => [stood(...p), 3.4, 0]),
  HEADS.map(([x, y, far, size]) => [stood(x, y, far), size, -Math.PI / 2]),
];

const SIZE = [2.9, 1.9, 0.72, 1.4, 1.85, 1.2].map((v) => v * K),
  INK = [INKS[0][0], [0.56, 0.14, 1], INKS[2][0], [1, 0.24, 0.8], BLUE, [0.08, 0.7, 1]];

const draw = (D, k, p, to, s, r, white, d) => {
  const one = (name, x, z = 0, m = 1) =>
      D.F.push({ k: name, x: p[0], y: p[1], z: p[2] + z, s: s * m, r, to, ...(white ? { c: WHITE, light: 1 } : x) }),
    c = INK[k];
  if (k === 0) return one('fire' + ((d >> 1) & 1), { m: 'fire', deep: 5, wild: 0.4 });
  if (k === 3) return one('arm', { m: 'neo', light: 0, low: 999, dark: -1, ink: c });
  const name = ['', 'spider', 'spear', '', 'bone', 'blaster'][k];
  one(name, { c, light: 1 }, -1, [1, 1.12, 1.06, 1, 1, 1.09][k]);
  if (white) return;
  if (k === 4) D.F.push({ k: name, x: p[0], y: p[1], z: p[2] + 1, s, r, to, sx: 0.46, sy: 0.8, c: WHITE, light: 1 });
  else if (k === 2)
    D.F.push({ k: name, x: p[0], y: p[1], z: p[2] + 1, s, r, to, sx: 0.42, sy: 0.9, c: WHITE, light: 1 });
  else one(name, { m: k === 1 ? 'sweet' : 'bone', low: 999, dark: -1, ink: c });
};

export const lights = (D, s, d, view) => {
  if (s < BORN - 1e-6 || s > END + 56) return;
  const v0 = past(s, BORN),
    call = CALLED.findLast((z) => s >= z - 1e-6),
    beat = call ? Math.exp(-past(s, call) / 0.09) : 0,
    half = (0.5 * SH) / SIX,
    A = view(s - half),
    B = view(s + half);
  SIXTH.forEach((q, k) => {
    const [, , off] = placeOf(k, s);
    if (off >= 1) return;
    const [x0, y0] = placeOf(k, s - half),
      [x1, y1] = placeOf(k, s + half),
      at = place(A, x0, y0, FAR),
      go = U.less(place(B, x1, y1, FAR), at),
      n = PARTS[k].length,
      there = s >= q.here,
      pop = there ? Math.exp(-past(s, q.here) / 0.09) : 0,
      white = v0 < 2 * DRAWING || (there && past(s, q.here) < DRAWING) || (call && past(s, call) < DRAWING),
      size = SIZE[k] * (1 + 0.45 * pop + 0.3 * beat) * (1 + 0.05 * Math.sin(0.9 * s + k));
    PARTS[k].forEach((from, j) => {
      const u = norm(s, BORN + 0.12 + 0.06 * j, q.here - 0.1 * j),
        e = E.io(u);
      if (u >= 1 && j > 0) return;
      if (k === 2 && !there) {
        const long = 82 * SIZE[2],
          tip = add(at, [0, -long / 2, 0]),
          end = add(at, [0, long / 2, 0]);
        D.S.push({
          tip: mix3(from.tip, tip, e),
          end: mix3(from.end, end, E.io(clamp(u * 1.25))),
          s: lerp(2.9, SIZE[2], e),
          white: white ? 1 : 0,
        });
        return;
      }
      if (k === 2) return draw(D, k, at, [...go, 0], size, Math.PI + 0.08 * Math.sin(0.4 * s), white, d);
      const w = Math.sin(Math.PI * e),
        bow =
          n > 1 ? [0.3, 1, 0].map((v) => v * 90 * w * (j % 2 ? 1 : -1) - (v === 1 ? 40 * w : 0)) : [120 * w, 30 * w, 0];
      draw(
        D,
        k,
        add(mix3(from[0], at, e), bow),
        there ? [...go, 0] : undefined,
        lerp(from[1], size, e ** 0.7),
        lerp(from[2], 0.1 * Math.sin(0.5 * s + k), e),
        white,
        d,
      );
    });

    if (k === 1 && s < BORN + 1.5) {
      const u = E.io(norm(s, BORN, BORN + 1.5)),
        a = PARTS[1][0][0];
      for (let i = 0; i < 9; i++) {
        const w = ((i * 40 + 12) * Math.PI) / 180,
          r = 560 * (1 - u);
        D.L.push({
          a,
          b: add(a, [r * Math.cos(w), r * Math.sin(w), 0]),
          w: 3,
          fine: 1.6,
          c: v0 < 2 * DRAWING ? WHITE : SILK,
          lit: 1.3,
          seed: 400 + i,
        });
      }
    }

    if (there)
      for (let i = 0; i < 4; i++) {
        const h = (m) => hash(k * 9.1 + i * 3.7 + m),
          u = (s * (0.1 + 0.05 * h(1)) + h(2)) % 1,
          w = add(at, [44 * (h(3) - 0.5) * K, (-8 - 44 * u) * K, -6]);
        D.F.push({
          k: 'dot',
          x: w[0],
          y: w[1],
          z: w[2],
          s: (u < 0.5 ? 4 : 2.4) * K,
          c: i ? INK[k] : WHITE,
          to: [...go, 0],
        });
      }
  });
};
