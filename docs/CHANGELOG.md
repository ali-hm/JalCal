# Changelog

All notable changes to JalCal are documented in this file using calendar-based monthly sections.

## [2026-12]

### Added
- Single-file universal module and script support in `jalcal.js`: works as CommonJS (`require`), Node.js native ESM (`import` named and default exports), AMD (`define`), and browser/global `<script>` (bare top-level functions plus `globalThis.JalCal`).
- Added `isValidJalaaliDate`, `isValidGregorianDate`, `daysInGregorianMonth`, and leap-year aliases `isJalaliLeapYear` and `isGregorianLeapYear`.
- Added explicit `RangeError` guards for out-of-range or non-integer Jalaali years (`-61..3177` supported window).
- Added automated `node:test` suite (`test/jalcal.test.js`) and GitHub Actions CI workflow (`.github/workflows/test.yml`) covering module loading, official University of Tehran `1206..1498` SH leap years, Unicode ICU cross-checks, and ±1,000-year round-trip/continuity checks (`400..2450` SH / `1022..3072` AD).

### Changed
- Replaced the mod-128 leap-year rule and linear `O(|jy - 1399|)` Nowruz walk with a direct, JDN-free **O(1)** astronomical engine using Borkowski's (1996) 20-entry break table, matching the official University of Tehran (`calendar.ut.ac.ir`) and `time.ir` calendars across `1206..1498` SH and extending accurate conversions to `-61..3177` SH.
- Optimized `gregorianDayOfYear`, `jalaaliToGregorian`, `gregorianToJalaali`, `diffJalaaliDays`, `diffGregorianDays`, `addJalaaliDays`, and `addGregorianDays` to **O(1)** time with zero temporary array allocations on hot paths.

### Fixed
- Fixed 16 leap-year / Nowruz discrepancies vs. the University of Tehran `1206..1498` SH table (including `1309`, `1342`, and `1375` Nowruz/leap years and proleptic epoch `1-01-01 = 622-03-22`).
- Fixed double-decrement of the year in `addJalaaliMonths` and `addGregorianMonths` when subtracting months across year boundaries.
- Fixed `getWeekOfYear`, `jalaaliDateInfo`, and `gregorianDateInfo` to default `weekStart` to `0` (Saturday) and anchor week numbering to day 1 of the year so weeks never increment mid-week.
- Normalized negative-year handling in `gregorianWeekday` and `gregorianDaysBeforeYear`.
