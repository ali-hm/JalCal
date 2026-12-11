# JalCal

A tiny, fast, dependency‑free JavaScript & TypeScript library for converting dates **between Gregorian and Jalali (Solar Hijri / Persian)** calendars **without** going through Julian Day Numbers (JDN) or relying on `Date` internally.

By avoiding the JDN bridge and `Date` timezone shifts, JalCal sidesteps common off‑by‑one and leap‑year edge cases while running in **O(1)** time.

---

## ✨ Features
- ✅ **Direct O(1)** Gregorian ⇄ Jalali & Julian conversion (no JDN, zero hot-path allocations)
- 🔭 **8,000-year Hybrid Astronomical Engine** (`-2621..+5378` SH / `-2000..+5999` AD): aligned with the **University of Tehran Institute of Geophysics** (`calendar.ut.ac.ir`) official `1206..1498` SH leap table, **`time.ir`**, and **Borkowski (1996)** across `-61..3177` SH, extended by **Jean Meeus (Ch. 27) + Espenak/Meeus ΔT** equinox solver with optional `mode: 'astronomical'` and `nowruzOverrides`
- 🏛️ **Historical Julian calendar** (`jalaaliToJulian` / `julianToJalaali`) for accurate pre-1582 historical dates
- 🧪 Tested across **8,000 years** (`-2621..5378` SH), exhaustive **2,051 years** (`400..2450` SH / `1022..3072` AD — ±1,000 years past and future), plus all `107,016` days of `1206..1498` SH against Unicode ICU
- 📦 **Universal distribution** built from one canonical source ([src/jalcal.js](src/jalcal.js)): [dist/jalcal.js](dist/jalcal.js) (`<script>` globals, `window.JalCal`, CommonJS, Node ESM, AMD), [dist/jalcal.cjs](dist/jalcal.cjs) (CommonJS), [dist/jalcal.mjs](dist/jalcal.mjs) (native browser/Node ESM), and [dist/jalcal.d.ts](dist/jalcal.d.ts) (TypeScript)
- 🗓️ Built-in **formatting** (`formatJalaali` / `formatGregorian` in Persian & English, optional Persian digits), **parsing** (`parseJalaali`), **`Date` adapters** (`fromDate` / `toDate`), and optional `{ strict: true }` validation
- 🧩 Zero runtime or build dependencies

---

## Installation & Import

Use [dist/jalcal.js](dist/jalcal.js) directly as a single file, or install/import via `package.json` (`dist/jalcal.mjs` for ESM, `dist/jalcal.cjs` for CommonJS, `dist/jalcal.js` for `<script>` / UMD, `dist/jalcal.d.ts` for TypeScript):

```js
// ESM (Node.js, Deno, Bun, bundlers, or <script type="module"> via ./dist/jalcal.mjs)
import {
  gregorianToJalaali,
  jalaaliToGregorian,
  formatJalaali,
  parseJalaali,
  fromDate,
  toDate,
  isJalaaliLeap,
  isJalaliLeapYear,
  isGregorianLeap,
  isValidJalaaliDate,
} from "./dist/jalcal.mjs"; // or "jalcal"

// Or default import
import JalCal from "./dist/jalcal.mjs";
```

```js
// CommonJS
const {
  gregorianToJalaali,
  jalaaliToGregorian,
  formatJalaali,
  isJalaaliLeap,
  isGregorianLeap,
} = require("./dist/jalcal.cjs"); // or require("./dist/jalcal.js")
```

```html
<!-- Browser (<script>): exposes bare global functions AND window.JalCal -->
<script src="./dist/jalcal.js"></script>
<script>
  const j = gregorianToJalaali(2025, 3, 21); // [1404, 1, 1]
  const g = window.JalCal.jalaaliToGregorian(1403, 12, 30); // [2025, 3, 20]
</script>

<!-- Browser native ES module (<script type="module">) -->
<script type="module">
  import { gregorianToJalaali, formatJalaali } from "./dist/jalcal.mjs";
  console.log(formatJalaali(...gregorianToJalaali(2025, 3, 21), "dddd D MMMM YYYY", { persianDigits: true }));
</script>
```

---

## Quick Start

