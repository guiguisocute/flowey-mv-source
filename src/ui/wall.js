import { swarm, field } from '../engine/swarm.js';
import { DITHER } from './light.js';
import { FL, HALL } from './pix.js';
import { FACES } from '../data/faces.js';

export const WW = 232,
  WH = 132,
  PT = 6,
  MIDDLE = [116, 53],
  CORNER = [640 - (WW * PT) / 2, 360 - (WH * PT) / 2];

export const JAW = [2, 4, 7, 10, 14],
  THROAT = JAW.map((n) => CORNER[1] + (45 + (33.5 + (4 + n) / 2 - 29) * 4 + 2) * PT);

export const FACE = { none: 0, grin: 1, king: 2, king_: 3, mom: 4, mom_: 5, grin1: 6, jaw: 7 },
  SNOW = -1;
const load = async (url) => {
  const im = new Image();
  im.src = url;
  await im.decode();
  return im;
};

export const PLACE = [CORNER[0] + MIDDLE[0] * PT, CORNER[1] + MIDDLE[1] * PT, PT];

function head(px, { x = 116, y, rx, ry, ex, ey, er, my, mw, mh, out = 0 }) {
  const H = new Float32Array(WW * WH),
    q = (v) => v * v,
    ss = (a, b, v) => {
      const u = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return u * u * (3 - 2 * u);
    };
  for (let Y = 0; Y < WH; Y++)
    for (let X = 0; X < WW; X++) {
      const u = X - x,
        a = Math.abs(u),
        d = Math.sqrt(q(u / rx) + q((Y - y) / ry)),
        in_ = 1 - ss(0.72, 1.3, d);
      let h = 0.42 * in_ + 0.3 * Math.sqrt(Math.max(0, 1 - q(d / 1.12)));
      h += 0.2 * Math.exp(-q((a - ex) / (er * 1.5)) - q((Y - ey + er * 1.25) / (er * 0.6)));
      h -= 0.4 * Math.exp(-Math.pow(q((a - ex) / er) + q((Y - ey) / (er * 0.9)), 1.3));
      h += 0.17 * Math.exp(-q(u / (er * 0.55)) - q((Y - ey - (my - ey) * 0.28) / (er * 1.1)));
      h += 0.17 * Math.exp(-q((a - ex * 1.55) / (er * 1.1)) - q((Y - ey - (my - ey) * 0.42) / (er * 0.75)));
      const m = Math.pow(Math.abs(u / mw), 3) + Math.pow(Math.abs((Y - my) / mh), 3);
      h += (0.1 + out) * Math.exp(-0.5 * (q(u / (mw * 1.05)) + q((Y - my) / (mh * 1.3)))) - 0.34 * Math.exp(-m * 1.1);
      H[Y * WW + X] = h;
    }
  return H;
}
const blur = (A, r) => {
  const B = new Float32Array(A.length),
    C = new Float32Array(A.length),
    n = 2 * r + 1;
  for (let y = 0; y < WH; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += A[y * WW + Math.max(0, x)];
    for (let x = 0; x < WW; x++) {
      B[y * WW + x] = s / n;
      s += A[y * WW + Math.min(WW - 1, x + r + 1)] - A[y * WW + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < WW; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += B[Math.max(0, y) * WW + x];
    for (let y = 0; y < WH; y++) {
      C[y * WW + x] = s / n;
      s += B[Math.min(WH - 1, y + r + 1) * WW + x] - B[Math.max(0, y - r) * WW + x];
    }
  }
  return C;
};

async function pictures(S) {
  const [sh, body, soft, mom] = await Promise.all(
      [
        'assets/flowey/flower.png',
        HALL + 'king_body.png',
        HALL + 'king_face_soft.png',
        `${FL}Battle/spr_floweytoriel_0.png`,
      ].map(load),
    ),
    N = FACE.jaw + JAW.length,
    cv = document.createElement('canvas');
  cv.width = WW;
  cv.height = WH * N;
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#000';
  g.fillRect(0, 0, WW, WH * N);
  const into = (n, f) => {
      g.save();
      g.beginPath();
      g.rect(0, n * WH, WW, WH);
      g.clip();
      g.translate(0, n * WH);
      f();
      g.restore();
    },
    cell = (name) => {
      const i = FACES.indexOf(name);
      return [(i % 8) * 64, Math.floor(i / 8) * 64];
    };
  const rows = (name, a, b, k, my, down = 0) => {
      const [x, y] = cell(name);
      g.drawImage(sh, x, y + a, 64, b - a, MIDDLE[0] - 31 * k, my + (a + down - 29) * k, 64 * k, (b - a) * k);
    },
    face = (name) => rows(name, 8, 44, 3, MIDDLE[1]);
  const jaw = (n) => {
    rows('maw1', 8, 35, 4, 45);
    for (let j = 1; j <= n; j++) rows('maw1', 34, 35, 4, 45, j);
    rows('maw1', 35, 48, 4, 45, n);
  };
  const mouth = (k, cx, cy) => {
    const [x, y] = cell('grin0');
    g.fillStyle = '#000';
    g.fillRect(cx - 9.5 * k, cy - 6 * k, 19 * k, 12 * k);
    g.drawImage(sh, x + 22, y + 27, 18, 11, cx - 9 * k, cy - 5.5 * k, 18 * k, 11 * k);
  };
  const king = () => {
    const X = MIDDLE[0] - 187,
      Y = MIDDLE[1] - 58,
      dot = (x, y, w) => g.fillRect(X + x * 2, Y + y * 2, w * 2, 2);
    for (const x of [64, 110]) g.drawImage(body, x, 13, 10, 6, X + x * 2, Y + 34, 20, 12);
    g.fillStyle = '#fff';
    for (const [x, y, w] of [
      [66, 23, 1],
      [67, 24, 1],
      [68, 25, 1],
      [69, 26, 2],
      [71, 27, 3],
      [74, 28, 5],
    ]) {
      dot(x, y, w);
      dot(185 - x - w, y, w);
    }
    g.drawImage(soft, X + 136, Y, soft.width * 2, soft.height * 2);
  };
  const goat = () => g.drawImage(mom, 0, 0, 42, 28, MIDDLE[0] - 63, MIDDLE[1] - 42, 126, 84);
  into(FACE.grin, () => face('grin0'));
  into(FACE.grin1, () => face('grin1'));
  into(FACE.king, king);
  into(FACE.king_, () => {
    king();
    mouth(3, MIDDLE[0] + 1, MIDDLE[1] + 28);
  });
  into(FACE.mom, goat);
  into(FACE.mom_, () => {
    goat();
    mouth(3, MIDDLE[0], MIDDLE[1] + 13);
  });
  JAW.forEach((n, i) => into(FACE.jaw + i, () => jaw(n)));
  const G = { y: 55, rx: 31, ry: 30, ex: 15, ey: 37, er: 8.5, my: 62, mw: 22, mh: 10 },
    K = { y: 66, rx: 24, ry: 28, ex: 8.5, ey: 57, er: 5.5, my: 78, mw: 11, mh: 5 },
    M = { y: 56, rx: 35, ry: 31, ex: 13, ey: 44, er: 8, my: 69, mw: 11, mh: 6 },
    big = { x: 116, rx: 39, ry: 42, ex: 20, ey: 26, er: 11 };
  const heads = {
    [FACE.grin]: G,
    [FACE.grin1]: { ...G, my: 63.5, mh: 12 },
    [FACE.king]: K,
    [FACE.king_]: { ...K, my: 81, mw: 25, mh: 14, out: 0.34 },
    [FACE.mom]: M,
    [FACE.mom_]: { ...M, my: 66, mw: 25, mh: 14, out: 0.3 },
  };
  JAW.forEach((n, i) => {
    heads[FACE.jaw + i] = {
      ...big,
      y: 45 + n * 2,
      ry: 38 + n * 2,
      my: (THROAT[i] - CORNER[1]) / PT,
      mw: 29,
      mh: 10 + n * 2.1,
      out: 0.12,
    };
  });
  const d = g.getImageData(0, 0, WW, WH * N).data,
    px = new Float32Array(WW * WH * N * 4);
  for (let n = 0; n < N; n++) {
    const bit = new Float32Array(WW * WH);
    for (let i = 0; i < bit.length; i++) bit[i] = d[(n * WW * WH + i) * 4] > 127 ? 1 : 0;
    const H = heads[n] ? head(bit, heads[n]) : new Float32Array(WW * WH),
      e = blur(bit, 1);
    for (let i = 0; i < H.length; i++) H[i] = H[i] + 0.13 * e[i];
    const lo = blur(blur(H, 5), 4);
    for (let i = 0; i < H.length; i++)
      px.set(
        [bit[i], H[i], Math.max(0.18, Math.min(1, 1 - 2.6 * Math.max(0, lo[i] - H[i]))), 0],
        (n * WW * WH + i) * 4,
      );
  }
  return field(S, WW, WH * N, px);
}

const PLATES = `
const float SNOWS = 13.;
float rnd(vec2 g, float c){ vec2 e = max(uX[16].xy - g, g - uX[16].zw); return step(.60 + .5*smoothstep(4., -3., max(e.x, e.y)), h12(g*1.37 + c*3.11)); }
vec4 pic(float n, vec2 g){ return texelFetch(uPa, ivec2(clamp(g, vec2(0.), vec2(${WW - 1}., ${WH - 1}.))) + ivec2(0, int(max(n, 0.))*${WH}), 0); }
vec4 rel(float n, vec2 g){ vec4 p = pic(n, g); return vec4(p.g, (pic(n, g + vec2(1., 0.)).g - pic(n, g - vec2(1., 0.)).g)*.5, (pic(n, g + vec2(0., 1.)).g - pic(n, g - vec2(0., 1.)).g)*.5, p.b); }
void piece(float i, vec2 a, out vec3 P, out vec3 N, out vec4 C){
  vec2 g = vec2(mod(i, ${WW}.), floor(i/${WW}.)); float t = uT, h = h12(g + 1.), h2 = h12(g*1.7 + 9.), s0 = -9., now = 0., old = 0., u = 1.; int cur = 0, all = int(uV0.x);
  for(int k = 0; k < all; k++){ vec2 at = vec2(mod(uX[k].w, 256.), floor(uX[k].w/256.)); float s = uX[k].x + length((g - at)*vec2(1., 1.2))/uX[k].z + .05*h; if(t >= s){ cur = k; s0 = s; } }
  vec4 e = uX[cur], b = cur > 0 ? uX[cur - 1] : vec4(0.); float DUR = e.y >= ${FACE.jaw}. ? .11 : .16; vec2 from = vec2(mod(e.w, 256.), floor(e.w/256.)); float c1 = s0*SNOWS + h*7.; old = b.y < 0. ? rnd(g, floor(c1)) : pic(b.y, g).r;
  if(e.y < 0.){ float c = t*SNOWS + h*7., c0 = floor(c1); now = rnd(g, floor(c)); if(floor(c) > c0){ old = rnd(g, floor(c) - 1.); u = min(fract(c)/.62, 1.); } else u = min((t - s0)/DUR, 1.); } else { now = pic(e.y, g).r; u = clamp((t - s0)/DUR, 0., 1.); }
  bool turns = now != old || (u < 1. && h2 < (DUR < .12 ? .03 : .22)); float w = turns ? 3.14159265*(1. - u*u*(3. - 2.*u)) + .32*sin(u*9.42)*(1. - u) : 0.; vec2 o = g - from + vec2(h - .5, h2 - .5)*9.; vec3 ax = normalize(vec3(-o.y, o.x + 1e-3, 0.)); float c = cos(w), q = sin(w), z = 1. - c;

  float r0 = b.y < 0. ? e.y : b.y, r1 = e.y < 0. ? (cur + 1 < all ? uX[cur + 1].y : r0) : e.y, m = smoothstep(0., e.y < 0. ? .26 : .20, t - s0); vec4 R = mix(rel(r0, g), rel(r1, g), m); R.x += .05*vn(g*.055 + vec2(t*.7, -t*.5)); R.yz *= uV0.y/${PT}.; float D = R.x*uV0.y;
  vec2 v2 = (g - uV2.xy)*${PT}.; float l = length(v2), x = (l - uV1.y)/uV1.z, W = uV1.x*exp(-abs(x)*1.3); D += W*cos(x*6.28318); R.yz += v2/max(l, 1.)*W*-6.28318/uV1.z*sin(x*6.28318); vec3 n0 = normalize(vec3(-R.yz + (vec2(h, h2) - .5)*.11, 1.));
  vec3 v = vec3(a.x - .5, a.y*.5, 0.)*${PT}.*1.004, V = v*c + cross(ax, v)*q + ax*dot(ax, v)*z; V.z += dot(R.yz, V.xy); P = vec3(${CORNER[0]}., ${CORNER[1]}., 0.) + vec3((g + .5)*${PT}., D + abs(q)*4.) + V; N = n0*c + cross(ax, n0)*q + ax*dot(ax, n0)*z; C = vec4(c >= 0. ? now : old, R.w, h, 1.);
}`;
const FACED = `
vec4 shade(){
  vec3 n = normalize(N); if(n.z < 0.) n = -n; bool w = C.x > .5; float ao = C.y, h = C.z, f = a.y*.5 + .5; vec3 L = normalize(vec3(-.52 + .34*uV2.z, -.60, .60)), I = normalize(L + vec3(0., 0., 1.));
  float d = max(dot(n, L), 0.), k = .13 + 1.30*pow(d, 1.5)*ao, s = pow(max(dot(n, I), 0.), 46.), under = max(dot(n, normalize(vec3(.08, .82, .40))), 0.)*ao*uV1.w; vec2 e = vec2(a.x, f), px = vec2(fwidth(a.x), fwidth(f)), lo = smoothstep(px*.2, px + .10, e), hi = smoothstep(px*.2, px + .13, 1. - e);
  float rim = min(lo.x, lo.y)*.25 + .75, low = min(hi.x, hi.y), hinge = 1. - .20*exp(-pow((f - .5)/.045, 2.))*smoothstep(.30, .10, px.y), wear = vn(vec2(id*.37, id*.071) + e*vec2(3.1, 2.3)), old = smoothstep(.50, .95, vn(vec2(mod(id, ${WW}.), floor(id/${WW}.))*.21 + e*.21));
  vec3 c = w ? vec3(.94, .905, .855)*(.90 + .13*h - .08*wear)*(1. - .30*old*vec3(.8, 1., 1.15))*k : vec3(.052, .040, .046)*(.5 + k); c *= hinge*rim*mix(w ? .58 : .45, 1., low); c += (w ? .16 : .13)*s*ao*vec3(1., .95, .88) + vec3(.62, .035, .02)*under*(w ? .52 : .17);
  float far = length((P.xy - vec2(640., 300.))/vec2(800., 560.)); c *= mix(vec3(1.), vec3(.95, .36, .30), uV0.w)*uV0.z/(1. + 1.6*far*far*far); return vec4(c, 1.);
}`;

export async function wall(S, events, o = {}) {
  const p = swarm(S, { n: WW * WH, piece: PLATES, shade: FACED, texs: [await pictures(S)], vis: false, ...o }),
    { quiet = [999, 999, 999, 999] } = o;
  p.more = new Float32Array(68);
  events.forEach(([t, n, v = 420, at = MIDDLE], k) =>
    p.more.set([t, n, v, Math.round(at[0]) + 256 * Math.round(at[1])], k * 4),
  );
  p.more.set(quiet, 64);
  p.set = ({ out = 60, light = 1, red = 0, wave = [0, 0, 200], from = MIDDLE, under = 1, lamp = 0 }) => {
    p.vis = true;
    p.v0 = [events.length, out, light, red];
    p.v1 = [...wave, under];
    p.v2 = [...from, lamp, 0];
  };
  return p;
}

export const back = (S, o = {}) =>
  S.add({
    frag:
      DITHER +
      `vec4 draw(vec2 q){ vec2 g = floor(q/3.), w = g*3.; vec2 d = (w - vec2(1000., 640.))/vec2(560., 420.); float n = vn(w*.011 + vec2(uV0.y*.5, -uV0.y*.3))*.6 + vn(w*.03 - vec2(0., uV0.y*.9))*.4; vec3 c = pow(vec3(.80, .018, .012)*uV0.x*(.30 + .95*n)/(1. + dot(d, d)*1.6), vec3(.4545)); return vec4(stepped(c, 9., g), 1.); }`,
    w: 2000,
    h: 1280,
    x: -360,
    y: -280,
    z: -30,
    vis: false,
    ...o,
  });
