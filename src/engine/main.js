import { Stage } from './stage.js';
import { SECTIONS } from '../scenes/index.js';

const width = Number(new URLSearchParams(location.search).get('width')) || 1920;
const canvas = document.getElementById('cv');
export const stage = new Stage(canvas, width, (width * 9) / 16);
let current;
let scene;

if (typeof canvas.requestPaint !== 'function' || typeof stage.gl.texElementSubImage2D !== 'function') {
  throw new Error('Chrome with CanvasDrawElement support is required');
}

async function enter(section) {
  stage.clear();
  scene = await section.build(stage);
  scene.id = section.id;
  scene.t0 ??= section.t0;
  await Promise.all([...canvas.querySelectorAll('img')].map((image) => image.decode()));
  await document.fonts.ready;
  await stage.painted();
  stage.fresh = true;
  current = section;
}

async function frame(seconds, quality) {
  const time = seconds + SECTIONS[0].t0;
  const section = SECTIONS.find(({ t0, t1 }) => time >= t0 && time < t1);
  if (!section) throw new RangeError('Time outside the film: ' + seconds);
  if (current !== section) await enter(section);
  const result = await stage.render(scene, time, quality);
  if (result.glError || stage.gl.isContextLost()) throw new Error('WebGL failure in ' + section.id);
  return section.id;
}

async function still({ time, quality }) {
  await frame(time, quality);
  return canvas.toDataURL('image/png').split(',')[1];
}

async function clip({ from, count, fps, quality }) {
  const buffer = new Uint8Array(canvas.width * canvas.height * 4);
  for (let i = 0; i < count; i++) {
    await frame(from + i / fps, quality);
    const response = await fetch('/frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: stage.pixels(buffer),
    });
    if (!response.ok) throw new Error('Frame ' + i + ' failed: ' + response.status);
  }
}

window.PV = { frame, still, clip };
window.PV_READY = true;
