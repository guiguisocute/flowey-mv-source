import { loadImage } from './images.js';
import { VERT, PLATE, GLASS, SHADOW, custom, pass, FSQ, ADD, DOWN, UP, POST, MIRROR, STORE } from './shaders.js';

const D2R = Math.PI / 180;
const mul = (a, b) => {
  const o = new Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const xf = (m, x, y, z) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
  m[3] * x + m[7] * y + m[11] * z + m[15],
];
function model(p) {
  const cx = Math.cos(p.rx * D2R),
    sx = Math.sin(p.rx * D2R),
    cy = Math.cos(p.ry * D2R),
    sy = Math.sin(p.ry * D2R),
    cz = Math.cos(p.rz * D2R),
    sz = Math.sin(p.rz * D2R);
  const a = p.s * p.sx,
    b = p.s * p.sy,
    c = p.s;

  const m = [
    cz * cy * a,
    sz * cy * a,
    -sy * a,
    0,
    (cz * sy * sx - sz * cx) * b,
    (sz * sy * sx + cz * cx) * b,
    cy * sx * b,
    0,
    (cz * sy * cx + sz * sx) * c,
    (sz * sy * cx - cz * sx) * c,
    cy * cx * c,
    0,
    0,
    0,
    0,
    1,
  ];
  const px = p.px ?? p.w / 2,
    py = p.py ?? p.h / 2;
  m[12] = p.x + px - (m[0] * px + m[4] * py);
  m[13] = p.y + py - (m[1] * px + m[5] * py);
  m[14] = p.z - (m[2] * px + m[6] * py);
  return p.parent ? mul(p.parent._m, m) : m;
}

const LIVE = [
  'x',
  'y',
  'z',
  'rx',
  'ry',
  'rz',
  's',
  'sx',
  'sy',
  'px',
  'py',
  'a',
  'vis',
  'r',
  'shadow',
  'glass',
  'rim',
  'fill',
  'sat',
  'bri',
  'add',
  'tint',
  'lcd',
  'gl',
  'sheen',
  'clip',
  'clipR',
  'genie',
  'bend',
  'order',
  'v0',
  'v1',
  'v2',
  'v3',
  'v4',
  'v5',
  'blend',
  'fog',
  'parent',
  'wx',
  'wy',
];
const BASE = {
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  s: 1,
  sx: 1,
  sy: 1,
  px: null,
  py: null,
  a: 1,
  vis: true,
  r: 0,
  sq: 2.6,
  k: 3,
  shadow: null,
  glass: null,
  rim: null,
  fill: null,
  sat: 1,
  bri: 1,
  add: 0,
  tint: null,
  lcd: 0,
  gl: null,
  sheen: null,
  clip: null,
  clipR: 0,
  genie: null,
  bend: null,
  order: 0,
  v0: null,
  v1: null,
  v2: null,
  v3: null,
  v4: null,
  v5: null,
  blend: 'over',
  fog: 1,
  parent: null,
  sharp: 0.72,
  wx: 0,
  wy: 0,
  over: false,
  mirror: false,
  texs: null,
};

export const GLASSY = {
  rim: 7,
  bend: 9,
  blur: 26,
  light: 0.42,
  tint: [0.13, 0.13, 0.14, 0.62],
  sat: 1.5,
  bri: 1,
  dark: 0.45,
  disp: 0,
};

export class Plate {
  constructor(st, o) {
    Object.assign(this, BASE, o);
    this.st = st;
    this.tex = null;
    this.dirty = !!this.el;
    if (this.glass) this.glass = { ...GLASSY, ...this.glass };
    if (this.el) {
      const e = this.el;
      e.setAttribute('drawable', '');
      e.classList.add('plate');
      e.style.width = this.w + 'px';
      e.style.height = this.h + 'px';
      e._plate = this;
    }
    if (this.frag) this.prog = st.program(custom(this.frag, this.many));
    this.seal();
  }

  seal() {
    this.rest = {};
    for (const k of LIVE) this.rest[k] = this[k];
    return this;
  }
  reset() {
    for (const k of LIVE) this[k] = this.rest[k];
  }
}

const lobe = (x, c, w) => Math.pow(Math.max(0, 1 - ((x - c) / w) ** 2), 1.5);
function spectrum(N, timed) {
  const l = [],
    s = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const x = timed ? (i + 0.5) / N : (i * 0.7548776662 + 0.31) % 1,
      c = [lobe(x, 0.14, 0.34) + 0.22 * lobe(x, 1, 0.14), lobe(x, 0.47, 0.32), lobe(x, 0.82, 0.32)];
    c.forEach((v, k) => {
      s[k] += v;
    });
    l.push({ x: x * 2 - 1, c });
  }
  for (const e of l) e.c = e.c.map((v, k) => v / s[k]);
  return l;
}

