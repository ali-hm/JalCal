'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const jalcalPath = path.resolve(__dirname, '..', 'jalcal.js');
const jalcalSource = fs.readFileSync(jalcalPath, 'utf8');
const JalCal = require(jalcalPath);

const EXPECTED_EXPORTS = [
  'isJalaaliLeap',
  'isJalaliLeapYear',
  'isGregorianLeap',
  'isGregorianLeapYear',
  'daysInJalaaliMonth',
  'daysInGregorianMonth',
  'jalaaliDayOfYear',
  'gregorianDayOfYear',
  'gregorianMonthDaysOf',
  'marchDayOfNowruz',
  'gregorianNewYearDayOfYear',
  'jalaaliToGregorian',
  'gregorianToJalaali',
  'gregorianWeekday',
  'jalaaliWeekday',
  'getWeekOfYear',
  'jalaaliDateInfo',
  'gregorianDateInfo',
  'addJalaaliDays',
  'addJalaaliMonths',
  'addJalaaliYears',
  'addGregorianDays',
  'addGregorianMonths',
  'addGregorianYears',
  'diffJalaaliDays',
  'diffGregorianDays',
  'isValidJalaaliDate',
  'isValidGregorianDate',
];

const UT_LEAP_YEARS_1206_1498 = new Set([
  1210, 1214, 1218, 1222, 1226, 1230, 1234, 1238,
  1243, 1247, 1251, 1255, 1259, 1263, 1267, 1271,
  1276, 1280, 1284, 1288, 1292, 1296, 1300, 1304,
  1309, 1313, 1317, 1321, 1325, 1329, 1333, 1337,
  1342, 1346, 1350, 1354, 1358, 1362, 1366, 1370,
  1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403,
  1408, 1412, 1416, 1420, 1424, 1428, 1432, 1436,
  1441, 1445, 1449, 1453, 1457, 1461, 1465, 1469,
  1474, 1478, 1482, 1486, 1490, 1494, 1498,
]);

test('single-file module loading across CommonJS, ESM, browser globals, and AMD', async (t) => {
  await t.test('CommonJS require exports all public functions and aliases', () => {
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof JalCal[name], 'function', `Missing CommonJS export: ${name}`);
    }
    assert.strictEqual(JalCal.isJalaliLeapYear, JalCal.isJalaaliLeap);
    assert.strictEqual(JalCal.isGregorianLeapYear, JalCal.isGregorianLeap);
    assert.deepEqual(JalCal.gregorianToJalaali(1996, 3, 20), [1375, 1, 1]);
  });

  await t.test('Native Node.js ESM import exposes default and named exports', async () => {
    const esm = await import(pathToFileURL(jalcalPath).href);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof esm[name], 'function', `Missing ESM named export: ${name}`);
      assert.equal(typeof esm.default[name], 'function', `Missing ESM default export: ${name}`);
    }
    assert.deepEqual(esm.gregorianToJalaali(2025, 3, 20), [1403, 12, 30]);
    assert.deepEqual(esm.jalaaliToGregorian(1375, 12, 30), [1997, 3, 20]);
    assert.equal(esm.isJalaaliLeap(1375), true);
    assert.equal(esm.isJalaliLeapYear(1403), true);
    assert.equal(esm.isValidJalaaliDate(1375, 12, 30), true);
  });

  await t.test('Browser global script loading exposes bare globals and globalThis.JalCal', () => {
    const ctx = { console };
    ctx.globalThis = ctx;
    vm.createContext(ctx);
    vm.runInContext(jalcalSource, ctx);

    assert.equal(typeof ctx.JalCal, 'object');
    assert.equal(typeof ctx.gregorianToJalaali, 'function');
    assert.equal(typeof ctx.jalaaliToGregorian, 'function');
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof ctx.JalCal[name], 'function', `Missing globalThis.JalCal.${name}`);
    }
    assert.deepEqual(Array.from(ctx.gregorianToJalaali(2025, 3, 21)), [1404, 1, 1]);
    assert.deepEqual(Array.from(ctx.JalCal.jalaaliToGregorian(1408, 12, 30)), [2030, 3, 20]);
    assert.equal(vm.runInContext('isJalaliLeapYear(1403) && isGregorianLeapYear(2024)', ctx), true);
  });

  await t.test('AMD define loading registers the full JalCal API', () => {
    let amdExport = null;
    function defineMock(factory) {
      amdExport = factory();
    }
    defineMock.amd = true;
    const ctx = { define: defineMock, console };
    vm.createContext(ctx);
    vm.runInContext(jalcalSource, ctx);

    assert.ok(amdExport);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof amdExport[name], 'function', `Missing AMD export: ${name}`);
    }
    assert.deepEqual(Array.from(amdExport.jalaaliToGregorian(1, 1, 1)), [622, 3, 22]);
  });
});

