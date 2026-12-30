# What a review looks for

In this order. A finding names file and line, says what goes wrong for whom, and how it was checked.

1. **Errors of the subject:** statements in shared texts against their source or an independent
   calculation.
2. **Errors in an app that uses the package:** exports, types, commands and files that are missing from
   the published package; behaviour that differs from before without an entry in the changelog.
3. **Language:** German left in the English view and English left in the German view; the two versions
   say the same.
4. **Interfaces:** storage names and address parameters; old stored state gives a valid state.
5. **Delivery:** nothing loaded from third parties; fonts with their licences.
6. **Use:** keyboard, screen reader labels, contrast, light and dark, phone and tablet.
7. **Rules:** contradictions with `AGENTS.md`; a changed rule without its file.
8. **Code:** errors, edge cases, dead or duplicated code.

Not findings: style that the linter accepts, and what was there before the change (file an issue).
