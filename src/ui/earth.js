import { swarm, table } from '../engine/swarm.js';

export const GROUND = `
float relief(vec2 p){ float a = atan(p.y, p.x), r = length(p), R = uV0.z*(.86 + .34*vn(vec2(a*1.9 + 9., uV1.w)) + .10*vn(vec2(a*7., 3.))), u = r/R; return uV0.w*R*.42*(u < 1. ? -.80*(1. - u*u) + .20*u*u*u*u : .20*exp(-(u - 1.)*(u - 1.)*14.)) + 5.*vn(p*.021) + 2.6*vn(p*.06); }
vec3 ground(vec2 w){
  vec2 p = w - uV0.xy; float r = length(p), a = atan(p.y, p.x), d = 0., lit_ = 0.;
  for(int k = 0; k < 2; k++){ float n = k == 0 ? 11. : 17., v = (a/6.2831853 + .5)*n + float(k)*.37, i, f, wob = 1.1*(vn(vec2(r*.013, float(k)*7. + uV1.w)) - .5) + .5*(vn(vec2(r*.05, float(k)*3.)) - .5); v += wob; i = mod(floor(v), n); f = fract(v) - .5 - .6*(h12(vec2(i, uV1.w + float(k))) - .5); float far = uV0.z*(k == 0 ? 1.2 + 2.3*h12(vec2(i + 31., uV1.w)) : 1. + .9*h12(vec2(i + 57., uV1.w)))*uV1.z, off = f*6.2831853*r/n, wide = (k == 0 ? 38. : 17.)*max(0., 1. - r/max(far, 1.))*smoothstep(.55, 1., r/uV0.z)*(.7 + .6*vn(vec2(r*.09, i))); d = max(d, smoothstep(wide, wide*.55, abs(off))*step(.4, wide)); lit_ = max(lit_, smoothstep(wide*2.3, wide, off)*step(wide*.6, off)*step(.4, wide)); }
  vec2 u = w/vec2(1900., -1069.), e = vec2(1.6/1900., 0.); vec3 c = textureLod(uPa, u, .3).rgb; float g = dot(c, vec3(.3, .59, .11)), gx = dot(textureLod(uPa, u + e, .3).rgb, vec3(.3, .59, .11)) - g, gy = dot(textureLod(uPa, u - e.yx*1.78, .3).rgb, vec3(.3, .59, .11)) - g;
  float h = relief(p); vec3 n = normalize(vec3(-(relief(p + vec2(2., 0.)) - h)/2. - gx*4., -(relief(p + vec2(0., 2.)) - h)/2. - gy*4., 1.)); float l = max(0., dot(n, normalize(vec3(-.42, -.62, .66)))), fall = 1./(1. + pow(length(w*vec2(.82, 1.))/uV1.y, 3.));
  c = c*vec3(1.10, .98, .90)*(.22 + 3.3*l*l)*(1. - .94*d)*(1. + 1.3*lit_*(1. - d))*mix(1., .55, uV0.w*smoothstep(uV0.z, uV0.z*.3, r)); return c*uV1.x*fall;
}`,
  WALL =
    GROUND +
    `
vec4 draw(vec2 q){ vec2 w = (floor(q/1.6) + .5)*1.6 - uSize*.5, z = abs(w)/(uSize*.5); float there = uV2.x*smoothstep(1., .55, length(z)); return vec4(ground(w), 1.)*there; }`;

export const soil = async (S) => {
  const t = await S.image('assets/garden/soil.jpg'),
    gl = S.gl;
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
  return t;
};
export async function wall(S, { order = 1, w = 5200, h = 3400, ...o } = {}) {
  const t = await soil(S);
  const p = S.add({ frag: WALL, texs: [t], w, h, x: 640 - w / 2, y: 0, z: 0, order, vis: false, ...o });

  p.show = ({ at = [640, 300], z, seen = 1, there = 1, wide = 900, hole = {} }) => {
    p.vis = seen > 0.004;
    const [hx, hy] = hole.at || at;
    Object.assign(p, { x: at[0] - w / 2, y: at[1] - h / 2, z });
    p.v0 = [hx - at[0], hy - at[1], hole.r || 300, hole.deep || 0];
    p.v1 = [seen, wide, hole.ran || 0, hole.seed || 3];
    p.v2 = [there, 0, 0, 0];
  };
  return p;
}

