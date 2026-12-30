// The link back to the portal (js/portal.ts), with a small imitation of the page. The tests run with the German language.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const link = { href: '', title: '', hidden: false, attributes: {} as Record<string, string>, setAttribute(n: string, v: string) { this.attributes[n] = v; } };
const listeners: Record<string, () => void> = {};
const device = { onLine: true };
Object.defineProperty(globalThis, 'navigator', { value: device, configurable: true });
Object.assign(globalThis, {
  document: { querySelectorAll: (s: string) => (s === 'a[data-portal-link]' ? [link] : []) },
  addEventListener: (name: string, run: () => void) => { listeners[name] = run; },
});

const { initPortalLink, portalAddress } = await import('../js/portal.ts');

test('the portal opens in the language of the page', () => {
  assert.equal(portalAddress('en'), 'https://symcrys.org/?lang=en');
  assert.equal(portalAddress(), 'https://symcrys.org/?lang=de');
});

test('the link gets address and name and is hidden while offline', () => {
  initPortalLink();
  assert.equal(link.href, 'https://symcrys.org/?lang=de');
  assert.equal(link.title, 'Alle Apps und Lehrmaterialien auf symcrys.org');
  assert.equal(link.attributes['aria-label'], link.title);
  assert.equal(link.hidden, false);
  device.onLine = false;
  listeners.offline();
  assert.equal(link.hidden, true);
  device.onLine = true;
  listeners.online();
  assert.equal(link.hidden, false);
});
