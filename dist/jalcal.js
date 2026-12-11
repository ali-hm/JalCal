/*!
 * JalCal - Gregorian ⇄ Jalali date conversion without Julian Day
 *
 * Copyright (c) 2025 Ali Hamidi
 * https://github.com/ali-hm
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// Generated from src/jalcal.js by scripts/build.js — do not edit directly.

// ================== Jalaali, Gregorian & Julian Utils (No Date / No JDN) ==================

// ---------- Range & UT-aligned Borkowski (1996) fast-path constants ----------
const J_MIN_YEAR = -2621; // -2000 AD
const J_MAX_YEAR = 5378;  // 5999 AD
const J_BORK_MIN = -61;
const J_BORK_MAX = 3177;
const J_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];
const J_BREAK_LEAPJ = [
  -14, 3, 10, 49, 104, 167, 184, 199, 270, 287, 294,
  397, 500, 509, 532, 549, 564, 581, 596, 771
];

// Jean Meeus, Astronomical Algorithms, Ch. 27 vernal equinox periodic terms (A, B, C)
const MEEUS_EQUINOX_TERMS = [
  [485, 324.96, 1934.136], [203, 337.23, 32964.467], [199, 342.08, 20.186],
  [182, 27.85, 445267.112], [156, 73.14, 45036.886], [136, 171.52, 22518.443],
  [77, 222.54, 65928.934], [74, 296.72, 3034.906], [70, 243.58, 9037.513],
  [58, 119.81, 33718.147], [52, 297.17, 150.678], [50, 21.02, 2281.226],
  [45, 247.54, 29929.562], [44, 325.15, 31555.956], [29, 60.93, 4443.417],
  [18, 155.12, 67555.328], [17, 288.79, 4562.452], [16, 198.04, 62894.029],
  [14, 199.76, 31436.921], [12, 95.39, 14577.848], [12, 287.11, 31931.756],
  [12, 320.81, 34777.259], [9, 227.73, 1222.114], [8, 15.45, 16859.074]
];
const DEG2RAD = Math.PI / 180;
const ASTRO_NOWRUZ_CACHE = new Map();

const G_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const G_MONTH_OFFSETS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const BASE_2000_MAR0 = gregorianDaysBeforeYear(2000) + 60;
const J_EPOCH_ABS_DAY = gregorianDaysBeforeYear(622) + 81; // 622-03-22 (1-01-01 SH)

const J_MONTHS_FA = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];
const J_MONTHS_FA_SHORT = [
  'فرو', 'ارد', 'خرد', 'تیر', 'مرد', 'شهر',
  'مهر', 'آبا', 'آذر', 'دی', 'بهم', 'اسف'
];
const J_MONTHS_EN = [
  'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar',
  'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'
];
const J_MONTHS_EN_SHORT = [
  'Far', 'Ord', 'Kho', 'Tir', 'Mor', 'Sha',
  'Meh', 'Aba', 'Aza', 'Dey', 'Bah', 'Esf'
];
const G_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const G_MONTHS_EN_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const G_MONTHS_FA = [
  'ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن',
  'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'
];
const G_MONTHS_FA_SHORT = [
  'ژان', 'فور', 'مار', 'آور', 'مه', 'ژوئ',
  'ژوئی', 'اوت', 'سپت', 'اکت', 'نوا', 'دسا'
];
const WEEKDAYS_FA = [
  'شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'
];
const WEEKDAYS_FA_SHORT = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const WEEKDAYS_EN = [
  'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
];
const WEEKDAYS_EN_SHORT = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const FORMAT_TOKEN_RE = /\[([^\]]*)\]|YYYY|YY|MMMM|MMM|MM|M|DDDD|DDD|DD|D|dddd|ddd|d|WW|W/g;

function assertJalaaliYear(jy) {
  if (!Number.isInteger(jy) || jy < J_MIN_YEAR || jy > J_MAX_YEAR) {
    throw new RangeError('Jalaali year out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + '): ' + jy);
  }
}

// ---------- Astronomical Vernal Equinox Solver (Meeus Ch. 27 + Espenak/Meeus ΔT, zero JDN) ----------
function deltaTSeconds(y) {
  if (y < -500) {
    const u = (y - 1820) / 100;
    return -20 + 32 * u * u;
  }
  if (y < 500) {
    const u = y / 100;
    return 10583.6 - 1014.41 * u + 33.78311 * u * u - 5.952053 * u * u * u
      - 0.1798452 * u ** 4 + 0.022174192 * u ** 5 + 0.0090316521 * u ** 6;
  }
  if (y < 1600) {
    const u = (y - 1000) / 100;
    return 1574.2 - 556.01 * u + 71.23472 * u * u + 0.319781 * u * u * u
      - 0.8503463 * u ** 4 - 0.005050998 * u ** 5 + 0.0083572073 * u ** 6;
  }
  if (y < 1700) {
    const t = y - 1600;
    return 120 - 0.9808 * t - 0.01532 * t * t + (t * t * t) / 7129;
  }
  if (y < 1800) {
    const t = y - 1700;
    return 8.83 + 0.1603 * t - 0.0059285 * t * t + 0.00013336 * t * t * t - (t ** 4) / 1174000;
  }
  if (y < 1860) {
    const t = y - 1800;
    return 13.72 - 0.332447 * t + 0.0068612 * t * t + 0.0041116 * t * t * t
      - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7;
  }
  if (y < 1900) {
    const t = y - 1860;
    return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t * t * t - 0.0004473624 * t ** 4 + (t ** 5) / 233174;
  }
  if (y < 1920) {
    const t = y - 1900;
    return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * t ** 4;
  }
  if (y < 1941) {
    const t = y - 1920;
    return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t * t * t;
  }
  if (y < 1961) {
    const t = y - 1950;
    return 29.07 + 0.407 * t - (t * t) / 233 + (t * t * t) / 2547;
  }
  if (y < 1986) {
    const t = y - 1975;
    return 45.45 + 1.067 * t - (t * t) / 260 - (t * t * t) / 718;
  }
  if (y < 2005) {
    const t = y - 2000;
    return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t
      + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5;
  }
  if (y < 2050) {
    const t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (y < 2150) {
    const u = (y - 1820) / 100;
    return -20 + 32 * u * u - 0.5628 * (2150 - y);
  }
  const u = (y - 1820) / 100;
  return -20 + 32 * u * u;
}

/**
 * Computes the proleptic Gregorian day in March on which 1 Farvardin falls for Gregorian year `gy`
 * using Meeus Ch. 27 vernal equinox, Espenak-Meeus ΔT, and apparent solar noon at 52.5°E (Tehran).
 */