test('University of Tehran official leap table (1206..1498 SH)', () => {
  for (let jy = 1206; jy <= 1498; jy++) {
    const expected = UT_LEAP_YEARS_1206_1498.has(jy);
    assert.equal(JalCal.isJalaaliLeap(jy), expected, `Leap mismatch for ${jy}`);
    assert.equal(JalCal.daysInJalaaliMonth(jy, 12), expected ? 30 : 29, `Esfand length mismatch for ${jy}`);
  }
});

test('Fixed UT, time.ir, epoch, and historical edge dates', () => {
  const cases = [
    { j: [1, 1, 1],      g: [622, 3, 22] },
    { j: [1210, 1, 1],   g: [1831, 3, 21] },
    { j: [1210, 12, 30], g: [1832, 3, 20] },
    { j: [1243, 1, 1],   g: [1864, 3, 20] },
    { j: [1276, 1, 1],   g: [1897, 3, 20] },
    { j: [1308, 12, 29], g: [1930, 3, 20] },
    { j: [1309, 1, 1],   g: [1930, 3, 21] },
    { j: [1309, 12, 30], g: [1931, 3, 21] },
    { j: [1341, 12, 29], g: [1963, 3, 20] },
    { j: [1342, 1, 1],   g: [1963, 3, 21] },
    { j: [1342, 12, 30], g: [1964, 3, 20] },
    { j: [1374, 12, 29], g: [1996, 3, 19] },
    { j: [1375, 1, 1],   g: [1996, 3, 20] },
    { j: [1375, 12, 30], g: [1997, 3, 20] },
    { j: [1376, 1, 1],   g: [1997, 3, 21] },
    { j: [1378, 12, 10], g: [2000, 2, 29] },
    { j: [1398, 12, 29], g: [2020, 3, 19] },
    { j: [1399, 12, 30], g: [2021, 3, 20] },
    { j: [1400, 1, 1],   g: [2021, 3, 21] },
    { j: [1402, 12, 10], g: [2024, 2, 29] },
    { j: [1403, 1, 1],   g: [2024, 3, 20] },
    { j: [1403, 12, 30], g: [2025, 3, 20] },
    { j: [1404, 1, 1],   g: [2025, 3, 21] },
    { j: [1404, 6, 1],   g: [2025, 8, 23] },
    { j: [1404, 10, 10], g: [2025, 12, 31] },
    { j: [1404, 10, 11], g: [2026, 1, 1] },
    { j: [1407, 1, 1],   g: [2028, 3, 20] },
    { j: [1408, 1, 1],   g: [2029, 3, 20] },
    { j: [1408, 12, 30], g: [2030, 3, 20] },
    { j: [1409, 1, 1],   g: [2030, 3, 21] },
    { j: [1441, 12, 30], g: [2063, 3, 20] },
    { j: [1474, 12, 30], g: [2096, 3, 19] },
    { j: [1478, 12, 10], g: [2100, 2, 28] },
    { j: [1478, 12, 11], g: [2100, 3, 1] },
    { j: [1581, 12, 30], g: [2203, 3, 21] },
    { j: [1680, 12, 30], g: [2302, 3, 21] },
    { j: [1778, 12, 10], g: [2400, 2, 29] },
  ];

  for (const { j, g } of cases) {
    assert.deepEqual(JalCal.jalaaliToGregorian(...j), g, `J->G ${j.join('-')}`);
    assert.deepEqual(JalCal.gregorianToJalaali(...g), j, `G->J ${g.join('-')}`);
  }
});

