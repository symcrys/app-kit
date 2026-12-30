// Rules that the texts and pages of the shared code keep, so that no app has to guard them for this package.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
// Word boundaries Unicode-capable: \b does not see “Ü” as a word character.
const REFERENCE = /Vorlesung|(?<![\p{L}\p{N}_])Übungen(?![\p{L}\p{N}_])|(?<![\p{L}\p{N}_])Folien? \d/u;

test('the search pattern recognises references to a lecture, also with an umlaut at the start of the word', () => {
  for (const s of ['siehe Vorlesung', 'Übungen', 'siehe Übungen, Blatt 3', '(Übungen)', 'Folie 12', 'Folien 3–5']) assert.match(s, REFERENCE, s);
  for (const s of ['Übungsblatt', 'Bild für Folien kopieren', 'Kopierfolie 2']) assert.doesNotMatch(s, REFERENCE, s);
});

test('no references to lecture, exercises or slides', () => {
  const hits: string[] = [];
  for (const f of readdirSync(new URL('../js/', import.meta.url)).filter((n) => n.endsWith('.ts'))) {
    read(`js/${f}`).split('\n').forEach((line, i) => {
      if (REFERENCE.test(line)) hits.push(`js/${f}:${i + 1}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('quiz page: links into the notes and into the app open a new tab', () => {
  const links = [...read('js/quiz-page.ts').matchAll(/<a [^>]*?href="\$\{(?:notes|app)\}[^>]*>/g)].map((m) => m[0]);
  assert.ok(links.length >= 6, `${links.length} links`);
  for (const a of links) assert.match(a, /target="_blank" rel="noopener"/, a);
});

test('quiz page: ?draft in the address turns the unreviewed questions on', () => {
  assert.match(read('js/quiz-page.ts'), /let showDrafts = START\.has\('draft'\);/);
});

test('the notes as PDF have an outline', () => {
  assert.match(read('tools/notes-pdf.ts'), /outline: true/);
});
