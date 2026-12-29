import { clamp } from '../engine/anim.js';

export const MX = 160,
  MY = 500,
  W = 1280,
  H = 720;
const SIZE = `const vec2 M = vec2(${MX}., ${MY}.);`;

const LAND =
  SIZE +
  `
float n1(float x){ return vn(vec2(x, 7.3)); }
float dune(float x){ float b = 1. - abs(2.*n1(x*1.7 + 4.) - 1.); return .58*n1(x) + .42*b*b; }
float butte(float x, float c, float w, float h){ float d = abs(x - c) - w; return h*max((1. - smoothstep(-1., 4., d + 2.5*(vn(vec2(x/7., c)) - .5)))*(1. - .06*step(.5, vn(vec2(x/11., c)))), .44*(1. - smoothstep(0., w*.7 + 30., d))); }
float mesa(float x){ return max(max(butte(x, 150., 58., 92.), butte(x, 262., 10., 104.)), max(max(butte(x, 1012., 66., 80.), butte(x, 1130., 17., 118.)), butte(x, 884., 7., 58.))); }

float seg(vec2 p, vec2 a, vec2 b){ vec2 v = b - a, w = p - a; return length(w - v*clamp(dot(w, v)/dot(v, v), 0., 1.)); }
float cactus(vec2 v, float a){ float d = seg(v, vec2(0., -.1), vec2(0., .92)) - .072, l = min(seg(v, vec2(0., a), vec2(-.19, a + .02)), seg(v, vec2(-.19, a + .02), vec2(-.20, a + .30))) - .046, r = min(seg(v, vec2(0., a + .14), vec2(.17, a + .16)), seg(v, vec2(.17, a + .16), vec2(.18, a + .36))) - .040; return min(d, min(l, r)); }
vec4 draw(vec2 q){
  vec2 p = q - M, s = uV1.xy; float R = uV1.z, away = length(p - s), T = .055 + .15*pow(vn(p/vec2(58., 90.)), 2.) + .08*vn(vec2(p.x/2.6, p.y/120.)); T *= 1. - .8*smoothstep(R*1.4, R*.8, away);

  float wide = length((p - s)*vec2(.80, 1.15)), c = vn(vec2(p.x/330. + .6*vn(p/90.) + uV0.z*.02, p.y/17.)), d = vn(vec2(p.x/120. - uV0.z*.03, p.y/7.)); T += uV2.y*(1. - uV2.z)*(.42*smoothstep(260., 860., wide) + 1.5*smoothstep(.60, .90, c*.74 + d*.26)*smoothstep(R*1.05, R*2.2, away + 60.*(c - .5)));
  float in_ = 1. - smoothstep(-3., 3., away - R + 5.*(vn(p/9.) - .5)); T *= 1. - in_;
  { float f = 1.03 + .012*uV0.x, x = 640. + (p.x - 640.)/f, e = (p.y - uV0.y - 3.)/f + mesa(x); if(e > -2.){ float lit = smoothstep(-.5, .5, sign(x - 640.)*(mesa(x + 5.) - mesa(x - 5.))*.12), b = mix(1.05, 2.7, lit)*(.62 + .38*exp(-e/40.)) + .5*(vn(vec2(x/2.6, e/50.)) - .5) - .45*step(.60, vn(vec2(x/90., e/5.))); T = mix(T, b, uV2.y*smoothstep(-1., 1., e + 1.6*(h12(floor(p/2.5)) - .5))); } }

  float arc = sqrt(max(R*R - (p.x - s.x)*(p.x - s.x), 0.)), lid = s.y + mix(-1., 1., uV1.w)*arc - 9.*uV1.w; T += in_*step(.004, uV1.w)*(3.2*smoothstep(2., -2., p.y - lid + 4.*(vn(p/5.) - .5)) - 1.5*exp(-pow((p.y - (s.y + mix(-1.2, .42, uV1.w)*arc))/3., 2.)));
  float late = 1. - smoothstep(0., .6, fract(uV0.x));
  for(int i = 0; i < 6; i++){
    float u = (float(i) + fract(uV0.x))/6., id = floor(uV0.x) - float(i), k = pow(u, 1.9), w = mix(96., 1150., k), a = mix(9., 230., k), X = (p.x - 640.)/w + id*17.31, top = mix(uV0.y + 3., 830., k) - a*(dune(X) - .30) + uV2.w*(.25 + k) + (i == 0 ? 28.*late : 0.), e = p.y - top;
    if(mod(id, 2.) < .5 && i > 0){ float c = (h12(vec2(id, 4.)) > .5 ? 1. : -1.)*(.86 + .5*h12(vec2(id, 8.))), H = mix(16., 420., k); vec2 v = vec2(p.x - 640. - c*w, mix(uV0.y + 3., 830., k) - a*(dune(c + id*17.31) - .30) + uV2.w*(.25 + k) - p.y)/H; v.x *= h12(vec2(id, 2.)) > .5 ? 1. : -1.; if(i == 1) v.y += 1.15*late;
      if(abs(v.x) < .32 && v.y > -.1 && v.y < 1.1){ float d = cactus(v, .26 + .16*h12(vec2(id, 6.)))*H + 1.6*(vn(p/4.) - .5); T = mix(T, .02, uV2.y*smoothstep(4.2 + 3.*k, 2.2 + 3.*k, d)); T = mix(T, mix(1.6, 6., u) - 1.6*u*smoothstep(.3, .9, cos(v.x*150.)), uV2.y*smoothstep(1., -1., d)); } }
    if(e < -3.) continue;
    float on_ = smoothstep(-1., 1., e + 2.4*(h12(floor(p/2.5) + id) - .5)), deep = mix(.70, 5.4, u), y = e/mix(16., 210., k);
    float Z = X + .10*y*sin(id*2.7 + 1.) + .045*sin(y*4.2 + id), side = smoothstep(-.012, .012, dune(Z + .012) - dune(Z - .012));
    float body = deep*mix(.22, 1., side)*(.34 + .66*exp(-y*.9)) + deep*.10*sin((e + mix(5., 70., k)*vn(vec2(Z*5. + id, e/w*3.)))*mix(1.3, .16, sqrt(k)))*exp(-y*.7);
    body -= deep*.5*exp(-pow((e - mix(1., 5., k))/mix(1.1, 5., k), 2.)); T = mix(T, max(body*(1. - .45*uV3.z), .06), on_);
  }
  if(uV3.y > 0.){ vec2 n = (p - s)/max(away, 1.); float f = uV3.y - away + min(1., uV3.y/160.)*(46.*(vn(n*5. + 3.) - .5) + 16.*(vn(n*19.) - .5)), z = vn(n*58. + 20.), y = vn(n*23. + vec2(away/260., 9.)); T = mix(T, .035 + .42*pow(z*.55 + y*.45, 2.6) + .10*vn(p/3.1), smoothstep(-10., 12., f)) + (6.5*exp(-pow((f + 4.)/20., 2.)) + 2.2*exp(-pow((f + 44.)/30., 2.))*vn(p/7.))*exp(-uV3.y/900.); }
  if(uV2.x > 0.){ float hp = 44. + 118.*exp(-pow((p.x - 196.)/230., 2.)) + 146.*exp(-pow((p.x - 1096.)/262., 2.)), e = p.y - (720. - hp*uV2.x) + (1. - uV2.x)*190.; if(e > -3.) T = mix(T, 3.*(.7 + .3*exp(-e/26.)), smoothstep(-1., 1., e + 3.*(h12(floor(p/2.5)) - .5))); }

  if(uV0.w > 0.){ float t = uV0.z, a = vn(vec2(p.x/210. + t*9., p.y/34. + 2.*vn(vec2(p.x/300. + t*5., p.y/120.)))), b = vn(vec2(p.x/70. + t*21., p.y/9.)), f = vn(vec2(p.x/420. + t*4., p.y/210. + t)); T = mix(T, .12 + 2.0*pow(a*.62 + b*.38, 1.7)*(.5 + .9*f), uV0.w*(.55 + .45*f)); }

  if(uV2.z > 0.){ float run = p.y - (-110. + 1010.*uV2.z + 900.*smoothstep(.80, 1., uV2.z)) - 150.*(vn(vec2(p.x/46., 3.)) - .5) - 60.*(vn(vec2(p.x/7., 5.)) - .5), m = fbm(p/170. + 3.), band = exp(-pow((p.y - 330. + .42*(p.x - 640.) + 130.*(m - .5))/150., 2.)); T = mix(T, mix(2.15 + 1.1*(m - .5) - .95*band*(.35 + 1.1*fbm(p/64. + 9.)), 1.16 + .30*(m - .5), uV3.x), smoothstep(60., -120., run)) + 1.6*exp(-pow((run + 10.)/70., 2.))*vn(vec2(p.x/3., p.y/90.)); }
  return vec4(T, 0., 0., 0.);
}`;

