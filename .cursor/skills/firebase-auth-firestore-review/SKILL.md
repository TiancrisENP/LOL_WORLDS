---
name: firebase-auth-firestore-review
description: Review or implement Firebase Authentication, Firestore persistence, guest linking, local fallback, and security rules.
---
1. Inspect initialization, auth providers/listeners, data paths, Firestore rules, and local fallback.
2. Map anonymous-to-permanent account linking and account switching.
3. Trace every read/write to authenticated UID, document owner, and mutable fields.
4. Enforce least privilege; default deny unsupported paths.
5. Validate document shape, allowed keys, immutable ownership, and roles.
6. Handle loading, offline, permission denied, expired auth, and merge conflicts.
7. Avoid duplicate listeners and unbounded reads/writes.
8. Test allowed and denied cases with synthetic data.
9. Never deploy rules, clear data, or migrate production documents without explicit approval.
