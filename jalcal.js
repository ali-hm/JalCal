/*!
 * JalCal - Gregorian ⇄ Jalali date conversion without Julian Day
 * 
 * Copyright (C) 2025 Ali Hamidi
 * https://github.com/ali-hm
 * 
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 * 
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 * 
 * You should have received a copy of the GNU General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// ================== Jalaali & Gregorian Utils (No Date / No JDN) ==================

// ---------- Jalaali astronomical break table (Borkowski 1996, aligned with UT 1206..1498) ----------
const J_MIN_YEAR = -61;
const J_MAX_YEAR = 3177;
const J_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];

const G_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const G_MONTH_OFFSETS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

/**
 * Computes Jalaali year metadata in O(1) without Julian Day Numbers.
 * Valid for Jalaali years -61..3177.
 */
function jalCalInfo(jy) {
  if (!Number.isInteger(jy) || jy < J_MIN_YEAR || jy > J_MAX_YEAR) {
    throw new RangeError('Jalaali year out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + '): ' + jy);
  }

  const gy = jy + 621;
  let leapJ = -14;
  let jp = J_BREAKS[0];
  let jm = 0;
  let jump = 0;

  for (let i = 1; i < J_BREAKS.length; i++) {
    jm = J_BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += Math.trunc(jump / 33) * 8 + Math.trunc((jump % 33) / 4);
    jp = jm;
  }

  let n = jy - jp;
  leapJ += Math.trunc(n / 33) * 8 + Math.trunc(((n % 33) + 3) / 4);
  if ((jump % 33) === 4 && (jump - n) === 4) {
    leapJ += 1;
  }

  const leapG = Math.trunc(gy / 4) - Math.trunc((Math.trunc(gy / 100) + 1) * 3 / 4) - 150;
  const march = 20 + leapJ - leapG;

  if (jump - n < 6) {
    n = n - jump + Math.trunc((jump + 4) / 33) * 33;
  }
  let leap = (((n + 1) % 33) - 1) % 4;
  if (leap === -1) leap = 4;

  return { isLeap: leap === 0, gy, march, leapJ };
}

function isJalaaliLeap(jy) {
  return jalCalInfo(jy).isLeap;
}
const isJalaliLeapYear = isJalaaliLeap;

function daysInJalaaliMonth(jy, jm) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaaliLeap(jy) ? 30 : 29;
}

function jalaaliDayOfYear(jy, jm, jd) {
  return (jm <= 6) ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
}

function jalaaliDayOfYearToDate(jy, jDOY) {
  if (jDOY <= 186) {
    const jm = Math.ceil(jDOY / 31);
    return [jy, jm, jDOY - (jm - 1) * 31];
  }
  const t = jDOY - 186;
  const jm = Math.ceil(t / 30) + 6;
  return [jy, jm, t - (jm - 7) * 30];
}

// ---------- Gregorian basics ----------
function isGregorianLeap(gy) {
  return (gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0);
}
const isGregorianLeapYear = isGregorianLeap;

function daysInGregorianMonth(gy, gm) {
  if (gm === 2) return isGregorianLeap(gy) ? 29 : 28;
  return G_DAYS_IN_MONTH[gm - 1];
}

function gregorianMonthDaysOf(year) {
  const a = G_DAYS_IN_MONTH.slice();
  if (isGregorianLeap(year)) a[1] = 29;
  return a;
}

function gregorianDayOfYear(gy, gm, gd) {
  return G_MONTH_OFFSETS[gm - 1] + gd + (gm > 2 && isGregorianLeap(gy) ? 1 : 0);
}

function gregorianDayOfYearToDate(gy, gDOY) {
  if (gDOY <= 31) return [gy, 1, gDOY];
  const feb = isGregorianLeap(gy) ? 29 : 28;
  let d = gDOY - 31;
  if (d <= feb) return [gy, 2, d];
  d -= feb;
  for (let m = 2; m < 12; m++) {
    const dim = G_DAYS_IN_MONTH[m];
    if (d <= dim) return [gy, m + 1, d];
    d -= dim;
  }
  return [gy, 12, d];
}

