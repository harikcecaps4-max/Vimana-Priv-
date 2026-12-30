# Architecture and data
Status: proposed (accepted decisions noted in [DECISIONS.md](DECISIONS.md)). Target: **Neon Postgres** with **Drizzle ORM** (no DB access, code or installs yet).

## Conventions
- IDs: `uuid` PKs across all tables (Better Auth supports `advanced.database.generateId: "uuid"` and `usePlural: true` / `modelName` table mapping; verify with Drizzle adapter at setup: **Open**).
- Timestamps: `timestamptz` (UTC). Statuses use Postgres enums or `CHECK` constraints (exact Drizzle representation: **Open**).
- Deletion: accounts are deactivated (`deactivated_at`), not hard-deleted (D07). Domain FKs use `ON DELETE RESTRICT` to keep booking and audit history.
- Enums (D09):
  - `verification_status`: `pending`, `approved`, `rejected`, `suspended`
  - `request_status`: `open`, `selected`, `cancelled`, `expired`
  - `quote_status`: `submitted`, `selected`, `rejected`, `withdrawn`
  - `request_kind`: `charter`, `care`
  - `users.role`: `customer`, `hospital_coordinator`, `operator`, `admin` (see D10)
  - `bookings.status`: `confirmed`, `cancelled` (overlap exclusion applies only to `confirmed`)

## User journey
- Charter: requester signs in → creates request → approved operators submit/edit quotes until selection → requester selects one quote → tracks status.
- VimanaOne Care: coordinator sees `112`/`108` notice + "not for real emergencies" label before form → submits Care request with consent (fictional patients only) → approved operators quote → requester selects → only selected operator receives contact → tracks status.
- Asset management: operator registers aircraft (`pending`, linked to `aircraft_types`) and uploads sample compliance docs (`pending`, PDF/JPG/PNG ≤ 2 MB, `sha256`, `expiry`) → admin approves/rejects (audit-logged).