const GLASS =
  SIZE +
  `
const float GR = 2.5;
vec4 sum(vec2 d){ return texture(uBack, gl_FragCoord.xy/uRes + d/vec2(720.*uRes.x/uRes.y, 720.)); }
vec3 day(vec3 a, vec3 b, vec3 c){ return uV2.x < 1. ? mix(a, b, uV2.x) : mix(b, c, uV2.x - 1.); }
vec3 eye(vec2 v, float r){ vec2 w = v - uV1.yz*(1. - r*r); float l = length(w), P = uV1.x, k = l < P ? .20*l/max(P, .001) : mix(.214, 1., clamp((l - P)/(1. - P), 0., 1.)); vec3 c = texture(uPa, .5 + .5*w/max(l, .001)*k*.992).rgb; if(l >= P) return c; float k2 = l/P, a = atan(w.y, w.x), g = smoothstep(.0, .5, sin(a*6. + 2.3/max(k2, .16))); return vec3(.030, .010, .0) + .16*c + vec3(.46, .17, .03)*pow(k2, 3.6)*(.10 + .90*g)*(.55 + .45*dot(w/max(l, .001), vec2(-.5, -.86))) + vec3(.8, .42, .10)*smoothstep(.93, .985, k2)*smoothstep(1., .985, k2)*.5; }
vec4 draw(vec2 q){
  vec2 p = q - M; vec4 b = sum(vec2(0.)); float T = max(b.r, 0.), P = 1. - exp(-T*1.15 - T*T*.55), Y = max(b.g, 0.), Py = 1. - exp(-Y*2.6), near = 9., yl = 0., h = .5, h2 = .5, lies = 0.;
  { vec2 u = p/GR, g = floor(u); for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 c = g + vec2(i, j), m = c + .5 + .84*(vec2(h12(c + 3.7), h12(c + 91.3)) - .5) - u; float d = dot(m, m), k = h12(c + 21. + uV2.z*7.31); if(d < near && k < max(P, Py)){ near = d; h = k; h2 = h12(c + 5.); yl = step(h12(c + 40.) + .004, Py); lies = 1. - smoothstep(.30, .62, d); } } lies = max(lies*step(h, P), smoothstep(1.5, 2.6, T)); yl *= max(1. - smoothstep(.34, .70, near), smoothstep(.9, 1.6, Y)); }

  float R = uV0.z, a = length(p - uV0.xy), e = a*.92; vec3 sky = mix(day(vec3(1., .76, .37), vec3(1., .56, .34), vec3(.86, .93, 1.)), mix(day(vec3(.98, .60, .22), vec3(.90, .34, .30), vec3(.80, .89, 1.)), day(vec3(.80, .34, .10), vec3(.60, .20, .36), vec3(.72, .83, 1.)), smoothstep(380., 860., e)), smoothstep(90., 430., e)); sky *= 1. - uV2.w*(1. - .55*exp(-max(a - R, 0.)/34.));
  float v = a/R; vec3 disc = vec3(1., .90, .62); if(uV0.w > 0. && v < 1.1) disc = mix(disc, 1.62*pow(eye((p - uV0.xy)/R, v), vec3(.80)) + vec3(.09, .045, .01), uV0.w);
  vec3 L = mix(mix(disc, sky, clamp(uV2.x*1.5 - 1.6, 0., 1.)), sky, smoothstep(R*.955, R*1.03, a + 4.*(vn(p/9.) - .5)))*uV1.w; L = mix(L, vec3(dot(L, vec3(.35, .55, .10)))*vec3(.62, 1.10, .50) + .12*L, uV2.y);
  for(int i = 0; i < 4; i++){ vec4 l = uX[2*i], k = uX[2*i + 1]; if(l.w > 0.){ vec2 d = p - l.xy; L = mix(L, k.rgb, clamp(l.w*exp(-dot(d, d*vec2(1., k.w))/(l.z*l.z)), 0., 1.)); } }
  if(uX[9].w > 0.){ vec4 l = uX[8], k = uX[9]; float x = abs(p.x - l.x), y = max(l.z - p.y, p.y - l.w), n = l.y*(.15 + .85*smoothstep(0., 1., (l.w - p.y)/(l.y*1.8 + 1.))), o = smoothstep(n*1.02 + 3., n*.80, x)*smoothstep(8., -8., y); L = mix(L, k.rgb, clamp(k.w*(o + .62*exp(-max(x - l.y, 0.)/(14. + l.y*1.1))*exp(-max(y, 0.)/46.)), 0., 1.)); L += o*k.w*vec3(.16, .15, .30)*exp(-pow(x/(l.y*.42 + .1), 2.)); }

  float t = lies*max(T/max(P, .02), 1.25)*(.66 + .68*h2), slope = clamp((sum(vec2(2.5, -2.5)).r - sum(vec2(-2.5, 2.5)).r)*.55, -1., 1.); vec3 c = L*exp(-t*day(vec3(.50, .92, 1.62), vec3(.80, 1.20, 1.10), vec3(1.75, 1.32, .72)));
  vec3 own = mix(vec3(.205, .108, .046), vec3(.26, .15, .075), h2)*(.55 + .75*h)*(.80 + .75*slope)*uV3.x; own *= day(vec3(1.), vec3(.75, .5, .8), vec3(.10, .16, .55)); c += own*lies*(1. - exp(-T*.85));

  vec3 dull = mix(vec3(1.13, .74, .045), vec3(1.18, 1.14, .10), clamp(-b.b*.5, 0., 1.))*(1. - .24*uV2.w)*(.76 + .34*h2)*(.90 + .5*clamp((sum(vec2(2.5, -2.5)).g - sum(vec2(-2.5, 2.5)).g)*.6, -1., 1.)); c = mix(c, dull*mix(1., .55, clamp(uV2.x, 0., 1.)), yl);
  c *= exp(-max(b.b, 0.)*vec3(1.75, .22, 1.55)); return vec4(c, 1.);
}`;

