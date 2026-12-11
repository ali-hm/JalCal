'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');

const { build, normalizeEol } = require('../scripts/build.js');

const jalcalPath = path.resolve(__dirname, '..', 'dist', 'jalcal.js');
const jalcalCjsPath = path.resolve(__dirname, '..', 'dist', 'jalcal.cjs');
const jalcalMjsPath = path.resolve(__dirname, '..', 'dist', 'jalcal.mjs');
const jalcalDtsPath = path.resolve(__dirname, '..', 'dist', 'jalcal.d.ts');
const jalcalSource = fs.readFileSync(jalcalPath, 'utf8');
const JalCal = require(jalcalCjsPath);

const EXPECTED_EXPORTS = [
  'isJalaaliLeap',
  'isJalaliLeapYear',
  'isGregorianLeap',
  'isGregorianLeapYear',
  'isJulianLeap',
  'daysInJalaaliMonth',
  'daysInGregorianMonth',
  'daysInJulianMonth',
  'jalaaliDayOfYear',
  'gregorianDayOfYear',
  'gregorianMonthDaysOf',
  'marchDayOfNowruz',
  'gregorianNewYearDayOfYear',
  'jalaaliToGregorian',
  'gregorianToJalaali',
  'jalaaliToJulian',
  'julianToJalaali',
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
  'isValidJulianDate',
  'formatJalaali',
  'formatGregorian',
  'parseJalaali',
  'fromDate',
  'toDate',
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

test('build artifacts and module loading across dist/jalcal.{cjs,mjs,js,d.ts}', async (t) => {
  await t.test('dist/ outputs are up to date with src/', () => {
    const res = build({ check: true });
    assert.equal(res.ok, true, `Out-of-date build artifacts: ${res.stale.join(', ')}`);
    const dts = fs.readFileSync(jalcalDtsPath, 'utf8');
    assert.ok(dts.includes('export function formatJalaali'));
    assert.ok(dts.includes('export function jalaaliToJulian'));
  });

  await t.test('dist/jalcal.cjs CommonJS require and Node ESM interop export all 38 functions', async () => {
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof JalCal[name], 'function', `Missing CommonJS export: ${name}`);
    }
    assert.strictEqual(JalCal.isJalaliLeapYear, JalCal.isJalaaliLeap);
    assert.strictEqual(JalCal.isGregorianLeapYear, JalCal.isGregorianLeap);
    assert.deepEqual(JalCal.gregorianToJalaali(1996, 3, 20), [1375, 1, 1]);

    const cjsAsEsm = await import(pathToFileURL(jalcalCjsPath).href);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof cjsAsEsm[name], 'function', `Missing dist/jalcal.cjs ESM named export: ${name}`);
      assert.equal(typeof cjsAsEsm.default[name], 'function', `Missing dist/jalcal.cjs ESM default export: ${name}`);
    }
  });

  await t.test('dist/jalcal.mjs native ESM import exposes default and named exports', async () => {
    const mjs = await import(pathToFileURL(jalcalMjsPath).href);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof mjs[name], 'function', `Missing dist/jalcal.mjs named export: ${name}`);
      assert.equal(typeof mjs.default[name], 'function', `Missing dist/jalcal.mjs default export: ${name}`);
    }
    assert.deepEqual(mjs.gregorianToJalaali(1996, 3, 20), [1375, 1, 1]);
    assert.equal(mjs.formatJalaali(1404, 1, 1, 'dddd D MMMM YYYY', { locale: 'en' }), 'Friday 1 Farvardin 1404');
  });

  await t.test('dist/jalcal.js works via CommonJS, Node ESM, Browser <script> globals, and AMD', async () => {
    const umdCjs = require(jalcalPath);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof umdCjs[name], 'function', `Missing dist/jalcal.js CJS export: ${name}`);
    }

    const umdEsm = await import(pathToFileURL(jalcalPath).href);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof umdEsm[name], 'function', `Missing dist/jalcal.js ESM named export: ${name}`);
      assert.equal(typeof umdEsm.default[name], 'function', `Missing dist/jalcal.js ESM default export: ${name}`);
    }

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

    let amdExport = null;
    function defineMock(factory) {
      amdExport = factory();
    }
    defineMock.amd = true;
    const amdCtx = { define: defineMock, console };
    vm.createContext(amdCtx);
    vm.runInContext(jalcalSource, amdCtx);

    assert.ok(amdExport);
    for (const name of EXPECTED_EXPORTS) {
      assert.equal(typeof amdExport[name], 'function', `Missing AMD export: ${name}`);
    }
    assert.deepEqual(Array.from(amdExport.jalaaliToGregorian(1, 1, 1)), [622, 3, 22]);
  });

  await t.test('build check and write handle LF-only (Linux CI) and mixed EOLs cleanly', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jalcal-build-eol-'));
    const repoRoot = path.resolve(__dirname, '..');
    const relFiles = [
      'src/jalcal.js',
      'src/jalcal.d.ts',
      'dist/jalcal.js',
      'dist/jalcal.cjs',
      'dist/jalcal.mjs',
      'dist/jalcal.d.ts',
    ];

    try {
      fs.mkdirSync(path.join(tmpDir, 'src'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'dist'), { recursive: true });

      for (const rel of relFiles) {
        const content = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
        fs.writeFileSync(path.join(tmpDir, rel), normalizeEol(content), 'utf8');
      }

      assert.deepEqual(build({ check: true, root: tmpDir }).stale, []);

      build({ root: tmpDir });
      for (const rel of ['dist/jalcal.js', 'dist/jalcal.cjs', 'dist/jalcal.mjs', 'dist/jalcal.d.ts']) {
        const written = fs.readFileSync(path.join(tmpDir, rel), 'utf8');
        assert.equal(written.includes('\r\n'), false, `${rel} should preserve LF-only line endings`);
      }

      const lfSrcJs = fs.readFileSync(path.join(tmpDir, 'src', 'jalcal.js'), 'utf8');
      fs.writeFileSync(path.join(tmpDir, 'src', 'jalcal.js'), lfSrcJs.replace(/\n/g, '\r\n'), 'utf8');
      assert.equal(build({ check: true, root: tmpDir }).ok, true);

      const distJsPath = path.join(tmpDir, 'dist', 'jalcal.js');
      const distJsContent = fs.readFileSync(distJsPath, 'utf8');
      fs.writeFileSync(distJsPath, `${distJsContent} `, 'utf8');
      const modifiedRes = build({ check: true, root: tmpDir });
      assert.equal(modifiedRes.ok, false);
      assert.ok(modifiedRes.stale.includes('dist/jalcal.js (out of date)'));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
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

test('Full 8,000-year hybrid range (-2621..5378 SH), seams, and RangeError guards', () => {
  assert.deepEqual(JalCal.jalaaliToGregorian(-61, 1, 1), [560, 3, 20]);
  assert.deepEqual(JalCal.gregorianToJalaali(560, 3, 20), [-61, 1, 1]);
  assert.deepEqual(JalCal.jalaaliToGregorian(3177, 12, 29), [3799, 3, 19]);
  assert.deepEqual(JalCal.gregorianToJalaali(3799, 3, 19), [3177, 12, 29]);

  // Borkowski / astronomical seam continuity (-62 -> -61 -> -60 and 3176 -> 3177 -> 3178 -> 3179)
  for (const jy of [-62, -61, -60, 3176, 3177, 3178, 3179]) {
    const end = [jy, 12, JalCal.daysInJalaaliMonth(jy, 12)];
    const next = JalCal.addJalaaliDays(...end, 1);
    assert.deepEqual(next, [jy + 1, 1, 1]);
    const gEnd = JalCal.jalaaliToGregorian(...end);
    const gNext = JalCal.jalaaliToGregorian(...next);
    assert.deepEqual(JalCal.addGregorianDays(...gEnd, 1), gNext);
    assert.deepEqual(JalCal.gregorianToJalaali(...gEnd), end);
    assert.deepEqual(JalCal.gregorianToJalaali(...gNext), next);
  }

  for (let jy = -2621; jy <= 5378; jy++) {
    const g1 = JalCal.jalaaliToGregorian(jy, 1, 1);
    assert.deepEqual(JalCal.gregorianToJalaali(...g1), [jy, 1, 1]);

    const esfand = JalCal.daysInJalaaliMonth(jy, 12);
    const gEnd = JalCal.jalaaliToGregorian(jy, 12, esfand);
    assert.deepEqual(JalCal.gregorianToJalaali(...gEnd), [jy, 12, esfand]);

    if (jy < 5378) {
      const gNext = JalCal.jalaaliToGregorian(jy + 1, 1, 1);
      const expLen = JalCal.isJalaaliLeap(jy) ? 366 : 365;
      assert.equal(JalCal.diffJalaaliDays(jy + 1, 1, 1, jy, 1, 1), expLen);
      assert.equal(JalCal.diffGregorianDays(...gNext, ...g1), expLen);
    }
  }

  const gMin = JalCal.jalaaliToGregorian(-2621, 1, 1);
  const gMaxEnd = JalCal.jalaaliToGregorian(5378, 12, JalCal.daysInJalaaliMonth(5378, 12));
  assert.throws(() => JalCal.isJalaaliLeap(-2622), RangeError);
  assert.throws(() => JalCal.isJalaaliLeap(5379), RangeError);
  assert.throws(() => JalCal.isJalaaliLeap(1404.5), RangeError);
  assert.throws(() => JalCal.jalaaliToGregorian(5379, 1, 1), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(...JalCal.addGregorianDays(...gMin, -1)), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(...JalCal.addGregorianDays(...gMaxEnd, 1)), RangeError);
  assert.throws(() => JalCal.addJalaaliDays(5378, 12, JalCal.daysInJalaaliMonth(5378, 12), 1), RangeError);
  assert.throws(() => JalCal.addJalaaliDays(-2621, 1, 1, -1), RangeError);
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

  // Small, +/- 1,000-year, and multi-millennium (+/- 1,000,000 days) day additions and diffs
  for (const delta of [0, 1, -1, 365, -365, 366, -366, 10000, -10000, 365242, -365242, 1000000, -1000000]) {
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
  assert.equal(JalCal.isValidJalaaliDate(-62, 1, 1), true);
  assert.equal(JalCal.isValidJalaaliDate(3178, 1, 1), true);
  assert.equal(JalCal.isValidJalaaliDate(-2622, 1, 1), false);
  assert.equal(JalCal.isValidJalaaliDate(5379, 1, 1), false);
  assert.equal(JalCal.isValidGregorianDate(2024, 2, 29), true);
  assert.equal(JalCal.isValidGregorianDate(2100, 2, 29), false);
  assert.equal(JalCal.isValidGregorianDate(2025, 4, 31), false);
});

test('Strict validation mode on jalaaliToGregorian and gregorianToJalaali', () => {
  assert.deepEqual(JalCal.jalaaliToGregorian(1403, 12, 30, { strict: true }), [2025, 3, 20]);
  assert.deepEqual(JalCal.gregorianToJalaali(2024, 2, 29, { strict: true }), [1402, 12, 10]);

  assert.throws(() => JalCal.jalaaliToGregorian(1404, 12, 30, { strict: true }), RangeError);
  assert.throws(() => JalCal.jalaaliToGregorian(1404, 7, 31, { strict: true }), RangeError);
  assert.throws(() => JalCal.jalaaliToGregorian(1404, 13, 1, { strict: true }), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(2025, 2, 29, { strict: true }), RangeError);
  assert.throws(() => JalCal.gregorianToJalaali(2025, 13, 1, { strict: true }), RangeError);
});

test('formatJalaali and formatGregorian tokens, locales, Persian digits, and escaping', () => {
  assert.equal(JalCal.formatJalaali(1404, 1, 5), '1404-01-05');
  assert.equal(JalCal.formatGregorian(2025, 3, 21), '2025-03-21');

  // English tokens containing token letters (Mordad, Khordad, Monday, December) must not double-replace
  assert.equal(
    JalCal.formatJalaali(1404, 5, 6, 'dddd D MMMM YYYY ([DOY] DDD/DDDD, [W] W/WW)', { locale: 'en' }),
    'Monday 6 Mordad 1404 (DOY 130/130, W 20/20)'
  );
  assert.equal(
    JalCal.formatJalaali(1404, 3, 1, 'YY/MM/DD MMM ddd d', { locale: 'en' }),
    '04/03/01 Kho Thu 5'
  );
  assert.equal(
    JalCal.formatGregorian(2025, 12, 1, 'dddd D MMMM YYYY ([Dec] MMM)', { locale: 'en' }),
    'Monday 1 December 2025 (Dec Dec)'
  );

  // Persian locale & Persian digits (escaped text stays untouched)
  assert.equal(
    JalCal.formatJalaali(1404, 1, 1, 'dddd D MMMM YYYY [ساعت 12]', { locale: 'fa', persianDigits: true }),
    'جمعه ۱ فروردین ۱۴۰۴ ساعت 12'
  );
  assert.equal(
    JalCal.formatJalaali(1404, 6, 1, 'YYYY/MM/DD ddd (MMM)', { locale: 'fa', persianDigits: true }),
    '۱۴۰۴/۰۶/۰۱ ش (شهر)'
  );
  assert.equal(
    JalCal.formatGregorian(2025, 3, 21, 'dddd D MMMM YYYY', { locale: 'fa', persianDigits: true }),
    'جمعه ۲۱ مارس ۲۰۲۵'
  );

  // Early & negative years + custom weekStart
  assert.equal(JalCal.formatJalaali(1, 1, 1, 'YYYY-MM-DD YY'), '0001-01-01 01');
  assert.equal(JalCal.formatJalaali(-61, 1, 1, 'YYYY-MM-DD YY'), '-0061-01-01 61');
  assert.equal(JalCal.formatJalaali(1400, 1, 7, 'W WW', { weekStart: 6 }), '2 02');
});

test('parseJalaali and JS Date adapters (fromDate, toDate)', () => {
  assert.deepEqual(JalCal.parseJalaali('1404-01-05'), [1404, 1, 5]);
  assert.deepEqual(JalCal.parseJalaali('1404/6/1'), [1404, 6, 1]);
  assert.deepEqual(JalCal.parseJalaali(' 1403.12.30 '), [1403, 12, 30]);
  assert.deepEqual(JalCal.parseJalaali('۱۴۰۴/۰۱/۰۵'), [1404, 1, 5]);
  assert.deepEqual(JalCal.parseJalaali('١٣٧٥-١٢-٣٠'), [1375, 12, 30]);
  assert.deepEqual(JalCal.parseJalaali('-61-01-01'), [-61, 1, 1]);

  assert.equal(JalCal.parseJalaali('1404-12-30'), null);
  assert.equal(JalCal.parseJalaali('not-a-date'), null);
  assert.equal(JalCal.parseJalaali(null), null);
  assert.throws(() => JalCal.parseJalaali('1404-12-30', { strict: true }), RangeError);
  assert.throws(() => JalCal.parseJalaali('bad', { strict: true }), RangeError);

  const dUtc = JalCal.toDate(1403, 12, 30, true);
  assert.equal(dUtc.toISOString(), '2025-03-20T00:00:00.000Z');
  assert.deepEqual(JalCal.fromDate(dUtc, true), [1403, 12, 30]);

  const dEarly = JalCal.toDate(1, 1, 1, true);
  assert.equal(dEarly.getUTCFullYear(), 622);
  assert.equal(dEarly.getUTCMonth(), 2);
  assert.equal(dEarly.getUTCDate(), 22);
  assert.deepEqual(JalCal.fromDate(dEarly, true), [1, 1, 1]);

  const dLocal = JalCal.toDate(1404, 1, 1, false);
  assert.equal(dLocal.getFullYear(), 2025);
  assert.equal(dLocal.getMonth(), 2);
  assert.equal(dLocal.getDate(), 21);
  assert.deepEqual(JalCal.fromDate(dLocal, false), [1404, 1, 1]);

  assert.throws(() => JalCal.fromDate(new Date('invalid')), TypeError);
  assert.throws(() => JalCal.fromDate('2025-03-21'), TypeError);
  assert.throws(() => JalCal.toDate(1404, 12, 30, true, { strict: true }), RangeError);
});

test('Astronomical mode, nowruzOverrides, and historical Julian calendar support', () => {
  const astro = { mode: 'astronomical' };

  // Astronomical mode matches all 293 years of UT 1206..1498 SH
  for (let jy = 1206; jy <= 1498; jy++) {
    assert.equal(JalCal.isJalaaliLeap(jy, astro), UT_LEAP_YEARS_1206_1498.has(jy), `Astro UT leap mismatch at ${jy}`);
  }

  // Knife-edge equinoxes 1503 SH (2124-03-20) and 1602 SH (2223-03-21) match ICU in astronomical mode
  assert.deepEqual(JalCal.jalaaliToGregorian(1503, 1, 1, astro), [2124, 3, 20]);
  assert.deepEqual(JalCal.jalaaliToGregorian(1602, 1, 1, astro), [2223, 3, 21]);

  // Full 8,000-year invariant in astronomical mode + extreme round-trips
  for (let jy = -2621; jy <= 5378; jy++) {
    const g1 = JalCal.jalaaliToGregorian(jy, 1, 1, astro);
    assert.deepEqual(JalCal.gregorianToJalaali(...g1, astro), [jy, 1, 1]);
    if (jy < 5378) {
      const gNext = JalCal.jalaaliToGregorian(jy + 1, 1, 1, astro);
      const len = JalCal.diffGregorianDays(...gNext, ...g1);
      assert.equal(len, JalCal.isJalaaliLeap(jy, astro) ? 366 : 365);
    }
  }
  for (const jy of [-2621, -1000, 1, 1503, 4000, 5378]) {
    const esfand = JalCal.daysInJalaaliMonth(jy, 12, astro);
    const gEnd = JalCal.jalaaliToGregorian(jy, 12, esfand, astro);
    assert.deepEqual(JalCal.gregorianToJalaali(...gEnd, astro), [jy, 12, esfand]);
  }

  // nowruzOverrides shifts Nowruz and adjusts adjacent year leap status consistently
  const ov = { nowruzOverrides: { 1503: 20 } };
  assert.deepEqual(JalCal.jalaaliToGregorian(1503, 1, 1, ov), [2124, 3, 20]);
  assert.equal(JalCal.isJalaaliLeap(1502, ov), false);
  assert.equal(JalCal.isJalaaliLeap(1503, ov), true);
  assert.deepEqual(JalCal.gregorianToJalaali(2124, 3, 19, ov), [1502, 12, 29]);
  assert.deepEqual(JalCal.gregorianToJalaali(2124, 3, 20, ov), [1503, 1, 1]);
  assert.deepEqual(JalCal.gregorianToJalaali(...JalCal.jalaaliToGregorian(1503, 12, 30, ov), ov), [1503, 12, 30]);

  // Historical Julian calendar conversions (no JDN)
  assert.deepEqual(JalCal.jalaaliToJulian(1, 1, 1), [622, 3, 19]);
  assert.deepEqual(JalCal.julianToJalaali(622, 3, 19), [1, 1, 1]);
  assert.deepEqual(JalCal.gregorianToJalaali(1582, 10, 15), [961, 7, 23]);
  assert.deepEqual(JalCal.jalaaliToJulian(961, 7, 23), [1582, 10, 5]);
  assert.deepEqual(JalCal.julianToJalaali(1582, 10, 5), [961, 7, 23]);

  assert.equal(JalCal.isJulianLeap(1900), true);
  assert.equal(JalCal.daysInJulianMonth(1900, 2), 29);
  assert.equal(JalCal.isValidJulianDate(1900, 2, 29), true);
  assert.equal(JalCal.isValidJulianDate(1901, 2, 29), false);
  assert.throws(() => JalCal.julianToJalaali(1901, 2, 29, { strict: true }), RangeError);
  assert.deepEqual(JalCal.jalaaliToJulian(...JalCal.julianToJalaali(1900, 2, 29)), [1900, 2, 29]);

  // Pre-1582 Julian round-trips across -1999..1582 (inside -2621..5378 SH)
  for (let y = -1999; y <= 1582; y += 7) {
    const samples = [[y, 1, 1], [y, 3, 25], [y, 12, 31]];
    if (JalCal.isJulianLeap(y)) samples.push([y, 2, 29]);
    for (const jul of samples) {
      const j = JalCal.julianToJalaali(...jul);
      assert.deepEqual(JalCal.jalaaliToJulian(...j), jul);
    }
  }
});
