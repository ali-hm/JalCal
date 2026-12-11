# Lessons Learned & Known Gotchas

Surprising or costly-to-rediscover findings verified from code, tests, and git history.

## 1. Never Clamp Nowruz March Day to `{20, 21}`
- **Finding**: Clamping Nowruz to March `20..21` breaks bijectivity after Gregorian non-leap century years (`2100`, `2200`, `2300`), where Nowruz can fall on March 22.
- **Evidence**: Commit `f5fd3fb` and `marchDayOfNowruz(jy)` (`march` ranges `20..22` across `-61..3177` SH).

## 2. Upper Boundary Guard in `gregorianToJalaali` (`jy = J_MAX_YEAR` = `5378`)
- **Finding**: Dates in early `6000` AD (before Nowruz `5379`) have `jyCandidate = gy - 621 = 5379 = J_MAX_YEAR + 1`. Calling `marchDayOfNowruz(5379)` naively throws `RangeError` for valid `5378` dates.
- **Solution**: In `gregorianToJalaali`, `gm < 3` jumps straight to `jy = gy - 622`, and for `gm >= 3` when `jyCandidate === J_MAX_YEAR + 1`, `nwdCurr` is derived from `J_MAX_YEAR` (`5378`) directly so dates before Nowruz `5379` convert to `5378`, while dates on/after Nowruz `5379` throw `RangeError`.
- **Julian boundary note**: Around `-2000` AD, the Julian calendar lags proleptic Gregorian by 17 days (so Julian `-2000-01-01` maps to Gregorian `-2001-12-15` = `-2622` SH, 1 year before `J_MIN_YEAR = -2621`).

## 3. Node.js Native ESM Named Exports & `src/` → `dist/` Build Parity
- **Finding**: Node.js native `import { ... } from './dist/jalcal.cjs'` (or `./dist/jalcal.js`) uses `cjs-module-lexer`, which only detects named exports when `module.exports = { ... }` is assigned a direct object literal with static property keys (avoid dynamic loops or computed keys on `module.exports`).
- **Parity guard**: Never edit `dist/*` directly. Edit `src/jalcal.js` / `src/jalcal.d.ts` and run `npm run build`. `npm run build:check` and `test/jalcal.test.js` verify `dist/jalcal.{js,cjs,mjs,d.ts}` match `src/`.
- **Cross-platform EOLs**: Git stores tracked text files as LF (`i/lf`), so Windows (`core.autocrlf = true`) checks out CRLF while Linux CI checks out LF. `scripts/build.js` preserves the source file's line endings on write and normalizes EOLs during `--check` to avoid false cross-platform failures.

## 4. `vm.createContext` Realms vs. `node:assert/strict` (`deepEqual`)
- **Finding**: Arrays returned from a `vm.createContext` sandbox have a different `Array.prototype` than the host Node.js realm, causing `assert.deepStrictEqual` (`node:assert/strict`'s `deepEqual`) to fail unless wrapped in `Array.from(...)`. Also, running huge multi-century loops inside `vm.runInContext` is much slower than `vm.runInThisContext` or direct `node test2.js`.

## 5. Mod-128 vs. University of Tehran Official Table (`1206..1498` SH)
- **Finding**: The legacy mod-128 `J_REMAINDERS` table diverged from the official UT (`calendar.ut.ac.ir`) leap table on 16 years (`1209/1210`, `1213/1214`, `1242/1243`, `1246/1247`, `1275/1276`, `1308/1309`, `1341/1342`, `1374/1375`). Replaced with Borkowski's (1996) `J_BREAKS` table (`0` differences across all `107,016` days of `1206..1498` SH vs. UT and Unicode ICU).
- **Note**: Beyond `1498` SH, `1503` SH (`2124` AD) has an equinox within a fraction of a minute of Tehran noon, so ICU and Borkowski diverge at `1503` and `1602`.

## 6. Format Token Ordering & JS `Date` Year `0..99` Gotchas
- **Single-pass token regex**: Sequential `.replace()` calls corrupt month/weekday names containing token letters (`Mordad`, `Khordad`, `Monday`, `December`). Keep `formatCalendarDate` as a single `.replace(FORMAT_TOKEN_RE, ...)` pass.
- **`Date` years `0..99`**: `new Date(Date.UTC(y, m, d))` maps years `0..99` to `1900..1999`, and `Date.UTC(0, 1, 29)` overflows Feb 29 in 1900. `toDate` avoids this by calling `dt.setUTCFullYear(g[0], g[1] - 1, g[2])` / `dt.setFullYear(g[0], g[1] - 1, g[2])` atomically.
