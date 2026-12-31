import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { scenes, duration } from './renderer.js';

const dist = path.join(import.meta.dirname, 'dist');
const read = (file) => readFileSync(path.join(dist, file));
const { programs, packs, usage, through } = JSON.parse(read('stage.json'));
const unique = new Set();
for (const { file, list } of packs) {
  const bytes = read(file);
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  assert.equal(file, 'textures/' + hash + '.bin');
  let offset = 0;
  for (const [name, length, type] of list) {
    assert(!unique.has(name) && length > 0 && type.startsWith('image/'), name);
    unique.add(name);
    if (!name.startsWith('tiles/')) {
      const source = path.resolve(import.meta.dirname, '../src', name);
      assert(readFileSync(source).equals(bytes.subarray(offset, offset + length)), name);
    }
    offset += length;
  }
  assert.equal(bytes.length, offset);
}
let previous = 0;
for (const [i, scene] of scenes.entries()) {
  const { id, t0, t1 } = scene;
  assert(t1 > t0 && (!i || Math.abs(t0 - scenes[i - 1].t1) < 1e-5), 'Unexpected cut at ' + id);
  assert(usage[id].length > 0 && usage[id].every((index) => programs[index]?.length === 2), id);
  assert(through[id] >= Math.max(1, previous) && through[id] <= packs.length, id);
  previous = through[id];
}
assert.equal(previous, packs.length);
const { streams } = JSON.parse(
  execFileSync(
    process.env.PV_FFPROBE || 'ffprobe',
    ['-v', 'error', '-of', 'json', '-show_entries', 'stream=codec_type,codec_name,duration', path.join(dist, 'mix.m4a')],
    { windowsHide: true }
  )
);
assert.deepEqual(
  streams.map((s) => [s.codec_type, s.codec_name]),
  [['audio', 'aac']]
);
assert(Math.abs(Number(streams[0].duration) - duration) < 0.05, 'Audio and scene lengths differ');
console.log(
  scenes.length,
  'scenes,',
  programs.length,
  'programs,',
  unique.size,
  'textures,',
  packs.length,
  'packs,',
  duration.toFixed(3),
  'seconds'
);
