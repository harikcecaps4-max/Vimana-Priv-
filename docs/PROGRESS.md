# Progress log

Add the newest entry first. Keep planned work separate from completed work.

## 2026-12-30 — Update AGENTS.md and apply D10 database decisions
- Completed: Replaced `AGENTS.md` with owner's text (kept Neon Postgres, `Open` rule, and Project-specific checks line; removed model-naming rule). Recorded `D10` in `docs/DECISIONS.md` and synced `docs/ARCHITECTURE.md`, `docs/TECH_STACK.md`, `docs/BEST_PRACTICES.md`, `docs/ROADMAP.md`, `README.md`, and `AI_CONTEXT.md` (roles, `arrival_estimate`, quote `start_at`/`end_at` busy window with no separate buffer, optional `requested_end_at`, `bookings.status` confirmed/cancelled, INR-only, required location name with optional airport code, min 10-char password, `care_details` server checks / RLS deferred). Also synced Better Auth `accounts.password` note into `D03` and `BEST_PRACTICES.md`.
- Evidence: Doc-only edits across 9 files (`docs/REQUIREMENTS.md` unchanged). No code, installs, DB access or git commands run.
- Still untested: Better Auth UUID/plural Drizzle setup and `argon2` runtime support on hosting target; `btree_gist` exclusion constraint on Neon Postgres; NFR-01/NFR-02 targets; hosting free-tier quotas.
- Blocker: None for docs. Remaining `Open` items: hosting budget/quotas, `aircraft_types` specs/categories, `documents.doc_type`, airport code format validation, `verifications` token uniqueness, Drizzle enum representation, real-data retention, project commands.
- Next action: Owner reviews the 10 docs and confirms starting project setup (or resolves hosting budget first).
- Related decisions: D01–D04, D05 (superseded), D06–D10.

## 2026-12-30 — Record accepted stack, schema and v1 rules in docs/
- Completed: Updated `docs/ARCHITECTURE.md`, `docs/TECH_STACK.md`, `docs/DECISIONS.md` (D01–D09), `docs/BEST_PRACTICES.md`, `docs/ROADMAP.md` and `docs/PROGRESS.md` only. Recorded accepted stack (Next.js, Neon Postgres, Drizzle, Argon2id), Better Auth (`proposed`), `aircraft_types` lookup table, status enums, `arrival_estimate` (`timestamptz`), editable quote rule, selection retry rule, v1 Postgres document rules (PDF/JPG/PNG, max 2 MB, SHA-256, sample files only), and v1 deactivation rule. Marked D05 superseded by D08.
- Evidence: Checked Better Auth official docs confirming custom `emailAndPassword.password.{hash, verify}` callbacks override default `scrypt` for Argon2id ([security docs](https://better-auth.com/docs/concepts/security#password-hashing), [options docs](https://better-auth.com/docsv2/reference/options)). No code, installs, DB access or git commands run. Root files (`README.md`, `AI_CONTEXT.md`, `AGENTS.md`) left untouched per `docs/`-only instruction.
- Still untested: Better Auth + Argon2id on target Node.js runtime; `btree_gist` exclusion constraint on Neon Postgres; Neon storage usage for 2 MB sample files; NFR-01/NFR-02 targets; hosting free-tier limits.
- Blocker: Remaining `Open` items (`users.role`, `requests` time window / `bookings.period`, turnaround buffer, `bookings.status` enum & holding statuses, `aircraft_types` columns, hosting budget, real-data retention, commands) and root `AI_CONTEXT.md` lagging behind `docs/DECISIONS.md`.
- Next action: Sync `AI_CONTEXT.md` and lock remaining schema `Open` items (`users.role`, `requests` window / `bookings.period`, turnaround buffer, `bookings.status`) before project setup — Model: `Gemini 3.8 Flash`.
- Related decisions: D01–D04, D05 (superseded), D06–D09.

## 2026-12-30 — Copy templates and draft VimanaOne documentation
- Completed: Copied all 10 template files from `Downloads/Student_Project_Templates/` into `/Users/maverick/Vimana Privé/` (originals untouched). Replaced placeholders and CampusFix examples with VimanaOne docs based on the pasted requirements and architecture. Marked unknowns `Open` and non-DB tech choices `proposed`.
- Evidence: 10 Markdown files created in `/Users/maverick/Vimana Privé/`. No code, installs, database access or git commands run.
- Still untested: `btree_gist` exclusion constraint on Neon Postgres; NFR-01/NFR-02 targets; hosting free-tier limits; all FR pass/fail flows.
- Blocker: `Open` items (hosting budget, role/status enums, flight-window/ETA columns, turnaround buffer, holding statuses, session strategy, doc storage/limits, retention period, re-quote rule) and confirmation to drop the duplicate stale networking-app requirements pasted alongside VimanaOne's requirements.
- Next action: Project owner reviews the 10 docs, confirms the `Open` items and resolves the requirements paste contradiction — Model: `Gemini 3.8 Flash` (for the follow-up doc cleanup task).
- Related decisions: D01 (accepted), D02–D05 & D07 (proposed), D06 (accepted).
