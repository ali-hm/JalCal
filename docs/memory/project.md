# JalCal Project Map

Concise navigation map for future agents. Verify implementation details against the canonical source files before editing.

## Purpose & Capabilities

- Dependency-free JavaScript & TypeScript library for direct Gregorian ⇄ Jalali (Solar Hijri / Persian) and historical Julian ⇄ Jalali calendar conversion without Julian Day Numbers (JDN) or internal `Date` dependencies.
- Covers **8,000 years (`-2621..+5378` SH / `-2000..+5999` AD)** via a Hybrid Astronomical Engine (O(1) UT/Borkowski core for `-61..3177` SH + cached Meeus Ch. 27 / ΔT equinox solver outside it), with optional `{ strict, mode, nowruzOverrides }`, formatting (`formatJalaali` / `formatGregorian`), parsing (`parseJalaali`), JS `Date` adapters (`fromDate` / `toDate`), weekday/week-of-year/day-of-year helpers, calendar arithmetic (`add*`), and day-differences (`diff*`).

## Architecture & Component Boundaries

- **Universal zero-dependency distribution**:
  - `jalcal.js`: Single-file universal bundle with top-level function declarations for `<script>` globals, `globalThis.JalCal`, AMD `define`, CommonJS `module.exports = { ... }`, and Node.js native ESM static exports.
  - `jalcal.mjs`: Native ES module (for browser `<script type="module">` and ESM environments) sharing byte-for-byte identical core code with `jalcal.js` before `// ---------- Exports ----------`.
  - `jalcal.d.ts` & `package.json`: Strict TypeScript declarations (all 38 exports) and zero-dependency package metadata (`exports` map + `test` scripts).
- **Not applicable in this repository**: No database/storage or migrations, no external runtime APIs/services/queues/caches, no authentication/authorization, and no environment/config files.

## Canonical Files & Entry Points

- `jalcal.js` — Canonical universal implementation and source of truth for public API signatures.
- `jalcal.mjs` — Native ESM distribution (keep core before `// ---------- Exports ----------` byte-for-byte identical to `jalcal.js`).
- `jalcal.d.ts` — TypeScript definitions for all 38 exports + global `JalCal`.
- `package.json` — Package entry points and `npm test` script (`node --test`).
- `test/jalcal.test.js` — Automated `node:test` suite covering CJS/ESM/`jalcal.mjs` parity/global/AMD loading, UT `1206..1498` SH table, ICU `107,016`-day cross-check, ±1,000-year round-trips/continuity/weekdays, full 8,000-year `-2621..5378` SH range & seams, astronomical mode, `nowruzOverrides`, historical Julian calendar, formatting/parsing/`Date` adapters, and strict mode.
- `test2.js` — Standalone exhaustive test suite runnable via `node test2.js`, `vm.runInThisContext`, or `<script>` in `index.html`.
- `test1.js` — Manual console sanity-check script (runnable via `node test1.js` or `<script>`).
- `index.html` — Minimal browser test harness loading `jalcal.js` and `test2.js`.
- `.github/workflows/test.yml` — GitHub Actions CI running `node --test` and `node test2.js` on Node 20, 22, and 24.
- `docs/ALGORITHM.md` — Mathematical specification, UT/Borkowski/Meeus/`time.ir`/ICU references, and official UT `1206..1498` SH leap list (archived source documents in `docs/references/`).
- `README.md` — Public overview, API reference, and usage examples.
- `LICENSE` — MIT license (matches `jalcal.js`, `jalcal.mjs`, `package.json`, `README.md`).

## Core Runtime & Data Flows

- **Data representation**: Inputs are integer `(year, month, day)` with 1-based months (`1..12`) and days (`1..31`). Conversion and `add*` functions return `[year, month, day]` arrays; `*DateInfo` returns `{ weekday, dayOfYear, weekOfYear }`.
- **Hybrid Nowruz & leap engine (`marchDayOfNowruzInternal`, `isJalaaliLeap`, `astroNowruzMarchDay`)**:
  - `1210..1634` SH: loop-free scalar Borkowski fast-path (`J_BREAK_LEAPJ[10] = 294`).
  - `-61..3177` SH: precomputed `J_BREAKS` / `J_BREAK_LEAPJ` UT-aligned Borkowski scan.
  - `-2621..-62` & `3178..5378` SH (or `mode: 'astronomical'`): Meeus Ch. 27 vernal equinox + Espenak/Meeus $\Delta T$ + Tehran `52.5°E` apparent solar noon, cached in `ASTRO_NOWRUZ_CACHE`.
  - Optional `nowruzOverrides` overrides any year's March day and adjusts adjacent leap years via `jalaaliNowruzAbsDay(jy + 1) - jalaaliNowruzAbsDay(jy) === 366`.
- **Jalali ⇄ Gregorian & Julian**: Direct O(1) day-of-year arithmetic (`jalaaliToGregorian`, `gregorianToJalaali` with `gm < 3` shortcut & `5379` upper boundary guard, branchless `gregorianDayOfYearToDate`, and `jalaaliToJulian` / `julianToJalaali`).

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
- **Supported Jalali window**: `-2621..+5378` SH (`-2000..+5999` AD, 8,000 years); `RangeError` thrown outside range.
- **Official UT alignment & exhaustive validation**: Matches all 293 years (`1206..1498` SH) of the University of Tehran leap table, all `107,016` days against Node.js ICU `u-ca-persian`, ±1,000 years (`400..2450` SH = `749,112` days; `1022..3072` AD = `749,113` days), and full 8,000-year invariants.

## Risky Areas & Constraints

- **HIGH-risk core functions**: `assertJalaaliYear`, `astroNowruzMarchDay`, `deltaTSeconds`, `jalaaliLeapCountBork`, `isJalaaliLeapBork`, `marchDayOfNowruzInternal`, `jalaaliNowruzAbsDay`, `isJalaaliLeap`, `marchDayOfNowruz`, `gregorianNewYearDayOfYear`, `gregorianDayOfYearToDate`, `jalaaliToGregorian`, `gregorianToJalaali`, `jalaaliToJulian`, `julianToJalaali`, `gregorianDaysBeforeYear`, `julianDaysBeforeYear`, and `jalaaliDaysBeforeYear`—any edit requires full `npm test` and `node test2.js` validation.
- **Universal export shape**: Keep top-level `function` declarations, the direct `module.exports = { ... }` literal in `jalcal.js`, and matching exports in `jalcal.mjs` and `jalcal.d.ts` synchronized.