function astroNowruzMarchDay(gy) {
  const cached = ASTRO_NOWRUZ_CACHE.get(gy);
  if (cached !== undefined) return cached;

  let d2000Mar0;
  if (gy < 1000) {
    const Y0 = gy / 1000;
    d2000Mar0 = -730464.20811 + 365242.13740 * Y0 + 0.06134 * Y0 * Y0 + 0.00111 * Y0 * Y0 * Y0 - 0.00071 * Y0 ** 4;
  } else {
    const Y = (gy - 2000) / 1000;
    d2000Mar0 = 20.30984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y * Y * Y - 0.00057 * Y ** 4;
  }

  const T = (d2000Mar0 + 58.5) / 36525;
  const W = (35999.373 * T - 2.47) * DEG2RAD;
  const dLambda = 1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W);

  let S = 0;
  for (let i = 0; i < MEEUS_EQUINOX_TERMS.length; i++) {
    const term = MEEUS_EQUINOX_TERMS[i];
    S += term[0] * Math.cos((term[1] + term[2] * T) * DEG2RAD);
  }

  const dTT = d2000Mar0 + (0.00001 * S) / dLambda;
  const dUT = dTT - deltaTSeconds(gy + 0.22) / 86400;

  // At true vernal equinox, apparent solar RA = 0, so Equation of Time = signed mean longitude L0 / 360.
  const tExact = (dTT + 58.5) / 36525;
  let L0 = (280.46646 + 36000.76983 * tExact + 0.0003032 * tExact * tExact) % 360;
  if (L0 > 180) L0 -= 360;
  else if (L0 < -180) L0 += 360;

  const dTehran = dUT + (52.5 + L0) / 360;
  const gMar0 = gregorianDaysBeforeYear(gy) + (isGregorianLeap(gy) ? 60 : 59) - BASE_2000_MAR0;
  const march = Math.floor(dTehran - gMar0 + 0.5);

  ASTRO_NOWRUZ_CACHE.set(gy, march);
  return march;
}

