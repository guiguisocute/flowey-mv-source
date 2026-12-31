// Runs only in the build browser, where CanvasDrawElement is available.
import { SECTIONS } from '../src/scenes/index.js';
import { VERT, FSQ, pass } from '../src/engine/shaders.js';
import { tileName } from './tiles.js';

export async function collect(S) {
  const gl = S.gl,
    programs = new Map(),
    tiles = new Map();
  const usage = {};
  let used = new Set();
  S.program = (fs, vs = VERT) => {
    const key = vs + fs;
    if (!programs.has(key)) programs.set(key, { index: programs.size, pair: [vs, fs] });
    used.add(programs.get(key).index);
  };
  S.program(pass('vec3 draw(vec2 p){ return img(p); }'), FSQ);
  const original = S.add.bind(S);
  S.add = (o) => {
    const file = typeof o.html === 'string' && tileName(o),
      html = o.html;
    const p = original(o);
    if (file) {
      if (tiles.has(file) && tiles.get(file) !== html) throw Error('Duplicate tile name ' + file);
      if (!tiles.has(file)) p.file = file;
      tiles.set(file, html);
    }
    return p;
  };

  for (const section of SECTIONS) {
    S.clear();
    used = new Set([0]);
    const api = await section.build(S);
    const layers = S.plates.filter((p) => p.file);
    if (layers.length) {
      await Promise.all([...S.cv.querySelectorAll('img')].map((im) => im.decode()));
      await document.fonts.ready;
      await S.painted();
      for (const p of layers) {
        S.upload(p);
        const w = Math.max(1, Math.round(p.w * p.k)),
          h = Math.max(1, Math.round(p.h * p.k));
        const fb = gl.createFramebuffer(),
          px = new Uint8Array(w * h * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, p.tex, 0);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.deleteFramebuffer(fb);
        if (gl.getError()) throw Error('Cannot read ' + p.file);
        // Preserve premultiplied RGBA bytes exactly, even on transparent shadow edges.
        const r = await fetch('/' + p.file + '?w=' + w + '&h=' + h, { method: 'POST', body: px });
        if (!r.ok) throw Error('Cannot save ' + p.file);
      }
    }
    // Post-processing programs are selected by the time-dependent scene code.
    if (api.dom)
      for (let i = 0; i < (section.t1 - section.t0) * 60; i++) {
        const fx = { cut: [0, 0, 0, 0], gain: [1, 1, 1], lift: [0, 0, 0] };
        await api.dom(section.t0 + i / 60, fx);
        for (const step of fx.trip || []) if (step.frag) S.program(pass(step.frag), FSQ);
      }
    usage[section.id] = [...used];
    // The build server now has all previously unseen assets up to this cut.
    const cut = await fetch('/cut/' + section.id, { method: 'POST' });
    if (!cut.ok) throw Error('Missing cut ' + section.id);
  }
  S.clear();
  return { programs: [...programs.values()].map((p) => p.pair), usage };
}
