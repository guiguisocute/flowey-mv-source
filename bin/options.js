import { parseArgs } from 'node:util';
import { SECTIONS } from '../src/scenes/index.js';

const start = SECTIONS[0].t0;
export const timeline = SECTIONS.map(({ id, name, t0, t1 }) => ({
  id,
  name,
  from: t0 - start,
  to: t1 - start,
}));
export const duration = Number(timeline.at(-1).to.toFixed(6));

export function options([command, ...args]) {
  if (!['still', 'clip', 'scenes'].includes(command)) {
    throw new Error('Use npm run still, npm run clip or npm run scenes');
  }
  const flags =
    command === 'scenes'
      ? []
      : ['width', 'samples', ...(command === 'still' ? ['time'] : ['from', 'to', 'fps', 'audio'])];
  const { values } = parseArgs({ args, options: Object.fromEntries(flags.map((k) => [k, { type: 'string' }])) });
  if (command === 'scenes') return { command };

  function number(key, fallback, min, max, step) {
    const value = values[key] ?? fallback;
    const n = Number(value);
    if (!String(value).trim() || !Number.isFinite(n) || n < min || n > max || (step && n % step !== 0)) {
      throw new Error('Invalid --' + key + '. Expected ' + min + ' to ' + max + (step ? ' in steps of ' + step : ''));
    }
    return n;
  }

  const width = number('width', 1280, 256, 7680, 32);
  const max = number('samples', command === 'still' ? 48 : 40, 4, 128, 1);
  const quality = command === 'still' ? { max, min: 12, step: 3 } : { max, min: 10, step: 4 };
  if (command === 'still') {
    const time = number('time', 364.602, 0, duration);
    if (time >= duration) throw new Error('The last frame precedes ' + duration + ' seconds');
    return { command, width, quality, time };
  }

  const from = number('from', 0, 0, duration);
  const to = number('to', Math.min(from + 1, duration), 0, duration);
  const fps = number('fps', 60, 1, 120, 1);
  const count = Math.round((to - from) * fps);
  if (count < 1) throw new Error('The clip must contain at least one frame');
  return { command, width, quality, from, to, fps, count, audio: values.audio };
}
