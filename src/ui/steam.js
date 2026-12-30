import { FL } from './pix.js';
import { table } from '../engine/swarm.js';
import art from '../assets/sprites.json' with { type: 'json' };
import { BOARD, print, still, LIVE } from './logo.js';

const { DOG } = art.STEAM;

const { HEARTPATH } = art;

export const HEART = [(704.5 + 46.5 * 9) / 1.5, (205.8 + 3.5 * 8) / 1.5],
  TDOT = [6, 16 / 3];

export const BUTTON = [331 / 1.5 + 82, 414 / 1.5 + 16];

export const ARROW =
    '<svg width="14" height="21" viewBox="0 0 14 21"><path d="M1 1v15.500l3.700-3.500 2.500 5.900 2.600-1.100-2.500-5.700h5.200z" fill="#fff" stroke="#000" stroke-width="1" stroke-linejoin="round"/></svg>',
  REST = [1128, 53];

export const at = (x, y, w, h, st, inner = '') =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}">${inner}</div>`;
export const word = (x, y, s, size, c, st = '') =>
  `<div style="position:absolute;left:${x}px;top:${y - size * 0.75}px;font-size:${size}px;line-height:${size * 1.5}px;color:${c};white-space:pre;${st}">${s}</div>`;
export const line = (x, y, d, s = 16, c = '#8b929a', w = 1.6) =>
  `<svg style="position:absolute;left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 16 16" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const HEARTICON = (x, y, s) =>
  `<svg style="position:absolute;left:${x}px;top:${y}px" width="${s}" height="${s}" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${HEARTPATH}" fill="#ff0000"/></svg>`;
const GAMES = [
  'BLOCKTALES',
  'Celeste',
  'Cry of Fear',
  'DELTARUNE',
  'Doki Doki Literature Club!',
  'Fran Bow',
  'Hollow Knight',
  'Ib',
  'Inscryption',
  'LISA',
  'Little Nightmares',
  'Mad Father',
  'OFF',
  'OMORI',
  'OneShot',
  'Outer Wilds',
  'Papers, Please',
  'Pony Island',
  'Portal 2',
  'Rusty Lake Hotel',
  'Sally Face',
  'Stardew Valley',
  'Terraria',
  'The Stanley Parable',
  'There Is No Game',
  'To the Moon',
  'Yume Nikki',
];
const LIT = new Set(['DELTARUNE', 'OMORI', 'OneShot', 'Pony Island', 'The Stanley Parable', 'There Is No Game']);

export const PORTRAIT =
  '<svg width="32" height="32" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M4 3h8v1h1v5h-1v3h-8v-3h-1v-5h1z" fill="#f2c230"/><path d="M3 2h10v3h-1v-1h-1v1h-2v-1h-2v1h-2v-1h-1v1h-1z" fill="#6b3c1b"/><path d="M5 7h2v1h-2zM9 7h2v1h-2zM6 10h4v1h-4z" fill="#3a2210"/><path d="M3 12h10v4h-10z" fill="#2f57c9"/><path d="M3 13h10v1h-10z" fill="#c23ea6"/></svg>';