export class Stage {
  constructor(cv, W, H, { realtime = false } = {}) {
    this.realtime = realtime;
    this.cv = cv;
    this.W = W;
    this.H = H;
    cv.width = W;
    cv.height = H;
    const gl = (this.gl = cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    }));
    if (!gl) throw new Error('no WebGL2');
    const floats = gl.getExtension('EXT_color_buffer_float');
    if (realtime && !floats && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('no float targets');
    gl.getExtension('EXT_float_blend');
    gl.getExtension('OES_texture_float_linear');
    this.an = gl.getExtension('EXT_texture_filter_anisotropic');
    this.progs = new Map();
    this.P = { plate: this.program(PLATE), glass: this.program(GLASS), shadow: this.program(SHADOW) };
    this.F = Object.fromEntries(
      Object.entries({ ADD, DOWN, UP, POST, MIRROR, STORE }).map(([k, s]) => [k, this.program(s, FSQ)]),
    );
    const mesh = (n) => {
      const v = [],
        ix = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v.push(i / n, j / n);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const q = j * (n + 1) + i;
          ix.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1);
        }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const e = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao, n: ix.length };
    };
    this.quad = mesh(1);
    this.grid = mesh(64);
    const mips = Math.floor(Math.log2(Math.max(W, H))) + 1;
    this.smp = this.target(W, H, gl.RGBA16F);
    this.acc = this.target(W, H, realtime ? gl.RGBA16F : gl.RGBA32F);
    this.back = this.target(W, H, gl.RGBA16F, mips);
    this.fin = this.target(W, H, gl.RGBA8);
    this.bl = [];
    for (let i = 0, w = W >> 1, h = H >> 1; i < 7; i++, w >>= 1, h >>= 1)
      this.bl.push([this.target(w, h, gl.RGBA16F), this.target(w, h, gl.RGBA16F)]);
    this.blank = this.texture(1, 1);
    this.plates = [];
    this.fresh = true;
    this.mo = new MutationObserver(() => {
      this.fresh = true;
    });
    this.mo.observe(cv, { subtree: true, childList: true, attributes: true, characterData: true });
    this.info = {};
  }
  program(fs, vs = VERT) {
    const key = vs + fs;
    if (this.progs.has(key)) return this.progs.get(key);
    const gl = this.gl,
      mk = (ty, s) => {
        const o = gl.createShader(ty);
        gl.shaderSource(o, s);
        gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
          const log = gl.getShaderInfoLog(o),
            ln = +(log.match(/0:(\d+)/) || [])[1];
          throw new Error(
            'shader: ' +
              log +
              '\n' +
              s
                .split('\n')
                .slice(Math.max(0, ln - 2), ln + 1)
                .join('\n'),
          );
        }
        return o;
      };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return this.register(key, p);
  }
  register(key, p) {
    const gl = this.gl;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const a = gl.getActiveUniform(p, i);
      u[a.name] = [gl.getUniformLocation(p, a.name), a.type];
    }
    const r = { p, u };
    this.progs.set(key, r);
    return r;
  }
  set(pr, vals) {
    const gl = this.gl;
    for (const k in vals) {
      const e = pr.u[k];
      if (!e) continue;
      const v = vals[k];
      switch (e[1]) {
        case gl.FLOAT:
          gl.uniform1f(e[0], v);
          break;
        case gl.FLOAT_VEC2:
          gl.uniform2f(e[0], v[0], v[1]);
          break;
        case gl.FLOAT_VEC3:
          gl.uniform3f(e[0], v[0], v[1], v[2]);
          break;
        case gl.FLOAT_VEC4:
          gl.uniform4f(e[0], v[0], v[1], v[2], v[3]);
          break;
        case gl.FLOAT_MAT4:
          gl.uniformMatrix4fv(e[0], false, v);
          break;
        default:
          gl.uniform1i(e[0], v);
      }
    }
  }
  texture(w, h, fmt, mips = 1) {
    const gl = this.gl,
      t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, mips, fmt || gl.RGBA8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips > 1 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  target(w, h, fmt, mips) {
    const gl = this.gl,
      tex = this.texture(w, h, fmt, mips),
      fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb, w, h };
  }

  add(o) {
    if (typeof o.html === 'string') {
      const d = document.createElement('div');
      d.innerHTML = o.html;
      o.el = o.wrap === false && d.children.length === 1 ? d.firstElementChild : d;
      if (o.cls) o.el.className = o.cls;
      delete o.html;
    }
    const p = new Plate(this, o);
    this.plates.push(p);
    if (p.el) this.cv.appendChild(p.el);
    return p;
  }
  clear() {
    for (const x of this.stills || []) this.gl.deleteTexture(x);
    this.stills = [];
    this.memSec = null;
    for (const p of this.plates) {
      if (p.el) p.el.remove();
      if (p.tex) this.gl.deleteTexture(p.tex);
    }
    this.plates = [];
    for (const k of this.keeps || []) {
      this.gl.deleteFramebuffer(k.fb);
      this.gl.deleteTexture(k.tex);
    }
    this.keeps = [];
  }
  painted() {
    return new Promise((r) => {
      this.cv.onpaint = (e) => {
        this.cv.onpaint = null;
        for (const el of e.changedElements || []) if (el._plate) el._plate.dirty = true;
        r();
      };
      this.cv.requestPaint();
    });
  }
  upload(p) {
    const gl = this.gl,
      w = Math.max(1, Math.round(p.w * p.k)),
      h = Math.max(1, Math.round(p.h * p.k));
    if (!p.tex) {
      p.tex = this.texture(w, h, gl.RGBA8, Math.floor(Math.log2(Math.max(w, h))) + 1);
      if (this.an) gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, 16);
    }
    gl.bindTexture(gl.TEXTURE_2D, p.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texElementSubImage2D(gl.TEXTURE_2D, 0, 0, 0, p.el, { width: w, height: h });
    gl.generateMipmap(gl.TEXTURE_2D);
    p.dirty = false;
  }

  view(c) {
    const f = this.H / 2 / Math.tan((c.fov * D2R) / 2),
      dist = 360 / Math.tan((c.fov * D2R) / 2) / c.zoom;
    const cy = Math.cos(c.yaw * D2R),
      sy = Math.sin(c.yaw * D2R),
      cp = Math.cos(c.pitch * D2R),
      sp = Math.sin(c.pitch * D2R),
      cr = Math.cos(c.roll * D2R),
      sr = Math.sin(c.roll * D2R);
    const o = [sy * cp, -sp, cy * cp],
      r0 = [cy, 0, -sy],
      d0 = [sy * sp, cp, cy * sp];
    const r = r0.map((v, i) => v * cr + d0[i] * sr),
      d = d0.map((v, i) => -r0[i] * sr + v * cr);
    return {
      f,
      dist,
      eye: [c.x + o[0] * dist, c.y + o[1] * dist, c.z + o[2] * dist],
      r,
      d,
      fw: o.map((v) => -v),
      focus: Math.max(1, dist - c.foc),
      ap: c.ap,
      shx: c.shx || 0,
      shy: c.shy || 0,
    };
  }

  vp(v, lx, ly, jx, jy) {
    const { r, d, fw, eye, f, focus } = v,
      W = this.W,
      H = this.H,
      n = 4,
      F = 60000;
    const row = (a, s) => [a[0] * s, a[1] * s, a[2] * s, -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]) * s];
    const X = row(r, 1),
      Y = row(d, -1),
      Z = row(fw, 1),
      kx = (2 * f) / W,
      ky = (2 * f) / H;
    const ox = (2 * jx) / W + v.shx,
      oy = (2 * jy) / H + v.shy,
      m = new Array(16);
    for (let i = 0; i < 4; i++) {
      const e = i === 3 ? 1 : 0;
      m[i * 4] = kx * (X[i] - lx * e + (lx / focus) * Z[i]) + ox * Z[i];
      m[i * 4 + 1] = ky * (Y[i] - ly * e + (ly / focus) * Z[i]) + oy * Z[i];
      m[i * 4 + 2] = ((F + n) / (F - n)) * Z[i] - e * ((2 * F * n) / (F - n));
      m[i * 4 + 3] = Z[i];
    }
    return m;
  }

  project(p, x, y, z = 0) {
    const m = mul(this._vp0, model(p)),
      c = xf(m, x, y, z);
    return [c[0] / c[3] / 2 + 0.5, 0.5 - c[1] / c[3] / 2, c[3]];
  }

  pose(sec, t) {
    for (const p of this.plates) p.reset();
    const cam = (this.cam = {
      x: 640,
      y: 360,
      z: 0,
      zoom: 1,
      yaw: 0,
      pitch: 0,
      roll: 0,
      fov: 26,
      ap: 0,
      foc: 0,
      shx: 0,
      shy: 0,
    });
    this.world = { bg: [0, 0, 0], fog: null, fogStart: 0, fogScale: 1000, sort: false };
    sec.pose(t, cam, this.world);
    const L = [];
    for (const p of this.plates) {
      if (p.parent && !p.parent.mat) p.parent._m = model(p.parent);
      p._m = model(p);
      if (p.vis && p.a > 0.001) L.push(p);
    }
    return { v: this.view(cam), L, world: this.world };
  }
  snapshot(L) {
    return L.map((p) => {
      const o = { p, m: p._m };
      for (const k of LIVE) o[k] = p[k];
      return o;
    });
  }

  async image(url, pre = false) {
    const gl = this.gl,
      im = await loadImage(url);
    const w = im.naturalWidth,
      h = im.naturalHeight,
      t = this.texture(w, h, gl.RGBA8, Math.floor(Math.log2(Math.max(w, h))) + 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    t.size = [w, h];
    return ((this.stills ||= []).push(t), t);
  }

  canvas(cv) {
    const gl = this.gl,
      w = cv.width,
      h = cv.height,
      t = this.texture(w, h, gl.RGBA8, Math.floor(Math.log2(Math.max(w, h))) + 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.generateMipmap(gl.TEXTURE_2D);
    t.size = [w, h];
    return ((this.stills ||= []).push(t), t);
  }

  data(w, h, bytes) {
    const gl = this.gl,
      t = this.texture(w, h, gl.RGBA8);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    t.size = [w, h];
    return ((this.stills ||= []).push(t), t);
  }

  kept(T, from = T) {
    const gl = this.gl,
      k = this.target(this.W, this.H, gl.RGBA16F, Math.floor(Math.log2(Math.max(this.W, this.H))) + 1);
    gl.bindTexture(gl.TEXTURE_2D, k.tex);
    if (this.an) gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, 16);
    (this.keeps ||= []).push(Object.assign(k, { T, from, done: false }));
    return k.tex;
  }
  forget() {
    const gl = this.gl,
      W = this.W,
      H = this.H;
    this.memT = null;
    this.head = 0;
    this.noPast = true;
    if (!this.fb) {
      this.fb = this.target(W, H, gl.RGBA16F);
      this.pp = [this.target(W, H, gl.RGBA16F), this.target(W, H, gl.RGBA16F)];
      this.mem = this.target(W, H, gl.RGBA8, Math.floor(Math.log2(Math.max(W, H))) + 1);
      if (this.an) {
        gl.bindTexture(gl.TEXTURE_2D, this.mem.tex);
        gl.texParameterf(gl.TEXTURE_2D, this.an.TEXTURE_MAX_ANISOTROPY_EXT, 16);
      }
    }
    for (const x of [this.fb, ...this.pp, this.mem]) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, x.fb);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindTexture(gl.TEXTURE_2D, this.mem.tex);
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  ring(n) {
    const gl = this.gl;
    if (this.hist && this.hist.n >= n) return this.hist;
    if (this.hist) gl.deleteTexture(this.hist.tex);
    const w = Math.min(this.W, 1280),
      h = Math.round((w * 9) / 16),
      tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, w, h, n);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    return (this.hist = { tex, w, h, n, fb: gl.createFramebuffer() });
  }

  trip(t) {
    const gl = this.gl,
      W = this.W,
      H = this.H;
    let src = this.acc.tex;
    if (this.fx.trip && !this.fb) this.forget();
    gl.disable(gl.BLEND);
    (this.fx.trip || []).forEach((p, i) => {
      if (p.store) {
        const h = this.ring(p.store);
        this.head = (this.head + 1) % h.n;
        gl.bindFramebuffer(gl.FRAMEBUFFER, h.fb);
        gl.viewport(0, 0, h.w, h.h);
        for (let k = this.noPast ? h.n - 1 : 0; k >= 0; k--) {
          gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, h.tex, 0, (this.head + k) % h.n);
          this.pass(this.F.STORE, { uTex: 0 }, [src]);
        }
        this.noPast = false;
      }
      if (!p.frag) return;
      const to = this.pp[i % 2];
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
      gl.viewport(0, 0, W, H);
      if (this.hist) {
        gl.activeTexture(gl.TEXTURE4);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.hist.tex);
      }
      const pr = this.program(pass(p.frag), FSQ);
      if (p.more && pr.u['uX[0]']) {
        gl.useProgram(pr.p);
        gl.uniform4fv(pr.u['uX[0]'][0], p.more);
      }
      this.pass(
        pr,
        {
          uTex: 0,
          uFb: 1,
          uPa: 2,
          uPb: 3,
          uHist: 4,
          uHead: this.head,
          uDeep: this.hist ? this.hist.n : 1,
          uT: t,
          uRes: [W, H],
          uV0: p.v0 || [0, 0, 0, 0],
          uV1: p.v1 || [0, 0, 0, 0],
          uV2: p.v2 || [0, 0, 0, 0],
          uV3: p.v3 || [0, 0, 0, 0],
        },
        [
          src,
          this.fb.tex,
          ...[0, 1].map((k) => {
            const x = p.texs && p.texs[k];
            return (x instanceof Plate ? x.tex : x) || this.blank;
          }),
        ],
      );
      src = to.tex;
      if (p.keep) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, to.fb);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fb.fb);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      }
    });
    return (this.last = src);
  }

  async render(sec, t, q = {}) {
    for (const k of this.keeps || [])
      if (!k.done && t >= k.from - 1e-6) {
        this.keeping = k;
        await this.shoot(sec, k.T, { max: 8, min: 8, step: 1e9 }, true);
        this.keeping = null;
        k.done = true;
      }
    const deep = typeof sec.memory === 'function' ? sec.memory(t) : sec.memory;
    if (!deep) {
      this.memSec = null;
      return this.shoot(sec, t, q);
    }
    const gap = this.memSec === sec && this.memT !== null ? Math.round((t - this.memT) * 60) : 0;
    let back = gap - 1;
    if (gap < 1 || gap > deep) {
      this.forget();
      back = deep;
    }
    if (this.realtime) back = 0; // Do not chase the audio clock by replaying missed frames.
    for (let i = back; i >= 1; i--)
      if (t - i / 60 >= (sec.t0 ?? 0)) await this.shoot(sec, t - i / 60, { max: 3, min: 3, step: 1e9 }, true);
    this.memSec = sec;
    const r = await this.shoot(sec, t, q);
    this.memT = t;
    return r;
  }
  async shoot(sec, t, q = {}, rough = false) {
    const gl = this.gl,
      W = this.W,
      H = this.H,
      T0 = performance.now();
    this.fx = {
      exposure: 1,
      bloom: 0.1,
      knee: 0.7,
      chroma: 0.0012,
      vignette: 0.14,
      grain: 0.022,
      sat: 1,
      con: 1,
      barrel: 0,
      white: 0,
      black: 0,
      invert: 0,
      mono: 0,
      lift: [0, 0, 0],
      gain: [1, 1, 1],
      shutter: 0.55,
      cx: 0.5,
      cy: 0.5,
      cut: [0, 0, 0, 0],
    };
    if (sec.dom) await sec.dom(t, this.fx);
    if (this.mo.takeRecords().length || this.fresh) {
      await this.painted();
      this.fresh = false;
    }

    const sh = this.keeping ? 0 : (this.fx.shutter ?? 0.55) / 60 + 2 * ((this.fx.prism && this.fx.prism[2]) || 0),
      cuts = sec.cuts || [];
    let lo = -1e9,
      hi = 1e9;
    for (const c of cuts) {
      if (c <= t + 1e-6) lo = Math.max(lo, c);
      else hi = Math.min(hi, c);
    }
    const tm = (u) => Math.min(hi - 1e-4, Math.max(lo, t + (u - 0.5) * sh));
    if (this.realtime && q.max === 1) {
      // Single centred exposure with the shutter-open transforms for motion vectors.
      this.nth = 0;
      const a = this.pose(sec, tm(0)),
        prev = new Map(a.L.map((p) => [p, p._m])),
        s = this.pose(sec, tm(0.5));
      this._vp0 = this.vp(s.v, 0, 0, 0, 0);
      const draws = this.expose(s, this._vp0, this.vp(a.v, 0, 0, 0, 0), prev, 1, t);
      this.accumulate([1, 1, 1], false);
      return this.finish(sec, t, rough, tm, T0, draws, 1, 0, 0, s.L);
    }
    const A = this.pose(sec, tm(0)),
      sa = this.snapshot(A.L),
      va = this.vp(A.v, 0, 0, 0, 0),
      Bq = this.pose(sec, tm(1)),
      vb = this.vp(Bq.v, 0, 0, 0, 0);
    let far = 0,
      coc = 0;
    const mb = new Map(Bq.L.map((p) => [p, p._m]));

    const nine = [];
    for (const y of [-0.96, 0, 0.96]) for (const x of [-0.96, 0, 0.96]) nine.push([x, y]);
    for (const s of sa) {
      const p = s.p,
        m1 = mb.get(p);
      if (!m1) continue;
      const a = mul(va, s.m),
        b = mul(vb, m1),
        pts = [
          [0, 0],
          [p.w, 0],
          [0, p.h],
          [p.w, p.h],
          [p.w / 2, p.h / 2],
        ];
      const [A0, B0, C0, D0, E0, F0, G0, H0, I0] = [a[0], a[4], a[12], a[1], a[5], a[13], a[3], a[7], a[15]],
        c0 = E0 * I0 - F0 * H0,
        c1 = F0 * G0 - D0 * I0,
        c2 = D0 * H0 - E0 * G0,
        det = A0 * c0 + B0 * c1 + C0 * c2;
      if (Math.abs(det) > 1e-9)
        for (const [X, Y] of nine) {
          const w = c2 * X + (B0 * G0 - A0 * H0) * Y + (A0 * E0 - B0 * D0),
            x = (c0 * X + (C0 * H0 - B0 * I0) * Y + (B0 * F0 - C0 * E0)) / w,
            y = (c1 * X + (A0 * I0 - C0 * G0) * Y + (C0 * D0 - A0 * F0)) / w;
          if (x > 0 && y > 0 && x < p.w && y < p.h) pts.push([x, y]);
        }
      for (const [x, y] of pts) {
        const c = xf(a, x, y, 0),
          e = xf(b, x, y, 0);
        if (c[3] < 20 || e[3] < 20) continue;
        const X = c[0] / c[3],
          Y = c[1] / c[3];
        if (Math.abs(X) > 1.1 || Math.abs(Y) > 1.1) continue;
        coc = Math.max(coc, (Math.abs(A.v.ap * (c[3] / A.v.focus - 1)) / c[3]) * A.v.f);
        far = Math.max(far, Math.hypot(((e[0] / e[3] - X) * W) / 2, ((e[1] / e[3] - Y) * H) / 2));
      }
    }
    const res = H / 1080,
      want = Math.max(
        q.min ?? 8,
        this.fx.least || 0,
        Math.ceil(far / ((q.step > 1e3 ? q.step : (this.fx.step ?? q.step ?? 4)) * res)),
        Math.ceil(Math.pow((2 * coc) / (5.5 * res), 2)),
      );
    const N = Math.min(Math.round((q.max ?? 48) * (this.fx.most || 1)), want),
      g =
        N < 3
          ? 1
          : (() => {
              let x = Math.max(1, Math.round(N * 0.618));
              const gcd = (a, b) => (b ? gcd(b, a % b) : a);
              while (gcd(x, N) > 1) x++;
              return x;
            })();

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc.fb);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const pr = this.fx.prism && N >= 12 ? spectrum(N, this.fx.prism[2] > 0) : null,
      [across, along] = this.fx.prism || [0, 0],
      glassy = (v, x) => (pr ? { ...v, f: v.f * (1 + across * x), focus: v.focus * (1 - along * x) } : v);
    let prev = null,
      draws = 0;
    for (let i = -1; i < N; i++) {
      this.nth = Math.max(i, 0);
      const s = this.pose(sec, tm((Math.max(i, i < 0 ? -0.5 : i) + 0.5) / N));
      if (i < 0) {
        prev = new Map(s.L.map((p) => [p, p._m]));
        prev.v = s.v;
        continue;
      }
      const j = (i * g) % N,
        rr = Math.sqrt((j + 0.5) / N) * (s.v.ap || 0),
        th = j * 2.399963 + 0.4,
        lx = rr * Math.cos(th),
        ly = rr * Math.sin(th);
      const jx = N < 3 ? 0 : (((i * 0.754877666 + 0.5) % 1) - 0.5) * 1.15,
        jy = N < 3 ? 0 : (((i * 0.569840291 + 0.5) % 1) - 0.5) * 1.15;
      for (const p of s.L) if (p.el && p.dirty) this.upload(p);
      if (!i) this._vp0 = this.vp(s.v, 0, 0, 0, 0);
      const ray = pr && pr[i],
        v1 = ray ? glassy(s.v, ray.x) : s.v,
        v0 = ray ? glassy(prev.v, ray.x) : prev.v;
      draws += this.expose(
        { ...s, v: { ...v1, lens: v1.eye.map((x, k) => x + lx * v1.r[k] - ly * v1.d[k]) } },
        this.vp(v1, lx, ly, jx, jy),
        this.vp(v0, lx, ly, jx, jy),
        prev,
        pr ? N * 0.55 : N,
        t,
      );
      prev = new Map(s.L.map((p) => [p, p._m]));
      prev.v = s.v;
      this.accumulate(ray ? ray.c : [1 / N, 1 / N, 1 / N], true);
    }
    return this.finish(sec, t, rough, tm, T0, draws, N, far, coc);
  }
  // ADD converts the layers to linear light before bloom, even for a single exposure.
  accumulate(weight, blend) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.acc.fb);
    gl.viewport(0, 0, this.W, this.H);
    if (blend) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
    } else gl.disable(gl.BLEND);
    this.pass(this.F.ADD, { uW: weight }, [this.smp.tex]);
  }
  finish(sec, t, rough, tm, T0, draws, N, far, coc, layers) {
    const gl = this.gl,
      W = this.W,
      H = this.H;
    if (this.keeping) {
      const k = this.keeping;
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, k.fb);
      gl.viewport(0, 0, W, H);
      this.pass(this.program(pass('vec3 draw(vec2 p){ return img(p); }'), FSQ), { uTex: 0 }, [this.acc.tex]);
      gl.bindTexture(gl.TEXTURE_2D, k.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      return null;
    }
    this.trip(t);
    if (sec.mirror) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.mem.fb);
      gl.viewport(0, 0, W, H);
      this.pass(this.F.MIRROR, { uTex: 0 }, [this.last]);
      gl.bindTexture(gl.TEXTURE_2D, this.mem.tex);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (rough) return null;
    this.develop(t);
    const top = (layers || this.pose(sec, tm(0.5)).L).filter((p) => p.over);
    if (top.length) this.overlay(top, t);
    {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.fin.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, W, H, 0, H, W, 0, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    this.info = { N, far: +far.toFixed(1), coc: +coc.toFixed(1), draws, ms: +(performance.now() - T0).toFixed(1) };
    const er = gl.getError();
    if (er) this.info.glError = er;
    return this.info;
  }

  overlay(L, t) {
    const v = this.view({ x: 640, y: 360, z: 0, zoom: 1, yaw: 0, pitch: 0, roll: 0, fov: 26, ap: 0, foc: 0 }),
      V = this.vp(v, 0, 0, 0, 0);
    for (const i of [1, 5, 9, 13]) V[i] = -V[i];
    for (const p of L) if (p.el && p.dirty) this.upload(p);
    this.expose(
      { L, world: { bg: [0, 0, 0], fog: null, fogStart: 0, fogScale: 1000 }, v },
      V,
      V,
      new Map(),
      1,
      t,
      this.fin,
    );
  }
  expose(s, V, Vp, prev, N, t, onto = null) {
    const gl = this.gl,
      W = this.W,
      H = this.H,
      { world, v } = s,
      L = onto ? s.L : s.L.filter((p) => !p.over);
    gl.bindFramebuffer(gl.FRAMEBUFFER, (onto || this.smp).fb);
    gl.viewport(0, 0, W, H);
    if (!onto) {
      gl.disable(gl.BLEND);
      gl.clearColor(world.bg[0], world.bg[1], world.bg[2], world.bg[3] ?? 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    const list = L.map((p, i) => [p, i]);
    if (world.sort) for (const e of list) e[2] = e[0]._m[14] + 0 + e[0].order * 1e5;
    else for (const e of list) e[2] = e[0].order;
    list.sort((a, b) => a[2] - b[2] || a[1] - b[1]);
    const common = {
      uRes: [W, H],
      uLens: [v.ap, v.focus, v.f],
      uSpN: 2 / Math.sqrt(N),
      uT: t,
      uTex: 0,
      uBack: 1,
      uFogD: [world.fogStart, world.fogScale],
      uEye: v.lens || v.eye,
    };
    let n = 0;
    for (const [p] of list) {
      const M = mul(V, p._m),
        Mp = mul(Vp, prev.get(p) || p._m),
        geo = p.genie || p.bend ? this.grid : this.quad;
      if (p.paint) {
        n += p.paint(this, { V, Vp, M, Mp, common, world, onto });
        continue;
      }
      const u = {
        ...common,
        uM: M,
        uMp: Mp,
        uMv: M,
        uWm: p._m,
        uSize: [p.w, p.h],
        uR: p.r,
        uSq: p.sq,
        uA: p.a,
        uClip: p.clip || [0, 0, 0, 0],
        uClipR: p.clipR,
        uGenie: p.genie || [0, 0, 0, 0],
        uBend: p.bend || [0, 0, 0, 0],
        uFog: world.fog ? [...world.fog, p.fog] : [0, 0, 0, 0],
        uSharp: p.sharp,
      };
      gl.bindVertexArray(geo.vao);
      if (p.shadow && p.shadow.a > 0) {
        const d = p.shadow,
          pad = d.blur * 1.6 + (d.spread || 0),
          mm = mul(p._m, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, d.x || 0, d.y || 0, -(d.z || 0), 1]);
        gl.useProgram(this.P.shadow.p);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.set(this.P.shadow, {
          ...u,
          uM: mul(V, mm),
          uMp: mul(Vp, mm),
          uRect: [-pad, -pad, p.w + pad, p.h + pad],
          uS: [d.blur * 0.5, d.a, d.spread || 0, 0],
          uSc: d.c || [0, 0, 0],
          uClip: [0, 0, 0, 0],
        });
        gl.drawElements(gl.TRIANGLES, geo.n, gl.UNSIGNED_INT, 0);
        n++;
      }
      let pr = p.prog || this.P.plate;
      const G = p.glass;
      if (G || p.back) {
        const dst = (onto || this.smp).fb;
        if (!(G && G.reuse)) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, dst);
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.back.fb);
          gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, this.back.tex);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.bindFramebuffer(gl.FRAMEBUFFER, dst);
        }
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.back.tex);
      }
      if (G && !p.prog) {
        pr = this.P.glass;
        Object.assign(u, {
          uG: [G.rim, G.bend, G.blur, G.light],
          uGt: G.tint,
          uGb: [G.sat, G.bri, G.dark],
          uDisp: G.disp,
        });
      }
      gl.useProgram(pr.p);
      gl.enable(gl.BLEND);
      if (p.blend === 'add') gl.blendFunc(gl.ONE, gl.ONE);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (p.texs)
        p.texs.forEach((x, i) => {
          gl.activeTexture(gl.TEXTURE2 + i);
          gl.bindTexture(gl.TEXTURE_2D, (x instanceof Plate ? x.tex : x) || this.blank);
        });
      const face = p.mirror ? this.mem.tex : p.tex;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, face || this.blank);
      this.set(pr, {
        ...u,
        uRect: [0, 0, p.w, p.h],
        uHas: face ? 1 : 0,
        uPa: 2,
        uPb: 3,
        uFill: p.fill || [0, 0, 0, 0],
        uRim: p.rim || [0, 0, 0, 0],
        uGrade: [p.sat, p.bri, p.add],
        uTint: p.tint || [1, 1, 1, 0],
        uLcd: p.lcd,
        uGl: p.gl || [0, 0, 8, 0],
        uSheen: p.sheen || [0, 1, 0, 0],
        uV0: p.v0 || [0, 0, 0, 0],
        uV1: p.v1 || [0, 0, 0, 0],
        uV2: p.v2 || [0, 0, 0, 0],
        uV3: p.v3 || [0, 0, 0, 0],
        uV4: p.v4 || [0, 0, 0, 0],
        uV5: p.v5 || [0, 0, 0, 0],
      });
      if (p.more && pr.u['uX[0]']) gl.uniform4fv(pr.u['uX[0]'][0], p.more);
      gl.drawElements(gl.TRIANGLES, geo.n, gl.UNSIGNED_INT, 0);
      n++;
    }
    return n;
  }
  pass(pr, u, tex) {
    const gl = this.gl;
    gl.useProgram(pr.p);
    tex.forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
    });
    this.set(pr, u);
    gl.bindVertexArray(this.quad.vao);
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, 0);
  }
  develop(t) {
    const gl = this.gl,
      f = this.fx,
      B = this.bl;
    gl.disable(gl.BLEND);
    const to = (tg) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, tg.fb);
      gl.viewport(0, 0, tg.w, tg.h);
    };
    let src = this.last;
    B.forEach(([a], i) => {
      to(a);
      this.pass(this.F.DOWN, { uTex: 0, uFirst: i ? 0 : 1, uKnee: f.knee }, [src]);
      src = a.tex;
    });
    let low = B[B.length - 1][0];
    for (let i = B.length - 2; i >= 0; i--) {
      to(B[i][1]);
      this.pass(this.F.UP, { uTex: 0, uLow: 1, uMix: 0.62 }, [B[i][0].tex, low.tex]);
      low = B[i][1];
    }
    to(this.fin);
    this.pass(
      this.F.POST,
      {
        uTex: 0,
        uBloom: 1,
        uRes: [this.W, this.H],
        uA1: [f.exposure, f.bloom, f.chroma, f.vignette],
        uA2: [f.grain, (Math.round(t * 60) % 997) + 1, f.sat, f.con],
        uA3: [f.barrel, f.white, f.black, f.invert],
        uA4: [f.cx, f.cy, f.mono, 0],
        uA5: f.cut,
        uLift: f.lift,
        uGain: f.gain,
      },
      [this.last, low.tex],
    );
  }

  pixels(buf) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fin.fb);
    gl.readPixels(0, 0, this.W, this.H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
    return buf;
  }
}