const LIB = 'vec4 T(int i, int r){ return texelFetch(uPb, ivec2(i, r), 0); }',
  PIECE = `
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){ int k = int(i + .5); vec4 A = T(k, 0), B = T(k, 1); P = vec3(0.); N = vec3(0., 0., 1.); C = vec4(0.); if(A.w <= 0.) return; vec2 q = vec2(a.x*2. - 1., a.y); P = A.xyz + T(k, 2).xyz*uV0.x + vec3(q*A.w*1.25, 0.); C = vec4(q*1.25, A.w, 1.); }`,
  SHADE = `
vec4 shade(){
  int k = int(id + .5); vec4 B = T(k, 1); float s = C.z, dot_ = max(1.5, s/30.), c = cos(B.x), n = sin(B.x), d = 0., e = 0.; vec2 g = (floor(C.xy*s/dot_) + .5)*dot_/s, m = vec2(g.x*c + g.y*n, -g.x*n + g.y*c); vec3 f = vec3(0., 0., 1.);
  for(int j = 0; j < 9; j++){ float a = (float(j) + .8*h12(vec2(j, B.y)))*.698, r = .62 + .38*h12(vec2(float(j) + 40., B.y)), v = dot(m, vec2(cos(a), sin(a)))/r; if(v > d){ e = d; d = v; f = vec3(cos(a), sin(a), .55 + .5*h12(vec2(float(j) + 80., B.y))); } else e = max(e, v); } if(d > 1.) return vec4(0.);
  float top = .46 + .16*h12(vec2(B.y, 5.)); if(d < top) f = vec3(.25*sin(B.y), .25*cos(B.y), 1.); f = vec3(f.x*c - f.y*n, f.x*n + f.y*c, f.z); vec2 u = vec2(.31, .57)*B.y + m*(.085 + .0009*s)*vec2(1., 1.78); vec3 t = textureLod(uPa, u, .9).rgb, mean = textureLod(uPa, u, 5.5).rgb; t = mix(mean, t, .62)*.15/(dot(mean, vec3(.33)) + .035); float g0 = dot(t, vec3(.33)), gx = dot(textureLod(uPa, u + vec2(.0014, 0.), .9).rgb*.62*.15/(dot(mean, vec3(.33)) + .035) + mean*.38*.15/(dot(mean, vec3(.33)) + .035), vec3(.33)) - g0, gy = dot(textureLod(uPa, u + vec2(0., .0025), .9).rgb*.62*.15/(dot(mean, vec3(.33)) + .035) + mean*.38*.15/(dot(mean, vec3(.33)) + .035), vec3(.33)) - g0;
  vec3 nn = normalize(normalize(f) - vec3(gx, gy, 0.)*2.6); float l = max(0., dot(nn, normalize(vec3(-.42, -.62, .66)))), line = min(abs(d - top), d < top ? 1. : d - e); return vec4(t*vec3(1.12, .98, .88)*(.34 + 3.6*l*l + .5*smoothstep(.05, .0, line)*l)*B.z, 1.);
}`;

export async function stones(S, { n = 160, order = 23 } = {}) {
  const t = await soil(S),
    A = table(S, n, 3),
    p = swarm(S, { n, seg: 1, lib: LIB, piece: PIECE, shade: SHADE, texs: [t, A.tex], order, vis: false });
  let many = 0;
  return {
    p,
    set(L) {
      if (L.length > n) throw new Error(`stones: ${L.length} of ${n}`);
      A.data.fill(0);
      many = L.length;
      const row = (i, r, v) => A.data.set(v, (r * n + i) * 4);
      L.forEach((q, i) => {
        row(i, 0, [q.x, q.y, q.z, q.s]);
        row(i, 1, [q.r || 0, q.seed ?? i, q.bri ?? 1, 0]);
        if (q.to) row(i, 2, [...q.to, 0]);
      });
      A.put();
    },
    shut(u) {
      p.vis = many > 0;
      p.v0 = [u, 0, 0, 0];
    },
  };
}
