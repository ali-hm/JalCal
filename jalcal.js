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

// ================== Jalaali & Gregorian Utils (No Date / No JDN) ==================

// ---------- Jalaali astronomical break table (Borkowski 1996, aligned with UT 1206..1498) ----------
const J_MIN_YEAR = -61;
const J_MAX_YEAR = 3177;
const J_BREAKS = [
  -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
  1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178
];
const J_BREAK_LEAPJ = [
  -14, 3, 10, 49, 104, 167, 184, 199, 270, 287, 294,
  397, 500, 509, 532, 549, 564, 581, 596, 771
];

const G_DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const G_MONTH_OFFSETS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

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

/**
 * Returns cumulative Jalaali leap count `leapJ` for year `jy` in O(1) without object allocations.
 * Uses a direct fast-path for modern/near-future years 1210..1634 SH (1831..2255 AD).
 */
function jalaaliLeapCount(jy) {
  assertJalaaliYear(jy);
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

function isJalaaliLeap(jy) {
  assertJalaaliYear(jy);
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

// Branchless O(1) day-of-year -> [gy, gm, gd]
function gregorianDayOfYearToDate(gy, gDOY) {
  if (gDOY <= 31) return [gy, 1, gDOY];
  const leap = isGregorianLeap(gy) ? 1 : 0;
  if (gDOY <= 59 + leap) return [gy, 2, gDOY - 31];
  const adj = gDOY - leap;
  const m = Math.trunc(((adj - 60) * 5 + 2) / 153) + 2;
  return [gy, m + 1, adj - G_MONTH_OFFSETS[m]];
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
  const gy = jy + 621;
  const leapG = Math.trunc(gy / 4) - Math.trunc((Math.trunc(gy / 100) + 1) * 3 / 4) - 150;
  return 20 + jalaaliLeapCount(jy) - leapG;
}

// 1-based Gregorian day-of-year on which 1 Farvardin of Jalaali year jy falls in gyRef.
function gregorianNewYearDayOfYear(jy, gyRef) {
  return (isGregorianLeap(gyRef) ? 60 : 59) + marchDayOfNowruz(jy);
}

// Jalaali -> Gregorian
function jalaaliToGregorian(jy, jm, jd, options) {
  if (options && options.strict && !isValidJalaaliDate(jy, jm, jd)) {
    throw new RangeError('Invalid Jalaali date: ' + jy + '-' + jm + '-' + jd);
  }
  const gy = jy + 621;
  const march = marchDayOfNowruz(jy);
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
    const nwdPrev = gregorianNewYearDayOfYear(jy, prevG);
    return jalaaliDayOfYearToDate(jy, (prevTotal - nwdPrev + 1) + gDOY);
  }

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
  if (gDOY >= nwdCurr) {
    return jalaaliDayOfYearToDate(jyCandidate, gDOY - nwdCurr + 1);
  }

  const jy = jyCandidate - 1;
  const prevG = gy - 1;
  const prevTotal = isGregorianLeap(prevG) ? 366 : 365;
  const nwdPrev = gregorianNewYearDayOfYear(jy, prevG);
  return jalaaliDayOfYearToDate(jy, (prevTotal - nwdPrev + 1) + gDOY);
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
  return 365 * (jy - 1) + jalaaliLeapCount(jy);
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
    if (wd === -1) wd = isJalaali ? jalaaliWeekday(y, m, d) : gregorianWeekday(y, m, d);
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
      if (isValidJalaaliDate(jy, jm, jd)) return [jy, jm, jd];
    }
  }
  if (options && options.strict) {
    throw new RangeError('Invalid Jalaali date string: ' + input);
  }
  return null;
}

function fromDate(date, utc = false) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError('Expected a valid Date instance');
  }
  const gy = utc ? date.getUTCFullYear() : date.getFullYear();
  const gm = (utc ? date.getUTCMonth() : date.getMonth()) + 1;
  const gd = utc ? date.getUTCDate() : date.getDate();
  return gregorianToJalaali(gy, gm, gd);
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

// ---------- Exports ----------
// Direct object literal on `module.exports` enables static ESM named exports in Node.js (`cjs-module-lexer`).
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
