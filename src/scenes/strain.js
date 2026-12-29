import { SIX, E, clamp, norm, hash, nudge } from '../engine/anim.js';
import { SEAT, spot } from '../ui/trident.js';
import { seen } from './end.js';
import * as L from './lend.js';
import * as H from './hurl.js';

const past = (s, z) => (s - z) * SIX,
  swing = (v, hz, T) => (v < 0 || v > 6 * T ? 0 : Math.exp(-v / T) * Math.cos(6.2832 * hz * v)),
  fades = (v, T) => (v < 0 || v > 7 * T ? 0 : Math.exp(-v / T)),
  own = (z) => z - L.END;
const { SNAP, DRAWN, BOOMS, SHIELDS, CHECKS, STANDS, SPURTS, TOUCHES, THROUGH, JERKS } = H,
  ENTERS = own(L.ENTERS),
  ARRIVES = own(L.ARRIVES),
  TURNS = L.TURNS.map(own),
  STROKES = L.STROKES.map(own),
  WIDE = L.WIDE.map(own),
  SHUTS = own(L.SHUTS),
  SLAM = own(L.SLAM),
  BURST = SLAM + 0.86,
  DRAWS = own(L.DRAWS),
  STILL = own(L.STILL),
  CLAPS = L.CLAPS.map(own);

const TAIL = 0.34,
  TORN = 0.1;

const RESTS = [0.55, 1.25];

export const way = (s) => {
  const b = H.tri(s),
    l = H.lens(s),
    u = s < ARRIVES ? L.ride(s + L.END) : SEAT,
    a = seen(l, spot(b, u)),
    e = seen(l, spot(b, u + 10)),
    x = e[0] - a[0],
    y = e[1] - a[1],
    m = Math.hypot(x, y) || 1;
  return [x / m, y / m];
};
const angle = ([x, y]) => Math.atan2(x, -y),
  apart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

const BLOWS = [
  [ARRIVES, 0.85, 7.5, 0.15],
  ...STROKES.map((z, i) => [z, (i % 2 ? -1 : 1) * (0.5 + 0.06 * i), 7, 0.13]),
  [BURST, -0.7, 7, 0.17],
  ...CLAPS.map((z, i) => [z, 0.1 + 0.012 * i, 10, 0.07]),
  ...SHIELDS.map(([z, , k = 1]) => [z, k > 1 ? 0.95 : 0.62, 8.5, k > 1 ? 0.15 : 0.11]),
  [CHECKS + 0.35, 0.42, 6.5, 0.12],
  ...JERKS.map((z) => [z, 0.2, 9, 0.09]),
];
const pressed = (s) => BLOWS.reduce((a, [z, k, hz, T]) => a + k * swing(past(s, z), hz, T), 0);

const FLOWS = H.through([
    [SNAP, 4.4],
    [3, 3.6],
    [7, 2.2],
    [14, 1.9],
    [30, 1.9],
    [46, 2.1],
    [58, 2.4],
    [66, 2.2],
    [CHECKS, 1.8],
  ]),
  tails = (s) =>
    (FLOWS(s) + 1.1 * BOOMS.reduce((a, z) => a + fades(past(s, z), 0.1), 0)) *
    (1 - 0.8 * SHIELDS.reduce((a, [z]) => Math.max(a, fades(past(s, z), 0.05)), 0));

const wrings = (s) =>
  0.4 * E.io(norm(s, DRAWS, DRAWS + 4)) +
  CLAPS.reduce((a, z, i) => a + (0.19 + 0.012 * i) * E.outs(norm(s, z, z + 1)), 0);

const THROWN = [{ flat: 0.45 }, { tail: 1.6, flat: -0.1, torn: 0.5 }, { tail: 4.0, flat: -0.1, torn: 0.8 }],
  STRUCK = [
    { flat: 0.72 },
    { flat: 0.35, tail: 1.3, torn: 0.6 },
    { tail: 2.8, flat: -0.1, torn: 0.8 },
    { tail: 4.6, flat: -0.2, torn: 0.9 },
  ];

