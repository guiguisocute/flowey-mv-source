import art from '../assets/glyphs.json' with { type: 'json' };

const { CJK, CJK_DOTS, ASCII_DOTS } = art;

export const FL = 'assets/sprites/',
  HALL = 'assets/hall/';

export const DOTS = `
vec4 dots(sampler2D s, vec2 u, vec2 f, vec4 r){
  if(max(f.x, f.y) > 2.){ vec2 z = vec2(textureSize(s, 0)), e = clamp(.5 - (abs(u - r.zw*.5) - r.zw*.5)/f, 0., 1.); return textureGrad(s, (r.xy + clamp(u, vec2(.5), r.zw - .5))/z, vec2(f.x, 0.)/z, vec2(0., f.y)/z)*e.x*e.y; }
  f = max(f, vec2(1e-3)); vec2 a = u - f*.5, b = u + f*.5; ivec2 i0 = ivec2(floor(a)); vec4 o = vec4(0.);
  for(int y=0;y<3;y++){ float wy = min(b.y, float(i0.y+y+1)) - max(a.y, float(i0.y+y)); if(wy <= 0.) continue;
    for(int x=0;x<3;x++){ float wx = min(b.x, float(i0.x+x+1)) - max(a.x, float(i0.x+x)); ivec2 c = i0 + ivec2(x, y); if(wx <= 0. || c.x < 0 || c.y < 0 || c.x >= int(r.z) || c.y >= int(r.w)) continue; o += texelFetch(s, ivec2(r.xy) + c, 0)*wx*wy; } }
  return o/(f.x*f.y);
}`;
const SPRITE =
  DOTS +
  `

vec4 draw(vec2 q){ vec2 k = uV0.zw/uSize; vec4 c = dots(uPa, q*k, (abs(gx) + abs(gy))*k, uV0); c.rgb = mix(c.rgb, uV1.rgb*c.a, uV1.a)*uV2.w + uV2.rgb*c.a; return c; }`;

export function sprite(S, tex, { rect = [0, 0, ...tex.size], k = 2, x = 0, y = 0, mid = false, ...o } = {}) {
  const w = rect[2] * k,
    h = rect[3] * k;
  return S.add({
    frag: SPRITE,
    texs: [tex],
    w,
    h,
    x: mid ? x - w / 2 : x,
    y: mid ? y - h / 2 : y,
    v0: rect,
    v2: [0, 0, 0, 1],
    ...o,
  });
}

export async function actor(S, dir, names, { k = 2, off = {}, ...o } = {}) {
  const P = {};
  await Promise.all(
    names.map(async (n) => {
      const t = await S.image(`${dir}${n}.png`, true);
      P[n] = { t, w: t.size[0] * k, h: t.size[1] * k, d: off[n] || [0, 0] };
    }),
  );
  for (const n of names) P[n].p = sprite(S, P[n].t, { k, vis: false, ...o });
  let now = null;
  return {
    P,
    at(n) {
      now = n;
    },
    get now() {
      return now;
    },
    put(x, y, q = {}) {
      if (!now) return null;
      const a = P[now],
        p = a.p;
      p.vis = true;
      p.x = x - a.w / 2 + a.d[0] * k;
      p.y = y - a.h + a.d[1] * k;
      p.px = a.w / 2 - a.d[0] * k;
      p.py = a.h - a.d[1] * k;
      Object.assign(p, q);
      return p;
    },
  };
}

const at = new Map([...CJK].map((c, i) => [c, i]));

export function glyph(ch) {
  const a = ch.charCodeAt(0) - 32,
    i = at.get(ch),
    src =
      a >= 0 && a < 95
        ? ASCII_DOTS.slice(a * 64, a * 64 + 64)
        : i === undefined
          ? null
          : CJK_DOTS.slice(i * 64, i * 64 + 64);
  return (
    src && {
      rows: Array.from({ length: 16 }, (_, y) => parseInt(src.slice(y * 4, y * 4 + 4), 16)),
      y: a >= 0 && a < 95 ? 3 : 0,
      x: a >= 0 && a < 95 ? -1 : 0,
      w: a >= 0 && a < 95 ? 8 : 16,
    }
  );
}
export const LINE = 20;

