import { field } from '../engine/swarm.js';
import { clamp, hash, lerp, norm } from '../engine/anim.js';

const W = 1280,
  H = 720,
  MX = 140,
  MY = 110,
  C = 4,
  NX = W / C,
  NY = H / C,
  FALL = 5200;
const noise = (x, y, s) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    f = x - i,
    g = y - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    h = (a, b) => hash(a * 1.37 + b * 57.31 + s * 13.7);
  return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v);
};

export function giving({ at = [640, 360], r = 95, strokes, seed = 1 }) {
  const N = NX * NY,
    A = new Float32Array(N).fill(1e9),
    cost = new Float32Array(N),
    heap = [],
    done = new Uint8Array(N);
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++)
      cost[j * NX + i] =
        C *
        Math.exp(
          2.6 *
            (0.42 * noise(i / 21, j / 21, seed) +
              0.36 * noise(i / 7.3, j / 7.3, seed + 1) +
              0.22 * noise(i / 2.9, j / 2.9, seed + 2) -
              0.5),
        );
  const push = (d, n) => {
      let k = heap.length;
      heap.push([d, n]);
      while (k) {
        const p = (k - 1) >> 1;
        if (heap[p][0] <= heap[k][0]) break;
        [heap[p], heap[k]] = [heap[k], heap[p]];
        k = p;
      }
    },
    pop = () => {
      const o = heap[0],
        e = heap.pop();
      if (heap.length) {
        heap[0] = e;
        let k = 0;
        for (;;) {
          let m = 2 * k + 1;
          if (m >= heap.length) break;
          if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++;
          if (heap[k][0] <= heap[m][0]) break;
          [heap[m], heap[k]] = [heap[k], heap[m]];
          k = m;
        }
      }
      return o;
    };
  for (let j = 0; j < NY; j++)
    for (let i = 0; i < NX; i++) {
      const d = Math.hypot((i + 0.5) * C - at[0], (j + 0.5) * C - at[1]);
      if (d < r) {
        A[j * NX + i] = d;
        push(d, j * NX + i);
      }
    }
  while (heap.length) {
    const [d, n] = pop();
    if (done[n]) continue;
    done[n] = 1;
    const i = n % NX,
      j = (n / NX) | 0;
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        if ((!a && !b) || i + a < 0 || j + b < 0 || i + a >= NX || j + b >= NY) continue;
        const m = (j + b) * NX + i + a,
          e = d + 0.5 * (cost[n] + cost[m]) * Math.hypot(a, b) * (b < 0 ? 0.7 : b > 0 ? 1.35 : 1);
        if (e < A[m]) {
          A[m] = e;
          push(e, m);
        }
      }
  }
  const S = Float32Array.from(A).sort(),
    K = strokes.map(([t, share, T]) => [t, S[Math.min(N - 1, Math.floor(share * N))] + (share >= 1 ? 1 : 0), T]),
    when = (a) => {
      let b = 0;
      for (const [t, e, T] of K) {
        if (a <= e) return t + T * clamp((a - b) / Math.max(e - b, 1));
        b = e;
      }
      return 1e3;
    };

  const G = 8.5,
    seeds = new Map(),
    clod = (i, j) => {
      const n = i * 1000 + j;
      if (!seeds.has(n)) {
        const x = (i + 0.15 + 0.7 * hash(n * 1.3 + seed)) * G,
          y = (j + 0.15 + 0.7 * hash(n * 2.1 + seed)) * G,
          a = clamp(Math.floor(x), 0, NX - 1),
          b = clamp(Math.floor(y), 0, NY - 1);
        seeds.set(n, [x, y, when(A[b * NX + a]), 0.75 + 0.5 * hash(n * 3.7)]);
      }
      return seeds.get(n);
    },
    px = new Float32Array(N * 4);
  for (let y = 0; y < NY; y++)
    for (let x = 0; x < NX; x++) {
      const n = y * NX + x,
        i = x + 13 * (noise(x / 6.1, y / 6.1, seed + 5) - 0.5) + 5 * (noise(x / 2.2, y / 2.2, seed + 6) - 0.5),
        j = y + 13 * (noise(x / 6.1, y / 6.1, seed + 7) - 0.5) + 5 * (noise(x / 2.2, y / 2.2, seed + 8) - 0.5),
        a = Math.floor(i / G),
        b = Math.floor(j / G);
      let best = 1e9,
        c = null;
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const q = clod(a + u, b + v),
            d = Math.hypot(q[0] - i, q[1] - j) * q[3];
          if (d < best) {
            best = d;
            c = q;
          }
        }
      const own = when(A[n]),
        first = own < K[0][0] + K[0][2] + 1e-6;
      px.set(
        [
          A[n],
          first ? own : Math.max(K[0][0] + K[0][2], lerp(own, c[2], 0.72) + 0.0011 * (c[1] - j)),
          hash(c[0] * 7.7 + c[1]),
          0,
        ],
        n * 4,
      );
    }
  return {
    px,
    edge(t) {
      let b = 0;
      for (const [z, e, T] of K) {
        if (t < z) return b;
        if (t < z + T) return lerp(b, e, (t - z) / T);
        b = e;
      }
      return b;
    },
  };
}

