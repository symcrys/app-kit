// The package as an app gets it: packed, installed into an empty folder, then imported by Node, type checked and its
// commands started. Needs the dependencies of this repository (npm ci); installs nothing from the network.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
let dir = '';
let installed = '';

before(() => {
  dir = mkdtempSync(join(tmpdir(), 'app-kit-'));
  execFileSync('npm', ['pack', '--pack-destination', dir], { cwd: ROOT, stdio: 'ignore' });
  const tarball = readdirSync(dir).find((f) => f.endsWith('.tgz')) as string;
  // unpacked by hand instead of npm install: no network, and the package has no dependencies
  execFileSync('tar', ['-xzf', tarball], { cwd: dir });
  installed = join(dir, 'node_modules', '@symcrys', 'app-kit');
  mkdirSync(join(dir, 'node_modules', '@symcrys'), { recursive: true });
  cpSync(join(dir, 'package'), installed, { recursive: true });
  writeFileSync(join(dir, 'package.json'), '{ "private": true, "type": "module" }\n');
});
after(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

const node = (code: string) => spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: dir, encoding: 'utf8' });
const names = (folder: string) => readdirSync(join(ROOT, folder)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));

test('the package holds JavaScript, types, styles and fonts, no TypeScript sources and no tests', () => {
  for (const f of ['dist/js/page.js', 'dist/js/page.d.ts', 'css/base.css', 'fonts/fonts.css', 'tools/eslint-base.mjs', 'LICENSE', 'README.md']) {
    assert.ok(existsSync(join(installed, f)), f);
  }
  for (const f of ['js', 'tests', 'tools/server.ts', '.github']) assert.ok(!existsSync(join(installed, f)), f);
});

test('Node imports every module and tool', () => {
  const specs = [...names('js').map((n) => `js/${n}`), ...names('tools').map((n) => `tools/${n}`)];
  const r = node(specs.map((s) => `await import('@symcrys/app-kit/${s}.js');`).join('\n'));
  assert.equal(r.status, 0, r.stderr);
});

test('types reach the app: a wrong call is an error, a right one is not', () => {
  symlinkSync(join(ROOT, 'node_modules', '@types'), join(dir, 'node_modules', '@types'), 'dir');
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { noEmit: true, strict: true, target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], types: ['node'], skipLibCheck: false },
    include: ['app.ts'],
  }));
  const tsc = () => spawnSync(process.execPath, [join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc'), '-p', '.'], { cwd: dir, encoding: 'utf8' });
  const imports = [...names('js').map((n) => `js/${n}`), ...names('tools').filter((n) => n !== 'notes-pdf' && n !== 'check-tooltips' && n !== 'help-images').map((n) => `tools/${n}`)]
    .map((s, i) => `import type * as m${i} from '@symcrys/app-kit/${s}.js';`).join('\n');
  writeFileSync(join(dir, 'app.ts'), `${imports}\nimport { t } from '@symcrys/app-kit/js/language.js';\nimport type { Question } from '@symcrys/app-kit/js/quiz-core.js';\nexport const a: string = t('a', 'b');\nexport type Q = Question['level'];\n`);
  const good = tsc();
  assert.equal(good.status, 0, good.stdout);
  writeFileSync(join(dir, 'app.ts'), "import type { Question } from '@symcrys/app-kit/js/quiz-core.js';\nexport const level: Question['level'] = 'seven';\n");
  const bad = tsc();
  assert.notEqual(bad.status, 0, 'a wrong type has to be an error (not silently any)');
  assert.match(bad.stdout, /TS2322/);
});

test('the commands start when called through a link, as npm installs them', async () => {
  const bin = join(dir, 'server-link');
  symlinkSync(join(installed, 'dist', 'tools', 'server.js'), bin);
  const { spawn } = await import('node:child_process');
  const child = spawn(process.execPath, [bin, dir, '0'], { cwd: dir });
  const line = await new Promise<string>((ok, fail) => {
    child.stdout.once('data', (d) => ok(String(d)));
    child.once('exit', (code) => fail(new Error(`ended with ${code} without output`)));
  });
  child.kill();
  assert.match(line, /http:\/\/127\.0\.0\.1:\d+\//);
});
