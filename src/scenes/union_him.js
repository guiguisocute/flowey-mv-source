import { clamp, lerp, norm, hash, kick } from '../engine/anim.js';
import { where } from '../ui/lone.js';
import { SIXES } from '../ui/rush.js';
import * as LAST from './f2c.js';
import { mix3 } from './end.js';
import * as U from './union.js';
import { INKS, past } from './union_kit.js';

const { HITS, BOX, FIRST, BREAKS, NET, PINS, SHUT, LIT, VOLLEY, ENDS, BLOWS, ALL, HUSH, CUT } = U;

export const LANDS = HITS.map((h) => {
  const o = U.setAt(h.z),
    p = where(o, [6, 0, 26]),
    k = BLOWS.some((b) => b.z === h.z) ? 0.5 : 1;
  return [p[0] - 146 * k * h.w[0], p[1] - 116 * k * h.w[1], p[2] + 12];
});
export const hitAt = (s) => HITS.findLastIndex((h) => s >= h.z - 1e-6);

export const quick = (s) => s >= BLOWS[0].z && s < 85.5;

export const behind = (s) => {
  const v = U.speed(s),
    left = 1 - norm(s, NET + 1, 40) * 0.55,
    end = 1 - norm(s, 56, ENDS),
    far = norm(s, 86, ALL) * (1 - norm(s, HUSH - 0.4, HUSH));
  return {
    l: U.L0,
    at: U.point(s),
    run: 1.6 * U.flown(s),
    drift: 0.05 * U.flown(s) + 0.02 * s,
    turn: 0.055 * s + 0.02 * U.flown(s),
    lines: clamp(0.21 * Math.abs(v), 0, 0.62) * end,
    storm: 0.92 * left * end + 0.7 * far,
    bri: 0.62 * left * end + 0.2 * far,
    white: 0.6,
    core: 62,
    long: clamp(0.25 + 0.14 * Math.abs(v), 0, 0.8),
  };
};

export const light = (s, t, o) => {
  const T = where(o, [0, 0, 0]),
    open = norm(s, BREAKS, BREAKS + 1),
    end = norm(s, CUT, CUT + 6),
    i = hitAt(s),
    h = HITS[i],
    v = h ? Math.max(0, past(s, h.z)) : 9,
    inks = h ? INKS[h.who < 0 ? 6 : h.who][0] : [1, 1, 1],
    own = h ? h.hard * (5.5 * Math.exp(-v / 0.09) + 1.1 * Math.exp(-v / 0.6)) : 0,
    a = s * 0.21,
    q = LAST.resting(T);
  const burns = norm(s, LIT, LIT + 1.5) * (1 - norm(s, 48, 50)),
    hue = burns > 0.5 ? INKS[[0, 1, 4][Math.floor(s / 2) % 3]][0] : SIXES[Math.floor(s / 3) % 6],
    both = norm(s, VOLLEY, VOLLEY + 0.3) * (1 - norm(s, ENDS - 0.3, ENDS)),
    dark = quick(s) || s >= ALL ? 0.35 : 1;
  return {
    lamp: [T[0], T[1] + 18, T[2] + 380, 1.2 * (0.9 + 0.2 * hash(Math.floor(t * 22))) * 0.45],
    colour: [0.86, 0.94, 1],
    reach: 660,
    depth: 1 / lerp(1 / 1280, 1 / 90000, norm(s, 0, 4)),
    all: lerp(0.055, 0.1, open * (1 - 0.6 * end)),
    front: [
      [
        ...mix3(q[0].slice(0, 3), [T[0] - 170, T[1] - 300, T[2] + 700], norm(s, 0, 3)),
        q[0][3] * lerp(1, 1.3, open) * (1 - 0.45 * end),
        q[0][4],
        900,
      ],
      [
        ...mix3(q[1].slice(0, 3), [T[0] + 340 * Math.cos(a), T[1] + 210 * Math.sin(a), T[2] + 240], open),
        (1.7 + 1.5 * open * (1 - end)) * dark + 2.2 * burns,
        open ? hue : q[1][4],
        460,
      ],
      ...(both > 0
        ? [
            [T[0] - 330, T[1], T[2] + 210, 5 * both, [0.55, 0.93, 1], 560],
            [T[0] + 390, T[1], T[2] + 210, 5 * both, [0.55, 0.93, 1], 560],
          ]
        : own > 0.05
          ? [[T[0] - 240 * (h.w[0] || 0), T[1] - 220 * (h.w[1] || 0), T[2] + 330, own, inks, 640]]
          : []),
    ],
  };
};

