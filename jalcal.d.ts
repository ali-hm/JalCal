export type DateTuple = [number, number, number];

export interface DateInfo {
  weekday: number;
  dayOfYear: number;
  weekOfYear: number;
}

export interface ConversionOptions {
  strict?: boolean;
}

export interface FormatOptions {
  locale?: 'fa' | 'en';
  persianDigits?: boolean;
  weekStart?: number;
}

export interface ParseOptions {
  strict?: boolean;
}

export function isJalaaliLeap(jy: number): boolean;
export const isJalaliLeapYear: typeof isJalaaliLeap;

export function isGregorianLeap(gy: number): boolean;
export const isGregorianLeapYear: typeof isGregorianLeap;

export function daysInJalaaliMonth(jy: number, jm: number): number;
export function daysInGregorianMonth(gy: number, gm: number): number;

export function jalaaliDayOfYear(jy: number, jm: number, jd: number): number;
export function gregorianDayOfYear(gy: number, gm: number, gd: number): number;
export function gregorianMonthDaysOf(year: number): number[];

export function marchDayOfNowruz(jy: number): number;
export function gregorianNewYearDayOfYear(jy: number, gyRef: number): number;

export function jalaaliToGregorian(
  jy: number,
  jm: number,
  jd: number,
  options?: ConversionOptions
): DateTuple;

export function gregorianToJalaali(
  gy: number,
  gm: number,
  gd: number,
  options?: ConversionOptions
): DateTuple;

export function gregorianWeekday(gy: number, gm: number, gd: number): number;
export function jalaaliWeekday(jy: number, jm: number, jd: number): number;

export function getWeekOfYear(dayOfYear: number, weekday: number, weekStart?: number): number;
export function jalaaliDateInfo(jy: number, jm: number, jd: number, weekStart?: number): DateInfo;
export function gregorianDateInfo(gy: number, gm: number, gd: number, weekStart?: number): DateInfo;

export function addJalaaliDays(jy: number, jm: number, jd: number, days: number): DateTuple;
export function addJalaaliMonths(jy: number, jm: number, jd: number, months: number): DateTuple;
export function addJalaaliYears(jy: number, jm: number, jd: number, years: number): DateTuple;

export function addGregorianDays(gy: number, gm: number, gd: number, days: number): DateTuple;
export function addGregorianMonths(gy: number, gm: number, gd: number, months: number): DateTuple;
export function addGregorianYears(gy: number, gm: number, gd: number, years: number): DateTuple;

export function diffJalaaliDays(
  jy1: number,
  jm1: number,
  jd1: number,
  jy2: number,
  jm2: number,
  jd2: number
): number;

export function diffGregorianDays(
  gy1: number,
  gm1: number,
  gd1: number,
  gy2: number,
  gm2: number,
  gd2: number
): number;

export function isValidJalaaliDate(jy: number, jm: number, jd: number): boolean;
export function isValidGregorianDate(gy: number, gm: number, gd: number): boolean;

export function formatJalaali(
  jy: number,
  jm: number,
  jd: number,
  format?: string,
  options?: FormatOptions
): string;

export function formatGregorian(
  gy: number,
  gm: number,
  gd: number,
  format?: string,
  options?: FormatOptions
): string;

export function parseJalaali(input: string, options?: ParseOptions): DateTuple | null;
export function fromDate(date: Date, utc?: boolean): DateTuple;
export function toDate(
  jy: number,
  jm: number,
  jd: number,
  utc?: boolean,
  options?: ConversionOptions
): Date;

export interface JalCalNamespace {
  isJalaaliLeap: typeof isJalaaliLeap;
  isJalaliLeapYear: typeof isJalaaliLeap;
  isGregorianLeap: typeof isGregorianLeap;
  isGregorianLeapYear: typeof isGregorianLeap;
  daysInJalaaliMonth: typeof daysInJalaaliMonth;
  daysInGregorianMonth: typeof daysInGregorianMonth;
  jalaaliDayOfYear: typeof jalaaliDayOfYear;
  gregorianDayOfYear: typeof gregorianDayOfYear;
  gregorianMonthDaysOf: typeof gregorianMonthDaysOf;
  marchDayOfNowruz: typeof marchDayOfNowruz;
  gregorianNewYearDayOfYear: typeof gregorianNewYearDayOfYear;
  jalaaliToGregorian: typeof jalaaliToGregorian;
  gregorianToJalaali: typeof gregorianToJalaali;
  gregorianWeekday: typeof gregorianWeekday;
  jalaaliWeekday: typeof jalaaliWeekday;
  getWeekOfYear: typeof getWeekOfYear;
  jalaaliDateInfo: typeof jalaaliDateInfo;
  gregorianDateInfo: typeof gregorianDateInfo;
  addJalaaliDays: typeof addJalaaliDays;
  addJalaaliMonths: typeof addJalaaliMonths;
  addJalaaliYears: typeof addJalaaliYears;
  addGregorianDays: typeof addGregorianDays;
  addGregorianMonths: typeof addGregorianMonths;
  addGregorianYears: typeof addGregorianYears;
  diffJalaaliDays: typeof diffJalaaliDays;
  diffGregorianDays: typeof diffGregorianDays;
  isValidJalaaliDate: typeof isValidJalaaliDate;
  isValidGregorianDate: typeof isValidGregorianDate;
  formatJalaali: typeof formatJalaali;
  formatGregorian: typeof formatGregorian;
  parseJalaali: typeof parseJalaali;
  fromDate: typeof fromDate;
  toDate: typeof toDate;
}

declare const JalCal: JalCalNamespace;
export default JalCal;

declare global {
  var JalCal: JalCalNamespace;
}
