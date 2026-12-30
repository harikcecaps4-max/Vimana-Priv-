# Decision log

Keep previous entries when a decision changes.

## D01 — Use Neon Postgres as database
- Date and owner: 2026-12-30, project owner
- Status: accepted
- Context: Relational data, transactional booking selection and DB constraints (NFR-08).
- Alternatives: Supabase Postgres, SQLite (see [TECH_STACK.md](TECH_STACK.md)).
- Choice and reason: Neon Postgres specified by project owner.
- Consequences: Full Postgres constraint support; cold starts and `btree_gist` need verification.
- Revisit when: `btree_gist` is unavailable on Neon or free-tier limits block testing.

## D02 — App stack and hosting
- Date and owner: 2026-12-30, project owner
- Status: accepted (Next.js, Drizzle); hosting (Vercel) proposed
- Context: Solo student project needing mobile/desktop UI (NFR-04), server-side rules and low ops.
- Alternatives: SvelteKit, HTMX, FastAPI, Express/Fastify, Prisma, Raw SQL, Render, Fly.io.
- Choice and reason: Next.js + Drizzle ORM accepted (one repo/language, SQL-friendly); Vercel remains proposed pending budget/runtime checks.
- Consequences: Fast solo workflow; raw SQL still needed for `EXCLUDE` migration.
- Revisit when: student hosting budget (Open) or runtime limits change.

## D03 — Argon2id password hashing and Better Auth
- Date and owner: 2026-12-30, project owner
- Status: accepted (Argon2id); proposed (Better Auth)
- Context: FR-01 requires salted password hashes; NFR-03 requires strict access control.
- Alternatives: scrypt/bcrypt, Auth.js, custom DB sessions.
- Choice and reason: Argon2id accepted. Better Auth proposed; official docs confirm custom `emailAndPassword.password.{hash, verify}` callbacks override its default `scrypt` ([security docs](https://better-auth.com/docs/concepts/security#password-hashing), [options docs](https://better-auth.com/docsv2/reference/options)).
- Consequences: Must run on Node.js runtime (verify `argon2` native module on hosting target: Open) and disable/avoid Edge runtime for auth routes.
- Revisit when: Better Auth adapter/runtime check fails at project setup.

## D04 — Double-booking prevention and selection retry
- Date and owner: 2026-12-30, project owner
- Status: proposed (`btree_gist` exclusion constraint); accepted (selection retry rule)
- Context: FR-04 and NFR-08 prohibit overlapping bookings on the same aircraft; clients may retry selection.
- Alternatives: Application-only lock, unique start-date slot, rejecting all retries with `409`.
- Choice and reason: Single transaction row lock + Postgres `EXCLUDE` constraint on `(aircraft_id, period)` using `btree_gist`. Retrying with the same `quote_id` returns the existing booking; selecting a different `quote_id` returns `409`.
- Consequences: Idempotent safe retries and DB-level overlap guarantee; turnaround buffer and holding statuses still Open.
- Revisit when: Neon compatibility check fails (Open).

## D05 — Document storage in Cloudflare R2
- Date and owner: 2026-12-30, project owner
- Status: superseded (by D08 for v1)
- Context: Initial proposal to store uploaded operator/aircraft documents externally with `sha256` hash.
- Alternatives: Postgres `bytea` for sample files, UploadThing/Supabase Storage.
- Choice and reason: Superseded for v1 to avoid external bucket setup for sample-only files.
- Consequences: Kept here for history; reconsider object storage after v1.
- Revisit when: real documents or files > 2 MB are needed.

## D06 — Sample data, Care notice and deferred scope
- Date and owner: 2026-12-30, project owner
- Status: accepted
- Context: Student project scope and safety constraints.
- Alternatives: Live payments, tracking or real emergency dispatch.
- Choice and reason: Sample operators and fictional patients only; `112`/`108` notice before Care form; "not for real emergencies" label; air taxis, payments and live tracking deferred.
- Consequences: Safe demonstration scope; no real-world booking or emergency claims.
- Revisit when: evidence, legal/safety review and operator access exist.

## D07 — Account deactivation and data retention
- Date and owner: 2026-12-30, project owner
- Status: accepted (v1 deactivation); Open (real-data retention)
- Context: Preserve booking history and audit trail.
- Alternatives: Hard delete with anonymisation.
- Choice and reason: v1 deactivates accounts and keeps sample bookings. Retention period for real data remains Open.
- Consequences: Audit integrity preserved in v1; erasure/retention policy required before real users.
- Revisit when: preparing for real users or legal/privacy review.

## D08 — Document uploads stored in Postgres for v1
- Date and owner: 2026-12-30, project owner
- Status: accepted
- Context: FR-09 requires storing file hash and expiry; NFR-07 keeps form state on failed upload.
- Alternatives: Cloudflare R2 (see D05), Supabase Storage, metadata-only mock.
- Choice and reason: Sample files only, PDF/JPG/PNG, max 2 MB, stored in Postgres (`bytea`) with server-computed `sha256` hash for v1.
- Consequences: Zero extra storage service; enforces MIME, size and hash in Postgres; counts against Neon storage quota (Open).
- Revisit when: real user documents or higher storage volume are required.

## D09 — Status enums, `aircraft_types` lookup, and quote rules
- Date and owner: 2026-12-30, project owner
- Status: accepted
- Context: Resolve Open schema ambiguities across `FR-04`, `FR-08`, `FR-11`, `FR-12`, `FR-14` and `NFR-06`.
- Alternatives: Free-text statuses, inline aircraft-type column, immutable quotes.
- Choice and reason:
  - `aircraft_types` lookup table (NFR-06).
  - Request status: `open`, `selected`, `cancelled`, `expired`.
  - Quote status: `submitted`, `selected`, `rejected`, `withdrawn`.
  - Verification status (operators, aircraft, documents): `pending`, `approved`, `rejected`, `suspended`.
  - Quote `arrival_estimate`: `timestamptz`. One quote per `(request_id, aircraft_id)`; operator may edit own quote until selection.
- Consequences: Consistent DB constraints and state transitions; `users.role`, `bookings.status` and flight-window/period columns remain Open.
- Revisit when: workflows require additional states or multi-leg quotes.
