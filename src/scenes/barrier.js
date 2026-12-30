import { souls } from '../ui/souls.js';
import { deck } from '../ui/deck.js';
import { sprite, text, shown } from '../ui/pix.js';
import { HOME } from '../data/home.js';
import { CELL, LATE, ROUND, WAVE } from '../data/barrier.js';
import * as G from './goback.js';

const PX = 1.5,
  SHEET = 'assets/calm/home.png';

const WALLS = `
float wave(float u){ float x = fract(u)*40., i = floor(x); int a = int(i), b = int(mod(i + 1., 40.)); return mix(uX[a/4][a%4], uX[b/4][b%4], x - i); }
float un(float g){ float y = pow(g, 2.2); if(y > .82) y = .82 - .24*log(max(1. - (y - .82)/.18, 1e-3)); return pow(y, 1./2.2); }
vec4 draw(vec2 q){
  ivec2 i = clamp(ivec2(floor((q - vec2(${(60 + 160).toFixed(1)}, ${(60).toFixed(1)}))/${(CELL * PX).toFixed(2)})), ivec2(0), textureSize(uPa, 0) - 1); vec3 c = texelFetch(uPa, i, 0).rgb; float late = c.b*${LATE.toFixed(3)};
  float w = 1. - mix(uV0.y, 1., smoothstep(.05, .34, late))*(1. - wave(uV0.x - late)); return vec4(vec3(un(clamp(mix(c.r, c.g, w), 0., 1.))), 1.);
}`;

const BOX =
  'vec4 draw(vec2 q){ vec2 e = min(q, uSize - q); return vec4(min(e.x, e.y) < uV0.x ? uV1.rgb : vec3(0.), 1.); }';
const FIELD = { x: 256, y: 160 / 3, w: 2312 / 3, h: 608 / 3 },
  INK = [0.91, 0.894, 0.941],
  GOLD = [1, 0.882, 0.29],
  K = 8 / 3;

async function build(S) {
  const [map, sheet, glass, mine] = await Promise.all([
      S.image('assets/calm/barrier.png'),
      S.image(SHEET, true),
      deck(S),
      souls(S, { n: 1, order: 70 }),
    ]),
    over = (p) => {
      p.over = true;
      return p;
    };
  over(mine.p);
  S.add({
    frag: WALLS,
    many: 17,
    more: [...WAVE, ...Array(28).fill(0)],
    texs: [map],
    x: -60,
    y: -60,
    w: 1400,
    h: 840,
    order: 0,
    name: 'walls',
  });
  const walls = S.plates.at(-1);
  const stand = (name, [x, y], order) => {
      const c = HOME[name];
      return sprite(S, sheet, {
        rect: c.slice(0, 4),
        k: G.DOT,
        x: x - c[4] * G.DOT,
        y: y - c[5] * G.DOT,
        order,
        vis: false,
      });
    },
    away = stand('asg_back0', G.KING, 10),
    here = stand('asg_down0', G.KING, 10),
    child = stand('fri_back0', G.CHILD, 12);
  const field = over(S.add({ frag: BOX, ...FIELD, order: 60, vis: false, v0: [20 / 3, 0, 0, 0], v1: [...INK, 1] })),
    put = (lines, dx, dy, o = {}) => {
      const T = text(S, lines, {
        x: FIELD.x + dx,
        y: FIELD.y + dy,
        k: K,
        color: INK,
        lead: 18,
        gap: 0,
        order: 62,
        ...o,
      });
      T.P.forEach(over);
      return T;
    };
  const star = put(['*'], 112 / 3, 88 / 3),
    says = G.SAYS.map((q) => put(q.en, 80, 88 / 3)),
    both = G.ASKS.s.map((s, i) => put([s], 200 + 280 * i, 280 / 3));
  return {
    cuts: G.CUTS,
    dom(t, fx) {
      Object.assign(fx, { bloom: 0, vignette: 0, chroma: 0, grain: 0.004, shutter: 0.2, white: 1 - G.there(t) });
    },
    pose(t, c, w) {
      Object.assign(c, G.lens(t));
      w.bg = [1.5, 1.5, 1.5, 1];
      walls.v0 = [G.wave(t, ROUND), G.PALE, 0, 0];
      away.vis = t < G.TURNS;
      here.vis = !away.vis;
      child.vis = true;

      field.vis = t >= G.SAYS[0].t0 && t < G.SAYS.at(-1).t1;
      const now = G.SAYS.findIndex((q) => t >= q.t0 && t < q.t1),
        ask = t >= G.ASKS.t0 && t < G.ASKS.t1;
      star.show(now >= 0 ? 1 : 0);
      says.forEach((T, i) => T.show(i === now ? shown(G.SAYS[i].shows, t) : 0));
      both.forEach((T, i) => {
        T.show(ask ? 9 : 0, i === 0 && t >= G.ASKS.picks ? { v1: [...GOLD, 1] } : {});
      });
      const q = G.heart(t);
      mine.set(q.a > 0 ? [{ at: [q.x, q.y, 0], h: q.h, tile: [0, 0], clock: t, a: q.a }] : [], c);
      mine.p.v0 = [1, 0, 0, 0];
      mine.p.v1 = [0, 1, 0, 0];
      glass.show(G.counts(t), 1);
    },
  };
}
export const BARRIER = [{ id: 'barrier', name: '尾声 · 结界', t0: G.STOP, t1: G.BLACK, build }];
