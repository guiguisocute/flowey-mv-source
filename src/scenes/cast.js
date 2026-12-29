import { E, lerp, norm, sstep } from '../engine/anim.js';
import { MEETS } from './goback.js';

export const GROUND = 262;
const D = 5.4,
  GOLD = [1, 0.86, 0.52],
  WARM = [1, 0.7, 0.36],
  beat = (t, n, fps) => Math.floor(t * fps) % n,
  hop = (t, at, high, long) => {
    const u = (t - at) / long;
    return u > 0 && u < 1 ? -high * 4 * u * (1 - u) : 0;
  };

function date(t, m) {
  const u = t - m;
  return [
    {
      name: 'pap_cape' + beat(t, 5, 9),
      at: [-258, GROUND + 2 + hop(t, m - 0.42, 26, 0.34)],
      dot: D,
      rim: GOLD,
      edge: 0.9,
      from: [1, -1],
    },
    {
      name: u > 0.1 ? 'fri_down0' : 'fri_left0',
      at: [232, GROUND + 6 + hop(t, m + 0.12, 14, 0.24)],
      dot: D,
      rim: GOLD,
      edge: 0.9,
      from: [-1, -1],
    },
  ];
}

function cooking(t, m) {
  const u = t - m,
    k = 3 + beat(t, 4, 11);
  return [
    {
      name: 'und_noogie' + k,
      at: [-338 + 5 * Math.sin(t * 34) * (u > -0.9 ? 1 : 0), GROUND + 4],
      dot: D,
      rim: WARM,
      edge: 1,
      from: [1, -1],
    },
  ];
}

function shy(t, m) {
  const steps = [m - 0.62, m - 0.12, m + 0.34],
    push = steps.reduce((a, s) => a + 30 * E.outs(norm(t, s, s + 0.2)), 0),
    moving = steps.some((s) => t >= s && t < s + 0.2),
    k = moving ? beat(t, 4, 14) : 0;
  return [
    { name: 'und_left0', at: [250, GROUND + 2], dot: D, rim: GOLD, edge: 0.8, from: [-1, -1] },
    { name: 'alp_right' + k, at: [-272 + push, GROUND + 4], dot: D, rim: GOLD, edge: 0.8, from: [1, -1] },
    {
      name: 'fri_right' + (moving ? beat(t, 2, 12) : 0),
      at: [-402 + push, GROUND + 8],
      dot: D,
      rim: GOLD,
      edge: 0.8,
      from: [1, -1],
    },
  ];
}

const ROW = [
  ['mtt', -508, 2.7, -6],
  ['alp_down0', -396, D, 10],
  ['und_down0', -294, D, 0],
  ['tor_down0', -172, D, -8],
  ['asg_down0', 196, D, -8],
  ['pap_down0', 344, D, 2],
  ['sans', 462, 2.7, 10],
];
function gathered(t, m) {
  const lit = sstep(t, m - 0.2, m + 0.7);
  return ROW.map(([n, x, dot, y], i) => ({
    name: n === 'mtt' ? 'mtt' + beat(t, 2, 5) : n,
    at: [x, GROUND + y + hop(t, m - 0.3 + 0.13 * i, 11, 0.26)],
    dot,
    c: [0.24, 0.105, 0.055],
    lay: lerp(0.86, 0.55, lit),
    rim: GOLD,
    edge: 1,
    from: [x < 0 ? 1 : -1, -1],
  }));
}

export const MEMORIES = [date, cooking, shy, gathered].map((f, i) => ({ at: MEETS[i], cast: (t) => f(t, MEETS[i]) }));
