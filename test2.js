// Works directly in Node.js (`node test2.js`), via `vm.runInThisContext`, or in a browser `<script>` tag.
if (typeof gregorianToJalaali === 'undefined' && typeof require === 'function') {
  Object.assign(globalThis, require('./dist/jalcal.js'));
}

const SUITE_START = Date.now();
let FAIL = 0, PASS = 0;

function fmtG(g) { return `${g[0]}-${String(g[1]).padStart(2, '0')}-${String(g[2]).padStart(2, '0')}`; }
function fmtJ(j) { return `${j[0]}-${String(j[1]).padStart(2, '0')}-${String(j[2]).padStart(2, '0')}`; }
function eqArr(a, b) {
  return Array.isArray(a) && Array.isArray(b) &&
         a.length === b.length &&
         a.every((v, i) => Object.is(v, b[i]));
}

function assertEq(actual, expected, msg) {
  const t = typeof expected;
  let ok;

  if (t === 'number' || t === 'string' || t === 'boolean' || expected == null) {
    ok = Object.is(actual, expected);
  } else if (Array.isArray(expected)) {
    ok = eqArr(actual, expected);
  } else {
    ok = false;
  }

  if (!ok) {
    if (FAIL < 25) {
      console.error('❌', msg, '\n   expected:', expected, '\n   actual  :', actual);
    }
    FAIL++;
  } else {
    PASS++;
  }
}

function assertThrowsRange(fn, msg) {
  let threw = false;
  try {
    fn();
  } catch (err) {
    threw = err instanceof RangeError;
  }
  assertEq(threw, true, msg);
}

function header(title) { console.log('\n=== ' + title + ' ==='); }

// ---------- 1. Official University of Tehran leap table (1206..1498) ----------
header('University of Tehran official leap table (1206..1498 SH)');

const UT_LEAP_YEARS_1206_1498 = new Set([
  1210, 1214, 1218, 1222, 1226, 1230, 1234, 1238,
  1243, 1247, 1251, 1255, 1259, 1263, 1267, 1271,
  1276, 1280, 1284, 1288, 1292, 1296, 1300, 1304,
  1309, 1313, 1317, 1321, 1325, 1329, 1333, 1337,
  1342, 1346, 1350, 1354, 1358, 1362, 1366, 1370,
  1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403,
  1408, 1412, 1416, 1420, 1424, 1428, 1432, 1436,
  1441, 1445, 1449, 1453, 1457, 1461, 1465, 1469,
  1474, 1478, 1482, 1486, 1490, 1494, 1498
]);

for (let jy = 1206; jy <= 1498; jy++) {
  const expectedLeap = UT_LEAP_YEARS_1206_1498.has(jy);
  assertEq(isJalaaliLeap(jy), expectedLeap, `UT leap check ${jy}`);
  assertEq(daysInJalaaliMonth(jy, 12), expectedLeap ? 30 : 29, `UT Esfand days ${jy}`);
}

// ---------- 2. Fixed UT / time.ir / edge cases ----------
header('Fixed UT, time.ir, epoch, and historical cases');

