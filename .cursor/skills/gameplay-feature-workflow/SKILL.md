---
name: gameplay-feature-workflow
description: Plan and implement a Mayhem DLE gameplay feature while preserving rules, player progression, and saves.
---
1. Inspect the game loop, domain types, transitions, persistence, and UI.
2. Specify player problem, expected behavior, acceptance criteria, non-goals, and edge cases.
3. Identify impacts to saves, scoring, rewards, roster rules, or progression.
4. Separate domain logic from React and Firebase adapters.
5. Implement deterministic TypeScript functions where practical.
6. Test normal, boundary, invalid, repeated, and migration cases.
7. Integrate UI with loading/error/offline states and accessible controls.
8. Verify local fallback and Firebase flow if affected.
9. Report changes, compatibility, tests, and unresolved balance decisions. Never reset player progress or silently alter balance.