// ---------- Validation ----------
function isValidJalaaliDate(jy, jm, jd) {
  if (!Number.isInteger(jy) || !Number.isInteger(jm) || !Number.isInteger(jd)) return false;
  if (jy < J_MIN_YEAR || jy > J_MAX_YEAR || jm < 1 || jm > 12 || jd < 1) return false;
  return jd <= daysInJalaaliMonth(jy, jm);
}

function isValidGregorianDate(gy, gm, gd) {
  if (!Number.isInteger(gy) || !Number.isInteger(gm) || !Number.isInteger(gd)) return false;
  if (gm < 1 || gm > 12 || gd < 1) return false;
  return gd <= daysInGregorianMonth(gy, gm);
}

// ---------- Conversions (Direct O(1), no JDN) ----------
// Day in March of Gregorian year (jy + 621) on which 1 Farvardin of Jalaali year jy falls.
function marchDayOfNowruz(jy) {
  return jalCalInfo(jy).march;
}

// 1-based Gregorian day-of-year on which 1 Farvardin of Jalaali year jy falls in gyRef.
function gregorianNewYearDayOfYear(jy, gyRef) {
  return (isGregorianLeap(gyRef) ? 60 : 59) + jalCalInfo(jy).march;
}

// Jalaali -> Gregorian
function jalaaliToGregorian(jy, jm, jd) {
  const info = jalCalInfo(jy);
  const gy = info.gy;
  const gYearLen = isGregorianLeap(gy) ? 366 : 365;
  const jDOY = (jm <= 6) ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
  // March 1 is day (gYearLen - 305), so March `march` is day (gYearLen - 306 + march).
  const gDOY = (gYearLen - 306) + info.march + jDOY - 1;

  if (gDOY <= gYearLen) {
    return gregorianDayOfYearToDate(gy, gDOY);
  }
  return gregorianDayOfYearToDate(gy + 1, gDOY - gYearLen);
}

// Gregorian -> Jalaali
function gregorianToJalaali(gy, gm, gd) {
  const gDOY = gregorianDayOfYear(gy, gm, gd);
  const jyCandidate = gy - 621;

  if (jyCandidate === J_MAX_YEAR + 1) {
    const prevGYear = gy - 1;
    const prevGTotal = isGregorianLeap(prevGYear) ? 366 : 365;
    const nwdPrev = gregorianNewYearDayOfYear(J_MAX_YEAR, prevGYear);
    const nwdCurr = nwdPrev + (isJalaaliLeap(J_MAX_YEAR) ? 366 : 365) - prevGTotal;
    if (gDOY < nwdCurr) {
      return jalaaliDayOfYearToDate(J_MAX_YEAR, (prevGTotal - nwdPrev + 1) + gDOY);
    }
    throw new RangeError('Jalaali year out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + '): ' + jyCandidate);
  }

  const nwdCurr = gregorianNewYearDayOfYear(jyCandidate, gy);

  let jy, jDOY;
  if (gDOY >= nwdCurr) {
    jy = jyCandidate;
    jDOY = gDOY - nwdCurr + 1;
  } else {
    jy = jyCandidate - 1;
    const prevTotal = isGregorianLeap(gy - 1) ? 366 : 365;
    const nwdPrev = gregorianNewYearDayOfYear(jy, gy - 1);
    jDOY = (prevTotal - nwdPrev + 1) + gDOY;
  }

  return jalaaliDayOfYearToDate(jy, jDOY);
}

// ---------- Weekday (0=شنبه ... 6=جمعه) ----------
function gregorianWeekday(gy, gm, gd) {
  // Zeller's congruence (returns 0=Saturday .. 6=Friday)
  if (gm < 3) { gm += 12; gy -= 1; }
  const K = ((gy % 100) + 100) % 100;
  const J = Math.floor(gy / 100);
  const h = gd + Math.floor(13 * (gm + 1) / 5) + K + Math.floor(K / 4) + Math.floor(J / 4) + 5 * J;
  return ((h % 7) + 7) % 7;
}

function jalaaliWeekday(jy, jm, jd) {
  const g = jalaaliToGregorian(jy, jm, jd);
  return gregorianWeekday(g[0], g[1], g[2]);
}