```js
// Convert a Gregorian date (year, month, day) to Jalali parts
const j = gregorianToJalaali(2025, 3, 21);
// => [ 1404, 1, 1 ]  // Farvardin 1, 1404 (Nowruz)

// Convert Jalali parts to Gregorian parts (optional { strict: true } validates month/day)
const g = jalaaliToGregorian(1403, 12, 30, { strict: true });
// => [ 2025, 3, 20 ]

// Format & parse
formatJalaali(1404, 1, 1, "dddd D MMMM YYYY", { locale: "fa", persianDigits: true });
// => "جمعه ۱ فروردین ۱۴۰۴"
parseJalaali("۱۴۰۴/۰۱/۰۵"); // => [ 1404, 1, 5 ]

// Convert JS Date <-> Jalali
fromDate(new Date("2025-03-20T00:00:00Z"), true); // => [ 1403, 12, 30 ]
toDate(1403, 12, 30, true); // => 2025-03-20T00:00:00.000Z
```

---

## API

### Conversion

#### `gregorianToJalaali(gy, gm, gd, options?)`
Converts a Gregorian date (`gm` in `1..12`, `gd` in `1..31`) to `[jy, jm, jd]`.

#### `jalaaliToGregorian(jy, jm, jd, options?)`
Converts a Jalali date (`jy` in `-2621..5378`, `jm` in `1..12`, `jd` in `1..31`) to `[gy, gm, gd]`.

`options` for conversion functions:
- `strict?: boolean` — Throw `RangeError` on invalid month/day inputs.
- `mode?: 'hybrid' | 'astronomical'` — `'hybrid'` (default) uses the O(1) UT/Borkowski core for `-61..3177` SH and the Meeus Ch. 27 + ΔT Tehran apparent-solar-noon solver outside it; `'astronomical'` uses the Meeus solver for all years.
- `nowruzOverrides?: Record<number, number>` — Map of `{ [jy]: marchDay }` to override Nowruz (e.g., future official decrees past `1498` SH) and automatically adjust adjacent leap years.

### Historical Julian Calendar (Pre-1582 Dates)

- `jalaaliToJulian(jy, jm, jd, options?)` — Converts a Jalali date directly to historical Julian `[year, month, day]` (e.g., `1-01-01` SH → `622-03-19` Julian).
- `julianToJalaali(y, m, d, options?)` — Converts a Julian date directly to `[jy, jm, jd]` (e.g., `1582-10-05` Julian → `961-07-23` SH).
- `isJulianLeap(y)`, `daysInJulianMonth(y, m)`, `isValidJulianDate(y, m, d)` — Julian leap-year (`y % 4 === 0`), month length, and validation helpers.

### Formatting, Parsing, & `Date` Adapters

#### `formatJalaali(jy, jm, jd, format = 'YYYY-MM-DD', options?)`
#### `formatGregorian(gy, gm, gd, format = 'YYYY-MM-DD', options?)`
Formats a Jalali or Gregorian date using pattern tokens. `options`: `{ locale?: 'fa' | 'en', persianDigits?: boolean, weekStart?: number }` (defaults: `locale = 'fa'` for Jalali and `'en'` for Gregorian, `persianDigits = false`, `weekStart = 0`).

| Token | Meaning | Example (Jalali `1404-05-06`) |
|---|---|---|
| `YYYY` / `YY` | 4-digit / 2-digit year | `1404` / `04` |
| `MMMM` / `MMM` | Full / short month name | `مرداد` / `مرد` (`Mordad` / `Mor`) |
| `MM` / `M` | 2-digit / unpadded month | `05` / `5` |
| `DDDD` / `DDD` | 3-digit / unpadded day of year | `130` / `130` |
| `DD` / `D` | 2-digit / unpadded day | `06` / `6` |
| `dddd` / `ddd` / `d` | Full / short / numeric weekday (`0=Sat..6=Fri`) | `دوشنبه` / `د` / `2` |
| `WW` / `W` | 2-digit / unpadded week of year | `20` / `20` |
| `[text]` | Escaped literal (preserved verbatim) | `[DOY]` → `DOY` |

#### `parseJalaali(input, options?)`
Parses `YYYY-MM-DD`, `YYYY/M/D`, or `YYYY.MM.DD` strings (supporting ASCII, Persian `۰-۹`, and Arabic-Indic `٠-٩` digits) and validates with `isValidJalaaliDate`. Returns `[jy, jm, jd]`, or `null` on invalid input (throws `RangeError` when `{ strict: true }`).

#### `fromDate(date, utc = false)` / `toDate(jy, jm, jd, utc = false, options?)`
Converts between JavaScript `Date` instances and `[jy, jm, jd]` tuples (using local calendar fields by default, or UTC when `utc = true`; preserves years `0..99` via `setFullYear` / `setUTCFullYear`).

