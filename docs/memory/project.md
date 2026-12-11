# JalCal Project Map

Concise navigation map for future agents. Verify implementation details against the canonical source files before editing.

## Purpose & Capabilities

- Dependency-free plain JavaScript library for direct Gregorian ⇄ Jalali (Persian) calendar date conversion without Julian Day Numbers (JDN) or JS `Date`.
- Provides leap-year checks, month lengths, day-of-year, weekday (`0 = Saturday .. 6 = Friday`), week-of-year, date info bundles, calendar-unit arithmetic (`add*`), and day-difference (`diff*`) helpers.

## Architecture & Component Boundaries

- **Single-file library**: All logic lives in `jalcal.js` as top-level global function declarations (`var`/`function` script scope; no `package.json`, no ESM/CJS/UMD wrapper, no bundler, zero runtime or dev dependencies).
- **Not applicable in this repository**: No database/storage or migrations, no external APIs/services/queues/caches, no authentication/authorization, no environment/config files, and no CI/CD or deployment infrastructure.

## Canonical Files & Entry Points

- `jalcal.js` — Canonical library implementation and source of truth for public API signatures.
- `test2.js` — Primary assertion-based test suite (fixed historical/edge cases, Nowruz boundaries, leap-year sanity checks, and exhaustive round-trip bijectivity over Gregorian `1900..2500` and Jalali `1300..1700`). Expects `jalcal.js` in the same global scope.
- `test1.js` — Console-output manual self-test script (expects `jalcal.js` in global scope).
- `index.html` — Minimal browser test harness loading `jalcal.js` and `test2.js` (`test1.js` commented out).
- `README.md` — Public overview and docs (contains known drift from `jalcal.js`; see `docs/memory/lessons.md`).
- `LICENSE` — MIT license file (see `docs/memory/decisions.md` and `docs/memory/lessons.md` for header discrepancy).

## Core Runtime & Data Flows

- **Data representation**: Inputs are integer `(year, month, day)` with 1-based months (`1..12`) and days (`1..31`). Conversion and `add*` functions return `[year, month, day]` arrays; `jalaaliDateInfo` and `gregorianDateInfo` return `{ weekday, dayOfYear, weekOfYear }`.
- **Jalali → Gregorian (`jalaaliToGregorian`)**: Computes `jDOY` via `jalaaliDayOfYear`, initializes day counter `d = marchDayOfNowruz(jy) + jDOY - 1` starting at March (`m = 2`) of Gregorian year `gy = jy + 621`, and walks Gregorian months forward with December → January (`gy += 1`) rollover.
- **Gregorian → Jalali (`gregorianToJalaali`)**: Computes `gDOY` via `gregorianDayOfYear` and compares it with `gregorianNewYearDayOfYear(gy - 621, gy)` to determine whether the date falls on/after Nowruz (`jy = gy - 621`) or before Nowruz (`jy = gy - 622`), then maps `jDOY` to `(jm, jd)`.
- **Nowruz anchor calculation (`marchDayOfNowruz`)**: Walks year-by-year from anchor `1399-01-01 = 2020-03-20` (`M = 20`), accumulating `L - 365 - (isGregorianLeap(k + 622) ? 1 : 0)`.

## Commands

- **Run test suite (Node.js)**:
  ```powershell
  node -e "const fs = require('fs'), vm = require('vm'); vm.runInThisContext(fs.readFileSync('jalcal.js', 'utf8')); vm.runInThisContext(fs.readFileSync('test2.js', 'utf8'));"
  ```
  Confirm output ends with `Failed: 0` (`test2.js` does not set a non-zero exit code on failure).
- **Run test suite (Browser)**: Open `index.html` in a browser and check the DevTools console.
- **Build / Lint / Type-check / Deploy**: None configured.

## Coding Conventions & Domain Invariants

- **Style**: Plain ES6+ JavaScript, 2-space indentation, CRLF line endings, global `function` declarations, and bilingual English/Persian inline comments.
- **Behrooz–Birashk mod-128 leap rule (`isJalaaliLeap`)**: Uses `r = (jy + 124) % 128` against the 31-entry `J_REMAINDERS` set; for `jy <= 473`, applies `J_PAREN_REPLACEMENTS` (`{ 25:24, 51:50, 98:97, 120:119 }`).
- **Jalali month lengths (`daysInJalaaliMonth`)**: Months `1..6` = 31 days, `7..11` = 30 days, `12` (Esfand) = 30 in leap years / 29 otherwise.
- **Gregorian leap rule (`isGregorianLeap`)**: Divisible by 4, not by 100 unless divisible by 400.
- **Validated bijective range**: Exhaustively verified in `test2.js` across Jalali `1300..1700` and Gregorian `1900..2500`.

## Risky Areas & Constraints

- **HIGH-risk core functions**: `isJalaaliLeap`, `marchDayOfNowruz`, `gregorianNewYearDayOfYear`, `jalaaliToGregorian`, and `gregorianToJalaali`—any edit requires full `test2.js` validation.
- **Public contract**: Global function names and `[y, m, d]` array returns are the active contract consumed by `test1.js`, `test2.js`, and `index.html`.
- **Known pitfalls**: See `docs/memory/lessons.md` for `README.md` drift, `vm.runInContext` slowdown, license discrepancy, and untested-helper edge cases (`weekStart`, negative `add*Months`).
