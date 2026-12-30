import { E, clamp, lerp, norm, sstep, spring, wander } from '../engine/anim.js';
import { END as SWALLOWED } from './spared.js';
import { spread } from '../ui/pix.js';
import { MEETS, LIGHT, STOP, ROOM, TURNS, BLACK } from './ending.js';

export const START = SWALLOWED;

export { MEETS, LIGHT, STOP, ROOM, TURNS, BLACK };
const FAST = 12.5,
  SLOW = 0.36,
  near = (u) => 1 - sstep(Math.abs(u), 0.56, 1.28);
export function pace(t) {
  if (t < START || t >= STOP) return 0;
  const hold = Math.max(...MEETS.map((m) => near(t - m))),
    up = 0.1 + 0.9 * E.in(norm(t, START, START + 2.3)),
    last = lerp(1, 0.26, sstep(t, LIGHT - 0.2, STOP - 0.35));
  return FAST * Math.exp(Math.log(SLOW / FAST) * hold) * up * last;
}
const DT = 1 / 480,
  WAY = (() => {
    const n = Math.ceil((STOP - START) / DT) + 2,
      a = new Float64Array(n);
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + pace(START + (i - 0.5) * DT) * DT;
    return a;
  })();
export function run(t) {
  const x = clamp((t - START) / DT, 0, WAY.length - 2),
    i = Math.floor(x);
  return lerp(WAY[i], WAY[i + 1], x - i);
}

export const fast = (t) => clamp(pace(t) / FAST);

export const STEP = 1.55;
export const depth = (t, m) => 1 - (run(t) - run(m)) / STEP,
  size = (z) => (z > 0.02 ? 1 / z : 50);

export const EYE = [640, 312];
export function eye(t) {
  const w = sstep(t, START + 0.6, START + 2.4);
  return [EYE[0] + w * (26 * wander(t * 0.55, 21)), EYE[1] + w * (17 * wander(t * 0.6, 22))];
}

export const wound = (t) => (t < STOP ? sstep(t, START + 0.4, START + 2.0) * lerp(0.05, 0.8, fast(t) ** 0.8) : 0);
export const left = (t) => E.soft(norm(t, START + 0.25, START + 2.1));
export const white = (t) => E.io(norm(t, LIGHT - 0.3, LIGHT + 0.42));

export const counts = (t) =>
  t < START + 1.5 || t >= STOP + 0.62
    ? null
    : t >= STOP && Math.floor((t - STOP) * 8) % 2
      ? null
      : 535 * (1 - run(Math.min(t, STOP)) / run(STOP));

export const PALE = 0.1,
  wave = (t, round) => (t - (TURNS + 0.5)) / round;

export const there = (t) =>
  t < STOP ? 0 : 0.2 * (1 - Math.exp(-(t - STOP) / 0.03)) + 0.8 * E.io(norm(t, STOP + 0.15, STOP + 1.7));
export const lens = (t) => ({ x: 640, y: 360, zoom: 1 + 0.059 * norm(t, STOP, BLACK), roll: 0 });

export const KING = [637, 621],
  CHILD = [637, 684],
  DOT = 3;

const TALK = [
    [1.4, 3.7, '这就是结界。'],
    [3.9, 7.1, '这就是我们被囚禁', '在地下世界的原因。'],
    [7.3, 10.2, '……如果你碰巧有什么', '未完成的，'],
    [10.4, 12.7, '就请去做你必须做的吧。'],
    [15.2, 17.5, '……我明白了……'],
    [17.7, 19.5, '那么，就这样吧。'],
  ],
  TOLD = [
    ['This is the barrier.'],
    ['This is what keeps us all', 'trapped underground.'],
    ['If... If by chance you have', 'any unfinished business...'],
    ['Please do what you must.'],
    ['... ... I see...'],
    ['This is it, then.'],
  ],
  BREATH = { '，': 0.12, '。': 0.22, '…': 0.09, '、': 0.1 };
export const SAYS = TALK.map(([a, b, ...s], i) => {
  let t = ROOM + a;
  const times = [...s.join('')].map((c) => {
    const x = t;
    t += 0.05 + (BREATH[c] || 0);
    return x;
  });
  return {
    t0: ROOM + a,
    t1: ROOM + b,
    s,
    times,
    en: TOLD[i],
    shows: spread(TOLD[i], s, times),
  };
});

export const ASKS = {
  t0: ROOM + 12.9,
  hand: ROOM + 13.0,
  picks: ROOM + 14.3,
  t1: ROOM + 15.0,
  s: ['Continue', 'Go back'],
};

export const REST = [640, 590],
  BREAST = [637, 657],
  CURSOR = [432, 168];
export function heart(t) {
  if (t >= ASKS.hand && t < ASKS.t1) return { x: CURSOR[0], y: CURSOR[1], h: 21.33, a: 1 };
  const free = sstep(t, START + 1.5, START + 3) * (1 - sstep(t, LIGHT - 0.4, LIGHT + 0.5)),
    to = E.io(norm(t, LIGHT + 0.55, STOP - 0.12)),
    beat = 1 + 0.06 * Math.max(0, Math.sin(t * 6.5)) ** 4;
  return {
    x: lerp(REST[0], BREAST[0], to) + free * 9 * wander(t * 0.8, 31),
    y:
      lerp(lerp(360, REST[1], E.soft(norm(t, START + 0.2, START + 2.0))), BREAST[1], to) +
      free * 6 * wander(t * 0.9, 33),
    h: lerp(lerp(36.4, 34, norm(t, START, START + 2)), 15, spring(t - STOP - 0.62, 0.46, 0.85)) * beat,
    a: 1 - sstep(t, STOP + 1.2, STOP + 1.8),
  };
}
export const CUTS = [
  STOP,
  STOP + 0.125,
  STOP + 0.25,
  STOP + 0.375,
  STOP + 0.5,
  STOP + 0.62,
  ASKS.t0,
  ASKS.hand,
  ASKS.picks,
  ASKS.t1,
  TURNS,
  BLACK,
];
