# MAYA AI Security Specification

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document lives beneath `/users/{userId}` and can only be read, listed, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: User email, nickname, and birthday exist exclusively in `/users/{userId}` with zero cross-user reads or lists.
3. **No Orphaned Messages**: A `ChatMessage` under `/users/{userId}/conversations/{conversationId}/messages/{messageId}` must match the parent `conversationId` and require the parent conversation document to exist (`exists(...)`) owned by `request.auth.uid`.
4. **Immutable Ownership & Temporal Integrity**: `uid`, `ownerId`, `conversationId`, and `createdAt` can never be modified after creation. All `createdAt` and `updatedAt` fields must equal `request.time`.
5. **Strict Key Allowlists & Size Bounds**: Every create validates `hasAll` and `hasOnly`, every string enforces `.size()` limits, every ID matches `^[a-zA-Z0-9_\-]+$`, and every enum checks an explicit allowlist.

## 2. The Dirty Dozen Adversarial Payloads
1. **Cross-User Profile Read**: User B attempts `get /users/userA`. Must be `PERMISSION_DENIED`.
2. **Identity Spoofing on Create**: User A writes `/users/userA/memories/m1` with `ownerId: "userB"`. Must be `PERMISSION_DENIED`.
3. **Shadow Field Injection**: User A writes `/users/userA/memories/m2` with extra field `isAdmin: true`. Must be `PERMISSION_DENIED`.
4. **Unverified Email Bypass**: User with `email_verified: false` attempts to write `/users/userA`. Must be `PERMISSION_DENIED`.
5. **Resource Exhaustion ID Poisoning**: User A creates `/users/userA/memories/` with a 200-char ID or invalid characters (`$bad!`). Must be `PERMISSION_DENIED`.
6. **Message Content Flooding**: User A writes a `ChatMessage` with `text` > 6000 characters. Must be `PERMISSION_DENIED`.
7. **Orphaned Message Creation**: User A writes a `ChatMessage` under a non-existent `conversationId`. Must be `PERMISSION_DENIED`.
8. **Client Timestamp Forgery**: User A writes a `MemoryItem` with `createdAt` set to a past client date instead of `request.time`. Must be `PERMISSION_DENIED`.
9. **Immutable Owner Swap**: User A updates `/users/userA/reminders/r1` changing `ownerId`. Must be `PERMISSION_DENIED`.
10. **Invalid Enum Poisoning**: User A updates `/users/userA/preferences/main` with `personalityMode: "hacker"`. Must be `PERMISSION_DENIED`.
11. **Voice Speed Range Bypass**: User A sets `voiceSpeed: 10.0` (must be `0.7..1.4`). Must be `PERMISSION_DENIED`.
12. **Blanket List Scraping**: User B runs `list /users/userA/memories`. Must be `PERMISSION_DENIED`.
