// Generated from src/jalcal.d.ts by scripts/build.js — do not edit directly.

export type DateTuple = [number, number, number];

export interface DateInfo {
  weekday: number;
  dayOfYear: number;
  weekOfYear: number;
}

export interface ConversionOptions {
  strict?: boolean;
  mode?: 'hybrid' | 'astronomical';
  nowruzOverrides?: Record<number, number>;
}

export interface FormatOptions {
  locale?: 'fa' | 'en';
  persianDigits?: boolean;
  weekStart?: number;
  mode?: 'hybrid' | 'astronomical';
  nowruzOverrides?: Record<number, number>;
}

export interface ParseOptions {
  strict?: boolean;
  mode?: 'hybrid' | 'astronomical';
  nowruzOverrides?: Record<number, number>;
}

export function isJalaaliLeap(jy: number, options?: ConversionOptions): boolean;
export const isJalaliLeapYear: typeof isJalaaliLeap;

export function isGregorianLeap(gy: number): boolean;
export const isGregorianLeapYear: typeof isGregorianLeap;

export function isJulianLeap(y: number): boolean;

export function daysInJalaaliMonth(jy: number, jm: number, options?: ConversionOptions): number;
export function daysInGregorianMonth(gy: number, gm: number): number;
export function daysInJulianMonth(y: number, m: number): number;

export function jalaaliDayOfYear(jy: number, jm: number, jd: number): number;
export function gregorianDayOfYear(gy: number, gm: number, gd: number): number;
export function gregorianMonthDaysOf(year: number): number[];

export function marchDayOfNowruz(jy: number, options?: ConversionOptions): number;
export function gregorianNewYearDayOfYear(jy: number, gyRef: number, options?: ConversionOptions): number;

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

export function jalaaliToJulian(
  jy: number,
  jm: number,
  jd: number,
  options?: ConversionOptions
): DateTuple;

export function julianToJalaali(
  y: number,
  m: number,
  d: number,
  options?: ConversionOptions
): DateTuple;

export function gregorianWeekday(gy: number, gm: number, gd: number): number;
export function jalaaliWeekday(jy: number, jm: number, jd: number, options?: ConversionOptions): number;

export function getWeekOfYear(dayOfYear: number, weekday: number, weekStart?: number): number;
export function jalaaliDateInfo(
  jy: number,
  jm: number,
  jd: number,
  weekStart?: number,
  options?: ConversionOptions
): DateInfo;
export function gregorianDateInfo(gy: number, gm: number, gd: number, weekStart?: number): DateInfo;

export function addJalaaliDays(
  jy: number,
  jm: number,
  jd: number,
  days: number,
  options?: ConversionOptions
): DateTuple;
export function addJalaaliMonths(
  jy: number,
  jm: number,
  jd: number,
  months: number,
  options?: ConversionOptions
): DateTuple;
export function addJalaaliYears(
  jy: number,
  jm: number,
  jd: number,
  years: number,
  options?: ConversionOptions
): DateTuple;

export function addGregorianDays(gy: number, gm: number, gd: number, days: number): DateTuple;
export function addGregorianMonths(gy: number, gm: number, gd: number, months: number): DateTuple;
export function addGregorianYears(gy: number, gm: number, gd: number, years: number): DateTuple;

export function diffJalaaliDays(
  jy1: number,
  jm1: number,
  jd1: number,
  jy2: number,
  jm2: number,
  jd2: number,
  options?: ConversionOptions
): number;

export function diffGregorianDays(
  gy1: number,
  gm1: number,
  gd1: number,
  gy2: number,
  gm2: number,
  gd2: number
): number;

export function isValidJalaaliDate(
  jy: number,
  jm: number,
  jd: number,
  options?: ConversionOptions
): boolean;
export function isValidGregorianDate(gy: number, gm: number, gd: number): boolean;
export function isValidJulianDate(y: number, m: number, d: number): boolean;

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
export function fromDate(date: Date, utc?: boolean, options?: ConversionOptions): DateTuple;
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
  isJulianLeap: typeof isJulianLeap;
  daysInJalaaliMonth: typeof daysInJalaaliMonth;
  daysInGregorianMonth: typeof daysInGregorianMonth;
  daysInJulianMonth: typeof daysInJulianMonth;
  jalaaliDayOfYear: typeof jalaaliDayOfYear;
  gregorianDayOfYear: typeof gregorianDayOfYear;
  gregorianMonthDaysOf: typeof gregorianMonthDaysOf;
  marchDayOfNowruz: typeof marchDayOfNowruz;
  gregorianNewYearDayOfYear: typeof gregorianNewYearDayOfYear;
  jalaaliToGregorian: typeof jalaaliToGregorian;
  gregorianToJalaali: typeof gregorianToJalaali;
  jalaaliToJulian: typeof jalaaliToJulian;
  julianToJalaali: typeof julianToJalaali;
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
  isValidJulianDate: typeof isValidJulianDate;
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
