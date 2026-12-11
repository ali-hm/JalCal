# JalCal Algorithm & Authoritative References

## 1. Design Goal

JalCal converts dates directly between the **Gregorian** and **Jalali (Solar Hijri / Persian)** calendars using pure integer calendar arithmetic:

- **No Julian Day Number (JDN) intermediate step**: Dates are never converted to or from JDN, avoiding epoch-offset mistakes and floating-point rounding drift.
- **No `Date` dependency**: All calculations operate on `(year, month, day)` integer tuples, avoiding timezone and local-midnight shifts.
- **O(1) time and zero hot-path allocations**: Year metadata, conversions, day-of-year, weekday, week-of-year, day additions, and day differences all run in constant time without intermediate array allocations.

---

## 2. Authoritative References

1. **University of Tehran, Institute of Geophysics — Calendar Center (`https://calendar.ut.ac.ir`)**
   - Official statutory authority for the Iranian Solar Hijri calendar.
   - Reference document: *KabiseShamsi1206-1498* (official table of common and leap Solar Hijri years from `1206` to `1498` SH, research by Hojjatoleslam Mehdi Sohrabi under the Calendar Center Council) — archived locally at [docs/references/UT-KabiseShamsi-1206-1498.pdf](references/UT-KabiseShamsi-1206-1498.pdf).
   - Basis: True astronomical vernal equinox relative to apparent solar noon at the official Iranian reference meridian (`52.5°E`, Iran Standard Time `UTC+03:30`). If the vernal equinox occurs before apparent solar noon, that day is `1 Farvardin` (Nowruz); otherwise `1 Farvardin` is the next day.
   - Stops at `1498` SH because `1503` SH (`2124` AD) has an equinox within a fraction of a minute of Tehran noon, making longer-range civil predictions sensitive to long-term Earth rotation (`ΔT`).

2. **Kazimierz M. Borkowski (1996)**
   - *"The Persian calendar for 3000 years"*, *Earth, Moon, and Planets*, Vol. 74, pp. 223–230 (`https://www.astro.uni.torun.pl/~kb/Papers/EMP/PersianC-EMP.htm`) — archived locally at [docs/references/Borkowski-1996-PersianC-EMP.htm](references/Borkowski-1996-PersianC-EMP.htm).
   - Provides the 20-entry astronomical sub-cycle break table `J_BREAKS` covering Solar Hijri years **`-61..3177`** (`560..3798` AD), matching the University of Tehran's astronomical leap-year sequence across the entire `1206..1498` SH official window with zero discrepancies.

3. **Cross-Verification Sources**
   - **`https://www.time.ir`**: Public Iranian reference calendar aligned with the Institute of Geophysics Calendar Center.
   - **Unicode CLDR / ICU (`Intl.DateTimeFormat('en-US-u-ca-persian')`)**: Standard internationalization calendar data verified against `jalcal.js` across every day of `1206..1498` SH (`107,016` days, `0` differences).

---

## 3. Why Pure Fixed-Cycle Rules (Mod-128 / 2820-Year Birashk) Diverged