export const FACES = [
  'spr_floweyface_l3_4',
  'spr_floweygrin_0',
  'spr_floweygrin_1',
  'spr_floweyevil_0',
  'spr_floweyevil_1',
  'spr_floweyface_end_11',
  'spr_floweyface_end_13',
  'spr_floweyface_end_14',
  'spr_floweyface_end_15',
];
export const flower = (s, t) => {
  const n = Math.floor(t * 15),
    i = hitAt(s),
    h = HITS[i],
    v = h ? Math.max(0, past(s, h.z)) : 9,
    hard = h ? h.hard : 0,
    near = 1 + 0.36 * hard * Math.exp(-v / 0.13),
    a = clamp(hard * Math.exp(-v / 0.16) * Math.cos(24 * v), -0.35, 1),
    fast = quick(h ? Math.max(s, h.z) : s),
    far = (fast ? 0.9 : 1.9) * hard * Math.exp(-v / 0.1),
    torn = (fast ? 2.2 : 5) * hard * Math.exp(-v / (fast ? 0.05 : 0.1)),
    x = 3 * (hash(n) - 0.5),
    own = (f, o = {}) => ({ n: f, k: f.includes('face') ? 1.24 : 0.94, x, y: -3, far: 0.4, torn: 0, ...o });
  if (s < 0.7) return LAST.panting(t, n);
  if (s < FIRST) {
    const f = s < 2.4 ? 'spr_floweyface_end_14' : s < 8.6 ? `spr_floweygrin_${n % 2}` : 'spr_floweysideshock_0',
      q = own(f);
    if (s > 8.6) q.x *= 2;
    return { ...q, y: -5 - 6 * kick(past(s, U.RING), 0.2, 0.5) };
  }
  if (s >= CUT + 6) {
    const q = LAST.panting(t, n);
    return { ...q, x: q.x * 0.6 };
  }

  const burn = s > LIT && s < VOLLEY;
  if (v > 0.18) {
    if (s > BOX.opens && s < NET)
      return own(n % 4 < 2 ? 'spr_floweypissed_0' : 'spr_floweyface_end_14', { x: 1.3 * x });
    if (s >= NET && s < PINS[0]) return own(s < 24.6 ? 'spr_floweysideshock_0' : 'spr_floweypissed_0', { x: 1.6 * x });
    if (s > PINS[3] && s <= LIT)
      return own(s < SHUT ? 'spr_floweyface_end_13' : 'spr_floweysideshock_0', { x: 1.8 * x });
    if (burn)
      return own(['spr_floweyface_end_15', 'spr_floweyhurt_0', 'spr_floweyface_end_13'][Math.floor(s / 2.2) % 3], {
        x: 2.6 * x,
        far: 1.0,
        torn: 3 * hash(n),
      });
    if (s >= ENDS && s < BLOWS[0].z) return own('spr_floweyface_end_13');
    if (s > 85.5 && s < ALL) return own('spr_floweyface_end_13', { x: 1.3 * x });
    if (s >= HUSH && s < CUT) return own('spr_floweysideshock_0', { x: 0 });
    if (s > ALL)
      return own(Math.floor(s / 2.5) % 2 ? 'spr_floweyhurt_0' : 'spr_floweyface_end_15', {
        x: 2.8 * x,
        far: 1.2,
        torn: 4 * hash(n),
      });
  }
  if (s > VOLLEY + 1 && s < ENDS)
    return own(`spr_floweygonk_${1 + (Math.floor(t * 30) % 2)}`, { x: 4 * x, far: 2.2, torn: 7 * hash(n) });
  const quick_ = [
      'spr_floweygonk_1',
      'spr_floweyface_end_15',
      'spr_floweygonk_0',
      'spr_floweyface_end_13',
      'spr_floweyhurt_0',
      'spr_floweyface_end_11',
      'spr_floweygonk_2',
    ][i % 7],
    late = ['spr_floweyhurt_0', 'spr_floweyface_end_15', 'spr_floweygonk_1', 'spr_floweyface_end_13'][
      (i + (v > 0.4 ? 1 : 0)) % 4
    ],
    q = fast ? quick_ : v < 0.2 ? `spr_floweygonk_${Math.min(2, Math.floor(v * 15))}` : late,
    big = q.includes('face') ? 1.24 : 0.94;
  return {
    n: q,
    k: big > 1 ? Math.min(1.3, big * near) : big * near,
    sx: 1 + (big > 1 ? 0.1 : 0.2) * a,
    sy: 1 - 0.3 * a,
    x: x * 1.6 - (big > 1 ? 6 : 16) * hard * Math.exp(-v / 0.12) * (h ? h.w[0] : 0),
    y: -6 + (near - 1) * (big > 1 ? 14 : 26),
    far: far + 0.4,
    torn,
    r: 7 * Math.exp(-v / 0.2) * Math.sin(v * 31) * hard,
  };
};
