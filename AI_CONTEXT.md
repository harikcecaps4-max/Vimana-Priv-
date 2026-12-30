# Project context

- Users and problem: Customers, families and hospital coordinators in India comparing private jets, helicopters and air ambulance flights (VimanaOne Care) from verified operators.
- First release: FR-01 to FR-12 — register/login, charter & Care requests (`112`/`108` notice shown first), asset/document management, admin verification, quote comparison, single selection with overlap protection, status tracking, sample data only.
- Approved technologies: Neon Postgres ([D01](docs/DECISIONS.md)). All other choices in [tech stack](docs/TECH_STACK.md) are `proposed`.
- Current task: Align project documentation with the latest requirements (docs only, no code/installs/git).
- Out of scope: Air taxis, payments, live tracking, real emergency use. FR-13/FR-14 are `Should` (not required for v1).
- Open question: Hosting budget, app stack, session strategy, document storage, `btree_gist` support on Neon, retention period, exact role/status enums, and aircraft flight-window fields.

Read [progress](docs/PROGRESS.md) and [requirements](docs/REQUIREMENTS.md). Before editing, restate the task and flag missing information. Refresh this brief when priorities change.
