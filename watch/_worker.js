// Safari probes the audio with a short byte range before it starts playback.
// Only /mix.m4a reaches this function. All rendering runs in the browser.
export function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header || '');
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start > end ? [] : [start, end];
}

// Skip the prefix without buffering a separate 20 MB copy per phone.
function slice(body, start, length) {
  const reader = body.getReader();
  return new ReadableStream({
    async pull(controller) {
      while (length) {
        const { done, value } = await reader.read();
        if (done) throw Error('Incomplete audio asset');
        if (start >= value.length) {
          start -= value.length;
          continue;
        }
        const part = value.subarray(start, start + length);
        start = 0;
        length -= part.length;
        controller.enqueue(part);
        if (length) return;
      }
      controller.close();
      await reader.cancel();
    },
    cancel: (reason) => reader.cancel(reason),
  });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/mix.m4a') return env.ASSETS.fetch(request);
    const source = new Request(request);
    source.headers.delete('Range');
    const asset = await env.ASSETS.fetch(source);
    if (asset.status !== 200) return asset;
    // Pages can add the length only after this function returns.
    const size = Number(asset.headers.get('Content-Length')) || MIX_BYTES;
    const headers = new Headers(asset.headers);
    headers.set('Accept-Ranges', 'bytes');
    const range = request.method === 'GET' && byteRange(request.headers.get('Range'), size);
    if (!range) return new Response(asset.body, { headers });
    if (!range.length) {
      await asset.body.cancel();
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    }
    const [start, end] = range;
    const length = end - start + 1;
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
    headers.set('Content-Length', String(length));
    if (length === size) return new Response(asset.body, { status: 206, headers });
    // Workers sets Content-Length from the stream, ignoring a manually set header.
    const stream = new FixedLengthStream(length);
    slice(asset.body, start, length).pipeTo(stream.writable).catch(() => {});
    return new Response(stream.readable, { status: 206, headers });
  },
};
