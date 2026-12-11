# JalCal

A tiny, fast, dependency‑free single‑file JavaScript library for converting dates **between Gregorian and Jalali (Solar Hijri / Persian)** calendars **without** going through Julian Day Numbers (JDN) or JavaScript `Date`.

By avoiding the JDN bridge and `Date` timezone shifts, JalCal sidesteps common off‑by‑one and leap‑year edge cases while running in **O(1)** time.

---

## ✨ Features
- ✅ **Direct O(1)** Gregorian ⇄ Jalali conversion (no JDN, no `Date`)
- 🔭 Aligned with the **University of Tehran Institute of Geophysics** (`calendar.ut.ac.ir`) official `1206..1498` SH leap table, **`time.ir`**, and **Borkowski (1996)** across `-61..3177` SH
- 🧪 Tested across **2,051 years** (`400..2450` SH / `1022..3072` AD — ±1,000 years past and future) plus all `107,016` days of `1206..1498` SH against Unicode ICU
- 📦 **Single‑file universal module**: works via `<script>` globals, `window.JalCal`, CommonJS `require`, Node.js native ESM `import`, and AMD `define`
- 🧩 Zero runtime or build dependencies
- 🔒 Pure functions, array/object outputs

---

## Installation & Import

Copy [jalcal.js](jalcal.js) into your project and load it directly in any environment:

```js
// ESM (Node.js / modern bundlers)
import {
  gregorianToJalaali,
  jalaaliToGregorian,
  isJalaaliLeap,
  isJalaliLeapYear,
  isGregorianLeap,
  isValidJalaaliDate,
} from "./jalcal.js";

// Or default import
import JalCal from "./jalcal.js";
```

```js
// CommonJS
const {
  gregorianToJalaali,
  jalaaliToGregorian,
  isJalaaliLeap,
  isGregorianLeap,
} = require("./jalcal.js");
```

```html
<!-- Browser (<script>): exposes bare global functions AND window.JalCal -->
<script src="./jalcal.js"></script>
<script>
  const j = gregorianToJalaali(2025, 3, 21); // [1404, 1, 1]
  const g = window.JalCal.jalaaliToGregorian(1403, 12, 30); // [2025, 3, 20]
</script>
```

---

## Quick Start

```js
// Convert a Gregorian date (year, month, day) to Jalali parts
const j = gregorianToJalaali(2025, 3, 21);
// => [ 1404, 1, 1 ]  // Farvardin 1, 1404 (Nowruz)

// Convert Jalali parts to Gregorian parts
const g = jalaaliToGregorian(1403, 12, 30); // Esfand 30 (leap year in Jalali)
// => [ 2025, 3, 20 ]

// Build a JS Date from the Gregorian result
const date = new Date(g[0], g[1] - 1, g[2]);
```

---

## API

### Conversion

#### `gregorianToJalaali(gy, gm, gd)`
Converts a Gregorian date (`gm` in `1..12`, `gd` in `1..31`) to `[jy, jm, jd]`.

```js
gregorianToJalaali(2024, 2, 29); // => [ 1402, 12, 10 ]
gregorianToJalaali(1996, 3, 20); // => [ 1375, 1, 1 ]
```

#### `jalaaliToGregorian(jy, jm, jd)`
Converts a Jalali date (`jy` in `-61..3177`, `jm` in `1..12`, `jd` in `1..31`) to `[gy, gm, gd]`.

```js
jalaaliToGregorian(1375, 12, 30); // => [ 1997, 3, 20 ]
jalaaliToGregorian(1399, 12, 30); // => [ 2021, 3, 20 ]
jalaaliToGregorian(1408, 12, 30); // => [ 2030, 3, 20 ]
```

### Leap Years, Month Lengths, & Validation

