---
description: Implement a single FitLog Backend task cleanly in strict TypeScript with minimal diffs.
---
Read `AGENTS.md` first.
1. Inspect only files relevant to the current task and outline a 2–4 line plan before multi-file edits.
2. Enforce TypeScript `strict: true` (no `any`, no `.js`).
3. Keep `save_workout` out of MCP and inject `userId` from JWT only.
4. Run build/test checks before finishing and report exact results.
