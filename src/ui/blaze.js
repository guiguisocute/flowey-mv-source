const DRAW = `

float tongues(vec2 p, float t, float H, float w, float n){
  float o = -9., X = p.x/w, i0 = floor(X); for(float j = -1.; j <= 1.; j++){ float i = i0 + j, a = h12(vec2(i + 50., n)), b = h12(vec2(i + 50., n + 5.)), f = vn(vec2(i*1.7 + n, t*(1.9 + 1.3*a))), h = H*(.34 + .34*a*a + .36*f), foot = i + .5 + .34*(b - .5), lean = (vn(vec2(i*2.3 + n*3., t*1.5)) - .5)*1.5;
    float y = p.y/h; if(y < 1.){ float c = foot + lean*y*y + .34*y*sin(y*4.6 - t*8. + i*2.6), half_ = (.66 + .20*b)*pow(1. - max(y, 0.), .80)*(1. + .34*sin(3.1416*min(1., y*1.7 + .12)) - .30*smoothstep(.45, 1., y)); o = max(o, (half_ - abs(X - c))*w); }
    float u = fract(t*(.62 + .3*b) + a*7.), k = floor(t*(.62 + .3*b) + a*7.), z = h12(vec2(i + 9., k + n)); if(z < .62){ vec2 q = vec2((X - foot - lean*(.8 + .6*u) - .5*(z/.62 - .5))*w, p.y - h*(.94 + .55*u)); float r = w*.17*(1. - u)*(.7 + z); o = max(o, r - abs(q.x)*1.25 - abs(q.y)*.72); } }
  return o;
}
vec4 draw(vec2 q){
  float D = uV0.x, t = floor(uV0.y*12.)/12.; vec2 Z = floor(uSize/D), g = floor(q/D); if(uV2.w > 0.){ vec2 o = (g + .5)*D - uV2.yz; o.y *= o.y < 0. ? .62 : 1.; float w = atan(o.y, o.x); if(length(o) < uV2.w*(.80 + .40*vn(vec2(w*2.3 + 7., t*3.1)) + .12*vn(vec2(w*7., t*5.)))) return vec4(0.); } g.y = Z.y - 1. - g.y; float under = uV2.x > 1.5 ? uV2.x : 0., high = 1.; g.y -= under; if(uV3.x > 0.){ high = smoothstep(1., .30, abs(g.x/Z.x - uV3.y)*2.); g.y += floor(uV3.x*(1. - high)); } float run = uV1.y*1.25, H = uV0.z*smoothstep(run, run - .22, abs(g.x/Z.x - uV1.x))*uV1.z*pow(high, .7); if(uV2.x > .5 && uV2.x < 1.5){ H *= smoothstep(1., .72, abs(g.x/Z.x - uV1.x)); g.y -= floor(7.*vn(vec2(g.x*.11 + uV0.w, t*.7)) + 3.*vn(vec2(g.x*.4, uV0.w))); if(g.y < 0.) return vec4(0.); } float l = pow(clamp(H/90., .55, 2.4), .42); if(H < 2.) return vec4(0.);
  if(g.y < 0. && under > 0.){ float f = vn(vec2(g.x*.10 + uV0.w, g.y*.055 + t*2.6)) + .35*vn(vec2(g.x*.31, g.y*.13 + t*4.)), k = -g.y/under; bool far = uV1.w > .5; if(-g.y < 15.*vn(vec2(g.x*.13 + uV0.w, t*1.3)) - 2.) return vec4(far ? vec3(1., .80, .08) : vec3(1.), 1.); return vec4(f > 1.02 - .10*k ? (far ? vec3(1., .80, .08) : vec3(1.)) : f > .66 + .16*k ? (far ? vec3(1., .46, .02) : vec3(1., .80, .08)) : (far ? vec3(.94, .22, .01) : vec3(1., .42, .03)), 1.); }
  float a = floor(5.*sin(t*1.7 + uV0.w)), b = floor(6.*sin(t*1.3 + 2. + uV0.w)); bool far = uV1.w > .5;
  if(tongues(g + vec2(3.*b, 0.), t*1.15, H*(uV2.x > .5 ? .17 : .30), 13.*l, uV0.w + 21.) > 0.) return vec4(far ? vec3(1., .80, .08) : vec3(1.), 1.);
  if(tongues(g - vec2(2.*a, 0.), t*1.05, H*.64, 16.*l, uV0.w + 11.) > 0.) return vec4(far ? vec3(1., .46, .02) : vec3(1., .80, .08), 1.);
  if(tongues(g + vec2(a, 0.), t, H, 19.*l, uV0.w) > 0.) return vec4(far ? vec3(.94, .22, .01) : vec3(1., .42, .03), 1.); return vec4(0.);
}`;