- `isJalaaliLeap(jy)` *(alias: `isJalaliLeapYear(jy)`)* — Returns `true` if Jalali year `jy` is leap.
- `isGregorianLeap(gy)` *(alias: `isGregorianLeapYear(gy)`)* — Returns `true` if Gregorian year `gy` is leap.
- `daysInJalaaliMonth(jy, jm)` — Returns days in Jalali month `jm` (`29`, `30`, or `31`).
- `daysInGregorianMonth(gy, gm)` — Returns days in Gregorian month `gm` (`28`, `29`, `30`, or `31`).
- `isValidJalaaliDate(jy, jm, jd)` — Returns `true` for valid integer Jalali dates in `-61..3177`.
- `isValidGregorianDate(gy, gm, gd)` — Returns `true` for valid integer Gregorian dates.
- `marchDayOfNowruz(jy)` — Day of March (`20..22`) on which `1 Farvardin` of `jy` falls in `jy + 621`.
- `gregorianNewYearDayOfYear(jy, gyRef)` — 1‑based Gregorian day-of-year of `1 Farvardin jy`.

### Day-of-Year, Weekday, & Date Arithmetic

- `jalaaliDayOfYear(jy, jm, jd)` / `gregorianDayOfYear(gy, gm, gd)` — 1‑based day of year.
- `gregorianWeekday(gy, gm, gd)` / `jalaaliWeekday(jy, jm, jd)` — Weekday where `0 = Saturday ... 6 = Friday`.
- `getWeekOfYear(dayOfYear, weekday, weekStart = 0)` — Week number of the year (default `weekStart = 0` = Saturday).
- `jalaaliDateInfo(jy, jm, jd, weekStart = 0)` / `gregorianDateInfo(gy, gm, gd, weekStart = 0)` — Returns `{ weekday, dayOfYear, weekOfYear }`.
- `addJalaaliDays(jy, jm, jd, days)` / `addGregorianDays(gy, gm, gd, days)` — O(1) day addition/subtraction returning `[y, m, d]`.
- `addJalaaliMonths(jy, jm, jd, months)` / `addGregorianMonths(gy, gm, gd, months)` — Month addition/subtraction with end-of-month clamping.
- `addJalaaliYears(jy, jm, jd, years)` / `addGregorianYears(gy, gm, gd, years)` — Year addition/subtraction with leap-day clamping.
- `diffJalaaliDays(jy1, jm1, jd1, jy2, jm2, jd2)` / `diffGregorianDays(gy1, gm1, gd1, gy2, gm2, gd2)` — Exact O(1) day difference (`date1 - date2`).

---

## Algorithm & Correctness

JalCal uses **Kazimierz M. Borkowski’s (1996)** 20‑entry astronomical break table combined with direct calendar integer arithmetic (**no Julian Day Number conversion** and **no `Date`**), matching the **University of Tehran Institute of Geophysics** (`calendar.ut.ac.ir`) official `1206..1498` SH leap-year table and `time.ir` with zero discrepancies.

See [docs/ALGORITHM.md](docs/ALGORITHM.md) for the full mathematical specification, official UT leap table, and references (with archived local copies under [docs/references/](docs/references/)).

---

## Limitations & Notes

- **Supported Jalali range**: **`-61..3177` SH** (`560-03-20` to `3799-03-19` Gregorian). Passing an out-of-range or non-integer Jalali year to core Jalali year functions throws `RangeError`. Use `isValidJalaaliDate` / `isValidGregorianDate` for non-throwing validation.
- **Astronomical certainty**: Matches the official University of Tehran table across all of `1206..1498` SH. Beyond `1498` SH, `1503` SH (`2124` AD) has a vernal equinox within a fraction of a minute of Tehran noon, so long-range astronomical predictions remain subject to future official announcements.
- **Time zones**: Conversions operate on pure calendar **dates**, not times of day.

---

## Testing

Run the automated test suite (`node:test`) or the standalone browser/Node script suite:

```bash
# Automated Node.js test suite (CJS, ESM, global, AMD, UT 1206..1498, ICU, +/-1,000 years, helpers)
node --test

# Standalone script test suite (also runnable in browser via index.html)
node test2.js

# Quick console sanity check
node test1.js
```

---

## License
MIT © 2025 Ali HM
