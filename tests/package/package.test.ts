// The package as an app gets it: packed, installed into an empty folder, then imported by Node, type checked and its
// commands started. Needs the dependencies of this repository (npm ci); installs nothing from the network.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
  writeFileSync(join(dir, 'package.json'), '{ "private": true, "type": "module" }\n');
  // offline and with an empty cache: the package has no dependencies, and optional peers are not installed
  execFileSync('npm', ['install', '--offline', '--cache', join(dir, 'cache'), '--no-audit', '--no-fund', `./${tarball}`], { cwd: dir, stdio: 'ignore' });
  installed = join(dir, 'node_modules', '@symcrys', 'app-kit');
});
after(() => { if (dir) rmSync(dir, { recursive: true, force: true }); });

const node = (code: string) => spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: dir, encoding: 'utf8' });
const names = (folder: string) => readdirSync(join(ROOT, folder)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));

test('the package holds JavaScript, types, styles and fonts, no TypeScript sources and no tests', () => {
  for (const f of ['dist/js/page.js', 'dist/js/page.d.ts', 'css/base.css', 'fonts/fonts.css', 'icons/symcrys.svg', 'tools/eslint-base.mjs', 'LICENSE', 'README.md']) {
    assert.ok(existsSync(join(installed, f)), f);
  }
  for (const f of ['js', 'tests', 'tools/server.ts', '.github']) assert.ok(!existsSync(join(installed, f)), f);
});

// used by the tools among each other, no export
const INTERNAL = 'started-directly';
const tools = () => names('tools').filter((n) => n !== INTERNAL);

test('styles, fonts, icons and the lint rules are exported', () => {
  const specs = [...readdirSync(join(ROOT, 'css')).map((f) => `css/${f}`), ...readdirSync(join(ROOT, 'fonts')).map((f) => `fonts/${f}`), ...readdirSync(join(ROOT, 'icons')).map((f) => `icons/${f}`), 'tools/eslint-base.mjs', 'package.json'];
  const r = node(`import { existsSync } from 'node:fs';\nimport { fileURLToPath } from 'node:url';
for (const s of ${JSON.stringify(specs)}) if (!existsSync(fileURLToPath(import.meta.resolve('@symcrys/app-kit/' + s)))) throw new Error(s);`);
  assert.equal(r.status, 0, r.stderr);
});

test('Node imports every module and tool, and no internal one', () => {
  const internal = node(`await import('@symcrys/app-kit/tools/${INTERNAL}.js');`);
  assert.match(internal.stderr, /ERR_PACKAGE_PATH_NOT_EXPORTED/);
  const specs = [...names('js').map((n) => `js/${n}`), ...tools().map((n) => `tools/${n}`)];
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
  const imports = [...names('js').map((n) => `js/${n}`), ...tools().filter((n) => n !== 'notes-pdf' && n !== 'check-tooltips' && n !== 'help-images').map((n) => `tools/${n}`)]
    .map((s, i) => `import type * as m${i} from '@symcrys/app-kit/${s}.js';`).join('\n');
  writeFileSync(join(dir, 'app.ts'), `${imports}\nimport { t } from '@symcrys/app-kit/js/language.js';\nimport type { Question } from '@symcrys/app-kit/js/quiz-core.js';\nexport const a: string = t('a', 'b');\nexport type Q = Question['level'];\n`);
  const good = tsc();
  assert.equal(good.status, 0, good.stdout);
  writeFileSync(join(dir, 'app.ts'), "import type { Question } from '@symcrys/app-kit/js/quiz-core.js';\nexport const level: Question['level'] = 'seven';\n");
  const bad = tsc();
  assert.notEqual(bad.status, 0, 'a wrong type has to be an error (not silently any)');
  assert.match(bad.stdout, /TS2322/);
});

// as npm installs them: a link in node_modules/.bin, started by its shebang
const command = (name: string) => join(dir, 'node_modules', '.bin', `app-kit-${name}`);

test('command app-kit-server serves a folder', async () => {
  const child = spawn(command('server'), [dir, '0'], { cwd: dir });
  const line = await new Promise<string>((ok, fail) => {
    child.stdout.once('data', (d) => ok(String(d)));
    child.once('error', fail);
    child.once('exit', (code) => fail(new Error(`ended with ${code} without output`)));
  });
  child.kill();
  assert.match(line, /http:\/\/127\.0\.0\.1:\d+\//);
});

test('command app-kit-contrast ends with 2 where there is no built page', () => {
  const r = spawnSync(command('contrast'), [], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 2, `${r.error ?? ''}${r.stderr}`);
});

test('command app-kit-help-images looks for the help data of the app', () => {
  const r = spawnSync(command('help-images'), [], { cwd: dir, encoding: 'utf8' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /help-data\.ts/);
});