export const taskbar = (
  steam,
  win,
  clock = '0:00',
  edge = false,
) => `${at(0, 1032, 1920, 48, 'background:#202020')}<svg style="position:absolute;left:647px;top:1043px" width="27" height="27" viewBox="0 0 24 24"><path d="${win}" fill="#38b6ff"/></svg>${at(689, 1040, 247, 32, 'background:#3a3a3a;border-radius:16px', line(13, 8, '<circle cx="7" cy="7" r="4.500"/><path d="M10.500 10.500L14 14"/>', 17, '#e6e6e6') + word(41, 16, 'Search', 14.5, '#cfcfcf'))}${at(952, 1046, 22, 20, 'background:#bdbdbd;border-radius:3px') + at(957, 1041, 22, 20, 'background:#6f6f6f;border-radius:3px;z-index:-1')}<img src="assets/os/w_explorer.png" style="position:absolute;left:1047px;top:1042px;width:29px"><img src="assets/os/w_edge.png" style="position:absolute;left:1097px;top:1042px;width:29px">${at(1146, 1041, 30, 30, 'background:linear-gradient(135deg,#111d2e,#1387b8);border-radius:15px')}<svg style="position:absolute;left:1150px;top:1045px" width="22" height="22" viewBox="0 0 24 24"><path d="${steam}" fill="#fff"/></svg>${at(1154, 1075, 15, 3, 'background:#60cdff;border-radius:2px')}${edge ? at(1104, 1075, 15, 3, 'background:#60cdff;border-radius:2px') : ''}
${line(1559, 1048, '<path d="M4 10l4-4 4 4"/>', 16, '#e6e6e6')}${word(1642, 1047, 'ENG', 12.5, '#e6e6e6')}${word(1648, 1065, 'US', 12.5, '#e6e6e6')}${line(1715, 1047, '<path d="M2 3h12v8H2zM6 14h4"/>', 17, '#e6e6e6', 1.3)}${line(1742, 1047, '<path d="M3 6v4h2l4 3V3L5 6zM11 5.500a4 4 0 0 1 0 5"/>', 17, '#e6e6e6', 1.3)}${line(1770, 1047, '<path d="M2 5h11v6H2zM14.500 7v2"/><path d="M3.500 6.500h7v3h-7z" fill="#e6e6e6"/>', 20, '#e6e6e6', 1.2)}${word(1838, 1046, clock, 13, '#f0f0f0', 'width:36px;text-align:right')}${word(1806, 1065, '12/24/2026', 13, '#f0f0f0', 'width:68px;text-align:right')}${line(1881, 1047, '<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3zM7 14h2"/>', 16, '#e6e6e6', 1.3)}`;

