# Working Preferences & Conventions

`AGENTS.md` is the canonical source for core agent engineering rules and risk/review gates; this file records only project-specific working preferences.

## Explicit Project Preferences

- **Zero dependencies & no build toolchain**: Keep `JalCal` as dependency-free plain JavaScript without introducing `package.json`, bundlers, or module wrappers unless explicitly requested (`AGENTS.md`).
- **Convention-Change Gate**: Do not unilaterally change established conventions (global script API, `[y, m, d]` return format, or formatting/tooling). Propose changes with tradeoffs and obtain user approval before establishing a new convention (`AGENTS.md` Section 4).
- **Formatting & line endings**: Preserve existing 2-space indentation and CRLF (`\r\n`) line endings across repository files (`AGENTS.md` Section 7).
- **Incremental memory & calendar changelog**: Keep `docs/memory/` concise and up to date incrementally as code or conventions change (`AGENTS.md` Section 20). Record user-visible or API/defect fixes in `docs/CHANGELOG.md` under `## [YYYY-MM]` once changelog-worthy work occurs; do not create it for docs/tests-only edits (`AGENTS.md` Section 21).

## Unverified / Not Yet Specified

- Commit message conventions and PR/branch workflow.
- Linter, formatter, or static analysis preferences (none configured in the repository).
- Preferred inline comment language for new code (existing `jalcal.js` and `test2.js` mix English and Persian comments).
- Target module distribution format (ESM/CJS/UMD) if packaging is ever requested.
