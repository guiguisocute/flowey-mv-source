import { SIX, E, clamp, lerp, norm, hash } from '../engine/anim.js';

export const DIE = [301.5, 301.5, 301.5, 304.3, 307.1];

export const LETS = 306.4,
  FIRST = 308.4,
  MANY = 24,
  EVERY = 1 / 30,
  WHOLE = FIRST + (MANY * EVERY) / SIX,
  SHUTS = 330,
  BLOWN = 340;

export const LAUGHS = 322.4,
  STROKES = [
    [0.084, 0.6],
    [0.266, 0.9],
    [0.586, 1],
    [0.888, 1.1],
    [1.074, 1.1],
    [1.191, 1],
  ].map(([v, k]) => [LAUGHS + v / SIX, k]);

export const WIDE = [72, 104, 44],
  DOT = 33 / 14;

export const CUT = [628, 530];

export const BEATS = [309.2, 315.2, 320.8, 325.8, 330.2, 334.0, 337.4],
  beaten = (s) =>
    BEATS.reduce((a, q) => {
      const v = (s - q) * SIX;
      return v < 0 || v > 0.5
        ? a
        : a + Math.sin(Math.PI * clamp(v / 0.09)) + 0.6 * Math.sin(Math.PI * clamp((v - 0.16) / 0.1));
    }, 0);

export const radius = (s) =>
  s < SHUTS
    ? lerp(WIDE[0], WIDE[1], E.io(norm(s, WHOLE - 0.6, SHUTS)))
    : lerp(WIDE[1], WIDE[2], norm(s, SHUTS, BLOWN) ** 2.2);
const sprung = (v) => (v < 0.07 ? 0.5 + 0.72 * Math.sin((clamp(v / 0.07) * Math.PI) / 1.42) : 1),
  RAD = Math.PI / 180;

export const pellet = (i, s, c) => {
  const born = FIRST + (i * EVERY) / SIX;
  if (s < born) return null;
  const q = Math.min(s, BLOWN),
    shut = norm(q, SHUTS, BLOWN),
    a = (96 + (360 * i) / MANY) * RAD + 0.55 * shut ** 2.2,
    r = radius(q),
    at = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)],
    turn = 14 * (q - FIRST) * SIX + 3.2 * shut * shut - 0.05 * i;
  if (s < BLOWN) return [...at, turn, sprung((s - born) * SIX), 0];

  const v = (s - BLOWN) * SIX,
    h = (k) => hash(i * 7.31 + k * 1.93 + 11),
    from = [lerp(CUT[0], c[0], 0.45), lerp(CUT[1], c[1], 0.45)],
    d = [at[0] - from[0], at[1] - from[1]],
    l = Math.hypot(...d),
    near = Math.exp(-Math.hypot(at[0] - CUT[0], at[1] - CUT[1]) / 70),
    fast = (620 + 700 * h(1)) * (0.75 + 0.9 * near),
    far = fast * 0.75 * (1 - Math.exp(-v / 0.75)),
    b = Math.atan2(d[1] / l, d[0] / l) + 0.5 * (h(2) - 0.5);
  return [
    at[0] + far * Math.cos(b),
    at[1] + far * Math.sin(b) + 760 * v * v,
    turn + (h(3) < 0.5 ? -1 : 1) * (9 + 16 * h(4)) * v,
    1 + 1.7 * h(5) ** 2 * v,
    v < 0.034 ? 1 : 0,
  ];
};
