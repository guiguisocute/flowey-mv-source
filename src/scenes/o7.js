import { E, clamp, lerp, sstep, norm, hash, last, kick, T0 } from '../engine/anim.js';
import { giant, stage, FACE as PIC } from '../ui/giant.js';
import { body, EYES, PARTS_ } from '../ui/body.js';
import { abyss } from '../ui/abyss.js';
import art from '../assets/sprites.json' with { type: 'json' };
import { TO as FROM, LAST } from './o6.js';

const { HEARTPATH } = art;

export const LAUGH = 42.262,
  LOUD = 42.66,
  BITE = [43.68, 43.93],
  SNAP = [43.862, 44.05],
  HEE = [44.16, 44.38, 44.62, 44.89],
  SCREAM = 45.13,
  HA = [45.81, 46.2, 46.66, 46.98, 47.34, 47.78];

export const GLOW = [0.05, 0.1, 0.17, 0.27, 0.4, 0.57, 0.76, 0.92].map((v, i) => [38.7 + 0.08 * i, v]);

export const TEETH = 40.1,
  LOOKS = 41.195,
  STARE = [41.74, 41.67];
const DRAWN = [
  [0, 0],
  ...[0, 0.033, 0.1, 0.2, 0.233, 0.3].map((s, i) => [TEETH + s, i + 1]),
  ...[0, 0.067, 0.133, 0.2, 0.267].map((s, i) => [LOOKS + s, i < 4 ? 7 + i : 9]),
];

const LAUGHED =
    'gggrrgrrgggroorrroorrooroorrrorroggrggrrrggroooroorrrggroggrooorrorrrgorggrrrgrrgggroorrrorrgggroorrrorroggroorrroorrooroogrrgrrrogrggrrrorroogroorrrorrroorrogrroorroorrogrrorrrggr',
  ASIDE =
    '551664552666446664435564447556335774774442564332555666633663226623667761223357336555445551771114225554662773553552623627333446334652442224556644113557556435633164463554435333223663',
  DOWN =
    '44077399511977777665465644566455522333877245644777755449422877585599872811aa81885447556776662777446667775227557664576655443776888629338667aa336a559555994664826573378669965885777226';
const beat30 = (t) => ((Math.floor((t - LAUGH) * 30 + 1e-6) % 180) + 180) % 180,
  eyed = (t) => ({ g: PIC.laugh + 18, r: PIC.laugh + 19, o: PIC.mouth })[LAUGHED[beat30(t)]],
  jumped = (t) => [parseInt(ASIDE[beat30(t)], 16) - 4.4, parseInt(DOWN[beat30(t)], 16) - 5.9];

const AGAIN = [
    [1, 0],
    [1, 0],
    [1, 1],
    [1.16, 1],
    [1.16, 0],
    [1.16, 0],
  ],
  SLOT = 1 / 6,
  again = (t) =>
    t >= LOUD + 0.17 && t < BITE[0] ? AGAIN[Math.floor((t - LOUD - 0.17) / SLOT) % AGAIN.length] : [1, 0];

export const DIVE = 0.2,
  START = HA.map((h) => h - 0.09);
const LAND = [SCREAM, ...START.map((s) => s + DIVE)],
  THROUGH = 12.5,
  JAW = 40,
  GATE = [3, 41, 640 / THROUGH, 360 / THROUGH];

const REST = [
  null,
  { x: 640, y: 118, zoom: 0.92, roll: 0 },
  { x: 640, y: 118, zoom: 0.86, roll: 15 },
  { x: 640, y: 128, zoom: 0.8, roll: 180 },
  { x: 640, y: 80, zoom: 0.62, roll: -9 },
  { x: 640, y: 110, zoom: 0.92, roll: 0 },
  { x: 640, y: 30, zoom: 0.5, roll: 0 },
  { x: 640, y: 360, zoom: 1, roll: 0 },
];
const level = (t) => {
  let k = 1;
  for (let i = 1; i < LAND.length; i++) if (t >= LAND[i] - 1e-6) k = i + 1;
  return k;
};
const fall = (t, k) => (k > HA.length ? 0 : norm(t, START[k - 1], START[k - 1] + DIVE));

