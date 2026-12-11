# JalCal Project Map

Concise navigation map for future agents. Verify implementation details against the canonical source files before editing.

## Purpose & Capabilities

- Dependency-free JavaScript & TypeScript library for direct Gregorian ⇄ Jalali (Solar Hijri / Persian) and historical Julian ⇄ Jalali calendar conversion without Julian Day Numbers (JDN) or internal `Date` dependencies.
- Covers **8,000 years (`-2621..+5378` SH / `-2000..+5999` AD)** via a Hybrid Astronomical Engine (O(1) UT/Borkowski core for `-61..3177` SH + cached Meeus Ch. 27 / ΔT equinox solver outside it), with optional `{ strict, mode, nowruzOverrides }`, formatting (`formatJalaali` / `formatGregorian`), parsing (`parseJalaali`), JS `Date` adapters (`fromDate` / `toDate`), weekday/week-of-year/day-of-year helpers, calendar arithmetic (`add*`), and day-differences (`diff*`).

## Architecture & Component Boundaries

- **Single canonical source + multi-output `dist/`**:
  - `src/jalcal.js`: Single canonical JS source containing the full core implementation (no module-format footer).
  - `src/jalcal.d.ts`: Single canonical TypeScript declarations source.
  - `scripts/build.js`: Zero-dependency generator producing all 4 distribution artifacts in `dist/` (never edit `dist/*` manually):
    - `dist/jalcal.js` — Single-file browser `<script>` (bare globals + `globalThis.JalCal`) + UMD (`module.exports`, AMD `define`).
    - `dist/jalcal.cjs` — Dedicated CommonJS module (`'use strict'` + static `module.exports = { ... }`).
    - `dist/jalcal.mjs` — Native ES module (`export { ... }`, `export default { ... }`) for `<script type="module">`, Node.js, Deno, Bun, and bundlers.
    - `dist/jalcal.d.ts` — Generated TypeScript declarations matching `src/jalcal.d.ts`.
  - `package.json`: Maps `exports` (`import` -> `./dist/jalcal.mjs`, `require` -> `./dist/jalcal.cjs`, `default` -> `./dist/jalcal.js`, `./browser` -> `./dist/jalcal.js`, `types` -> `./dist/jalcal.d.ts`) and build/test scripts.
- **Not applicable in this repository**: No database/storage or migrations, no external runtime APIs/services/queues/caches, no authentication/authorization, and no environment/config files.

## Canonical Files & Entry Points

- `src/jalcal.js` — Single canonical library implementation (edit here, then run `npm run build`).
- `src/jalcal.d.ts` — Canonical TypeScript definitions (edit here, then run `npm run build`).
- `scripts/build.js` — Zero-dependency generator (`npm run build`) and drift checker (`npm run build:check`).
- `dist/jalcal.{js,cjs,mjs,d.ts}` — Generated distribution artifacts (verified in sync by `npm run build:check` and `test/jalcal.test.js`).
- `package.json` — Package entry points and scripts (`build`, `build:check`, `test`, `test:script`).
- `test/jalcal.test.js` — Automated `node:test` suite covering `build:check`, all `dist/` formats (CJS/ESM/UMD/browser globals/AMD), UT `1206..1498` SH table, ICU `107,016`-day cross-check, ±1,000-year round-trips/continuity/weekdays, full 8,000-year `-2621..5378` SH range & seams, astronomical mode, `nowruzOverrides`, historical Julian calendar, formatting/parsing/`Date` adapters, and strict mode.
- `test2.js` — Standalone exhaustive test suite runnable via `node test2.js`, `vm.runInThisContext`, or `<script>` in `index.html`.
- `test1.js` — Manual console sanity-check script (runnable via `node test1.js` or `<script>`).
- `index.html` — Minimal browser test harness loading `dist/jalcal.js` and `test2.js`.
- `.github/workflows/test.yml` — GitHub Actions CI running `npm run build:check`, `npm test`, and `node test2.js` on Node 20, 22, and 24.
- `docs/ALGORITHM.md` — Mathematical specification, UT/Borkowski/Meeus/`time.ir`/ICU references, and official UT `1206..1498` SH leap list (archived source documents in `docs/references/`).
- `README.md` — Public overview, API reference, build & usage examples.
- `LICENSE` — MIT license (matches `src/jalcal.js`, `dist/*`, `package.json`, `README.md`).

