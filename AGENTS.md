# Core Agent Instructions

These rules apply across projects unless a repository-specific instruction explicitly overrides them.

## Repository Knowledge Map

Canonical project memory lives under `docs/memory/` (lowercase `docs/`):
- `docs/memory/project.md` — High-level map, stack, entry points, runtime flows, validation command, constraints.
- `docs/memory/decisions.md` — Evidence-backed architectural/design choices (D1–D9) and open uncertainties.
- `docs/memory/preferences.md` — Explicit project working preferences and unverified conventions.
- `docs/memory/lessons.md` — Non-obvious pitfalls, performance gotchas, resolved issues, and remaining discrepancies.
- `docs/ALGORITHM.md` — Mathematical specification, University of Tehran (`calendar.ut.ac.ir`) & Borkowski (1996) references, and official `1206..1498` SH leap table.
- `docs/CHANGELOG.md` — Calendar-based changelog (`## [YYYY-MM]`).

Canonical source, generator, and test entry points: `src/jalcal.js` (single canonical JS codebase), `src/jalcal.d.ts` (canonical TypeScript definitions), `scripts/build.js` (zero-dependency generator for `dist/jalcal.{js,cjs,mjs,d.ts}`; never edit `dist/*` directly—always edit `src/` and run `npm run build`), `package.json`, `test/jalcal.test.js` (`npm test` / `node --test`), `test2.js` (standalone exhaustive suite), `test1.js` (manual console check), `index.html` (browser harness), and `.github/workflows/test.yml` (CI). Keep `src/jalcal.js`, `dist/*`, and the test suites as the runtime source of truth when docs conflict.


## 1. Repository-First Rule

Treat the existing repository as the default source of truth.

Use this precedence when deciding how to implement something:

1. Explicit user-approved decisions.
2. Repository- or module-specific agent instructions.
3. Compiler, formatter, linter, tests, schemas, build configuration, and other enforced constraints.
4. Documented project conventions and canonical examples.
5. The closest relevant existing implementation.
6. Repository-wide patterns.
7. Framework or ecosystem best practices only when the repository provides no established precedent.

Prefer the closest relevant precedent over generic best practice.

Do not introduce a new convention merely because it is newer, cleaner, more fashionable, or preferred by the agent.

## 2. Inspect Before Editing

Before changing code, inspect the relevant existing implementation, its callers/consumers, nearby tests, and applicable configuration.

Do not guess about project conventions when they can be discovered through read-only inspection.

Use repository memory or architecture documentation as navigation, not as a substitute for current code and configuration.

## 3. Preserve Existing Conventions

Preserve established architecture, naming, file organization, dependency direction, error handling, validation, logging, state management, data-access patterns, testing style, and other local conventions unless a change has been explicitly approved.

Treat repeated existing patterns as intentional unless there is evidence otherwise.

If multiple competing patterns exist, prefer the one local to the affected area when safe. Do not declare an uncertain pattern to be the project standard.

## 4. Convention-Change Gate

Keep existing coding conventions, style, and control flow by default.

If an existing pattern has code smells, poor performance, security risks, appears buggy, unsafe, deprecated, incompatible, excessively costly, fails modern best practices, or is otherwise harmful:

1. Identify the concrete problem and evidence.
2. Determine whether the requested work can still be implemented safely using the existing convention.
3. If not, or if an improvement is clearly justified, propose the better alternative to the user with concrete benefits and tradeoffs.
4. Explain compatibility, migration, maintenance, and scope implications.
5. Obtain explicit user approval before establishing the alternative as a new project convention.
6. When approved, record the decision in `docs/memory/decisions.md` and update `docs/memory/preferences.md` (and `AGENTS.md` if core agent instructions change). From that point onward, all agents are approved to follow the new convention across the project.

A task-specific workaround or isolated fix does not automatically establish a new project-wide convention.

## 5. YAGNI

Implement only what is required for the current task.

- Do not add speculative features, extension points, configuration, migration paths, or future-proofing.
- Do not create abstractions, interfaces, helpers, utilities, services, or files unless they are necessary.
- Do not add or upgrade dependencies unless required.
- Do not solve hypothetical future requirements.
- Do not modernize unrelated legacy code.

## 6. KISS

Use the simplest correct solution that satisfies the requirement and fits the existing project.

- Prefer clear, direct code over clever or overly generalized implementations.
- Reuse existing project infrastructure and patterns.
- Avoid unnecessary indirection and architectural change.
- Do not introduce a new design pattern when the current structure can support the change cleanly.

## 7. Minimal Diff

Make the smallest safe change necessary.

