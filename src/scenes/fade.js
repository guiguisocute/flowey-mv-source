import { SIX, E, clamp, lerp, norm, sstep, hash } from '../engine/anim.js';
import { swarm } from '../engine/swarm.js';
import { aim } from '../ui/lake.js';
import { souls } from '../ui/souls.js';
import { lone, where } from '../ui/lone.js';
import { ash } from '../ui/ash.js';
import { trident, bones } from '../ui/trident.js';
import { glints, trails } from '../ui/glints.js';
import { mix3, place, pt, shift } from './end.js';
import * as D from './drift.js';
export * from './drift.js';
import { NEON, PIERCES } from './hurl.js';
const {
    END,
    when,
    since,
    lens,
    tri,
    setAt,
    poseAt,
    axes,
    heart,
    flies,
    SIX_,
    LEAVES,
    LASTS,
    OUT,
    LIGHT,
    PALES,
    PALING,
    MELTS,
    white,
    dims,
  } = D,
  WHITE = [1, 1, 1];

const SKY =
    'void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ vec4 w = inverse(uVP)*vec4(a.x*2. - 1., a.y, .5, 1.); P = w.xyz/w.w; N = vec3(0.); C = vec4(1.); }',
  GROUND = `
vec4 shade(){
  vec2 u = gl_FragCoord.xy/uRes, asp = vec2(1.7778, 1.); u.y = 1. - u.y; float d = length((u - uV1.xy)*asp), m = .6*vn(u*vec2(3.4, 2.3) + vec2(-.045, .030)*uV0.y) + .4*vn(u*vec2(7.9, 5.6) + vec2(-.08, .055)*uV0.y + 9.), r = length((u - uV1.zw)*asp);
  vec3 c = mix(vec3(1., .998, .990), vec3(.948, .930, .900), smoothstep(.35, 2.0, d + .55*(m - .5))); float dusk = 1. - uV0.x; return vec4(c*mix(vec3(1.), vec3(.86, .93, 1.06), smoothstep(0., .45, dusk))*uV0.x*mix(1., exp(-r*r*1.8), uV0.z), 1.);
}`;

const SHADOWS =
  'vec3 draw(vec2 p){ vec3 o = img(p); vec2 d = (uV0.xy - p)*uV0.z/30.; float j = h12(gl_FragCoord.xy + floor(uT*60.)*vec2(5.3, 3.7)), s = 0., w = 0., k = 1.; for(int i = 0; i < 30; i++){ s += min(dot(img(p + d*(float(i) + j)), LUM)/uV1.x, 1.)*k; w += k; k *= .94; } return o*mix(1., s/w, uV0.w); }';
const LIFE =
  'vec4 draw(vec2 q){ bool in_ = q.x > 3. && q.y > 3. && q.x < uSize.x - 3. && q.y < uSize.y - 3.; return vec4(in_ ? vec3(1., 1., .02) : vec3(0.), 1.)*uV0.x; }';

const SPARKS = 34,
  sparks = (L, s, at) =>
    OUT.forEach((z, i) => {
      const v = s - z;
      if (v < -1.5 || v > 46) return;
      const { c } = SIX_[i],
        p = at(i),
        up = v < 0 ? 0 : E.outs(norm(v, 0, 3.5));
      if (v < 13) {
        const r = (8 + 46 * up) * (1 - E.in(norm(v, 4, 13)));
        if (r > 3) L.push({ px: p, r, c, a: 1, k: 1, core: 0.9, dots: Math.max(2, Math.round(r / 2.3)) });
        L.push({ px: p, r: 30 + 60 * up, c: mix3(c, WHITE, 0.25), a: 0.5 * (1 - norm(v, 1, 13)), k: 2 });
      }
      if (v < 0) return;
      for (let j = 0; j < SPARKS; j++) {
        const h = (k) => hash(i * 13.7 + j * 3.91 + k * 1.77),
          T = 16 + 30 * h(0);
        if (v > T) continue;
        const a = 6.283 * h(1),
          r = (18 + 74 * h(2) ** 0.7) * (1 - Math.exp(-v / 5.5)),
          w = v - 5 * (1 - Math.exp(-v / 5)),
          u = v / T,
          tw = 0.62 + 0.38 * Math.sin(v * (0.7 + 0.8 * h(3)) + 6 * h(4));
        L.push({
          px: [
            p[0] + r * Math.cos(a) + w * (2.1 + 2.0 * h(5)) + 5 * Math.sin(v * 0.2 + 6 * h(6)),
            p[1] + r * Math.sin(a) - w * (1.3 + 1.5 * h(7)) + 4 * Math.cos(v * 0.17 + 6 * h(8)),
            p[2],
          ],
          r: (h(9) < 0.42 ? 8.5 : 2.2) * (0.6 + 0.6 * h(10)) * tw * (1 - 0.6 * u),
          c: mix3(c, WHITE, 0.25 * h(11)),
          a: clamp((1 - u) * 2.2) * 0.95,
          k: h(9) < 0.42 ? 1 : 0,
          core: 0.4,
          dots: 3,
        });
      }
    });