// ---------- Borkowski Fast-Path Helpers (-61..3177 SH) ----------
function jalaaliLeapCountBork(jy) {
  if (jy >= 1210 && jy < 1635) {
    const n = jy - 1210;
    return 294 + Math.trunc(n / 33) * 8 + Math.trunc(((n % 33) + 3) / 4);
  }
  let idx = 1;
  while (jy >= J_BREAKS[idx]) idx++;
  const jp = J_BREAKS[idx - 1];
  const jump = J_BREAKS[idx] - jp;
  const n = jy - jp;
  let leapJ = J_BREAK_LEAPJ[idx - 1] + Math.trunc(n / 33) * 8 + Math.trunc(((n % 33) + 3) / 4);
  if ((jump % 33) === 4 && (jump - n) === 4) leapJ += 1;
  return leapJ;
}

function isJalaaliLeapBork(jy) {
  if (jy >= 1210 && jy < 1635) {
    let n = jy - 1210;
    if (425 - n < 6) n += 4;
    return ((((n + 1) % 33) - 1) % 4) === 0;
  }
  let idx = 1;
  while (jy >= J_BREAKS[idx]) idx++;
  const jp = J_BREAKS[idx - 1];
  const jump = J_BREAKS[idx] - jp;
  let n = jy - jp;
  if (jump - n < 6) n = n - jump + Math.trunc((jump + 4) / 33) * 33;
  return ((((n + 1) % 33) - 1) % 4) === 0;
}

// ---------- Hybrid + Override Nowruz & Leap Resolution ----------
function marchDayOfNowruzInternal(jy, options) {
  if (options && options.nowruzOverrides && Object.prototype.hasOwnProperty.call(options.nowruzOverrides, jy)) {
    return options.nowruzOverrides[jy];
  }
  if (!(options && options.mode === 'astronomical') && jy >= J_BORK_MIN && jy <= J_BORK_MAX) {
    const gy = jy + 621;
    const leapG = Math.trunc(gy / 4) - Math.trunc((Math.trunc(gy / 100) + 1) * 3 / 4) - 150;
    return 20 + jalaaliLeapCountBork(jy) - leapG;
  }
  return astroNowruzMarchDay(jy + 621);
}

function jalaaliNowruzAbsDay(jy, options) {
  const gy = jy + 621;
  return gregorianDaysBeforeYear(gy) + (isGregorianLeap(gy) ? 60 : 59) + marchDayOfNowruzInternal(jy, options);
}

function isJalaaliLeap(jy, options) {
  assertJalaaliYear(jy);
  if ((!options || (!options.nowruzOverrides && options.mode !== 'astronomical')) && jy >= J_BORK_MIN && jy <= J_BORK_MAX) {
    return isJalaaliLeapBork(jy);
  }
  return (jalaaliNowruzAbsDay(jy + 1, options) - jalaaliNowruzAbsDay(jy, options)) === 366;
}
const isJalaliLeapYear = isJalaaliLeap;

