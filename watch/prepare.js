import { duration } from './renderer.js';
import { openStore, presets, profile, readState, renderFilm } from './local-film.js';

const $ = id => document.getElementById(id);
const movie = $('movie'), plan = $('plan'), loading = $('loading'), quality = $('quality');
const render = $('render'), stop = $('stop'), clear = $('clear'), note = $('note');
const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

function offerDownload(state, url) {
  for (const link of [$('save'), $('download')]) {
    link.href = url;
    link.download = 'GARDEN-' + state.width * 9 / 16 + 'p' + state.fps + '.mp4';
    link.onclick = null;
    link.hidden = false;
  }
}

function offerPictures(store, state) {
  let saving = false;
  const status = $('exportStatus');
  async function save(e) {
    e.preventDefault();
    if (saving) return;
    saving = true;
    const trigger = e.currentTarget;
    status.hidden = false;
    status.textContent = '正在准备保存…';
    try {
      const { pictureMovie } = await import('./save-pictures.js');
      const file = await exclusive(() => pictureMovie(store, state, n => {
        status.textContent = '正在合成视频 ' + n + '%';
      }));
      offerDownload(state, URL.createObjectURL(file));
      status.textContent = '视频已生成。如未下载，请再点一次保存。';
      trigger.click();
    } catch (error) {
      console.error(error);
      status.textContent = '保存失败，请检查可用空间后重试。';
    } finally {
      saving = false;
      setTimeout(() => { status.hidden = true; }, 5000);
    }
  }
  for (const link of [$('save'), $('download')]) {
    link.href = '#save';
    link.onclick = save;
    link.hidden = false;
  }
}

function exclusive(task) {
  if (!navigator.locks) return task();
  return navigator.locks.request('garden-film', { ifAvailable: true }, lock => {
    if (!lock) throw Error('Another tab');
    return task();
  });
}

// A second mode for WebKit and other browsers without a usable H.264 encoder.
// Keep only two seconds of compressed pictures and one decoded image in memory.
async function pictures(store, state, canvas) {
  const { width, fps, step, count } = state;
  canvas.width = width;
  canvas.height = width * 9 / 16;
  const ctx = canvas.getContext('2d', { alpha: false });
  const groups = new Map();
  function group(key) {
    if (!groups.has(key)) groups.set(key, store.read(key));
    return groups.get(key);
  }
  let shown = -1;
  async function draw(t) {
    const frame = Math.min(count - 1, Math.floor(t * fps));
    if (shown === frame) return;
    const start = frame - frame % step;
    for (const k of groups.keys()) if (k !== start && k !== start + step) groups.delete(k);
    const data = (await group(start))[frame - start];
    if (start + step < count) group(start + step).catch(() => groups.delete(start + step));
    const url = URL.createObjectURL(new Blob([data], { type: 'image/jpeg' }));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      ctx.drawImage(image, 0, 0);
      shown = frame;
      canvas.renderedFrame = frame;
    } finally { URL.revokeObjectURL(url); }
  }
  await draw(0);
  const audio = new Blob([await store.read('audio')], { type: 'audio/mp4' });
  return { draw, audioURL: URL.createObjectURL(audio) };
}

function message(e) {
  if (e.name === 'QuotaExceededError') return '本机空间不足，请释放空间后继续，或清除缓存改用较低画质。';
  if (e.message === 'Another tab') return '另一页正在渲染。请回到那一页，或关闭后再继续。';
  if (/webgl|float targets|context lost|link:|shader:/i.test(e.message))
    return '显卡未能完成渲染。请关闭其他占用显存的页面后重试。';
  if (/fetch|load|network|texture|mix/i.test(e.message)) return '素材下载中断，请检查网络后继续。';
  if (/encod|packet|codec/i.test(e.message)) return '视频编码失败，请尝试较低画质或换用其他浏览器。';
  return '无法读写本机缓存，请检查浏览器存储权限和剩余空间。';
}

