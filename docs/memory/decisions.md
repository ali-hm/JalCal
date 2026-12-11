# Architectural & Design Decisions

Decisions recorded here are backed by observable code, documentation, or git history in this repository.

## D1. Direct Integer Arithmetic Without JDN or `Date`
- **Decision**: Compute conversions and date arithmetic directly with calendar integer math rather than converting through Julian Day Numbers (JDN) or JavaScript `Date`.
- **Evidence**: `jalcal.js` (header and implementation); `README.md` ("Why not Julian Day Numbers?").
- **Rationale**: Avoids JDN epoch/rounding edge cases and avoids JS `Date` timezone/midnight shifts.

## D2. Behrooz–Birashk Mod-128 Civil Jalali Leap Rule
- **Decision**: Determine Jalali leap years via `r = (jy + 124) % 128` against `J_REMAINDERS` (31 leap years per 128-year cycle), with `J_PAREN_REPLACEMENTS` (`{ 25:24, 51:50, 98:97, 120:119 }`) for `jy <= 473`.
- **Evidence**: `jalcal.js` lines 23–36; `README.md` ("Algorithm & correctness").
- **Rationale**: Matches the modern civil Jalali calendar using deterministic integer arithmetic.

## D3. Anchor-Based `marchDayOfNowruz(jy)` Without `[20, 21]` Clamping
- **Decision**: Compute the March day of Nowruz by stepping from anchor `1399-01-01 = 2020-03-20` (`M = 20`) without clamping `M` to `{20, 21}`.
- **Evidence**: Commits `24256c2` (replaced the initial `isJalaaliLeap ? 20 : 21` assumption from `d06404a`) and `f5fd3fb` (removed the `[20, 21]` clamp); `jalcal.js` lines 85–108.
- **Rationale**: Unclamped accumulation preserves bijective accuracy across non-leap Gregorian century years (`2100`, `2200`, `2300`), where Nowruz can fall on March 19 or March 22.

## D4. Single-File, Dependency-Free, Global-Scope Plain JavaScript
- **Decision**: Keep `jalcal.js` as a single plain JS file declaring functions in global script scope with no dependencies, package manager, or build step.
- **Evidence**: Repository root layout (`jalcal.js`, `index.html`, `test1.js`, `test2.js`; absence of `package.json` or bundler configuration).
- **Rationale**: Directly loadable via `<script>` tags in browsers (`index.html`) or `vm.runInThisContext` in Node.js.

## D5. `[year, month, day]` Array Return Contract
- **Decision**: Conversion and `add*` functions return `[y, m, d]` integer tuples; `*DateInfo` functions return `{ weekday, dayOfYear, weekOfYear }`.
- **Evidence**: `jalcal.js`, `test2.js`, `test1.js`.

---

## Unverified / Open Decisions

- **Authoritative license (uncertain)**: `LICENSE` (commit `2a3342e`) and `README.md` (commit `2ce5f21`) state **MIT**, whereas the file header in `jalcal.js` (added in commit `2ce5f21`) states **GPLv3**. It is unverified which license the author intends; do not alter either without explicit user direction.
- **Future packaging & API evolution (uncertain)**: `README.md` contains commented-out sections for npm installation, ESM/CJS/UMD exports, TypeScript declarations, `{ jy, jm, jd }` object returns, and `RangeError` input validation. It is unverified whether these are planned future enhancements or superseded drafts.
