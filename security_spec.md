# Security Specification & Red Team Audit — SIP-IKK (Admin & User Management)

## 1. Data Invariants
1. **Owner & Active Admin PII Isolation (`/users/{userId}`)**: User documents contain PII (`email`, `displayName`, `photoURL`) and may only be read by `isOwner(userId)` or `isAdmin()`. `list` on `/users` is strictly restricted to `isAdmin()`.
2. **Strict Anti-Privilege-Escalation**: Non-admin users cannot set `role: "admin"` during creation unless verified against an admin-created `/userInvites/{inviteId}` document matching their verified email (`request.auth.token.email.lower()`), and cannot modify `role` or `status` during updates.
3. **Bootstrapped Admin & Active Admin Gate**: `my2791747@gmail.com` (with `email_verified == true`) is the bootstrapped admin; other admins are verified via `get(/databases/$(database)/documents/users/$(request.auth.uid)).data` having `role == 'admin' && status == 'active'`.
4. **Admin Invite Integrity (`/userInvites/{inviteId}`)**: Only `isAdmin()` can `list`, `create`, `update`, or `delete` invites. A non-admin verified user may only `get` a specific invite matching their own verified email (`resource == null || resource.data.email == request.auth.token.email.lower()`).
5. **Temporal & Volumetric Boundaries**: Server timestamps (`request.time`) are enforced on `createdAt`, `lastLoginAt`, and `updatedAt`; all string fields enforce `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. Non-admin user attempting `list` on `/users` (PII scraping).
2. Non-admin user attempting `get` on another user's `/users/other_uid` (cross-user PII read).
3. Unverified email user attempting `create` on `/users/uid` (`email_verified == false`).
4. Regular user attempting `create` on `/users/uid` with `role: "admin"` without a matching admin-issued invite (self-assigned privilege escalation).
5. Regular user attempting `create` on `/users/uid` referencing another person's `inviteId` (invite hijacking).
6. Regular user attempting `update` on `/users/uid` to change `role` from `"user"` to `"admin"` or `status` from `"inactive"` to `"active"` (update-gap escalation).
7. Inactive admin (`status: "inactive"`) attempting to list `/users` or modify another user's role.
8. Non-admin user attempting `create`, `update`, `delete`, or `list` on `/userInvites`.
9. Non-admin user attempting `get` on an existing `/userInvites/{otherInviteId}` belonging to a different email.
10. Admin attempting `update` on `/users/{uid}` with forged `uid`, modified `createdAt`, or shadow field `superAdmin: true`.
11. Client attempting `create` or `update` with oversized strings (`displayName > 120`, `unitKerja > 120`, `email > 254`) or invalid path ID (`../admin`).
12. Non-admin user attempting `delete` on `/users/{uid}` or admin attempting to `delete` their own UID.
