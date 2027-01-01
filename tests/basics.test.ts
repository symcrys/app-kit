// The basics (language, light and dark, page helpers, formats, tooltips, phone, types) are usable without the
// learning part: a repository that only wants them gets no quiz, notes or help page with them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import ts from 'typescript';

export const BASICS = ['format', 'frame', 'help', 'language', 'menus', 'page', 'phone', 'portal', 'theme', 'types'];
export const LEARNING = ['help-page', 'help-shared', 'notes-core', 'quiz-core', 'quiz-page', 'walkthrough'];
const js = new URL('../js/', import.meta.url);

/** Every module that a source file names in an import or export, static or dynamic. */
function imported(source: string): string[] {
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    const spec = ts.isImportDeclaration(node) || ts.isExportDeclaration(node) ? node.moduleSpecifier
      : ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword ? node.arguments[0]
      : ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) ? node.argument.literal : undefined;
    // a computed address cannot be checked: listed as it is written, so that the test fails
    if (spec) found.push(ts.isStringLiteralLike(spec) ? spec.text : spec.getText());
    ts.forEachChild(node, visit);
  };
  visit(ts.createSourceFile('module.ts', source, ts.ScriptTarget.Latest, true));
  return found;
}

test('imports are found in every form, also behind a comment sign in a string', () => {
  const source = `const a = 'image/*', b = /\\/*/g;
import x from './a.ts';
export * from './b.ts';
export * as c from './c.ts';
export type * as D from './d.ts';
let e: import('./e.ts').E;
await import('./f.ts'); /* import './not.ts' */`;
  assert.deepEqual(imported(source), ['./a.ts', './b.ts', './c.ts', './d.ts', './e.ts', './f.ts']);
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
