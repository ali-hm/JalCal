# Lessons Learned & Known Gotchas

Surprising or costly-to-rediscover findings verified from code, tests, and git history.

## 1. Never Clamp Nowruz March Day to `{20, 21}`
- **Finding**: Clamping Nowruz to March `20..21` breaks bijectivity after Gregorian non-leap century years (`2100`, `2200`, `2300`), where Nowruz can fall on March 22.
- **Evidence**: Commit `f5fd3fb` and `marchDayOfNowruz(jy)` (`march` ranges `20..22` across `-61..3177` SH).

## 2. Upper Boundary Guard in `gregorianToJalaali` (`jy = 3177` / `gy = 3799`)
- **Finding**: Dates in early `3799` AD (e.g., `3177-12-29` = `3799-03-19`) have `jyCandidate = gy - 621 = 3178`, which is 1 above `J_MAX_YEAR = 3177`. Calling `marchDayOfNowruz(3178)` naively throws `RangeError` for valid `3177` dates.
- **Solution**: In `gregorianToJalaali`, `gm < 3` jumps straight to `jy = gy - 622`, and for `gm >= 3` when `jyCandidate === J_MAX_YEAR + 1`, `nwdCurr` is derived from `J_MAX_YEAR` (`3177`) directly so `<= 3799-03-19` converts to `3177` while `>= 3799-03-20` throws `RangeError`.

## 3. Node.js Native ESM Named Exports & `jalcal.js` / `jalcal.mjs` Parity
- **Finding**: Node.js native `import { ... } from './jalcal.js'` uses `cjs-module-lexer`, which only detects named exports when `module.exports = { ... }` is assigned a direct object literal with static property keys (avoid dynamic loops or computed keys on `module.exports`).
- **Parity guard**: `test/jalcal.test.js` asserts byte-for-byte identity of everything before `// ---------- Exports ----------` between `jalcal.js` and `jalcal.mjs` so browser `<script type="module">` never drifts from `jalcal.js`.

## 4. `vm.createContext` Realms vs. `node:assert/strict` (`deepEqual`)
- **Finding**: Arrays returned from a `vm.createContext` sandbox have a different `Array.prototype` than the host Node.js realm, causing `assert.deepStrictEqual` (`node:assert/strict`'s `deepEqual`) to fail unless wrapped in `Array.from(...)`. Also, running huge multi-century loops inside `vm.runInContext` is much slower than `vm.runInThisContext` or direct `node test2.js`.

## 5. Mod-128 vs. University of Tehran Official Table (`1206..1498` SH)
- **Finding**: The legacy mod-128 `J_REMAINDERS` table diverged from the official UT (`calendar.ut.ac.ir`) leap table on 16 years (`1209/1210`, `1213/1214`, `1242/1243`, `1246/1247`, `1275/1276`, `1308/1309`, `1341/1342`, `1374/1375`). Replaced with Borkowski's (1996) `J_BREAKS` table (`0` differences across all `107,016` days of `1206..1498` SH vs. UT and Unicode ICU).
- **Note**: Beyond `1498` SH, `1503` SH (`2124` AD) has an equinox within a fraction of a minute of Tehran noon, so ICU and Borkowski diverge at `1503` and `1602`.

## 6. Format Token Ordering & JS `Date` Year `0..99` Gotchas
- **Single-pass token regex**: Sequential `.replace()` calls corrupt month/weekday names containing token letters (`Mordad`, `Khordad`, `Monday`, `December`). Keep `formatCalendarDate` as a single `.replace(FORMAT_TOKEN_RE, ...)` pass.
- **`Date` years `0..99`**: `new Date(Date.UTC(y, m, d))` maps years `0..99` to `1900..1999`, and `Date.UTC(0, 1, 29)` overflows Feb 29 in 1900. `toDate` avoids this by calling `dt.setUTCFullYear(g[0], g[1] - 1, g[2])` / `dt.setFullYear(g[0], g[1] - 1, g[2])` atomically.