export function line(S, str, gap = 1) {
  const g = [...str].map((c) => {
      const x = glyph(c);
      if (!x) throw new Error('no letter for ' + c);
      return x;
    }),
    ends = [0];
  for (const x of g) ends.push(ends.at(-1) + x.w + (x.w > 8 ? gap : 0));
  const w = Math.max(1, ends.at(-1)),
    px = new Uint8Array(w * LINE * 4);
  g.forEach((c, n) =>
    c.rows.forEach((r, y) => {
      for (let i = 0; i < 16; i++)
        if (r & (1 << (15 - i))) {
          const X = ends[n] + i + c.x;
          if (X >= 0 && X < w) px.fill(255, ((y + c.y) * w + X) * 4, ((y + c.y) * w + X) * 4 + 4);
        }
    }),
  );
  return { tex: S.data(w, LINE, px), w, ends, n: g.length, str };
}

export function text(
  S,
  lines,
  { x = 0, y = 0, k = 2, color = [1, 1, 1], lead = LINE, gap = 1, center = false, ...o } = {},
) {
  const L = lines.map((s) => line(S, s, gap)),
    P = L.map((l, i) =>
      sprite(S, l.tex, {
        k,
        x: center ? x - (l.w * k) / 2 : x,
        y: y + i * lead * k,
        v1: [...color, 1],
        vis: false,
        ...o,
      }),
    ),
    n = L.reduce((a, l) => a + l.n, 0);
  return {
    P,
    n,
    w: Math.max(...L.map((l) => l.w)) * k,
    h: lines.length * lead * k,
    show(m, q = {}) {
      let a = Math.floor(m + 1e-6);
      P.forEach((p, i) => {
        const c = Math.max(0, Math.min(L[i].n, a));
        a -= L[i].n;
        Object.assign(p, q);
        if (q.dx) p.x += q.dx;
        if (q.dy) p.y += q.dy;
        if (!c) p.vis = false;
        else {
          p.vis = true;
          if (c < L[i].n) p.clip = [0, 0, L[i].ends[c] * k, LINE * k];
        }
      });
    },
  };
}

export const typing = (str, t0, step = 0.1, dots = step) => {
  let t = t0;
  return [...str].map((c) => {
    const x = t;
    t += c === '…' ? dots : step;
    return x;
  });
};
export const shown = (times, t) => {
  let n = 0;
  for (const x of times) if (t >= x - 1e-6) n++;
  return n;
};

export function bubble(S, w, h, { k = 2, beak = 10, ...o } = {}) {
  const B = 6,
    px = new Uint8Array((w + B) * h * 4),
    set = (x, y) => px.fill(255, (y * (w + B) + x) * 4, (y * (w + B) + x) * 4 + 4),
    cut = [4, 2, 1, 1];
  for (let y = 0; y < h; y++) {
    const c = cut[Math.min(y, h - 1 - y)] || 0;
    for (let x = c; x < w - c; x++) set(x + B, y);
  }
  for (let i = 0; i < B; i++) for (let y = -Math.floor(i / 1.5); y <= Math.floor(i / 1.5); y++) set(i, beak + y);
  return sprite(S, S.data(w + B, h, px), { k, ...o });
}

export const frame = (t, fps, n, seed = 0) => (((Math.floor(t * fps + 1e-6) + seed) % n) + n) % n;
export const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);
export const SOUL = {
  aqua: hex('#42fcff'),
  orange: hex('#fca600'),
  blue: hex('#003cff'),
  purple: hex('#d535d9'),
  green: hex('#00c000'),
  yellow: hex('#ffff00'),
  red: hex('#ff0000'),
};
