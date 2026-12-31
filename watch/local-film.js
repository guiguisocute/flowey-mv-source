import { Player, duration } from './renderer.js';
import { Input, MP4, BlobSource, EncodedPacket, EncodedPacketSink, Output, Mp4OutputFormat,
  EncodedVideoPacketSource, EncodedAudioPacketSource, StreamTarget } from 'mediabunny';

const version = FILM_VERSION;
export const presets = [
  { id: 'light', width: 960, fps: 30, bitrate: 2600000, samples: 1, label: '540p · 30 帧' },
  { id: 'standard', width: 1280, fps: 30, bitrate: 4600000, samples: 2, label: '720p · 30 帧' },
  { id: 'high', width: 1920, fps: 60, bitrate: 11500000, samples: 4, label: '1080p · 60 帧' },
];
const stills = { id: 'stills', width: 640, fps: 30, samples: 1, label: '360p · 30 帧 · 兼容模式' };
const yieldTask = () => new Promise(resolve => setTimeout(resolve, 0));

export async function profile(preset) {
  if (typeof VideoEncoder === 'function' && typeof VideoFrame === 'function') {
    const { width, fps, bitrate } = preset;
    for (const codec of width > 1280 ? ['avc1.64002a', 'avc1.4d002a'] : ['avc1.4d001f', 'avc1.42001f']) {
      const config = { codec, width, height: width * 9 / 16, bitrate, framerate: fps,
        latencyMode: 'quality', avc: { format: 'avc' } };
      if ((await VideoEncoder.isConfigSupported(config).catch(() => null))?.supported)
        return { ...preset, config };
    }
  }
  return stills;
}

// Commit a complete independently decodable group and its checkpoint together.
export async function openStore() {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open('garden-local-film', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('film');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  function run(mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('film', mode);
      tx.onabort = () => reject(tx.error || Error('Storage interrupted'));
      try {
        const result = fn(tx.objectStore('film'));
        tx.oncomplete = () => resolve(result?.result);
      } catch (error) {
        // A synchronous cloning failure must not commit the preceding clear().
        tx.abort();
        reject(error);
      }
    });
  }
  return {
    read: key => run('readonly', s => s.get(key)),
    reset: () => run('readwrite', s => s.clear()),
    write: (key, value) => run('readwrite', s => s.put(value, key)),
    save: (state, first, part) => run('readwrite', s => {
      s.put(part, first);
      s.put(state, 'state');
    }),
    finish: (state, file) => run('readwrite', s => {
      if (file) {
        s.clear();
        s.put(file, 'video');
      }
      s.put({ ...state, complete: true }, 'state');
    }),
    close: () => db.close(),
  };
}

export async function readState(store) {
  const state = await store.read('state');
  return state?.version === version ? state : null;
}

function encoderFor(config, fps) {
  let packets = [], decoderConfig, failure;
  const encoder = new VideoEncoder({
    error(error) { failure = error; },
    output(chunk, meta) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      if (meta?.decoderConfig) decoderConfig = meta.decoderConfig;
      packets.push({ data, type: chunk.type, time: chunk.timestamp / 1e6 });
    },
  });
  encoder.configure(config);
  return {
    async add(canvas, n) {
      if (failure) throw failure;
      const timestamp = Math.round(n * 1e6 / fps);
      const frame = new VideoFrame(canvas, { timestamp, duration: Math.round((n + 1) * 1e6 / fps) - timestamp });
      try { encoder.encode(frame, { keyFrame: n % fps === 0 }); }
      finally { frame.close(); }
      while (encoder.encodeQueueSize > 4 && !failure) await yieldTask();
      if (failure) throw failure;
    },
    async flush(count) {
      await encoder.flush();
      if (failure) throw failure;
      if (packets.length !== count || packets[0]?.type !== 'key' || !decoderConfig) throw Error('Incomplete encoded group');
      const group = { packets, decoderConfig };
      packets = [];
      return group;
    },
    close() { if (encoder.state !== 'closed') encoder.close(); },
  };
}

async function jpeg(canvas) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  if (!blob) throw Error('Canvas encoding failed');
  return blob.arrayBuffer();
}

