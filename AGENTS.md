# app-kit

The shared code of the symcrys apps, published as `@symcrys/app-kit`. Structure and use:
[`README.md`](README.md).

This file is the source of the rules of this repository, for people and agents. The standard of the
organisation: [symcrys/.github](https://github.com/symcrys/.github).

## Commands

- Set up: `npm ci`
- Test: `npm test`, `npm run test:package`, `npm run test:browser`
- Types and lint: `npm run typecheck`, `npm run lint`
- Build: `npm run build`
- Everything before a pull request: [`docs/verification.md`](docs/verification.md)

## Rules that always hold

- Conversation in German; everything in the repository in English. Text that users see is English and
  German, written together with `t()`, and every change is made in both. German in Swiss spelling (ss).
  German identifiers and comments that remain are changed as their own item.
- What belongs here is what at least two apps need. What belongs to one app (drawings, state, link
  addresses, questions, help texts of its own) stays in the app.
- The basics stay usable without the learning part (`tests/basics.test.ts`).
- Apps depend on the exports of `package.json`, the CSS class names and variables, the names in browser
  storage and the parameters in addresses. A change that breaks one of these says so in the changelog.
- Calculations that the `symcrys` package can do come from it; this package holds none of its own.
- Every statement about the subject in shared texts has a source (section, page or figure); the
  maintainer approves the subject matter.
- No runtime dependency; a new one, or a new peer dependency, only with the maintainer's consent.
- The apps are static: no data to third parties, no external fonts or scripts.
- Public repository: nothing private. On the maintainer's computer commit with the GitHub noreply
  address.
- Comments that name the “shared guide” mean
  [LEITFADEN.md](https://github.com/manganite/crystallography-common/blob/main/LEITFADEN.md) (German).

## Read when needed

| Before | Read |
|---|---|
| a change of scope | [`PRODUCT.md`](PRODUCT.md) |
| a change of the interface or of styles | [`DESIGN.md`](DESIGN.md) |
| storage, links, anything loaded at runtime | [`SECURITY.md`](SECURITY.md) |
| handing over a change | [`docs/verification.md`](docs/verification.md) |
| reviewing | [`REVIEW.md`](REVIEW.md) |

## Way of working

- Ask when something is unclear; say so when you do not know.
- A question that would change the plan, a rule, a convention or the design goes to the maintainer
  with options and a recommendation, before the work.
- Open work, ideas, bugs and questions are issues; larger work is an `epic` issue. No TODO, STATUS or
  BACKLOG files.
- An issue labelled `idea` is not commissioned: implement it only on the maintainer's word.
- One pull request, one item; what turns up on the way becomes an issue. A pull request that changes a
  rule changes its file too.
- Never commit to `main`: a short-lived branch, then a pull request, merged with a merge commit.
- The description of a pull request says what changes and why, what was verified and what not, and,
  under "Review", tier, last reviewed commit, findings and what was done about each.
- Merging, releases, tags and publishing only on the maintainer's OK.
- A change that an app notices gets an entry in `CHANGELOG.md` under `[Unreleased]`.

## Review

Every pull request gets an independent review before it is merged: an agent given only repository,
branch and purpose, or `/code-review`. It follows [`REVIEW.md`](REVIEW.md) and reviews the change
(`git diff main...HEAD`), not the project. Findings are verified, then fixed or answered in the pull
request; a follow-up starts at the last reviewed commit, noted there. No Claude review in GitHub
Actions (cost).

| Tier | What | Check |
|---|---|---|
| Normal | everything not listed under thorough | review of the diff (`/code-review medium`) |
| Thorough | exports and what else apps depend on, storage and address parameters, statements about the subject in shared texts, rules, `package.json`, workflows and releases, deleting or moving content | as normal, plus `docs/verification.md` (`/code-review high`) |

When in doubt, thorough.
