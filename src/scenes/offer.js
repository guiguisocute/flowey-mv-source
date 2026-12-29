import { E, clamp, lerp, norm, sstep, nudge } from '../engine/anim.js';
import { when, END as FADED } from './drift.js';

export const START = when(FADED),
  GLOWS = [490.3, 492.7],
  ASKS = 494.1;

export const MERCIES = [500.2, 504.6, 508.4, 509.35, 510.3, 511.25],
  HUSH = 512.2,
  CLEARS = 516.3;

export const WIDE = [345, 62],
  BOX = [294, 33],
  FLOOR = 673.5,
  HIGH = 28,
  CELL = [110, 42],
  KB = 1.2,
  HALF = [(CELL[0] * KB) / 2, (CELL[1] * KB) / 2];
const MIDDLE = 640,
  IN = 61;
export const FIGHT = MIDDLE - WIDE[0] + IN + HALF[0],
  SPARE = MIDDLE + WIDE[0] - IN - HALF[0],
  EDGE = FIGHT + HALF[0] + 6,
  SLOT = SPARE - HALF[0] + 20.4,
  DRAWN = 386;
const FLAT = [516.9, 518.1];
export function box(t) {
  const k = E.soft(norm(t, ...FLAT)),
    w = E.soft(norm(t, ASKS, ASKS + 0.5)),
    h = E.soft(norm(t, ASKS + 0.22, ASKS + 0.72)),
    H = lerp(WIDE[1], BOX[1], k);
  return {
    x: MIDDLE,
    y: FLOOR - H,
    w: lerp(WIDE[0], BOX[0], k) * lerp(0.02, 1, w),
    h: H * lerp(0.035, 1, h),
    k,
    there: t >= ASKS,
  };
}

export const SPEED = 210,
  GOES = [
    [495.6, EDGE],
    [497.9, SLOT],
    [516.9, DRAWN],
  ];
export const walk = (t) => {
  let x = MIDDLE;
  for (const [t0, to] of GOES) {
    if (t < t0) break;
    x += Math.sign(to - x) * Math.min(Math.abs(to - x), (t - t0) * SPEED);
  }
  return x;
};

export const NEAR = [
    GOES[0][0] + (MIDDLE - FIGHT - HALF[0] - HIGH / 2) / SPEED,
    GOES[1][0] + (FIGHT + HALF[0] + HIGH / 2 - EDGE) / SPEED,
  ],
  CHOSEN = GOES[1][0] + (SPARE - HALF[0] - HIGH / 2 - EDGE) / SPEED,
  ARRIVES = GOES[2][0] + (SLOT - DRAWN) / SPEED;

const DIES = [
  [0, 0.4],
  [0.07, 0.85],
  [0.15, 0.24],
  [0.24, 0.6],
  [0.34, 0.36],
  [0.55, 0.24],
  [0.8, 0.14],
  [1.1, 0.06],
  [1.4, 0],
];
export function fight(t) {
  const u = t - MERCIES[0] - 0.1,
    a = u < 0 ? sstep(t, ASKS + 0.45, ASKS + 0.8) : DIES.findLast((q) => u >= q[0])[1];
  return { on: t >= NEAR[0] && t < NEAR[1], a };
}
export const spare = (t) => ({
  on: t >= CHOSEN,
  a: sstep(t, ASKS + 0.45, ASKS + 0.8) * (1 - sstep(t, CLEARS, CLEARS + 0.5)),
});
export const press = (t) => MERCIES.reduce((a, n) => Math.max(a, nudge(t - n + 0.05, 0.05)), 0),
  lights = (t) => MERCIES.reduce((a, n) => Math.max(a, t >= n ? Math.exp(-(t - n) / 0.24) : 0), 0);

export const turn = (t) =>
  clamp(
    1 -
      0.55 * sstep(t, MERCIES[0] + 0.45, MERCIES[0] + 1.0) * (1 - sstep(t, MERCIES[1] - 0.6, MERCIES[1] - 0.1)) -
      0.55 * sstep(t, MERCIES[1] + 0.4, MERCIES[1] + 0.9) * (1 - sstep(t, MERCIES[2] - 0.6, MERCIES[2] - 0.1)) -
      0.62 * sstep(t, HUSH, HUSH + 0.8) * (1 - sstep(t, CLEARS, CLEARS + 1.2)),
  );
