# Security Specification — NordVolt Firestore

## Data Invariants
1. Public clients may submit new `applications` and `orders` without logging in, ONLY with `status == 'new'`, valid bounded strings/lists, and server-verified timestamps (`createdAt == request.time`, `updatedAt == request.time`).
2. Public visitors and unverified users CANNOT read, list, update, or delete any `applications` or `orders` (strict PII isolation).
3. Only the verified bootstrapped admin (`ginsons767@gmail.com` with `email_verified == true`) can read, list, and update status on `applications` and `orders`.
4. `admins` collection is non-writable from client SDKs to prevent privilege escalation.
5. All IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` characters.

## Dirty Dozen Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `get` on `/applications/app-1`
2. Unauthenticated `list` on `/applications`
3. Unauthenticated `get` on `/orders/ord-1`
4. Unauthenticated `list` on `/orders`
5. Authenticated non-admin user `list` on `/applications`
6. Spoofed admin email with `email_verified: false` reading `/orders`
7. Shadow update: creating `/applications/app-2` with extra field `isAdmin: true`
8. Fake initial status: creating `/orders/ord-2` with `status: 'completed'`
9. Fake client timestamp: creating `/applications/app-3` with past `createdAt`
10. ID poisoning: creating `/applications/${'a'.repeat(200)}`
11. Unbounded list injection: creating `/orders/ord-3` with 35 items (`> 30`)
12. Privilege escalation: writing to `/admins/hacker-uid`
