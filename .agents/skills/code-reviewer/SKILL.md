---
name: code-reviewer
description: Review FitLog changes before commit or PR for TypeScript cleanliness, course requirements, Swagger, tests, and AI safety.
---

When asked to review code or a diff:
1. **Strict TypeScript:** Flag any `any`, plain `.js`/`.jsx` files, or missing DTO/interface types.
2. **Scope & Simplicity:** Flag over-engineering, unrequested libraries, or unrelated edits.
3. **Backend Checks (if applicable):**
   - New/changed routes have Swagger JSDoc annotations.
   - Jest + Supertest tests exist and mock external LLM calls in unit tests.
   - Images are saved locally via Multer (`uploads/`), never in MongoDB or cloud storage.
   - Likes use a unique compound index `[postId, userId]`.
4. **Frontend Checks (if applicable):**
   - All API calls live in `src/services/`.
   - Async views handle loading, error, and empty states.
   - Comments live on their separate screen, not inline in the feed.
5. **Output format:** Bullet list of blockers first, then minor suggestions. No fluff.
