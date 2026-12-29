import assert from 'node:assert/strict';
import test from 'node:test';
import { openPage } from '../bin/chrome.js';
import { timeline } from '../bin/options.js';
import { serve } from '../bin/server.js';

test('render one frame from every scene', { timeout: 900000 }, async (t) => {
  const server = await serve(384);
  t.after(() => server.close());
  const page = await openPage(server.url);
  t.after(() => page.close());

  await page.evaluate(() => performance.setResourceTimingBufferSize(5000));
  for (const { id, from, to } of timeline) {
    await t.test(id, async () => {
      const actual = await page.evaluate((seconds) => PV.frame(seconds, { min: 4, max: 4, step: 8 }), (from + to) / 2);
      assert.equal(actual, id);
    });
  }

  const missing = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .filter((entry) => entry.responseStatus >= 400)
      .map((entry) => new URL(entry.name).pathname),
  );
  assert.deepEqual(missing, []);
});
