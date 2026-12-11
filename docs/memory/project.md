# JalCal Project Map

Concise navigation map for future agents. Verify implementation details against the canonical source files before editing.

## Purpose & Capabilities

- Dependency-free JavaScript & TypeScript library for direct Gregorian ⇄ Jalali (Solar Hijri / Persian) calendar date conversion without Julian Day Numbers (JDN) or internal `Date` dependencies.
- Provides O(1) conversions (with optional `{ strict: true }`), leap-year checks, month lengths, date validation, formatting (`formatJalaali` / `formatGregorian`), parsing (`parseJalaali`), JS `Date` adapters (`fromDate` / `toDate`), day-of-year, weekday (`0 = Saturday .. 6 = Friday`), day-1-anchored week-of-year, date info bundles, calendar-unit arithmetic (`add*`), and day-difference (`diff*`) helpers.

## Architecture & Component Boundaries

- **Universal zero-dependency distribution**:
  - `jalcal.js`: Single-file universal bundle with top-level function declarations for `<script>` globals, `globalThis.JalCal`, AMD `define`, CommonJS `module.exports = { ... }`, and Node.js native ESM static exports.
  - `jalcal.mjs`: Native ES module (for browser `<script type="module">` and ESM environments) sharing byte-for-byte identical core code with `jalcal.js` before `// ---------- Exports ----------`.
  - `jalcal.d.ts` & `package.json`: Strict TypeScript declarations and zero-dependency package metadata (`exports` map + `test` scripts).
- **Not applicable in this repository**: No database/storage or migrations, no external runtime APIs/services/queues/caches, no authentication/authorization, and no environment/config files.

## Canonical Files & Entry Points

- `jalcal.js` — Canonical universal implementation and source of truth for public API signatures.
- `jalcal.mjs` — Native ESM distribution (keep core before `// ---------- Exports ----------` byte-for-byte identical to `jalcal.js`).
- `jalcal.d.ts` — TypeScript definitions for all 33 exports + global `JalCal`.
- `package.json` — Package entry points and `npm test` script (`node --test`).
- `test/jalcal.test.js` — Automated `node:test` suite covering CJS/ESM/`jalcal.mjs` parity/global/AMD loading, UT `1206..1498` SH table, ICU `107,016`-day cross-check, ±1,000-year round-trips/continuity/weekdays, `-61..3177` SH boundaries, formatting/parsing/`Date` adapters, and strict mode.
- `test2.js` — Standalone exhaustive test suite runnable via `node test2.js`, `vm.runInThisContext`, or `<script>` in `index.html`.
- `test1.js` — Manual console sanity-check script (runnable via `node test1.js` or `<script>`).
- `index.html` — Minimal browser test harness loading `jalcal.js` and `test2.js`.
- `.github/workflows/test.yml` — GitHub Actions CI running `node --test` and `node test2.js` on Node 20, 22, and 24.
- `docs/ALGORITHM.md` — Mathematical specification, UT/Borkowski/`time.ir`/ICU references, and official UT `1206..1498` SH leap list (archived source documents in `docs/references/`).
- `README.md` — Public overview, API reference, and usage examples.
- `LICENSE` — MIT license (matches `jalcal.js`, `jalcal.mjs`, `package.json`, `README.md`).

## Core Runtime & Data Flows

- **Data representation**: Inputs are integer `(year, month, day)` with 1-based months (`1..12`) and days (`1..31`). Conversion and `add*` functions return `[year, month, day]` arrays; `jalaaliDateInfo` and `gregorianDateInfo` return `{ weekday, dayOfYear, weekOfYear }`.
- **Year leap & Nowruz calculations (`jalaaliLeapCount`, `isJalaaliLeap`, `marchDayOfNowruz`)**: Scalar O(1) helpers using precomputed `J_BREAKS` / `J_BREAK_LEAPJ` (`-61..3177` SH; throws `RangeError` outside range or on non-integers), with a direct loop-free fast-path for `1210..1634` SH (`1831..2255` AD).
- **Jalali → Gregorian (`jalaaliToGregorian`)**: Maps `(jy, jm, jd)` to `jDOY`, shifts relative to `gy = jy + 621`, and resolves `(gy, gm, gd)` or rolls over to `gy + 1` via branchless `gregorianDayOfYearToDate`.
- **Gregorian → Jalali (`gregorianToJalaali`)**: Skips `nwdCurr` when `gm < 3` (always before Nowruz); otherwise compares `gDOY` against `gregorianNewYearDayOfYear(gy - 621, gy)` (with a `3177` boundary guard at `gy - 621 === 3178`).

## Commands

- **Automated tests (`node:test`)**:
  ```powershell
  npm test
  # or: node --test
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

- **Style**: Plain ES6+ JavaScript, 2-space indentation, CRLF line endings, top-level function declarations, zero runtime dependencies, zero hot-path allocations, and direct `module.exports = { ... }` object literal for Node.js ESM static export analysis.
- **Core parity**: Keep everything before `// ---------- Exports ----------` identical between `jalcal.js` and `jalcal.mjs` (enforced by `test/jalcal.test.js`).
- **Supported Jalali window**: `-61..3177` SH (`560-03-20..3799-03-19` AD); `RangeError` thrown outside range.
- **Official UT alignment & exhaustive validation**: Matches all 293 years (`1206..1498` SH) of the University of Tehran leap table, all `107,016` days against Node.js ICU `u-ca-persian`, and ±1,000 years (`400..2450` SH = `749,112` days; `1022..3072` AD = `749,113` days).

## Risky Areas & Constraints

- **HIGH-risk core functions**: `assertJalaaliYear`, `jalaaliLeapCount`, `isJalaaliLeap`, `marchDayOfNowruz`, `gregorianNewYearDayOfYear`, `gregorianDayOfYearToDate`, `jalaaliToGregorian`, `gregorianToJalaali`, `gregorianDaysBeforeYear`, and `jalaaliDaysBeforeYear`—any edit requires full `node --test` and `node test2.js` validation.
- **Universal export shape**: Keep top-level `function` declarations, the direct `module.exports = { ... }` literal in `jalcal.js`, and matching exports in `jalcal.mjs` and `jalcal.d.ts` synchronized.
