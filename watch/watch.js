import 'media-chrome/dist/lang/zh-CN.js';
import 'media-chrome';
import { Player, duration } from './renderer.js';
import { garden } from './garden.js';
import { prepare } from './prepare.js';

const $ = (id) => document.getElementById(id);
const film = $('film'),
  sound = $('sound'),
  seek = $('seek'),
  screen = $('screen');
const waiting = $('waiting'),
  controls = $('controls'),
  start = $('start'),
  retryPlay = $('resume');
const mobile = matchMedia('(pointer: coarse)').matches || /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.deviceMemory < 4;
let player,
  cachedDraw,
  audioURL,
  playTimer,
  playId = 0,
  failed = false,
  running = false,
  idle,
  waitTimer,
  seeking = false;
const clock = (seconds) => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

function fail(error) {
  if (failed) return;
  failed = true;
  console.error(error);
  clearTimeout(playTimer);
  $('buffering').hidden = retryPlay.hidden = true;
  if ($('deck')) $('deck').hidden = true;
  sound.pause();
  screen.classList.remove('idle');
  controls.hidden = waiting.hidden = $('loading').hidden = start.hidden = true;
  $('cover').hidden = $('error').hidden = false;
  $('error').querySelector('span').textContent = /WebGL2|float targets/.test(error.message)
    ? '需要支持 WebGL 2 浮点渲染的浏览器。请开启硬件加速，或换用新版桌面浏览器。'
    : /context lost|link:|shader:|WebGL/.test(error.message)
      ? '显卡无法完成渲染，请关闭其他占用显存的页面后重试。'
      : '素材加载失败，请检查网络后重试。';
}
$('retry').onclick = () => location.reload();
film.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fail(Error('context lost'));
});

const progress = { programs: 0, textures: 0, audio: 0 };
function report(key, n, total) {
  if (failed) return;
  progress[key] = n / total;
  const assets = (progress.programs + progress.textures) / 2;
  const percent = Math.min(99, Math.floor(100 * (mobile ? assets : (assets + progress.audio) / 2)));
  $('phase').textContent =
    progress.programs < 1
      ? '正在编译着色器'
      : progress.textures < 1
        ? '正在加载纹理'
        : !mobile && progress.audio < 1
          ? '正在加载原声'
          : '正在准备首帧';
  $('percent').value = percent + '%';
  document.querySelector('progress').value = percent;
  if (key === 'programs') progress.programsLabel = n + '/' + total;
  $('detail').textContent =
    '着色器 ' +
    (progress.programsLabel || '…') +
    '　·　纹理 ' +
    Math.floor(100 * progress.textures) +
    '%' +
    (mobile ? '　·　原声随播放加载' : '　·　原声 ' + Math.floor(100 * progress.audio) + '%');
}

// Desktop can preload the entire mix. A phone starts a native media request
// inside the tap instead, without waiting for canplay or decoding a blob URL.
async function loadAudio() {
  const response = await fetch('mix.m4a');
  if (!response.ok) throw Error('Missing mix');
  const chunks = [],
    reader = response.body.getReader();
  const total = Number(response.headers.get('content-length'));
  let bytes = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length;
    if (total) report('audio', bytes, total);
  }
  audioURL = URL.createObjectURL(new Blob(chunks, { type: 'audio/mp4' }));
  report('audio', 1, 1);
}
sound.onloadedmetadata = () => {
  if (Number.isFinite(sound.duration) && Math.abs(duration - sound.duration) > 0.1) fail(Error('Timeline mismatch'));
};

