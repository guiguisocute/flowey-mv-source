import { ARROW } from './steam.js';
import art from '../assets/sprites.json' with { type: 'json' };

const { HEARTPATH } = art;

export const TOP = 40,
  SMALL = 0.8;

export const PARTS = {
  name: [0, -40, 228, 40],
  min: [1112, -40, 56, 40],
  max: [1168, -40, 56, 40],
  close: [1224, -40, 56, 40],
};

export function title(S, over = 1, name = 'UNDERTALE') {
  const cv = document.createElement('canvas');
  cv.width = 2560;
  cv.height = 6 * TOP;
  const g = cv.getContext('2d');
  g.scale(2, 2);
  g.textBaseline = 'middle';
  g.lineWidth = 1.5;
  [
    [name, '#1b1b1b', 0],
    [name, '#1b1b1b', 1],
    [name + ' (Not Responding)', '#5d5d5d', over],
  ].forEach(([s, ink, hot], i) => {
    const y = i * TOP,
      m = y + TOP / 2,
      path = (...p) => {
        g.beginPath();
        p.forEach(([a, b, c, d]) => {
          g.moveTo(a, b);
          g.lineTo(c, d);
        });
        g.stroke();
      };
    g.fillStyle = '#f3f3f3';
    g.fillRect(0, y, 1280, TOP);
    g.save();
    g.translate(13, y + 9.5);
    g.scale(21 / 16, 21 / 16);
    g.fillStyle = '#ff0000';
    g.fill(new Path2D(HEARTPATH));
    g.restore();
    g.fillStyle = ink;
    g.font = "18px 'Segoe UI','Microsoft YaHei UI','Microsoft YaHei',sans-serif";
    g.fillText(s, 44, m + 1);
    if (hot) {
      g.fillStyle = '#c42b1c';
      g.fillRect(1224, y, 56, TOP);
    }
    g.strokeStyle = ink;
    path([1133, m, 1147, m]);
    g.strokeRect(1189.5, m - 6.5, 13, 13);
    g.strokeStyle = hot ? '#ffffff' : ink;
    path([1245.5, m - 6.5, 1258.5, m + 6.5], [1258.5, m - 6.5, 1245.5, m + 6.5]);
  });
  return S.canvas(cv);
}

export const DRAG = `
float held(vec2 u, float R){ float h = 0.; for(int i = 0; i < 4; i++){ vec4 c = uX[1 + i]; float g = max(dot(u, c.xy), 0.); g *= g; h += c.w*g*g*g*g*g*smoothstep(.08, .88, R/c.z); } return h; }
float drag(vec2 u, float R, float P, float core){ float q = R*R, k = core*core; q *= q; return P*(1. + 1.15*u.x*u.x)*(1. - held(u, R))*q/(q + k*k + 1.); }
`;

export function corners(more, mouth, at, s, hold) {
  [
    [0, -TOP],
    [1280, -TOP],
    [1280, 720],
    [0, 720],
  ].forEach(([x, y], i) => {
    const dx = at[0] + (x - 640) * s - mouth[0],
      dy = at[1] + (y - 360) * s - mouth[1],
      l = Math.hypot(dx, dy);
    more.set([dx / l, dy / l, l, hold[i]], 4 + i * 4);
  });
  return more;
}

export const WINDOW =
  DRAG +
  `
vec3 draw(vec2 p){
  vec2 S = p*vec2(1280., 720.), d = S - uV1.xy, px = 1./uRes; float r = max(length(d), 1e-3), R = r; vec2 u = d/r; for(int i = 0; i < 6; i++) R = sqrt(r*r + drag(u, R, uV0.w, uV1.z));
  vec2 v = (uV1.xy + u*R - uV0.xy)/uV0.z + vec2(640., 360.), c = abs(v - vec2(640., 340.)) - vec2(631., 371.), b = abs(v - vec2(640., 356.)) - vec2(631., 371.);
  float sd = (length(max(c, 0.)) + min(max(c.x, c.y), 0.) - 9.)*uV0.z, a = clamp(.5 - sd*uRes.x/1280., 0., 1.), sh = uV2.y*exp(-max(length(max(b, 0.)) + min(max(b.x, b.y), 0.) - 9., 0.)/40.);
  vec3 o = a > .995 ? vec3(0.) : kept(p, vec2(px.x, 0.), vec2(0., px.y))*uV2.x*(1. - sh), w; if(a <= 0.) return o;
  if(v.y < 0.){ vec2 g = vec2(1./1280., 1./120.); float k = 1280./uRes.x/uV0.z; w = lin(textureGrad(uPb, vec2(v.x, v.y + 40. + 40.*uV1.w)*g, vec2(k*g.x, 0.), vec2(0., k*g.y)).rgb)*.62; }
  else { vec2 q = v/vec2(1280., 720.), e = .25*px/uV0.z; w = v.y < uV2.z ? vec3(0.) : (img(q + e*vec2(1., .5)) + img(q - e*vec2(1., .5)) + img(q + e*vec2(.5, -1.)) + img(q - e*vec2(.5, -1.)))*.25; }
  return mix(o, w, a);
}`;

export function pointer(S) {
  const arrow = S.add({ html: ARROW, w: 14, h: 21, k: 4, px: 0, py: 0, over: true, order: 60, vis: false });
  const ring = S.add({
    frag: 'vec4 draw(vec2 q){ vec2 p = q - uSize*.5; float r = length(p), w = clamp(2.1 - abs(r - 8.4), 0., 1.), u = fract(atan(p.y, p.x)/6.2831853 - uV0.x); return vec4(mix(vec3(.75, .90, 1.), vec3(0., .40, .84), smoothstep(.1, .9, u))*w, w); }',
    w: 26,
    h: 26,
    over: true,
    order: 60,
    vis: false,
  });
  return {
    all: [arrow, ring],
    set(x, y, { wait = false, turn = 0, press = 0 } = {}) {
      arrow.vis = !wait;
      ring.vis = wait;
      Object.assign(arrow, { x, y, s: 1 - 0.12 * press });
      Object.assign(ring, { x: x - 8, y: y - 6 });
      ring.v0 = [turn, 0, 0, 0];
    },
  };
}
