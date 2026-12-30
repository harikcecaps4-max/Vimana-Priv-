# Requirements

## Problem
Customers, families and hospital coordinators may need to contact several operators to compare private or air ambulance flights.
- Observed: JetSetGo, Avinode and AMB Life already exist.
- Assumed (untested): comparison saves time; operators will respond.

## Functional requirements
Priority is Must unless marked. "Fail" = what the system must refuse.

### All users
- FR-01 Register and log in. Pass: password stored as a salted hash. Fail: duplicate email or weak password.

### Customer
- FR-02 Create a charter request. Pass: status "open". Fail: past date, same origin and destination, zero passengers.
- FR-03 View own requests and quotes. Pass: only own records shown. Fail: another user's request.
- FR-04 Compare and select a quote. Pass: request "selected", aircraft reserved. Fail: second or overlapping selection.
- FR-05 Track request status. Pass: status and time shown. Fail: access by non-owner.

### Family / hospital coordinator (VimanaOne Care)
They also use FR-03 to FR-05.
- FR-06 See 112/108 notice before the Care form. Fail: form shown without it.
- FR-07 Create an air ambulance request with consent. Pass: eligible verified operators see it. Fail: missing consent or fields.

### Operator
- FR-08 Manage aircraft. Pass: saved as "pending". Fail: duplicate registration.
- FR-09 Upload documents. Pass: file hash and expiry stored. Fail: invalid file.
- FR-10 View eligible open requests. Fail: unverified operator.
- FR-11 Submit a quote with price and arrival estimate. Fail: unverified or booked aircraft.

### Admin
- FR-12 Approve or reject operators, aircraft and documents. Pass: admin and time logged. Fail: non-admin.
- FR-13 (Should) Monitor requests with no quotes. Fail: non-admin.
- FR-14 (Should) Suspend an operator. Pass: new quotes blocked. Fail: non-admin.

## Quality and access
All targets are proposed, not measured.
- NFR-01 Support 500 registered users initially; check with seeded data.
- NFR-02 95% of request-list calls under 500 ms with 20 active users; load test.
- NFR-03 No user sees another's private requests or medical details; wrong-user tests.
- NFR-04 Works on mobile and desktop layouts.
- NFR-05 Fits the student hosting budget (amount: Open).
- NFR-06 A new aircraft type needs minimal code changes.
- NFR-07 A failed document upload shows a clear error and keeps entered details.
- NFR-08 Database constraints reject invalid and duplicate data.
- Access: owners see their requests; operators see eligible requests and own quotes and assets; patient contacts go only to the selected operator; admins see what verification and support need.

## Scope
- Required for v1: FR-01 to FR-12, sample operators, fictional patients, "not for real emergencies" label.
- Deferred: air taxis, payments, live tracking, real emergency use.
