# Lessons Learned & Known Gotchas

Surprising or costly-to-rediscover findings verified from code, tests, and git history.

## 1. Never Clamp Nowruz March Day to `{20, 21}`
- **Finding**: Clamping Nowruz to March `20..21` breaks bijectivity after Gregorian non-leap century years (`2100`, `2200`, `2300`), where Nowruz can fall on March 22.
- **Evidence**: Commit `f5fd3fb` and `jalCalInfo(jy)` (`march` ranges `20..22` across `-61..3177` SH).

## 2. Upper Boundary Guard in `gregorianToJalaali` (`jy = 3177` / `gy = 3799`)
- **Finding**: Dates in early `3799` AD (e.g., `3177-12-29` = `3799-03-19`) have `jyCandidate = gy - 621 = 3178`, which is 1 above `J_MAX_YEAR = 3177`. Calling `jalCalInfo(3178)` naively throws `RangeError` for valid `3177` dates.
- **Solution**: In `gregorianToJalaali`, when `jyCandidate === J_MAX_YEAR + 1`, derive `nwdCurr` from `J_MAX_YEAR` (`3177`) directly so `<= 3799-03-19` converts to `3177`, while `>= 3799-03-20` throws `RangeError`.

## 3. Node.js Native ESM Named Exports from Single-File CJS
- **Finding**: Node.js native `import { ... } from './jalcal.js'` uses `cjs-module-lexer`, which only detects named exports when `module.exports = { ... }` is assigned a direct object literal with static property keys (avoid dynamic loops or computed keys on `module.exports`).

## 4. `vm.createContext` Realms vs. `node:assert/strict` (`deepEqual`)
- **Finding**: Arrays returned from a `vm.createContext` sandbox have a different `Array.prototype` than the host Node.js realm, causing `assert.deepStrictEqual` (`node:assert/strict`'s `deepEqual`) to fail unless wrapped in `Array.from(...)`. Also, running huge multi-century loops inside `vm.runInContext` is much slower than `vm.runInThisContext` or direct `node test2.js`.

## 5. Mod-128 vs. University of Tehran Official Table (`1206..1498` SH)
- **Finding**: The legacy mod-128 `J_REMAINDERS` table diverged from the official UT (`calendar.ut.ac.ir`) leap table on 16 years (`1209/1210`, `1213/1214`, `1242/1243`, `1246/1247`, `1275/1276`, `1308/1309`, `1341/1342`, `1374/1375`). Replaced in `jalcal.js` with Borkowski's (1996) `J_BREAKS` table (`0` differences across all `107,016` days of `1206..1498` SH vs. UT and Unicode ICU).
- **Note**: Beyond `1498` SH, `1503` SH (`2124` AD) has an equinox within a fraction of a minute of Tehran noon, so ICU and Borkowski diverge at `1503` and `1602`.

## 6. Resolved Helper Bugs (Covered by Regression Tests)
- `addJalaaliMonths` / `addGregorianMonths`: Previously double-decremented the year on negative `months` (`total < 0` not divisible by 12); fixed with `((total % 12) + 12) % 12 + 1`.
- `getWeekOfYear` / `*DateInfo`: Previously defaulted `weekStart = 6` (Friday) and computed offset from the target day's weekday; fixed to `weekStart = 0` (Saturday) anchored to day 1's weekday.
- `test2.js` exit code: Previously had `process.exitCode = 1` commented out; now sets `process.exitCode = 1` on failures.

## 7. Remaining License Notice Discrepancy
- `LICENSE` and `README.md` state MIT, while `jalcal.js` lines 1–19 contain a GPLv3 header. Do not alter license notices without explicit user instruction.
