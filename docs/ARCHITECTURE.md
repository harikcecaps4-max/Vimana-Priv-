# Architecture and data
Status: proposed (accepted decisions noted in [DECISIONS.md](DECISIONS.md)).

## User journey
- Charter: Requester signs in → creates request → verified operators quote (and may edit own quote until selection) → requester compares and selects one quote → tracks status.
- VimanaOne Care: Family/hospital coordinator sees `112`/`108` emergency notice and "not for real emergencies" label before the form → submits Care request with consent (fictional patients only) → eligible verified operators quote → requester selects → selected operator receives patient contact → requester tracks status.
- Asset management: Operator creates aircraft (`pending`, linked to `aircraft_types`) and uploads sample compliance documents (PDF/JPG/PNG, max 2 MB, `sha256` hash + expiry, stored in Postgres for v1) → admin approves or rejects (logged with admin and timestamp) → approved aircraft can quote.

## Request path (select a quote)
1. Client: confirm button, pending state, conflict and retry messages. (For failed uploads per NFR-07, show an error and preserve entered fields.)
2. API: `POST /requests/{id}/selection` with `quote_id`; check session, ownership, request belongs to requester, and quote belongs to request.
3. Storage: one transaction — lock request row, check existing booking/status (`open` vs. `selected`), insert booking, set request to `selected`, set chosen quote to `selected` and other submitted quotes to `rejected`, write audit log.
4. Response: success; `403` or `404` if not allowed; retry with the same `quote_id` returns the existing booking; selecting a different `quote_id` or hitting an overlapping aircraft booking returns `409`.

## Data model
| Entity | Primary key | Foreign keys | Constraints |
|---|---|---|---|
| users | id | - | unique email; `password_hash` (Argon2id salted hash); role (enum: Open); `deactivated_at`? |
| operators | id | user_id | unique user_id; status (`pending`, `approved`, `rejected`, `suspended`) |
| aircraft_types | id | - | unique code/name (lookup table for NFR-06; extra spec columns: Open) |
| aircraft | id | operator_id, aircraft_type_id | unique registration; `seats > 0`; status (`pending`, `approved`, `rejected`, `suspended`) |
| documents | id | operator_id, aircraft_id? | `sha256`; `expiry`; status (`pending`, `approved`, `rejected`, `suspended`); MIME in (`application/pdf`, `image/jpeg`, `image/png`); `size_bytes > 0` and `<= 2097152` (2 MB); `content` (`bytea`, v1 sample files only) |
| requests | id | requester_id | `kind` (`charter` / `care`); `origin <> destination`; `passengers > 0`; requested time window (column schema: Open); status (`open`, `selected`, `cancelled`, `expired`) |
| care_details | request_id | request_id | `consent_at` required; minimal condition note; contact (fictional only in v1) |
| quotes | id | request_id, aircraft_id | `price > 0`; `arrival_estimate` (`timestamptz`); status (`submitted`, `selected`, `rejected`, `withdrawn`); unique `(request_id, aircraft_id)`; editable until selection |
| bookings | id | request_id, quote_id, aircraft_id | unique `request_id`; composite consistency with quote's `(request_id, aircraft_id)`; `period` (`tstzrange`, column schema: Open); booking status enum: Open; no overlapping aircraft period |
| audit_log | id | actor_id | action, record, time (logs admin approvals/rejections/suspensions and quote selections) |

Relationships:
- One `aircraft_types` row classifies many aircraft.
- One operator owns many aircraft and many documents; an aircraft may have many documents.
- One request has zero or one `care_details` row, many quotes and at most one booking.
- Past-date check (FR-02) is enforced on the server (static `CHECK` constraints cannot compare against current time).

## Permissions
| Role | Allowed | Denied |
|---|---|---|
| Requester (Customer / Care) | Own requests, quotes on own requests, select quote, track own status; Care form only after `112`/`108` notice | Other users' requests or medical details; operator/admin actions |
| Operator (approved, not suspended) | Manage own aircraft and documents; view eligible open requests; submit or edit own quotes for approved, unbooked aircraft while request is `open`; patient contact only if selected | Pending/rejected/suspended quoting; editing quotes after selection; other operators' assets/quotes; unselected Care contacts |
| Admin | Approve/reject operators, aircraft, documents (logged); Should: view unquoted requests, suspend operator | Non-admin access; edits bypassing audit log |

Exact `users.role` split (separate `customer` / `care_coordinator` vs. shared `requester` role): Open.

## Double-booking prevention
- Enforce at the database layer with a Postgres exclusion constraint on `(aircraft_id, period)` using `btree_gist` (verify extension availability on Neon: Open).
- Pair with the single-transaction row lock in `POST /requests/{id}/selection` so concurrent selections produce one booking, same-quote retry returns it, and different-quote or overlap attempts return `409`.
- Turnaround buffer and which booking statuses hold an aircraft window: Open.
- Account deletion: v1 deactivates accounts and keeps sample bookings. Retention period for real data: Open.
