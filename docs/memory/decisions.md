# Architectural & Design Decisions

Decisions recorded here are backed by observable code, documentation, or git history in this repository.

## D1. Direct Integer Arithmetic Without JDN or `Date`
- **Decision**: Compute conversions and date arithmetic directly with calendar integer math rather than converting through Julian Day Numbers (JDN) or JavaScript `Date`.
- **Evidence**: `jalcal.js` / `jalcal.mjs` header and implementation; `docs/ALGORITHM.md`; `README.md`.
- **Rationale**: Avoids JDN epoch/rounding edge cases and JS `Date` timezone/midnight shifts.

## D2. UT-Aligned Borkowski (1996) O(1) Astronomical Engine (`-61..3177` SH)
- **Decision**: Use Borkowski's 20-entry astronomical break table (`J_BREAKS` + precomputed `J_BREAK_LEAPJ`) with scalar zero-allocation helpers (`jalaaliLeapCount`, `isJalaaliLeap`) and a loop-free fast-path for `1210..1634` SH (`-61..3177` SH supported, throwing `RangeError` outside range).
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `docs/ALGORITHM.md`, `test/jalcal.test.js`, `test2.js`.
- **Rationale**: Matches the official University of Tehran `1206..1498` SH leap table and Unicode ICU (`107,016` days) with 0 discrepancies in `O(1)` time.

## D3. Unclamped March Day Calculation & Non-Leap Century Tracking
- **Decision**: Compute `march = 20 + jalaaliLeapCount(jy) - leapG` without clamping to `{20, 21}` (ranges `20..22` across `-61..3177` SH).
- **Evidence**: Commit `f5fd3fb` (removed `[20, 21]` clamp); `jalcal.js` `marchDayOfNowruz`; `test2.js` century boundary tests (`2100`, `2203`, `2302`, `2400`).

## D4. Universal Single-File `jalcal.js` + Native ESM `jalcal.mjs` + `jalcal.d.ts` + Zero-Dep `package.json`
- **Decision**: Distribute `jalcal.js` (top-level `<script>` globals, `globalThis.JalCal`, AMD `define`, CommonJS `module.exports = { ... }` for Node.js ESM static analysis) alongside `jalcal.mjs` (native browser `<script type="module">` / ESM with identical shared core), `jalcal.d.ts` (TypeScript types), and zero-dependency `package.json`.
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `jalcal.d.ts`, `package.json`, `test/jalcal.test.js` parity & module-loading tests.

## D5. `[year, month, day]` Tuple Contract, Optional Strict Mode, Formatting, Parsing & `Date` Adapters
- **Decision**: Preserve `[y, m, d]` array returns and `{ weekday, dayOfYear, weekOfYear }` (with `weekStart = 0` = Saturday default); add non-throwing `isValidJalaaliDate`/`isValidGregorianDate`, optional `{ strict: true }` validation on conversions/`parseJalaali`/`toDate`, single-pass token formatting (`formatJalaali`/`formatGregorian`), `parseJalaali`, and `fromDate`/`toDate`.
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `jalcal.d.ts`, `test/jalcal.test.js`, `test2.js`.

## D6. Zero-Dependency `node:test` + GitHub Actions CI
- **Decision**: Maintain `test/jalcal.test.js` using Node's built-in `node:test` / `node:assert/strict` and `.github/workflows/test.yml` (Node 20/22/24) without external npm dependencies.
- **Evidence**: `test/jalcal.test.js`, `.github/workflows/test.yml`, `package.json`.

## D7. MIT License Standardized Across All Files
- **Decision**: Standardize all license notices (`LICENSE`, `README.md`, `package.json`, `jalcal.js`, `jalcal.mjs`) on **MIT** (reconciling the earlier GPLv3 header in `jalcal.js`).
- **Evidence**: User-approved decision in session (`I want MIT`), `LICENSE`, `package.json`, `jalcal.js`, `jalcal.mjs`, `README.md`.