function wake() {
  screen.classList.remove('idle');
  clearTimeout(idle);
  if (running && !seeking && !failed) idle = setTimeout(() => screen.classList.add('idle'), 2200);
}
function volume() {
  const muted = sound.muted || !sound.volume;
  $('volume').value = muted ? 0 : sound.volume;
  $('waves').setAttribute('d', muted ? 'M16 9L22 15M16 15L22 9' : 'M15 8Q19 12 15 16M18 5Q25 12 18 19');
  $('mute').ariaLabel = muted ? '取消静音' : '静音';
}
function update() {
  const t = sound.currentTime;
  if (!seeking) seek.value = t;
  document.querySelector('time').textContent = clock(+seek.value) + ' / ' + clock(Math.round(duration));
}
function setPlaying(next) {
  running = next;
  clearTimeout(playTimer);
  retryPlay.hidden = true;
  $('state').setAttribute('d', next ? 'M5 4H10V20H5ZM14 4H19V20H14Z' : 'M6 3L21 12L6 21Z');
  $('toggle').ariaLabel = next ? '暂停' : '播放';
  wake();
  if (!next) {
    playId++;
    $('buffering').hidden = true;
    sound.pause();
  } else if (!seeking && !busy) resume();
}
function playBlocked(id) {
  if (failed || id !== playId || !running || seeking || sound.ended) return;
  setPlaying(false);
  retryPlay.hidden = false;
}
function resume() {
  const id = ++playId;
  if (!sound.hasAttribute('src')) sound.src = audioURL || 'mix.m4a?v=2';
  if (sound.readyState < 2) $('buffering').hidden = false;
  clearTimeout(playTimer);
  playTimer = setTimeout(() => playBlocked(id), 15000);
  sound.play().catch((e) => {
    if (id === playId && e.name === 'NotSupportedError' && retryNativeAudio()) return;
    if (e.name !== 'AbortError') playBlocked(id);
  });
}
sound.onplaying = () => {
  if (cachedDraw) running = true;
  clearTimeout(playTimer);
  $('buffering').hidden = true;
  player?.begin();
};
sound.onpause = () => {
  if (cachedDraw) running = false;
};
function retryNativeAudio() {
  if (!cachedDraw || !sound.src.startsWith('blob:')) return false;
  URL.revokeObjectURL(sound.src);
  sound.src = 'mix.m4a?v=2';
  if (running) resume();
  return true;
}
sound.onerror = () => {
  if (!retryNativeAudio()) playBlocked(playId);
};
retryPlay.onclick = () => {
  if (sound.error) sound.src = 'mix.m4a?v=2';
  setPlaying(true);
};
let last = -1,
  lastQuality,
  busy = false;
let budget = 4,
  elapsed = 0,
  frames = 0,
  previous = 0;
function samples(now, cut) {
  const mode = $('sampling').value;
  if (!running || mode === 'master') return 'master';
  if (mode === 'fast') return 1;
  // Judge throughput over a window of frames, excluding jumps and asset waits.
  if (cut || last < 0 || !previous || now - previous > 500) {
    elapsed = frames = 0;
  } else {
    elapsed += now - previous;
    frames++;
    if (elapsed >= 500) {
      const ms = elapsed / frames;
      if (ms > 25) budget = Math.max(1, Math.floor(budget * 0.6));
      else if (ms > 20) budget = Math.max(1, budget - 1);
      else if (ms < 17.5) budget = Math.min(mobile ? 3 : 10, budget + 1);
      elapsed = frames = 0;
    }
  }
  previous = now;
  return budget;
}
$('sampling').onchange = () => {
  last = -1;
  $('sampling').blur();
  wake();
};
async function tick() {
  if (failed) return;
  requestAnimationFrame(tick);
  if (seeking || busy || !start.hidden) return;
  const at = sound.currentTime,
    frame = Math.floor(at * 60);
  if (cachedDraw) {
    busy = true;
    try {
      await cachedDraw(at);
      update();
    } catch (e) {
      fail(e);
    } finally {
      busy = false;
    }
    return;
  }
  if (last === frame && (running || lastQuality === 'master')) return;
  const target = player.sceneAt(at);
  if (!player.available.has(target.id)) {
    player.begin();
    clearTimeout(playTimer);
    $('buffering').hidden = true;
    sound.pause();
    waiting.hidden = false;
    const loaded = player.assets.bytes / player.assets.total(target.id);
    waiting.textContent = loaded < 1 ? '正在加载场景 ' + Math.floor(loaded * 100) + '%' : '正在编译此处的着色器…';
    return;
  }
  const cut = target !== player.section;
  busy = true;
  try {
    if (cut) {
      if (!player.next?.ready || player.next.section !== target) sound.pause();
      waitTimer = setTimeout(() => {
        waiting.textContent = '正在准备场景…';
        waiting.hidden = false;
      }, 350);
    }
    const quality = samples(performance.now(), cut);
    const info = await player.frame(at, quality);
    film.renderedFrame = frame;
    film.exposures = info.N;
    lastQuality = quality;
    if (Math.abs(sound.currentTime - at) > 0.5 && sound.paused) return;
    last = frame;
    update();
    if (running && sound.paused && !seeking && !sound.ended) resume();
  } catch (e) {
    fail(e);
  } finally {
    clearTimeout(waitTimer);
    waiting.hidden = true;
    busy = false;
  }
}