// ---------- Day-of-year & Week-of-year ----------
function getWeekOfYear(dayOfYear, weekday, weekStart = 0 /* 0=شنبه ... 6=جمعه; پیش‌فرض=شنبه */) {
  // Anchor week numbering to the weekday of day 1 of the year so weeks only advance on `weekStart`.
  const firstWeekday = (weekday - ((dayOfYear - 1) % 7) + 7) % 7;
  const firstOffset = (firstWeekday - weekStart + 7) % 7;
  return Math.floor((dayOfYear - 1 + firstOffset) / 7) + 1;
}

function jalaaliDateInfo(jy, jm, jd, weekStart = 0) {
  const weekday = jalaaliWeekday(jy, jm, jd);
  const dayOfYear = jalaaliDayOfYear(jy, jm, jd);
  const weekOfYear = getWeekOfYear(dayOfYear, weekday, weekStart);
  return { weekday, dayOfYear, weekOfYear };
}

function gregorianDateInfo(gy, gm, gd, weekStart = 0) {
  const weekday = gregorianWeekday(gy, gm, gd);
  const dayOfYear = gregorianDayOfYear(gy, gm, gd);
  const weekOfYear = getWeekOfYear(dayOfYear, weekday, weekStart);
  return { weekday, dayOfYear, weekOfYear };
}

// ---------- Cumulative day counts & differences (O(1)) ----------
function gregorianDaysBeforeYear(gy) {
  const y = gy - 1;
  return 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400);
}

function jalaaliDaysBeforeYear(jy) {
  return 365 * (jy - 1) + jalCalInfo(jy).leapJ;
}

function diffJalaaliDays(jy1, jm1, jd1, jy2, jm2, jd2) {
  const d1 = jalaaliDaysBeforeYear(jy1) + jalaaliDayOfYear(jy1, jm1, jd1);
  const d2 = jalaaliDaysBeforeYear(jy2) + jalaaliDayOfYear(jy2, jm2, jd2);
  return d1 - d2;
}

function diffGregorianDays(gy1, gm1, gd1, gy2, gm2, gd2) {
  const d1 = gregorianDaysBeforeYear(gy1) + gregorianDayOfYear(gy1, gm1, gd1);
  const d2 = gregorianDaysBeforeYear(gy2) + gregorianDayOfYear(gy2, gm2, gd2);
  return d1 - d2;
}

// ---------- Add/Subtract: Jalaali (O(1)) ----------
function addJalaaliDays(jy, jm, jd, days) {
  const targetDOY = jalaaliDayOfYear(jy, jm, jd) + days;
  if (targetDOY >= 1 && targetDOY <= 365) {
    return jalaaliDayOfYearToDate(jy, targetDOY);
  }

  const absDay = jalaaliDaysBeforeYear(jy) + targetDOY;
  let yEst = Math.floor((absDay - 1) / 365.24219858156) + 1;
  if (yEst < J_MIN_YEAR) yEst = J_MIN_YEAR;
  else if (yEst > J_MAX_YEAR) yEst = J_MAX_YEAR;

  while (yEst > J_MIN_YEAR && absDay <= jalaaliDaysBeforeYear(yEst)) {
    yEst--;
  }
  while (yEst < J_MAX_YEAR && absDay > jalaaliDaysBeforeYear(yEst + 1)) {
    yEst++;
  }

  const doy = absDay - jalaaliDaysBeforeYear(yEst);
  const maxDoy = isJalaaliLeap(yEst) ? 366 : 365;
  if (doy < 1 || doy > maxDoy) {
    throw new RangeError('Resulting Jalaali date out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + ')');
  }
  return jalaaliDayOfYearToDate(yEst, doy);
}

function addJalaaliMonths(jy, jm, jd, months) {
  const total = (jm - 1) + months;
  jy += Math.floor(total / 12);
  jm = ((total % 12) + 12) % 12 + 1;
  const dim = daysInJalaaliMonth(jy, jm);
  if (jd > dim) jd = dim;
  return [jy, jm, jd];
}

function addJalaaliYears(jy, jm, jd, years) {
  jy += years;
  const dim = daysInJalaaliMonth(jy, jm);
  if (jd > dim) jd = dim;
  return [jy, jm, jd];
}