const jawFrames = [
  0, 0, 0, 0, 0, 0.16349683016350208, 0.3737070403737165, 0.5826659993326826, 0.8683683683683641, 0.9142475809142376, 1,
  1, 1, 1, 1, 0.9905739072405609, 0.917167167167168, 0.8237404070737617, 0.9038204871538219, 0.9605438772105167,
  0.7724391057724331, 0.8913079746412963, 1, 0.8729562896229517, 0.6948615281948805, 0.7770270270270139,
  0.8529362696029424, 0.8454287620954635, 0.6502335669002589, 0.8137303970637133, 0.49090757424089954,
  0.28987320653986415, 0.35910910910912236, 0.24733066399730716, 0.14931598264930762, 0.16683350016683576,
  0.25650650650648604, 0.09300967634301646, 0.06047714381048891, 0.4646312979646491, 0.4074908241575142,
  0.14389389389389806, 0.09968301634970464, 0.24482816149483344, 0.27485819152486846, 0.02210543877210087, 0,
  0.4817317317317757, 0.7903737070403514, 0.895478812145467, 0.9634634634634865, 0.8637804471137805, 0.930096763430082,
  0.6981981981982086, 0.7027861194527808, 0.837921254587866, 0.8395895895895832, 1, 0.7782782782782744,
  0.612696029362692, 0.707791124457806, 0.7536703370036585, 0.7624290957624207, 0.889639639639637, 0.6314647981314618,
  0.5789122455789247, 0.6923590256923727, 0.4763096429762884, 0.4366866866867185, 0.7027861194528017,
  0.6906906906907021, 0.39789789789788726, 0.2673506840173592, 0.39330997664331685, 0.5668168168167843,
  0.6318818818818576, 0.41041041041039406, 0.2198031364697894, 0.3653653653653786, 0.5809976643309931,
  0.666082749416086, 0.6398064731398054, 0.3032198865532176, 0.19853186519853186, 0.36619953286622725,
  0.6514848181514598, 0.6277110443777001, 0.7027861194528139, 0.3970637303970634, 0.2819486152819515,
  0.1438938938938924, 0.0792459125792406, 0, 0, 0, 0, 0, 0, 0, 1, 0.9922422422422469, 1, 1, 1, 1, 1, 1, 1, 1, 1,
];
const gape = (t) => jawFrames[Math.floor(t * 15 + 1e-6) - 630] ?? 0;
const near = (a, b, u) => ({
  ...a,
  x: lerp(a.x, b.x, u),
  y: lerp(a.y, b.y, u),
  zoom: a.zoom * (b.zoom / a.zoom) ** u,
  roll: lerp(a.roll || 0, b.roll || 0, u),
  yaw: lerp(a.yaw || 0, b.yaw || 0, u),
  pitch: lerp(a.pitch || 0, b.pitch || 0, u),
});
const CLOSE = { x: 637, y: 24, zoom: 2.3 },
  BACK = { x: 638, y: 40, zoom: 1.5 },
  FAR = { x: 640, y: 160, zoom: 0.55 },
  THERE = { x: 639, y: 128, zoom: 1.04 };
const [GX, GY] = stage(316 + GATE[0], 62 + GATE[1]);
function view(t) {
  if (t < LAUGH) {
    const u = norm(t, FROM, LOOKS);
    return near(LAST, CLOSE, u * u * (3 - 2 * u));
  }
  if (t < LOUD) return near(CLOSE, BACK, norm(t, LAUGH, LOUD) ** 1.6);
  if (t < BITE[0])
    return near(near(BACK, FAR, E.out(norm(t, LOUD, LOUD + 0.26))), THERE, E.io(norm(t, LOUD + 0.2, LOUD + 0.62)));
  if (t < BITE[1]) return near(THERE, { x: 637, y: 34, zoom: 1.9, roll: -4 }, E.out(norm(t, BITE[0], BITE[0] + 0.08)));
  if (t < HEE[0] - 0.05)
    return near(
      { x: 637, y: 34, zoom: 1.9, roll: -4 },
      { x: 637, y: 46, zoom: 3.9, roll: 3 },
      E.out(norm(t, BITE[1], BITE[1] + 0.08)),
    );
  if (t < HEE[3]) return { x: 640, y: 360, zoom: 1, roll: 0 };
  if (t < LAND[1]) {
    const c = { x: 637, y: 36, zoom: 3.1, roll: -5 };
    if (t < START[0])
      return near(
        near(c, { ...c, zoom: 3.5 }, norm(t, HEE[3], SCREAM)),
        REST[1],
        E.out(norm(t, SCREAM, SCREAM + 0.15)),
      );
  }
  const k = level(t),
    a = REST[k],
    u = fall(t, k),
    z = a.zoom * (THROUGH / a.zoom) ** (u ** 1.6),
    w = (1 / z - 1 / THROUGH) / (1 / a.zoom - 1 / THROUGH);
  return u > 0 ? { x: lerp(GX, a.x, w), y: lerp(GY, a.y, w), zoom: z, roll: a.roll * (1 - E.io(u)) } : a;
}

