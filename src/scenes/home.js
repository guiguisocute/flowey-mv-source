import { E, lerp, norm, sstep } from '../engine/anim.js';
import { souls } from '../ui/souls.js';
import { reel, WOUND } from '../ui/reel.js';
import { memory } from '../ui/memory.js';
import { pals } from '../ui/pals.js';
import { SHAFTS } from '../ui/light.js';
import { deck } from '../ui/deck.js';
import { line } from '../ui/pix.js';
import * as G from './goback.js';
import { MEMORIES } from './cast.js';
export * from './goback.js';

const DOT = 2.5,
  SAID = 'DATING START!',
  KS = 4.4;

const LABEL = `float on(ivec2 i){ ivec2 z = textureSize(uPa, 0); return i.x < 0 || i.y < 0 || i.x >= z.x || i.y >= z.y ? 0. : step(.5, texelFetch(uPa, i, 0).a); }
vec4 draw(vec2 q){ ivec2 i = ivec2(floor(q/uV0.x)) - 1; if(on(i) > .5) return vec4(uV1.rgb, 1.); for(int y = -1; y < 2; y++) for(int x = -1; x < 2; x++) if(on(i + ivec2(x, y)) > .5) return vec4(.16, .05, .04, 1.); return vec4(0.); }`;
async function build(S) {
  const [way, glass, mine] = await Promise.all([reel(S, { order: 0 }), deck(S), souls(S, { n: 1, order: 58 })]);
  mine.p.over = true;
  const slots = [];
  for (let i = 0; i < 2; i++)
    slots.push({ back: memory(S, { order: 6 + 4 * i }), who: await pals(S, { n: 12, order: 8 + 4 * i }) });
  const said = [...SAID].map((ch) =>
      S.add({
        frag: LABEL,
        texs: [line(S, ch).tex],
        w: 10 * KS,
        h: 22 * KS,
        order: 14,
        vis: false,
        px: 0,
        py: 0,
        v0: [KS, 0, 0, 0],
      }),
    ),
    veil = S.add({
      frag: 'vec4 draw(vec2 q){ return vec4(vec3(1.5), 1.); }',
      x: -60,
      y: -60,
      w: 1400,
      h: 840,
      order: 30,
      vis: false,
    });

  const seen = (t) =>
    MEMORIES.map((m, i) => ({ i, m, z: G.depth(t, m.at) }))
      .filter((q) => q.z > 0.15 && q.z < 9)
      .sort((a, b) => b.z - a.z);
  const place = (L, e, s) => L.map((q) => ({ ...q, at: [e[0] + q.at[0] * s, e[1] + q.at[1] * s], dot: q.dot * s })),
    glare = (t) => Math.exp(-(((t - G.LIGHT) / 0.42) ** 2));
  return {
    cuts: G.CUTS,
    dom(t, fx) {
      const w = G.wound(t),
        h = G.heart(t),
        e = G.eye(t),
        flash = glare(t),
        blank = G.white(t);
      Object.assign(fx, {
        bloom: 0.42 * (1 - blank),
        knee: 0.62,
        vignette: 0.24,
        chroma: 0.0006,
        grain: 0.016,
        shutter: 0.4,
      });
      fx.exposure = 1 + 0.5 * flash;
      fx.trip = [];
      if (G.left(t) > 0)
        fx.trip.push({
          frag: SHAFTS,
          v0: [e[0] / 1280, e[1] / 720, (0.07 + 0.1 * flash) * (1 - blank), 0.62],
          v1: [0.8, 0.955, 1, t * 0.7],
          v2: [1, 0.86, 0.58, 9],
          v3: [4 / 720, 0, 0, 0],
        });
      fx.trip.push({
        frag: WOUND,
        v0: [DOT / 720, w, t, G.run(t) * 0.11],
        v1: [0, 0, G.left(t), 0.6 + 1.2 * w],
        v2: [h.x / 1280, h.y / 720, 0.16, 0],
      });
    },
    pose(t, c, w) {
      Object.assign(c, { x: 640, y: 360, zoom: 1 });
      w.bg = [0, 0, 0, 1];
      const e = G.eye(t),
        flash = glare(t),
        last = G.MEETS[3],
        blank = G.white(t);
      way.show({
        at: e,
        run: G.run(t),
        turn: 0.035 * (t - G.START) + 0.004 * G.run(t),
        seen: 1 - sstep(t, G.LIGHT - 0.5, G.LIGHT + 0.3),
        light: lerp(0.62, 0.95, sstep(t, last - 0.6, G.LIGHT)) + 1.2 * flash,
        door: lerp(8, 60, sstep(t, last - 0.4, G.LIGHT - 0.7)) + 460 * E.in(norm(t, G.LIGHT - 0.9, G.LIGHT)),
        bri: 0.94,
        fast: G.fast(t),
      });
      veil.vis = blank > 0;
      veil.a = blank;

      const L = seen(t),
        show = (slot, q) => {
          if (!q || blank >= 1) {
            slot.back.show(null);
            slot.who.set([]);
            return;
          }
          const s = G.size(q.z),
            a = sstep(q.z, 9, 6) * (1 - sstep(s, 2.4, 4.6));
          slot.back.show({
            kind: q.i,
            at: e,
            dot: 5.4 * s,
            clock: t,
            a,
            u: t - q.m.at,
            bri: lerp(0.8, 1, sstep(q.z, 5, 1.6)),
          });
          slot.who.set(a <= 0 ? [] : place(q.m.cast(t), e, s).map((x) => ({ ...x, a: a * (x.a ?? 1) })));
        };
      show(slots[0], L.length > 1 ? L[L.length - 2] : null);
      show(slots[1], L[L.length - 1]);

      const d = L.find((q) => q.i === 0);
      said.forEach((p, i) => {
        const u = t - (G.MEETS[0] - 0.62 + (0.28 * i) / (SAID.length - 1));
        p.vis = !!d && u > 0;
        if (!p.vis) return;
        const k = G.size(d.z),
          wide = 8 * KS,
          x = (i - (SAID.length - 1) / 2) * wide,
          y = -226 - 26 * Math.exp(-u / 0.07) + 3 * Math.sin(t * 7 + i * 0.35);
        Object.assign(p, {
          x: e[0] + (x - 5 * KS) * k,
          y: e[1] + (y - 10.5 * KS) * k,
          s: k,
          a: 1 - sstep(k, 2.2, 3.4),
          v1: [1.45, 1.36, 0.86, 1],
        });
      });

      glass.show(G.counts(t), blank);
      const q = G.heart(t);
      mine.set([{ at: [q.x, q.y, 0], h: q.h, tile: [0, 0], clock: t, a: q.a }], c);
      mine.p.v0 = [1, 0, 0, 0];
      mine.p.v1 = [0, 1, 0, 0];
    },
  };
}
export const HOMEWARD = [{ id: 'home', name: '尾声 · 倒带回家', t0: G.START, t1: G.STOP, build }];
