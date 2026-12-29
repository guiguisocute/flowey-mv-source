import { glass, GW, GH, GK } from './crack.js';

const LINES = `
float opens(ivec2 c){ if(c.x < 0 || c.y < 0 || c.x > ${GW - 1} || c.y > ${GH - 1}) return 9.; vec4 v = texelFetch(uPa, c, 0)*255.; return (v.r*256. + v.g)/65535.*2.; }
vec4 draw(vec2 q){ if(uV0.x <= 0.) return vec4(0.); ivec2 c = ivec2(floor(q/${GK}.)); if(opens(c) <= uV0.x) return vec4(vec3(.93, .98, 1.)*uV0.y, 1.); return opens(c - ivec2(1, 1)) <= uV0.x || opens(c - ivec2(0, 1)) <= uV0.x ? vec4(0., 0., 0., .62) : vec4(0.); }`;

export function knocks(S, at, { seed = 11, order = 45.05, rays = 7, rings = [] } = {}) {
  const L = at.map(([x, y], i) =>
    S.add({
      frag: LINES,
      w: 1280,
      h: 720,
      x: 0,
      y: 0,
      px: 0,
      py: 0,
      order: order + i * 0.01,
      vis: false,
      texs: [
        glass(S, {
          x: x / GK,
          y: y / GK,
          seed: seed + i * 17,
          rays: rays + (i % 2) * 2,
          rings,
          wide: 0.9,
          bend: 0.34,
          sides: 0.34,
          knots: 0.6,
        }).tex,
      ],
    }),
  );
  return {
    put(q, k = []) {
      L.forEach((p, i) => {
        p.vis = !!q && k[i] > 0;
        if (p.vis) Object.assign(p, { x: q.x, y: q.y, z: q.z, s: q.s, v0: [k[i], 0.95, 0, 0] });
      });
    },
  };
}