## Core Runtime & Data Flows

- **Data representation**: Inputs are integer `(year, month, day)` with 1-based months (`1..12`) and days (`1..31`). Conversion and `add*` functions return `[year, month, day]` arrays; `*DateInfo` returns `{ weekday, dayOfYear, weekOfYear }`.
- **Hybrid Nowruz & leap engine (`marchDayOfNowruzInternal`, `isJalaaliLeap`, `astroNowruzMarchDay`)**:
  - `1210..1634` SH: loop-free scalar Borkowski fast-path (`J_BREAK_LEAPJ[10] = 294`).
  - `-61..3177` SH: precomputed `J_BREAKS` / `J_BREAK_LEAPJ` UT-aligned Borkowski scan.
  - `-2621..-62` & `3178..5378` SH (or `mode: 'astronomical'`): Meeus Ch. 27 vernal equinox + Espenak/Meeus $\Delta T$ + Tehran `52.5°E` apparent solar noon, cached in `ASTRO_NOWRUZ_CACHE`.
  - Optional `nowruzOverrides` overrides any year's March day and adjusts adjacent leap years via `jalaaliNowruzAbsDay(jy + 1) - jalaaliNowruzAbsDay(jy) === 366`.
- **Jalali ⇄ Gregorian & Julian**: Direct O(1) day-of-year arithmetic (`jalaaliToGregorian`, `gregorianToJalaali` with `gm < 3` shortcut & `5379` upper boundary guard, branchless `gregorianDayOfYearToDate`, and `jalaaliToJulian` / `julianToJalaali`).

## Commands

- **Build all `dist/` outputs**:
  ```powershell
  npm run build
  ```
- **Check `dist/` is up to date with `src/`**:
  ```powershell
  npm run build:check
  ```
- **Automated tests (`node:test`)**:
  ```powershell
  npm test
  ```
- **Standalone exhaustive script (`test2.js`)**:
  ```powershell
  node test2.js
  ```
- **Quick console check (`test1.js`)**:
  ```powershell
  node test1.js
  ```
- **Browser validation**: Open `index.html` and check the DevTools console.

## Coding Conventions & Domain Invariants

- **Style**: Plain ES6+ JavaScript, 2-space indentation, CRLF line endings, top-level function declarations in `src/jalcal.js`, zero runtime dependencies, zero hot-path allocations, and direct `module.exports = { ... }` object literal in `dist/jalcal.cjs` / `dist/jalcal.js` for Node.js ESM static export analysis.
- **Single source rule**: Never edit `dist/*` directly (`AGENTS.md` Section 13); edit `src/jalcal.js` / `src/jalcal.d.ts` (and `EXPORT_NAMES` in `scripts/build.js` when adding exports), then run `npm run build`.
- **Supported Jalali window**: `-2621..+5378` SH (`-2000..+5999` AD, 8,000 years); `RangeError` thrown outside range.
- **Official UT alignment & exhaustive validation**: Matches all 293 years (`1206..1498` SH) of the University of Tehran leap table, all `107,016` days against Node.js ICU `u-ca-persian`, ±1,000 years (`400..2450` SH = `749,112` days; `1022..3072` AD = `749,113` days), and full 8,000-year invariants.

## Risky Areas & Constraints

- **HIGH-risk core functions**: `assertJalaaliYear`, `astroNowruzMarchDay`, `deltaTSeconds`, `jalaaliLeapCountBork`, `isJalaaliLeapBork`, `marchDayOfNowruzInternal`, `jalaaliNowruzAbsDay`, `isJalaaliLeap`, `marchDayOfNowruz`, `gregorianNewYearDayOfYear`, `gregorianDayOfYearToDate`, `jalaaliToGregorian`, `gregorianToJalaali`, `jalaaliToJulian`, `julianToJalaali`, `gregorianDaysBeforeYear`, `julianDaysBeforeYear`, and `jalaaliDaysBeforeYear`—any edit requires `npm run build`, `npm run build:check`, `npm test`, and `node test2.js`.