const fixedJG = [
  // Epoch & early anchor
  { j: [1, 1, 1],       g: [622, 3, 22] },

  // UT 5-year leap transitions (خماسی) & surrounding Nowruz boundaries
  { j: [1210, 1, 1],    g: [1831, 3, 21] },
  { j: [1210, 12, 30],  g: [1832, 3, 20] },
  { j: [1243, 1, 1],    g: [1864, 3, 20] },
  { j: [1243, 12, 30],  g: [1865, 3, 20] },
  { j: [1276, 1, 1],    g: [1897, 3, 20] },
  { j: [1276, 12, 30],  g: [1898, 3, 20] },
  { j: [1308, 12, 29],  g: [1930, 3, 20] },
  { j: [1309, 1, 1],    g: [1930, 3, 21] },
  { j: [1309, 12, 30],  g: [1931, 3, 21] },
  { j: [1341, 12, 29],  g: [1963, 3, 20] },
  { j: [1342, 1, 1],    g: [1963, 3, 21] },
  { j: [1342, 12, 30],  g: [1964, 3, 20] },
  { j: [1374, 12, 29],  g: [1996, 3, 19] },
  { j: [1375, 1, 1],    g: [1996, 3, 20] },
  { j: [1375, 12, 30],  g: [1997, 3, 20] },
  { j: [1376, 1, 1],    g: [1997, 3, 21] },

  // Modern & Gregorian leap / century boundary cases
  { j: [1378, 12, 10],  g: [2000, 2, 29] },
  { j: [1398, 12, 29],  g: [2020, 3, 19] },
  { j: [1399, 12, 30],  g: [2021, 3, 20] },
  { j: [1400, 1, 1],    g: [2021, 3, 21] },
  { j: [1402, 12, 10],  g: [2024, 2, 29] },
  { j: [1403, 1, 1],    g: [2024, 3, 20] },
  { j: [1403, 12, 30],  g: [2025, 3, 20] },
  { j: [1404, 1, 1],    g: [2025, 3, 21] },
  { j: [1404, 6, 1],    g: [2025, 8, 23] },
  { j: [1404, 10, 10],  g: [2025, 12, 31] },
  { j: [1404, 10, 11],  g: [2026, 1, 1] },
  { j: [1404, 12, 29],  g: [2026, 3, 20] },
  { j: [1407, 1, 1],    g: [2028, 3, 20] },
  { j: [1408, 1, 1],    g: [2029, 3, 20] },
  { j: [1408, 12, 30],  g: [2030, 3, 20] },
  { j: [1409, 1, 1],    g: [2030, 3, 21] },
  { j: [1441, 12, 30],  g: [2063, 3, 20] },
  { j: [1474, 12, 30],  g: [2096, 3, 19] },
  { j: [1478, 12, 10],  g: [2100, 2, 28] },
  { j: [1478, 12, 11],  g: [2100, 3, 1] },
  { j: [1581, 12, 30],  g: [2203, 3, 21] },
  { j: [1680, 12, 30],  g: [2302, 3, 21] },
  { j: [1778, 12, 10],  g: [2400, 2, 29] },

  // Esfand 29 -> March 20 / March 19 cases
  { j: [1353, 12, 29],  g: [1975, 3, 20] },
  { j: [1357, 12, 29],  g: [1979, 3, 20] },
  { j: [1361, 12, 29],  g: [1983, 3, 20] },
  { j: [1365, 12, 29],  g: [1987, 3, 20] },
  { j: [1369, 12, 29],  g: [1991, 3, 20] },
  { j: [1373, 12, 29],  g: [1995, 3, 20] },
  { j: [1411, 12, 29],  g: [2033, 3, 19] },
  { j: [1415, 12, 29],  g: [2037, 3, 19] },
  { j: [1419, 12, 29],  g: [2041, 3, 19] },
  { j: [1423, 12, 29],  g: [2045, 3, 19] },
  { j: [1427, 12, 29],  g: [2049, 3, 19] },
  { j: [1431, 12, 29],  g: [2053, 3, 19] },
  { j: [1435, 12, 29],  g: [2057, 3, 19] },
  { j: [1440, 12, 29],  g: [2062, 3, 19] },
  { j: [1444, 12, 29],  g: [2066, 3, 19] },
  { j: [1448, 12, 29],  g: [2070, 3, 19] },
  { j: [1452, 12, 29],  g: [2074, 3, 19] },
  { j: [1456, 12, 29],  g: [2078, 3, 19] },
  { j: [1460, 12, 29],  g: [2082, 3, 19] },
  { j: [1464, 12, 29],  g: [2086, 3, 19] },
  { j: [1468, 12, 29],  g: [2090, 3, 19] },
  { j: [1473, 12, 29],  g: [2095, 3, 19] },
  { j: [1477, 12, 29],  g: [2099, 3, 19] },
  { j: [1481, 12, 29],  g: [2103, 3, 20] },
  { j: [1485, 12, 29],  g: [2107, 3, 20] },
  { j: [1489, 12, 29],  g: [2111, 3, 20] },
  { j: [1493, 12, 29],  g: [2115, 3, 20] },
  { j: [1497, 12, 29],  g: [2119, 3, 20] },
];

for (const { j, g } of fixedJG) {
  assertEq(jalaaliToGregorian(j[0], j[1], j[2]), g, `J→G ${fmtJ(j)} -> ${fmtG(g)}`);
  assertEq(gregorianToJalaali(g[0], g[1], g[2]), j, `G→J ${fmtG(g)} -> ${fmtJ(j)}`);
}

// ---------- 3. Edges around Nowruz ----------
header('Edges around Nowruz & leap-day transitions');