test('ICU Persian cross-check across all 107,016 days of UT 1206..1498 SH', (t) => {
  const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC',
  });
  if (fmt.resolvedOptions().calendar !== 'persian') {
    t.skip('Intl persian calendar is not supported in this runtime');
    return;
  }

  let checked = 0;
  for (let jy = 1206; jy <= 1498; jy++) {
    const leap = JalCal.isJalaaliLeap(jy);
    for (let jm = 1; jm <= 12; jm++) {
      const dim = jm <= 6 ? 31 : (jm <= 11 ? 30 : (leap ? 30 : 29));
      for (let jd = 1; jd <= dim; jd++) {
        const g = JalCal.jalaaliToGregorian(jy, jm, jd);
        const parts = fmt.formatToParts(new Date(Date.UTC(g[0], g[1] - 1, g[2], 12, 0, 0)));
        let iy = 0, im = 0, id = 0;
        for (let k = 0; k < parts.length; k++) {
          const p = parts[k];
          if (p.type === 'year') iy = +p.value;
          else if (p.type === 'month') im = +p.value;
          else if (p.type === 'day') id = +p.value;
        }
        assert.equal(iy, jy, `ICU year mismatch at ${jy}-${jm}-${jd}`);
        assert.equal(im, jm, `ICU month mismatch at ${jy}-${jm}-${jd}`);
        assert.equal(id, jd, `ICU day mismatch at ${jy}-${jm}-${jd}`);
        checked++;
      }
    }
  }
  assert.equal(checked, 107016);
});

test('Exhaustive +/- 1,000-year round-trip, continuity, and weekday checks (J 400..2450, G 1022..3072)', () => {
  let prevG = null;
  let prevNowruzG = null;
  let prevLeap = false;
  let countJ = 0;

  for (let jy = 400; jy <= 2450; jy++) {
    const leap = JalCal.isJalaaliLeap(jy);
    const gNowruz = JalCal.jalaaliToGregorian(jy, 1, 1);
    if (prevNowruzG !== null) {
      const gap = JalCal.diffGregorianDays(...gNowruz, ...prevNowruzG);
      assert.equal(gap, prevLeap ? 366 : 365, `Nowruz gap mismatch at ${jy - 1}->${jy}`);
    }
    prevNowruzG = gNowruz;
    prevLeap = leap;

    for (let jm = 1; jm <= 12; jm++) {
      const dim = JalCal.daysInJalaaliMonth(jy, jm);
      for (let jd = 1; jd <= dim; jd++) {
        const g = JalCal.jalaaliToGregorian(jy, jm, jd);
        const j = JalCal.gregorianToJalaali(g[0], g[1], g[2]);
        assert.equal(j[0], jy);
        assert.equal(j[1], jm);
        assert.equal(j[2], jd);

        if (prevG !== null) {
          const nextG = JalCal.addGregorianDays(prevG[0], prevG[1], prevG[2], 1);
          assert.equal(nextG[0], g[0]);
          assert.equal(nextG[1], g[1]);
          assert.equal(nextG[2], g[2]);
          assert.equal(JalCal.diffGregorianDays(g[0], g[1], g[2], prevG[0], prevG[1], prevG[2]), 1);
        }
        prevG = g;
        countJ++;
      }
    }
  }
  assert.equal(countJ, 749112);

  const G_DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let countG = 0;
  for (let gy = 1022; gy <= 3072; gy++) {
    const feb = JalCal.isGregorianLeap(gy) ? 29 : 28;
    for (let gm = 1; gm <= 12; gm++) {
      const dim = gm === 2 ? feb : G_DIM[gm - 1];
      for (let gd = 1; gd <= dim; gd++) {
        const j = JalCal.gregorianToJalaali(gy, gm, gd);
        const g = JalCal.jalaaliToGregorian(j[0], j[1], j[2]);
        assert.equal(g[0], gy);
        assert.equal(g[1], gm);
        assert.equal(g[2], gd);

        const expWd = (new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay() + 1) % 7;
        assert.equal(JalCal.gregorianWeekday(gy, gm, gd), expWd);
        countG++;
      }
    }
  }
  assert.equal(countG, 749113);
});