export const strain = (s) => {
  const t = s * SIX,
    pic = Math.floor(t * 60 + 1e-3),
    n = Math.floor(t * 30 + 1e-3) + 900,
    d = way(s),
    a = angle(d),
    o = { nose: 0, tail: 0, flat: 0, hang: 0, wave: 0, stirred: 0, torn: 0, leans: 0, wrung: [0, 0], aside: 0, big: 1 },
    h = (k) => hash(pic * 1.37 + k) - 0.5,
    load = s < STILL ? norm(s, DRAWS, STILL) : 0,
    z = s + L.END;
  if (s < STILL) {
    o.flat = pressed(s);
    const runs = s < ARRIVES ? norm(z, L.ENTERS, L.ARRIVES) : 0;

    if (runs > 0)
      Object.assign(o, { tail: 0.5 + 1.9 * runs, wave: 0.12, torn: 0.65, leans: E.io(norm(s, ENTERS, ENTERS + 1.5)) });
    else if (s < TURNS[0] + 0.4) o.leans = 1 - E.io(norm(s, ARRIVES, TURNS[0] + 0.4));

    {
      const u = norm(s, ...TURNS);
      o.stirred += 1.2 * Math.sin(Math.PI * u) ** 2;
    }

    STROKES.forEach((q, i) => {
      o.stirred += (i % 2 ? -1 : 1) * (0.42 + 0.09 * i) * swing(past(s, q), 4.2, 0.16);
    });

    if (s < SLAM) o.stirred += 1.5 * E.in(norm(s, WIDE[0], SHUTS + 0.6));
    else if (s < BURST) Object.assign(o, { flat: 0, stirred: 0, big: past(s, SLAM) < 0.03 ? 0.78 : 1.5 });

    if (load > 0) {
      const pull = CLAPS.reduce((m, q, i) => m + (0.3 + 0.055 * i) * fades(past(s, q), 0.075), 0);
      Object.assign(o, {
        nose: 0.12 + 1.25 * load ** 1.3 + pull,
        wrung: [wrings(s) + 0.25 * load * h(1), 0],
        aside: 0.3 * load * Math.sin(s * 1.1),
        torn: 0.25 + 0.45 * load,
        leans: E.io(norm(s, DRAWS - 0.5, DRAWS + 5)),
        flat: o.flat - 0.1 * load + 0.1 * load ** 2 * h(2),
        hang: 0.1 * load ** 2 * h(3),
      });
    }
  } else if (s < 0) {
    o.flat = 0.12;
    o.leans = 1;
  } else if (s < SNAP) Object.assign(o, { leans: 1 }, THROWN[Math.min(2, Math.floor(s / DRAWN + 1e-3))]);
  else if (s < CHECKS) {
    o.flat = pressed(s);
    const back = (v) => apart(a, angle(way(Math.max(SNAP, s - v)))),
      tail = tails(s);
    Object.assign(o, {
      leans: 1,
      tail,
      wave: 0.15 * norm(s, 3, 7),
      torn: 0.75,
      hang: clamp(1.5 * back(0.7) + 1.1 * back(1.6), -1.3, 1.3),
      wrung: [0, 2.6 + 1.3 * Math.sin(s * 0.8)],
    });
  } else if (s < SPURTS) {
    const v = past(s, CHECKS),
      q = E.soft(norm(s, STANDS - 0.7, STANDS + 1.7));
    Object.assign(o, {
      leans: 1,
      tail: 1.8 * fades(v, 0.045),
      nose: 0.85 * nudge(v, 0.055),
      flat: pressed(s) + 0.58 * q + 0.1 * q * h(3),
      stirred: 0.12 * q * h(4),
      torn: 0.6,
    });
  } else if (s < TOUCHES) {
    const u = norm(s, SPURTS, TOUCHES);
    Object.assign(o, { leans: 1, tail: 2.4 + 3.4 * u, flat: -0.25, torn: 0.95, wave: 0.04 });
  } else if (s < THROUGH)
    Object.assign(o, { leans: 1 }, STRUCK[Math.min(3, Math.floor(((s - TOUCHES) / (THROUGH - TOUCHES)) * 4 + 1e-3))]);
  else {
    const v = past(s, THROUGH),
      k = 1 - E.io(norm(v, ...RESTS));
    if (k <= 0) return { way: [0, -1], n: 0 };
    Object.assign(o, {
      leans: 1 - E.io(norm(v, 0.1, 0.75)),
      tail: 4.4 * fades(v, 0.1),
      hang: 0.95 * swing(v - 0.02, 4.6, 0.2),
      wave: 0.18 * fades(v, 0.25),
      flat: k * (pressed(s) - 0.5 * swing(v, 6.5, 0.2)),
      stirred: 0.55 * k * swing(v - 0.03, 5.2, 0.22),
      torn: 0.85 * k,
    });
  }
  return {
    way: d,
    turn: o.leans * a,
    nose: o.nose,
    tail: TAIL * o.tail,
    long: o.big * Math.exp(-o.flat),
    wide: o.big * Math.exp(0.62 * o.flat),
    hang: o.hang,
    wave: o.wave,
    run: s * 2.7,
    stirred: o.stirred,
    torn: TORN * o.torn,
    wrung: o.wrung,
    aside: o.aside,
    n,
  };
};
