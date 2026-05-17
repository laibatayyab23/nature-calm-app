# Security Specification for Nature Calm

## 1. Data Invariants
- A **User** profile can only be created or modified by the authenticated user whose `uid` matches the document ID.
- **Sounds** are public for reading but strictly read-only for all users (Admin only if we had one, but let's assume system-managed).
- A **Mix** must belong to the user who created it (`userId` must match `request.auth.uid`).
- A **Mix** cannot exist without being nested under the correct user path `/users/{userId}/mixes/{mixId}` where `userId` matches the parent document ID and `request.auth.uid`.

## 2. The "Dirty Dozen" Payloads

1. **Identity Spoofing (User Profile)**: Attempting to create a user profile with a different UID in the data than the authenticated UID.
2. **Privilege Escalation (User Profile)**: Attempting to update `uid` or `email` after creation.
3. **Cross-User Data Access (Mixes)**: Authenticated user A trying to read/list mixes of authenticated user B.
4. **Unauthorized Creation (Mixes)**: User A trying to create a mix in User B's subcollection.
5. **ID Poisoning**: Sending a 2MB string as a `mixId`.
6. **Shadow Update (Mix)**: Adding a `isSystemAdmin: true` field to a Mix document.
7. **Type Poisoning (Mix)**: Sending `layers: "not-an-array"` to a Mix document.
8. **Resource Exhaustion**: Sending 1000 layers in a single Mix document (should be limited).
9. **Unauthenticated List**: Trying to list all User profiles without being signed in.
10. **Sound Tampering**: Attempting to delete or update a global Sound document as a regular user.
11. **Email Spoofing**: Attempting to create a profile with an unverified email (if we enforce verification).
12. **State Shortcutting**: Attempting to set a `createdAt` date in the future or past instead of using `request.time`.

## 3. The Test Runner (Conceptual logic)
All these payloads must be blocked by the `firestore.rules` and return `PERMISSION_DENIED`.