test('Full astronomical range boundaries (-61..3177 SH) and RangeError guards', () => {
  assert.deepEqual(JalCal.jalaaliToGregorian(-61, 1, 1), [560, 3, 20]);
  assert.deepEqual(JalCal.gregorianToJalaali(560, 3, 20), [-61, 1, 1]);
  assert.deepEqual(JalCal.jalaaliToGregorian(3177, 12, 29), [3799, 3, 19]);
  assert.deepEqual(JalCal.gregorianToJalaali(3799, 3, 19), [3177, 12, 29]);

  for (let jy = -61; jy <= 3177; jy++) {
    const g1 = JalCal.jalaaliToGregorian(jy, 1, 1);
    assert.deepEqual(JalCal.gregorianToJalaali(...g1), [jy, 1, 1]);

    const esfand = JalCal.daysInJalaaliMonth(jy, 12);
    const gEnd = JalCal.jalaaliToGregorian(jy, 12, esfand);
    assert.deepEqual(JalCal.gregorianToJalaali(...gEnd), [jy, 12, esfand]);

    if (jy < 3177) {
      const gNext = JalCal.jalaaliToGregorian(jy + 1, 1, 1);
      const expLen = JalCal.isJalaaliLeap(jy) ? 366 : 365;
      assert.equal(JalCal.diffJalaaliDays(jy + 1, 1, 1, jy, 1, 1), expLen);
      assert.equal(JalCal.diffGregorianDays(...gNext, ...g1), expLen);
    }
  }

  assert.throws(() => JalCal.isJalaaliLeap(-62), RangeError);
  assert.throws(() => JalCal.isJalaaliLeap(3178), RangeError);
  assert.throws(() => JalCal.isJalaaliLeap(1404.5), RangeError);
  assert.throws(() => JalCal.jalaaliToGregorian(3178, 1, 1), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(560, 3, 19), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(3799, 3, 20), RangeError);
  assert.throws(() => JalCal.addJalaaliDays(3177, 12, 29, 1), RangeError);
});