const edges = [
  { j: [1309, 1, 1], g: [1930, 3, 21], jPrev: [1308, 12, 29], gPrev: [1930, 3, 20] },
  { j: [1342, 1, 1], g: [1963, 3, 21], jPrev: [1341, 12, 29], gPrev: [1963, 3, 20] },
  { j: [1375, 1, 1], g: [1996, 3, 20], jPrev: [1374, 12, 29], gPrev: [1996, 3, 19] },
  { j: [1376, 1, 1], g: [1997, 3, 21], jPrev: [1375, 12, 30], gPrev: [1997, 3, 20] },
  { j: [1399, 1, 1], g: [2020, 3, 20], jPrev: [1398, 12, 29], gPrev: [2020, 3, 19] },
  { j: [1400, 1, 1], g: [2021, 3, 21], jPrev: [1399, 12, 30], gPrev: [2021, 3, 20] },
  { j: [1407, 1, 1], g: [2028, 3, 20], jPrev: [1406, 12, 29], gPrev: [2028, 3, 19] },
  { j: [1408, 1, 1], g: [2029, 3, 20], jPrev: [1407, 12, 29], gPrev: [2029, 3, 19] },
  { j: [1409, 1, 1], g: [2030, 3, 21], jPrev: [1408, 12, 30], gPrev: [2030, 3, 20] },
];

for (const e of edges) {
  assertEq(jalaaliToGregorian(...e.j), e.g, `Nowruz J→G ${fmtJ(e.j)} -> ${fmtG(e.g)}`);
  assertEq(gregorianToJalaali(...e.g), e.j, `Nowruz G→J ${fmtG(e.g)} -> ${fmtJ(e.j)}`);
  assertEq(addJalaaliDays(...e.j, -1), e.jPrev, `Prev day J: ${fmtJ(e.j)} -> ${fmtJ(e.jPrev)}`);
  assertEq(addGregorianDays(...e.g, -1), e.gPrev, `Prev day G: ${fmtG(e.g)} -> ${fmtG(e.gPrev)}`);
  assertEq(addJalaaliDays(...e.jPrev, +1), e.j, `Next day J: ${fmtJ(e.jPrev)} -> ${fmtJ(e.j)}`);
  assertEq(addGregorianDays(...e.gPrev, +1), e.g, `Next day G: ${fmtG(e.gPrev)} -> ${fmtG(e.g)}`);
}

// ---------- 4. ICU Persian Calendar cross-check across all 107,016 days of UT 1206..1498 ----------
header('ICU Persian cross-check (every day of UT 1206..1498)');

if (typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function') {
  const icuFmt = new Intl.DateTimeFormat('en-US-u-ca-persian', {
    year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC'
  });
  const icuProbe = icuFmt.formatToParts(new Date(Date.UTC(2025, 2, 21, 12, 0, 0)));
  if (icuFmt.resolvedOptions().calendar === 'persian' && icuProbe.some(p => p.type === 'year')) {
    let icuDaysChecked = 0;
    for (let jy = 1206; jy <= 1498; jy++) {
      const leap = isJalaaliLeap(jy);
      for (let jm = 1; jm <= 12; jm++) {
        const dim = jm <= 6 ? 31 : (jm <= 11 ? 30 : (leap ? 30 : 29));
        for (let jd = 1; jd <= dim; jd++) {
          const g = jalaaliToGregorian(jy, jm, jd);
          const parts = icuFmt.formatToParts(new Date(Date.UTC(g[0], g[1] - 1, g[2], 12, 0, 0)));
          let iy = 0, im = 0, id = 0;
          for (let k = 0; k < parts.length; k++) {
            const p = parts[k];
            if (p.type === 'year') iy = +p.value;
            else if (p.type === 'month') im = +p.value;
            else if (p.type === 'day') id = +p.value;
          }
          if (iy !== jy || im !== jm || id !== jd) {
            assertEq([iy, im, id], [jy, jm, jd], `ICU mismatch at J=${fmtJ([jy, jm, jd])} G=${fmtG(g)}`);
          } else {
            PASS++;
          }
          icuDaysChecked++;
        }
      }
    }
    console.log(`   ICU checked ${icuDaysChecked} days across UT 1206..1498 SH.`);
  }
}

