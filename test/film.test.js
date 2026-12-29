import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { SECTIONS } from '../src/scenes/index.js';
import { HITS, since, when } from '../src/scenes/union.js';
import { flower } from '../src/scenes/union_him.js';
import { PAUSE, film } from '../src/engine/pause.js';
import { duration, options, timeline } from '../bin/options.js';

test('the film runs continuously from the cold open through the credits', () => {
  assert.equal(SECTIONS.length, 47);
  assert.equal(new Set(SECTIONS.map((s) => s.id)).size, SECTIONS.length);
  assert.equal(timeline[0].from, 0);
  assert.equal(timeline[0].id, 'o0');
  assert.equal(timeline.at(-1).id, 'names');
  assert.equal(duration, 625.511);
  for (const [i, s] of SECTIONS.entries()) {
    assert.equal(typeof s.build, 'function', s.id);
    assert.ok(s.t0 < s.t1, s.id);
    if (i) assert.ok(Math.abs(SECTIONS[i - 1].t1 - s.t0) < 1e-9, s.id);
  }
});

test('the pause shifts song time by exactly 24 seconds', () => {
  assert.equal(film(PAUSE.at - 1), PAUSE.at - 1);
  assert.equal(film(PAUSE.at), PAUSE.at + 24);
  assert.equal(film(PAUSE.at + 1), PAUSE.at + 25);
});

test('each hit resolves to an existing face at the frame boundary', () => {
  for (const { z } of HITS) {
    const t = when(z);
    for (const s of [since(t), z - 1e-9, z, z + 1e-9]) {
      const face = flower(s, t);
      assert.ok(existsSync(new URL('../src/assets/sprites/Battle/' + face.n + '.png', import.meta.url)), face.n);
    }
  }
});

test('frame and clip settings use the film clock', () => {
  assert.equal(options(['still', '--time', '0']).time, 0);
  assert.equal(options(['clip', '--from', '83', '--to', '85', '--fps', '24']).count, 48);
  assert.equal(options(['clip', '--to', String(duration)]).count, 37531);
  assert.throws(() => options(['still', '--time', String(duration)]));
  assert.throws(() => options(['clip', '--from', '90', '--to', '89']));
  assert.throws(() => options(['clip', '--width', '850']));
  assert.throws(() => options(['clip', '--fps', '0']));
  assert.throws(() => options(['still', '--time', 'NaN']));
});
