# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/); versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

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
