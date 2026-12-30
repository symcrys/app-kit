# What a review looks for

In this order. A finding names file and line, says what goes wrong for whom, and how it was checked.

1. **Errors in an app that uses the package:** exports, types, commands and files that are missing from
   the published package; behaviour that differs from before without an entry in the changelog.
2. **Language:** German left in the English view and English left in the German view; the two versions
   say the same.
3. **Interfaces:** storage names and address parameters; old stored state gives a valid state.
4. **Delivery:** nothing loaded from third parties; fonts with their licences.
5. **Use:** keyboard, screen reader labels, contrast, light and dark, phone and tablet.
6. **Rules:** contradictions with `AGENTS.md`; a changed rule without its file.
7. **Code:** errors, edge cases, dead or duplicated code.

Not findings: style that the linter accepts, and what was there before the change (file an issue).
