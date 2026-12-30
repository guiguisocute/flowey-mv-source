import { FL } from './pix.js';
import { at, word, line, taskbar, PORTRAIT } from './steam.js';
import { DITHER } from './light.js';
import { CURSOR } from './hole.js';
import { glass, GW, GH, GK } from './crack.js';
import { smile } from './smile.js';
import { table } from '../engine/swarm.js';
import { KING } from '../scenes/cold.js';

export const PLAYER = [114, 116, 768, 432],
  STEP = PLAYER[2] / 1280,
  DEEP = 6,
  STILL = [PLAYER[0] / (1 - STEP), PLAYER[1] / (1 - STEP)];

export const LONG = 593.08 - KING,
  clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;

const COL = 898,
  FIRST = 150,
  NEXT = 83,
  THUMB = [128, 72],
  DOWN = 620,
  H = 1312,
  UI = "font-family:'Segoe UI',sans-serif",
  WEB = 'font-family:Roboto,Arial,sans-serif;',
  INK = '#0f0f0f',
  MID = '#606060',
  GREY = '#f2f2f2',
  RED = '#ff0033',
  [X, Y, W, L] = PLAYER,
  B = Y + L;
const img = (x, y, w, n, st = '') =>
  `<img src="${FL}${n}.png" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;image-rendering:pixelated;${st}">`;
const say = (x, y, s, k, c, st = '') => word(x, y, s, k, c, WEB + st),
  pill = (x, y, w, h, c, inner = '') => at(x, y, w, h, `background:${c};border-radius:${h / 2}px`, inner),
  ROW = B + 46,
  BOX = [X, B + 68, W, 46];

const count = (y, mad) =>
  at(BOX[0] + 8, y + BOX[1] + 2, 460, 22, `background:${GREY}`) +
  say(
    X + 12,
    y + BOX[1] + 13,
    mad
      ? '1 flower is watching you &nbsp; ∞ friendliness pellets loaded'
      : '1 person is watching &nbsp; 0 comments loaded',
    11.5,
    INK,
    'font-weight:700;',
  );
const time = (y, s) => say(X + 122, y + B - 15, `${clock(s)} / ${clock(LONG)}`, 11.5, '#ffffff');
const owner = (y, mad) =>
  at(
    X,
    y + ROW - 14,
    28,
    28,
    'background:#000;border-radius:14px;overflow:hidden',
    img(1, 6, 26, `Battle/spr_floweyface_end_${mad ? 8 : 0}`),
  );
const list = (y, mad) =>
  [0, 1, 2, 3, 4, 5, 6]
    .map((k) => {
      const y0 = y + FIRST + k * NEXT;
      return (
        at(
          COL,
          y0,
          ...THUMB,
          'background:#000;border-radius:7px;overflow:hidden',
          img(20, mad ? 6 : 9, 88, `Battle/spr_floweyface_end_${mad ? 8 : 0}`) +
            at(
              93,
              54,
              31,
              14,
              'background:rgba(0,0,0,.72);border-radius:3px',
              say(3.5, 7.2, clock(LONG), 9.5, '#fff', 'font-weight:700;'),
            ),
        ) +
        say(COL + 137, y0 + 9, '[UNDERTALE]', 12.5, INK, 'font-weight:700;') +
        say(COL + 137, y0 + 25, 'Omega Flowey', 12.5, INK, 'font-weight:700;') +
        say(COL + 137, y0 + 43, 'Flowey', 10.8, MID) +
        say(COL + 137, y0 + 57, '1 view · 19 minutes ago', 10.8, MID) +
        line(1168, y0 + 3, '<path d="M8 3v.1M8 8v.1M8 13v.1"/>', 12, INK, 2.4)
      );
    })
    .join('');