function progress({ phase, n, total, state }) {
  const frame = phase === 'render' ? n : state.frame;
  const percent = Math.min(99, Math.floor(100 * frame / state.count));
  const label = {
    audio: '正在下载原声', programs: '正在编译着色器', textures: '正在加载纹理',
    scene: '正在准备下一幕', hidden: '返回本页后继续', render: '正在渲染全片', mux: '正在合成音画',
  };
  $('phase').textContent = label[phase];
  $('percent').value = percent + '%';
  document.querySelector('progress').value = percent;
  let detail = clock(frame / state.fps) + ' / ' + clock(Math.round(state.seconds));
  if (phase === 'audio') detail = (n / 1e6).toFixed(1) + ' / ' + (total / 1e6).toFixed(1) + ' MB · 请保持页面在前台';
  else if (phase === 'mux') detail = '合成进度 ' + Math.floor(100 * n / state.count) + '%';
  else if (phase === 'scene') detail += ' · 准备中 ' + clock(n) + '，请保持前台';
  else if (phase === 'programs') detail += ' · 着色器 ' + n + '/' + total;
  else if (phase === 'textures') detail += ' · 纹理 ' + Math.floor(100 * n / total) + '%';
  else detail += ' · 请保持页面在前台';
  $('detail').textContent = detail;
}

export async function prepare(mobile, readyPictures) {
  let store, state, choice, controller, wakeLock;
  const title = render.querySelector('span');
  $('options').hidden = false;
  function problem(e) {
    console.error(e);
    loading.hidden = stop.hidden = plan.hidden = true;
    $('error').hidden = false;
    $('error').querySelector('span').textContent = message(e);
    clear.hidden = !store || e.message === 'Another tab';
  }

  async function showPlan() {
    state = await readState(store);
    clear.hidden = !state;
    quality.hidden = !!state;
    if (state?.complete) {
      title.textContent = '开始观看';
      note.textContent = state.label + ' · 全片已保存在本机';
      if (state.config) {
        const blob = await store.read('video');
        if (!blob?.size) throw Error('Missing cached film');
        const url = URL.createObjectURL(blob);
        offerDownload(state, url);
        render.onclick = () => {
          movie.hidden = $('deck').hidden = false;
          $('cover').hidden = true;
          if (!movie.src || movie.error) movie.src = url;
          $('deck').focus({ preventScroll: true });
          movie.play().catch(e => {
            if (e.name === 'AbortError') return;
            movie.hidden = $('deck').hidden = true;
            $('cover').hidden = false;
            note.textContent = '未能播放，请再次点按。若仍失败，可清除缓存重新渲染。';
          });
        };
      } else {
        const cached = await pictures(store, state, $('film'));
        offerPictures(store, state);
        render.onclick = readyPictures(cached);
      }
    } else {
      render.onclick = run;
      if (state) {
        choice = state;
        title.textContent = '继续渲染';
        note.textContent = state.label + ' · 已保存到 ' + clock(state.frame / state.fps);
      } else {
        title.textContent = '渲染全片';
        const options = await Promise.all(presets.map(profile));
        const supported = options.filter(p => p.config);
        if (!supported.length) supported.push(options[0]);
        quality.replaceChildren(...supported.map(p => new Option(p.label, p.id)));
        if (!mobile && supported.some(p => p.id === 'standard')) quality.value = 'standard';
        quality.onchange = () => {
          choice = supported[quality.selectedIndex];
          const size = choice.config ? Math.ceil((choice.bitrate * duration / 8e6 + 20) / 10) * 10 + ' MB' : '1 GB';
          note.textContent = '在本机渲染一次，之后可随意拖动进度。\n首次可能需数分钟，预计占用 ' + size;
        };
        quality.onchange();
      }
    }
    loading.hidden = stop.hidden = true;
    plan.hidden = false;
  }

  async function stayAwake() {
    if (!controller || document.hidden || !navigator.wakeLock) return;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (controller) wakeLock = lock;
      else await lock.release();
    } catch { /* The page can continue without an OS wake lock. */ }
  }
  document.addEventListener('visibilitychange', stayAwake);

  async function run() {
    controller = new AbortController();
    stayAwake();
    plan.hidden = clear.hidden = true;
    loading.hidden = stop.hidden = false;
    stop.textContent = '暂停渲染';
    stop.disabled = false;
    const { signal } = controller;
    try {
      await exclusive(() => renderFilm(store, choice, signal, progress));
    } catch (e) {
      if (!signal.aborted) return problem(e);
    } finally {
      controller = null;
      wakeLock?.release().catch(() => {});
    }
    await showPlan().catch(problem);
  }
  stop.onclick = () => {
    stop.disabled = true;
    stop.textContent = '正在暂停…';
    controller.abort();
  };
  clear.onclick = async () => {
    if (!confirm('清除本机的成片和渲染进度？之后可以重新选择画质。')) return;
    try {
      await exclusive(() => store.reset());
      location.reload();
    } catch (e) { problem(e); }
  };
  try {
    store = await openStore();
    await showPlan();
  } catch (e) { problem(e); }
}
