# Project context

- Users and problem: Customers (including families), hospital coordinators, and operators in India comparing private jets, helicopters and air ambulance flights (VimanaOne Care).
- First release: FR-01 to FR-12 — register/login (Argon2id, min 10 chars; no admin self-signup), charter & Care requests (`112`/`108` notice shown first), asset/document management (PDF/JPG/PNG ≤ 2 MB, `sha256`, Postgres `bytea` for v1), admin verification, INR quotes with busy windows, single selection with overlap protection, status tracking, sample data only.
- Approved technologies: Next.js, Neon Postgres, Drizzle ORM, Argon2id, Postgres `bytea` for v1 sample documents ([DECISIONS.md](docs/DECISIONS.md) D01–D10). Proposed: Better Auth, Vercel, Vitest/Playwright/k6.
- Current task: Align all docs with database and `AGENTS.md` decisions (docs only, no code/installs/DB access).
- Out of scope: Air taxis, payments, live tracking, real emergency use, Postgres RLS (deferred). FR-13/FR-14 are `Should` (not required for v1).
- Open question: Hosting budget/free-tier quotas, `btree_gist` on Neon, Better Auth UUID/plural Drizzle setup & `argon2` runtime support, `aircraft_types` extra specs, `documents.doc_type`, `verifications` token uniqueness, real-data retention period, and project commands.

Read [progress](docs/PROGRESS.md) and [requirements](docs/REQUIREMENTS.md). Before editing, restate the task and flag missing information. Refresh this brief when priorities change.