Pure arithmetic approximations (such as the earlier mod-128 remainder table or Birashk's 2820-year formula) drift from astronomical Nowruz timing at 33-year / 29-year transition boundaries:

- Inside the official University of Tehran `1206..1498` SH window, the earlier mod-128 remainder set disagreed on **16 leap years**, shifting Nowruz and all 365 days of 8 years by 1 day (`1210`, `1214`, `1243`, `1247`, `1276`, `1309`, `1342`, `1375`).
  - Example: `1374` is common and **`1375` is leap** (`1375-01-01 = 1996-03-20`, `1375-12-30 = 1997-03-20`) per UT, `time.ir`, and ICU; the mod-128 set inverted `1374`/`1375`.
  - Similarly, `1309` (`1930-03-21`) and `1342` (`1963-03-21`) are 5-year (*khomasi*) leap years in UT, `time.ir`, and ICU, not `1308` / `1341`.
- Birashk's 2820-year arithmetic formula also diverges in the modern era (notably marking `1403` common and `1404` leap, whereas UT / `time.ir` / JalCal correctly mark **`1403` leap** and **`1404` common**).

---

## 4. Official UT Leap Years (`1206..1498` SH)

All **71 leap years** in the University of Tehran table (with **5-year leap transitions** in bold):

- **1206–1249**: **1210**, 1214, 1218, 1222, 1226, 1230, 1234, 1238, **1243**, 1247
- **1250–1299**: 1251, 1255, 1259, 1263, 1267, 1271, **1276**, 1280, 1284, 1288, 1292, 1296
- **1300–1349**: 1300, 1304, **1309**, 1313, 1317, 1321, 1325, 1329, 1333, 1337, **1342**, 1346
- **1350–1399**: 1350, 1354, 1358, 1362, 1366, 1370, **1375**, 1379, 1383, 1387, 1391, 1395, 1399
- **1400–1449**: 1403, **1408**, 1412, 1416, 1420, 1424, 1428, 1432, 1436, **1441**, 1445, 1449
- **1450–1498**: 1453, 1457, 1461, 1465, 1469, **1474**, 1478, 1482, 1486, 1490, 1494, 1498

---

## 5. Mathematical Specification (`jalcal.js` / `jalcal.mjs`)

### 5.1 Hybrid 8,000-Year Engine (`-2621..+5378` SH)

JalCal combines a fast integer core for `-61..3177` SH with a cached astronomical equinox solver outside that window (or for all years when `mode: 'astronomical'` is passed), plus optional `nowruzOverrides`:

1. **Borkowski Fast-Path (`-61..3177` SH, `560..3799` AD)**:
   Break table and precomputed cumulative leap counts:

```js
J_BREAKS      = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]
J_BREAK_LEAPJ = [-14, 3, 10,  49, 104, 167, 184, 199,  270,  287,  294,  397,  500,  509,  532,  549,  564,  581,  596,  771]
```

   - **Modern shortcut (`1210..1634` SH / `1831..2255` AD)**: Since `J_BREAKS` has no break between `1210` and `1635` (`baseLeapJ = 294`), calls in `1210..1634` skip the break-table scan completely and compute `leapJ` and `isLeap` directly in scalar arithmetic with zero object allocation.
   - Outside `1210..1634`, locate `[J_BREAKS[i-1], J_BREAKS[i])` using precomputed `J_BREAK_LEAPJ[i-1]`, compute `leapG`, and derive `march = 20 + leapJ - leapG`.

2. **Astronomical Vernal Equinox Solver (`-2621..-62` & `3178..5378` SH, or `mode: 'astronomical'`)**:
   - **Equinox time (TT)**: Jean Meeus, *Astronomical Algorithms* (Ch. 27, Tables 27.A for `gy < 1000` and 27.B for `gy >= 1000` + 24 periodic terms).
   - **Earth rotation ($\Delta T = \text{TT} - \text{UT}$)**: Espenak & Meeus (2006) piecewise polynomial approximation across `-2000..+6000` AD.
   - **Apparent solar noon at Tehran meridian (`52.5°E`)**: At true vernal equinox ($\lambda_\odot = 0^\circ$, apparent RA $= 0$), the Equation of Time equals the signed mean solar longitude $L_0 / 360$ days, so:
     $$\text{march} = \left\lfloor d_{\text{UT}} + \frac{52.5^\circ + L_0}{360^\circ} - d_{\text{Mar 0}} + 0.5 \right\rfloor$$
   - Results are cached per Gregorian year in `ASTRO_NOWRUZ_CACHE` (`Map`) for O(1) repeat access, and match all 293 years of UT `1206..1498` SH with zero differences.
   - Leap status for any non-Borkowski / overridden year is derived directly from consecutive Nowruz gaps: `nowruzAbs(jy + 1) - nowruzAbs(jy) === 366`.

### 5.2 Direct Conversions (No JDN)

- **Jalali → Gregorian (`jalaaliToGregorian(jy, jm, jd)`)**:
  - `jDOY = (jm <= 6) ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd`
  - In `gy = jy + 621`, `March 1` is Gregorian day-of-year `(gYearLen - 305)` where `gYearLen = isGregorianLeap(gy) ? 366 : 365`.
  - Target Gregorian day-of-year relative to `gy`:
    $$\text{gDOY} = (\text{gYearLen} - 306) + \text{march} + \text{jDOY} - 1$$
  - If `gDOY <= gYearLen`, map `(gy, gDOY)` to `(gy, gm, gd)`; otherwise roll over to `(gy + 1, gDOY - gYearLen)` using a branchless O(1) day-of-year formula (`m = trunc(((gDOY - leap - 60) * 5 + 2) / 153) + 2` for March–December).

- **Gregorian → Jalali (`gregorianToJalaali(gy, gm, gd)`)**:
  - When `gm < 3` (January–February), the date always precedes Nowruz, so the algorithm skips computing `nwdCurr` and resolves directly from `jy = gy - 622` and `prevG = gy - 1`.
  - Otherwise, compute `gDOY` via static cumulative month offsets `G_MONTH_OFFSETS` + leap adjustment and compare against `gregorianNewYearDayOfYear(gy - 621, gy) = (isGregorianLeap(gy) ? 60 : 59) + march(gy - 621)`:
    - If `gDOY >= nwdCurr`: `jy = gy - 621`, `jDOY = gDOY - nwdCurr + 1`.
    - Otherwise: `jy = gy - 622`, `jDOY = (prevGYearLen - nwdPrev + 1) + gDOY`.
  - (At the upper boundary `gy - 621 === 5379`, `nwdCurr` is derived directly from `5378` without querying `5379` so all days through `5378-12-29/30` convert cleanly.)

- **Historical Julian Calendar (`jalaaliToJulian` / `julianToJalaali`)**:
  - Uses direct cumulative day counts `julianDaysBeforeYear(y) = 365(y - 1) + Math.floor((y - 1) / 4) - 2` (with Julian leap rule `y % 4 === 0`), anchored so proleptic Gregorian `1582-10-15` equals Julian `1582-10-05` and `1-01-01` SH (`622-03-22` Gregorian) equals `622-03-19` Julian, with no JDN bridge.

### 5.3 Day Counts, Arithmetic, Weekday, and Week-of-Year

- **O(1) Cumulative Days & Differences**:
  - Gregorian days before year `gy`: $365(y) + \lfloor y/4 \rfloor - \lfloor y/100 \rfloor + \lfloor y/400 \rfloor$ where $y = gy - 1$.
  - Jalali days before year `jy`: $365(jy - 1) + \text{leapJ}(jy)$, satisfying $\text{leapJ}(jy + 1) - \text{leapJ}(jy) = (\text{isJalaaliLeap}(jy) ? 1 : 0)$ across the entire supported range.
- **Weekday**: Zeller's congruence normalized with positive modulo (`0 = Saturday .. 6 = Friday`).
- **Week of Year**: Anchored to day 1's weekday (`firstWeekday = (weekday - ((dayOfYear - 1) % 7) + 7) % 7`) with default `weekStart = 0` (Saturday), so weeks begin at `1` on day `1` and increment strictly on `weekday === weekStart`.

---

## 6. Verification Scope (`test/jalcal.test.js` & `test2.js`)

- **UT Official Table (`1206..1498` SH)**: All 293 years verified for leap status and Esfand day count.
- **ICU Cross-Check (`1206..1498` SH)**: All **107,016 days** verified against `Intl.DateTimeFormat('en-US-u-ca-persian')` (`0` differences).
- **±1,000-Year Exhaustive Suite**:
  - Jalali **`400..2450` SH** (`2,051` years, `749,112` days): round-trip `J → G → J`, consecutive-day continuity (`addGregorianDays` / `diffGregorianDays`), and Nowruz-to-Nowruz lengths.
  - Gregorian **`1022..3072` AD** (`2,051` years, `749,113` days): round-trip `G → J → G` and weekday verification against `Date.UTC`.
- **Full 8,000-Year Hybrid & Astronomical Range (`-2621..+5378` SH / `-2000..+5999` AD)**: All `8,000` years verified for Nowruz/Esfand-end round-trips, seam continuity at `-61` and `3177`, and year-length invariants in both hybrid and astronomical modes, plus historical Julian round-trips across `-1999..1582`.