test('Arithmetic helpers (add*, diff*), weekOfYear, and validation helpers', () => {
  // addJalaaliMonths / addGregorianMonths
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 1, 15, 0), [1404, 1, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 12, 15, 1), [1405, 1, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 1, 15, -1), [1403, 12, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 3, 15, -3), [1403, 12, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 1, 15, -12), [1403, 1, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 1, 15, -13), [1402, 12, 15]);
  assert.deepEqual(JalCal.addJalaaliMonths(1404, 6, 31, 6), [1404, 12, 29]);
  assert.deepEqual(JalCal.addJalaaliMonths(1403, 6, 31, 6), [1403, 12, 30]);

  assert.deepEqual(JalCal.addGregorianMonths(2025, 12, 15, 1), [2026, 1, 15]);
  assert.deepEqual(JalCal.addGregorianMonths(2025, 1, 15, -1), [2024, 12, 15]);
  assert.deepEqual(JalCal.addGregorianMonths(2025, 3, 15, -3), [2024, 12, 15]);
  assert.deepEqual(JalCal.addGregorianMonths(2025, 1, 15, -13), [2023, 12, 15]);
  assert.deepEqual(JalCal.addGregorianMonths(2024, 1, 31, 1), [2024, 2, 29]);
  assert.deepEqual(JalCal.addGregorianMonths(2025, 1, 31, 1), [2025, 2, 28]);

  // addJalaaliYears / addGregorianYears
  assert.deepEqual(JalCal.addJalaaliYears(1403, 12, 30, 1), [1404, 12, 29]);
  assert.deepEqual(JalCal.addJalaaliYears(1403, 12, 30, 5), [1408, 12, 30]);
  assert.deepEqual(JalCal.addGregorianYears(2024, 2, 29, 1), [2025, 2, 28]);
  assert.deepEqual(JalCal.addGregorianYears(2024, 2, 29, 4), [2028, 2, 29]);

  // Small & large (+/- 1,000 years) day additions and diffs
  for (const delta of [0, 1, -1, 365, -365, 366, -366, 10000, -10000, 365242, -365242]) {
    const jMoved = JalCal.addJalaaliDays(1404, 6, 1, delta);
    assert.equal(JalCal.diffJalaaliDays(...jMoved, 1404, 6, 1), delta);
    assert.deepEqual(JalCal.addJalaaliDays(...jMoved, -delta), [1404, 6, 1]);

    const gMoved = JalCal.addGregorianDays(2025, 8, 23, delta);
    assert.equal(JalCal.diffGregorianDays(...gMoved, 2025, 8, 23), delta);
    assert.deepEqual(JalCal.addGregorianDays(...gMoved, -delta), [2025, 8, 23]);
  }

  // Week-of-year invariants across full leap and common years
  for (const weekStart of [0, 1, 2, 6]) {
    for (const jy of [1403, 1404]) {
      let prevWeek = 1;
      for (let jm = 1; jm <= 12; jm++) {
        const dim = JalCal.daysInJalaaliMonth(jy, jm);
        for (let jd = 1; jd <= dim; jd++) {
          const info = weekStart === 0
            ? JalCal.jalaaliDateInfo(jy, jm, jd)
            : JalCal.jalaaliDateInfo(jy, jm, jd, weekStart);
          const expected = info.dayOfYear === 1 ? 1 : (info.weekday === weekStart ? prevWeek + 1 : prevWeek);
          assert.equal(info.weekOfYear, expected);
          prevWeek = info.weekOfYear;
        }
      }
    }

    for (const gy of [2024, 2025]) {
      let prevWeek = 1;
      for (let gm = 1; gm <= 12; gm++) {
        const dim = JalCal.daysInGregorianMonth(gy, gm);
        for (let gd = 1; gd <= dim; gd++) {
          const info = weekStart === 0
            ? JalCal.gregorianDateInfo(gy, gm, gd)
            : JalCal.gregorianDateInfo(gy, gm, gd, weekStart);
          const expected = info.dayOfYear === 1 ? 1 : (info.weekday === weekStart ? prevWeek + 1 : prevWeek);
          assert.equal(info.weekOfYear, expected);
          prevWeek = info.weekOfYear;
        }
      }
    }
  }

  // Month-days & date validation
  assert.deepEqual(JalCal.gregorianMonthDaysOf(2024), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  assert.deepEqual(JalCal.gregorianMonthDaysOf(2025), [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  assert.equal(JalCal.isValidJalaaliDate(1375, 12, 30), true);
  assert.equal(JalCal.isValidJalaaliDate(1374, 12, 30), false);
  assert.equal(JalCal.isValidJalaaliDate(1404, 6, 31), true);
  assert.equal(JalCal.isValidJalaaliDate(1404, 7, 31), false);
  assert.equal(JalCal.isValidJalaaliDate(-62, 1, 1), false);
  assert.equal(JalCal.isValidJalaaliDate(3178, 1, 1), false);
  assert.equal(JalCal.isValidGregorianDate(2024, 2, 29), true);
  assert.equal(JalCal.isValidGregorianDate(2100, 2, 29), false);
  assert.equal(JalCal.isValidGregorianDate(2025, 4, 31), false);
});
