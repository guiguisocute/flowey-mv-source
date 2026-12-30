import { createFile, DataStream, BoxParser } from 'mp4box';

// Older browsers have a cache of JPEGs instead of H.264 packets. Wrap them
// as Motion JPEG without decoding or encoding the pictures a second time.
export async function pictureMovie(store, state, progress) {
  const input = createFile();
  const audio = await store.read('audio');
  audio.fileStart = 0;
  input.appendBuffer(audio);
  input.flush();
  const track = input.moov.traks[0];
  const description = track.mdia.minf.stbl.stsd.entries[0];
  const rate = track.mdia.mdhd.timescale;
  const delay = track.edts?.elst.entries[0]?.media_time || 0;
  const scale = 90000;
  const duration = Math.round(state.seconds * scale);
  const output = createFile().init({ timescale: scale, duration, brands: ['isom', 'iso6'] });
  const videoId = output.addTrack({
    type: 'mjpg', timescale: scale, duration, width: state.width, height: state.width * 9 / 16,
  });
  const audioId = output.addTrack({
    type: 'mp4a', hdlr: 'soun', timescale: rate, duration, samplerate: description.samplerate,
    channel_count: description.channel_count, description: description.esds,
  });
  const parts = [output.getBuffer().buffer];

  // One short fragment per track per second bounds the working set. Only
  // compressed, browser-backed blobs are retained for the final download.
  function fragment(samples) {
    if (!samples.length) return;
    const header = output.createMoof(samples);
    header.computeSize();
    header.trafs[0].truns[0].data_offset = header.size + 8;
    const data = new BoxParser.box.mdat();
    data.data = new Uint8Array(samples.reduce((n, sample) => n + sample.size, 0));
    let offset = 0;
    for (const sample of samples) {
      data.data.set(sample.data, offset);
      offset += sample.size;
    }
    const stream = new DataStream();
    header.write(stream);
    data.write(stream);
    parts.push(new Blob([stream.buffer]));
  }

  let next = 0;
  for (let first = 0; first < state.count; first += state.step) {
    const frames = await store.read(first);
    fragment(frames.map((buffer, index) => {
      const dts = (first + index) * scale / state.fps;
      return {
        track_id: videoId, dts, cts: dts, duration: Math.min(scale / state.fps, duration - dts),
        size: buffer.byteLength, is_sync: true, data: new Uint8Array(buffer),
      };
    }));
    const until = Math.min(state.seconds, (first + frames.length) / state.fps);
    const sound = [];
    while (next < track.samples.length) {
      const sample = track.samples[next];
      const dts = sample.dts - delay;
      if (dts >= until * rate) break;
      next++;
      if (dts < 0) continue;
      sound.push({
        track_id: audioId, dts, cts: dts, duration: sample.duration, size: sample.size, is_sync: true,
        data: new Uint8Array(audio, sample.offset, sample.size),
      });
    }
    fragment(sound);
    progress(Math.floor(100 * (first + frames.length) / state.count));
  }
  return new Blob(parts, { type: 'video/mp4' });
}
