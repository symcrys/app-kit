# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/); versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.6.0] - 2027-01-02

### Added

- `js/walkthrough.js`: a step can name its starting state (`start`, a link address). The card applies it when the step
  opens and again before the action; `resume()` applies it when the card comes back into view (on a resolved step with a
  switch, the result). With `compare`, two
  short names, a switch between start and result follows the action. `checkWalkthroughs` checks both.

### Fixed

- “Next” to a step that is already resolved shows its result, as “Back” does; the text no longer describes a picture
  that is not there.

### Changed

- The button “Show before / Show after” is gone: it compared with whatever the app showed at the moment of the action.
  A step without `start` and `compare` offers no comparison. Apps that style or test `data-comparison` use
  `.walkthrough-compare` and `data-compare`.

## [0.5.0] - 2027-01-01

### Added

- `css/frame.css` and `js/frame.js`: the frame around the drawings of the app view, taken over from the plane groups
  app without a change of its look or behaviour: the workspace with the drawings and the column beside it, one panel
  alone, the switch of the drawings on a narrow window, full screen, the two columns of a phone held sideways and the
  legend that keeps its height during a drag (`setUpPanels`, `setLarge`, `largePanel`, `showPanel`). Import the styles
  after `css/menus.css`; the markup is described in the head of `js/frame.js`. An app that takes them over removes its
  own copy of these rules and listeners.

## [0.4.0] - 2026-12-31

### Added

- `css/menus.css` and `js/menus.js`: the menus of the app view and its toolbar line, taken over from the plane groups
  app without a change of its look or behaviour: menus that close each other, sheets on narrow windows and phones,
  “☰ Menu” of the header, the mode menu and the place of “Reset”, switches and split switches, the choice of a group,
  and a button that asks before it acts (`setUpMenus`, `setUpPlacement`, `keepDrawingInSight`, `openUnasked`,
  `closeMenus`, `plainSectionHeads`, `confirmTwice`). Import the styles after `css/header.css`; the markup is described in the heads
  of the two files. An app that takes them over removes its own copy, including its `.card` rule, which `menus.css`
  now holds: every card then has its look (card background, radius 12, padding 8 × 12), not the one of `app.css`.

## [0.3.0] - 2026-12-31

### Added

- `css/header.css`: the header of the app view (name, areas, modes, menus, link to the portal) and how it wraps on
  narrow windows, touch, phones and phones held sideways, taken over from the plane groups app without a change of
  its look. Import it after `css/app.css` and before the app's own styles; the markup is described in its head. An
  app that takes it over removes its own copy of these rules. The file also sets `--card`, `--ctl`, `--ctl-ink` and
  `--header`.

## [0.2.0] - 2026-12-30

### Added

- A link back to the portal: `js/portal.ts` (`initPortalLink`), the class `.portal-link` in `css/base.css` and the
  sign of symcrys in `icons/`. An app adds `<a class="portal-link" data-portal-link href="https://symcrys.org/"></a>`
  at the right end of each header (where exactly: head of `js/portal.ts`) and calls `initPortalLink()` after
  `initLanguage()`.
- The shared help text on the family of apps names the link.

## [0.1.0] - 2026-12-30

First version, taken over from `packages/shared/` of the plane groups app 2.0.0.

### Changed (for an app that used `packages/shared/`)

- The package is `@symcrys/app-kit`, with JavaScript and types: import `…/js/page.js` instead of
  `…/js/page.ts`.
- The tools are commands: `app-kit-server`, `app-kit-contrast`, `app-kit-help-images`. Their default
  folders are relative to the working folder.
- `js/version` (`COMMON_VERSION`) is gone; the version is that of the package.

### Added

- Help data: `ready`, an element that only exists once the app has drawn; the images tool waits for it.

### Fixed

- The images tool no longer deletes an image that it could not renew.