## Auth & Argon2id (Better Auth proposed, D03)
- Official Better Auth docs confirm 4 core tables: `user`, `session`, `account`, `verification` (mapped plural here as `users`, `sessions`, `accounts`, `verifications`).
- **Password hash location:** stored in `accounts.password` where `provider_id = 'credential'` — **not** on `users`.
- **Argon2id:** Better Auth defaults to `scrypt`; override via `emailAndPassword.password.{hash, verify}` callbacks using Argon2id ([security docs](https://better-auth.com/docs/concepts/security#password-hashing), [options docs](https://better-auth.com/docsv2/reference/options)). Minimum password length: **10 characters** (enforced server-side and in auth config).
- Deactivation must delete/revoke the user's `sessions` rows and block new sign-ins. Runtime compatibility of native `argon2` on Vercel Node.js: **Open** (avoid Edge runtime).

## Schema

### 1. `users` (Better Auth `user` + app fields)
- Columns: `id uuid NOT NULL` (PK), `name text NOT NULL`, `email text NOT NULL`, `email_verified boolean NOT NULL DEFAULT false`, `image text NULL`, `role text NOT NULL`, `deactivated_at timestamptz NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: none.
- Unique/Check: `UNIQUE (lower(email))`; `CHECK (role IN ('customer','hospital_coordinator','operator','admin'))`. One role per account; families use `customer`; `admin` cannot self-register (enforced server-side).
- Indexes: unique index on `lower(email)`; partial index on `role` where `deactivated_at IS NULL`.

### 2. `sessions` (Better Auth `session`)
- Columns: `id uuid NOT NULL` (PK), `user_id uuid NOT NULL`, `token text NOT NULL`, `expires_at timestamptz NOT NULL`, `ip_address text NULL`, `user_agent text NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `user_id → users(id) ON DELETE CASCADE`.
- Unique/Check: `UNIQUE (token)`.
- Indexes: `user_id`; `expires_at` (cleanup).

### 3. `accounts` (Better Auth `account`)
- Columns: `id uuid NOT NULL` (PK), `user_id uuid NOT NULL`, `account_id text NOT NULL`, `provider_id text NOT NULL`, `password text NULL` (salted Argon2id encoded hash for `credential` provider), `access_token text NULL`, `refresh_token text NULL`, `id_token text NULL`, `access_token_expires_at timestamptz NULL`, `refresh_token_expires_at timestamptz NULL`, `scope text NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `user_id → users(id) ON DELETE CASCADE`.
- Unique/Check: `UNIQUE (provider_id, account_id)`; `CHECK (provider_id <> 'credential' OR password IS NOT NULL)`.
- Indexes: `user_id`.

### 4. `verifications` (Better Auth `verification`)
- Columns: `id uuid NOT NULL` (PK), `identifier text NOT NULL`, `value text NOT NULL`, `expires_at timestamptz NOT NULL`, `created_at timestamptz NULL`, `updated_at timestamptz NULL`.
- FKs: none.
- Unique/Check: none required by core schema (token uniqueness: **Open**).
- Indexes: `identifier`; `expires_at`.

### 5. `operators`
- Columns: `id uuid NOT NULL` (PK), `user_id uuid NOT NULL`, `legal_name text NOT NULL`, `verification_status verification_status NOT NULL DEFAULT 'pending'`, `verified_at timestamptz NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `user_id → users(id) ON DELETE RESTRICT`.
- Unique/Check: `UNIQUE (user_id)`.
- Indexes: `verification_status`.

### 6. `aircraft_types` (lookup table, NFR-06)
- Columns: `id uuid NOT NULL` (PK), `code text NOT NULL`, `label text NOT NULL`, `category text NOT NULL` (e.g., jet/helicopter/air-ambulance config; allowed values & extra spec columns: **Open**), `active boolean NOT NULL DEFAULT true`, `created_at timestamptz NOT NULL DEFAULT now()`.
- FKs: none.
- Unique/Check: `UNIQUE (code)`.
- Indexes: `active`.

### 7. `aircraft`
- Columns: `id uuid NOT NULL` (PK), `operator_id uuid NOT NULL`, `aircraft_type_id uuid NOT NULL`, `registration text NOT NULL`, `seats integer NOT NULL`, `verification_status verification_status NOT NULL DEFAULT 'pending'`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `operator_id → operators(id) ON DELETE RESTRICT`; `aircraft_type_id → aircraft_types(id) ON DELETE RESTRICT`.
- Unique/Check: `UNIQUE (upper(registration))`; `UNIQUE (id, operator_id)` (supports composite doc FK); `CHECK (seats > 0)`.
- Indexes: `operator_id`; `aircraft_type_id`; `(verification_status, operator_id)`.

### 8. `documents` (v1 sample files in Postgres, D08)
- Columns: `id uuid NOT NULL` (PK), `operator_id uuid NOT NULL`, `aircraft_id uuid NULL`, `doc_type text NOT NULL` (enum/values: **Open**), `file_name text NOT NULL`, `mime_type text NOT NULL`, `size_bytes integer NOT NULL`, `sha256 char(64) NOT NULL`, `content bytea NOT NULL`, `expires_at date NOT NULL`, `verification_status verification_status NOT NULL DEFAULT 'pending'`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `operator_id → operators(id) ON DELETE RESTRICT`; `(aircraft_id, operator_id) → aircraft(id, operator_id) ON DELETE RESTRICT` (guarantees aircraft belongs to same operator when `aircraft_id IS NOT NULL`).
- Unique/Check: `CHECK (mime_type IN ('application/pdf','image/jpeg','image/png'))`; `CHECK (size_bytes > 0 AND size_bytes <= 2097152)`; `CHECK (sha256 ~ '^[0-9a-f]{64}$')`.
- Indexes: `operator_id`; `aircraft_id` (where not null); `(verification_status, expires_at)`. Never select `content` in list queries.

### 9. `requests`
- Columns: `id uuid NOT NULL` (PK), `requester_id uuid NOT NULL`, `client_request_id uuid NULL` (retry key), `kind request_kind NOT NULL`, `origin_name text NOT NULL`, `origin_code text NULL`, `destination_name text NOT NULL`, `destination_code text NULL`, `requested_start_at timestamptz NOT NULL`, `requested_end_at timestamptz NULL` (optional), `passengers integer NOT NULL`, `status request_status NOT NULL DEFAULT 'open'`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `requester_id → users(id) ON DELETE RESTRICT`.
- Unique/Check: `UNIQUE (requester_id, client_request_id)` (multiple NULLs allowed); `UNIQUE (id, kind)` (for `care_details` FK); `CHECK (length(trim(origin_name)) > 0 AND length(trim(destination_name)) > 0)`; `CHECK (lower(trim(origin_name)) <> lower(trim(destination_name)))`; `CHECK (origin_code IS NULL OR destination_code IS NULL OR upper(trim(origin_code)) <> upper(trim(destination_code)))`; `CHECK (passengers > 0)`; `CHECK (requested_end_at IS NULL OR requested_end_at > requested_start_at)`. Past-date check (FR-02) runs server-side (cannot use `now()` in static `CHECK`).
- Indexes: `(requester_id, created_at DESC)`; `(status, kind, requested_start_at)` (eligible open requests, NFR-02).
- Airport/heliport code standard (IATA/ICAO format validation): **Open** (code itself is optional).

### 10. `care_details` (restricted, NFR-03)
- Columns: `request_id uuid NOT NULL` (PK), `kind request_kind NOT NULL DEFAULT 'care'`, `consent_at timestamptz NOT NULL`, `condition_note text NOT NULL`, `contact_name text NOT NULL`, `contact_phone text NOT NULL`, `created_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `(request_id, kind) → requests(id, kind) ON DELETE RESTRICT` (DB enforces Care-only attachment).
- Unique/Check: `CHECK (kind = 'care')`; `CHECK (length(trim(condition_note)) > 0)`; `CHECK (length(trim(contact_phone)) > 0)`.
- Indexes: PK on `request_id`.
- **Restricted access:** Server permission checks in v1 (Postgres RLS **deferred**, D10). Never joined into request-list or browse queries. Server returns `care_details` only to: (a) `requests.requester_id`, (b) the **selected** operator (`EXISTS` booking linking `request_id` → `aircraft.operator_id`), (c) `admin` when required for support. Sample fictional patients only in v1 (D06).

### 11. `quotes`
- Columns: `id uuid NOT NULL` (PK), `request_id uuid NOT NULL`, `aircraft_id uuid NOT NULL`, `price numeric(12,2) NOT NULL`, `currency char(3) NOT NULL DEFAULT 'INR'`, `arrival_estimate timestamptz NOT NULL` (estimated arrival at destination), `start_at timestamptz NOT NULL` (busy window start), `end_at timestamptz NOT NULL` (busy window end, incl. positioning, return and turnaround; no separate buffer), `status quote_status NOT NULL DEFAULT 'submitted'`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `request_id → requests(id) ON DELETE RESTRICT`; `aircraft_id → aircraft(id) ON DELETE RESTRICT`.
- Unique/Check: `UNIQUE (request_id, aircraft_id)` (one quote per aircraft per request; operator may edit while `requests.status = 'open'` and `quotes.status = 'submitted'`); `UNIQUE (id, request_id, aircraft_id)` (composite FK target from `bookings`); `CHECK (price > 0)`; `CHECK (currency = 'INR')`; `CHECK (end_at > start_at)`.
- Indexes: `(request_id, status)`; `aircraft_id`.

### 12. `bookings`
- Columns: `id uuid NOT NULL` (PK), `request_id uuid NOT NULL`, `quote_id uuid NOT NULL`, `aircraft_id uuid NOT NULL`, `start_at timestamptz NOT NULL`, `end_at timestamptz NOT NULL`, `period tstzrange GENERATED ALWAYS AS (tstzrange(start_at, end_at, '[)')) STORED`, `status text NOT NULL DEFAULT 'confirmed'`, `created_at timestamptz NOT NULL DEFAULT now()`, `updated_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `request_id → requests(id) ON DELETE RESTRICT`; `(quote_id, request_id, aircraft_id) → quotes(id, request_id, aircraft_id) ON DELETE RESTRICT` (guarantees quote matches request and aircraft).
- Unique/Check: `UNIQUE (request_id)` (at most one booking per request); `CHECK (end_at > start_at)`; `CHECK (status IN ('confirmed','cancelled'))`; **Exclusion constraint** (`btree_gist`, verify on Neon: **Open**):
  `EXCLUDE USING gist (aircraft_id WITH =, period WITH &&) WHERE (status = 'confirmed')`.
- Indexes: GiST index backing the exclusion constraint; `quote_id`; `(aircraft_id, start_at)`.

### 13. `audit_log` (append-only)
- Columns: `id uuid NOT NULL` (PK), `actor_id uuid NOT NULL`, `action text NOT NULL`, `entity_type text NOT NULL`, `entity_id uuid NOT NULL`, `details jsonb NOT NULL DEFAULT '{}'`, `created_at timestamptz NOT NULL DEFAULT now()`.
- FKs: `actor_id → users(id) ON DELETE RESTRICT`.
- Unique/Check: none (restrict app role from `UPDATE`/`DELETE`). Never store passwords, tokens, document bytes, or medical text in `details`.
- Indexes: `(entity_type, entity_id, created_at DESC)`; `(actor_id, created_at DESC)`.

## Double-booking prevention & booking times
- **Booking window (`start_at`, `end_at`):**
  - Each quote carries `start_at` and `end_at` representing the full time the aircraft is busy (including positioning, return and turnaround). **No separate buffer.**
  - Booking copies `quotes.start_at` and `quotes.end_at` directly.
  - Half-open range `tstzrange(start_at, end_at, '[)')` prevents overlap while allowing back-to-back bookings whose boundary equals the prior `end_at`. Exclusion applies **only** to `status = 'confirmed'`.
- **Selection transaction (`POST /requests/{id}/selection` with `quote_id`):**
  1. Verify session, user not deactivated, and `requests.requester_id = session.userId` (`403`/`404` otherwise).
  2. `BEGIN`; lock request row: `SELECT id, status FROM requests WHERE id = $1 FOR UPDATE`.
  3. If `status = 'selected'`, fetch `bookings` for `request_id`:
     - Same `quote_id` → `COMMIT` and return existing booking (`200`, retry-safe).
     - Different `quote_id` → `ROLLBACK` and return `409`.
  4. If `status <> 'open'` (`cancelled`/`expired`) → `ROLLBACK` and return `409`.
  5. Load quote + aircraft + operator (`FOR SHARE`); verify quote belongs to `request_id`, `quotes.status = 'submitted'`, `aircraft.verification_status = 'approved'`, `operators.verification_status = 'approved'` (not `suspended`).
  6. Copy `start_at = quotes.start_at`, `end_at = quotes.end_at` (`end_at > start_at`). Insert into `bookings` (`status = 'confirmed'`). On Postgres `23P01` (exclusion violation) → `ROLLBACK`, return `409`.
  7. Update `requests.status = 'selected'`, chosen `quotes.status = 'selected'`, other `submitted` quotes on the request to `rejected`.
  8. Insert `audit_log` entry (`action = 'quote.selected'`). `COMMIT`; return `201`.

## Retry-safe creation & selection
- **Request creation (`POST /requests`):** client sends optional UUID `client_request_id`. On unique violation of `(requester_id, client_request_id)`, return the existing request (with `200`) instead of creating a duplicate. Same applies to Care requests (`requests` + `care_details` in one transaction).
- **Quote selection (`POST /requests/{id}/selection`):** row-locked idempotent check above; same `quote_id` returns existing booking (`200`), different `quote_id` or aircraft overlap returns `409`.
- **Quote submission (`PUT` / upsert):** `UNIQUE (request_id, aircraft_id)` prevents duplicates; operator may update `price`, `arrival_estimate`, `start_at`, `end_at` while request is `open` and quote is `submitted`.

## Permissions summary
| Role | Allowed | Denied |
|---|---|---|
| `customer` (incl. families) | Own requests, own quotes view, select quote, track status; Care form after `112`/`108` notice | Others' requests/`care_details`; operator/admin actions |
| `hospital_coordinator` | Same as `customer`, for Care requests (after `112`/`108` notice) | Others' requests/`care_details`; operator/admin actions |
| `operator` (`approved`, not `suspended`) | Own aircraft & docs; eligible `open` requests; create/edit own quotes for `approved`, unbooked aircraft; `care_details` only if selected | Unapproved/suspended quoting; post-selection quote edits; others' assets; unselected `care_details` |
| `admin` (no self-registration) | Approve/reject/suspend operators, aircraft, docs (audit-logged); Should: unquoted requests | Non-admin access; bypassing `audit_log` |

## FR → Table mapping
| FR | Tables |
|---|---|
| FR-01 Register / login | `users`, `accounts` (`password`), `sessions`, `verifications` |
| FR-02 Create charter request | `requests` (`kind = 'charter'`) |
| FR-03 View own requests & quotes | `requests`, `quotes`, `aircraft`, `aircraft_types` |
| FR-04 Compare & select quote | `requests`, `quotes`, `bookings`, `aircraft`, `operators`, `audit_log` |
| FR-05 Track request status | `requests`, `bookings`, `audit_log` |
| FR-06 `112`/`108` notice before Care form | Client/server gate (no table; optional audit/consent timestamp in `care_details`) |
| FR-07 Create Care request with consent | `requests` (`kind = 'care'`), `care_details` |
| FR-08 Manage aircraft | `aircraft`, `aircraft_types`, `operators` |
| FR-09 Upload documents | `documents`, `operators`, `aircraft` |
| FR-10 View eligible open requests | `requests`, `operators`, `aircraft` (no `care_details` contact) |
| FR-11 Submit / edit quote | `quotes`, `requests`, `aircraft`, `operators`, `bookings` (overlap pre-check) |
| FR-12 Approve / reject assets & docs | `operators`, `aircraft`, `documents`, `audit_log` |
| FR-13 (Should) Monitor unquoted requests | `requests`, `quotes` |
| FR-14 (Should) Suspend operator | `operators`, `audit_log` |

## Still Open (database)
- `btree_gist` extension availability and exclusion constraint verification on Neon Postgres.
- Better Auth `generateId: "uuid"` + `usePlural` / `modelName` compatibility with Drizzle adapter on Neon.
- Drizzle representation of enums (Postgres enum vs. `CHECK` constraints).
- `aircraft_types` extra spec columns & `category` values; `documents.doc_type` values; airport/heliport code validation format (optional field).
- Native `argon2` runtime support on hosting target (avoid Edge runtime).
- `verifications` token uniqueness.
- Real-data retention period (v1 keeps deactivated users and sample bookings).
- Postgres RLS on `care_details` (deferred beyond v1).
