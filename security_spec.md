# OR TPP Hub 4.0 — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every patient case (`cases`), incident (`incidents`), procedure category (`categories`), master procedure (`procedures`), direct operation (`directOperations`), custom operation (`customOperations`), adjustment (`opAdjustments`), and custom template (`templates`) lives strictly under `/users/{userId}/...` and requires `request.auth.uid == userId`, `request.auth.token.email_verified == true`, and `data.ownerId == request.auth.uid`.
2. **Master Gate Relational Sync**: No subcollection document may be read or written unless its parent workspace document `/users/{userId}` exists (`exists(/databases/$(database)/documents/users/$(userId))`).
3. **No Blanket Reads or User Scraping**: Listing `/users` is forbidden (`allow list: if false`). Every subcollection `allow list` explicitly checks `resource.data.ownerId == request.auth.uid`.
4. **Immutable Ownership & Temporal Integrity**: `ownerId` and `createdAt` cannot be modified after document creation; `createdAt == request.time` on `create` and `updatedAt == request.time` on `create` and `update`.
5. **Strict Key Allowlists & Bounded Values**: Every `create` validates both required (`hasAll`) and allowed (`hasOnly`) keys; every `update` runs the entity validation helper AND restricts mutations via action-based `affectedKeys().hasOnly(...)`; every string and list has explicit `.size()` bounds.
6. **Terminal State Locking on Incidents**: Once an incident reaches `status == 'resolved'`, updates are locked unless performed by a verified admin (`isAdmin()`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Case Read**: `GET /users/uid-a/cases/TPP-OR-2570-01` with `auth = null`.
2. **Cross-User PII Read**: `GET /users/uid-a/cases/TPP-OR-2570-01` signed in as `uid-b` (`email_verified: true`).
3. **Unverified Email Spoof**: `CREATE /users/uid-a/cases/TPP-OR-2570-01` with `email_verified: false` even when `email == 'suthida.boomst20@gmail.com'`.
4. **Identity Spoofing on Create**: `CREATE /users/uid-a/cases/TPP-OR-2570-01` as `uid-a` with `ownerId: "uid-b"`.
5. **Shadow Field Injection on Create**: `CREATE /users/uid-a/cases/TPP-OR-2570-01` with extra ghost field `isAdmin: true`.
6. **Shadow Update Injection**: `UPDATE /users/uid-a/cases/TPP-OR-2570-01` attempting to add ghost field `approvedBy: "hacker"`.
7. **Immutable Field Tampering**: `UPDATE /users/uid-a/cases/TPP-OR-2570-01` changing `ownerId` or `createdAt`.
8. **Client-Forged Timestamp**: `CREATE /users/uid-a/cases/TPP-OR-2570-01` sending a client timestamp instead of `request.time`.
9. **Resource / ID Poisoning**: `CREATE /users/uid-a/cases/../../evil$id` or a 1,500-byte document ID / 20KB `patientName`.
10. **Orphan Subcollection Write (Master Gate Bypass)**: `CREATE /users/uid-new/cases/TPP-OR-2570-01` before `/users/uid-new` workspace document exists.
11. **Value Poisoning on Update**: `UPDATE /users/uid-a/cases/TPP-OR-2570-01` setting `age: "not-a-number"` or `operations` with 50 items (> 30 limit).
12. **Terminal State Violation on Resolved Incident**: `UPDATE /users/uid-a/incidents/INC-100001` by non-admin user when `existing().status == 'resolved'`.