// ---------- 5. Exhaustive +/- 1,000-year suite (J: 400..2450, G: 1022..3072) ----------
header('Exhaustive +/- 1,000-year round-trip, continuity, and weekday suite');

(function testJalaali2051Years() {
  let prevG = null;
  let prevNowruzG = null;
  let prevLeap = false;
  let count = 0;

  for (let jy = 400; jy <= 2450; jy++) {
    const leap = isJalaaliLeap(jy);
    const gNowruz = jalaaliToGregorian(jy, 1, 1);
    if (prevNowruzG !== null) {
      const gap = diffGregorianDays(gNowruz[0], gNowruz[1], gNowruz[2], prevNowruzG[0], prevNowruzG[1], prevNowruzG[2]);
      const expGap = prevLeap ? 366 : 365;
      if (gap !== expGap) {
        assertEq(gap, expGap, `Nowruz gap mismatch at ${jy - 1}->${jy}`);
      } else { PASS++; }
    }
    prevNowruzG = gNowruz;
    prevLeap = leap;

    for (let jm = 1; jm <= 12; jm++) {
      const dimJ = daysInJalaaliMonth(jy, jm);
      for (let jd = 1; jd <= dimJ; jd++) {
        const g = jalaaliToGregorian(jy, jm, jd);
        const j = gregorianToJalaali(g[0], g[1], g[2]);
        if (j[0] !== jy || j[1] !== jm || j[2] !== jd) {
          assertEq(j, [jy, jm, jd], `Round-trip J→G→J failed at ${fmtJ([jy, jm, jd])} (via ${fmtG(g)})`);
        } else { PASS++; }

        if (prevG !== null) {
          const nextG = addGregorianDays(prevG[0], prevG[1], prevG[2], 1);
          if (nextG[0] !== g[0] || nextG[1] !== g[1] || nextG[2] !== g[2]) {
            assertEq(g, nextG, `Continuity addGregorianDays failed at ${fmtJ([jy, jm, jd])}`);
          } else { PASS++; }

          const d = diffGregorianDays(g[0], g[1], g[2], prevG[0], prevG[1], prevG[2]);
          if (d !== 1) {
            assertEq(d, 1, `Continuity diffGregorianDays failed at ${fmtJ([jy, jm, jd])}`);
          } else { PASS++; }
        }
        prevG = g;
        count++;
      }
    }
  }
  console.log(`   Jalaali 400..2450 (2,051 years): ${count} days verified.`);
})();

(function testGregorian2051Years() {
  const G_DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let count = 0;

  for (let gy = 1022; gy <= 3072; gy++) {
    const feb = isGregorianLeap(gy) ? 29 : 28;
    for (let gm = 1; gm <= 12; gm++) {
      const dim = gm === 2 ? feb : G_DIM[gm - 1];
      for (let gd = 1; gd <= dim; gd++) {
        const j = gregorianToJalaali(gy, gm, gd);
        const g = jalaaliToGregorian(j[0], j[1], j[2]);
        if (g[0] !== gy || g[1] !== gm || g[2] !== gd) {
          assertEq(g, [gy, gm, gd], `Round-trip G→J→G failed at ${fmtG([gy, gm, gd])} (via ${fmtJ(j)})`);
        } else { PASS++; }

        const expWd = (new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay() + 1) % 7;
        const actWd = gregorianWeekday(gy, gm, gd);
        if (actWd !== expWd) {
          assertEq(actWd, expWd, `Weekday mismatch at ${fmtG([gy, gm, gd])}`);
        } else { PASS++; }

        count++;
      }
    }
  }
  console.log(`   Gregorian 1022..3072 (2,051 years): ${count} days verified.`);
})();

// ---------- 6. Full 8,000-year hybrid range boundaries (-2621..5378 SH) ----------
header('Full supported range boundaries (-2621..5378 SH, 8,000 years)');

