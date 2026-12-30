import { FL } from './pix.js';
import art from '../assets/sprites.json' with { type: 'json' };

const { HEARTPATH } = art;

export const BIG = [-760, -330, 2560, 1440],
  MID = [BIG[0] + BIG[2] / 2, BIG[1] + BIG[3] / 2];
const WIN = [60, 46, 2200, 1296],
  TREE = ['bad-time-mv/', 'mtt-mv/', 'asgore-mv/', 'ai-monitoring/'],
  ROW = 50,
  TOP = 214,
  RED = '#ff3b3b';
const at = (x, y, w, h, st, inner = '') =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}">${inner}</div>`;
const word = (x, y, s, size, c, st = '') =>
  `<div style="position:absolute;left:${x}px;top:${y - size * 0.75}px;font-size:${size}px;line-height:${size * 1.5}px;color:${c};white-space:pre;${st}">${s}</div>`;
const icon = (x, y, s, d, c = '#868686', w = 1.5) =>
  `<svg style="position:absolute;left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const UI = "font-family:'Segoe UI','Microsoft YaHei UI','Microsoft YaHei',sans-serif",
  MONO = "font-family:'Cascadia Mono',Consolas,'Microsoft YaHei UI',monospace";
const chev = (x, y, open) =>
  icon(x, y - 11, 22, open ? '<path d="M5 9l7 7 7-7"/>' : '<path d="M9 5l7 7-7 7"/>', '#c5c5c5', 1.9);
const folder = (x, y) =>
  `<svg style="position:absolute;left:${x}px;top:${y - 15}px" width="32" height="30" viewBox="0 0 32 30"><path d="M2 5h10l3 4h15v17H2z" fill="#c09553"/><path d="M2 12h28v14H2z" fill="#d9ad67"/></svg>`;

const C = { k: '#c586c0', v: '#4fc1ff', p: '#9cdcfe', n: '#b5cea8', s: '#ce9178', o: '#d4d4d4', c: '#6a9955' };
const CODE = [
  [
    ['// 0:18 ', C.c],
    ['this time, let everyone live', C.c],
  ],
  [
    ['export const ', C.k],
    ['flowey', C.v],
    [' = { ', C.o],
    ['hp', C.p],
    [': ', C.o],
    ['Infinity', C.v],
    [', ', C.o],
    ['souls', C.p],
    [': ', C.o],
    ['6', C.n],
    [', ', C.o],
    ['mercy', C.p],
    [': ', C.o],
    ['null', C.v],
    [' };', C.o],
  ],
  [
    ['export const ', C.k],
    ['ending', C.v],
    [' = ', C.o],
    ["'my world'", C.s],
    [';', C.o],
  ],
];

function editor(code) {
  const H = WIN[3],
    W = WIN[2],
    side = 640;
  return `<div style="position:relative;width:${W}px;height:${H}px;background:#1f1f1f;border-radius:14px;overflow:hidden;${UI};box-shadow:inset 0 0 0 1.5px #454545">
${at(0, 0, W, 64, 'background:#181818;border-bottom:1.5px solid #2b2b2b')}<svg style="position:absolute;left:24px;top:17px" width="30" height="30" viewBox="0 0 24 24"><path d="${code}" fill="#23a9f2"/></svg>${[
    ['File', 84],
    ['Edit', 146],
    ['Selection', 210],
    ['View', 330],
    ['Go', 400],
    ['Run', 452],
    ['Terminal', 514],
  ]
    .map(([s, x]) => word(x, 32, s, 24, '#cccccc'))
    .join(
      '',
    )}${at(790, 12, 640, 40, 'background:#2a2a2a;border:1.5px solid #3f3f3f;border-radius:9px;box-sizing:border-box', word(230, 19, 'flowry-mv', 23, '#b9b9b9'))}${icon(W - 210, 20, 24, '<path d="M4 12h16"/>', '#cccccc')}${icon(W - 130, 20, 24, '<path d="M5 5h14v14H5z"/>', '#cccccc')}${icon(W - 52, 20, 24, '<path d="M4 4l16 16M20 4L4 20"/>', '#cccccc')}