### Leap Years, Month Lengths, & Validation

- `isJalaaliLeap(jy)` *(alias: `isJalaliLeapYear(jy)`)* — Returns `true` if Jalali year `jy` is leap.
- `isGregorianLeap(gy)` *(alias: `isGregorianLeapYear(gy)`)* — Returns `true` if Gregorian year `gy` is leap.
- `daysInJalaaliMonth(jy, jm)` / `daysInGregorianMonth(gy, gm)` — Days in month.
- `isValidJalaaliDate(jy, jm, jd)` / `isValidGregorianDate(gy, gm, gd)` — Non-throwing integer date validation.
- `marchDayOfNowruz(jy)` / `gregorianNewYearDayOfYear(jy, gyRef)` — Nowruz day helpers.

### Day-of-Year, Weekday, & Date Arithmetic

- `jalaaliDayOfYear(jy, jm, jd)` / `gregorianDayOfYear(gy, gm, gd)` — 1‑based day of year.
- `gregorianWeekday(gy, gm, gd)` / `jalaaliWeekday(jy, jm, jd)` — Weekday where `0 = Saturday ... 6 = Friday`.
- `getWeekOfYear(dayOfYear, weekday, weekStart = 0)` — Week number of the year (default `weekStart = 0` = Saturday).
- `jalaaliDateInfo(jy, jm, jd, weekStart = 0)` / `gregorianDateInfo(gy, gm, gd, weekStart = 0)` — Returns `{ weekday, dayOfYear, weekOfYear }`.
- `addJalaaliDays`, `addJalaaliMonths`, `addJalaaliYears`, `addGregorianDays`, `addGregorianMonths`, `addGregorianYears` — O(1) calendar arithmetic.
- `diffJalaaliDays`, `diffGregorianDays` — Exact O(1) day difference (`date1 - date2`).

---

## Algorithm & Correctness

JalCal uses **Kazimierz M. Borkowski’s (1996)** 20‑entry astronomical break table combined with direct calendar integer arithmetic (**no Julian Day Number conversion** and **no `Date`**), matching the **University of Tehran Institute of Geophysics** (`calendar.ut.ac.ir`) official `1206..1498` SH leap-year table and `time.ir` with zero discrepancies.

See [docs/ALGORITHM.md](docs/ALGORITHM.md) for the full mathematical specification, official UT leap table, and references (with archived local copies under [docs/references/](docs/references/)).

---

## Limitations & Notes

- **Supported Jalali range**: **`-2621..+5378` SH** (`-2000..+5999` AD, 8,000 years). Out-of-range or non-integer Jalali years throw `RangeError`. Use `isValidJalaaliDate`, `isValidGregorianDate`, `isValidJulianDate`, or `{ strict: true }` when validating untrusted month/day inputs.
- **Astronomical certainty**: Matches the official University of Tehran table across all of `1206..1498` SH. Beyond `1498` SH, `1503` SH (`2124` AD) and deep-antiquity / far-future boundary years where the vernal equinox falls near Tehran noon remain sensitive to long-term Earth rotation (`ΔT`); use `mode: 'astronomical'` or `nowruzOverrides` when needed.
- **Pre-1582 dates**: `gregorianToJalaali` / `jalaaliToGregorian` use proleptic Gregorian (ISO 8601); use `jalaaliToJulian` / `julianToJalaali` for historical Julian dates before `1582-10-15`.
- **Time zones**: Core date tuple conversions operate on pure calendar dates; use `fromDate(date, utc)` / `toDate(..., utc)` when bridging JS `Date` instances.

---

## Build & Testing

All distribution files in `dist/` are generated from the single canonical codebase in [src/jalcal.js](src/jalcal.js) and [src/jalcal.d.ts](src/jalcal.d.ts) by [scripts/build.js](scripts/build.js) (zero dependencies):

```bash
# Regenerate dist/jalcal.js, dist/jalcal.cjs, dist/jalcal.mjs, and dist/jalcal.d.ts
npm run build

# Verify dist/ outputs match src/ byte-for-byte
npm run build:check

# Automated Node.js test suite (build parity, CJS/ESM/UMD/global/AMD, UT 1206..1498, ICU, +/-1,000 years, 8,000 years, Julian, formatting/parsing/Date)
npm test
# or: node --test

# Standalone script test suite (also runnable in browser via index.html)
node test2.js

# Quick console sanity check
node test1.js
```

---

## License
MIT © 2025 Ali HM