export async function table(S, { order = 10 } = {}) {
  const iris = await S.image('assets/sand/iris.jpg'),
    at = { w: W + 2 * MX, h: H + 2 * MY, x: -MX, y: -MY, px: 0, py: 0 },
    land = S.add({ frag: LAND, ...at, order, blend: 'add' }),
    glass = S.add({ frag: GLASS, texs: [iris], ...at, order: order + 20, back: true });
  return {
    land,
    glass,
    lay: (o) => S.add({ blend: 'add', order: order + 5, vis: false, ...o }),
    show({
      ride = 0,
      horizon = 300,
      clock = 0,
      storm = 0,
      sun = [640, 240, 100],
      lid = 0,
      eye = 0,
      pupil = 0.21,
      gaze = [0, 0],
      bright = 1,
      heap = 0,
      sky = 1,
      night = 0,
      sunk = 0,
      day = 0,
      green = 0,
      dark = 0,
      above = 1,
      pic = 0,
      lamps = [],
      beam = null,
      snow = 0,
      blown = 0,
      thin = 0,
    }) {
      land.v0 = [ride, horizon, clock, clamp(storm)];
      land.v1 = [...sun, lid];
      land.v2 = [heap, sky, night, sunk];
      land.v3 = [snow, blown, thin, 0];
      glass.v0 = [...sun, eye];
      glass.v1 = [pupil, ...gaze, bright];
      glass.v2 = [day, green, pic, dark];
      glass.v3 = [above, 0, 0, 0];
      const M = (glass.more ||= new Float32Array(68)).fill(0);
      lamps.slice(0, 4).forEach(([x, y, r, g, c, k = 1.9], i) => M.set([x, y, r, g, ...c, k], 8 * i));
      if (beam) M.set(beam, 32);
    },
  };
}