function page(steam, win, name = 'UNDERTALE') {
  const G = '#8b929a',
    L = '#dcdedf',
    F = "font-family:'Segoe UI','Microsoft YaHei UI','Microsoft YaHei',sans-serif",
    panel = 'background:rgba(103,112,132,.17)';
  const list = GAMES.map((g, i) => {
    const y = 230 + i * 26.3,
      h = (i * 67 + 20) % 360;
    return (
      at(
        28,
        y - 11,
        22,
        22,
        `background:linear-gradient(135deg,hsl(${h} 34% 40%),hsl(${(h + 40) % 360} 40% 17%))`,
        `<div style="position:absolute;inset:6px;background:hsl(${(h + 180) % 360} 45% 72%);opacity:.8;clip-path:${['circle(46%)', 'polygon(50% 0,100% 100%,0 100%)', 'polygon(0 0,100% 0,100% 30%,30% 30%,30% 100%,0 100%)', 'inset(18%)'][i % 4]}"></div>`,
      ) + word(56, y, g, 14.5, LIT.has(g) ? '#f0f2f4' : '#969da6', LIT.has(g) ? 'font-weight:600' : '')
    );
  }).join('');
  const day = (y, d) => word(332, y, d, 14.5, G) + at(395, y, 945, 1, 'background:rgba(255,255,255,.09)'),
    face = (y) =>
      at(334, y - 16, 32, 32, 'background:#0b0d10', PORTRAIT) + at(366, y - 16, 2, 32, 'background:#a3cf06');
  const card = (x, y, k, on) =>
      at(
        x,
        y,
        86,
        90,
        `background:${on ? '#0a0b16' : '#3b4048'};outline:1px solid ${on ? '#3b3fa0' : '#50565f'};overflow:hidden${on ? '' : ';filter:grayscale(1) opacity(.55)'}`,
        (k ? `<img src="${k[0]}" style="position:absolute;image-rendering:pixelated;${k[1]}">` : '') +
          `<div style="position:absolute;left:0;right:0;bottom:1px;text-align:center;font:700 11.5px Arial;letter-spacing:.6px;color:#fff">${name}</div>`,
      ),
    small = name[0] + name.slice(1).toLowerCase();
  const FLOWEY = [`${FL}Overworld/spr_flowey_0.png`, 'left:12px;top:6px;width:63px'],
    KING = ['assets/hall/king_body.png', 'left:-26px;top:16px;width:138px'],
    TRI = ['assets/hall/trident.png', 'left:-20px;top:26px;width:140px;transform:rotate(-62deg)'];
  const icon = (x, y, d) =>
    at(x, y, 36, 36, 'background:rgba(103,112,132,.24);border-radius:2px', line(9, 9, d, 18, '#c6cbd2', 1.7));
  return `<div style="position:relative;width:1280px;height:720px;overflow:hidden"><div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform:scale(.6666667);transform-origin:0 0;background:#1f2329;${F};letter-spacing:.1px">
${at(0, 0, 1920, 80, 'background:#191d25')}<svg style="position:absolute;left:17px;top:10px" width="16" height="16" viewBox="0 0 24 24"><path d="${steam}" fill="#c5c9d0"/></svg>${word(39, 18, 'Steam', 14, '#b8bcbf')}${[
    ['View', 94],
    ['Friends', 139],
    ['Games', 201],
    ['Help', 258],
  ]
    .map(([s, x]) => word(x, 18, s, 14, '#b8bcbf'))
    .join('')}
${line(17, 39, '<path d="M9 3L4 8l5 5M4 8h10"/>', 18, '#9aa1aa', 1.8)}${line(53, 39, '<path d="M7 3l5 5-5 5M12 8H2"/>', 18, '#555c66', 1.8)}${[
    ['STORE', 86],
    ['LIBRARY', 166, 1],
    ['COMMUNITY', 268],
    ['FRISK', 408],
  ]
    .map(([s, x, a]) => word(x, 48, s, 20.5, a ? '#1a9fff' : '#dcdedf', 'font-weight:600'))
    .join('')}${at(166, 61, 84, 3, 'background:#1a9fff')}
${at(1551, 7, 55, 24, 'background:#599bfc;border-radius:2px', line(20, 4, '<path d="M3 6v4h2l6 3V3L5 6zM13 6.500v3"/>', 16, '#fff', 1.8))}${at(1616, 7, 52, 24, 'background:#292c37;border-radius:2px', line(18, 4, '<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3zM7 14h2"/>', 16, '#8b929a', 1.5))}${at(1677, 7, 83, 24, 'background:#3e4c20;border-radius:2px', word(33, 12, 'FRISK', 12.5, '#c9e08f', 'font-weight:600') + at(0, 0, 27, 24, 'background:#0b0d10', HEARTICON(5, 4, 16)))}
${line(1779, 11, '<path d="M2 3h12v8H2zM6 14h4"/>', 16, '#8b929a', 1.4)}${line(1824, 9, '<path d="M3 9h10"/>', 14, '#c5c9d0', 1.3)}${line(1859, 9, '<path d="M3 5h8v8H3zM5.500 5V3H13v7.500h-2"/>', 14, '#c5c9d0', 1.2)}${line(1895, 9, '<path d="M3 3l10 10M13 3L3 13"/>', 15, '#c5c9d0', 1.4)}
${at(0, 80, 306, 901, 'background:#24282f')}${at(6, 84, 252, 30, 'background:#2b2f37') + word(15, 99, 'Home', 14.5, L)}${at(264, 84, 36, 30, 'background:#2b2f37', [0, 1, 2, 3].map((i) => at(6 + (i % 2) * 13, 3 + (i >> 1) * 13, 11, 11, 'background:#6d747e')).join(''))}
${at(6, 130, 200, 30, 'background:#2b2f37') + word(15, 145, 'Games', 14.5, L) + line(182, 137, '<path d="M4 6l4 4 4-4"/>', 16, '#c5c9d0')}${line(219, 137, '<path d="M8 13V3M4.500 6.500L8 3l3.500 3.500"/>', 16)}${line(256, 137, '<circle cx="8" cy="8" r="6"/><path d="M8 5v3l2 1.500"/>', 16)}${line(284, 137, '<circle cx="8" cy="8" r="6"/><path d="M7 5.500l3.500 2.500L7 10.500z"/>', 16)}
${at(6, 168, 293, 30, 'background:#2b2f37') + line(16, 175, '<circle cx="7" cy="7" r="4.500"/><path d="M10.500 10.500L14 14"/>', 18, '#c5c9d0') + line(272, 175, '<path d="M2 4h12M4 8h8M6 12h4"/>', 18, '#c5c9d0')}
${list}${at(0, 955, 293, 25, 'background:#434e69')}${at(28, 956, 22, 22, 'background:#000') + HEARTICON(31, 959, 16) + word(56, 967, small, 14.5, '#fff')}
${at(306, 80, 1614, 901, 'background:linear-gradient(#22262d,#1d2026 60%,#1b1e23)')}${at(308, 405, 1600, 72, 'background:#23272e')}
${line(604, 424, '<path d="M4.500 12.500a3 3 0 0 1-.3-6A4.200 4.200 0 0 1 12 6.200a3.200 3.200 0 0 1 0 6.300z" fill="#8b929a"/><path d="M6 9l1.600 1.600L10.500 7.800" stroke="#22262d"/>', 32, '#8b929a', 1)}${word(645, 428, 'CLOUD STATUS', 13, '#b8bcbf') + word(645, 446, 'Up to date', 14, G)}${word(768, 428, 'LAST PLAYED', 13, '#b8bcbf') + word(768, 446, 'Today', 14, G)}${line(890, 424, '<circle cx="8" cy="8" r="6.200" stroke-dasharray="1.200 1"/><path d="M8 4.500V8l2 1.500"/>', 28, '#8b929a', 1.2)}${word(930, 428, 'PLAY TIME', 13, '#b8bcbf') + word(930, 446, '504.1 hours', 14, G)}
${icon(1755, 419, '<circle cx="8" cy="8" r="2.400"/><path d="M8 1.500v2M8 12.500v2M1.500 8h2M12.500 8h2M3.400 3.400l1.400 1.400M11.200 11.200l1.400 1.400M3.400 12.600l1.400-1.400M11.200 4.800l1.400-1.400"/>')}${icon(1801, 419, '<circle cx="8" cy="8" r="6.300"/><path d="M8 7.300v4M8 4.700v.1"/>')}${icon(1848, 419, '<path d="M8 13.500S2 9.800 2 6a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3.800-6 7.500-6 7.500z" fill="#c6cbd2"/>')}
${at(331, 477, 1554, 40, panel)}${['Store Page', 'Community Hub', 'Points Shop', 'Discussions', 'Guides', 'Support'].map((s, i) => word([355, 462, 600, 714, 828, 908][i], 497, s, 14.5, '#9ba1a9')).join('')}
${at(331, 537, 1009, 70, 'background:#454853')}${word(357, 562, "You've played for 504 hours", 14.5, '#7fb2f0')}${word(357, 583, 'Would you recommend this game to other players?', 14.5, '#e6e8ea')}${[
    [712, 84, 'Yes'],
    [806, 80, 'No'],
    [896, 112, 'Maybe Later'],
  ]
    .map(
      ([x, w, s], i) =>
        at(x, 551, w, 37, 'background:#526072;border-radius:2px') +
        word(i < 2 ? x + 44 : x + 18, 569.5, s, 14.5, '#8fc1ff') +
        (i < 2
          ? line(
              x + 15,
              560,
              i
                ? '<path d="M5 3v6M5 9l3 5c1.500 0 1.500-1.500 1-4h4c1 0 1-1 .8-2L13 4.500C12.800 3.500 12 3 11 3H5M2 3h1v6H2z" fill="#7fb2f0"/>'
                : '<path d="M5 13V7M5 7l3-5c1.500 0 1.500 1.500 1 4h4c1 0 1 1 .8 2L13 11.500c-.2 1-1 1.500-2 1.500H5M2 7h1v6H2z" fill="#7fb2f0"/>',
              19,
              '#7fb2f0',
              1,
            )
          : ''),
    )
    .join('')}
${word(331, 638, 'Activity', 14.5, '#c5c9d0')}${at(331, 656, 1009, 35, 'background:#1b1e24') + word(342, 673.5, 'Say something about this game to your friends...', 14, '#7d848d', 'font-style:italic')}
${day(721, 'July 5')}${face(758)}${word(381, 758, '<b style="color:#c9e08f">FRISK</b> earned trading cards', 14.5, G)}${at(345, 781, 995, 107, 'background:rgba(103,112,132,.10)')}${card(359, 789, FLOWEY, 1)}${card(455, 789, KING, 1)}${card(551, 789, TRI, 1)}
${day(920, 'June 9')}${face(955)}${word(381, 955, '<b style="color:#c9e08f">FRISK</b> played', 14.5, G) + HEARTICON(479, 946, 20) + word(506, 955, small + ' <span style="color:#8b929a">for the first time</span>', 14.5, '#c5c9d0')}
${word(1387, 547, 'Notes', 14.5, '#c5c9d0')}${at(1387, 563, 498, 55, panel) + word(1804, 595, 'New Note', 14.5, '#9ba1a9')}${word(1387, 655, 'Trading Cards', 14.5, '#c5c9d0')}${at(1387, 671, 498, 65, 'background:rgba(120,128,146,.25)') + `<div style="position:absolute;left:1395px;top:677px;width:52px;height:52px;border-radius:30px;border:2px dashed #636a74"></div>` + word(1468, 693, 'Toy Knife', 14.5, '#dcdedf') + word(1468, 714, '100 XP', 14.5, G)}${at(1387, 736, 498, 191, panel) + word(1398, 763, '3 cards remaining to collect', 14.5, '#9ba1a9')}${card(1399, 783, KING, 0)}${card(1493, 783, null, 0)}${card(1588, 783, FLOWEY, 1)}${card(1682, 783, null, 0)}${card(1777, 783, TRI, 0)}${word(1734, 904, 'View my trading cards', 14.5, '#9ba1a9')}${word(1387, 965, 'Recordings & Screenshots', 14.5, '#c5c9d0')}
${at(0, 981, 1920, 51, 'background:#191d25')}${at(17, 998, 18, 18, 'background:#8b929a', line(1, 1, '<path d="M8 3v10M3 8h10"/>', 16, '#191d25', 2.4))}${word(44, 1007, 'Add a Game', 14.5, '#b8bcbf')}${line(912, 999, '<path d="M2 2h12v12H2zM8 4.500v5M5.500 7.500L8 10l2.500-2.500M5 12h6"/>', 17, '#b8bcbf')}${word(941, 1007, 'Manage Downloads', 14.5, '#b8bcbf')}${word(1800, 1007, 'Friends & Chat', 14.5, '#b8bcbf')}
${taskbar(steam, win)}
</div></div>`;
}

