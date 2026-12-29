import { bar, SIX, springs, sstep, lerp } from '../engine/anim.js';
import { run, reckon, along, PULL, FALL, RADIUS } from '../ui/ball.js';
import { touching, WAY_IN, BOWL, HOLE, RAMP, lineAt, Y0 } from '../ui/pinball.js';
import { CUP, FALLS, TOUCHES, GLUED, LEANS } from '../data/ball.js';

export const at = (n) => bar(61, n),
  sixteenth = (t) => (t - bar(61)) / SIX,
  HIGH = Y0 - RADIUS,
  lean = springs([[0, 0], ...LEANS.map(([n, ...q]) => [at(n), ...q])]);

export const PRESSES = Array.from({ length: 10 }, (_, i) => [92 + 2 * i, i % 2 ? -1 : 1]),
  FREE = 112,
  LAST = 120,
  IN = 128,
  BLOW = 84;

const L = [],
  put = (r) => {
    L.push(r);
    return r;
  },
  end = (r) => r.speed(r.b);

const lane = along(at(0), at(FALLS[0]), WAY_IN.len, (s) => PULL * WAY_IN.down(s));
put({
  a: lane.a,
  b: lane.b,
  at: (t) => WAY_IN.at(lane.at(t)),
  speed: (t) => {
    const s = lane.at(t),
      p = WAY_IN.at(Math.max(0, s - 1)),
      q = WAY_IN.at(Math.min(WAY_IN.len, s + 1)),
      l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [0, 1].map((i) => ((q[i] - p[i]) / l) * lane.speed(t));
  },
});
const drop = put(run(at(FALLS[0]), WAY_IN.at(WAY_IN.len), at(FALLS[1]), FALLS.slice(2)));

export const RATTLE = [];
const BENT = 300,
  SOFT = 12,
  mid = [CUP[0], CUP[1] - PULL / BENT],
  bowl = (t, [x, z, u, w]) => [-BENT * (x - mid[0]) - SOFT * u, PULL - BENT * (z - mid[1]) - SOFT * w];
bowl.after = (t, s) => {
  const dx = s[0] - CUP[0],
    dz = s[1] - CUP[1],
    r = Math.hypot(dx, dz),
    R = BOWL.r - RADIUS;
  if (r <= R) return;
  const n = [dx / r, dz / r],
    v = s[2] * n[0] + s[3] * n[1];
  s[0] = CUP[0] + n[0] * R;
  s[1] = CUP[1] + n[1] * R;
  if (v <= 0) return;
  if (v > 60) RATTLE.push([t, v]);
  s[2] -= 1.42 * v * n[0];
  s[3] -= 1.42 * v * n[1];
};
put(reckon(at(FALLS[1]), at(24), [...FALLS.slice(2), ...end(drop)], bowl));

const P = [[24, CUP], ...TOUCHES.map(([n, k, u, w]) => [n, touching(k, u, w).p]), [GLUED[0], GLUED.slice(1)]],
  runs = P.slice(1).map(([n, p], i) => put(run(at(P[i][0]), P[i][1], at(n), p, lean)));

export const STRUCK = { dir: Math.atan2(runs[0].v[1], runs[0].v[0]), speed: Math.hypot(...runs[0].v) };

const HELD = {
    x0: 703,
    z0: 918,
    x1: 612,
    z1: 1101.32053,
    bend: 1.14081,
    k0: 460,
    k1: 300.82346,
    thick: 17,
    loose: 8,
    f0: 12000,
    f1: 19251.90497,
  },
  half = (d) => (d > 0 && d < 1 ? Math.sin(Math.PI * d) : 0);

export const hold = springs([
  [0, [HELD.x0, HELD.z0]],
  ...PRESSES.map(([n], i) => {
    const u = ((i + 1) / 10) ** HELD.bend;
    return [at(n), [lerp(HELD.x0, HELD.x1, u), lerp(HELD.z0, HELD.z1, u)], 0.3, 1];
  }),
]);
const slime = (t, [x, z, u, w]) => {
  const n = sixteenth(t),
    k = lerp(0, lerp(HELD.k0, HELD.k1, sstep(n, 92, 110)), sstep(n, 80.6, 82)),
    c = lerp(HELD.thick, HELD.loose, sstep(n, 86, 92)),
    a = hold(t),
    g = ((PULL * Math.sin((lean(t) * Math.PI) / 180)) / Math.sin((6.5 * Math.PI) / 180)) * 0.35,
    e = half((n - BLOW) / 0.8);
  let px = -9000 * e,
    pz = 1500 * e;
  PRESSES.forEach(([m, s], i) => {
    const f = lerp(HELD.f0, HELD.f1, (i / 9) ** 1.1) * half((n - m) / 1.3);
    px += s * f;
    pz += 0.12 * f * (i % 3 ? -1 : 1);
  });
  return [g - k * (x - a[0]) - c * u + px, PULL * 0.35 - k * (z - a[1]) - c * w + pz];
};
const stuck = put(reckon(at(GLUED[0]), at(FREE), [...GLUED.slice(1), ...end(runs.at(-1))], slime, 1 / 960));

export const FINAL = [LAST, 'f', 0.603, 0.0263];
const F0 = touching(...FINAL.slice(1)).p;
export const freed = put(run(at(FREE), stuck.end.slice(0, 2), at(LAST), F0, lean)),
  jolt = Math.hypot(freed.v[0] - stuck.end[2], freed.v[1] - stuck.end[3]);
const foot = [lineAt(RAMP.z), RAMP.z],
  L1 = Math.hypot(foot[0] - F0[0], foot[1] - F0[1]),
  climb = [HOLE[0] - foot[0], HOLE[1] - HIGH, HOLE[2] - foot[1]],
  L2 = Math.hypot(...climb),
  steep = Math.atan2(HIGH - HOLE[1], foot[1] - HOLE[2]) + (6.5 * Math.PI) / 180;
export const shot = along(at(LAST), at(IN), L1 + L2, (s) => (s < L1 ? -PULL : (-5 / 7) * FALL * Math.sin(steep)));
const dip = (x, z) => {
  const r = Math.hypot(x - CUP[0], z - CUP[1]) / BOWL.r;
  return r < 1 ? BOWL.deep * (1 - r * r) : 0;
};

export const course = (t) => {
  if (t >= at(LAST)) {
    const s = shot.at(t),
      k = Math.min(1, s / L1),
      u = Math.max(0, (s - L1) / L2);
    return u > 0
      ? [foot[0] + climb[0] * u, HIGH + climb[1] * u, foot[1] + climb[2] * u]
      : [lerp(F0[0], foot[0], k), HIGH, lerp(F0[1], foot[1], k)];
  }
  let r = L[0];
  for (const q of L) if (t >= q.a) r = q;
  const [x, z] = r.at(Math.max(r.a, t));
  return [x, HIGH + dip(x, z), z];
};

export const passes = (z) => {
  let a = at(LAST),
    b = at(IN);
  for (let i = 0; i < 30; i++) {
    const m = (a + b) / 2;
    if (course(m)[2] > z) a = m;
    else b = m;
  }
  return (a + b) / 2;
};
