# Changelog

All notable changes to JalCal are documented in this file using calendar-based monthly sections.

## [2026-12]

### Added
- Extended supported Jalali range from `-61..3177` SH to **8,000 years (`-2621..+5378` SH / `-2000..+5999` AD)** via a cached **Meeus (Ch. 27) + Espenak/Meeus ΔT + apparent solar noon at 52.5°E** vernal-equinox solver (`mode: 'hybrid' | 'astronomical'`), plus `nowruzOverrides` for custom or future official calendar announcements.
- Added direct O(1), JDN-free historical Julian calendar APIs (`jalaaliToJulian`, `julianToJalaali`, `isJulianLeap`, `daysInJulianMonth`, `isValidJulianDate`) for accurate pre-1582 conversions.
- Single-file universal module and script support in `jalcal.js` (CommonJS `require`, Node.js native ESM `import` named/default exports, AMD `define`, and browser/global `<script>` bare globals + `globalThis.JalCal`), plus native ESM entry `jalcal.mjs` (for `<script type="module">` and ESM environments), TypeScript declarations `jalcal.d.ts`, and zero-dependency `package.json`.
- Added `formatJalaali` and `formatGregorian` with single-pass pattern token formatting (`YYYY`, `YY`, `MMMM`, `MMM`, `MM`, `M`, `DDDD`, `DDD`, `DD`, `D`, `dddd`, `ddd`, `d`, `WW`, `W`, `[escaped]`), `fa`/`en` locales, and optional `persianDigits` / `weekStart`.
- Added `parseJalaali` (supports ASCII, Persian `۰-۹`, and Arabic-Indic `٠-٩` digits with `-`, `/`, `.` separators and optional `{ strict: true }`) and JS `Date` adapters `fromDate` / `toDate`.
- Added `isValidJalaaliDate`, `isValidGregorianDate`, `daysInGregorianMonth`, leap-year aliases `isJalaliLeapYear` / `isGregorianLeapYear`, and optional `{ strict: true }` validation on `jalaaliToGregorian` / `gregorianToJalaali`.
- Added explicit `RangeError` guards for out-of-range or non-integer Jalaali years (`-61..3177` supported window).
- Added automated `node:test` suite (`test/jalcal.test.js`) and GitHub Actions CI workflow (`.github/workflows/test.yml`) covering module loading, official University of Tehran `1206..1498` SH leap years, Unicode ICU cross-checks, formatting/parsing/`Date` helpers, and ±1,000-year round-trip/continuity checks (`400..2450` SH / `1022..3072` AD).

### Changed
- Consolidated the library into a single canonical codebase (`src/jalcal.js` and `src/jalcal.d.ts`) with a zero-dependency build script (`scripts/build.js`) generating `dist/jalcal.js` (browser `<script>` / UMD), `dist/jalcal.cjs` (CommonJS), `dist/jalcal.mjs` (native ESM), and `dist/jalcal.d.ts` (TypeScript types), removing duplicated root files.
- Replaced the mod-128 leap-year rule and linear `O(|jy - 1399|)` Nowruz walk with a direct, JDN-free **O(1)** astronomical engine using Borkowski's (1996) 20-entry break table, matching the official University of Tehran (`calendar.ut.ac.ir`) and `time.ir` calendars across `1206..1498` SH and extending accurate conversions to `-61..3177` SH.
- Optimized hot paths to zero-allocation scalar O(1) execution: added a `1210..1634` SH fast-path and precomputed `J_BREAK_LEAPJ` offsets, skipped redundant Nowruz checks for Jan/Feb in `gregorianToJalaali`, replaced Gregorian day-of-year decoding with a branchless O(1) formula, and made `diff*Days` / `add*Days` O(1).
- Reconciled the license header in `jalcal.js` to MIT to match `LICENSE` and `README.md`.

### Fixed
- Fixed 16 leap-year / Nowruz discrepancies vs. the University of Tehran `1206..1498` SH table (including `1309`, `1342`, and `1375` Nowruz/leap years and proleptic epoch `1-01-01 = 622-03-22`).
- Fixed double-decrement of the year in `addJalaaliMonths` and `addGregorianMonths` when subtracting months across year boundaries.
- Fixed `getWeekOfYear`, `jalaaliDateInfo`, and `gregorianDateInfo` to default `weekStart` to `0` (Saturday) and anchor week numbering to day 1 of the year so weeks never increment mid-week.
- Normalized negative-year handling in `gregorianWeekday` and `gregorianDaysBeforeYear`.
