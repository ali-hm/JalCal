# JalCal Project Map

Concise navigation map for future agents. Verify implementation details against the canonical source files before editing.

## Purpose & Capabilities

- Dependency-free, single-file JavaScript library for direct Gregorian ⇄ Jalali (Solar Hijri / Persian) calendar date conversion without Julian Day Numbers (JDN) or JS `Date`.
- Provides O(1) conversions, leap-year checks, month lengths, date validation, day-of-year, weekday (`0 = Saturday .. 6 = Friday`), day-1-anchored week-of-year, date info bundles, calendar-unit arithmetic (`add*`), and day-difference (`diff*`) helpers.

## Architecture & Component Boundaries

- **Single-file universal library (`jalcal.js`)**: Top-level function declarations expose bare globals in `<script>` environments and export all functions via `module.exports` (CommonJS + Node.js native ESM named/default exports), AMD `define`, and `globalThis.JalCal`. Zero runtime or dev dependencies and no build/bundler step.
- **Not applicable in this repository**: No `package.json`, no database/storage or migrations, no external runtime APIs/services/queues/caches, no authentication/authorization, and no environment/config files.

## Canonical Files & Entry Points

- `jalcal.js` — Canonical library implementation and source of truth for public API signatures.
- `test/jalcal.test.js` — Automated `node:test` suite covering CJS/ESM/global/AMD loading, UT `1206..1498` SH table, ICU `107,016`-day cross-check, ±1,000-year round-trips/continuity/weekdays, `-61..3177` SH boundaries, and all helpers.
- `test2.js` — Standalone exhaustive test suite runnable via `node test2.js`, `vm.runInThisContext`, or `<script>` in `index.html`.
- `test1.js` — Manual console sanity-check script (runnable via `node test1.js` or `<script>`).
- `index.html` — Minimal browser test harness loading `jalcal.js` and `test2.js`.
- `.github/workflows/test.yml` — GitHub Actions CI running `node --test` and `node test2.js` on Node 20, 22, and 24.
- `docs/ALGORITHM.md` — Mathematical specification, UT/Borkowski/`time.ir`/ICU references, and official UT `1206..1498` SH leap list (archived source documents in `docs/references/`).
- `README.md` — Public overview, API reference, and usage examples.
- `LICENSE` — MIT license file (see `docs/memory/decisions.md` and `docs/memory/lessons.md` for header discrepancy).

## Core Runtime & Data Flows

- **Data representation**: Inputs are integer `(year, month, day)` with 1-based months (`1..12`) and days (`1..31`). Conversion and `add*` functions return `[year, month, day]` arrays; `jalaaliDateInfo` and `gregorianDateInfo` return `{ weekday, dayOfYear, weekOfYear }`.
- **Year metadata (`jalCalInfo(jy)`)**: Computes `{ isLeap, gy, march, leapJ }` in O(1) from the 20-entry Borkowski `J_BREAKS` table (`-61..3177` SH; throws `RangeError` outside range or on non-integers).
- **Jalali → Gregorian (`jalaaliToGregorian`)**: Maps `(jy, jm, jd)` to `jDOY`, shifts relative to Gregorian year `gy = jy + 621` via `(gYearLen - 306) + march + jDOY - 1`, and resolves `(gy, gm, gd)` or rolls over to `gy + 1` in O(1) without array allocations.
- **Gregorian → Jalali (`gregorianToJalaali`)**: Computes `gDOY` via static `G_MONTH_OFFSETS` and compares against `gregorianNewYearDayOfYear(gy - 621, gy)` (with a `3177` boundary guard at `gy - 621 === 3178`) to resolve `(jy, jm, jd)` in O(1).

## Commands

- **Automated tests (`node:test`)**:
  ```powershell
  node --test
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

- **Style**: Plain ES6+ JavaScript, 2-space indentation, CRLF line endings, top-level function declarations, zero runtime dependencies, zero hot-path array allocations, and direct `module.exports = { ... }` object literal for Node.js ESM static export analysis.
- **Supported Jalali window**: `-61..3177` SH (`560-03-20..3799-03-19` AD); `RangeError` thrown outside range.
- **Official UT alignment**: Matches all 293 years (`1206..1498` SH) of the University of Tehran leap table and all `107,016` days against Node.js ICU `u-ca-persian`.
- **Exhaustive validation window**: ±1,000 years (`400..2450` SH = `749,112` days; `1022..3072` AD = `749,113` days) verified for round-trips, continuity, and weekdays.

## Risky Areas & Constraints

- **HIGH-risk core functions**: `jalCalInfo`, `isJalaaliLeap`, `marchDayOfNowruz`, `gregorianNewYearDayOfYear`, `jalaaliToGregorian`, `gregorianToJalaali`, `gregorianDaysBeforeYear`, and `jalaaliDaysBeforeYear`—any edit requires full `node --test` and `node test2.js` validation.
- **Universal export shape**: Keep top-level `function` declarations AND the direct `module.exports = { ... }` literal intact so both `<script>` globals and Node.js ESM named imports continue working.
