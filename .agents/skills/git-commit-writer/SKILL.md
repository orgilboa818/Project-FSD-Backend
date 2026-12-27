---
name: git-commit-writer
description: Write concise Conventional Commit messages and short PR descriptions based on git diff.
---

When asked for a commit message or PR description:
1. Inspect only `git status` and `git diff --staged` (or `git diff`).
2. Use Conventional Commits: `feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`.
3. Keep the subject line under 72 characters.
4. For PR descriptions, output 3 short sections: **What changed**, **How to test**, and **Checklist** (TS build passes, tests pass, Swagger updated if backend).
