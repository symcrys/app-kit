# Security

Only the latest version is supported.

## Reporting a vulnerability

Please do **not** open a public issue. Open a private report under
**Security → Report a vulnerability**
([how this works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)).
Helpful are the affected version and the steps that show the problem.

## What the package assumes

- It runs in static web pages: no server code, no account, no data sent anywhere.
- Nothing is loaded from third parties: no fonts, scripts or analytics.
- Values from the address and from storage are untrusted: they are checked before use. Texts that the
  app provides to help, quiz and walkthroughs are trusted HTML of the app and must not contain input of
  others.
- The tools (`tools/`) are for the developer's machine and CI, not for a public server.
