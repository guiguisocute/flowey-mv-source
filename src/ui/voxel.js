import { swarm, table } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { VOX } from '../data/voxel.js';

const RAD = Math.PI / 180;
export const FLAT = 0.002,
  TILE = {
    stone: 0,
    moss: 4,
    grass: 5,
    rock: 6,
    violet: 7,
    brass: 8,
    grate: 9,
    wood: 10,
    floor: 11,
    crystal: 12,
    ice: 13,
    marble: 14,
    star: 15,
  };

export const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (i) => (deg) => {
  const q = [0, 0, 0, Math.cos((deg * RAD) / 2)];
  q[i] = Math.sin((deg * RAD) / 2);
  return q;
};
export const qx = about(0),
  qy = about(1),
  qz = about(2);
export const qrot = (q, v) => {
  const [x, y, z, w] = q,
    a = y * v[2] - z * v[1] + w * v[0],
    b = z * v[0] - x * v[2] + w * v[1],
    c = x * v[1] - y * v[0] + w * v[2];
  return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)];
};

export const facing = (yaw, roll = 0) => qmul(qy(yaw), qz(-roll));
const mm = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));

export const turning = (yaw, roll = 0, peek = 0, pitch = 0) => {
  const c = Math.cos,
    s = Math.sin,
    y = yaw * RAD,
    r = roll * RAD,
    p = peek * RAD,
    u = pitch * RAD;
  let m = [
    [c(y), 0, -s(y)],
    [0, 1, 0],
    [s(y), 0, c(y)],
  ];
  if (roll)
    m = mm(
      [
        [c(r), -s(r), 0],
        [s(r), c(r), 0],
        [0, 0, 1],
      ],
      m,
    );
  if (peek)
    m = mm(
      [
        [c(p), 0, -s(p)],
        [0, 1, 0],
        [s(p), 0, c(p)],
      ],
      m,
    );
  if (pitch)
    m = mm(
      [
        [1, 0, 0],
        [0, c(u), s(u)],
        [0, -s(u), c(u)],
      ],
      m,
    );
  return m;
};
export const seen = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const unseen = (m, v) => [0, 1, 2].map((j) => m[0][j] * v[0] + m[1][j] * v[1] + m[2][j] * v[2]);

const LIB =
  DITHER +
  `
#define T(k, r) texelFetch(uPc, ivec2(k, r), 0)
vec3 rot(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
vec3 turned(vec3 v){ return vec3(dot(uX[0].xyz, v), dot(uX[1].xyz, v), dot(uX[2].xyz, v)); }
vec3 unturned(vec3 v){ return uX[0].xyz*v.x + uX[1].xyz*v.y + uX[2].xyz*v.z; }
`;

