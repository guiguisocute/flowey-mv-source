import { DOTS } from './pix.js';

export const FACE = [548, 117],
  WAY = 273,
  BAR = [14, 128];

const TINTED =
  DOTS +
  `
vec4 draw(vec2 q){ vec2 k = uV0.zw/uSize; vec4 c = dots(uPa, q*k, (abs(gx) + abs(gy))*k, uV0); c.rgb = mix(c.rgb*uV1.rgb, vec3(c.a), uV1.a); return c; }`;

export async function target(S, { n = 8, order = 48.4 } = {}) {
  const tex = await S.image('assets/fight/target.png', true),
    make = (rect, k) =>
      S.add({
        frag: TINTED,
        texs: [tex],
        w: rect[2],
        h: rect[3],
        x: 0,
        y: 0,
        z: 0,
        v0: rect,
        v1: [1, 1, 1, 0],
        order: order + 0.01 * k,
        vis: false,
      }),
    face = make([0, 0, ...FACE], 0),
    bars = Array.from({ length: n }, (_, i) => make([0, 118, ...BAR], 1 + i));
  const put = (p, x, y, z, o) => Object.assign(p, { vis: (o.a ?? 1) > 0.003, x: x - p.w / 2, y: y - p.h / 2, z, ...o });
  return {
    p: face,
    show(q) {
      face.vis = false;
      for (const b of bars) b.vis = false;
      if (!q || q.open <= 0 || q.thin <= 0) return;
      const [x, y, z] = q.at,
        { s, open = 1, thin = 1, a = 1, white = 0 } = q,
        L = q.bars || [];
      if (L.length > n) throw new Error(`target: ${L.length} bars of ${n}`);
      put(face, x, y, z, {
        s,
        sx: thin * Math.min(1, 0.3 + 1.4 * open),
        sy: Math.max(0.03, open),
        a,
        v1: [1, 1, 1, white],
      });
      L.forEach((b, i) =>
        put(bars[i], x + b.u * WAY * s * thin, y, z, {
          s,
          sx: b.sx ?? 1,
          sy: (b.sy ?? 1) * open,
          a: a * (b.a ?? 1),
          v0: [b.turned ? 16 : 0, 118, ...BAR],
          v1: [...(b.c || [1, 1, 1]), b.white || 0],
        }),
      );
    },
  };
}