const COLS = 15,
  ROWS = 5,
  stands = (col, row) => [(337 + (row % 2) * 46 + col * 117 + 30) / 1.5, (79 + row * 68.5 + 25.5) / 1.5];
const banner = (title) =>
  title +
  `
float bit(sampler2D s, ivec2 c, vec4 r){ return c.x < 0 || c.y < 0 || c.x >= int(r.z) || c.y >= int(r.w) ? 0. : texelFetch(s, ivec2(r.xy) + c, 0).r; }
vec4 at(vec2 q){
  vec2 z = q*1.5 + vec2(308., 80.); vec4 o; if(title(z, o)) return o;
  float row = floor((z.y - 79.)/68.5), odd = mod(row, 2.); vec2 p = vec2(z.x - 337. - odd*46., z.y - 79. - row*68.5); float col = floor(p.x/117.); p.x -= col*117.; ivec2 d = ivec2(floor(p/3.)); vec3 c = vec3(0.); vec4 m = uHas > .5 ? texelFetch(uTex, ivec2(int(col) + 1, int(row)), 0) : vec4(h12(vec2(col + 3., row + 7.)) < uV0.x ? 1. : 0., uV1.x, uV1.y, .415);
  if(m.x < .5) c = vec3(m.w)*bit(uPa, d, vec4(0., 0., 20., 17.)); else { ivec2 e = d - ivec2(0, -2); vec4 f = e.x < 0 || e.y < 0 || e.x > 20 || e.y > 20 ? vec4(0.) : texelFetch(uPb, e + ivec2(21*int(m.y), 0), 0); c = f.rgb*f.a*m.z; }
  float side = min(z.x - 308., 1908. - z.x), low = 405. - z.y; return vec4(c*smoothstep(0., 150., side)*mix(.55, 1., smoothstep(0., 60., low)), 1.);
}
vec4 draw(vec2 q){ vec2 f = (abs(gx) + abs(gy))*.25; vec4 c = at(q + f*vec2(-1., -.5)) + at(q + f*vec2(1., .5)) + at(q + f*vec2(-.5, 1.)) + at(q + f*vec2(.5, -1.)); return vec4(c.rgb*.25*uV0.z, 1.); }`;

