# app-kit

The shared code of the symcrys apps: page basics, help, quiz, notes, styles, fonts and tools. The npm
package is `@symcrys/app-kit`; an app pins one version.

Published on [npm](https://www.npmjs.com/package/@symcrys/app-kit). In development: names, styles and
storage keys can still change between minor versions.

## What it holds

| Part | Modules | For |
|---|---|---|
| Basics | `js/language`, `js/theme`, `js/page`, `js/format`, `js/frame`, `js/help`, `js/menus`, `js/phone`, `js/portal`, `js/types`; `css/base.css`, `css/app.css`, `css/header.css`, `css/menus.css`, `css/frame.css`; `fonts/`, `icons/` | any repository that wants the look and behaviour of the family |
| Learning | `js/quiz-core`, `js/quiz-page`, `js/notes-core`, `js/walkthrough`, `js/help-page`, `js/help-shared`; `css/quiz.css`, `css/notes.css`, `css/help.css` | the learning apps |
| Tools | `tools/server`, `tools/contrast`, `tools/help-images`, `tools/notes-pdf`, `tools/moodle`, `tools/check-header`, `tools/check-tooltips`, `tools/eslint-base.mjs` | building and checking an app |

The basics import nothing of the learning part (`tests/basics.test.ts`). What each module does is at
the head of its file.

## Use

```sh
npm install --save-exact @symcrys/app-kit
```

```ts
import { t } from '@symcrys/app-kit/js/language.js';
import { initQuiz } from '@symcrys/app-kit/js/quiz-page.js';
import '@symcrys/app-kit/fonts/fonts.css';
import '@symcrys/app-kit/css/base.css';
```

The package holds JavaScript with types; styles and fonts are used as they are. It has no runtime
dependencies.

What an app provides:

- `<html data-app="…">`: the prefix of the entries in browser storage (language, light or dark).
- A bundler that resolves package imports and CSS, such as Vite.
- For the tools: Playwright (`help-images`, `contrast`, `notes-pdf`); for the lint rules: ESLint,
  `@eslint/js`, `globals`, `typescript-eslint`. All are optional peer dependencies.

Commands, in the folder of the app after its build:

| Command | What |
|---|---|
| `app-kit-server [folder] [port]` | serves a folder as the web host does |
| `app-kit-contrast [folder] [page …]` | measures contrasts of the built pages (WCAG 2.2); the folder is absolute or starts with `.` (default `./dist`) |
| `app-kit-help-images [--lang de]` | takes the images of the help page from `dist/`; writes them to `public/help/` and removes other `.png` files there; reads `src/help-data.ts`, so it needs a Node that runs TypeScript |

## Development

```sh
npm ci
npm test               # unit tests
npm run test:package   # packs, installs into an empty app, checks exports, types and commands
npm run test:browser   # needs Chromium: npx playwright install chromium
npm run typecheck
npm run lint
```

Rules: [`AGENTS.md`](AGENTS.md). Changes: [`CHANGELOG.md`](CHANGELOG.md).

## Releases

[Semantic Versioning](https://semver.org/). Before 1.0.0 a change that breaks an app raises the minor
version. A release PR raises the version in `package.json` (then `npm install`) and dates its entry in
the changelog. Publishing to npm happens only on the maintainer's OK; the first version is published by
hand.

## Origin and licence

Taken over from `packages/shared/` of [symcrys/plane-groups](https://github.com/symcrys/plane-groups)
with its history; it goes back to
[crystallography-common](https://github.com/manganite/crystallography-common), which the older apps
keep using.

MIT ([`LICENSE`](LICENSE)). The fonts in `fonts/` are under the SIL Open Font License 1.1 (licence
texts there).
