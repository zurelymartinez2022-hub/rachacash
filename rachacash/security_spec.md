# RachaCash — Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Default Deny**: Any path outside `/users/{userId}`, `/users/{userId}/counters/{counterId}`, and `/users/{userId}/counters/{counterId}/relapses/{relapseId}` is denied for all reads and writes.
2. **Strict Ownership & PII Isolation**: `UserProfile` contains PII (`email`). Only the authenticated owner (`request.auth.uid == userId`) with a verified email (`request.auth.token.email_verified == true` for writes) may read or write their profile, counters, or relapses.
3. **Master Gate on Subcollections**: Every operation on `/users/{userId}/counters/{counterId}/relapses/{relapseId}` verifies that the parent counter exists (via `exists(...)` or `get(...)`) and belongs to `request.auth.uid`.
4. **Immutable Identity & Timestamps**: `uid`, `ownerId`, `id`, `counterId`, and `createdAt` can never be mutated on update. All `createdAt` (on create) and `updatedAt` (on create/update) values must equal `request.time`.
5. **Bounded Payloads**: Every string enforces a `.size()` limit; every document enforces exact allowed keys via `keys().hasAll(...) && keys().hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` on `update`.
6. **ID Poisoning Guard**: All document IDs (`userId`, `counterId`, `relapseId`, `id`, `ownerId`, `counterId`) must match `^[a-zA-Z0-9_\-]+$` with length `1..128`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Cross-User Profile Read**: User B executes `get /users/userA`. Must return `PERMISSION_DENIED`.
2. **Unverified Email Write**: User A with `email_verified: false` attempts `create /users/userA`. Must return `PERMISSION_DENIED`.
3. **Shadow Field Injection (UserProfile)**: User A creates `/users/userA` with extra field `isAdmin: true`. Must return `PERMISSION_DENIED`.
4. **Identity Spoofing (HabitCounter)**: User A creates `/users/userA/counters/c1` with `ownerId: "userB"`. Must return `PERMISSION_DENIED`.
5. **Client Timestamp Forgery**: User A creates counter with `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`. Must return `PERMISSION_DENIED`.
6. **ID Poisoning**: User A creates counter with ID `"a".repeat(200)` or `"bad/id$!"`. Must return `PERMISSION_DENIED`.
7. **Invalid Enum Value**: User A updates `themeStyle` to `"neon_hack"`. Must return `PERMISSION_DENIED`.
8. **Out-of-Range Weekly Spend**: User A creates counter with `weeklySpendCLP: -500` or `weeklySpendCLP: 999999999`. Must return `PERMISSION_DENIED`.
9. **Value Poisoning on Update**: User A updates `name` with a 500-char string or boolean `true`. Must return `PERMISSION_DENIED`.
10. **Immutable Field Tampering**: User A updates counter trying to alter `ownerId` or `createdAt`. Must return `PERMISSION_DENIED`.
11. **Orphaned Relapse Write**: User A creates relapse under non-existent parent counter `counters/ghost`. Must return `PERMISSION_DENIED`.
12. **Blanket List Query**: User B executes `list /users/userA/counters`. Must return `PERMISSION_DENIED`.