export async function steam(S, { order = 0.3, other = [], name = 'UNDERTALE', live = false, ...o } = {}) {
  const [a, b] = await Promise.all(
    ['steam', 'windows11'].map(
      async (n) => (await (await fetch(`assets/brand/${n}.svg`)).text()).match(/ d="([^"]+)"/)[1],
    ),
  );
  const sheet = other.reduce(
      (s, [x, y]) => {
        if (s.split(x).length !== 2) throw new Error('steam: ' + x);
        return s.replace(x, y);
      },
      page(a, b, name),
    ),
    root = S.add({ html: sheet, w: 1280, h: 720, k: 2, order, ...o }),
    now = live
      ? S.add({ html: page(a, b, 'FLOWEYTALE'), w: 1280, h: 720, k: 2, parent: root, order: order + 0.005, vis: false })
      : null,
    px = new Uint8Array(BOARD[0] * BOARD[1] * 4),
    put = (x, y, r, g, bl) => px.set([r, g, bl, 255], (y * BOARD[0] + x) * 4);
  DOG.forEach((r, y) => [...r].forEach((c, x) => c === '#' && put(x, y, 255, 255, 255)));
  print(put, live ? null : name);
  const both = document.createElement('canvas');
  both.width = 42;
  both.height = 21;
  const g = both.getContext('2d');
  for (const i of [0, 1]) {
    const im = new Image();
    im.src = `${FL}Overworld/spr_flowey_${i}.png`;
    await im.decode();
    g.drawImage(im, 21 * i, 0);
  }
  const hero = S.add({
    frag: banner(live ? LIVE : still(name)),
    texs: [S.data(...BOARD, px), S.data(42, 21, new Uint8Array(g.getImageData(0, 0, 42, 21).data.buffer))],
    w: 1600 / 1.5,
    h: 325 / 1.5,
    x: 308 / 1.5,
    y: 80 / 1.5,
    parent: root,
    order: order + 0.01,
    v0: [0, 0, 1, 0],
    v1: [0, 0.6, 0, 0],
  });
  const button = (bg, tail, mark, s) =>
    S.add({
      html: `<div style="position:relative;width:164px;height:32px;font-family:'Segoe UI','Microsoft YaHei UI','Microsoft YaHei',sans-serif"><div style="position:absolute;left:0;top:0;width:143px;height:32px;background:${bg};border-radius:1px 0 0 1px"></div><div style="position:absolute;left:144.500px;top:0;width:19px;height:32px;background:${tail};border-radius:0 1px 1px 0"></div><svg style="position:absolute;left:149px;top:12.500px" width="10" height="7" viewBox="0 0 10 7"><path d="M1 1h8L5 6z" fill="#fff"/></svg><svg style="position:absolute;left:30px;top:9.500px" width="12" height="13" viewBox="0 0 12 13">${mark}</svg><div style="position:absolute;left:50px;top:0;line-height:32px;font-size:14.500px;color:#fff;letter-spacing:.6px">${s}</div></div>`,
      wrap: false,
      w: 164,
      h: 32,
      k: 3,
      x: 331 / 1.5,
      y: 414 / 1.5,
      parent: root,
      order: order + 0.02,
    });
  const go = button(
      'linear-gradient(90deg,#95d33a,#76b83f)',
      '#67ae56',
      '<path d="M1.500 1l9.500 5.500L1.500 12z" fill="#fff"/>',
      'PLAY',
    ),
    stop = button(
      'linear-gradient(90deg,#47b4ff,#2a86f0)',
      '#2f79cf',
      '<path d="M2 2l8 9M10 2l-8 9" stroke="#fff" stroke-width="1.800"/>',
      'STOP',
    );

  const task = S.add({
    html: `<div style="position:relative;width:24px;height:26px;background:rgba(255,255,255,.09);border-radius:3px"><svg style="position:absolute;left:4px;top:4px" width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="${HEARTPATH}" fill="#ff0000"/></svg><div style="position:absolute;left:7px;top:23px;width:10px;height:2px;background:#60cdff;border-radius:1px"></div></div>`,
    wrap: false,
    w: 24,
    h: 26,
    k: 3,
    x: 794,
    y: 691,
    parent: root,
    order: order + 0.03,
  });
  let T = null;
  if (live) hero.more = new Float32Array(68);
  return {
    root,
    hero,
    go,
    stop,
    task,
    ...(now && { now }),

    each(f) {
      T ||= table(S, COLS, ROWS);
      hero.tex = T.tex;
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < COLS; c++) T.data.set(f(...stands(c - 1, r), r * COLS + c), (r * COLS + c) * 4);
      T.put();
    },

    pose(t, { running = false, pop = 9 } = {}) {
      for (const p of [root, hero]) p.vis = true;
      stop.vis = task.vis = running;
      go.vis = !running;
      const k = pop > 0 && pop < 1.2 ? 0.1 * Math.exp(-pop / 0.13) * Math.cos((pop * 6.28318) / 0.22) : 0;
      go.sx = 1 + k;
      go.sy = 1 - k * 1.4;
    },
  };
}