const LAUGHS = `
vec3 draw(vec2 p){
  float a = uV0.x, n = uV0.y; vec2 q = p; if(uV1.x > .5) q.x = 1. - q.x; float r = floor(p.y*(5. + 26.*h12(vec2(n, 3.)))), h = h12(vec2(r, n)); if(h < .26*a) q.x += (h12(vec2(r, n + 5.)) - .5)*.13*a;
  float l = .30 + .40*h12(vec2(n, 9.)), c = floor(p.x*160.), d = .62*a*pow(vn(vec2(c*.13, n*3.1)), 2.)*(.4 + .6*h12(vec2(c, n))); if(h12(vec2(n, 11.)) < .45*a && q.y > l && q.y < l + d) q.y = l;
  if(uV0.z > 0.) q.x = .5 + uV0.z*abs(q.x - .5)*(uV0.w > 0. ? 1. : -1.); float e = .0045*a; return vec3(img(q + vec2(e, 0.)).r, img(q).g, img(q - vec2(e, 0.)).b);
}`;

const FAINT = `vec4 draw(vec2 q){ ivec2 c = ivec2(floor(q/uSize*vec2(100., 106.))); float i = ${PIC.laugh}.; vec3 o = texelFetch(uPa, ivec2(int(mod(i, 10.))*100, int(i/10.)*106) + c, 0).rgb; return vec4(vec3(.20, .19, .19)*uV0.x, 1.)*(1. - step(.5, o.g)); }`;

