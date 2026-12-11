# Working Preferences & Conventions

`AGENTS.md` is the canonical source for core agent engineering rules and risk/review gates; this file records only project-specific working preferences.

## Explicit Project Preferences

- **Zero runtime/dev dependencies & no build toolchain**: Keep `JalCal` dependency-free without bundlers or build steps (`package.json` provides exports/types/test scripts with zero dependencies).
- **Universal distribution**: Keep `jalcal.js` usable standalone as a single file (`<script>` globals, `globalThis.JalCal`, CommonJS, Node ESM, AMD) and keep `jalcal.mjs` core byte-for-byte synchronized with `jalcal.js`.
- **MIT License**: All source files, `package.json`, `README.md`, and `LICENSE` use the MIT license.
- **Convention-Change Gate**: Do not unilaterally change established conventions (API signatures, `[y, m, d]` return format, or formatting/tooling). Propose changes with tradeoffs and obtain user approval before establishing a new convention (`AGENTS.md` Section 4).
- **Formatting & line endings**: Preserve existing 2-space indentation and CRLF (`\r\n`) line endings across repository files (`AGENTS.md` Section 7).
- **Incremental memory & calendar changelog**: Keep `docs/memory/` concise and up to date incrementally as code or conventions change (`AGENTS.md` Section 20). Record user-visible or API/defect fixes in `docs/CHANGELOG.md` under `## [YYYY-MM]` once changelog-worthy work occurs (`AGENTS.md` Section 21).

## Unverified / Not Yet Specified

- Commit message conventions and PR/branch workflow.
- Linter or formatter tooling preferences (none configured in the repository).
- Preferred inline comment language for new code (existing `jalcal.js` and `test2.js` mix English and Persian comments).
