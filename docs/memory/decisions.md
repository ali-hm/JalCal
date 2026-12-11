# Architectural & Design Decisions

Decisions recorded here are backed by observable code, documentation, or git history in this repository.

## D1. Direct Integer Arithmetic Without JDN or `Date`
- **Decision**: Compute conversions and date arithmetic directly with calendar integer math rather than converting through Julian Day Numbers (JDN) or JavaScript `Date`.
- **Evidence**: `jalcal.js` header and implementation; `docs/ALGORITHM.md`; `README.md`.
- **Rationale**: Avoids JDN epoch/rounding edge cases and JS `Date` timezone/midnight shifts.

## D2. UT-Aligned Borkowski (1996) O(1) Astronomical Engine (`-61..3177` SH)
- **Decision**: Replace the earlier mod-128 remainder set (`J_REMAINDERS`) and linear `marchDayOfNowruz` walk with Borkowski's 20-entry astronomical break table `J_BREAKS` in `jalCalInfo(jy)` (`-61..3177` SH, throwing `RangeError` outside range).
- **Evidence**: `jalcal.js`, `docs/ALGORITHM.md`, `test/jalcal.test.js`, `test2.js`.
- **Rationale**: The mod-128 rule disagreed with the official University of Tehran `1206..1498` SH leap table on 16 leap years (shifting `1210`, `1214`, `1243`, `1247`, `1276`, `1309`, `1342`, `1375` by 1 day) and was `O(|jy - 1399|)`. Borkowski's table matches UT `1206..1498` and Unicode ICU (`107,016` days) with 0 discrepancies in `O(1)` time.

## D3. Unclamped March Day Calculation & Non-Leap Century Tracking
- **Decision**: Compute `march = 20 + leapJ - leapG` without clamping to `{20, 21}` (ranges `20..22` across `-61..3177` SH).
- **Evidence**: Commit `f5fd3fb` (removed `[20, 21]` clamp); `jalcal.js` `jalCalInfo`; `test2.js` century boundary tests (`2100`, `2203`, `2302`, `2400`).

## D4. Single-File Universal Module & Global Script Distribution
- **Decision**: Keep `jalcal.js` as a single dependency-free file with top-level `function` declarations plus conditional CommonJS (`module.exports = { ... }` object literal for Node.js ESM static analysis), AMD `define`, and `globalThis.JalCal`.
- **Evidence**: `jalcal.js`, `test/jalcal.test.js` module-loading tests, `index.html`, `README.md`.

## D5. `[year, month, day]` Array Return Contract & Non-Throwing Validators
- **Decision**: Preserve `[y, m, d]` array returns for conversions and `add*` functions and `{ weekday, dayOfYear, weekOfYear }` for `*DateInfo` (with `weekStart = 0` = Saturday default); provide non-throwing `isValidJalaaliDate` / `isValidGregorianDate` helpers while throwing `RangeError` when Jalaali years fall outside `-61..3177`.
- **Evidence**: `jalcal.js`, `test/jalcal.test.js`, `test2.js`.

## D6. Zero-Dependency `node:test` + GitHub Actions CI
- **Decision**: Add `test/jalcal.test.js` using Node's built-in `node:test` / `node:assert/strict` and `.github/workflows/test.yml` (Node 20/22/24) without introducing `package.json` or external npm dependencies.
- **Evidence**: `test/jalcal.test.js`, `.github/workflows/test.yml`.

---

## Unverified / Open Decisions

- **Authoritative license (uncertain)**: `LICENSE` (commit `2a3342e`) and `README.md` (commit `2ce5f21`) state **MIT**, whereas the file header in `jalcal.js` (added in commit `2ce5f21`) states **GPLv3**. It is unverified which license the author intends; do not alter either without explicit user direction.
- **Package registry publishing (`package.json`)**: No `package.json` exists yet; unverified whether npm publishing is desired later.
