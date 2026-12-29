import { FL } from './pix.js';
import { at, word, line, taskbar, PORTRAIT } from './steam.js';
import { DITHER } from './light.js';
import { CURSOR } from './hole.js';
import { glass, GW, GH, GK } from './crack.js';
import { smile } from './smile.js';
import { table } from '../engine/swarm.js';
import { KING } from '../scenes/cold.js';

export const PLAYER = [150, 160, 768, 432],
  STEP = PLAYER[2] / 1280,
  DEEP = 6,
  STILL = [PLAYER[0] / (1 - STEP), PLAYER[1] / (1 - STEP)];

export const LONG = 491.7335 - KING,
  clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
const COL = 942,
  DOWN = 620,
  H = 1312,
  UI = "font-family:'Segoe UI','Microsoft YaHei UI','Microsoft YaHei',sans-serif",
  INK = '#18191c',
  MID = '#61666d',
  GREY = '#9499a0',
  BLUE = '#00a1d6';
const img = (x, y, w, n, st = '') =>
  `<img src="${FL}${n}.png" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;image-rendering:pixelated;${st}">`;

const count = (y, mad) =>
  word(164, y, mad ? '1 朵花正在看你，已装填 ∞ 颗友谊颗粒' : '1 人正在看，已装填 0 条弹幕', 12, MID);
