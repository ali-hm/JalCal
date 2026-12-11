'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const SRC_JS = path.join(ROOT, 'src', 'jalcal.js');
const SRC_DTS = path.join(ROOT, 'src', 'jalcal.d.ts');
const DIST_DIR = path.join(ROOT, 'dist');

const EXPORT_NAMES = [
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

function toCrlf(text) {
  return text.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n');
}

function formatObjectEntries(indent) {
  const pad = ' '.repeat(indent);
  return EXPORT_NAMES.map((name) => `${pad}${name},`).join('\n');
}

function buildGeneratedNotice(srcText, notice) {
  const normalized = srcText.replace(/\r\n/g, '\n');
  const endComment = normalized.indexOf('*/');
  if (endComment === -1) {
    return `${notice}\n\n${normalized}`;
  }
  const header = normalized.slice(0, endComment + 2);
  const body = normalized.slice(endComment + 2).replace(/^\n+/, '');
  return `${header}\n\n${notice}\n\n${body}`;
}

function generateOutputs() {
  const rawJs = fs.readFileSync(SRC_JS, 'utf8');
  const rawDts = fs.readFileSync(SRC_DTS, 'utf8');

  for (const name of EXPORT_NAMES) {
    const declRe = new RegExp(`(?:^|\\n)\\s*(?:function|const)\\s+${name}\\b`);
    if (!declRe.test(rawJs.replace(/\r\n/g, '\n'))) {
      throw new Error(`Exported symbol "${name}" is not declared in src/jalcal.js`);
    }
  }

  const jsNotice = '// Generated from src/jalcal.js by scripts/build.js — do not edit directly.';
  const dtsNotice = '// Generated from src/jalcal.d.ts by scripts/build.js — do not edit directly.';
  const coreWithNotice = buildGeneratedNotice(rawJs, jsNotice).trimEnd();
  const cjsNoticeCore = buildGeneratedNotice(rawJs, `'use strict';\n\n${jsNotice}`).trimEnd();

  const entries4 = formatObjectEntries(4);
  const entries2 = formatObjectEntries(2);

  // 1. dist/jalcal.js — Single-file Browser <script> + UMD (also supports Node CJS/ESM)
  const browserUmd = `${coreWithNotice}

// ---------- Universal Exports (Browser <script> / CommonJS / AMD) ----------
// Direct object literal on \`module.exports\` enables static ESM named exports in Node.js (\`cjs-module-lexer\`).
if (typeof module === 'object' && typeof module.exports === 'object') {
  module.exports = {
${entries4}
  };
} else {
  const api = {
${entries4}
  };
  if (typeof define === 'function' && define.amd) {
    define(function () { return api; });
  } else if (typeof globalThis !== 'undefined') {
    globalThis.JalCal = api;
  }
}
`;

  // 2. dist/jalcal.cjs — CommonJS module
  const cjsOut = `${cjsNoticeCore}

module.exports = {
${entries2}
};
`;

  // 3. dist/jalcal.mjs — Native ES module (for <script type="module">, Node.js, Deno, Bun, bundlers)
  const mjsOut = `${coreWithNotice}

export {
${entries2}
};

export default {
${entries2}
};
`;

  // 4. dist/jalcal.d.ts — TypeScript declarations
  const dtsOut = `${dtsNotice}\n\n${rawDts.replace(/\r\n/g, '\n').trimEnd()}\n`;

  return {
    'dist/jalcal.js': toCrlf(browserUmd),
    'dist/jalcal.cjs': toCrlf(cjsOut),
    'dist/jalcal.mjs': toCrlf(mjsOut),
    'dist/jalcal.d.ts': toCrlf(dtsOut),
  };
}

function build(options = {}) {
  const check = Boolean(options.check);
  const outputs = generateOutputs();
  const stale = [];

  if (!check) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }

  for (const [relPath, expected] of Object.entries(outputs)) {
    const absPath = path.join(ROOT, relPath);
    if (check) {
      if (!fs.existsSync(absPath)) {
        stale.push(`${relPath} (missing)`);
        continue;
      }
      const actual = fs.readFileSync(absPath, 'utf8');
      if (actual !== expected) {
        stale.push(`${relPath} (out of date)`);
      }
    } else {
      fs.writeFileSync(absPath, expected, 'utf8');
    }
  }

  return { ok: stale.length === 0, stale, files: Object.keys(outputs) };
}

if (require.main === module) {
  const check = process.argv.includes('--check');
  const result = build({ check });
  if (check) {
    if (!result.ok) {
      console.error('Build check failed. Out-of-date or missing artifacts:\n - ' + result.stale.join('\n - '));
      process.exitCode = 1;
    } else {
      console.log('Build check passed: all dist/ outputs match src/.');
    }
  } else {
    console.log('Built:', result.files.join(', '));
  }
}

module.exports = { build, generateOutputs, EXPORT_NAMES };
