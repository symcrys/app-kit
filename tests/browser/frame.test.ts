// The frame around the two drawings in the browser (js/frame.ts, css/frame.css): one panel alone, the switch of the
// drawings on a narrow window, full screen, the legend during a drag. Runs like export.test.ts.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { server } from '../../tools/server.ts';

import type { Browser, Page } from 'playwright';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let srv: import('node:http').Server;
let browser: Browser;
let url = '';

before(async () => {
  srv = await server(ROOT);
  url = `http://127.0.0.1:${(srv.address() as import('node:net').AddressInfo).port}/tests/browser/frame.html`;
  const chrome = process.env.CHROMIUM_PATH;
  browser = await chromium.launch(chrome ? { executablePath: chrome } : { channel: 'chromium' });
});
after(async () => { await browser?.close(); srv?.close(); });

async function page(width: number): Promise<{ p: Page; done: () => Promise<void> }> {
  const ctx = await browser.newContext({ viewport: { width, height: 700 } });
  const p = await ctx.newPage();
  const errors: string[] = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  await p.goto(url);
  await p.waitForSelector('body[data-ready]');
  return { p, done: async () => { await ctx.close(); assert.deepEqual(errors, [], 'errors on the page'); } };
}
const calls = (p: Page) => p.evaluate(() => (window as unknown as { calls: string[] }).calls.splice(0));
const pressed = (p: Page, q: string) => p.getAttribute(q, 'aria-pressed');

test('one panel alone: the other one is hidden, a second click shows both', async () => {
  const { p, done } = await page(900);
  await p.click('[data-large="a"]');
  assert.equal(await pressed(p, '[data-large="a"]'), 'true');
  assert.equal(await p.isVisible('.panel.p-b'), false);
  await p.click('[data-large="a"]');
  assert.equal(await pressed(p, '[data-large="a"]'), 'false');
  assert.equal(await p.isVisible('.panel.p-b'), true);
  await p.click('[data-large="b"]');
  assert.equal(await p.isVisible('.panel.p-a'), false);
  assert.deepEqual(await calls(p), ['redraw', 'redraw', 'redraw']);
  await done();
});

test('narrow window: the switch shows one drawing', async () => {
  const { p, done } = await page(390);
  assert.equal(await p.isVisible('.panel.p-b'), false);
  await p.click('.figswitch button[data-fig="b"]');
  assert.equal(await p.getAttribute('body', 'data-fig'), 'b');
  assert.equal(await pressed(p, '.figswitch button[data-fig="b"]'), 'true');
  assert.equal(await pressed(p, '.figswitch button[data-fig="a"]'), 'false');
  assert.equal(await p.isVisible('.panel.p-b'), true);
  assert.equal(await p.isVisible('.panel.p-a'), false);
  await done();
});

test('full screen: entered and left by its buttons and by escape(), with the focus on the other button', async () => {
  const { p, done } = await page(900);
  const full = () => p.evaluate(() => document.body.classList.contains('fullscreen'));
  const escape = () => p.evaluate(() => (window as unknown as { panels: { escape(): boolean } }).panels.escape());
  const focus = () => p.evaluate(() => document.activeElement?.id);
  assert.equal(await escape(), false);
  assert.equal(await p.isVisible('#fullscreen-off'), false);
  await p.click('#fullscreen-on');
  assert.equal(await full(), true);
  assert.equal(await focus(), 'fullscreen-off');
  assert.deepEqual(await calls(p), ['before', 'redraw']);
  await p.click('#fullscreen-off');
  assert.equal(await full(), false);
  assert.equal(await focus(), 'fullscreen-on');
  await p.click('#fullscreen-on');
  assert.equal(await escape(), true);
  assert.equal(await full(), false);
  await done();
});

test('the legend keeps its height while a pointer is down', async () => {
  const { p, done } = await page(900);
  const height = () => p.evaluate(() => (document.getElementById('legend') as HTMLElement).style.height);
  const box = await p.locator('.panel.p-a .image').boundingBox();
  assert.ok(box);
  await p.mouse.move(box.x + 5, box.y + 5);
  await p.mouse.down();
  assert.notEqual(await height(), '');
  await p.mouse.up();
  assert.equal(await height(), '');
  await done();
});
