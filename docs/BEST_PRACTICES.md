# Engineering practices

- Naming and modules: group by domain (`requests`, `quotes`, `bookings`, `operators`, `aircraft`, `documents`, `care`, `auth`, `audit`). Keep SQL migrations versioned once created.
- Validate all inputs and permissions on the server; do not rely on client checks or hidden UI. Keep credentials, tokens and real personal/medical data outside Git.
- Security and integrity baseline: store salted password hashes (never plaintext), compute and store `sha256` file hashes for documents, enforce constraints in Neon Postgres, and log admin verification/suspension and quote selection actions.
- Asset management: new aircraft (linked to `aircraft_types`) always start as `pending`; only `approved`, non-`suspended` operators with `approved`, unbooked aircraft may quote. Documents in v1 are sample files only (PDF/JPG/PNG, max 2 MB) stored in Postgres with `sha256` hash.
- Quoting and retries: one quote per `(request_id, aircraft_id)` with `arrival_estimate` (`timestamptz`), editable until selection. Selection retry with the same `quote_id` returns the existing booking; a different `quote_id` returns `409`.
- UI states: define loading, empty, error and retry states for every screen. Show the `112`/`108` notice and "not for real emergencies" label before the Care form (FR-06). Keep entered fields if a document upload fails (NFR-07).
- Testing expectations: for each requirement, cover success, invalid input, wrong-user/denied access (NFR-03) and double-booking conflict (`409`).
- AI workflow: work one task at a time, estimate cost before heavy work, name the model (`Gemini 3.8 Flash`, `Gemini 4 Argon`, `Claude Sonnet 5.5` or `Claude Opus 5.5`), mark unknowns `Open` and review staged changes before committing.

## Verification
Real lint, test, load-test and build commands: Open (none configured yet). Until code exists, verify internal links, scope alignment, no invented facts and no secrets.
