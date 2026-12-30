import { imageURLs } from '../src/engine/images.js';
import { Stage } from '../src/engine/stage.js';
import { SECTIONS } from '../src/scenes/index.js';
import { tileName } from './tiles.js';

export const scenes = SECTIONS;
export const start = Math.min(...scenes.map((s) => s.t0));
export const duration = Math.max(...scenes.map((s) => s.t1)) - start;
const nextFrame = () => new Promise(requestAnimationFrame);
// Same shutter sampling limits as the 60 fps master (studio.cjs clip).
const master = { min: 10, max: 40, step: 4 };

async function compile(stage, programs, linked, initial, afterStart) {
  const { gl } = stage,
    parallel = gl.getExtension('KHR_parallel_shader_compile');
  const shaders = new Map();
  function shader(type, source) {
    if (shaders.has(source)) return shaders.get(source);
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    shaders.set(source, s);
    return s;
  }
  let done = 0;
  const pending = new Map(),
    batch = parallel ? (afterStart ? 3 : 12) : 1;
  while (done < programs.length) {
    if (gl.isContextLost()) throw Error('context lost');
    if (done === initial && afterStart) await afterStart;
    const limit = done < initial ? initial : programs.length;
    while (pending.size < batch && done + pending.size < limit) {
      const [vs, fs] = programs[done + pending.size],
        p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      pending.set(p, { key: vs + fs, index: done + pending.size, issued: performance.now() });
    }
    gl.flush();
    await nextFrame();
    for (const [p, { key, index, issued }] of pending) {
      // A stalled asynchronous completion flag must not hide the start button forever.
      const checkLink = afterStart && index < initial && performance.now() - issued >= 8000;
      if (parallel && !checkLink && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) continue;
      stage.register(key, p);
      pending.delete(p);
      done++;
      linked(index);
    }
  }
  for (const s of shaders.values()) gl.deleteShader(s);
}

// Start with the hall and the desktop. Load larger battle atlases in order of
// first use, before playback reaches them, without starving the audio download.
async function unpack({ file, list }, onBytes, signal) {
  const response = await fetch(file, { signal });
  if (!response.ok) throw Error('Missing texture pack ' + file);
  const reader = response.body.getReader(),
    chunks = [];
  let bytes = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length;
    onBytes(bytes);
  }
  const data = new Blob(chunks);
  signal?.throwIfAborted();
  let offset = 0;
  for (const [name, length, type] of list) {
    imageURLs.set(name, URL.createObjectURL(data.slice(offset, offset + length, type)));
    offset += length;
  }
  if (offset !== bytes) throw Error('Incomplete texture pack ' + file);
}

function preload(packs, through, progress, afterStart, signal) {
  const sizes = packs.map((p) => p.list.reduce((n, [, length]) => n + length, 0));
  const prefix = (n) => sizes.slice(0, n).reduce((a, b) => a + b, 0);
  const initial = prefix(through.o4);
  const state = { bytes: 0, total: (id) => prefix(through[id]), error: null };
  let task = Promise.resolve();
  const loaded = packs.map((pack, i) => {
    task = task
      .then(async () => {
        if (i === through.o4 && afterStart) await afterStart;
        if (state.error) return;
        const report = (bytes) => {
          state.bytes = prefix(i) + bytes;
          if (i < through.o4) progress(state.bytes, initial);
        };
        try {
          await unpack(pack, report, signal);
        } catch {
          signal?.throwIfAborted();
          await unpack(pack, report, signal);
        }
      })
      .catch((error) => {
        state.error = error;
      });
    return task;
  });
  state.until = (id) => loaded[through[id] - 1];
  return state;
}

export class Player extends Stage {
  constructor(canvas, width) {
    super(canvas, width, (width * 9) / 16, { realtime: true });
    this.textures = new Map();
  }