export const heaped = (x) =>
  44 + 118 * Math.exp(-(((x - 196) / 230) ** 2)) + 146 * Math.exp(-(((x - 1096) / 262) ** 2));

const RUNS = `
const float GR = 2.5, G = ${FALL}.;
vec4 held(vec2 q){ return texture(uPb, clamp(q/vec2(${W}., ${H}.), .0015, .9985)); }

vec3 pic(vec2 q, float l){ q = abs(q); q = vec2(${W}. - abs(${W}. - q.x), q.y > ${H}. - 1. ? ${H}. - 1. - .1*(q.y - ${H}. + 1.) : q.y); return pow(max(textureLod(uPa, vec2(q.x/${W}., 1. - q.y/${H}.), l).rgb, 0.), vec3(.4545)); }
vec3 grain(vec2 g){ float h = h12(g + 3.1); return pic((g + .5)*GR, .6)*(.78 + .46*h) + .06*step(.94, h); }
vec3 lamp(vec2 p){ float d = length(p - uV0.xy), e = d*.92 + .0; vec3 sky = mix(vec3(1., .76, .37), mix(vec3(.98, .60, .22), vec3(.80, .34, .10), smoothstep(380., 860., e)), smoothstep(90., 430., e)); return mix(vec3(1., .90, .62), sky, smoothstep(uV2.x*.90, uV2.x*1.06, d + 5.*(vn(p/9.) - .5))); }

vec4 falls(vec2 p, float k){
  float a = floor(p.x/GR), x = (a + .5)*GR, v = .5*G*(1. + .17*(k - 1.) + .16*(h12(vec2(a, k)) - .5)), t = uV0.z, y1 = p.y, d = max(0., t - held(vec2(x, y1)).y), f1 = v*d*d;
  for(int i = 1; i <= 15; i++){ float s = float(i)/15., y2 = p.y -${H}.*pow(s, 1.8); if(y2 < -${MY}.) break; d = max(0., t - held(vec2(x, y2)).y); float f2 = y2 - p.y + v*d*d;
    if(f1*f2 < 0. || (f1 > 0. && f2 == 0.)){ float y = y1 + (y2 - y1)*f1/(f1 - f2), thin = abs((y1 - y2)/(f1 - f2)); d = max(0., t - held(vec2(x, y)).y); float e = y - p.y + v*d*d; y -= e*clamp((y1 - y2)/(f1 - f2), .02, 1.); vec2 g = vec2(a, floor(y/GR)); if(y > 0. && y < p.y - .5 && floor(h12(g + 7.7)*3.) == k && fract(y/GR) < 1.15*min(thin, 1.)) return vec4(grain(g), 1.); }
    y1 = y2; f1 = f2; }
  return vec4(0.);
}
float high(float x){ return (44. + 118.*exp(-pow((x - 196.)/230., 2.)) + 146.*exp(-pow((x - 1096.)/262., 2.)))*uV1.z + 5.*(vn(vec2(x/23., 1.)) - .5)*uV1.z; }
vec4 draw(vec2 q){
  vec2 p = q - vec2(${MX}., ${MY}.); float t = uV0.z; if(t < 0.) return vec4(0.); vec2 g = floor(vec2(p.x + GR*h12(vec2(floor(p.y/GR), 3.)), p.y)/GR); vec4 A = held(p); float away = length(p - uV0.xy), rough = 7.*(vn(p/6.) - .5) + 5.*(h12(g) - .5), e = A.x + rough - uV1.x; bool lies = t < A.y + .014*(h12(g + 9.) - .5);

  vec3 L = lamp(p)*uV1.y, c = L; float film = (.035 + .16*pow(vn(p/vec2(58., 90.)), 2.) + .10*vn(vec2(p.x/2.6, p.y/120.)))*(1. - .8*smoothstep(uV2.x*1.4, uV2.x*.8, away)) + uV1.w*(.55 + .5*vn(p/37.)), h = h12(g + 21.); if(h < film) c *= mix(vec3(.42, .22, .08), vec3(.16, .07, .02), h12(g + 5.));

  if(lies){ float turned = clamp((t*2900. - (away - uV2.x))/260., 0., 1.), th = smoothstep(-3., 15., e + 9.*(vn(p/3.7) - .5)), on_ = min(1., t*14.); vec3 o = mix(pic(p, 0.), grain(g), turned); o *= mix(1., .58 + .42*smoothstep(4., 80., e), on_); o += L*vec3(.30, .14, .05)*exp(-max(e, 0.)/46.)*(.30 + o)*on_; if(h12(g + 33.) < max(.16, th*1.1)*on_ + 1. - on_) c = o; else if(h12(g + 41.) < .22) c = L*vec3(.42, .22, .09); }
  vec4 f = vec4(0.); for(int k = 0; k < 3 && f.a < .5; k++) f = falls(p, float(k)); if(f.a > .5){ vec3 o = f.rgb; c = lies ? o : o*.62 + L*vec3(.10, .045, .01); }

  float top =${H}. - high(p.x), in_ = p.y - top + 3.*(h12(g + 2.) - .5); if(uV1.z > 0. && in_ > 0.){ float s = in_ + 9.*(vn(p/31.) - .5) + 4.*(vn(p/9.) - .5); vec3 o = pic(vec2(p.x + 240.*(vn(vec2(s/15., 4.)) - .5), 60. + 600.*fract(s/97. + .2)), 5.); o = mix(o*(.55 + .45*h12(g + 13.)), vec3(.20, .105, .045)*(.6 + .7*h12(g + 17.)), .52); o *= .55 + .45*exp(-in_/26.); o += L*exp(-in_*vec3(.16, .30, .60))*.85; c = o; }
  return vec4(c*(1. + .9*exp(-t/.045)*smoothstep(uV2.x*2.2, uV2.x*.6, away)), 1.);
}`;

export const OVER = [MX, MY];

export function sand(S, tex, how, { order = 48 } = {}) {
  const run = giving(how),
    p = S.add({
      frag: RUNS,
      texs: [tex, field(S, NX, NY, run.px)],
      w: W + 2 * MX,
      h: H + 2 * MY,
      px: 0,
      py: 0,
      order,
      vis: false,
    }),
    at = how.at || [640, 360];
  return {
    p,
    show(t, { lamp = 1, film = 0, heap = 1, clock = t } = {}) {
      p.vis = t >= 0;
      p.v0 = [...at, t, clock];
      p.v1 = [run.edge(t), lamp, heap * norm(t, 0.28, 1.35) ** 1.3, film];
      p.v2 = [how.r || 95, 0, 0, 0];
    },
  };
}