const N = 240,
  trail = (i, s, l) => {
    const v1 = Math.min(s - LEAVES[i], LASTS),
      v0 = 9;
    if (v1 <= v0 + 0.2 || s > OUT[i] + 90)
      return { pts: Array.from({ length: N + 1 }, () => [0, 0, 0, 0, 0]), c: SIX_[i].c, a: 0 };
    const fades = 1 - E.io(norm(s, 292, 326));
    return {
      c: SIX_[i].c,
      a: 1,
      pts: Array.from({ length: N + 1 }, (_, j) => {
        const v = lerp(v0, v1, j / N),
          age = s - LEAVES[i] - v,
          [x, y, near] = flies(i, v),
          far = l.eye[2] - D.T0[2] - near * 1.9,
          k = Math.exp(-((age / 62) ** 1.6)) * sstep(v, v0, v0 + 12);
        return [
          ...place(l, x, y, far),
          clamp(0.8 * k - 0.02) * fades,
          pt(far, l) * (2.5 + 2.2 * Math.exp(-age / 7) + 0.8 * (1 - k)),
        ];
      }),
    };
  };

async function build(S) {
  const dust = await ash(S, { order: 24, wound: PIERCES }),
    [set, Q, lights] = await Promise.all([
      lone(S, { order: 19, puffs: 1, look: dust.look, wound: PIERCES }),
      souls(S, { n: 1, order: 58 }),
      glints(S, { n: 460, order: 32 }),
    ]);
  Q.p.over = true;
  const plain = { x: 0, y: 0, px: 0, py: 0, vis: false },
    ground = swarm(S, { ...plain, n: 1, seg: 1, piece: SKY, shade: GROUND, order: 0 }),
    fork = trident(S, { order: 22, inWhite: true }),
    tips = trident(S, { order: 18.6, inWhite: true }),
    lines = trails(S, { n: 6, N, order: 29 }),
    life = S.add({ frag: LIFE, over: true, order: 60, vis: false, x: 640 - 51, y: 682, w: 102, h: 24 });
  ground.soft = true;

  set.ride(poseAt, when(0) - 0.5, when(100), {
    seed: 3,
    twitch: 0,
    weight: 0.45,
    lag: 0.43,
    bones: (t) => bones(tri(since(t))),
    wind: (t) => [260 + 170 * Math.sin(t * 1.3), -40 + 120 * Math.sin(t * 1.9 + 1), 110 * Math.sin(t * 1.1)],
  });
  dust.lay((T) => {
    const o = setAt(T),
      O = where(o, [0, 0, 0]),
      A = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ].map((e) => where(o, e).map((v, i) => v - O[i])),
      on = (d) => A.map((a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2]),
      from = (p) => on([p[0] - O[0], p[1] - O[1], p[2] - O[2]]),
      { tubes, ears, board: q } = set.lines(when(T));
    return {
      tubes: tubes.map((q) => ({ P: q.P.map(from), N: q.N.map(on) })),
      ears: ears.map((L) => L.map(from)),
      board: { at: from(q.at), X: on(q.X), Y: on(q.Y) },
    };
  });

  const across = (l, x, y) => {
    const far = l.eye[2] - D.T0[2],
      a = place(l, 640, 360, far),
      b = place(l, 640 + x, 360 + y, far);
    return b.map((v, i) => v - a[i]);
  };
  let left = [];
  return {
    dom(t, fx) {
      const s = since(t),
        l = lens(s),
        lit = white(s) ** 2.2;
      set.set(t, { stumps: false, rack: false, pierced: 1, smoke: 0, sparks: 0, bits: [], light: {}, front: false });
      fx.exposure = 260 ** (1 - E.slow(norm(s, 1, 44)));
      Object.assign(fx, { vignette: lerp(0.22, 0.12, norm(s, 0, 40)), bloom: 0.2, chroma: 0.0006, grain: 0.016 });
      fx.trip =
        lit > 0.01
          ? [
              {
                frag: SHADOWS,
                v0: [LIGHT[0] / 1280, LIGHT[1] / 720, 0.42, 0.5],
                v1: [Math.max(lit * 0.93, 1e-3), 0, 0, 0],
              },
            ]
          : [];
      lines.set(s > LEAVES[0] && s < OUT[5] + 90 ? SIX_.map((_, i) => trail(i, s, l)) : []);
    },
    pose(t, c, world) {
      const s = since(t),
        l = lens(s),
        b = tri(s),
        FAR = l.eye[2] - D.T0[2];
      world.bg = [0, 0, 0, 1];
      aim(c, l);
      shift(c, l);
      ground.vis = true;
      ground.v0 = [white(s), t % 600, 0.6 * E.io(norm(s, 320, 392)), 0];
      ground.v1 = [LIGHT[0] / 1280, LIGHT[1] / 720, 0.5, 0.52];
      if (s < 136) {
        set.show(t, 0.5);
        set.plates[2].vis = false;
      } else for (const p of set.plates) p.vis = false;
      for (const p of set.lit) p.v5 = [s, 1, 0, 0];
      dust.show(s, { axes: axes(s), wind: across(l, 74, -50), lasts: 7 });
      {
        const two = s < 137,
          look =
            s > MELTS[1] + 50
              ? null
              : {
                  ...b,
                  parts: NEON.map((k, i) => [...mix3(k, WHITE, E.io(norm(s, PALES(i), PALES(i) + PALING))), 1.02]),
                  pale: 1,
                  clock: s * SIX,
                  air: 0.62,
                  reach: 0.9,
                  mist: 0.6,
                  melting: Math.max(0, s - MELTS[0]),
                  melts: MELTS[1] - MELTS[0],
                  wind: across(l, 92, -50),
                  lasts: 3.1,
                  night: 1 - white(s),
                };
        fork.show(two ? { ...look, span: [-99, 186], airs: [-99, 178], air: 0.52 } : look);
        tips.show(two ? { ...look, span: [186, 999], airs: [191, 999] } : null);
      }

      lines.show();
      left = [];
      SIX_.forEach(({ c: ink }, i) => {
        const v = s - LEAVES[i];
        if (v < 0 || v > LASTS + 0.01) return;
        const px = flies(i, v),
          up = E.io(norm(v, 0, 12)),
          k = 1 - E.in(norm(v, LASTS - 5, LASTS)),
          glow = 0.85 + 0.15 * Math.sin(v * 0.62 + i * 2),
          h = 20 * up * (0.55 + 0.45 * k);
        left.push(
          { px, r: 58 * up * glow, c: ink, a: 0.62 * up * k, k: 2 },
          {
            px,
            r: h,
            c: ink,
            a: Math.min(1, 3 * up),
            k: 3,
            turn: 0.1 * Math.sin(v * 0.23 + i),
            core: (v * 0.03 + i * 0.37) % 1,
          },
        );
      });
      sparks(left, s, (i) => flies(i, LASTS));
      lights.set(
        left.map((q) => {
          const far = FAR - q.px[2] * 1.9;
          return { ...q, at: place(l, q.px[0], q.px[1], far), r: q.r * pt(far, l) };
        }),
        c,
      );
      const h = heart(s);
      Q.set([{ at: [...h.at, 0], h: h.h, tile: [0, 0], clock: t, a: dims(s) }], c);
      Q.p.v0 = [1, 0, 0, 0];
      Q.p.v1 = [0, 1, 0, 0];
      life.vis = s < 34;
      life.v0 = [1 - E.io(norm(s, 6, 32)), 0, 0, 0];
    },
  };
}
export const FADE = [{ id: 'fade', name: '渐远 · 纯白余韵', t0: when(0), t1: when(END), build }];