function daysInJalaaliMonth(jy, jm, options) {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isJalaaliLeap(jy, options) ? 30 : 29;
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

// Branchless O(1) day-of-year -> [gy, gm, gd]
function gregorianDayOfYearToDate(gy, gDOY) {
  if (gDOY <= 31) return [gy, 1, gDOY];
  const leap = isGregorianLeap(gy) ? 1 : 0;
  if (gDOY <= 59 + leap) return [gy, 2, gDOY - 31];
  const adj = gDOY - leap;
  const m = Math.trunc(((adj - 60) * 5 + 2) / 153) + 2;
  return [gy, m + 1, adj - G_MONTH_OFFSETS[m]];
}

function absDayToGregorian(absDay) {
  let gy = Math.floor((absDay - 1) / 365.2425) + 1;
  while (absDay <= gregorianDaysBeforeYear(gy)) gy--;
  while (absDay > gregorianDaysBeforeYear(gy + 1)) gy++;
  return gregorianDayOfYearToDate(gy, absDay - gregorianDaysBeforeYear(gy));
}

// ---------- Historical Julian Calendar (Direct O(1), no JDN) ----------
function isJulianLeap(y) {
  return y % 4 === 0;
}

function daysInJulianMonth(y, m) {
  if (m === 2) return isJulianLeap(y) ? 29 : 28;
  return G_DAYS_IN_MONTH[m - 1];
}

function isValidJulianDate(y, m, d) {
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= daysInJulianMonth(y, m);
}

// Anchored so proleptic Gregorian 1582-10-15 === Julian 1582-10-05 and 622-03-22 === Julian 622-03-19.
function julianDaysBeforeYear(y) {
  return 365 * (y - 1) + Math.floor((y - 1) / 4) - 2;
}

function julianDayOfYear(y, m, d) {
  return G_MONTH_OFFSETS[m - 1] + d + (m > 2 && isJulianLeap(y) ? 1 : 0);
}

function julianDayOfYearToDate(y, doy) {
  if (doy <= 31) return [y, 1, doy];
  const leap = isJulianLeap(y) ? 1 : 0;
  if (doy <= 59 + leap) return [y, 2, doy - 31];
  const adj = doy - leap;
  const m = Math.trunc(((adj - 60) * 5 + 2) / 153) + 2;
  return [y, m + 1, adj - G_MONTH_OFFSETS[m]];
}

function absDayToJulian(absDay) {
  let y = Math.floor((absDay + 1) / 365.25) + 1;
  while (absDay <= julianDaysBeforeYear(y)) y--;
  while (absDay > julianDaysBeforeYear(y + 1)) y++;
  return julianDayOfYearToDate(y, absDay - julianDaysBeforeYear(y));
}

// ---------- Validation ----------
function isValidJalaaliDate(jy, jm, jd, options) {
  if (!Number.isInteger(jy) || !Number.isInteger(jm) || !Number.isInteger(jd)) return false;
  if (jy < J_MIN_YEAR || jy > J_MAX_YEAR || jm < 1 || jm > 12 || jd < 1) return false;
  return jd <= daysInJalaaliMonth(jy, jm, options);
}

function isValidGregorianDate(gy, gm, gd) {
  if (!Number.isInteger(gy) || !Number.isInteger(gm) || !Number.isInteger(gd)) return false;
  if (gm < 1 || gm > 12 || gd < 1) return false;
  return gd <= daysInGregorianMonth(gy, gm);
}

// ---------- Conversions (Direct O(1), no JDN) ----------
// Day in March of Gregorian year (jy + 621) on which 1 Farvardin of Jalaali year jy falls.
function marchDayOfNowruz(jy, options) {
  assertJalaaliYear(jy);
  return marchDayOfNowruzInternal(jy, options);
}

// 1-based Gregorian day-of-year on which 1 Farvardin of Jalaali year jy falls in gyRef.
function gregorianNewYearDayOfYear(jy, gyRef, options) {
  assertJalaaliYear(jy);
  return (isGregorianLeap(gyRef) ? 60 : 59) + marchDayOfNowruzInternal(jy, options);
}

// Jalaali -> Gregorian
function jalaaliToGregorian(jy, jm, jd, options) {
  if (options && options.strict && !isValidJalaaliDate(jy, jm, jd, options)) {
    throw new RangeError('Invalid Jalaali date: ' + jy + '-' + jm + '-' + jd);
  }
  assertJalaaliYear(jy);
  const gy = jy + 621;
  const march = marchDayOfNowruzInternal(jy, options);
  const gYearLen = isGregorianLeap(gy) ? 366 : 365;
  const jDOY = (jm <= 6) ? (jm - 1) * 31 + jd : 186 + (jm - 7) * 30 + jd;
  // March 1 is day (gYearLen - 305), so March `march` is day (gYearLen - 306 + march).
  const gDOY = (gYearLen - 306) + march + jDOY - 1;

  if (gDOY <= gYearLen) {
    return gregorianDayOfYearToDate(gy, gDOY);
  }
  return gregorianDayOfYearToDate(gy + 1, gDOY - gYearLen);
}

// Gregorian -> Jalaali
function gregorianToJalaali(gy, gm, gd, options) {
  if (options && options.strict && !isValidGregorianDate(gy, gm, gd)) {
    throw new RangeError('Invalid Gregorian date: ' + gy + '-' + gm + '-' + gd);
  }
  const gDOY = gregorianDayOfYear(gy, gm, gd);

  // January and February always fall before Nowruz, so skip checking jyCandidate.
  if (gm < 3) {
    const jy = gy - 622;
    const prevG = gy - 1;
    const prevTotal = isGregorianLeap(prevG) ? 366 : 365;
    const nwdPrev = gregorianNewYearDayOfYear(jy, prevG, options);
    return jalaaliDayOfYearToDate(jy, (prevTotal - nwdPrev + 1) + gDOY);
  }

  const jyCandidate = gy - 621;
  if (jyCandidate === J_MAX_YEAR + 1) {
    const prevGYear = gy - 1;
    const prevGTotal = isGregorianLeap(prevGYear) ? 366 : 365;
    const nwdPrev = gregorianNewYearDayOfYear(J_MAX_YEAR, prevGYear, options);
    const nwdCurr = nwdPrev + (isJalaaliLeap(J_MAX_YEAR, options) ? 366 : 365) - prevGTotal;
    if (gDOY < nwdCurr) {
      return jalaaliDayOfYearToDate(J_MAX_YEAR, (prevGTotal - nwdPrev + 1) + gDOY);
    }
    throw new RangeError('Jalaali year out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + '): ' + jyCandidate);
  }

  const nwdCurr = gregorianNewYearDayOfYear(jyCandidate, gy, options);
  if (gDOY >= nwdCurr) {
    return jalaaliDayOfYearToDate(jyCandidate, gDOY - nwdCurr + 1);
  }

  const jy = jyCandidate - 1;
  const prevG = gy - 1;
  const prevTotal = isGregorianLeap(prevG) ? 366 : 365;
  const nwdPrev = gregorianNewYearDayOfYear(jy, prevG, options);
  return jalaaliDayOfYearToDate(jy, (prevTotal - nwdPrev + 1) + gDOY);
}

// Jalaali <-> Historical Julian (no JDN)
function jalaaliToJulian(jy, jm, jd, options) {
  if (options && options.strict && !isValidJalaaliDate(jy, jm, jd, options)) {
    throw new RangeError('Invalid Jalaali date: ' + jy + '-' + jm + '-' + jd);
  }
  assertJalaaliYear(jy);
  const absDay = jalaaliNowruzAbsDay(jy, options) + jalaaliDayOfYear(jy, jm, jd) - 1;
  return absDayToJulian(absDay);
}

function julianToJalaali(y, m, d, options) {
  if (options && options.strict && !isValidJulianDate(y, m, d)) {
    throw new RangeError('Invalid Julian date: ' + y + '-' + m + '-' + d);
  }
  const absDay = julianDaysBeforeYear(y) + julianDayOfYear(y, m, d);
  const g = absDayToGregorian(absDay);
  const gOpts = (options && options.strict)
    ? { mode: options.mode, nowruzOverrides: options.nowruzOverrides }
    : options;
  return gregorianToJalaali(g[0], g[1], g[2], gOpts);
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

function jalaaliWeekday(jy, jm, jd, options) {
  const g = jalaaliToGregorian(jy, jm, jd, options);
  return gregorianWeekday(g[0], g[1], g[2]);
}

// ---------- Day-of-year & Week-of-year ----------
function getWeekOfYear(dayOfYear, weekday, weekStart = 0 /* 0=شنبه ... 6=جمعه; پیش‌فرض=شنبه */) {
  // Anchor week numbering to the weekday of day 1 of the year so weeks only advance on `weekStart`.
  const firstWeekday = (weekday - ((dayOfYear - 1) % 7) + 7) % 7;
  const firstOffset = (firstWeekday - weekStart + 7) % 7;
  return Math.floor((dayOfYear - 1 + firstOffset) / 7) + 1;
}

function jalaaliDateInfo(jy, jm, jd, weekStart = 0, options) {
  const weekday = jalaaliWeekday(jy, jm, jd, options);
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

function jalaaliDaysBeforeYear(jy, options) {
  assertJalaaliYear(jy);
  return jalaaliNowruzAbsDay(jy, options) - J_EPOCH_ABS_DAY;
}

function diffJalaaliDays(jy1, jm1, jd1, jy2, jm2, jd2, options) {
  const d1 = jalaaliDaysBeforeYear(jy1, options) + jalaaliDayOfYear(jy1, jm1, jd1);
  const d2 = jalaaliDaysBeforeYear(jy2, options) + jalaaliDayOfYear(jy2, jm2, jd2);
  return d1 - d2;
}

function diffGregorianDays(gy1, gm1, gd1, gy2, gm2, gd2) {
  const d1 = gregorianDaysBeforeYear(gy1) + gregorianDayOfYear(gy1, gm1, gd1);
  const d2 = gregorianDaysBeforeYear(gy2) + gregorianDayOfYear(gy2, gm2, gd2);
  return d1 - d2;
}

// ---------- Add/Subtract: Jalaali (O(1)) ----------
function addJalaaliDays(jy, jm, jd, days, options) {
  const targetDOY = jalaaliDayOfYear(jy, jm, jd) + days;
  if (targetDOY >= 1 && targetDOY <= 365) {
    assertJalaaliYear(jy);
    return jalaaliDayOfYearToDate(jy, targetDOY);
  }

  const absDay = jalaaliDaysBeforeYear(jy, options) + targetDOY;
  let yEst = Math.floor((absDay - 1) / 365.24219858156) + 1;
  if (yEst < J_MIN_YEAR) yEst = J_MIN_YEAR;
  else if (yEst > J_MAX_YEAR) yEst = J_MAX_YEAR;

  while (yEst > J_MIN_YEAR && absDay <= jalaaliDaysBeforeYear(yEst, options)) {
    yEst--;
  }
  while (yEst < J_MAX_YEAR && absDay > jalaaliDaysBeforeYear(yEst + 1, options)) {
    yEst++;
  }

  const doy = absDay - jalaaliDaysBeforeYear(yEst, options);
  const maxDoy = isJalaaliLeap(yEst, options) ? 366 : 365;
  if (doy < 1 || doy > maxDoy) {
    throw new RangeError('Resulting Jalaali date out of supported range (' + J_MIN_YEAR + '..' + J_MAX_YEAR + ')');
  }
  return jalaaliDayOfYearToDate(yEst, doy);
}

function addJalaaliMonths(jy, jm, jd, months, options) {
  const total = (jm - 1) + months;
  jy += Math.floor(total / 12);
  jm = ((total % 12) + 12) % 12 + 1;
  const dim = daysInJalaaliMonth(jy, jm, options);
  if (jd > dim) jd = dim;
  return [jy, jm, jd];
}

function addJalaaliYears(jy, jm, jd, years, options) {
  jy += years;
  const dim = daysInJalaaliMonth(jy, jm, options);
  if (jd > dim) jd = dim;
  return [jy, jm, jd];
}

// ---------- Add/Subtract: Gregorian (O(1)) ----------
function addGregorianDays(gy, gm, gd, days) {
  const targetDOY = gregorianDayOfYear(gy, gm, gd) + days;
  if (targetDOY >= 1 && targetDOY <= 365) {
    return gregorianDayOfYearToDate(gy, targetDOY);
  }
  return absDayToGregorian(gregorianDaysBeforeYear(gy) + targetDOY);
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

// ---------- Formatting, Parsing, & JS Date Adapters ----------
function toPersianDigits(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 48 && code <= 57) out += PERSIAN_DIGITS[code - 48];
    else out += str[i];
  }
  return out;
}

function toAsciiDigits(str) {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code >= 0x06F0 && code <= 0x06F9) out += String.fromCharCode(code - 0x06F0 + 48);
    else if (code >= 0x0660 && code <= 0x0669) out += String.fromCharCode(code - 0x0660 + 48);
    else out += str[i];
  }
  return out;
}