${at(0, 65, 84, H - 65, 'background:#181818;border-right:1.5px solid #2b2b2b')}${at(0, 78, 3, 72, 'background:#0078d4')}${icon(22, 94, 40, '<path d="M14 3H7v14h12V8zM14 3v5h5M5 7v14h10"/>', '#ffffff', 1.4)}${icon(22, 176, 40, '<circle cx="14" cy="10" r="6"/><path d="M9.500 14.500L4 20"/>', '#868686', 1.4)}${icon(22, 258, 40, '<circle cx="7" cy="5" r="2.200"/><circle cx="7" cy="19" r="2.200"/><circle cx="17" cy="8" r="2.200"/><path d="M7 7.200v9.600M17 10.200c0 4-6 3-9 6"/>', '#868686', 1.4)}${icon(22, 340, 40, '<path d="M8 4l12 8-12 8z"/>', '#868686', 1.4)}
${at(85, 65, side - 85, H - 65, 'background:#181818;border-right:1.5px solid #2b2b2b')}${word(112, 100, 'EXPLORER', 21, '#cccccc', 'letter-spacing:1px')}${chev(98, 160, 1)}${word(128, 160, 'PROJECTS', 24, '#cccccc', 'font-weight:700')}
${TREE.map((s, i) => chev(112, TOP + i * ROW) + folder(144, TOP + i * ROW) + word(190, TOP + i * ROW, s, 33, '#d6d6d6')).join('')}${chev(112, TOP + 4 * ROW, 1)}${folder(144, TOP + 4 * ROW)}${word(190, TOP + 4 * ROW, 'flowry-mv/', 33, '#d6d6d6')}${['flowey.js', 'souls.js', 'ending.js'].map((s, i) => at(196, TOP + (5 + i) * ROW - 14, 26, 28, 'background:#e8d44d;border-radius:3px', `<div style="${MONO};font-size:15px;font-weight:700;line-height:32px;text-align:right;color:#1f1f1f;padding-right:3px">JS</div>`) + word(236, TOP + (5 + i) * ROW, s, 33, i === 2 ? RED : '#e2c08d')).join('')}
${at(side, 65, W - side, 60, 'background:#181818;border-bottom:1.5px solid #2b2b2b')}${at(side, 65, 300, 61, 'background:#1f1f1f;border-top:3px solid #0078d4;box-sizing:border-box', word(66, 28, 'flowey.js', 27, '#ffffff'))}${at(side + 26, 82, 26, 28, 'background:#e8d44d;border-radius:3px')}${word(side + 340, 96, 'ending.js', 27, '#9d9d9d')}
${CODE.map((l, i) => word(side + 40, 160 + i * 46, `${i + 1}`, 28, '#6e7681', MONO) + `<div style="position:absolute;left:${side + 96}px;top:${160 + i * 46 - 21}px;font-size:28px;line-height:42px;white-space:pre;${MONO}">${l.map(([s, c]) => `<span style="color:${c}">${s}</span>`).join('')}</div>`).join('')}
${at(side, 880, W - side, H - 880 - 44, 'background:#181818;border-top:1.5px solid #2b2b2b')}${['PROBLEMS', 'OUTPUT', 'DEBUG CONSOLE', 'TERMINAL'].map((s, i) => word(side + 36 + [0, 150, 270, 480][i], 912, s, 21, i === 3 ? '#ffffff' : '#9d9d9d')).join('')}
${at(0, H - 44, W, 44, 'background:#b3150f', word(26, 21, 'main*', 23, '#ffffff') + word(150, 21, 'TOKEN: ∞', 23, '#ffffff'))}</div>`;
}

const taken = (s) =>
  `<div style="position:relative;width:555px;height:${ROW}px;background:#8f1410;${UI}">${icon(27, ROW / 2 - 11, 22, '<path d="M9 5l7 7-7 7"/>', '#ffffff', 1.9)}<img src="${FL}Overworld/spr_flowey_1.png" style="position:absolute;left:55px;top:4px;width:42px;height:42px;image-rendering:pixelated">${word(105, ROW / 2, s, 33, '#ffffff', 'font-weight:600')}</div>`;
const terminal = (n) =>
  `<div style="position:relative;width:1540px;height:${n * 46 + 60}px;${MONO};font-size:34px;line-height:46px;white-space:pre">${at(10, 0, 1500, 46, 'color:#d4d4d4', '<span style="color:#6fa8ff">&gt;</span> give them a better ending.')}${Array.from({ length: n }, (_, i) => at(10, 46 * (i + 1), 1520, 46, `color:${i % 3 === 1 ? '#ffffff;background:#a31712' : RED}`, 'SYSTEM PROMPT HIJACKED' + (i % 2 ? '  SYSTEM PROMPT HIJACKED' : '') + (i % 4 === 3 ? '  SYSTEM PROMPT HIJACKED' : ''))).join('')}</div>`;

const paper = `vec4 draw(vec2 q){ vec2 u = q/uSize, d = (u - vec2(.62, .40))*vec2(1.7, 1.); float n = fbm(u*vec2(3.2, 2.) + 4.); vec3 c = mix(vec3(.050, .070, .115), vec3(.115, .150, .215), exp(-dot(d, d)*3.)*(.5 + .8*n)); return vec4(c, 1.); }`;

export async function works(S, { order = 0 } = {}) {
  const d = async (n) => (await (await fetch(`assets/brand/${n}.svg`)).text()).match(/ d="([^"]+)"/)[1],
    [code, win, steam] = await Promise.all(['visualstudiocode', 'windows11', 'steam'].map(d)),
    [X, Y, W, H] = BIG;
  const back = S.add({ frag: paper, w: W, h: H, x: X, y: Y, z: -40, order }),
    ed = S.add({
      html: editor(code),
      wrap: false,
      w: WIN[2],
      h: WIN[3],
      k: 1,
      x: X + WIN[0],
      y: Y + WIN[1],
      z: 0,
      order: order + 0.1,
      shadow: { blur: 60, a: 0.6, y: 24 },
    });
  const ey = (n) => 880 + 62 + n * 46,
    n1 = 12,
    term = S.add({
      html: terminal(n1),
      wrap: false,
      w: 1540,
      h: n1 * 46 + 60,
      k: 1,
      x: 646,
      y: ey(0),
      parent: ed,
      order: order + 0.12,
    }),
    rows = TREE.map((s, i) =>
      S.add({
        html: taken(s),
        wrap: false,
        w: 555,
        h: ROW,
        k: 1.5,
        x: 85,
        y: TOP + i * ROW - ROW / 2,
        parent: ed,
        order: order + 0.13,
        vis: false,
      }),
    );
  const lines = Array.from({ length: 5 }, (_, i) =>
      at(
        0,
        46 * i,
        1556,
        46,
        `color:${i % 2 ? '#ffffff;background:#a31712' : `${RED};background:#1f1f1f`}`,
        ' SYSTEM PROMPT HIJACKED  SYSTEM PROMPT HIJACKED  SYSTEM PROMPT HIJACKED',
      ),
    ).join(''),
    over = S.add({
      html: `<div style="position:relative;width:1556px;height:230px;${MONO};font-size:34px;line-height:46px;white-space:pre;overflow:hidden">${lines}</div>`,
      wrap: false,
      w: 1556,
      h: 230,
      k: 1,
      x: 642,
      y: 128,
      parent: ed,
      order: order + 0.12,
      vis: false,
    });
  const app = (x, inner, on) =>
      at(
        x,
        10,
        52,
        52,
        `border-radius:9px;${on ? 'background:rgba(255,255,255,.10)' : ''}`,
        inner + (on ? at(17, 47, 18, 4, 'background:#60cdff;border-radius:2px') : ''),
      ),
    svg = (p, c, s = 34) =>
      `<svg style="position:absolute;left:${(52 - s) / 2}px;top:${(52 - s) / 2 - 1}px" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="${p}" fill="${c}"/></svg>`,
    png = (n) => `<img src="assets/os/${n}.png" style="position:absolute;left:8px;top:7px;width:36px">`;
  const heart =
      '<svg style="position:absolute;left:11px;top:10px" width="30" height="30" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="' +
      HEARTPATH +
      '" fill="#ff0000"/></svg>',
    bx = W / 2 - 230;
  const bar = S.add({
    html: `<div style="position:relative;width:${W}px;height:72px;background:#1c1f26;border-top:1.5px solid #353a44;box-sizing:border-box;${UI}">${app(bx, svg(win, '#38b6ff'))}${app(bx + 66, icon(9, 9, 32, '<circle cx="10" cy="10" r="7"/><path d="M15.500 15.500L21 21"/>', '#e6e6e6', 2))}${app(bx + 132, png('w_explorer'))}${app(bx + 198, png('w_edge'))}${app(bx + 264, svg(code, '#23a9f2'), 1)}${app(bx + 330, svg(steam, '#ffffff'), 1)}${app(bx + 396, heart, 1)}${word(W - 150, 23, '0:18', 23, '#f0f0f0', 'width:110px;text-align:right')}${word(W - 190, 51, '12/24/2026', 23, '#f0f0f0', 'width:150px;text-align:right')}</div>`,
    wrap: false,
    w: W,
    h: 72,
    k: 1,
    x: X,
    y: Y + H - 72,
    z: 0,
    order: order + 0.3,
  });
  const all = [back, ed, term, bar, over, ...rows];
  return {
    all,
    set({ his = 0, lines = 0, wide = 0 }) {
      for (const p of [back, ed, bar]) p.vis = true;
      term.vis = true;
      term.clip = [0, 0, 1540, 46 * (1 + Math.min(n1, lines))];
      rows.forEach((p, i) => {
        p.vis = i < his;
      });
      over.vis = wide > 0;
      over.clip = [0, 0, 1556, 46 * Math.min(5, wide)];
    },
  };
}