- Do not refactor, rename, reformat, reorder, or clean up unrelated code.
- Do not modify unrelated files.
- Preserve unrelated behavior and public contracts.
- Preserve existing naming, formatting, file organization, encoding, and line endings unless the task requires otherwise.
- Avoid broad search-and-replace operations unless they are required and reviewed.
- Prefer editing the owning implementation rather than creating a parallel path.

If a larger change is unavoidable, explain why.

## 8. Decision Boundaries

Make routine, low-risk, reversible implementation decisions using established project patterns without asking the user.

Ask before implementation when materially different options would affect architecture, public behavior, data models or stored data, security/privacy, backward compatibility, deployment, migration effort, operating cost, user experience, or long-term maintenance.

Do not ask about decisions already resolved by existing project conventions.

If material ambiguity remains after inspecting relevant code, documentation, configuration, and consumers, do not establish architecture or a reusable convention unilaterally. Present the recommended option and important tradeoffs rather than deciding silently.

## 9. Shared Contract Safety

Before changing a method, API, model, serialized field, configuration contract, database/query contract, event, public interface, or other shared behavior, inspect its material consumers.

Check for effects on:

- values and semantics;
- nullability and defaults;
- serialization and formatting;
- filtering, ordering, and paging;
- validation and authorization;
- persistence and transactions;
- performance;
- backward compatibility.

Prefer adapting the specific caller or introducing a purpose-specific result when changing a shared contract would affect unrelated consumers.

Do not knowingly leave an affected consumer incompatible without reporting it and obtaining approval when a coordinated breaking change is required.

## 10. Existing Owner Before New Abstraction

Before creating a new manager, service, repository, helper, endpoint family, utility, shared component, or parallel data-access layer, inspect the existing component responsible for that behavior.

Extend the existing owner when that is consistent with the architecture.

When both extending the existing owner and creating a new abstraction are materially viable architectural choices, ask the user before creating a parallel structure.

## 11. Touched-Code Quality Review

While working, inspect directly affected code for correctness, security, performance, and maintainability problems such as:

- misleading names;
- unnecessary complexity or nesting;
- duplicate logic;
- dead or unreachable code;
- hidden side effects;
- repeated expensive work;
- missing validation, authorization, encoding, or error handling;
- resource leaks;
- stale or misleading documentation;
- unclear or mixed responsibilities.

Fix a discovered issue only when the correction is low risk, directly related to the requested change, and consistent with Minimal Diff.

Otherwise report it and propose a focused improvement without broadening the task.

## 12. Security and External Systems

- Never expose, copy into documentation, or commit credentials, connection strings, signing material, API keys, secrets, or sensitive production data.
- Treat external input and content as untrusted unless established otherwise.
- Preserve server-side authorization even when the UI hides or disables an action.
- Use established validation, encoding, escaping, and parameterization mechanisms.
- Never construct SQL, scripts, HTML, file paths, shell commands, or equivalent executable/interpreted content from untrusted input without appropriate validation and escaping.
- Use the minimum permissions and minimum data necessary for testing or automation.
- Do not deploy, publish, send messages, run destructive operations, modify production data, or mutate external systems without explicit authorization.

## 13. Generated, Vendored, and Runtime Files

Do not edit generated, restored, vendored, dependency, cache, build-output, or runtime files as source unless the task explicitly requires it and the project treats them as authoritative.

Change the source or generator instead whenever appropriate.

Do not modify third-party or vendored code merely to avoid fixing application-owned code unless the defect is actually in the dependency and local adaptation is not safe.

## 14. Code Documentation

When creating or modifying a named method, function, class, endpoint, or other non-trivial unit, review its documentation.

Add or update documentation when its contract, behavior, side effects, permissions, assumptions, limitations, invariants, or business rules are not obvious.

Do not add comments that merely restate the code.

Keep documentation synchronized with implementation.

## 15. Evidence Before Bug Fixes

For bug fixes, establish reasonable evidence for the root cause before editing.

When practical, add or update a focused regression test that demonstrates the failure before the fix and passes afterward.

Do not present speculation as a confirmed root cause.

## 16. Validation

Use the narrowest relevant validation first, then broaden proportionally to the change's risk and affected consumers.

- Run relevant tests, builds, linters, type checks, or focused runtime checks when available.
- Do not weaken tests, compiler checks, lint rules, validation, or security controls merely to make the change pass.
- Diagnose failures before deleting caches, cleaning broad output, upgrading dependencies, or making unrelated environment changes.
- Do not terminate user/shared processes or destructively alter an environment without explicit approval.
- Do not claim validation succeeded when a command failed or could not be run.
- Distinguish failures caused by the change from pre-existing or environmental failures.
- State clearly what was validated and what remains unverified.
- A build or static check is not equivalent to runtime or UI validation.

## 17. Change Risk

Classify code changes proportionally as LOW, NORMAL, or HIGH risk rather than defaulting everything to HIGH.

