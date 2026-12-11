# Architectural & Design Decisions

Decisions recorded here are backed by observable code, documentation, or git history in this repository.

## D1. Direct Integer Arithmetic Without JDN or `Date`
- **Decision**: Compute conversions and date arithmetic directly with calendar integer math rather than converting through Julian Day Numbers (JDN) or JavaScript `Date`.
- **Evidence**: `jalcal.js` / `jalcal.mjs` header and implementation; `docs/ALGORITHM.md`; `README.md`.
- **Rationale**: Avoids JDN epoch/rounding edge cases and JS `Date` timezone/midnight shifts.

## D2. Hybrid 8,000-Year Astronomical Engine (`-2621..+5378` SH)
- **Decision**: Combine the O(1) UT-aligned Borkowski (1996) core (`J_BREAKS` / `J_BREAK_LEAPJ` with `1210..1634` SH fast-path for `-61..3177` SH) with a cached **Jean Meeus (Ch. 27) + Espenak/Meeus ΔT + apparent solar noon at 52.5°E** vernal-equinox solver for `-2621..-62` and `3178..5378` SH (or all years under `mode: 'astronomical'`), plus `nowruzOverrides`.
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `docs/ALGORITHM.md`, `test/jalcal.test.js`, `test2.js`.
- **Rationale**: Keeps `1206..1498` SH 100% locked to the official University of Tehran table at O(1) speed while extending accurate conversions across 8,000 years (`-2000..+5999` AD) with zero dependencies and zero JDN.

## D8. Direct O(1) Historical Julian Calendar Support (Pre-1582)
- **Decision**: Add `jalaaliToJulian`, `julianToJalaali`, `isJulianLeap`, `daysInJulianMonth`, and `isValidJulianDate` anchored to `1582-10-15` Gregorian === `1582-10-05` Julian (`1-01-01` SH === `622-03-19` Julian) without using JDN.
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `jalcal.d.ts`, `test/jalcal.test.js`, `README.md`.
- **Rationale**: Historical pre-1582 primary sources use the Julian rather than proleptic Gregorian calendar.

## D3. Unclamped March Day Calculation & Non-Leap Century Tracking
- **Decision**: Compute `march = 20 + jalaaliLeapCount(jy) - leapG` without clamping to `{20, 21}` (ranges `20..22` across `-61..3177` SH).
- **Evidence**: Commit `f5fd3fb` (removed `[20, 21]` clamp); `jalcal.js` `marchDayOfNowruz`; `test2.js` century boundary tests (`2100`, `2203`, `2302`, `2400`).

## D4. Single Canonical Source (`src/`) + Multi-Output Generator (`scripts/build.js` → `dist/`)
- **Decision**: Maintain one canonical JS source (`src/jalcal.js`) and TS source (`src/jalcal.d.ts`), and generate all distribution outputs via a zero-dependency Node.js script (`scripts/build.js`) into `dist/jalcal.js` (single-file browser `<script>` + UMD), `dist/jalcal.cjs` (CommonJS), `dist/jalcal.mjs` (native ESM), and `dist/jalcal.d.ts`, mapped cleanly in `package.json`.
- **Evidence**: `src/jalcal.js`, `src/jalcal.d.ts`, `scripts/build.js`, `dist/*`, `package.json`, `test/jalcal.test.js`.
- **Rationale**: Eliminates manual multi-file duplication and drift between CJS, ESM, and browser builds without introducing any external bundler or dependencies.

## D5. `[year, month, day]` Tuple Contract, Optional Strict Mode, Formatting, Parsing & `Date` Adapters
- **Decision**: Preserve `[y, m, d]` array returns and `{ weekday, dayOfYear, weekOfYear }` (with `weekStart = 0` = Saturday default); add non-throwing `isValidJalaaliDate`/`isValidGregorianDate`, optional `{ strict: true }` validation on conversions/`parseJalaali`/`toDate`, single-pass token formatting (`formatJalaali`/`formatGregorian`), `parseJalaali`, and `fromDate`/`toDate`.
- **Evidence**: `jalcal.js`, `jalcal.mjs`, `jalcal.d.ts`, `test/jalcal.test.js`, `test2.js`.

## D6. Zero-Dependency `node:test` + GitHub Actions CI
- **Decision**: Maintain `test/jalcal.test.js` using Node's built-in `node:test` / `node:assert/strict` and `.github/workflows/test.yml` (Node 20/22/24) without external npm dependencies.
- **Evidence**: `test/jalcal.test.js`, `.github/workflows/test.yml`, `package.json`.

## D7. MIT License Standardized Across All Files
- **Decision**: Standardize all license notices (`LICENSE`, `README.md`, `package.json`, `src/jalcal.js`, `dist/*`) on **MIT** (reconciling the earlier GPLv3 header in `jalcal.js`).
- **Evidence**: User-approved decision in session (`I want MIT`), `LICENSE`, `package.json`, `src/jalcal.js`, `dist/*`, `README.md`.

## D9. Checked Generated Artifacts Under `dist/`
- **Decision**: Keep generated `dist/*` files committed and verify byte-for-byte freshness in CI and `node --test` via `scripts/build.js --check`, so raw GitHub/browser consumers can load `dist/jalcal.js` or `dist/jalcal.mjs` directly without running a build step.
- **Evidence**: `scripts/build.js`, `.github/workflows/test.yml`, `test/jalcal.test.js`, `index.html`.