function formatYear(y, twoDigits) {
  if (twoDigits) return String(Math.abs(y) % 100).padStart(2, '0');
  const sign = y < 0 ? '-' : '';
  return sign + String(Math.abs(y)).padStart(4, '0');
}

function formatCalendarDate(y, m, d, format, options, isJalaali) {
  const fmt = (format === undefined || format === null) ? 'YYYY-MM-DD' : String(format);
  const locale = (options && options.locale) || (isJalaali ? 'fa' : 'en');
  const persianDigits = Boolean(options && options.persianDigits);
  const weekStart = (options && options.weekStart !== undefined) ? options.weekStart : 0;

  let wd = -1;
  let doy = -1;
  let woy = -1;

  function ensureWeekday() {
    if (wd === -1) wd = isJalaali ? jalaaliWeekday(y, m, d, options) : gregorianWeekday(y, m, d);
    return wd;
  }
  function ensureDOY() {
    if (doy === -1) doy = isJalaali ? jalaaliDayOfYear(y, m, d) : gregorianDayOfYear(y, m, d);
    return doy;
  }
  function ensureWOY() {
    if (woy === -1) woy = getWeekOfYear(ensureDOY(), ensureWeekday(), weekStart);
    return woy;
  }

  const num = (s) => (persianDigits ? toPersianDigits(s) : s);

  return fmt.replace(FORMAT_TOKEN_RE, (token, escaped) => {
    if (escaped !== undefined) return escaped;
    switch (token) {
      case 'YYYY': return num(formatYear(y, false));
      case 'YY':   return num(formatYear(y, true));
      case 'MMMM':
        return isJalaali
          ? (locale === 'en' ? J_MONTHS_EN : J_MONTHS_FA)[m - 1]
          : (locale === 'fa' ? G_MONTHS_FA : G_MONTHS_EN)[m - 1];
      case 'MMM':
        return isJalaali
          ? (locale === 'en' ? J_MONTHS_EN_SHORT : J_MONTHS_FA_SHORT)[m - 1]
          : (locale === 'fa' ? G_MONTHS_FA_SHORT : G_MONTHS_EN_SHORT)[m - 1];
      case 'MM':   return num(String(m).padStart(2, '0'));
      case 'M':    return num(String(m));
      case 'DDDD': return num(String(ensureDOY()).padStart(3, '0'));
      case 'DDD':  return num(String(ensureDOY()));
      case 'DD':   return num(String(d).padStart(2, '0'));
      case 'D':    return num(String(d));
      case 'dddd': return (locale === 'en' ? WEEKDAYS_EN : WEEKDAYS_FA)[ensureWeekday()];
      case 'ddd':  return (locale === 'en' ? WEEKDAYS_EN_SHORT : WEEKDAYS_FA_SHORT)[ensureWeekday()];
      case 'd':    return num(String(ensureWeekday()));
      case 'WW':   return num(String(ensureWOY()).padStart(2, '0'));
      case 'W':    return num(String(ensureWOY()));
      default:     return token;
    }
  });
}