// ---------- Add/Subtract: Gregorian (O(1)) ----------
function addGregorianDays(gy, gm, gd, days) {
  const targetDOY = gregorianDayOfYear(gy, gm, gd) + days;
  if (targetDOY >= 1 && targetDOY <= 365) {
    return gregorianDayOfYearToDate(gy, targetDOY);
  }

  const absDay = gregorianDaysBeforeYear(gy) + targetDOY;
  let yEst = Math.floor((absDay - 1) / 365.2425) + 1;

  while (absDay <= gregorianDaysBeforeYear(yEst)) {
    yEst--;
  }
  while (absDay > gregorianDaysBeforeYear(yEst + 1)) {
    yEst++;
  }

  return gregorianDayOfYearToDate(yEst, absDay - gregorianDaysBeforeYear(yEst));
}

function addGregorianMonths(gy, gm, gd, months) {
  const total = (gm - 1) + months;
  gy += Math.floor(total / 12);
  gm = ((total % 12) + 12) % 12 + 1;
  const dim = daysInGregorianMonth(gy, gm);
  if (gd > dim) gd = dim;
  return [gy, gm, gd];
}

function addGregorianYears(gy, gm, gd, years) {
  gy += years;
  const dim = daysInGregorianMonth(gy, gm);
  if (gd > dim) gd = dim;
  return [gy, gm, gd];
}

// ---------- Single-file universal module & global exports ----------
if (typeof module === 'object' && typeof module.exports === 'object') {
  module.exports = {
    isJalaaliLeap,
    isJalaliLeapYear,
    isGregorianLeap,
    isGregorianLeapYear,
    daysInJalaaliMonth,
    daysInGregorianMonth,
    jalaaliDayOfYear,
    gregorianDayOfYear,
    gregorianMonthDaysOf,
    marchDayOfNowruz,
    gregorianNewYearDayOfYear,
    jalaaliToGregorian,
    gregorianToJalaali,
    gregorianWeekday,
    jalaaliWeekday,
    getWeekOfYear,
    jalaaliDateInfo,
    gregorianDateInfo,
    addJalaaliDays,
    addJalaaliMonths,
    addJalaaliYears,
    addGregorianDays,
    addGregorianMonths,
    addGregorianYears,
    diffJalaaliDays,
    diffGregorianDays,
    isValidJalaaliDate,
    isValidGregorianDate,
  };
} else if (typeof define === 'function' && define.amd) {
  define(function () {
    return {
      isJalaaliLeap,
      isJalaliLeapYear,
      isGregorianLeap,
      isGregorianLeapYear,
      daysInJalaaliMonth,
      daysInGregorianMonth,
      jalaaliDayOfYear,
      gregorianDayOfYear,
      gregorianMonthDaysOf,
      marchDayOfNowruz,
      gregorianNewYearDayOfYear,
      jalaaliToGregorian,
      gregorianToJalaali,
      gregorianWeekday,
      jalaaliWeekday,
      getWeekOfYear,
      jalaaliDateInfo,
      gregorianDateInfo,
      addJalaaliDays,
      addJalaaliMonths,
      addJalaaliYears,
      addGregorianDays,
      addGregorianMonths,
      addGregorianYears,
      diffJalaaliDays,
      diffGregorianDays,
      isValidJalaaliDate,
      isValidGregorianDate,
    };
  });
} else if (typeof globalThis !== 'undefined') {
  globalThis.JalCal = {
    isJalaaliLeap,
    isJalaliLeapYear,
    isGregorianLeap,
    isGregorianLeapYear,
    daysInJalaaliMonth,
    daysInGregorianMonth,
    jalaaliDayOfYear,
    gregorianDayOfYear,
    gregorianMonthDaysOf,
    marchDayOfNowruz,
    gregorianNewYearDayOfYear,
    jalaaliToGregorian,
    gregorianToJalaali,
    gregorianWeekday,
    jalaaliWeekday,
    getWeekOfYear,
    jalaaliDateInfo,
    gregorianDateInfo,
    addJalaaliDays,
    addJalaaliMonths,
    addJalaaliYears,
    addGregorianDays,
    addGregorianMonths,
    addGregorianYears,
    diffJalaaliDays,
    diffGregorianDays,
    isValidJalaaliDate,
    isValidGregorianDate,
  };
}
