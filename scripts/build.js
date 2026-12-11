'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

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

function normalizeEol(text) {
  return text.replace(/\r\n/g, '\n');
}

function withEol(text, eol) {
  const normalized = normalizeEol(text);
  return eol === '\r\n' ? normalized.replace(/\n/g, '\r\n') : normalized;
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

function generateOutputs(root = ROOT) {
  const rawJs = fs.readFileSync(path.join(root, 'src', 'jalcal.js'), 'utf8');
  const rawDts = fs.readFileSync(path.join(root, 'src', 'jalcal.d.ts'), 'utf8');
  const jsEol = rawJs.includes('\r\n') ? '\r\n' : '\n';
  const dtsEol = rawDts.includes('\r\n') ? '\r\n' : '\n';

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
    'dist/jalcal.js': withEol(browserUmd, jsEol),
    'dist/jalcal.cjs': withEol(cjsOut, jsEol),
    'dist/jalcal.mjs': withEol(mjsOut, jsEol),
    'dist/jalcal.d.ts': withEol(dtsOut, dtsEol),
  };
}

function build(options = {}) {
  const check = Boolean(options.check);
  const root = options.root || ROOT;
  const distDir = path.join(root, 'dist');
  const outputs = generateOutputs(root);
  const stale = [];

  if (!check) {
    fs.mkdirSync(distDir, { recursive: true });
  }

  for (const [relPath, expected] of Object.entries(outputs)) {
    const absPath = path.join(root, relPath);
    if (check) {
      if (!fs.existsSync(absPath)) {
        stale.push(`${relPath} (missing)`);
        continue;
      }
      const actual = fs.readFileSync(absPath, 'utf8');
      if (normalizeEol(actual) !== normalizeEol(expected)) {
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

module.exports = { build, generateOutputs, normalizeEol, EXPORT_NAMES };