async function renderGroups(store, state, signal, report) {
  const { fps, width, samples, config, count, step } = state;
  const canvas = document.createElement('canvas');
  const player = new Player(canvas, width);
  const assets = new AbortController();
  const cancel = () => assets.abort();
  signal.addEventListener('abort', cancel);
  let encoder;
  try {
    await player.init((key, n, total) => report({ phase: key, n, total, state }), true, assets.signal);
    player.begin();
    let then = performance.now();
    for (let first = state.frame; first < count; first += step) {
      const end = Math.min(count, first + step);
      const pictures = [];
      for (let n = first; n < end; n++) {
        signal.throwIfAborted();
        if (document.hidden) {
          report({ phase: 'hidden', state });
          while (document.hidden) {
            signal.throwIfAborted();
            await new Promise(resolve => setTimeout(resolve, 400));
          }
        }
        const seconds = (n * (60 / fps) + 0.001) / 60;
        const section = player.sceneAt(seconds);
        if (!player.available.has(section.id)) {
          const since = performance.now();
          while (!player.available.has(section.id)) {
            signal.throwIfAborted();
            if (player.compilerError) throw player.compilerError;
            if (player.assets.error) throw player.assets.error;
            const elapsed = Math.floor((performance.now() - since) / 1000);
            report({ phase: 'scene', state, scene: section.id, n: elapsed });
            await Promise.race([player.compiled.get(section.id), new Promise(resolve => setTimeout(resolve, 400))]);
          }
        }
        await player.frame(seconds, samples);
        if (player.gl.isContextLost()) throw Error('WebGL context lost');
        if (config) {
          encoder ||= encoderFor(config, fps);
          await encoder.add(canvas, n);
        } else pictures.push(await jpeg(canvas));
        if (performance.now() - then > 90) {
          report({ phase: 'render', state, n: n + 1 });
          await yieldTask();
          then = performance.now();
        }
      }
      const part = config ? await encoder.flush(end - first) : pictures;
      await store.save({ ...state, frame: end }, first, part);
      state.frame = end;
      report({ phase: 'render', state, n: end });
    }
  } finally {
    signal.removeEventListener('abort', cancel);
    assets.abort();
    encoder?.close();
    player.dispose();
  }
}

// Coalesce sequential writes into browser-backed blobs. MP4 finalization can
// patch earlier bytes (the mdat size), so respect the muxer's write offsets.
function fileTarget() {
  let file = new Blob([], { type: 'video/mp4' });
  const target = new StreamTarget(new WritableStream({
    write({ data, position }) {
      if (position > file.size) throw Error('Unexpected MP4 offset');
      file = new Blob(position === file.size ? [file, data] :
        [file.slice(0, position), data, file.slice(position + data.byteLength)], { type: 'video/mp4' });
    },
  }), { chunked: true, chunkSize: 2 ** 21 });
  return { target, get: () => file };
}

async function mux(store, state, audio, signal, report) {
  const input = new Input({ formats: [MP4], source: new BlobSource(new Blob([audio], { type: 'audio/mp4' })) });
  const file = fileTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target: file.target });
  const video = new EncodedVideoPacketSource('avc');
  const sound = new EncodedAudioPacketSource('aac');
  output.addVideoTrack(video, { frameRate: state.fps });
  output.addAudioTrack(sound);
  try {
    const track = await input.getPrimaryAudioTrack();
    if (!track || await track.getCodec() !== 'aac') throw Error('Expected AAC mix');
    const audioMeta = { decoderConfig: await track.getDecoderConfig() };
    const packets = new EncodedPacketSink(track).packets();
    let next = await packets.next();
    await output.start();
    for (let first = 0; first < state.count; first += state.step) {
      signal.throwIfAborted();
      const part = await store.read(first);
      const until = Math.min(state.seconds, (first + state.step) / state.fps);
      for (const { data, time, type } of part.packets) {
        await video.add(new EncodedPacket(data, type, time, Math.min(1 / state.fps, state.seconds - time)),
          type === 'key' ? { decoderConfig: part.decoderConfig } : undefined);
      }
      while (!next.done && next.value.timestamp < until) {
        if (next.value.timestamp >= 0) await sound.add(next.value, audioMeta);
        next = await packets.next();
      }
      report({ phase: 'mux', state, n: Math.min(state.count, first + state.step) });
    }
    video.close();
    sound.close();
    await output.finalize();
    return file.get();
  } finally { input.dispose(); }
}

export async function renderFilm(store, choice, signal, report) {
  let state = await readState(store);
  if (state?.complete) return state;
  if (!state) {
    await store.reset();
    const count = Math.ceil(duration * choice.fps);
    state = { ...choice, count, seconds: duration, step: choice.fps * (choice.config ? 4 : 1), version, frame: 0 };
    await store.write('state', state);
  }
  let audio = await store.read('audio');
  if (!audio) {
    const progress = n => report({ phase: 'audio', state, n, total: MIX_BYTES });
    progress(0);
    const response = await fetch('mix.m4a?v=' + version, { signal });
    if (!response.ok) throw Error('Audio download failed');
    // Pages may omit Content-Length. Use the build's exact mix size to
    // report download progress and avoid caching a truncated response.
    const data = new Uint8Array(MIX_BYTES);
    const reader = response.body.getReader();
    let offset = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (offset + value.length > data.length) throw Error('Wrong mix version');
      data.set(value, offset);
      offset += value.length;
      progress(offset);
    }
    if (offset !== data.length) throw Error('Incomplete mix');
    audio = data.buffer;
    await store.write('audio', audio);
  }
  signal.throwIfAborted();
  if (state.frame < state.count) await renderGroups(store, state, signal, report);
  signal.throwIfAborted();
  const video = state.config ? await mux(store, state, audio, signal, report) : null;
  await store.finish(state, video);
  return { ...state, complete: true };
}