const PIECE = `void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  int k = int(i + .5); vec4 A = T(k, 0), Z = T(k, 1); P = N = vec3(0.); C = vec4(0.); if(Z.w <= 0.) return;
  int b = 1 << gl_VertexID; N = (vec3((0x287a & b) != 0, (0x02af & b) != 0, (0x31e3 & b) != 0) - .5)*Z.xyz; vec3 q = turned(A.xyz + Z.w*rot(T(k, 2), N) - uV2.xyz);
  P = vec3(uV1.xy + uV0.x*(q.xy + uV3.xy), uV1.z + uV0.x*uV0.y*q.z); C = vec4(1.);
}`;
const SHADE = `vec4 shade(){
  int k = int(id + .5); vec4 A = T(k, 0), Z = T(k, 1), Q = T(k, 2), G = T(k, 3), R = T(k, 4), F = T(k, 5); vec3 r = (P - uEye)/uV0.x; r.z /= uV0.y;
  vec3 d = normalize(rot(vec4(-Q.xyz, Q.w), unturned(r))), h = Z.xyz*.5, e = abs(N)/h, n = vec3(0.); if(e.z >= e.x && e.z >= e.y) n.z = sign(N.z); else if(e.x >= e.y) n.x = sign(N.x); else n.y = sign(N.y); if(dot(n, d) >= 0.) discard;
  vec3 p = N + h, col, box = n; float glow = 0., t = 0., edge = 0.; vec2 g = floor((n.z != 0. ? p.xy : n.x != 0. ? p.zy : p.xz) + 1e-3);
  if(A.w < .5){
    ivec2 c = ivec2(clamp(floor(p.xy + d.xy*1e-3), vec2(0.), Z.xy - 1.)), s = ivec2(sign(d.xy)), o = ivec2(R.xy); vec2 inv = 1./max(abs(d.xy), vec2(1e-8)), m = mix(p.xy - vec2(c), vec2(c) + 1. - p.xy, step(vec2(0.), d.xy))*inv; bool got = false;
    for(int i = 0; i < 320; i++){
      vec2 w = floor(texelFetch(uPb, o + c, 0).rg*255. + .5); if(w.x > w.y){ float z0 = p.z + d.z*t, z1 = p.z + d.z*min(m.x, m.y);
        if(z0 <= w.x + .003 && z0 >= w.y - .003){ got = true; break; } if(z0 > w.x && z1 < w.x){ t = (w.x - p.z)/d.z; n = vec3(0., 0., 1.); got = true; break; } if(z0 < w.y && z1 > w.y){ t = (w.y - p.z)/d.z; n = vec3(0., 0., -1.); got = true; break; } }
      if(m.x < m.y){ c.x += s.x; t = m.x; m.x += inv.x; n = vec3(-float(s.x), 0., 0.); } else { c.y += s.y; t = m.y; m.y += inv.y; n = vec3(0., -float(s.y), 0.); }
      float z = p.z + d.z*t; if(c.x < 0 || c.y < 0 || c.x >= int(Z.x) || c.y >= int(Z.y) || z < -.01 || z > Z.z + .01) break;
    }
    if(!got) discard; col = texelFetch(uPa, o + c, 0).rgb; glow = texelFetch(uPb, o + c, 0).b; g = vec2(c); if(Z.x > 140. && (c.x == 0 || c.x == int(Z.x) - 1) && n.x != 0.) edge = .5;
  } else if(A.w < 1.5){
    vec2 z = n.z != 0. ? Z.xy : n.x != 0. ? Z.zy : Z.xz, b = floor(g/16.); float tile = n.y < 0. ? R.y : n.y > 0. ? R.x : R.z > .5 && b.y < .5 ? 4. : R.x + (R.w > 1. ? floor(h12(b + A.xz*.37 + n.xz*7.)*R.w) : 0.); ivec2 o = ivec2(${VOX.tiles[0]} + 16*int(tile), ${VOX.tiles[1]}) + ivec2(mod(g, 16.));
    col = texelFetch(uPa, o, 0).rgb; glow = texelFetch(uPb, o, 0).b; if(n.y == 0.){ if(g.y < .5) col = col*1.45 + .03; else if(g.y > z.y - 1.5) col *= .55; } if(g.x < .5 || g.x > z.x - 1.5) col *= .74;
  } else if(A.w < 2.5){
    float q = h12(vec2(g.x, 3.)), v = floor(g.y - uV0.w*(95. + 75.*q)), a1 = h12(vec2(g.x, floor(v/(5. + 9.*q)))), a2 = h12(vec2(floor(g.x/3.), floor((g.y - uV0.w*130.)/13.))); col = a1 > .84 ? vec3(.80, .96, 1.) : a2 > .62 ? vec3(.30, .66, .95) : a1 > .42 ? vec3(.12, .34, .72) : vec3(.05, .15, .42); glow = a1 > .84 ? .75 : .32; if(abs(n.y) > .5){ col = vec3(.16, .42, .78); }
    float low = R.x > 0. ? smoothstep(R.x, 1., g.y/Z.y) : 0.; if(low > bayer(g)) discard;
  } else col = vec3(1.);
  vec3 at = p + d*t, w = A.xyz + Z.w*rot(Q, at - h), wn = rot(Q, n), q = turned(w - uV2.xyz), tn = turned(wn); q.z -= edge;
  if(F.y > 0.){ vec2 c = floor(g/4.); float a1 = h12(c + floor(A.xz) + 3.7), a2 = h12(floor(g/12.) + 11.3); float x = .55*a1 + .45*a2; if(x < F.y) discard; if(x < F.y + .10){ float nz = step(.72, h12(g + floor(uV0.w*20.)*3.1)); col = vec3(nz*.5); glow = nz; } else if(x < F.y + .24){ col = vec3(0.); glow = 0.; } }
  float front = max(tn.z, 0.); vec3 L = uV5.rgb*(mix(uV5.w, 1., front) + .20*max(-wn.y, 0.)), at_ = floor(w) + .5;
  for(int i = 0; i < 7; i++){ vec4 a1 = uX[3 + 2*i], a2 = uX[4 + 2*i]; if(a1.w <= 0.) continue; vec3 to = a1.xyz - at_; float m = length(to), f = 1./(1. + m*m/(a2.w*a2.w)); L += a2.rgb*a1.w*f*f*(.45 + .55*max(dot(wn, to)/max(m, 1.), 0.)); }
  L = stepped(L, 9., g); vec3 o = col*G.rgb*L; o = max(o, col*G.rgb*glow*G.w*(.42 + .58*front)); o = mix(o, uV4.rgb*(.35 + .9*dot(col*G.rgb, vec3(.3, .55, .15))), F.z > .5 ? 0. : uV4.w*smoothstep(uV3.z, uV3.w, -q.z)); o = mix(o, vec3(1.), F.x);
  if(F.z < .5 && G.w < 1.12 && uV1.w > -9000.){ float r = length(q.xy - vec2(uV1.w, uV2.w)); if(r < 19.) o *= .35 + .65*steps(smoothstep(9., 18., r), 4., g); }
  float W = uV0.z - .3*(F.z > .5 ? 600. + clamp(q.z, -90., 90.) - F.w : clamp(q.z, -2200., 2200.)); gl_FragDepth = clamp(1.0000667 - 4.000267/max(W, 8.), 0., 1.); return vec4(o, 1.);
}`;

