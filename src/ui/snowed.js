const STATIC = `
vec3 face(float i, vec2 u){ if(u.x < 0. || u.y < 0. || u.x > 99. || u.y > 105.) return vec3(1.); return texelFetch(uPa, ivec2(mod(i, 10.)*100., floor(i/10.)*106.) + ivec2(u), 0).rgb; }
vec4 draw(vec2 q){
  if(uV2.z > .5){ vec2 e = abs(q/uSize*2. - 1.); if(pow(e.x, 5.) + pow(e.y, 5.) > 1.) return vec4(0.); } q -= uV1.yz;
  float row = floor(q.y/1.5), slip = (h12(vec2(row*.137, uV0.x)) - .5)*3.; vec2 g = vec2((q.x + slip)/1.7, row); float lump = floor(g.x/(1. + 2.*h12(vec2(floor(g.x/6.), row + uV0.x*1.7)))); float w = h12(vec2(lump*3.1, row) + uV0.x*vec2(7.13, 3.77));
  vec2 u = (q - vec2(640., 322. + uV2.y) + vec2(slip*1.5 + 7.*sin(q.y*.011 + uV0.w*5.), 0.))/(uV0.z*vec2(uV2.x, 1.)) + vec2(50.5, 42.); vec3 f = face(uV1.x, u); float ink = 1. - f.g, red = clamp(f.r - max(f.g, f.b), 0., 1.); vec2 o = (u - vec2(50.5, 44.))/vec2(43., 40.); float head = 1. - smoothstep(.55, 1.25, length(o));
  float roll = .5 + .5*cos(6.2832*(q.y/720. + uV0.w*.55)), l = (.17 + .62*w*w*w + .16*w)*(.80 + .30*roll*roll) + .05*(fbm(vec2(q.x*.004, q.y*.02) + uV0.x*.37) - .5);
  l *= mix(1., mix(.42, 1.28, head)*(1. - .86*ink), uV0.y); vec3 c = l*vec3(.80, .92, 1.08); c = mix(c, vec3(.95, .05, .06)*(.25 + 1.1*w), red*uV0.y*uV1.w); vec2 v = q/vec2(1280., 720.) - .5; return vec4(c*(1. - .55*dot(v, v)*2.), 1.);
}`;

export async function snowed(S, { order = 20 } = {}) {
  const p = S.add({
    frag: STATIC,
    w: 1280,
    h: 720,
    x: 0,
    y: 0,
    order,
    vis: false,
    texs: [await S.image('assets/giant/screens.png')],
  });
  return {
    p,
    show(o) {
      p.vis = !!o;
      if (!o) return;
      const { wide = 1280, tall = 720 } = o;
      Object.assign(p, {
        x: o.x - wide / 2,
        y: o.y - tall / 2,
        w: wide,
        h: tall,
        px: wide / 2,
        py: tall / 2,
        z: o.z,
        s: o.k,
        a: o.a ?? 1,
        v0: [o.tick, o.face, o.dot, o.clock],
        v1: [o.pic, (wide - 1280) / 2, (tall - 720) / 2, o.red ?? 0.9],
        v2: [o.broad ?? 1, o.low || 0, o.tube ? 1 : 0, 0],
      });
    },
  };
}
