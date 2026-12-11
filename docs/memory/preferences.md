# Working Preferences & Conventions

`AGENTS.md` is the canonical source for core agent engineering rules and risk/review gates; this file records only project-specific working preferences.

## Explicit Project Preferences

- **Zero runtime/dev dependencies & no external bundler**: Keep `JalCal` dependency-free (`scripts/build.js` uses only built-in `node:fs`/`node:path` to build `src/` → `dist/`).
- **Single codebase, multiple outputs**: Edit only `src/jalcal.js` and `src/jalcal.d.ts` (never `dist/*` directly) and regenerate `dist/jalcal.{js,cjs,mjs,d.ts}` via `npm run build`.
- **MIT License**: All source files, `package.json`, `README.md`, and `LICENSE` use the MIT license.
- **Convention-Change Gate**: Do not unilaterally change established conventions (API signatures, `[y, m, d]` return format, or formatting/tooling). Propose changes with tradeoffs and obtain user approval before establishing a new convention (`AGENTS.md` Section 4).
- **Formatting & line endings**: Preserve existing 2-space indentation and CRLF (`\r\n`) line endings across repository files (`AGENTS.md` Section 7).
- **Incremental memory & calendar changelog**: Keep `docs/memory/` concise and up to date incrementally as code or conventions change (`AGENTS.md` Section 20). Record user-visible or API/defect fixes in `docs/CHANGELOG.md` under `## [YYYY-MM]` once changelog-worthy work occurs (`AGENTS.md` Section 21).

## Unverified / Not Yet Specified

- Commit message conventions and PR/branch workflow.
- Linter or formatter tooling preferences (none configured in the repository).
- Preferred inline comment language for new code (existing `jalcal.js` and `test2.js` mix English and Persian comments).
