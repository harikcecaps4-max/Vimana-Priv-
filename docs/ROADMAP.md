# Roadmap

## Foundation
- [x] Agree on VimanaOne scope and record source-of-truth requirements (`docs/REQUIREMENTS.md`).
- [x] Accept core stack, v1 document rules, enums, `aircraft_types` lookup, roles, quote busy window, INR currency, optional airport codes, min 10-char password, `care_details` server checks, and complete DB design (`docs/ARCHITECTURE.md`, `docs/DECISIONS.md`).
- [ ] Verify Better Auth (`proposed`) + Argon2id compatibility in project setup and confirm `btree_gist` on Neon Postgres.
- [ ] Resolve remaining `Open` items (hosting budget/quotas, `aircraft_types` extra specs, `documents.doc_type`, `verifications` token uniqueness, real-data retention, project commands).
- [ ] Verify all ten Markdown files in `/Users/maverick/Vimana Privé/` and commit them (owner runs git).

## First release
Smallest complete journey (FR-01 to FR-12):
- All users: register/login with salted password hash (FR-01).
- Operators & Admin: manage aircraft (`pending`), upload documents (`sha256` + expiry), admin approve/reject with audit log (FR-08, FR-09, FR-12).
- Customers & Care: charter request (FR-02), `112`/`108`-first Care request with consent and "not for real emergencies" label (FR-06, FR-07).
- Quoting & booking: eligible requests visible to verified operators (FR-10), quotes with price and arrival estimate (FR-11), single selection with overlap protection (FR-04), own-record views and status tracking (FR-03, FR-05).
- Proof: seeded sample operators and fictional patients; pass/fail checks for FR-01 to FR-12 plus wrong-user access (NFR-03), DB constraint rejection (NFR-08), upload-failure recovery (NFR-07) and NFR-02 load test.
- Should (not required for v1): admin unquoted-request monitor (FR-13) and operator suspension (FR-14).

## Later versions
- Air taxis — deferred; needs regulatory and demand evidence.
- Payments — deferred; needs proven demand and compliance setup.
- Live tracking — deferred; needs operator telemetry access.
- Real emergency use — deferred; needs formal clinical, legal and dispatch readiness.
