# Contributing to DQ Lens

Thank you for taking the time to contribute. This document covers everything you need to know to open a useful issue or get a pull request merged.

---

## Ground rules

- **One file, no build step.** All application code lives in `index.html`. Pull requests that introduce a build system, bundler, or external dependency require prior discussion in an issue.
- **No data ever leaves the browser.** Any proposed feature that would transmit user data externally will not be accepted.
- **Browser-first.** The app must work by opening `index.html` directly from the filesystem (i.e. `file://` protocol) without a local server.

---

## How to contribute

### Reporting a bug

1. Check [existing issues](https://github.com/your-org/dq-lens/issues) — it may already be reported.
2. Open a **Bug report** using the issue template.
3. Include:
   - Browser and OS version
   - A minimal CSV that reproduces the problem (anonymise any real data)
   - Exact steps to reproduce
   - What you expected vs. what happened

### Suggesting a feature

1. Check the [roadmap in `docs/PRD.md`](docs/PRD.md) — it may already be planned.
2. Open a **Feature request** using the issue template.
3. Describe the problem you are solving, not just the implementation.

### Submitting a pull request

1. **Fork** the repository and create a branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```

2. Make your changes to `index.html` (and documentation if relevant).

3. **Test manually** across at least two browsers (Chrome + Firefox or Safari):
   - Upload the bundled clean sample — verify mostly-green result
   - Upload the bundled messy sample — verify one failure per category
   - Upload a real CSV of your own — verify no crash on edge cases

4. For any new check type, add a corresponding seeded violation to the **Messy Orders** sample dataset (see the `generateMessySample()` function in `index.html`).

5. Update [`CHANGELOG.md`](CHANGELOG.md) under the `[Unreleased]` section.

6. Open a pull request using the PR template. Link the related issue.

---

## Code style

The project is deliberately dependency-free vanilla JS. A few conventions to follow:

- **No classes** — plain objects and functions only, consistent with the existing code style.
- **State flows through `S`** — the global `S` object is the single source of truth. Don't store application state in the DOM.
- **Render functions are idempotent** — every `render*()` function rebuilds its target from scratch from `S`. Don't patch the DOM partially.
- **`async`/`await` for storage** — all `KV.*` calls are async; always `await` them.
- **`esc()` everything** — any user-supplied or data-derived string rendered into `innerHTML` must be wrapped in `esc()`.
- Keep CSS variables in `:root` and derive all colours from them — no hardcoded hex values in component styles.

---

## Commit messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add outlier detection to validity checks
fix: prevent crash when CSV has no header row
docs: update PRD with sampling mode requirements
refactor: extract score computation into scoreCategory()
```

---

## Licence

By contributing you agree that your contributions will be licensed under the project's [MIT Licence](LICENSE).