const SKY =
  DITHER +
  `vec4 draw(vec2 p){
  vec2 g = floor((p - uSize*.5)/uV0.x), m = vec2(uV0.z, 0.); vec3 o = vec3(0.); vec2 w = floor((g + .30*m + .10*uV1.xy)/2.); float a = fbm(w*.022), b = fbm(w*.041 + 9.), c = smoothstep(.44, .78, a)*(.35 + .65*b);
  o += stepped(vec3(.020, .034, .105)*1.5 + vec3(.05, .10, .34)*c + vec3(.16, .04, .26)*smoothstep(.52, .86, b)*c + vec3(.05, .16, .55)*uV1.w/(1. + dot(g - uV2.xy, g - uV2.xy)/3600.), 11., g*.5 + .25)*.62;
  for(int i = 0; i < 3; i++){ float f = .16 + .20*float(i); vec2 q = g + floor(m*f*1.3 + uV1.xy*f*.55), s = q + float(i)*71.3; float x = h12(s); if(x > .9962 - .0008*float(i)){ float y = h12(s + 5.1), tw = .55 + .45*sin(uV0.w*(1.5 + 5.*y) + 50.*y); o += mix(vec3(.42, .62, 1.), vec3(.92, .97, 1.), y)*tw*(.30 + .28*float(i)); } }
  { vec2 q = g + floor(m*.42 + uV1.xy*.30), c = floor(q/54.), u = mod(q, 54.) - floor(8. + 38.*vec2(h12(c), h12(c + 7.7))); float r = abs(u.x) + abs(u.y), y = h12(c + 3.3); if(y > .50){ float tw = .5 + .5*sin(uV0.w*(2. + 3.*y) + 40.*y), l = tw > .55 ? 3. : 1.; if((u.x == 0. || u.y == 0.) && r <= l) o += vec3(.62, .84, 1.)*(r < .5 ? 1. : .55)*(.45 + .55*tw); } }
  o *= uV1.z; if(uV0.y > 0.){ vec2 s = floor((p - uSize*.5)/vec2(1.6, .8)/uV0.x); float x = h12(s + floor(uV0.w*30.)*vec2(7.13, 3.77)); o = mix(o, max(o, vec3(.86, .93, 1.)*step(1. - .5*uV0.y, x)), smoothstep(0., .25, uV0.y)); }
  return vec4(o, 1.);
}`;

