import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { openPage } from '../bin/chrome.js';
import { scenes, start, duration } from './renderer.js';

const dist = path.join(import.meta.dirname, 'dist');
const mobile = process.argv.includes('--mobile');
const local = process.argv.includes('--local');
let replay = false;
const unexpected = [];
const master =
  process.env.PV_MASTER || path.resolve(import.meta.dirname, '../media/master.mp4');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.m4a': 'audio/mp4' };
const server = http.createServer((req, res) => {
  try {
    const file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (replay && /^\/(stage\.json|mix\.m4a|textures\/)/.test(file)) {
      unexpected.push(file);
      return res.writeHead(503).end();
    }
    if (/[\\:]|\.\./.test(file)) return res.writeHead(404).end();
    let bytes = readFileSync(path.join(dist, file));
    if (file === '/index.html') {
      // Reproduce a browser that does not dispatch canplay before the first tap.
      const guard = mobile ? `
        let tapped = false;
        document.addEventListener('click', () => { tapped = true; }, true);
        document.addEventListener('canplay', e => { if (!tapped) e.stopImmediatePropagation(); }, true);
      ` : '';
      bytes = Buffer.from(bytes.toString().replace('</body>', '<script>' + guard + 'window.PV_READY=true</script></body>'));
    }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
});

// Average over 3x3 pixels before comparing so compression and subpixel jitter
// don't dominate the difference between the encoded movie and the WebGL canvas.
function rgb(n, input) {
  const source = input ? ['-i', 'pipe:0'] : ['-ss', (n / 60).toFixed(6), '-i', master];
  return execFileSync(
    process.env.PV_FFMPEG || 'ffmpeg',
    [
      '-v',
      'error',
      ...source,
      '-frames:v',
      '1',
      '-vf',
      'scale=640:360:flags=area',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { input, windowsHide: true }
  );
}

async function capture({ n, mode }) {
  const el = (id) => document.getElementById(id);
  const film = el('film'),
    seek = el('seek'),
    sampling = el('sampling');
  const until = async (test) => {
    const end = performance.now() + 180000;
    while (!test()) {
      if (!el('error').hidden) throw Error(el('error').innerText);
      if (performance.now() > end) throw Error('Timed out at frame ' + n);
      await new Promise(requestAnimationFrame);
    }
  };
  if (!el('cover').hidden) {
    await until(() => !el('start').hidden);
    if (mode === 'mobile' && el('sound').hasAttribute('src')) throw Error('Audio was requested before tap');
    el('sound').muted = true;
    el('start').click();
    await until(() => film.renderedFrame > 0 && !el('sound').paused);
    if (mode === 'mobile') {
      await until(() => film.renderedFrame >= 30 && el('sound').currentTime >= 0.5);
      return [film.width, film.height];
    }
  }
  if (mode === 'paused' && el('toggle').ariaLabel === '暂停') el('toggle').click();
  if (mode !== 'paused') {
    sampling.value = mode;
    sampling.dispatchEvent(new Event('change'));
  }
  // Seek suspends the audio clock until the requested frame is displayed.
  seek.value = (n + 0.4) / 60;
  seek.dispatchEvent(new Event('input'));
  seek.dispatchEvent(new Event('change'));
  await until(() => film.renderedFrame === n);
  return [film.width, film.height, film.exposures, film.toDataURL().split(',')[1]];
}

// Exercise the deployed bundle and full timeline with an isolated browser profile.
async function localFilm(step) {
  const el = id => document.getElementById(id);
  const until = async test => {
    const end = performance.now() + 1200000;
    while (!test()) {
      if (el('error') && !el('error').hidden) throw Error(el('error').innerText);
      if (performance.now() > end) throw Error('Timed out: ' + el('detail')?.textContent);
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };
  await until(() => el('plan') && !el('plan').hidden);
  const button = el('render');
  if (step === 'pause') {
    el('quality').value = 'light';
    if (!el('quality').value) throw Error('Chrome with H.264 encoding required');
    el('quality').dispatchEvent(new Event('change'));
    button.click();
    await until(() => document.querySelector('progress').value >= 1);
    el('stop').click();
    await until(() => !el('plan').hidden);
    if (!button.textContent.includes('继续渲染') || el('note').innerText.includes('0:00'))
      throw Error('Missing checkpoint');
    return el('note').innerText;
  }
  if (step === 'resume') {
    if (!button.textContent.includes('继续渲染')) throw Error('Lost progress after reload');
    button.click();
    await until(() => !el('plan').hidden);
    if (!button.textContent.includes('开始观看')) throw Error('Film incomplete');
    return el('note').innerText;
  }
  if (!button.textContent.includes('开始观看')) throw Error('Missing local copy');
  const movie = el('movie');
  movie.muted = true;
  button.click();
  await until(() => movie.currentTime > 0 && !movie.paused);
  if (el('deck').hidden || !customElements.get('media-control-bar')) throw Error('Missing player controls');
  for (const id of ['save', 'download']) {
    const link = el(id);
    if (link.hidden || link.href !== movie.src || link.download !== 'GARDEN-540p30.mp4') {
      throw Error('Download should reuse the local film');
    }
  }
  movie.pause();
  const rate = document.querySelector('media-playback-rate-button');
  rate.click();
  await until(() => movie.playbackRate !== 1);
  document.querySelector('media-seek-forward-button').click();
  await until(() => movie.currentTime >= 10);
  for (const t of [310, movie.duration - 0.2, 6, 499]) {
    movie.currentTime = t;
    await until(() => !movie.seeking && movie.readyState >= 2 && Math.abs(movie.currentTime - t) < 0.05);
  }
  return [movie.duration, movie.videoWidth, movie.videoHeight];
}

const frames = new Set([485, 5928, 8340, 14820]);
if (process.argv.includes('--all')) {
  for (const scene of scenes) frames.add(Math.round(((scene.t0 + scene.t1) / 2 - start) * 60));
}
const cases = [[484, 'auto'], [486, 'fast'], ...[...frames].sort((a, b) => a - b).map((n) => [n, 'paused'])];
let browser;
try {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  // This CDP driver clicks via JavaScript, outside a trusted user gesture.
  process.env.PV_ARGS =
    (process.env.PV_ARGS || (process.platform === 'win32' ? '--use-angle=d3d11' : '--use-angle=gl')) +
    ' --autoplay-policy=no-user-gesture-required' + (mobile ? ' --user-agent=iPhone' : '');
  browser = await openPage('http://127.0.0.1:' + server.address().port + '/index.html' + (local ? '' : '?live=1'));
  if (local) {
    for (const step of ['pause', 'resume']) {
      console.log(await browser.evaluate(localFilm, step));
      replay = step === 'resume';
      await browser.evaluate(() => {
        window.PV_READY = false;
        setTimeout(() => location.reload(), 50);
      });
      const end = Date.now() + 30000;
      while (Date.now() < end) {
        await new Promise(resolve => setTimeout(resolve, 150));
        if (await browser.evaluate(() => window.PV_READY).catch(() => false)) break;
      }
    }
    const [seconds, w, h] = await browser.evaluate(localFilm, 'replay');
    assert.deepEqual([w, h], [960, 540]);
    assert(Math.abs(seconds - duration) < 0.05);
    assert.deepEqual(unexpected, []);
    console.log('Local MP4 reload and seeks passed:', seconds, 'seconds');
  } else if (mobile) {
    assert.deepEqual(await browser.evaluate(capture, { n: 30, mode: 'mobile' }), [1280, 720]);
    console.log('Mobile startup passed without pre-tap canplay');
  } else for (const [n, mode] of cases) {
    const [w, h, samples, png] = await browser.evaluate(capture, { n, mode });
    assert.deepEqual([w, h], [1920, 1080]);
    if (mode === 'fast') assert.equal(samples, 1);
    if (mode === 'paused') assert(samples >= 10, 'Missing full-quality pause at ' + n);
    const ref = rgb(n),
      web = rgb(n, Buffer.from(png, 'base64'));
    assert.equal(ref.length, 640 * 360 * 3);
    assert.equal(web.length, ref.length);
    const error = ref.reduce((sum, v, i) => sum + Math.abs(v - web[i]), 0) / ref.length;
    console.log(mode, 'frame', n, 'exposures', samples, 'RGB MAE', error.toFixed(2));
    assert(error < 10, 'Check the master and the player at frame ' + n);
  }
} finally {
  await browser?.close();
  server.close();
}