const BLADE = `
vec4 draw(vec2 q){
  float D = uV0.z, t = floor(uV0.w*15.); vec2 p = (floor(q/D) + .5)*D - uSize*.5, e = p/uV0.xy; float r = length(e), u = abs(atan(e.x, -e.y))/3.14159265; if(r < .2 || u < uV1.x || u > uV1.y) return vec4(0.); float tear = vn(vec2(u*15. + (e.x > 0. ? 60. : 0.), 2.)) - uV2.x; if(uV2.x > 0. && tear < 0.) return vec4(0.);
  float k = (u - uV1.x)/max(uV1.y - uV1.x, .001), lick = vn(vec2(u*24. + (e.x > 0. ? 40. : 0.) - t*.8, t*.6)), w = uV1.z*pow(k, .7)*min(1., .3 + 8.*(1. - k))*(uV2.x > 0. ? min(1., tear*4. + .25) : 1.), d = (r - 1.)*length(p)/r/D; float v = (d > 0. ? d/(1. + uV1.w*lick) : -1.3*d)/max(w, .01);
  return v > 1. ? vec4(0.) : vec4(v < .34 ? vec3(1.) : v < .68 ? vec3(1., .80, .08) : vec3(1., .36, .03), 1.);
}`;

export function blades(S, { order = 23.8 } = {}) {
  const p = S.add({ frag: BLADE, w: 10, h: 10, x: 0, y: 0, z: 0, order, vis: false });
  return {
    p,
    show(o) {
      p.vis = !!o && o.to > o.from && o.w > 0.3;
      if (!p.vis) return;
      const m = 3 * o.w * o.dot,
        w = 2 * (o.rx + m),
        h = 2 * (o.ry + m);
      Object.assign(p, {
        x: o.at[0] - w / 2,
        y: o.at[1] - h / 2,
        z: o.at[2],
        w,
        h,
        px: 0,
        py: 0,
        v0: [o.rx, o.ry, o.dot, o.clock],
        v1: [o.from, o.to, o.w, o.lick ?? 1.2],
        v2: [o.torn || 0, 0, 0, 0],
      });
    },
  };
}

export function sea(S, { order = 22 } = {}) {
  const p = S.add({ frag: DRAW, w: 10, h: 10, x: 0, y: 0, z: 0, order, vis: false });
  return {
    p,
    show(o) {
      p.vis = !!o && (o.spread ?? 1) > 0 && (o.left ?? 1) > 0;
      if (!p.vis) return;
      const low = (o.under || 0) * o.dot;
      Object.assign(p, {
        x: o.x - o.w / 2,
        y: o.y - o.h,
        z: o.z,
        w: o.w,
        h: o.h + low,
        rz: o.tilt || 0,
        px: o.tilt ? o.w * (o.from ?? 0.5) : 0,
        py: o.tilt ? o.h : 0,
        v0: [o.dot, o.clock, o.tall, o.seed || 0],
        v1: [o.from ?? 0.5, o.spread ?? 1, o.left ?? 1, o.far ? 1 : 0],
        v2: [
          o.tilt ? 1 : o.under || 0,
          ...(o.room ? [o.room[0] - o.x + o.w / 2, o.room[1] - o.y + o.h, o.room[2]] : [0, 0, 0]),
        ],
        v3: o.hill ? [...o.hill, 0, 0] : [0, 0, 0, 0],
      });
    },
  };
}
