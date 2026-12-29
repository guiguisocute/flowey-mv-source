import { Plate } from './stage.js';
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform mat4 uVP, uWm, uGm; uniform vec3 uEye; uniform vec2 uN, uRes; uniform float uT, uA; uniform vec4 uV0, uV1, uV2, uV3, uV4, uV5, uX[17]; uniform sampler2D uPa, uPb, uPc, uPd, uPe, uBack;
float h12(vec2 q){ vec3 a = fract(vec3(q.xyx)*.1031); a += dot(a, a.yzx + 33.33); return fract((a.x+a.y)*a.z); }
float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x), mix(h12(i+vec2(0,1)),h12(i+1.),f.x), f.y); }
`;
const VS = (lib, body) =>
  HEAD +
  `out vec3 P, N; out vec4 C; out vec2 a; flat out float id; out float vD;
${lib}
${body}
void main(){ int k = gl_VertexID; a = vec2(float(k >> 1)/uN.y, float(k & 1)*2. - 1.); id = float(gl_InstanceID); piece(id, a, P, N, C); vec4 w = uWm*vec4(P, 1.); P = w.xyz; N = mat3(uWm)*N; gl_Position = uVP*uGm*w; vD = gl_Position.w; if(C.a <= 0.) gl_Position = vec4(0., 0., -9., 1.); }`;
const FS = (lib, frag) =>
  HEAD +
  `in vec3 P, N; in vec4 C; in vec2 a; flat in float id; in float vD; out vec4 o;
${lib}
${frag}
void main(){ vec4 c = shade(); if(c.a + c.r + c.g + c.b <= .002) discard; o = c*uA; }`;

const HERE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export function cell(x, y, z, r = 0) {
  const c = Math.cos(r),
    s = Math.sin(r),
    X = x - c * x + s * y,
    Y = y - s * x - c * y;
  return {
    m: new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, X, Y, z, 1]),
    into: ([a, b, d]) => {
      const u = a - X,
        v = b - Y;
      return [c * u + s * v, -s * u + c * v, d - z];
    },
  };
}
export function swarm(S, { n, seg = 1, lib = '', piece, shade, ...o }) {
  const pr = S.program(FS(lib, shade), VS(lib, piece)),
    Z = [0, 0, 0, 0];
  return S.add({
    w: 0,
    h: 0,
    ...o,
    paint(st, { V, common, onto }) {
      const gl = st.gl,
        p = this;
      if (!st.deep) {
        st.deep = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, st.deep);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, st.W, st.H);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, st.deep);
        st.none = gl.createVertexArray();
      }
      gl.depthMask(true);
      if (st.deepV !== V || p.fresh) {
        st.deepV = V;
        gl.clearDepth(1);
        gl.clear(gl.DEPTH_BUFFER_BIT);
      }
      if (p.back) {
        const to = (onto || st.smp).fb;
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, to);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, st.back.fb);
        gl.blitFramebuffer(0, 0, st.W, st.H, 0, 0, st.W, st.H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, st.back.tex);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.bindFramebuffer(gl.FRAMEBUFFER, to);
      }
      gl.useProgram(pr.p);
      gl.bindVertexArray(st.none);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(p.blend !== 'add' && p.blend !== 'min' && !p.soft);
      gl.enable(gl.BLEND);
      if (p.blend === 'min') gl.blendEquation(gl.MIN);
      gl.blendFunc(gl.ONE, p.blend === 'add' ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      st.set(pr, {
        uVP: V,
        uWm: p._m,
        uGm: p.cell ? p.cell.m : HERE,
        uEye: p.cell ? p.cell.into(common.uEye) : common.uEye,
        uN: [n, seg],
        uT: common.uT,
        uA: p.a,
        uV0: p.v0 || Z,
        uV1: p.v1 || Z,
        uV2: p.v2 || Z,
        uV3: p.v3 || Z,
        uV4: p.v4 || Z,
        uV5: p.v5 || Z,
        uRes: common.uRes,
        uBack: 1,
        uPa: 2,
        uPb: 3,
        uPc: 4,
        uPd: 5,
        uPe: 6,
      });
      if (p.more && pr.u['uX[0]']) gl.uniform4fv(pr.u['uX[0]'][0], p.more);
      if (p.texs)
        p.texs.forEach((x, i) => {
          gl.activeTexture(gl.TEXTURE2 + i);
          gl.bindTexture(gl.TEXTURE_2D, (x instanceof Plate ? x.tex : x) || st.blank);
        });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (seg + 1), n);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(true);
      if (p.blend === 'min') gl.blendEquation(gl.FUNC_ADD);
      return 1;
    },
  });
}

export function table(S, w, h) {
  const gl = S.gl,
    tex = S.texture(w, h, gl.RGBA32F),
    data = new Float32Array(w * h * 4);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  (S.stills ||= []).push(tex);
  const put = () => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, data);
  };
  put();
  return { tex, data, w, h, put };
}

export function field(S, w, h, px) {
  const gl = S.gl,
    t = S.texture(w, h, gl.RGBA16F, Math.floor(Math.log2(Math.max(w, h))) + 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.FLOAT, px);
  gl.generateMipmap(gl.TEXTURE_2D);
  (S.stills ||= []).push(t);
  return t;
}