const time = (y, s) => word(232, y, `${clock(s)} / ${clock(LONG)}`, 11.5, '#ffffff');
const column = (y, mad) => {
  const face = mad ? 8 : 0,
    thumb = (k) =>
      at(
        COL,
        y + 134 + k * 83,
        128,
        72,
        'background:#000;border-radius:5px;overflow:hidden',
        img(20, mad ? 6 : 9, 88, `Battle/spr_floweyface_end_${face}`) +
          at(92, 55, 33, 14, 'background:rgba(60,60,60,.75);border-radius:2px', word(3.5, 7, clock(LONG), 9.5, '#fff')),
      );
  return (
    at(COL - 10, y, 320, 580, 'background:#ffffff') +
    at(
      COL,
      y + 6,
      44,
      44,
      'background:#000;border-radius:22px;overflow:hidden',
      img(1, 9, 42, `Battle/spr_floweyface_end_${face}`),
    ) +
    word(COL + 54, y + 18, '小花', 14.5, '#d79a00', 'font-weight:600') +
    word(COL + 54, y + 38, '你最好的朋友', 11, GREY) +
    at(COL + 214, y + 14, 84, 27, 'background:#e3e5e7;border-radius:6px', word(16, 13, '已关注 1', 12, GREY)) +
    at(
      COL,
      y + 64,
      298,
      34,
      'background:#f1f2f3;border-radius:6px',
      word(14, 17, '弹幕列表', 13, INK) + line(272, 9, '<path d="M4 6l4 4 4-4"/>', 16, MID, 1.6),
    ) +
    word(COL, y + 117, '接下来播放', 13.5, INK, 'font-weight:600') +
    word(COL + 206, y + 117, '自动连播', 11.5, GREY) +
    at(
      COL + 262,
      y + 109,
      32,
      16,
      `background:${BLUE};border-radius:8px`,
      at(18, 2, 12, 12, 'background:#fff;border-radius:6px'),
    ) +
    [0, 1, 2, 3, 4, 5]
      .map(
        (k) =>
          thumb(k) +
          word(COL + 140, y + 145 + k * 83, '【UNDERTALE】', 13, INK) +
          word(COL + 140, y + 164 + k * 83, '六魂花战', 13, INK) +
          word(COL + 140, y + 184 + k * 83, '小花', 11, GREY) +
          word(COL + 140, y + 200 + k * 83, '▷ 1　　▤ 0', 10.5, GREY),
      )
      .join('')
  );
};
const bar = () => {
  const [X, Y, W, L] = PLAYER,
    b = Y + L,
    w = '#ffffff',
    p = (18.9 - KING) / LONG,
    i = (x, d, s = 18, k = 1.5) => line(X + x, b - 14 - s / 2, d, s, w, k);
  return (
    at(X, b - 72, W, 72, 'background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.78))') +
    at(X + 12, b - 34, W - 24, 3, 'background:rgba(255,255,255,.26);border-radius:2px') +
    at(X + 12, b - 34, (W - 24) * 0.19, 3, 'background:rgba(255,255,255,.40);border-radius:2px') +
    at(X + 12, b - 34, (W - 24) * p, 3, `background:${BLUE};border-radius:2px`) +
    img(X + 12 + (W - 24) * p - 8, b - 41, 17, 'Overworld/spr_flowey_0') +
    i(16, '<path d="M4 2h3v12H4zM9.500 2h3v12h-3z" fill="#fff" stroke="none"/>') +
    i(48, '<path d="M3 2l8 6-8 6zM11.500 2h2v12h-2z" fill="#fff" stroke="none"/>', 16) +
    word(X + W - 282, b - 14, '1080P 高清', 11.5, w) +
    word(X + W - 204, b - 14, '倍速', 11.5, w) +
    i(W - 164, '<path d="M2 5.500v5h3l4 3.500V2L5 5.500zM11.500 5a4 4 0 0 1 0 6"/>') +
    i(W - 132, '<circle cx="8" cy="8" r="2.300"/><path d="M8 1.500l5.600 3.200v6.600L8 14.500l-5.600-3.200V4.700z"/>') +
    i(W - 100, '<path d="M1.500 3h13v10h-13zM8 8h5v3.500H8z"/>') +
    i(W - 68, '<path d="M1.500 3.500h13v9h-13zM5 6L3.500 8 5 10M11 6l1.500 2-1.500 2"/>') +
    i(W - 36, '<path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/>', 18, 1.8)
  );
};
function sheet(steam, win) {
  const [X, Y, W, L] = PLAYER,
    white = (x, y, w, h) => at(x, y, w, h, 'background:#ffffff'),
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
  const icon = (x, d, s, on) => line(x, 645, d, 24, on ? BLUE : MID, 1.2) + word(x + 33, 657, s, 13, on ? BLUE : MID);
  return `<div style="position:relative;width:1280px;height:${H}px;${UI};overflow:hidden">
${at(0, 0, 1280, 32, 'background:#d3dbe6')}${tab(8, 240, '【UNDERTALE】六魂花战', 1)}${tab(249, 238, '怎样让所有人都活下来 - 搜索')}${tab(488, 238, '存档被删了还能找回来吗 - 搜索')}${line(738, 13, '<path d="M8 2v12M2 8h12"/>', 12, '#4a515b', 1.6)}${line(1164, 10, '<path d="M3 8h10"/>', 13, '#2b2f36', 1.2)}${line(1207, 10, '<path d="M3 3h10v10H3z"/>', 13, '#2b2f36', 1.2)}${line(1250, 10, '<path d="M3 3l10 10M13 3L3 13"/>', 13, '#2b2f36', 1.2)}
${at(0, 32, 1280, 33, 'background:#f8fafc')}${line(14, 41, '<path d="M9 3L4 8l5 5M4 8h10"/>', 15, '#3d434b', 1.5)}${line(46, 41, '<path d="M7 3l5 5-5 5M12 8H2"/>', 15, '#b4bac2', 1.5)}${line(78, 41, '<path d="M13 8a5 5 0 1 1-1.500-3.600M13 2v3h-3"/>', 15, '#3d434b', 1.5)}${at(108, 37, 1032, 23, 'background:#ffffff;border:1px solid #d5dae1;border-radius:12px;box-sizing:border-box')}${line(119, 42, '<path d="M4 7h8v6H4zM5.500 7V5a2.500 2.500 0 0 1 5 0v2"/>', 12, MID, 1.4)}${word(139, 48.5, 'my.world/watch/best-friend', 11.5, '#24272c')}${line(1112, 41, '<path d="M8 2l1.800 3.900 4.200.5-3.100 2.900.8 4.200L8 11.400l-3.700 2.100.8-4.200L2 6.400l4.200-.5z"/>', 14, MID, 1.2)}${at(1160, 38, 21, 21, 'background:#0b0d10;border-radius:11px;overflow:hidden', PORTRAIT.replace('width="32" height="32"', 'width="17" height="17" style="position:absolute;left:2px;top:3px"'))}${line(1245, 41, '<path d="M3 8h.1M8 8h.1M13 8h.1"/>', 15, '#3d434b', 2.4)}
${white(0, 65, 1280, Y - 65)}${white(0, Y, X, L)}${white(X + W, Y, 1280 - X - W, L)}${white(0, Y + L, 1280, 720 - Y - L)}${at(0, 65, 1280, 40, 'background:#ffffff;box-shadow:0 1px 3px rgba(0,0,0,.14)')}${at(24, 74, 23, 21, `background:${BLUE};border-radius:6px`, '<svg style="position:absolute;left:8px;top:5px" width="10" height="11" viewBox="0 0 10 11"><path d="M0 0l10 5.500L0 11z" fill="#fff"/></svg>')}${['首页', '番剧', '直播', '游戏', '会员'].map((s, i) => word(62 + i * 46, 85, s, 13, INK)).join('')}${at(430, 71, 390, 28, 'background:#f1f2f3;border-radius:8px', word(14, 14, 'your best friend', 12, GREY) + line(362, 6, '<circle cx="7" cy="7" r="4.500"/><path d="M10.500 10.500L14 14"/>', 16, MID, 1.6))}${at(884, 72, 27, 27, 'background:#0b0d10;border-radius:14px;overflow:hidden', PORTRAIT.replace('width="32" height="32"', 'width="21" height="21" style="position:absolute;left:3px;top:4px"'))}${['消息', '动态', '收藏', '历史'].map((s, i) => word(934 + i * 46, 85, s, 12.5, INK)).join('')}${at(1150, 71, 90, 28, `background:${BLUE};border-radius:8px`, word(31, 14, '投稿', 13, '#ffffff'))}
${word(X, 126, '【UNDERTALE】六魂花战', 19, INK, 'font-weight:600')}${word(X + 2, 147, '▷ 1　　▤ 0　　2026-12-24 00:00:00　　⊘ 未经小花授权，禁止读档', 11, GREY)}
${bar()}${time(Y + L - 14, 18.9 - KING)}
${at(X, Y + L, W, 39, 'background:#ffffff;box-shadow:0 2px 5px rgba(0,0,0,.13)')}${count(Y + L + 20)}${at(X + 330, Y + L + 6, 424, 27, 'background:#f1f2f3;border-radius:7px', word(14, 13, '发射一颗友谊颗粒吧', 11.5, GREY) + at(364, 0, 60, 27, `background:${BLUE};border-radius:0 7px 7px 0`, word(17, 13, '发送', 12.5, '#ffffff')))}
${icon(X + 4, '<path d="M2 7h2.500v6.500H2zM5.500 7l2.600-5c1.500 0 1.800 1.200 1.300 4H13c1 0 1.300.8 1.100 1.600l-1.200 4.700c-.2.800-.8 1.200-1.600 1.200H5.500z"/>', '1', 1)}${icon(X + 110, '<circle cx="8" cy="8" r="6"/><path d="M5 5.500h6M8 5.500v6M5.500 8.500h5"/>', '0')}${icon(X + 216, '<path d="M8 2l1.800 3.900 4.200.5-3.100 2.900.8 4.200L8 11.400l-3.700 2.100.8-4.200L2 6.400l4.200-.5z"/>', '1', 1)}${icon(X + 322, '<path d="M9 3l5 4.500L9 12V9.500C5.500 9.500 3.500 11 2 13.500 2.300 9 5 6 9 5.700z"/>', '0')}
${column(108, 0)}<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform:scale(.6666667);transform-origin:0 0">${taskbar(steam, win, '0:19', true)}</div>
${column(108 + DOWN, 1)}${at(150, Y + L + DOWN, 330, 39, 'background:#ffffff', '')}${count(Y + L + 20 + DOWN, 1)}${at(0, DOWN, 1280, 720, '', bar() + time(Y + L - 14, 20 - KING))}</div>`;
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
    if(i == 0) p = clamp(p, vec2(.5), vec2(1279.5, 719.5)); vec2 s = p; if((p.x > ${COL - 10}. && p.y > 112. && p.y < min(uV1.y, 688.)) || (uV1.y > 688. && p.x > 152. && p.x < 478. && p.y > 593. && p.y < 630.) || (uV1.z > .5 && p.x > 228. && p.x < 322. && p.y > 566. && p.y < 591.)) s.y += ${DOWN}.;
    bool in_ = p.x > PL.x && p.y > PL.y && p.x < PL.x + PL.z && p.y < PL.y + PL.w; vec4 t = i == 0 && p.y > uV2.w && p.y < 688. && p.x > ${COL}. && p.x < ${COL + 128}. && mod(p.y - 242., 83.) < 72. ? vec4(.925, .932, .94, 1.) : textureGrad(uPa, clamp(s, vec2(.5), vec2(1279.5, ${H}. - .5))/vec2(1280., ${H}.), dx/vec2(1280., ${H}.), dy/vec2(1280., ${H}.)); if(!in_) t = vec4(t.rgb + 1. - t.a, 1.); col += A*t.rgb*${PAPER}; A *= 1. - t.a; if(!in_ || A < .004) break;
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
      film.v1 = [since === null ? -1 : since, mad > 7 ? 999 : mad ? 108 + 130 + 83 * (mad - 1) : 0, tick ? 1 : 0, thin];
      film.v2 = [crack, shift, deep, load > 5 ? 999 : 242 + 83 * Math.max(0, load)];
      film.v3 = hand ? [hand.x, hand.y, hand.s, hand.form ?? 1] : [0, 0, 0, 0];
      film.v4 = hand ? [hand.sx || 0, hand.sy || 0, hand.heat || 0, hand.pull ?? 3] : [0, 0, 0, 0];
    },
  };
}