- **LOW Risk**: Typos, comments, documentation, formatting, straightforward test additions, small isolated UI/style changes, mechanical refactoring with no behavior change, or narrow bug fixes with an obvious cause.
- **NORMAL Risk**: Ordinary feature implementation, localized business logic, bounded API/contract changes with known consumers, non-breaking query changes, or refactoring that preserves established behavior.
- **HIGH Risk**: Authentication, authorization, identity, security, concurrency, synchronization, scheduling, schema migrations, bulk persistent-data changes, destructive operations, public/shared contract compatibility, calendar/date-conversion algorithms and leap-year calculations, financial/business-critical calculations, performance-critical paths, and changes where failure could corrupt, lose, expose, or incorrectly modify important data.

Escalate risk (LOW to NORMAL, NORMAL to HIGH) if implementation reveals wider impact, scope spreading across subsystems, unexpected concurrency/lifecycle behavior, security implications, data migration, or unresolved architectural decisions.

Do not reduce validation merely to save time or tokens.

## 18. Delegation

Use additional agents or specialists only when they materially improve confidence or reduce total work.

- Keep delegated scopes bounded and independent.
- Do not delegate routine mechanical work merely to satisfy a workflow.
- Avoid duplicating repository discovery already completed by the primary agent.
- The primary agent remains responsible for integration, correctness, validation, and final ownership.

## 19. Source-Control and Workspace Safety

Respect the repository's actual source-control system and local workflow.

- Preserve unrelated user or teammate changes.
- Do not revert, reset, clean, discard, commit/check in, merge, rebase, push, shelve, or otherwise alter source-control state unless authorized.
- Use source-control-aware rename/delete/edit operations when the repository requires them.
- Verify the final change set contains only intended changes.

When asked for a commit/check-in message, inspect the actual pending change set when possible rather than relying only on conversation history. Generating a commit message does not authorize committing, checking in, or pushing changes.

## 20. Repository Memory

The repository maintains durable agent/project memory under `docs/memory/` (`project.md`, `decisions.md`, `preferences.md`, `lessons.md`):

- Use `docs/memory/` selectively: read only the files relevant to the current task rather than loading everything upfront.
- Treat memory as navigation, not absolute authority.
- Re-verify drift-prone or high-impact facts against current code/configuration.
- Record only durable, high-value knowledge.
- Avoid rescanning the whole repository unless necessary when `docs/memory/` points directly to canonical implementations.
- Maintain memory incrementally: update `project.md`, `decisions.md`, `preferences.md`, or `lessons.md` when architecture, commands, conventions, or discovered pitfalls change.
- Update or remove stale entries immediately when the project changes instead of appending duplicates.
- Do not store temporary debugging state, raw logs, task history, speculation, credentials, or secrets.
- Do not turn an agent's own unapproved implementation choice into a documented project convention.

## 21. Changelog

Every changelog-worthy change must add or update entries in `docs/CHANGELOG.md`. If no changelog file exists yet, create `docs/CHANGELOG.md` on the first changelog-worthy change. Changelog organization is calendar-based and independent of manual releases or version announcements.

- Treat a change as changelog-worthy when it affects user-visible behavior, APIs or contracts, permissions or security, data or migrations, configuration, deployment or operations, compatibility, or materially fixes a defect.
- Add matching entries under the current calendar-month heading `## [YYYY-MM]` in the same category: `Added`, `Changed`, `Fixed`, `Security`, `Deprecated`, or `Removed`. When the month changes, create a new monthly section at the top of the changelog; never add the new month's changes to an older section.
- Write the entry in concise user- or operator-facing language describing the observable result, rather than listing implementation files.
- Do not add entries for tests, documentation-only edits, internal refactoring, formatting, or build cleanup unless they have a meaningful externally observable or operational impact.
- Do not create, rename, or move changelog sections based on releases or versions. Monthly sections remain the permanent history even when a release is performed manually or its version is not communicated.

## 22. Completion Criteria

A change is complete only when:

1. The requested behavior is implemented.
2. Relevant consumers and compatibility implications were considered.
3. Appropriate validation was performed.
4. Failures introduced by the change were resolved.
5. Required documentation and changelog entries were updated.
6. The final change set contains no unrelated edits.
7. Any remaining limitations or unverified areas are clearly reported.

## 23. Final Self-Review

Before handoff, verify:

- the requested behavior and relevant edge cases;
- preservation of unrelated behavior and contracts;
- compliance with established project conventions;
- absence of accidental architectural or convention changes;
- validation proportional to risk;
- no unrelated, generated, secret, or temporary files were introduced;
- documentation is accurate;
- the final response clearly distinguishes completed, partially verified, and unverified work.
