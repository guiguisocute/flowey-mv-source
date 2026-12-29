const DRAW = `
vec4 draw(vec2 q){
  float D = uV0.x, t = floor(uV0.y*12.)/12., n = uV0.z; vec2 g = floor(q/D); float d = uSize.x/D - g.x - uV0.w - 15.*vn(vec2(g.y*.030 + n, t*.6)) - 7.*vn(vec2(g.y*.11, t*1.5 + n)); if(d < 0.) return vec4(0.);
  vec2 p = vec2(g.x*.048, g.y*.021); float f = vn(p + vec2(n, -t*1.1)) + .45*vn(p*2.6 + vec2(n - t*.5, t*.8)) + .42*smoothstep(20., 0., d);
  return vec4(f > 1.12 ? vec3(1., .86, .30) : f > .92 ? vec3(1., .56, .04) : f > .58 ? vec3(.90, .25, .01) : vec3(.56, .09, .01), 1.);
}`;

export function burning(S, { order = 17.3 } = {}) {
  const p = S.add({ frag: DRAW, w: 10, h: 10, x: 0, y: 0, z: 0, order, vis: false });
  return {
    p,
    show(o) {
      p.vis = !!o;
      if (o)
        Object.assign(p, {
          x: o.x,
          y: o.y,
          z: o.z,
          w: o.w,
          h: o.deep,
          px: 0,
          py: 0,
          rx: 90,
          v0: [o.dot, o.clock, o.seed || 0, o.back || 0],
        });
    },
  };
}
