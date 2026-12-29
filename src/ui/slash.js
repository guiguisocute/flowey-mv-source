const DOT = `float hz(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y)*a.z); }
const vec3 PINK = vec3(.96, .26, .41), DEEP = vec3(.52, .045, .17);`;

const BLADE =
  DOT +
  `
vec4 draw(vec2 q){
  vec2 c = (floor(q/uV0.y) + .5)*uV0.y; float u = c.x/uSize.x, k = u*2. - 1., half_ = uV0.x*pow(max(sin(3.14159*pow(u, .80)), 0.), .72)*smoothstep(uV1.z - .02, uV1.z + .34, u);
  float step_ = floor(c.x/(uV0.y*7.)), jag = (hz(vec2(step_, uV0.w)) - .5)*uV0.y*3.2*min(1., half_/(uV0.y*3.)), y = c.y - uSize.y*.5 - uV1.x*(k*k - .45) + jag, in_ = half_ - abs(y);
  if(half_ < uV0.y*.5 || in_ < -1.6*uV0.y) return vec4(0.); if(uV0.z > 0. && hz(floor(q/(uV0.y*3.)) + uV0.w*7.) < uV0.z*(.55 + .9*hz(vec2(step_, 3.)))) return vec4(0.);
  if(in_ < 0.) return vec4(0., 0., 0., 1.); return vec4(abs(y) < half_*uV1.y ? vec3(1.) : y > half_*.34 ? DEEP : PINK, 1.);
}`;

const GLINT =
  DOT +
  `
vec4 draw(vec2 q){ vec2 c = abs((floor(q/uV0.y) + .5)*uV0.y - uSize*.5)/max(uV0.x, 1.); float k = pow(c.x*1.5, .42) + pow(c.y, .42); if(uV0.x < 1. || k > 1.10) return vec4(0.); return vec4((k > .98 ? PINK : vec3(1.))*uV0.z, 1.); }`;

const LIFE = [
    [30, 0.92, 0, 0],
    [50, 0.62, 0, 0],
    [44, 0.34, 0, 0],
    [37, 0.16, 0.06, 0],
    [31, 0, 0.2, 0.04],
    [27, 0, 0.32, 0.16],
    [23, 0, 0.44, 0.32],
    [19, 0, 0.55, 0.5],
    [15, 0, 0.66, 0.68],
    [11, 0, 0.76, 0.84],
  ],
  SLIP = [0.018, 0.03, 0.024, 0.013, 0.005];

export const slipped = (u) => (u < 0 ? 0 : SLIP[Math.floor(u * 30 + 1e-6)] || 0);

export function slash(S, { order = 19.5 } = {}) {
  const W = 1000,
    H = 460,
    mk = (k) => S.add({ frag: BLADE, w: W * k, h: H * k, order, vis: false }),
    all = [mk(1), mk(0.66)],
    star = S.add({ frag: GLINT, w: 220, h: 220, order: order + 0.1, vis: false });
  let q = null;
  return {
    set(v) {
      q = v;
    },
    show() {
      all.forEach((p, i) => {
        const n = q && q.u !== null && q.u !== undefined ? Math.floor(q.u * 30 + 1e-6) - (i ? 1 : 0) : -1,
          L = LIFE[n];
        p.vis = !!L;
        if (!L) return;
        const a = (q.turn * Math.PI) / 180,
          off = [0, -74][i],
          on = [0, -40][i];
        p.x = q.at[0] + on * Math.cos(a) - off * Math.sin(a) - p.w / 2;
        p.y = q.at[1] + on * Math.sin(a) + off * Math.cos(a) - p.h / 2;
        p.z = q.at[2] + i;
        p.rz = q.turn;
        p.v0 = [L[0] * (i ? 0.17 : 1.12), 2.4, Math.min(1, L[3] * (i ? 1.5 : 1)), 3 + i];
        p.v1 = [[-104, -52][i], L[1], L[2], 0];
      });
      const s = q && q.shine > 0 ? q.shine : 0;
      star.vis = s > 0;
      if (s > 0) {
        star.x = q.glint[0] - 110;
        star.y = q.glint[1] - 110;
        star.z = q.at[2] + 4;
        star.v0 = [78 * s, 2.4, q.gain ?? 1, 0];
      }
    },
  };
}