for (let jy = -2621; jy <= 5378; jy++) {
  const g1 = jalaaliToGregorian(jy, 1, 1);
  const j1 = gregorianToJalaali(g1[0], g1[1], g1[2]);
  if (!eqArr(j1, [jy, 1, 1])) {
    assertEq(j1, [jy, 1, 1], `Range Nowruz round-trip ${jy}`);
  } else { PASS++; }

  const esfandDays = daysInJalaaliMonth(jy, 12);
  const gEnd = jalaaliToGregorian(jy, 12, esfandDays);
  const jEnd = gregorianToJalaali(gEnd[0], gEnd[1], gEnd[2]);
  if (!eqArr(jEnd, [jy, 12, esfandDays])) {
    assertEq(jEnd, [jy, 12, esfandDays], `Range Esfand-end round-trip ${jy}`);
  } else { PASS++; }

  if (jy < 5378) {
    const gNext = jalaaliToGregorian(jy + 1, 1, 1);
    const dJ = diffJalaaliDays(jy + 1, 1, 1, jy, 1, 1);
    const dG = diffGregorianDays(gNext[0], gNext[1], gNext[2], g1[0], g1[1], g1[2]);
    const expLen = isJalaaliLeap(jy) ? 366 : 365;
    if (dJ !== expLen || dG !== expLen) {
      assertEq([dJ, dG], [expLen, expLen], `Year length mismatch at ${jy}`);
    } else { PASS++; }
  }
}

// ---------- 7. Helpers, arithmetic, weekOfYear, validation & error handling ----------
header('Helpers, arithmetic, weekOfYear, validation, and aliases');

// addJalaaliMonths / addGregorianMonths (positive, zero, negative, clamping)
assertEq(addJalaaliMonths(1404, 1, 15, 0), [1404, 1, 15], 'addJalaaliMonths 0');
assertEq(addJalaaliMonths(1404, 1, 15, 1), [1404, 2, 15], 'addJalaaliMonths +1');
assertEq(addJalaaliMonths(1404, 12, 15, 1), [1405, 1, 15], 'addJalaaliMonths +1 year rollover');
assertEq(addJalaaliMonths(1404, 1, 15, -1), [1403, 12, 15], 'addJalaaliMonths -1');
assertEq(addJalaaliMonths(1404, 3, 15, -3), [1403, 12, 15], 'addJalaaliMonths -3');
assertEq(addJalaaliMonths(1404, 1, 15, -12), [1403, 1, 15], 'addJalaaliMonths -12');
assertEq(addJalaaliMonths(1404, 1, 15, -13), [1402, 12, 15], 'addJalaaliMonths -13');
assertEq(addJalaaliMonths(1404, 6, 31, 6), [1404, 12, 29], 'addJalaaliMonths clamp Esfand 29');
assertEq(addJalaaliMonths(1403, 6, 31, 6), [1403, 12, 30], 'addJalaaliMonths clamp Esfand 30');

assertEq(addGregorianMonths(2025, 1, 15, 0), [2025, 1, 15], 'addGregorianMonths 0');
assertEq(addGregorianMonths(2025, 12, 15, 1), [2026, 1, 15], 'addGregorianMonths +1 rollover');
assertEq(addGregorianMonths(2025, 1, 15, -1), [2024, 12, 15], 'addGregorianMonths -1');
assertEq(addGregorianMonths(2025, 3, 15, -3), [2024, 12, 15], 'addGregorianMonths -3');
assertEq(addGregorianMonths(2025, 1, 15, -12), [2024, 1, 15], 'addGregorianMonths -12');
assertEq(addGregorianMonths(2025, 1, 15, -13), [2023, 12, 15], 'addGregorianMonths -13');
assertEq(addGregorianMonths(2024, 1, 31, 1), [2024, 2, 29], 'addGregorianMonths clamp leap Feb 29');
assertEq(addGregorianMonths(2025, 1, 31, 1), [2025, 2, 28], 'addGregorianMonths clamp Feb 28');

// addJalaaliYears / addGregorianYears
assertEq(addJalaaliYears(1403, 12, 30, 1), [1404, 12, 29], 'addJalaaliYears +1 leap->common');
assertEq(addJalaaliYears(1403, 12, 30, 5), [1408, 12, 30], 'addJalaaliYears +5 leap->leap');
assertEq(addGregorianYears(2024, 2, 29, 1), [2025, 2, 28], 'addGregorianYears +1 leap->common');
assertEq(addGregorianYears(2024, 2, 29, 4), [2028, 2, 29], 'addGregorianYears +4 leap->leap');

