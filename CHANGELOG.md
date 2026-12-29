# Changelog

All notable changes to **Dead CSS Cleaner** are documented here.
The project follows [Semantic Versioning](https://semver.org/) and the
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.

## [2.2.0] - 2026-11-07

### Added

- **Single-file log + Export Logs button.** Dead CSS Cleaner now writes every log record and
  error to one `dead-css-cleaner.log` file while it runs, creating it with a header on startup
  even when nothing has been logged yet. The error notification shows a single **Export Logs**
  button that rebuilds the complete file (environment, errors and full session log) and opens it
  in Notepad on Windows (or the default text handler elsewhere). The same action is available
  from the Command Palette and as a button in the **Dead CSS by component** view.
- **Diagnostics bundle in the Command Palette.** The existing ZIP export is now contributed as
  **Dead CSS Cleaner: Download Diagnostics Bundle** so it can be run without waiting for an
  error notification.
- **Visual user guide.** `doc/USER-GUIDE.md` walks through installation, running the analysis,
  exporting the log and sending it, with 1280x800 screenshots. The editable HTML sources and the
  exported PNGs live in `doc/screenshots/`.
- **GitHub Sponsor button in the editor.** A heart **Sponsor** item in the status bar and a heart
  button in the **Dead CSS by component** view title open
  `https://github.com/sponsors/malikrajat`, and **Dead CSS Cleaner: Sponsor on GitHub** is
  available from the Command Palette. The README also includes a sponsor badge and footer link.

## [2.1.0] - 2026-11-03

Support release: when something goes wrong, users can now send a complete diagnostics bundle
instead of copying log lines by hand.

### Added

- **Downloadable diagnostics bundle.** Fatal errors now offer a **Download Log** button. It
  writes a ZIP to the user's `Downloads` folder (falling back to the system temp directory)
  and shows a toast with the full path plus **Show in Folder**, **Open GitHub Issue** and
  **Copy Path** actions. The ZIP contains:
  - `diagnostics.txt` - environment, settings, last-analysis stats, error records and the
    full session log in one readable file.
  - `log.txt` - the raw session log.
  - `errors.json` - error records with stack traces, newest first.
  - `environment.json` - extension, VS Code, OS and Node/Electron versions.
  - `settings.json` - every `unusedCssDetector.*` setting, its value, source and default.
  - `README.txt` - what the bundle contains and where to send it.
- **Privacy redaction.** Home-directory paths are replaced with `<home>`, workspace roots
  with `<workspace>` and the process working directory with `<cwd>`, including the escaped
  form used inside JSON values. No source files are included.
- **Crash capture.** Uncaught exceptions and unhandled promise rejections whose stack points
  into this extension are recorded and included in the next bundle, even when they bypass
  the normal error path. Unrelated extension-host errors are ignored.
- **Support address** `support@rajatmalik.dev` is documented in the README, `SUPPORT.md`,
  the issue form and the bundle's `README.txt`.

### Changed

- The fatal-error notification now leads with **Download Log**, followed by **Show Log**,
  **Show Errors** and **Open Settings**.
- README and Marketplace metadata now show a full badge wall: Marketplace
  version/installs/downloads/rating/last-updated, CI, CodeQL, tests, VS Code/Node/TypeScript
  versions, repository activity, sponsor, changelog and supported frameworks.
- `logger` keeps a bounded 5,000-entry session history so the bundle can include records
  that are older than the visible output channel content.
- The diagnostics command is registered before activation work begins, so **Download Log**
  still works when activation itself fails.
- 9 new unit tests (128 total) cover timestamped file names, path redaction (including
  JSON-escaped paths), log/error/settings formatting and ZIP round-tripping.

### Fixed

- None. This release is additive.

## [2.0.0] - 2026-11-03

Major release that makes the build reproducible and the release path safe. The analysis
engine, the per-component report and the "Dead CSS by component" view introduced across the
1.x line are unchanged in behaviour; upgrading from `1.4.0` is a drop-in update.

### Added

- [GITHUB-ACTIONS.md](GITHUB-ACTIONS.md) - the CI branch policy and a step-by-step guide for
  pointing it at a different branch.
- `.github/workflows/branch-guard.yml` - a reusable guard job that every other workflow calls
  as its first job.
- **Release packaging is verified in CI.** `ci.yml` builds the production bundle and packages
  the VSIX on every run, so a manifest or `.vscodeignore` mistake is caught before a release
  tag is pushed.

### Changed

- **Version 2.0.0.** `package.json` and `package-lock.json` are kept in sync for the release.
- Workflows now run **only from `main`** (pushes and manual dispatches) and from tags whose
  commit is on `main`. Push filters were narrowed and the `pull_request` triggers were
  removed, so no other branch can start a workflow.
- The guard verifies release tags with `git merge-base --is-ancestor` against `origin/main`,
  so a tag created from a side branch cannot publish.
- `npm run verify:manifest` now enforces the branch policy as well: it fails on a
  `pull_request` trigger, on a `push` branch other than the allowed one, on a workflow that
  skips the guard, and if the guard loses its tag check.
- `npm run verify:guard` verifies the guard end to end in a throwaway git repository
  (main and tag-on-main allowed, feature branch and tag-on-side-branch blocked) and runs as
  part of `npm run verify`.

## [1.4.0] - 2026-09-25

The extension no longer only counts dead CSS - it now tells you **which classes are dead,
per component**, and it validates every token against the component's **child components**
before calling it dead.

### Added

- **Per-component dead CSS report** (`Dead CSS Cleaner: Show Dead CSS Report (grouped by
  component)`). It groups findings by the component that owns the stylesheet, shows the
  **full nested selector chain** (`.card .card__body .card__legacy-note`), the dead token,
  whether the selector is fully or partially dead, and what scope was searched. It also
  lists "used elsewhere" classes and a component-graph table.
- **Component-scoped validation.** Stylesheets are matched to the component that declares
  them (Angular `styleUrls`, React CSS imports, Vue/Svelte/Astro `<style>` blocks) and
  class usage is then checked in that component **plus its child components, however deep**.
  A parent class that a child component applies is no longer reported as dead.
- **"Used elsewhere" classification** for tokens that exist in the workspace but are not
  used by the owning component's tree. They are not dead code, so they are never
  diagnostics - they appear in the report and in the sidebar as "used elsewhere", which
  usually means the rule should move.
- **Dead CSS sidebar view** (activity bar, "Dead CSS by component") listing component →
  dead class, with the selector chain, the checked scope and the files where a token is
  used elsewhere. Row actions: reveal, remove this selector, ignore this selector.
- **`Dead CSS Cleaner: Copy Dead CSS List`** - a flat, copy-friendly list
  (`file:line  .class  (selector: ...)`) for tickets, chat or commit messages.
- **Component graph**: `componentGraph.ts` resolves owner edges (which component declares
  which stylesheet) and child edges (Angular selectors, JSX component usage, relative
  imports, Vue/Svelte component tags), cycle-safe and depth-unlimited.
- **`unusedCssDetector.componentScope`** setting: `tree` (default, owner + all
  descendants), `component` (owner + direct children) or `off` (whole-workspace matching,
  the pre-1.4 behaviour).
- Diagnostics, hover text and the report now state the validated scope, for example
  "Checked: Card + 3 child file(s) (5 files searched)".
- 22 new unit tests (119 total) covering the graph, scope resolution, "used elsewhere"
  classification and the report builder, plus three new VS Code integration tests
  (report content, clipboard list, scope explanation in diagnostics).
- `test:unit:components` module script and a matching CI matrix entry.

### Fixed

- A leaf component that owns no stylesheet was dropped from the graph, so a parent
  rendering it could not resolve the child and would have mis-classified the parent's
  classes. Every file now stays resolvable; only real components appear in the summary.
- `descendantsOf()` returned lower-cased paths, which made scope membership
  case-sensitive in a surprising way. It now returns the original paths, and scope
  matching normalises both sides once per scope.
- A component's own template file (Angular `templateUrl`) is now part of its scope, so
  classes used in the template are never mis-reported.

## [1.3.0] - 2026-09-22

Developer-experience release: Biome for linting and formatting, a `dist/` build
output, a much deeper unit-test suite, and one CI job per step and module.

### Added

- **Biome** (`@biomejs/biome`, pinned) replaces ESLint for linting, formatting and import
  organisation. Configuration lives in `biome.json` (4-space indent, single quotes, 120
  columns, LF). New scripts: `check`, `check:write`, `check:ci`, `lint`, `lint:fix`,
  `format`, `format:check`.
- **`dist/` build output.** `npm run build` now emits the shipped bundle to
  `dist/extension.js` and `package.json:main` points there; `out/` is reserved for the
  TypeScript output used by the tests and the standalone CLI. `npm run watch` watches the
  webpack bundle, and `npm run compile:watch` watches the test output.
- **49 new unit tests** (97 in total) covering the previously untested infrastructure:
  settings normalisation and validation, dynamic-pattern compilation, the parse cache
  (TTL, mtime invalidation, disabled mode, statistics), text utilities (`LineIndex`,
  token splitting, dynamic prefix detection, string literal scanning, `findMatches`),
  and the error collector with the safe-execution helpers.
- **Per-module test scripts**: `test:unit:infra`, `:css`, `:js`, `:markup`, `:analysis`,
  `:scenarios`, `:reports`.
- **Coverage reporting** with c8: `npm run test:coverage` writes text, LCOV and
  `json-summary` reports to `coverage/`.
- **`npm run typecheck`** as a standalone step, plus a `verify` script that chains
  manifest checks, Biome, the type check and the unit tests.
- **Expanded GitHub Actions.** `ci.yml` now runs one job per step - manifest, lint,
  format check, type check, a seven-way unit-test matrix, coverage, integration tests on
  Ubuntu and Windows, the `dist/` build, VSIX packaging - and finishes with a summary job
  that reports each step's result. New `codeql.yml` adds CodeQL analysis for
  `javascript-typescript` and the workflow definitions themselves.
- **VS Code workspace tooling**: labelled build/test tasks, a watch-mode launch
  configuration, a unit-test launch configuration, Biome as the default formatter with
  format-on-save, and `biomejs.biome` as a recommended extension.

### Changed

- `ErrorCollector` is a namespaced object instead of a class with only static members
  (same call sites, but it satisfies the linter and reads as a module-level singleton).
- Global regex iteration uses a new `findMatches()` helper, which removes the
  `while ((match = re.exec(text)))` pattern, resets `lastIndex` per call and cannot loop
  forever on zero-length matches.
- `prefixOf()` now also recognises bare prefixes such as `item-` in
  `dynamicClassPatterns`, so those entries are reported as prefix patterns in debug logs.
- `.vscodeignore` excludes `out/**` (compiled tests) and `biome.json`; `npm run
  verify:manifest` now fails if the `main` bundle would be excluded from the VSIX.
- Documentation updated throughout for Biome, `dist/`, the new scripts and the CI layout.
- Removed the ESLint configuration and dependencies.

## [1.2.0] - 2026-09-22

Manifest, packaging and documentation overhaul to meet current VS Code extension
standards and the VS Code Marketplace requirements.

### Added

- **Capabilities declaration** (`capabilities.untrustedWorkspaces`,
  `capabilities.virtualWorkspaces`) so VS Code shows accurate trust and virtual
  workspace behaviour instead of "unknown".
- **Localisation support**: manifest strings moved to `package.nls.json`
  (`%displayName%`, command titles, walkthrough copy). Translations can be added as
  `package.nls.<locale>.json` without touching `package.json`.
- **Walkthrough** ("Get started with Dead CSS Cleaner") with four steps: run an
  analysis, review findings, fix them, and tune the extension. Media lives in `media/`.
- **Settings quality**: every setting now declares `scope` (resource vs window),
  `order` for the Settings UI, and `markdownDescription` plus `tags`
  (`performance`, `debug`, `experimental`) where useful.
- **Keybinding**: `Ctrl+Alt+D` (`Cmd+Alt+D`) runs a workspace analysis.
- **Explorer context menu** entry to analyse from any folder.
- **`workspaceContains` activation** so the status bar and first analysis appear as soon
  as a style-bearing workspace is opened.
- **`npm run verify:manifest`** - a pre-flight script that validates every Marketplace
  and `vsce` requirement (name rules, keyword limits, categories, icon format/size,
  engine, localisation keys, walkthrough media, menu/command consistency, `.vscodeignore`).
- **`npm run optimize:icon`** - dependency-free icon resizer; the 1024x1024 source art is
  kept in `images/` and the shipped `icon.png` is 256x256 (1185 KB -> 56 KB).
- Community and developer documents: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`,
  `SECURITY.md`, `SUPPORT.md`, `doc/ARCHITECTURE.md`, `doc/MANIFEST.md`,
  `doc/README.md`, refreshed `doc/CONFIGURATION.md`, `doc/TROUBLESHOOTING.md` and
  `doc/PUBLISHING.md`.
- Repository tooling: `.editorconfig`, `.gitattributes`, `.nvmrc`, recommended VS Code
  extensions/settings, GitHub issue forms, PR template, funding config and CI
  (`build`, `lint`, unit tests, integration tests, VSIX packaging).

### Changed

- **`engines.vscode` raised to `^1.90.0`** and `engines.node` to `>=18.0.0`.
- README rewritten for developers and for Marketplace search (framework matrix, settings
  reference, FAQ, architecture and contribution pointers).
- Keywords expanded to the full Marketplace allowance (30) and grouped around the terms
  people actually search for ("unused css", "dead css", "remove unused css",
  "unused css remover", "css cleanup", framework names, "bundle size", ...).
- `CHANGELOG.md` moved to the repository root, where the Marketplace reads it.
- `LICENSE` copyright now names the author and covers 2024-2026.
- `.vscodeignore` now excludes `node_modules/**` (dependencies are bundled by webpack),
  `src/**`, `scripts/**`, `test-files/**`, `out/test/**`, `doc/**` and CI files, so the
  VSIX contains only what it needs.
- `showStatusBar`, `showNotifications` and the watcher/caching settings are documented as
  window-scoped, while analysis/content settings are resource-scoped.

## [1.1.0] - 2026-09-22

Rebuilt detection engine. Fixes the reported false positives and false negatives, adds
real edge-case handling, and makes every failure path recoverable.

### Fixed

- Nested / nth-level child selectors. Conditional (`cond && 'x'`), ternary and nested
  template-literal classes were silently dropped, so child classes were reported dead.
- Angular inline templates. Backtick (`template: \`...\``) templates were ignored, which
  made whole components contribute zero usages.
- Plain SPA projects. `.html` files were never scanned, so `index.html` + `styles.css`
  projects reported every class as unused.
- `.js` files were skipped entirely; `[ngClass]` object/array/ternary values were
  shredded into invalid tokens.
- SCSS/LESS syntax (`#{$size}`, `//` comments, nesting) now uses `postcss-scss` /
  `postcss-less` with fallback chaining instead of a degraded scan.
- Diagnostics use exact token ranges; nested `&` expansion no longer duplicates the
  parent token.
- `showPerformanceStats` and `clearCache` are actually registered now (they previously
  failed with "command not found"), and six declared-but-ignored settings are implemented.

### Added

- `analysisMode` (`token` / `strict`), quick fixes (remove token, remove rule, ignore,
  remove all in file), hover explanations, related usage locations.
- Ignore comments, `ignoreSelectors`, `safelist`, `dynamicClassPatterns` and automatic
  dynamic-class detection.
- `<style>` block analysis inside HTML/Vue/Svelte/Astro files, Vue/Svelte/Astro bindings,
  DOM API detection, Angular host bindings, optional element-selector analysis.
- Report export (Markdown/JSON), performance and cache statistics, output channel,
  standalone CLI (`npm run analyze -- <folder>`), and 48 unit tests.

## [0.0.1] - 2024-10-31

### Added

- Initial release: React (`.jsx`/`.tsx`) and Angular (`.ts`) analysis, PostCSS selector
  parsing, Babel JSX parsing, Problems panel diagnostics, status bar count, hover tooltips
  and auto-analysis on save/open.

[2.2.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v1.4.0...v2.0.0
[1.2.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v1.1.0...v1.2.0
[1.3.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v1.2.0...v1.3.0
[1.4.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v1.3.0...v1.4.0
[1.1.0]: https://github.com/malikrajat/dead-css-cleaner/compare/v0.0.1...v1.1.0
[0.0.1]: https://github.com/malikrajat/dead-css-cleaner/releases/tag/v0.0.1
