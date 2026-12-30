// The images tool of the help page (tools/help-images.ts) in the browser: it waits for an app that draws late
// (`ready`), deletes only images that are no longer needed, and keeps an image that it cannot renew.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { makeHelpImages } from '../../tools/help-images.ts';

import type { HelpData } from '../../js/help-page.ts';

/** An app that shows its data later than the tool waits for a single element (5 s), as with a slow core. */
const APP = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Test app</title><div class="card" id="info"></div>
<script>setTimeout(() => { document.getElementById('info').innerHTML = '<p>Key data</p>'; }, 6500);</script></html>`;

const data = (showIt: string, ready?: string): HelpData => ({
  modes: [{ id: 'a', name: 'A', hash: '#m=a' }], firstStepsList: [], experiments: [], ready,
  guides: [{ id: 'probe', title: 'Probe', steps: [{ question: 'Key data', showIt }] }],
});

test('help images: waits for the app, deletes only surplus images, keeps what it cannot renew', { timeout: 120000 }, async () => {
  const root = mkdtempSync(join(tmpdir(), 'help-images-'));
  try {
    writeFileSync(join(root, 'index.html'), APP);
    mkdirSync(join(root, 'help'));
    const surplus = join(root, 'help', 'old.png'), image = join(root, 'help', 'probe-1.png');
    writeFileSync(surplus, 'no longer needed');
    const good = await makeHelpImages({ root, data: data('#info > *', '#info *') });
    assert.deepEqual(good, { files: ['probe-1.png'], error: [] });
    assert.equal(existsSync(surplus), false, 'the surplus image is deleted');
    const before = readFileSync(image);
    const bad = await makeHelpImages({ root, data: data('#not-there', '#info *') });
    assert.deepEqual(bad.files, []);
    assert.match(bad.error.join(), /no element #not-there .*existing image probe-1\.png not renewed/);
    assert.deepEqual(readFileSync(image), before, 'the existing image stays');
    // without `ready` the data is not there yet (the counter-check)
    const early = await makeHelpImages({ root, data: { ...data('#info > *'), ready: undefined } });
    assert.match(early.error.join(), /no element #info > \*/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
