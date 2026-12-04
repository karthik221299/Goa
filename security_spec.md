# Security Specification — Lost & Found in Goa

## 1. Data Invariants
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Verified Auth & Partitioning**: All reads and writes to `/mood_votes` require `request.auth != null && request.auth.token.email_verified == true` and `tripId == 'goa-2027'`.
3. **No PII Stored in Firestore**: Email addresses, phone numbers, and user account credentials are never stored in Firestore collections.
4. **Strict Keys & Types (`hasAll` + `hasOnly` + `.size()`)**: `friendId` and `friendName` are constrained to the 6 friends; `moods` is bounded to `<= 7` and constrained via `.hasOnly(...)` to the exact 7 poll labels.
5. **Immutable Identity & Server Timestamps**: `tripId`, `friendId`, and `friendName` are immutable on update, and `updatedAt` must equal `request.time`.

## 2. Adversarial Tests (Expected: PERMISSION_DENIED)
1. Unauthenticated read or write on `/mood_votes/karthik`.
2. Unverified email (`email_verified: false`) attempting `create` or `update` on `/mood_votes/karthik`.
3. Ghost/shadow field (`isAdmin: true`) added to `/mood_votes/karthik`.
4. Spoofed `updatedByUid` (`updatedByUid: "someone-else"`) on `/mood_votes/karthik`.
5. Client-forged `updatedAt` timestamp != `request.time`.
6. Invalid `friendId` (`"stranger"`) on `/mood_votes/stranger`.
7. Unknown mood string (`"Skydiving"`) inside `moods` array on `/mood_votes/karthik`.
8. Delete attempt on `/mood_votes/karthik` (`allow delete: if false`).