// Small, +/- 1,000-year, and multi-millennium (+/- 1,000,000 days) add*Days & diff*Days
for (const delta of [0, 1, -1, 365, -365, 366, -366, 10000, -10000, 365242, -365242, 1000000, -1000000]) {
  const jMoved = addJalaaliDays(1404, 6, 1, delta);
  assertEq(diffJalaaliDays(jMoved[0], jMoved[1], jMoved[2], 1404, 6, 1), delta, `diffJalaaliDays(${delta})`);
  assertEq(addJalaaliDays(jMoved[0], jMoved[1], jMoved[2], -delta), [1404, 6, 1], `addJalaaliDays inverse(${delta})`);

  const gMoved = addGregorianDays(2025, 8, 23, delta);
  assertEq(diffGregorianDays(gMoved[0], gMoved[1], gMoved[2], 2025, 8, 23), delta, `diffGregorianDays(${delta})`);
  assertEq(addGregorianDays(gMoved[0], gMoved[1], gMoved[2], -delta), [2025, 8, 23], `addGregorianDays inverse(${delta})`);
}

// Week-of-year invariants (default weekStart = 0 Saturday, plus custom weekStarts)
for (const weekStart of [0, 1, 2, 6]) {
  for (const jy of [1403, 1404]) {
    let prevWeek = 1;
    let prevDoy = 0;
    for (let jm = 1; jm <= 12; jm++) {
      const dim = daysInJalaaliMonth(jy, jm);
      for (let jd = 1; jd <= dim; jd++) {
        const info = weekStart === 0 ? jalaaliDateInfo(jy, jm, jd) : jalaaliDateInfo(jy, jm, jd, weekStart);
        if (info.dayOfYear !== prevDoy + 1) assertEq(info.dayOfYear, prevDoy + 1, `J DOY sequence ${jy}-${jm}-${jd}`);
        else PASS++;
        prevDoy = info.dayOfYear;

        if (info.dayOfYear === 1) {
          assertEq(info.weekOfYear, 1, `J week 1 on day 1 (${jy}, ws=${weekStart})`);
        } else {
          const expectedWeek = info.weekday === weekStart ? prevWeek + 1 : prevWeek;
          if (info.weekOfYear !== expectedWeek) {
            assertEq(info.weekOfYear, expectedWeek, `J week transition ${jy}-${jm}-${jd} ws=${weekStart}`);
          } else { PASS++; }
        }
        prevWeek = info.weekOfYear;
      }
    }
  }

  for (const gy of [2024, 2025]) {
    let prevWeek = 1;
    let prevDoy = 0;
    for (let gm = 1; gm <= 12; gm++) {
      const dim = daysInGregorianMonth(gy, gm);
      for (let gd = 1; gd <= dim; gd++) {
        const info = weekStart === 0 ? gregorianDateInfo(gy, gm, gd) : gregorianDateInfo(gy, gm, gd, weekStart);
        if (info.dayOfYear !== prevDoy + 1) assertEq(info.dayOfYear, prevDoy + 1, `G DOY sequence ${gy}-${gm}-${gd}`);
        else PASS++;
        prevDoy = info.dayOfYear;

        if (info.dayOfYear === 1) {
          assertEq(info.weekOfYear, 1, `G week 1 on day 1 (${gy}, ws=${weekStart})`);
        } else {
          const expectedWeek = info.weekday === weekStart ? prevWeek + 1 : prevWeek;
          if (info.weekOfYear !== expectedWeek) {
            assertEq(info.weekOfYear, expectedWeek, `G week transition ${gy}-${gm}-${gd} ws=${weekStart}`);
          } else { PASS++; }
        }
        prevWeek = info.weekOfYear;
      }
    }
  }
}

// Validation helpers, aliases, and RangeError checks
assertEq(isJalaliLeapYear(1375), true, 'isJalaliLeapYear alias (1375)');
assertEq(isJalaliLeapYear(1404), false, 'isJalaliLeapYear alias (1404)');
assertEq(isGregorianLeapYear(2000), true, 'isGregorianLeapYear alias (2000)');
assertEq(isGregorianLeapYear(2100), false, 'isGregorianLeapYear alias (2100)');

