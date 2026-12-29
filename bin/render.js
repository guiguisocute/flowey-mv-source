import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { access, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openPage } from './chrome.js';
import { options, timeline } from './options.js';
import { serve } from './server.js';

const output = fileURLToPath(new URL('../output/', import.meta.url));

async function withPage(width, render, encoder) {
  const server = await serve(width, encoder);
  let page;
  try {
    page = await openPage(server.url);
    await render(page);
  } finally {
    server.close();
    await page?.close();
  }
}

async function still(settings) {
  const file = join(output, 'frame-' + settings.time + '.png');
  await withPage(settings.width, async (page) => {
    const png = await page.evaluate((args) => PV.still(args), settings);
    await writeFile(file, Buffer.from(png, 'base64'));
  });
  return file;
}

async function clip(settings) {
  const { width, fps, from, to, count, quality, audio } = settings;
  const file = join(output, 'clip-' + from + '-' + to + '.mp4');
  const temp = file + '.' + process.pid + '.mp4';
  if (audio) await access(audio);
  const ffmpeg = spawn(
    process.env.PV_FFMPEG || 'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      width + 'x' + (width * 9) / 16,
      '-r',
      String(fps),
      '-i',
      'pipe:0',
      ...(audio
        ? [
            '-ss',
            String(from),
            '-t',
            String(count / fps),
            '-i',
            resolve(audio),
            '-map',
            '0:v',
            '-map',
            '1:a:0',
            '-c:a',
            'aac',
            '-b:a',
            '256k',
          ]
        : []),
      '-vf',
      'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '14',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-movflags',
      '+faststart',
      temp,
    ],
    { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
  );
  const done = once(ffmpeg, 'close');
  let failure;
  done.catch((error) => {
    failure = error;
  });
  ffmpeg.stdin.on('error', (error) => {
    failure = error;
  });
  let frames = 0;
  async function encode(request) {
    for await (const chunk of request) {
      if (failure) throw failure;
      if (!ffmpeg.stdin.write(chunk)) await once(ffmpeg.stdin, 'drain');
    }
    frames++;
    if (frames % fps === 0) console.log(frames + ' / ' + count);
  }

  try {
    await once(ffmpeg, 'spawn');
    await withPage(width, (page) => page.evaluate((args) => PV.clip(args), { from, count, fps, quality }), encode);
    ffmpeg.stdin.end();
    const [code] = await done;
    if (failure) throw failure;
    if (code !== 0 || frames !== count) throw new Error('FFmpeg failed to encode the entire clip');
    await rename(temp, file);
  } finally {
    if (ffmpeg.exitCode === null) ffmpeg.kill();
    await done.catch(() => {});
    await rm(temp, { force: true });
  }
  return file;
}

async function main() {
  const settings = options(process.argv.slice(2));
  if (settings.command === 'scenes') {
    for (const { from, to, id, name } of timeline) {
      console.log(from.toFixed(3).padStart(7), to.toFixed(3).padStart(7), id.padEnd(8), name);
    }
    return;
  }
  await mkdir(output, { recursive: true });
  console.log(await (settings.command === 'still' ? still(settings) : clip(settings)));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
