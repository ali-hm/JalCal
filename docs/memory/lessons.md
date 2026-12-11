# Lessons Learned & Known Gotchas

Surprising or costly-to-rediscover findings verified from code, tests, and git history.

## 1. Never Clamp `marchDayOfNowruz(jy)` to `{20, 21}`
- **Finding**: Clamping `M` to `[20, 21]` breaks bijectivity after Gregorian non-leap century years (`2100`, `2200`, `2300`), where Nowruz shifts to March 19 or March 22.
- **Evidence**: Commit `f5fd3fb` removed the clamp and added `1581-12-30 -> 2203-03-21` and `1680-12-30 -> 2302-03-21` to `test2.js`; `test2.js` lines 61–77 also expect `2033..2099` Esfand 29 on March 19.
- **Note**: The inline comment above `marchDayOfNowruz` in `jalcal.js` (`فقط 20 یا 21`) is stale.

## 2. Node.js Test Runner Performance (`vm.runInThisContext` vs `vm.createContext`)
- **Finding**: Running `test2.js` inside `vm.createContext` / `vm.runInContext` is dramatically slower (times out past 10s), whereas `vm.runInThisContext` finishes all 366,132 assertions in ~5 seconds.
- **Cause**: `test2.js` loops exhaustively over `1900..2500` Gregorian and `1300..1700` Jalali, and `marchDayOfNowruz` repeatedly calls global `isJalaaliLeap`/`isGregorianLeap` inside its linear loop, incurring heavy cross-context proxy/lookup overhead under `vm.runInContext`.

## 3. `test2.js` Exits `0` Even When Assertions Fail
- **Finding**: Line 210 of `test2.js` (`//if (FAIL > 0) { process.exitCode = 1; }`) is commented out.
- **Impact**: A failing Node.js run will still exit with code `0`; always verify `❌ Failed: 0` in output.

## 4. `README.md` Drift from `jalcal.js`
- **Function names**: `README.md` documents `isJalaliLeapYear` and `isGregorianLeapYear`; `jalcal.js` defines `isJalaaliLeap` and `isGregorianLeap`.
- **Input validation**: `README.md` states days are validated against month length and leap years; `jalcal.js` currently performs no input validation and does not throw `RangeError`.
- **Commented-out examples**: `README.md` contains commented-out ESM/CJS/UMD, `{ jy, jm, jd }` object-return, TypeScript, and `O(1)` claims that do not match `jalcal.js`.

## 5. Complexity & Year-Range Assumptions in `jalcal.js`
- `marchDayOfNowruz(jy)` is `O(|jy - 1399|)` (linear walk from anchor year `1399`), not `O(1)`.
- `diffJalaaliDays` and `diffGregorianDays` loop from year `1` (`O(year)`) and assume positive years (`>= 1`).
- `isJalaaliLeap(jy)` uses `(jy + 124) % 128` without normalizing negative modulo results (`jy < -124`), unlike the unused `jResidue128(jy)` helper in `jalcal.js`.

## 6. Observed Defects in Untested Helpers (`jalcal.js`)
Neither `getWeekOfYear`/`*DateInfo` nor negative `add*Months` is exercised by `test2.js`:
- **`weekStart` default mismatch**: `gregorianWeekday` (Zeller) returns `0 = Saturday .. 6 = Friday`, but `getWeekOfYear`, `jalaaliDateInfo`, and `gregorianDateInfo` default `weekStart = 6` with comment `پیش‌فرض=شنبه` (default=Saturday), which actually selects Friday (`6`) instead of Saturday (`0`).
- **Negative `months` double-decrement in `addJalaaliMonths` / `addGregorianMonths`**: When `months < 0` and `total = (m - 1 + months)` is negative and not a multiple of 12, `Math.floor(total / 12)` already decrements the year, and `if (m <= 0) { m += 12; y--; }` decrements it a second time.

## 7. License Notice Discrepancy
- `LICENSE` and `README.md` state MIT, while `jalcal.js` lines 1–19 contain a GPLv3 header. Do not alter license notices without explicit user instruction.
