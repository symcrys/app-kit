# Verifying a change

Run before a pull request is handed over, and report the result in the pull request. After a failure,
re-run what failed.

## 1. Checks

`npm run typecheck`, `npm run lint`, `npm test`, `npm run test:package`, `npm run test:browser`.

## 2. Try it in an app

A change of behaviour, styles or tools is tried in an app that uses the package: pack it
(`npm pack`), install the file into the app (`npm install ../app-kit/symcrys-app-kit-<version>.tgz`,
not committed), then run the app's checks and use what the change touches:

- English and German, light and dark, tablet and phone width, with the keyboard, offline;
- the browser console stays free of errors.

A change that should not show in an app is checked by comparing the app's build before and after.

## 3. Report

What was run, with the result; what was tried, with screenshots where the look changed; what was not
checked (for example real devices).
