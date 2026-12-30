# Engineering practices

- Naming and modules: group by domain (`requests`, `quotes`, `bookings`, `operators`, `aircraft`, `documents`, `care`, `auth`, `audit`). Keep SQL migrations versioned once created.
- Validate all inputs and permissions on the server; do not rely on client checks or hidden UI. Keep credentials, tokens and real personal/medical data outside Git.
- Security and integrity baseline: store salted Argon2id password hashes (min 10 chars, never plaintext; `accounts.password` with Better Auth), block `admin` self-registration, enforce server permission checks on `care_details` (Postgres RLS deferred), compute and store `sha256` file hashes for documents, enforce constraints in Neon Postgres, and log admin verification/suspension and quote selection actions.
- Asset management: new aircraft (linked to `aircraft_types`) always start as `pending`; only `approved`, non-`suspended` operators with `approved`, unbooked aircraft may quote. Documents in v1 are sample files only (PDF/JPG/PNG, max 2 MB) stored in Postgres with `sha256` hash.
- Quoting and retries: INR only in v1; one quote per `(request_id, aircraft_id)` with `arrival_estimate` (destination ETA) and full busy window (`start_at`, `end_at`, no separate buffer), editable until selection. Overlap exclusion applies only to `confirmed` bookings. Selection retry with the same `quote_id` returns the existing booking; a different `quote_id` returns `409`.
- UI states: define loading, empty, error and retry states for every screen. Show the `112`/`108` notice and "not for real emergencies" label before the Care form (FR-06). Keep entered fields if a document upload fails (NFR-07).
- Testing expectations: for each requirement, cover success, invalid input, wrong-user/denied access (NFR-03) and double-booking conflict (`409`).
- AI workflow: work one task at a time, estimate cost before heavy work, mark unknowns `Open` and review staged changes before committing.

## Verification
Verified foundation commands (run in `/Users/maverick/Vimana Privé/`):
- Lint: `npm run lint` (`eslint .`)
- Typecheck: `npm run typecheck` (`next typegen && tsc --noEmit`)
- Build: `npm run build` (`next build`)
- Drizzle config check: `npm run db:check` (`drizzle-kit check`; `drizzle.config.ts` loads `.env.local` via Node's built-in `process.loadEnvFile` when `DATABASE_URL` is unset, without extra packages or printing values)
- Dev / start: `npm run dev` / `npm run start`
- Health check (local built server): `GET /api/health` → `200` `{"status":"ok","db":"not_checked"}`
- Drizzle migration generation: `npm run db:generate` (configured, not yet run — no schema tables yet)
- Unit/E2E/load tests: Open (no test runner configured yet).