const bar = () => {
  const w = '#ffffff',
    p = (18.9 - KING) / LONG,
    i = (x, d, z = 18, k = 1.5) => line(X + x, B - 15 - z / 2, d, z, w, k),
    w0 = W - 16;
  return (
    at(X, B - 72, W, 72, 'background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.70))') +
    at(X + 8, B - 34, w0, 3, 'background:rgba(255,255,255,.28)') +
    at(X + 8, B - 34, w0 * 0.17, 3, 'background:rgba(255,255,255,.42)') +
    at(X + 8, B - 34, w0 * p, 3, `background:${RED}`) +
    at(X + 8 + w0 * p - 5, B - 37.5, 10, 10, `background:${RED};border-radius:5px`) +
    i(16, '<path d="M3.500 2h3.500v12H3.500zM9.500 2H13v12H9.500z" fill="#fff" stroke="none"/>') +
    i(50, '<path d="M2.500 2l8.500 6-8.500 6zM11.800 2H14v12h-2.200z" fill="#fff" stroke="none"/>', 16) +
    i(
      84,
      '<path d="M1.500 5.500v5h3L8 13.500v-11L4.500 5.500z" fill="#fff" stroke="none"/><path d="M10 5.300a3.600 3.600 0 0 1 0 5.400M11.800 3a6.500 6.500 0 0 1 0 10"/>',
    ) +
    at(
      X + W - 206,
      B - 20,
      27,
      11,
      'background:rgba(255,255,255,.35);border-radius:6px',
      at(
        13,
        -2,
        15,
        15,
        'background:#fff;border-radius:8px',
        '<svg style="position:absolute;left:4.500px;top:3.500px" width="8" height="8" viewBox="0 0 8 8"><path d="M1 0l6 4-6 4z" fill="#0f0f0f"/></svg>',
      ),
    ) +
    i(
      W - 164,
      '<rect x="1" y="2.500" width="14" height="11" rx="1.500" fill="#fff" stroke="none"/><path d="M7 6.800C5.600 5.900 4 6.500 4 8s1.600 2.100 3 1.200M12.200 6.800c-1.400-.9-3-.3-3 1.200s1.600 2.100 3 1.200" stroke="#222" stroke-width="1.300"/>',
    ) +
    at(X + W - 164, B - 5.5, 18, 2, `background:${RED}`) +
    i(
      W - 132,
      '<circle cx="8" cy="8" r="4.300" stroke-width="2.600"/><path d="M8 .8v2.400M8 12.800v2.400M.8 8h2.400M12.800 8h2.400M2.900 2.900l1.700 1.700M11.400 11.400l1.700 1.700M13.100 2.900l-1.700 1.700M4.600 11.400l-1.700 1.700" stroke-width="2"/>',
    ) +
    i(W - 100, '<path d="M1.500 3h13v10h-13z"/><path d="M8 8h5v3.500H8z" fill="#fff" stroke="none"/>') +
    i(W - 68, '<path d="M1.500 4h13v8h-13z" stroke-width="2"/>') +
    i(W - 36, '<path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" stroke-width="2"/>')
  );
};
function sheet(steam, win) {
  const white = (x, y, w, h) => at(x, y, w, h, 'background:#ffffff'),
    tab = (x, w, s, on) =>
      at(
        x,
        6,
        w,
        26,
        on ? 'background:#f8fafc;border-radius:8px 8px 0 0' : 'border-right:1px solid #b9c2ce',
        (on
          ? img(9, 5, 16, 'Overworld/spr_flowey_0')
          : at(10, 7, 12, 12, 'border:1.500px solid #7c8796;border-radius:8px;box-sizing:border-box')) +
          word(32, 13, s, 11, on ? '#1b1b1b' : '#4a515b') +
          line(w - 21, 8, '<path d="M4 4l8 8M12 4l-8 8"/>', 11, '#5c646e', 1.6),
      );
  const me = (x, y, d) =>
    at(
      x,
      y,
      d,
      d,
      `background:#0b0d10;border-radius:${d / 2}px;overflow:hidden`,
      PORTRAIT.replace(
        'width="32" height="32"',
        `width="${Math.round(d * 0.78)}" height="${Math.round(d * 0.78)}" style="position:absolute;left:${(d * 0.11).toFixed(1)}px;top:${(d * 0.15).toFixed(1)}px"`,
      ),
    );

  const does = (x, w, d, s, on) =>
      pill(x, ROW - 13, w, 26, GREY, line(10, 5, d, 16, INK, 1.3) + say(32, 13.4, s, 12, INK, 'font-weight:700;')),
    up =
      '<path d="M1.500 7H4v7H1.500zM5 7l2.800-5.300c1.500 0 1.900 1.300 1.400 4.100H13c1.100 0 1.400.9 1.200 1.700l-1.300 5c-.2.900-.9 1.500-1.800 1.500H5z"',
    down =
      '<path d="M14.500 9H12V2h2.500zM11 9l-2.800 5.300c-1.500 0-1.900-1.300-1.400-4.100H3c-1.100 0-1.400-.9-1.200-1.700l1.300-5C3.300 2.600 4 2 4.900 2H11z"/>';
  return `<div style="position:relative;width:1280px;height:${H}px;${UI};overflow:hidden">
${at(0, 0, 1280, 32, 'background:#d3dbe6')}${tab(8, 240, '[UNDERTALE] Omega Flowey', 1)}${tab(249, 238, 'how to save everyone - Search')}${tab(488, 238, 'recover a deleted save - Search')}${line(738, 13, '<path d="M8 2v12M2 8h12"/>', 12, '#4a515b', 1.6)}${line(1164, 10, '<path d="M3 8h10"/>', 13, '#2b2f36', 1.2)}${line(1207, 10, '<path d="M3 3h10v10H3z"/>', 13, '#2b2f36', 1.2)}${line(1250, 10, '<path d="M3 3l10 10M13 3L3 13"/>', 13, '#2b2f36', 1.2)}
${at(0, 32, 1280, 33, 'background:#f8fafc')}${line(14, 41, '<path d="M9 3L4 8l5 5M4 8h10"/>', 15, '#3d434b', 1.5)}${line(46, 41, '<path d="M7 3l5 5-5 5M12 8H2"/>', 15, '#b4bac2', 1.5)}${line(78, 41, '<path d="M13 8a5 5 0 1 1-1.500-3.600M13 2v3h-3"/>', 15, '#3d434b', 1.5)}${at(108, 37, 1032, 23, 'background:#ffffff;border:1px solid #d5dae1;border-radius:12px;box-sizing:border-box')}${line(119, 42, '<path d="M4 7h8v6H4zM5.500 7V5a2.500 2.500 0 0 1 5 0v2"/>', 12, MID, 1.4)}${word(139, 48.5, 'my.world/watch?v=best-friend', 11.5, '#24272c')}${line(1112, 41, '<path d="M8 2l1.800 3.900 4.200.5-3.100 2.900.8 4.200L8 11.400l-3.700 2.100.8-4.200L2 6.400l4.200-.5z"/>', 14, MID, 1.2)}${me(1160, 38, 21)}${line(1245, 41, '<path d="M3 8h.1M8 8h.1M13 8h.1"/>', 15, '#3d434b', 2.4)}
${white(0, 65, 1280, Y - 65)}${white(0, Y, X, L)}${white(X + W, Y, 1280 - X - W, L)}${white(0, B, 1280, 720 - B)}
${line(19, 76, '<path d="M1.500 3.500h13M1.500 8h13M1.500 12.500h13"/>', 17, INK, 1.4)}${at(52, 75, 28, 20, `background:${RED};border-radius:6px`, '<svg style="position:absolute;left:10px;top:5px" width="10" height="10" viewBox="0 0 10 10"><path d="M0 0l10 5L0 10z" fill="#fff"/></svg>')}
${at(396, 71, 368, 28, 'background:#fff;border:1px solid #cccccc;border-radius:14px 0 0 14px;box-sizing:border-box', say(16, 13.4, 'your best friend', 12.5, INK))}${at(763, 71, 46, 28, 'background:#f8f8f8;border:1px solid #cccccc;border-radius:0 14px 14px 0;box-sizing:border-box', line(14, 5, '<circle cx="7" cy="7" r="4.800"/><path d="M10.600 10.600L14.500 14.500"/>', 17, INK, 1.3))}${pill(820, 71, 28, 28, GREY, line(6, 6, '<path d="M6 3.500a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0z" fill="#0f0f0f"/><path d="M3.500 7.500a4.500 4.500 0 0 0 9 0M8 12v2.500"/>', 16, INK, 1.3))}
${pill(1056, 71, 82, 28, GREY, line(9, 6, '<path d="M8 2v12M2 8h12"/>', 16, INK, 1.3) + say(31, 14.4, 'Create', 12.5, INK, 'font-weight:700;'))}${line(1157, 76, '<path d="M3.500 11.500V7a4.500 4.500 0 0 1 9 0v4.500l1 1h-11zM6.500 14h3"/>', 18, INK, 1.2)}${at(1167, 72, 13, 13, `background:${RED};border-radius:7px;border:1.500px solid #fff`, say(3.6, 6.8, '6', 9, '#fff', 'font-weight:700;'))}${me(1206, 71, 27)}
${bar()}${time(0, 18.9 - KING)}
${say(X, B + 17, '[UNDERTALE] Omega Flowey', 17, INK, 'font-weight:700;')}
${owner(0)}${say(X + 37, ROW - 6, 'Flowey', 13, INK, 'font-weight:700;')}${line(X + 82, ROW - 12, '<circle cx="8" cy="8" r="7" fill="#606060" stroke="none"/><path d="M4.800 8.200l2.200 2.200 4.200-4.500" stroke="#fff"/>', 11, MID, 1.7)}${say(X + 37, ROW + 8, 'your best friend · 1 subscriber', 10.5, MID)}${pill(X + 202, ROW - 13, 112, 26, GREY, line(10, 5, '<path d="M3.500 11.500V7a4.500 4.500 0 0 1 9 0v4.500l1 1h-11zM6.500 14h3"/>', 15, INK, 1.3) + say(31, 13.4, 'Subscribed', 12, INK, 'font-weight:700;'))}
${pill(X + 446, ROW - 13, 100, 26, GREY, line(12, 5, up + ' fill="#0f0f0f"/>', 16, INK, 1.2) + say(35, 13.4, '1', 12, INK, 'font-weight:700;') + at(54, 5, 1, 16, 'background:#cfcfcf') + line(68, 5, down, 16, INK, 1.2))}${does(X + 554, 78, '<path d="M9 2.500l5.500 5L9 12.500V9.500C5.500 9.500 3.500 11 1.500 13.500 2 9 4.500 6 9 5.700z"/>', 'Share')}${does(X + 640, 98, '<path d="M8 2v8.500M4.500 7.500L8 11l3.500-3.500M2.500 13.500h11"/>', 'Download')}${pill(X + 742, ROW - 13, 26, 26, GREY, line(6, 6, '<path d="M3 8h.1M8 8h.1M13 8h.1"/>', 14, INK, 2.4))}
${at(...BOX, `background:${GREY};border-radius:8px`)}${count(0)}${say(X + 12, BOX[1] + 31, 'Do not reload without permission from Flowey. &nbsp; <b>...more</b>', 11.5, INK)}
${me(X, B + 120, 19)}${say(X + 29, B + 129, 'Add a friendliness pellet...', 11.5, MID)}${at(X + 29, B + 138, W - 29, 1, 'background:#d0d0d0')}
${[
  ['All', 0, 32, 1],
  ['From Flowey', 40, 86],
  ['Related', 134, 62],
  ['For you', 204, 62],
]
  .map(([t, x, w, on]) =>
    at(
      COL + x,
      Y,
      w,
      23,
      `background:${on ? INK : GREY};border-radius:6px`,
      say(w / 2, 11.8, t, 11.3, on ? '#fff' : INK, 'transform:translateX(-50%);'),
    ),
  )
  .join('')}${list(0)}
<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform:scale(.6666667);transform-origin:0 0">${taskbar(steam, win, '0:19', true)}</div>
${white(COL - 4, FIRST + DOWN - 4, 386, 550)}${list(DOWN, 1)}${white(X - 2, ROW + DOWN - 16, 32, 32)}${owner(DOWN, 1)}${count(DOWN, 1)}${at(0, DOWN, 1280, 692, '', bar() + time(0, 20 - KING))}</div>`;
}

const E = 9.4,
  FACE = [640, 366],
  STARTS = [0, 0.15, 0.3],
  LASTS = [0.055, 0.055, 0.2],
  BLOW = [213, 118];

const PAPER = 0.97,
  TOP = 66,
  LOW = 688,
  PAGE =
    DITHER +
    CURSOR +
    `
const vec4 PL = vec4(${PLAYER.map((v) => v.toFixed(1)).join(', ')});
vec4 pane(ivec2 c){ return c.x < 0 || c.y < 0 || c.x >= ${GW} || c.y >= ${GH} ? vec4(9., 0., 0., 9.) : texelFetch(uPb, c, 0); }
vec4 draw(vec2 q){
  vec2 p = uV0.xy + q*uV0.z, dx = gx*uV0.z, dy = gy*uV0.z; vec3 col = vec3(0.), edge = vec3(0.); float A = 1., shade = 1., e = 0.;
  if(uV3.z > 0.){ vec2 d = (q - uV3.xy)/uV3.z, w = uV4.xy; float l = length(w); if(l > .001){ vec2 n = w/l, m = vec2(-n.y, n.x); d = n*dot(d, n)/(1. + l) + m*dot(d, m)*(1. + l*.5); } vec4 c = cursor(d, uV3.w, uV0.w, uV4.z, 1.); if(c.a > 0.) return vec4(c.rgb, 1.); vec2 o = d - AM; float r = max(length(o), 4.); p += o/r*uV4.w*exp(-r/16.)*uV3.z*uV0.z; }
  float k = uV2.x; if(k > 0.){
    vec2 g = floor(p/${GK}.); ivec2 c = ivec2(g); vec4 m = pane(c); float r = length(g - vec2(${BLOW[0]}., ${BLOW[1]}.)), loose = smoothstep(.02, .10, k*1.08 - pow(r/262., .92)*.93);
    if(m.x <= k){ e = uV1.w; edge = mix(vec3(.045, .06, .085), vec3(.36, .45, .53), step(.82, h12(g*.7 + 3.))); } else { float l = 0.; for(int i = -2; i < 3; i++) for(int j = -2; j < 3; j++) if((i != 0 || j != 0) && pane(c + ivec2(i, j)).x <= k){ float n = length(vec2(i, j)); l += (i + j > 0 ? 1. : .25)/(n*n*n); } shade *= 1. - .42*uV1.w*min(l*.45, 1.); }
    vec2 o = (vec2(h12(vec2(m.y, 3.)), h12(vec2(m.y, 7.))) - .5)*2.*uV2.y*loose; float z = 1. + (h12(vec2(m.y, 13.)) - .5)*.035*loose; p = (p - vec2(640., 360.))*z + vec2(640., 360.) + o; dx *= z; dy *= z; shade *= mix(1., .74 + .32*h12(vec2(m.y, 21.)), loose*(.4 + .6*uV1.w));
  }
  if(uV1.x >= 0.){
    vec2 g = floor(p/${GK}.); vec4 m = pane(ivec2(g)); vec2 d = g - vec2(mod(m.z, 1000.), floor(m.z/1000.)); float u = uV1.x - m.w, r = length(d);
    if(u > 0. && r < .5){ float f = exp(-u/.05); vec3 hot = SIX[int(mod(m.w*17. + h12(g)*1.5, 6.))]; return vec4(mix(f > .72 ? mix(hot, vec3(1.), .55) : f > .10 + .5*h12(g + 5.) ? hot*f : vec3(0.), edge, e*.8), 1.); }
    if(u > 0. && p.y > ${TOP}. && p.y < ${LOW}.){ float s = 60.*u + 7200.*u*u, h = h12(g + 9.); vec2 a = (s > 2. ? (g + .5)*${GK}. : p) + d/max(r, .5)*s*(.75 + .5*h12(g + 3.)); if(a.x < 0. || a.x > 1280. || a.y < ${TOP}. || a.y > ${LOW}. || h12(floor(a/${GK}.) + 17.) > 1. - smoothstep(.02, .20, u + .06*(h - .5))) return vec4(mix(vec3(${PAPER})*shade, edge, e*.8), 1.); p = a; }
  }
  int n = int(floor(uV2.z)); float more = uV2.z - float(n); for(int i = 0; i < ${DEEP + 2}; i++){
    if(i == n && more > 0.){ float z = pow(${STEP}, 1. - more); p = vec2(${STILL.map((v) => v.toFixed(1)).join(', ')})*(1. - z) + p*z; dx *= z; dy *= z; }
    if(i == n + (more > 0. ? 1 : 0)){ col += A*pow(max(textureGrad(uTex, vec2(p.x/1280., 1. - p.y/720.), vec2(dx.x/1280., -dx.y/720.), vec2(dy.x/1280., -dy.y/720.)).rgb, 0.), vec3(.4545)); break; }
    if(i == 0) p = clamp(p, vec2(.5), vec2(1279.5, 719.5)); vec2 s = p; if((p.x > ${COL - 4}. && p.y > ${FIRST - 4}. && p.y < min(uV1.y, 688.)) || (uV1.y > .5 && p.x > ${X - 1}. && p.x < ${X + 29}. && abs(p.y - ${ROW}.) < 15.) || (uV1.y > 688. && p.x > ${X + 8}. && p.x < ${X + 468}. && p.y > ${BOX[1] + 2}. && p.y < ${BOX[1] + 24}.) || (uV1.z > .5 && p.x > ${X + 118}. && p.x < ${X + 220}. && p.y > ${B - 26}. && p.y < ${B - 4}.)) s.y += ${DOWN}.;
    bool in_ = p.x > PL.x && p.y > PL.y && p.x < PL.x + PL.z && p.y < PL.y + PL.w; vec4 t = i == 0 && p.y > uV2.w && p.y < 688. && p.x > ${COL}. && p.x < ${COL + THUMB[0]}. && mod(p.y - ${FIRST}., ${NEXT}.) < ${THUMB[1]}. ? vec4(.90, .90, .90, 1.) : textureGrad(uPa, clamp(s, vec2(.5), vec2(1279.5, ${H}. - .5))/vec2(1280., ${H}.), dx/vec2(1280., ${H}.), dy/vec2(1280., ${H}.)); if(!in_) t = vec4(t.rgb + 1. - t.a, 1.); col += A*t.rgb*${PAPER}; A *= 1. - t.a; if(!in_ || A < .004) break;
    p = (p - PL.xy)/${STEP}; dx /= ${STEP}; dy /= ${STEP};
  }
  return vec4(mix(col*shade, edge, e*.8), 1.);
}`;

export async function page(S, was, { order = 40 } = {}) {
  const [a, b] = await Promise.all(
      ['steam', 'windows11'].map(
        async (n) => (await (await fetch(`assets/brand/${n}.svg`)).text()).match(/ d="([^"]+)"/)[1],
      ),
    ),
    M = await smile({ w: GW, h: GH, k: GK, at: FACE, e: E, starts: STARTS, lasts: LASTS });
  const pane = glass(S, {
      x: BLOW[0],
      y: BLOW[1],
      seed: 777,
      rays: 19,
      rings: [8, 17, 31, 52, 84, 126, 178],
      wide: 2.6,
      bend: 0.34,
      sides: 0.07,
      knots: 0.8,
    }),
    T = table(S, GW, GH);
  for (let i = 0; i < GW * GH; i++) {
    const j = M.near[i];
    T.data.set(
      [
        ((pane.px[i * 4] * 256 + pane.px[i * 4 + 1]) / 65535) * 2,
        pane.px[i * 4 + 2],
        (j % GW) + 1000 * Math.floor(j / GW),
        M.when[j],
      ],
      i * 4,
    );
  }
  T.put();
  const paper = S.add({ html: sheet(a, b), w: 1280, h: H, k: 2, order, vis: false }),
    film = S.add({ frag: PAGE, texs: [paper, T.tex], w: 1280, h: 720, order: order + 0.1, vis: false });
  film.tex = was;
  return {
    all: [paper, film],
    pane,
    brush: (s) => M.brush(s),
    set({
      see = [0, 0, 1],
      deep = DEEP,
      load = 6,
      clock: c = 0,
      since = null,
      mad = 0,
      tick = false,
      crack = 0,
      shift = 0,
      thin = 1,
      hand = null,
    }) {
      paper.vis = film.vis = true;
      film.v0 = [...see, c];
      film.v1 = [
        since === null ? -1 : since,
        mad > 7 ? 999 : mad ? FIRST - 4 + NEXT * (mad - 1) : 0,
        tick ? 1 : 0,
        thin,
      ];
      film.v2 = [crack, shift, deep, load > 5 ? 999 : FIRST + NEXT * Math.max(0, load)];
      film.v3 = hand ? [hand.x, hand.y, hand.s, hand.form ?? 1] : [0, 0, 0, 0];
      film.v4 = hand ? [hand.sx || 0, hand.sy || 0, hand.heat || 0, hand.pull ?? 3] : [0, 0, 0, 0];
    },
  };
}