function formatJalaali(jy, jm, jd, format = 'YYYY-MM-DD', options) {
  return formatCalendarDate(jy, jm, jd, format, options, true);
}

function formatGregorian(gy, gm, gd, format = 'YYYY-MM-DD', options) {
  return formatCalendarDate(gy, gm, gd, format, options, false);
}

function parseJalaali(input, options) {
  if (typeof input === 'string') {
    const normalized = toAsciiDigits(input).trim();
    const match = /^(-?\d{1,4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(normalized);
    if (match) {
      const jy = Number(match[1]);
      const jm = Number(match[2]);
      const jd = Number(match[3]);
      if (isValidJalaaliDate(jy, jm, jd, options)) return [jy, jm, jd];
    }
  }
  if (options && options.strict) {
    throw new RangeError('Invalid Jalaali date string: ' + input);
  }
  return null;
}

function fromDate(date, utc = false, options) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Expected a valid Date instance');
  }
  const gy = utc ? date.getUTCFullYear() : date.getFullYear();
  const gm = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const gd = utc ? date.getUTCDate() : date.getDate();
  return gregorianToJalaali(gy, gm, gd, options);
}

function toDate(jy, jm, jd, utc = false, options) {
  const g = jalaaliToGregorian(jy, jm, jd, options);
  if (utc) {
    const dt = new Date(0);
    dt.setUTCFullYear(g[0], g[1] - 1, g[2]);
    return dt;
  }
  const dt = new Date(2000, 0, 1, 0, 0, 0, 0);
  dt.setFullYear(g[0], g[1] - 1, g[2]);
  return dt;
}