export const thing = (name, at, { s = 1, q = [0, 0, 0, 1], mid = false, up = null, ...o } = {}) => {
  const [x, y, w, h, d] = VOX[name],
    off = mid ? [0, 0, 0] : qrot(up || q, [0, (-h * s) / 2, 0]);
  return { k: 0, c: [at[0] + off[0], at[1] + off[1], at[2] + off[2]], z: [w, h, d], s, q, r: [x, y, w, h], ...o };
};

export const blocks = (a, b, side = 0, top = side, o = {}) => ({
  k: 1,
  c: a.map((v, i) => (v + b[i]) / 2),
  z: a.map((v, i) => Math.abs(b[i] - v)),
  r: [side, top, o.moss ? 1 : 0, o.kinds ?? (side === 0 ? 4 : 1)],
  ...o,
});
export const water = (c, z, q, o = {}) => ({ k: 2, c, z, q, r: [o.ends || 0, 0, 0, 0], ...o });
export const cube = (c, size, tint, o = {}) => ({ k: 3, c, z: [size, size, size], tint, ...o });
export { VOX };

export async function voxels(S, { n = 460, order = 12 } = {}) {
  const [a, d] = await Promise.all(['atlas', 'deep'].map((f) => S.image(`assets/voxel/${f}.png`))),
    A = table(S, n, 6),
    more = new Float32Array(68),
    p = swarm(S, { n, seg: 6, lib: LIB, piece: PIECE, shade: SHADE, texs: [a, d, A.tex], order, vis: false }),
    sky = S.add({ frag: SKY, w: 1640, h: 1000, order: 1, vis: false });
  p.more = more;
  let v = null;
  const row = (i, r, x) => A.data.set(x, (r * n + i) * 4);
  return {
    all: [p, sky],
    set(
      list,
      { m, S: size, k = FLAT, at, V, off, fov = 26, heart = null },
      {
        all = [0.8, 0.85, 1],
        side = 0.45,
        lamps = [],
        haze = [260, 900, [0.05, 0.08, 0.22], 0.85],
        clock = 0,
        snow = 0,
        moved = [0, 0],
        turned = 0,
        sky: bright = 1,
        set = [0, 0, 0],
      } = {},
    ) {
      if (list.length > n) throw new Error(`voxels: ${list.length} pieces`);
      A.data.fill(0);
      list.forEach((q, i) => {
        row(i, 0, [...q.c, q.k]);
        row(i, 1, [...q.z, q.s ?? 1]);
        row(i, 2, q.q || [0, 0, 0, 1]);
        row(i, 3, [...(q.tint || [1, 1, 1]), q.light ?? 1]);
        row(i, 4, q.r || [0, 0, 0, 0]);
        row(i, 5, [q.white || 0, q.gone || 0, q.first ? 1 : 0, q.behind || 0]);
      });
      A.put();
      const D = 360 / Math.tan((fov / 2) * RAD);
      more.fill(0);
      m.forEach((r, i) => more.set(r, i * 4));
      lamps.slice(0, 7).forEach(([c, w, col, reach], i) => more.set([...c, w, ...col, reach], 12 + 8 * i));
      v = {
        p: {
          v0: [size, Math.max(k, FLAT), D, clock],
          v1: [...at, heart ? heart[0] : -9999],
          v2: [...V, heart ? heart[1] : 0],
          v3: [...off, haze[0], haze[1]],
          v4: [...haze[2], haze[3]],
          v5: [...all, side],
        },
        sky: {
          x: at[0] - 820,
          y: at[1] - 500,
          z: at[2],
          v0: [size, snow, turned, clock],
          v1: [...moved, bright, set[2]],
          v2: [set[0], set[1], 0, 0],
        },
        c: { x: at[0], y: at[1], z: at[2], zoom: 1, yaw: 0, pitch: 0, roll: 0, fov },
      };
    },
    show(c) {
      p.vis = sky.vis = true;
      Object.assign(p, v.p);
      Object.assign(sky, v.sky);
      Object.assign(c, v.c);
    },
    hide() {
      p.vis = sky.vis = false;
    },
  };
}
