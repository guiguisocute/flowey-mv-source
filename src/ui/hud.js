import { HALL, sprite } from './pix.js';

const K = 1.2;

export const PLACE = {
  name: [292, 636, 128, 28],
  life: [536, 636, 212, 28],
  fight: [292, 664, 132, 52],
  act: [480, 664, 132, 52],
  item: [668, 664, 132, 52],
  mercy: [856, 664, 132, 52],
};
export async function hud(S) {
  const [t, n] = await Promise.all([S.image(HALL + 'buttons.png', true), S.image(HALL + 'digits.png', true)]),
    P = [],
    add = (part, p) => {
      P.push({ p, part, cx: p.x + p.w / 2, cy: p.y + p.h / 2, x: p.x, y: p.y });
      return p;
    },
    o = { k: K, order: 52, vis: false },
    y = 643;
  const plain = (part, x, y, w, h, c) =>
    add(
      part,
      S.add({
        frag: 'vec4 draw(vec2 q){ return vec4(uV0.rgb, 1.); }',
        x,
        y,
        w,
        h,
        order: 52,
        vis: false,
        v0: [...c, 0],
      }),
    );
  ['fight', 'act', 'item', 'mercy'].forEach((k, i) =>
    add(k, sprite(S, t, { ...o, rect: [i * 110, 0, 110, 42], x: PLACE[k][0], y: PLACE[k][1] + 1 })),
  );
  add('name', sprite(S, t, { ...o, rect: [0, 86, 52, 12], x: 292, y }));
  add('name', sprite(S, t, { ...o, rect: [74, 86, 42, 12], x: 372, y }));
  add('life', sprite(S, t, { ...o, rect: [246, 86, 23, 12], x: 540, y: y + 1 }));
  plain('life', 576, 640, 44, 20, [0.75, 0, 0]);
  const bar = plain('life', 576, 640, 44, 20, [1, 1, 0]),
    two = [0, 1].map((i) => add('life', sprite(S, n, { ...o, rect: [0, 0, 8, 10], x: 634 + 14.4 * i, y: y + 2.4 })));
  add('life', sprite(S, t, { ...o, rect: [178, 86, 44, 12], x: 677.2, y }));
  let hp = 15;
  return {
    plates: P.map((q) => q.p),
    life(v) {
      hp = v;
    },

    put(t, { since, lift, at = null }) {
      for (const q of P) {
        const [x, , w] = PLACE[q.part],
          mx = x + w / 2,
          s = since(mx);
        if (s <= 0 || (s > 0.05 && s < 0.083)) {
          q.p.vis = false;
          continue;
        }
        const up = lift(mx),
          a = Math.atan2(lift(mx - 20) - lift(mx + 20), 40),
          dx = q.cx - mx,
          dy = q.cy - 676,
          cx = mx + dx * Math.cos(a) - dy * Math.sin(a),
          cy = 676 - up + dx * Math.sin(a) + dy * Math.cos(a),
          [X, Y, m] = at ? at(cx, cy) : [cx, cy, 1];
        Object.assign(q.p, {
          vis: true,
          over: !at,
          x: X - q.p.w / 2,
          y: Y - q.p.h / 2,
          rz: (a * 180) / Math.PI,
          s: 1 / m,
        });
      }
      bar.clip = [0, 0, Math.max(0.01, (44 * hp) / 20), 20];
      const d = hp > 9 ? [Math.floor(hp / 10), hp % 10] : [hp, -1];
      two.forEach((p, i) => {
        if (d[i] < 0) p.vis = false;
        else p.v0 = [d[i] * 8, 0, 8, 10];
      });
    },
  };
}
