const PULLED = `
vec2 turn(vec2 q, float a){ float c = cos(a), s = sin(a); return vec2(q.x*c - q.y*s, q.x*s + q.y*c); }
float whole(vec2 q){ return max(abs(q.x), abs(q.y)) >= .5 ? 0. : step(.5, textureLod(uPa, (.5 + q*.875)*vec2(1./7., .5), 0.).a); }

vec2 red(vec2 p){
  float r = length(p); if(uV3.w != 0.) p = turn(p, -uV3.w*min(r*2., 1.6)); vec2 d = uV1.xy, n = vec2(-d.y, d.x); float u = -dot(p, d), v = dot(p, n), far = abs(u); bool rear = u > 0.; float L = rear ? uV2.y : uV2.x, R = .62*max(1., max(uV2.z, uV2.w)), e = clamp(far/(R + L), 0., 1.4);
  v -= rear ? uV3.x*e*e + uV3.y*e*sin(e*5.5 - uV3.z) : uV5.z*sin(3.1416*min(e, 1.));
  float row = floor(v*uV0.z/uV0.w + .5), one = h12(vec2(row + 57., uV1.w)), two = h12(vec2(row + 91., uV1.w*1.7 + 3.)), l = L*(1. - uV4.x*.72*one + uV4.x*.45*two*two), m = l < .002 ? far : R*R*(-1. + sqrt(1. + 4.*l*far/(R*R)))/(2.*l), c = cos(rear ? uV5.y*pow(e, 1.25) : uV5.x*e*e), w = mix(1., .86, min(e, 1.)*min(L, 1.))*(c < 0. ? -1. : 1.)*max(abs(c), .28);
  if(m < R && whole(turn(-d*sign(u)*m + n*v/w, -uV1.z)/uV2.wz) > .5) return vec2(c < 0. ? 2. : 1., rear && L > .02 ? 1. - smoothstep(.46, .54 + .92*L, far) : 1.);
  return vec2(0.);
}
vec4 at(vec2 q){ vec2 k = red((floor((q - uV0.xy)/uV0.w) + .5)*uV0.w/uV0.z); return (k.x > 1.5 ? vec4(.56, 0., .035, 1.) : k.x > .5 ? vec4(1., 0., 0., 1.) : vec4(0.))*k.y; }
vec4 draw(vec2 q){
  vec2 x = dFdx(q)*.25, y = dFdy(q)*.25; float reach = uV0.z*(1.6 + 1.6*max(uV2.x, uV2.y) + .6*uV2.w + abs(uV3.x)); if(max(abs(q.x - uV0.x), abs(q.y - uV0.y)) > reach) return vec4(0.);
  vec4 o = (at(q - x - y) + at(q + x - y) + at(q - x + y) + at(q + x + y))*.25;
  if(uV4.y != 0. && o.a < 1.){ float b = abs(uV4.y)*uV0.w, rim = 0.; for(int i = 0; i < 8; i++){ float a = float(i)*.7853982; rim = max(rim, at(q + vec2(cos(a), sin(a))*b*(i%2 == 0 ? 1. : 1.35)).a); } o += vec4(vec3(step(0., uV4.y)), 1.)*rim*(1. - o.a); }
  return o;
}`;

export const CALM = {
  way: [0, -1],
  turn: 0,
  nose: 0,
  tail: 0,
  long: 1,
  wide: 1,
  hang: 0,
  wave: 0,
  run: 0,
  stirred: 0,
  torn: 0,
  rim: 0,
  wrung: [0, 0],
  aside: 0,
  n: 0,
};

export async function pulled(S, { order = 58 } = {}) {
  const sheet = await S.image('assets/calm/souls.png', true),
    p = S.add({ frag: PULLED, texs: [sheet], w: 1280, h: 720, x: 0, y: 0, order, over: true, vis: false });
  return {
    p,
    set(o) {
      p.vis = !!o;
      if (!o) return;
      const q = { ...CALM, ...o };
      p.v0 = [q.at[0], q.at[1], q.h, q.h / 16];
      p.v1 = [...q.way, q.turn, q.n % 997];
      p.v2 = [q.nose, q.tail, q.long, q.wide];
      p.v3 = [q.hang, q.wave, q.run, q.stirred];
      p.v4 = [q.torn, q.rim, 0, 0];
      p.v5 = [...q.wrung, q.aside, 0];
    },
  };
}