async function build(S) {
  const next = [];
  for (let k = 7; k >= 2; k--) next[k] = S.kept(k);
  const him = await giant(S, { desk: next[2] }),
    deep = abyss(S),
    heart = S.add({
      html:
        '<svg width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="' +
        HEARTPATH +
        '" fill="#ff0000"/></svg>',
      wrap: false,
      w: 32,
      h: 32,
      k: 4,
      x: 624,
      y: 344,
      z: 0,
      order: 40,
      vis: false,
    }),
    faint = S.add({
      frag: FAINT,
      texs: [await S.image('assets/giant/screens.png')],
      w: 700,
      h: 742,
      x: 290,
      y: 10,
      z: -60,
      order: 39,
      vis: false,
    });
  const YOU = EYES.findIndex((e) => e[5]),
    all = new Set(['mon', 'burst']);
  let st = null;

  const him_at = (t, fx) => {
    const quiet = t < LAUGH,
      lit = quiet ? last(GLOW, t, 0) / 0.92 : 1,
      g = quiet ? 0 : gape(t),
      fallen = t >= SCREAM,
      k = fallen ? level(t) : 0,
      u = fallen ? fall(t, k) : 0,
      tick = Math.floor(t * 15 + 1e-6),
      hee =
        t >= HEE[0] - 0.05 && t < SCREAM
          ? Math.max(
              0,
              HEE.findLastIndex((h) => t >= h),
            )
          : -1,
      snap = SNAP.some((s) => t >= s && t < s + 0.075),
      calm = k === 6 ? 1 - u : 1,
      jolt = quiet
        ? [0, 0]
        : jumped(t).map((v) => v * (t < LOUD ? lerp(0.35, 0.8, norm(t, LAUGH, LOUD)) : 0.55 + 0.6 * g) * calm);

    const own = quiet
        ? PIC.laugh + last(DRAWN, t, 0)
        : k === 6
          ? PIC.laugh + (u <= 0 ? 0 : [3, 6, 16, 19][Math.min(3, Math.floor(u * 10))] || 0)
          : snap
            ? PIC.laugh + 15
            : hee === 3
              ? PIC.laugh + [16, 18, 16, 17, 15, 15][Math.min(5, Math.floor((t - HEE[3]) * 15))]
              : eyed(t),
      jaw = !fallen ? 0 : Math.round(lerp(k === 6 ? 0 : 12 * g, JAW, E.out(norm(u, k === 6 ? 0.3 : 0, 0.5))));

    const look = (grp, i, you) => {
      if (you) return [0, 0];
      const id = grp === 'eye' ? 40 + i : grp === 'flip' ? 50 + i : i,
        [ex, ey] = grp === 'eye' ? [i ? 447 : 194, 131] : grp === 'flip' ? [i ? 381 : 260, 196] : EYES[i],
        a = quiet
          ? Math.atan2(84 - ey, 318 - ex)
          : hash(Math.floor(t * (5 + 5 * hash(id)) + 9 * hash(id + 3)) * 5.7 + id) * 6.283;
      return grp === 'eye'
        ? quiet
          ? t >= STARE[i ? 1 : 0]
            ? [0, 0]
            : [21 * Math.cos(a), 11 * Math.sin(a)]
          : [10 * Math.cos(a), 6 * Math.sin(a)]
        : grp === 'flip'
          ? [5 * Math.cos(a), 7 * Math.sin(a)]
          : [27 * Math.cos(a), 12 * Math.sin(a)];
    };
    const lid = (i, you) => (you ? 3 : quiet ? (t < FROM + 0.04 ? 1 : 0) : hash(tick * 1.7 + i * 5.1) < 0.12 ? 1 : 3);
    const dark = k === 5,
      how = (grp, i, p) => {
        if (all.has(grp) || k === 7 || (k === 6 && grp !== 'tv' && grp !== 'screen') || (hee >= 0 && hee < 3))
          return null;
        const s = p && p.side ? 1 : -1,
          b = (0.5 + 0.5 * Math.sin(t * 31 + i)) * g;
        if (grp === 'eye' || grp === 'flip')
          return k === 2
            ? null
            : dark
              ? { own: p.n === 'lashl' || p.n === 'holder' || p.n === 'pit' ? 0.07 : 0.62 }
              : {};
        if (grp === 'eyes') return i === YOU ? { own: quiet ? 0.5 : dark ? 0.8 : 0.2 } : dark ? { own: 0.6 } : {};
        if (grp === 'jaw') return { dx: s * lerp(quiet ? 0 : 5, -11, b) };
        if (grp === 'maw') return { s: 1 + 0.22 * b, dr: 0.22 * b };
        if (grp === 'arum') return { s: 1 + 0.1 * b };
        if (grp === 'arm') return { dy: -24 * b, dr: 0.12 * b };
        if (grp === 'thorn') return { dr: -0.1 * b, bend: 0.0006 * b };
        if (grp === 'six') return { glow: quiet ? 0.1 : 0.25 + 0.6 * g };
        return {};
      };
    let [parts, hoses] = body(t, { how, wild: quiet ? 0 : (1.6 + 1.2 * g) * calm, jolt, look, lid });
    if (k === 2)
      parts = parts
        .flatMap((p) =>
          !/^lid/.test(p.n)
            ? [p]
            : [
                {
                  ...p,
                  n: 'teeth',
                  lids: 0,
                  s: p.s * (0.6 + 0.16 * Math.abs(Math.sin(t * 24 + p.key))),
                  r: p.r + 0.2 * (hash(p.key + tick) - 0.5),
                  px: undefined,
                  py: undefined,
                },
              ],
        )
        .concat(
          [
            [194, 131, 0.42],
            [447, 131, 0.42],
            [260, 196, 0.24],
            [381, 196, 0.24],
          ].map(([x, y, s], i) => ({
            n: 'teeth',
            x: x + jolt[0],
            y: y + jolt[1],
            z: -5,
            s: s * (0.9 + 0.35 * Math.abs(Math.sin(t * 22 + i))),
            r: 0.25 * (hash(i * 3 + tick) - 0.5),
          })),
        );
    if (k === 3)
      for (const p of parts.filter((q) => q.n === 'arm'))
        [
          [-150, -60, 0.8, 0.5],
          [-250, 60, 1.2, 0.9],
          [60, -190, 0.7, -0.4],
          [-60, 90, 1.0, 0.2],
        ].forEach(([dx, dy, s, r], i) => {
          const sd = p.flip > 0 ? -1 : 1;
          parts.push({
            ...p,
            key: 0,
            f: (p.f + i) % 6,
            x: p.x + sd * dx,
            y: p.y + dy,
            z: 10 - 6 * i,
            s: p.s * s,
            r: p.r + sd * r,
          });
        });
    if (k === 4) {
      const T = PARTS_.find((p) => p.n === 'tv');
      [
        [-196, 30, 0.72, -0.16],
        [212, 14, 0.8, 0.14],
        [-94, 196, 0.56, 0.22],
        [128, 206, 0.62, -0.2],
        [-330, 170, 0.9, 0.12],
        [356, 176, 0.86, -0.1],
        [6, -130, 0.66, 0.06],
        [-262, -118, 0.6, -0.3],
        [270, -124, 0.64, 0.24],
        [18, 330, 0.8, 0.08],
      ].forEach(([dx, dy, s, r], i) => {
        const o = {
          x: 316 + dx + jolt[0],
          y: 62 + dy + jolt[1] + 5 * Math.sin(t * 26 + i * 2),
          z: 14 + 3 * i,
          r: r + 0.05 * (hash(i + tick) - 0.5),
        };
        parts.push({ ...T, ...o, s: 0.45 * s }, { n: 'screen', w: 115, h: 89, ...o, z: o.z + 0.5, s, square: 5 });
      });
    }
    if (hee >= 0 && hee < 3) {
      const o = [0.3, 1, 0.45, 0.1, 0][Math.min(4, Math.max(0, Math.floor((t - HEE[hee]) * 15)))],
        on = t >= HEE[hee] && t < HEE[hee] + 0.2;
      hoses = [];
      const q = { z: 0, y: 240 };
      parts = !on
        ? []
        : hee === 0
          ? [-1, 1].flatMap((s) => [
              { ...q, n: 'gum', x: 320 + s * (48 + 30 * o), s: 2, flip: -s },
              { ...q, n: 'jaw', x: 320 + s * (21 + 30 * o), z: 0.4, s: 2, flip: -s },
            ])
          : hee === 1
            ? [{ ...q, n: 'trap', f: Math.round(o * 3), x: 332, s: 2.75, r: 0.1 }]
            : [
                { ...q, n: 'top', x: 320, y: 240 - 38 * o, s: 5 },
                { ...q, n: 'bottom', x: 320, y: 240 + 38 * o, s: 5 },
              ];
    }
    const colour = k === 2 ? [0.72, 1, 0.52] : k === 3 ? [1, 0.4, 0.3] : [0.82, 0.93, 1],
      power = quiet
        ? 0.62 * lit
        : hee >= 0
          ? hee === 3
            ? 0.9
            : 2.1
          : dark
            ? 0
            : k === 6
              ? 0.5
              : (0.75 + 2.1 * g) *
                (0.85 + 0.3 * hash(Math.floor(t * 24))) *
                (k === 3 ? 0.62 : 1) *
                (1 - 0.35 * sstep(u, 0.25, 0.7));
    him.behind(next[Math.min(7, Math.max(2, k + 1))]);
    him.set(parts, hoses, {
      lamp: hee >= 0 && hee < 3 ? [320, 215, 190, power] : [318, 84, quiet ? 80 : 135, power],
      colour,
      reach: quiet ? 100 : hee >= 0 ? 150 : k === 6 ? 90 : 330,
      red: [320, 200, quiet ? 0.12 : dark ? 1.15 : hee >= 0 ? 0 : 0.35 + 0.5 * g, 460],
      face: own,
      late: own,
      bright: quiet
        ? 0.9 * lit
        : dark
          ? 0.03
          : k === 6
            ? 0.8
            : !fallen
              ? 0.94
              : 0.94 * (k === 2 ? 0.74 : k === 3 ? 0.46 : 1) * (1 - 0.35 * sstep(u, 0.25, 0.7)),
      teeth: dark ? 0.85 : 0,
      snow: k === 6 ? 0.06 : fallen ? 0.02 : 0,
      torn: fallen ? 4 * g : 0,
      fringe: quiet ? 0 : fallen ? 2 : 1,
      clock: t,
      depth: 640,
      jaw,
      deep: fallen ? [GATE[0], lerp(25, GATE[1], jaw / JAW), GATE[2], GATE[3]] : undefined,
    });
    return { g, k, u, quiet, hee, dark, calm };
  };
  return {
    cuts: [
      FROM,
      ...GLOW.map((r) => r[0]),
      ...DRAWN.slice(1).map((r) => r[0]),
      LAUGH,
      BITE[0],
      BITE[1],
      HEE[0] - 0.05,
      ...HEE.flatMap((h, i) => (i < 3 ? [h, h + 0.2] : [h])),
      SCREAM,
      ...LAND.slice(1),
    ],
    dom(t, fx) {
      if (S.keeping) {
        st = him_at(LAND[Math.round(t) - 1], fx);
        st.T = LAND[Math.round(t) - 1];
        return;
      }
      st = him_at(t, fx);
      st.T = null;
      const { g, k, quiet, hee } = st,
        n = Math.floor(t * 12 + 1e-6),
        a = hee >= 0 || k >= 6 || t < LOUD + 0.17 ? 0 : clamp((g - 0.35) * 1.3) * (k ? 1 : 0.5);
      fx.vignette = 0.3;
      fx.bloom = quiet ? 0.13 : 0.17;
      fx.chroma += 0.004 * g;
      if (a > 0)
        fx.trip = [
          {
            frag: LAUGHS,
            v0: [a, n, hash(n * 3.1) > 0.86 && !st.u && k ? 1 : 0, hash(n) > 0.5 ? 1 : -1],
            v1: [again(t)[1], 0, 0, 0],
          },
        ];
      if (st.u > 0) fx.least = 14;
    },
    pose(t, c) {
      const s = st,
        T = s.T ?? t,
        v = view(T);
      Object.assign(c, { yaw: 0, pitch: 0, roll: 0 }, v);
      him.shut(0);
      const heartOnly = s.k === 7;
      if (T >= LOUD && s.T === null && !heartOnly && s.hee < 0) {
        const d = Math.floor(T * 30 + 1e-6),
          z = (4.5 * (0.35 + s.g) * s.calm) / c.zoom ** 0.8;
        c.x += (hash(d) - 0.5) * 2 * z;
        c.y += (hash(d + 40) - 0.5) * 2 * z;
        c.roll += (hash(Math.floor(T * 11)) - 0.5) * 4.4 * s.g;
        const [near_] = again(T);
        if (near_ !== 1) {
          c.zoom *= near_;
          c.y = lerp(c.y, 40, clamp((near_ - 1) * 1.1));
        }
        for (const x of SNAP) c.zoom *= 1 + 0.1 * kick(T - x, 0.1, 0.2);
        for (const x of LAND.slice(1)) if (T > x) c.zoom *= 1 + 0.05 * kick(T - x, 0.1, 0.2);
      }
      deep.set({
        red: s.quiet ? 0.1 : s.hee >= 0 || s.k >= 6 ? 0 : s.dark ? 0.8 : 0.25 + 0.35 * s.g,
        at: [640, 640],
        time: T,
        breath: 1,
        stars: 0,
        rings: 0.25 * T,
        full: 0.5,
      });
      if (heartOnly) for (const p of him.all) p.vis = false;
      heart.vis = heartOnly;
      faint.vis = false;
      if (heartOnly) {
        if (s.T === null) {
          heart.x += hash(Math.floor(T * 9)) > 0.8 ? 1 : 0;
          heart.bri = 0.92;
          const f = norm(T, T0 - 0.26, T0 - 0.05);
          if (f > 0) {
            faint.vis = true;
            faint.v0 = [Math.floor(f * 4 + 1) / 4, 0, 0, 0];
          }
        }
      }
    },
  };
}
export const O7 = [{ id: 'o7', name: '死寂 · 白屏上的笑 · 狂笑 · 嘴里还有一个', t0: FROM, t1: T0, build }];
