import { line, LINE } from './pix.js';

const M = 8;

const CRY = `
float ink(vec2 u){ u = floor(u); if(u.x < 0. || u.y < 0. || u.y >= ${LINE}. || u.x >= uV2.x) return 0.; return texelFetch(uPa, ivec2(u), 0).a; }
float which(float x){ return max(-1., floor((x - uV2.y)/uV2.z)); }
vec2 off(float n){ float k = floor(uV0.z*24.); return floor((vec2(h12(vec2(n, k)), h12(vec2(n + 40., k + 9.))) - .5)*2.*uV0.w + .5); }
vec4 draw(vec2 q){
  vec2 u = floor(q/uV0.x) - ${M}., o = vec2(0.); if(uV1.x < 1. && h12(vec2(floor(u.y/2.), floor(uV0.z*30.))) > uV1.x) return vec4(0.);
  for(float d = -1.; d < 1.5; d += 1.){ float n = which(u.x) + d; if(n < -1.) continue; vec2 v = u - off(n); if(which(v.x) != n || v.x < -5. || v.x > uV2.x + 3.) continue; if(v.y > -4. && v.y < 19.) o.y = 1.; o.x = max(o.x, ink(v)); } return vec4(vec3(step(.5, o.x)), max(o.x, o.y*.97));
}`;

export function cry(S, str, { order = 63 } = {}) {
  const l = line(S, str),
    p = S.add({
      frag: CRY,
      over: true,
      order,
      vis: false,
      px: 0,
      py: 0,
      x: 0,
      y: 0,
      w: (l.w + 2 * M) * 4,
      h: (LINE + 2 * M) * 4,
      texs: [l.tex],
    });
  return {
    p,
    n: l.n,
    w: l.w,
    show(n, { x = 60, y = 480, k = 3, time = 0, shake = 0, left = 1 } = {}) {
      const m = Math.max(0, Math.min(l.n, Math.floor(n + 1e-6)));
      p.vis = m > 0 && left > 0;
      if (!p.vis) return;
      Object.assign(p, {
        x: x - M * k,
        y: y - M * k,
        w: (l.w + 2 * M) * k,
        h: (LINE + 2 * M) * k,
        v0: [k, m, time, shake],
        v1: [left, 0, 0, 0],
        v2: [l.ends[m], str.startsWith('* ') ? 16 : 0, /[^ -~]/.test(str) ? 17 : 8, 0],
      });
    },
  };
}