function jump(t) {
  sound.pause();
  sound.currentTime = Math.min(duration, Math.max(0, t));
  last = -1;
  update();
  wake();
  if (cachedDraw && running && !sound.ended) resume();
}
function toggle() {
  if (sound.ended) jump(0);
  setPlaying(!running);
}
async function expand() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await screen.requestFullscreen();
  } catch {
    wake();
  }
}
$('expand').hidden = !document.fullscreenEnabled;
$('expand').onclick = expand;
$('toggle').onclick = toggle;
$('mute').onclick = () => {
  if (!sound.volume) {
    sound.volume = 1;
    sound.muted = false;
  } else sound.muted = !sound.muted;
};
$('volume').oninput = (e) => {
  sound.volume = +e.target.value;
  sound.muted = false;
};
sound.onvolumechange = volume;
sound.onended = () => setPlaying(false);
seek.oninput = () => {
  seeking = true;
  sound.pause();
  update();
  wake();
};
seek.onchange = () => {
  seeking = false;
  jump(+seek.value);
};
seek.onpointercancel = () => {
  seeking = false;
  jump(sound.currentTime);
};
screen.onpointermove = wake;
screen.onpointerdown = wake;
film.onclick = toggle;
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) setPlaying(false);
});
document.addEventListener('keydown', (e) => {
  if (failed || e.ctrlKey || e.metaKey || e.altKey || e.target === $('sampling')) return;
  if (!start.hidden && (e.code === 'Space' || e.code === 'Enter')) {
    e.preventDefault();
    start.click();
    return;
  }
  if (controls.hidden) return;
  if (e.code === 'Space') toggle();
  else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') jump(sound.currentTime + (e.code === 'ArrowLeft' ? -5 : 5));
  else if (e.code === 'KeyF') expand();
  else if (e.code === 'KeyM') $('mute').click();
  else return;
  e.preventDefault();
});
function startPlayback() {
  $('cover').hidden = start.hidden = true;
  controls.hidden = !!cachedDraw;
  if (cachedDraw) $('deck').hidden = false;
  setPlaying(true);
  volume();
  update();
  tick();
}
start.onclick = startPlayback;

async function boot() {
  garden($('sky'));
  addEventListener('resize', () => {
    if (!$('cover').hidden) garden($('sky'));
  });
  await new Promise(requestAnimationFrame);
  seek.max = duration;
  const url = new URL(location.href);
  // An edge may serve an older document during rollout. Refresh once.
  if (!$('deck') && url.searchParams.get('shell') !== '4') {
    url.searchParams.set('shell', '4');
    location.replace(url);
    return;
  }
  if ($('deck') && url.searchParams.get('live') !== '1') {
    return prepare(mobile, cached => {
      cachedDraw = cached.draw;
      $('movie').removeAttribute('slot');
      sound.slot = 'media';
      $('deck').prepend(sound);
      $('deck').classList.add('pictures');
      // Probe the local AAC while the play button is visible. WebKit ports
      // that reject blob audio can use the original range-enabled URL.
      sound.preload = 'metadata';
      sound.src = cached.audioURL;
      $('sampling').hidden = true;
      return startPlayback;
    });
  }
  if ($('original')) $('original').hidden = true;
  const width = mobile ? 1280 : 1920;
  if (mobile) budget = 2;
  player = new Player(film, width);
  const ready = player.init(report, mobile);
  if (mobile) await ready;
  else await Promise.all([ready, loadAudio()]);
  if (failed) return;
  $('loading').hidden = true;
  start.hidden = false;
}
boot().catch(fail);