// ---------- Universal Exports (Browser <script> / CommonJS / AMD) ----------
// Direct object literal on `module.exports` enables static ESM named exports in Node.js (`cjs-module-lexer`).
if (typeof module === 'object' && typeof module.exports === 'object') {
  module.exports = {
    isJalaaliLeap,
    isJalaliLeapYear,
    isGregorianLeap,
    isGregorianLeapYear,
    isJulianLeap,
    daysInJalaaliMonth,
    daysInGregorianMonth,
    daysInJulianMonth,
    jalaaliDayOfYear,
    gregorianDayOfYear,
    gregorianMonthDaysOf,
    marchDayOfNowruz,
    gregorianNewYearDayOfYear,
    jalaaliToGregorian,
    gregorianToJalaali,
    jalaaliToJulian,
    julianToJalaali,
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
    isValidJulianDate,
    formatJalaali,
    formatGregorian,
    parseJalaali,
    fromDate,
    toDate,
  };
} else {
  const api = {
    isJalaaliLeap,
    isJalaliLeapYear,
    isGregorianLeap,
    isGregorianLeapYear,
    isJulianLeap,
    daysInJalaaliMonth,
    daysInGregorianMonth,
    daysInJulianMonth,
    jalaaliDayOfYear,
    gregorianDayOfYear,
    gregorianMonthDaysOf,
    marchDayOfNowruz,
    gregorianNewYearDayOfYear,
    jalaaliToGregorian,
    gregorianToJalaali,
    jalaaliToJulian,
    julianToJalaali,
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
    isValidJulianDate,
    formatJalaali,
    formatGregorian,
    parseJalaali,
    fromDate,
    toDate,
  };
  if (typeof define === 'function' && define.amd) {
    define(function () { return api; });
  } else if (typeof globalThis !== 'undefined') {
    globalThis.JalCal = api;
  }
}
