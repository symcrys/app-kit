// The basics (language, light and dark, page helpers, formats, tooltips, phone, types) are usable without the
// learning part: a repository that only wants them gets no quiz, notes or help page with them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';

export const BASICS = ['format', 'help', 'language', 'page', 'phone', 'theme', 'types'];
export const LEARNING = ['help-page', 'help-shared', 'notes-core', 'quiz-core', 'quiz-page', 'walkthrough'];
const js = new URL('../js/', import.meta.url);

/** Every module that a source file names in an import or export, static or dynamic. */
const imported = (source: string) => ts.preProcessFile(source, true, true).importedFiles.map((f) => f.fileName);

test('imports are found in every form, also behind a comment sign in a string', () => {
  const source = `const a = 'image/*';\nimport x from './x.ts';\nexport * from './y.ts';\nawait import('./z.ts'); /* import './not.ts' */`;
  assert.deepEqual(imported(source), ['./x.ts', './y.ts', './z.ts']);
});

test('every module of js/ is either basics or learning', () => {
  const all = readdirSync(js).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
  assert.deepEqual(all, [...BASICS, ...LEARNING].sort());
});

test('basics import only basics', () => {
  for (const name of BASICS) {
    for (const spec of imported(readFileSync(new URL(`${name}.ts`, js), 'utf8'))) {
      const target = /^\.\/([\w-]+)\.ts$/.exec(spec)?.[1];
      assert.ok(target && BASICS.includes(target), `js/${name}.ts imports ${spec}`);
    }
  }
});

test('the styles of all pages import nothing', () => {
  for (const f of ['base.css', 'app.css']) assert.doesNotMatch(readFileSync(new URL(`../css/${f}`, import.meta.url), 'utf8'), /@import/);
});
