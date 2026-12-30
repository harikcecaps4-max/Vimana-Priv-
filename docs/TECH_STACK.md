# Technology choices

Accepted choices are marked `accepted`; all other choices remain `proposed`. No code or packages installed yet.

| Layer | Requirement | Options | Choice | Trade-off |
|---|---|---|---|---|
| Frontend | Mobile/desktop UI (NFR-04), `112`/`108` gate (FR-06), preserve upload form state (NFR-07) | 1. Next.js (React/TS) · 2. SvelteKit · 3. Plain HTML/HTMX | **Next.js** (`accepted`) | Single TS ecosystem and strong forms/validation; heavier bundle than HTMX |
| Backend / API | Server-side auth, ownership checks, transactions, audit log (FR-01–FR-14) | 1. Next.js route handlers (TS) · 2. FastAPI (Python) · 3. Express/Fastify (Node) | **Next.js route handlers** (`accepted`) | One repo/deploy for a solo student project; tighter coupling if API grows |
| Database | Relational constraints, transactions, `btree_gist` overlap exclusion (NFR-08) | 1. Neon Postgres · 2. Supabase Postgres · 3. SQLite | **Neon Postgres** (`accepted`) | Serverless Postgres with full constraints; cold starts and `btree_gist` need verification |
| ORM / migrations | Type-safe queries and SQL migrations for constraints | 1. Drizzle ORM + SQL migrations · 2. Prisma · 3. Raw SQL (`pg`) | **Drizzle ORM** (`accepted`) | Explicit SQL-friendly schema; raw SQL still needed for `EXCLUDE` migration |
| Password hashing | Salted password hash, min 10 chars (FR-01, D10) | 1. Argon2id · 2. scrypt · 3. bcrypt | **Argon2id** (`accepted`) | Strong memory-hard hashing; verify native/runtime support on hosting target (Open) |
| Auth library | Email/password auth, sessions, role checks (NFR-03) | 1. Better Auth · 2. Auth.js · 3. Custom DB sessions | Better Auth (`proposed`) | Supports custom Argon2id `hash`/`verify` callbacks; extra config to override default `scrypt` |
| File storage & hashing | Sample PDF/JPG/PNG docs, max 2 MB, `sha256` hash + expiry (FR-09, NFR-07) | 1. Postgres `bytea` (v1 sample files) · 2. Cloudflare R2 · 3. Supabase Storage | **Postgres `bytea` + server-side `sha256`** (`accepted` for v1) | Simple zero-bucket setup for sample files; not suitable for large/real production files (move to object storage later) |
| Hosting | Fit student budget (NFR-05), simple deploy | 1. Vercel free tier · 2. Render free/starter · 3. Fly.io | Vercel (`proposed`) | Fits Next.js cleanly with low ops overhead; serverless limits and `argon2` runtime need checking |
| Testing & validation | FR pass/fail tests, wrong-user access, overlap conflicts, NFR-02 load test | 1. Vitest + Playwright + k6 · 2. Jest + Cypress · 3. Pytest + Locust | Vitest + Playwright + k6 (`proposed`) | Covers unit, E2E and load testing in TS/JS; commands Open until project setup |
| Additional tools | Deferred capabilities | Email alerts, payments, live tracking | Deferred | Out of v1 scope |

## Evidence
- **Better Auth + Argon2id (official docs check):** Verified that Better Auth defaults to `scrypt` and supports custom `hash` and `verify` callbacks under `emailAndPassword.password`, allowing Argon2id integration:
  - https://better-auth.com/docs/concepts/security#password-hashing
  - https://better-auth.com/docsv2/reference/options
- No app code, benchmarks, or database checks have been run (no DB access yet).
- Untested assumptions:
  - `btree_gist` extension availability and exclusion-constraint behaviour on Neon Postgres: Open.
  - Native `argon2` package compatibility with Vercel Node.js serverless runtime (avoid Edge runtime): Open.
  - NFR-02 target (95% of request-list calls under 500 ms with 20 active users): Open (requires load test).
  - NFR-05 hosting budget amount and free-tier quotas (Vercel, Neon storage for 2 MB sample docs): Open.
- Revisit when: hosting limits are exceeded, `btree_gist` is unavailable on Neon, `argon2` fails on the chosen runtime, or files move beyond sample-only v1. See [DECISIONS.md](DECISIONS.md) (D01–D10).