assertEq(isValidJalaaliDate(1375, 12, 30), true, 'valid J leap day 1375-12-30');
assertEq(isValidJalaaliDate(1374, 12, 30), false, 'invalid J non-leap 1374-12-30');
assertEq(isValidJalaaliDate(1404, 6, 31), true, 'valid J 1404-06-31');
assertEq(isValidJalaaliDate(1404, 7, 31), false, 'invalid J 1404-07-31');
assertEq(isValidJalaaliDate(1404, 13, 1), false, 'invalid J month 13');
assertEq(isValidJalaaliDate(-62, 1, 1), true, 'valid J -62 in hybrid range');
assertEq(isValidJalaaliDate(3178, 1, 1), true, 'valid J 3178 in hybrid range');
assertEq(isValidJalaaliDate(-2622, 1, 1), false, 'out-of-range J -2622');
assertEq(isValidJalaaliDate(5379, 1, 1), false, 'out-of-range J 5379');
assertEq(isValidJalaaliDate(1404.5, 1, 1), false, 'non-integer J year');

assertEq(isValidGregorianDate(2024, 2, 29), true, 'valid G 2024-02-29');
assertEq(isValidGregorianDate(2100, 2, 29), false, 'invalid G 2100-02-29');
assertEq(isValidGregorianDate(2025, 4, 31), false, 'invalid G 2025-04-31');
assertEq(isValidGregorianDate(2025, 0, 1), false, 'invalid G month 0');

assertThrowsRange(() => isJalaaliLeap(-2622), 'isJalaaliLeap(-2622) throws RangeError');
assertThrowsRange(() => isJalaaliLeap(5379), 'isJalaaliLeap(5379) throws RangeError');
assertThrowsRange(() => jalaaliToGregorian(5379, 1, 1), 'jalaaliToGregorian(5379) throws RangeError');
assertThrowsRange(() => jalaaliToGregorian(1404, 12, 30, { strict: true }), 'strict invalid Jalaali throws RangeError');
assertThrowsRange(() => gregorianToJalaali(2025, 2, 29, { strict: true }), 'strict invalid Gregorian throws RangeError');

// Astronomical mode, overrides, and Julian calendar checks
assertEq(jalaaliToGregorian(1503, 1, 1, { mode: 'astronomical' }), [2124, 3, 20], 'astro mode 1503-01-01');
assertEq(jalaaliToGregorian(1503, 1, 1, { nowruzOverrides: { 1503: 20 } }), [2124, 3, 20], 'nowruzOverrides 1503');
assertEq(jalaaliToJulian(1, 1, 1), [622, 3, 19], 'jalaaliToJulian epoch');
assertEq(julianToJalaali(622, 3, 19), [1, 1, 1], 'julianToJalaali epoch');
assertEq(jalaaliToJulian(961, 7, 23), [1582, 10, 5], 'jalaaliToJulian 1582 reform');
assertEq(isJulianLeap(1900), true, 'isJulianLeap(1900)');
assertEq(isValidJulianDate(1900, 2, 29), true, 'isValidJulianDate(1900, 2, 29)');
assertEq(jalaaliToJulian(...julianToJalaali(1900, 2, 29)), [1900, 2, 29], 'Julian 1900-02-29 round-trip');

// Formatting, parsing, and JS Date adapters
assertEq(formatJalaali(1404, 1, 5), '1404-01-05', 'formatJalaali default');
assertEq(formatJalaali(1404, 5, 6, 'dddd D MMMM YYYY', { locale: 'en' }), 'Monday 6 Mordad 1404', 'formatJalaali EN Mordad/Monday');
assertEq(formatJalaali(1404, 1, 1, 'dddd D MMMM YYYY [12]', { locale: 'fa', persianDigits: true }), 'جمعه ۱ فروردین ۱۴۰۴ 12', 'formatJalaali FA + Persian digits');
assertEq(formatGregorian(2025, 12, 1, 'dddd D MMMM YYYY', { locale: 'en' }), 'Monday 1 December 2025', 'formatGregorian EN');
assertEq(parseJalaali('۱۴۰۴/۰۱/۰۵'), [1404, 1, 5], 'parseJalaali Persian digits');
assertEq(parseJalaali('1404-12-30'), null, 'parseJalaali invalid Esfand 30');
assertEq(fromDate(toDate(1403, 12, 30, true), true), [1403, 12, 30], 'toDate/fromDate UTC round-trip');
assertEq(fromDate(toDate(1, 1, 1, true), true), [1, 1, 1], 'toDate/fromDate epoch UTC round-trip');

// ---------- summary ----------
const elapsedMs = Date.now() - SUITE_START;
console.log(`\n✅ Passed: ${PASS}  ❌ Failed: ${FAIL}  (${elapsedMs} ms)`);
if (typeof process !== 'undefined' && FAIL > 0) {
  process.exitCode = 1;
}
