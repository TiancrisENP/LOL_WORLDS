---
name: release-readiness-mayhem
description: Review Mayhem DLE release readiness across build, gameplay, auth, Firestore rules, responsive UI, and deployment.
---
Verify where possible: TypeScript/build, lint/tests, critical player journeys, guest and permanent accounts, local fallback without Firebase config, save/reload/account switching, Firestore allowed/denied access, mobile/desktop layouts, keyboard/reduced-motion basics, absence of committed secrets, documented Vercel env names and Firebase authorized domains, and visible fan-project disclaimer. Classify each check PASS, FAIL, BLOCKED, or NOT TESTED with evidence and exact commands. Do not claim release readiness if critical checks are blocked/untested. Do not deploy or alter production resources.