  async init(progress, mobile = false, signal) {
    const r = await fetch('stage.json', { signal });
    if (!r.ok) throw Error('Cannot load shader list');
    const { programs, usage, packs, through } = await r.json();
    // Keep later shader links and large texture packs off the phone's startup path.
    const afterStart = mobile ? new Promise((resolve) => { this.startLoading = resolve; }) : null;
    const opening = new Set(mobile ? usage[scenes[0].id] : scenes.filter((s) => s.t0 < 120 + start).flatMap((s) => usage[s.id]));
    const initial = mobile ? Math.max(...opening) + 1 : programs.length;
    const total = opening.size,
      ready = [];
    const gates = programs.map(
      (_, i) =>
        new Promise((resolve) => {
          ready[i] = resolve;
        })
    );
    this.assets = preload(packs, through, (n, total) => progress('textures', n, total), afterStart, signal);
    this.available = new Set();
    this.compiled = new Map(
      scenes.map((s) => [
        s.id,
        Promise.all([this.assets.until(s.id), ...usage[s.id].map((i) => gates[i])]).then(() => this.available.add(s.id)),
      ])
    );
    progress('programs', 0, total);
    this.compiling = compile(this, programs, (index) => {
      if (opening.delete(index)) progress('programs', total - opening.size, total);
      ready[index]();
    }, initial, afterStart);
    // A seek can wait on any later section.
    this.compiling.catch((error) => {
      this.compilerError = error;
      ready.forEach((resolve) => resolve());
    });
    await Promise.all([this.assets.until('o4'), Promise.all([...opening].map((i) => gates[i]))]);
    await this.frame(0, mobile ? 1 : 4);
  }

  begin() {
    this.startLoading?.();
    this.startLoading = null;
  }

  dispose() {
    this.mo.disconnect();
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    for (const url of imageURLs.values()) URL.revokeObjectURL(url);
    imageURLs.clear();
  }

  // All HTML layers in the film are static. Their positions, clips, etc. remain live.
  add(o) {
    if (typeof o.html !== 'string') return super.add(o);
    const file = tileName(o),
      p = super.add({ ...o, html: undefined });
    this.tiles.push(
      this.image(file).then((tex) => {
        p.tex = tex;
      })
    );
    return p;
  }
  async painted() {}

  async image(url, pre = false) {
    const file = url.replace(/^\//, ''),
      key = file + ':' + pre;
    if (!imageURLs.has(file)) throw Error('Missing texture ' + file);
    this.used.add(key);
    if (!this.textures.has(key)) this.textures.set(key, this.atlas(file, pre));
    return this.textures.get(key);
  }

  async atlas(file, pre) {
    const tex = await super.image(file, pre);
    this.stills.splice(this.stills.indexOf(tex), 1); // Owned by the cross-scene cache.
    return tex;
  }

  async prepare(section) {
    await this.compiled.get(section.id);
    if (this.compilerError) throw this.compilerError;
    if (this.assets.error && this.assets.bytes < this.assets.total(section.id)) throw this.assets.error;
    // Build ahead with separate layer lists. The camera, current exposure, and
    // program cache are inherited from the one stage that owns the WebGL context.
    const scene = Object.assign(Object.create(this), {
      plates: [],
      stills: [],
      keeps: [],
      tiles: [],
      used: new Set(),
      section,
    });
    scene.api = await section.build(scene);
    await Promise.all(scene.tiles);
    scene.api.t0 ??= section.t0;
    return scene;
  }

  release(scene) {
    if (!scene) return;
    for (const p of scene.plates) p.tex = null; // atlas lifetime is managed below
    scene.clear();
    for (const key of scene.used) {
      if (this.current?.used.has(key)) continue;
      this.textures.get(key)?.then((tex) => this.gl.deleteTexture(tex));
      this.textures.delete(key);
    }
  }

  async enter(section) {
    const old = this.current;
    if (this.next && this.next.section !== section) this.release(await this.next.result);
    const scene = this.next?.section === section ? await this.next.result : await this.prepare(section);
    this.next = null;
    this.current = scene;
    this.section = section;
    this.api = scene.api;
    this.plates = scene.plates;
    this.keeps = scene.keeps;
    this.memSec = null;
    this.release(old);
  }

  async frame(seconds, samples = 4) {
    const t = start + Math.min(Math.floor(seconds * 60) / 60, duration - 0.001);
    const section = this.sceneAt(seconds);
    if (this.section !== section) await this.enter(section);
    const quality = samples === 'master' ? master : { min: Math.min(3, samples), max: samples, step: master.step };
    const info = await this.render(this.api, t, quality);
    if (info.glError) throw Error(section.id + ': WebGL ' + info.glError);
    if (section.t1 - t < 4 && !this.next) {
      const next = scenes[scenes.indexOf(section) + 1];
      if (next && this.available.has(next.id)) {
        const result = this.prepare(next);
        const item = (this.next = { section: next, result, ready: false });
        result.then(
          () => {
            item.ready = true;
          },
          () => {}
        ); // An error is reported on entry.
      }
    }
    return info;
  }

  sceneAt(seconds) {
    const t = start + Math.min(Math.floor(seconds * 60) / 60, duration - 0.001);
    return scenes.find((s) => t >= s.t0 && t < s.t1);
  }
}
