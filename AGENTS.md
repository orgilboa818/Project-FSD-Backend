# AGENTS.md — FitLog Backend

## 1. Product Scope
FitLog is a lean end-to-end AI workout planner — NO social feed (no likes, comments, image uploads, paging, or Google OAuth).
- **2-Screen UI Contract:** "My Workouts" + Exercise Library, and "AI Workout Planner" (constraints form, Agent Trace display, Human-in-the-loop "Confirm & Save").
- **Anti-over-engineering:** Keep code minimal, modular, and strictly tied to the requested task.

## 2. Tech Stack & Conventions
- **TypeScript ONLY (`strict: true`).** No plain `.js` files, avoid `any`.
- Node.js, Express, MongoDB + Mongoose (local MongoDB), Zod, Swagger/OpenAPI, Jest + Supertest.
- Ollama (`qwen2.5` for ReAct agents, `nomic-embed-text` for embeddings) behind a unified **LLM Provider Interface** swappable via `.env`.
- Production readiness: Health Check endpoint, Rate Limit / token budget, and full Tracing (`traceId`, steps, latency, tokens, cost).

## 3. Scoped Rules (Read Before Editing)
- AI, RAG & MCP work → read `docs/ai/rag-indexing.md` and `docs/ai/react-mcp.md`.
- Routes, Swagger & Tests → read `docs/ai/api-tests.md`.
- Evaluations & Security → read `docs/ai/eval-security.md`.

## 4. Workflow & Token Optimization
1. Plan briefly (2–4 lines) before multi-file edits.
2. Skip ignored/generated files (`node_modules/`, `dist/`, `coverage/`, lockfiles).
3. Make minimal diffs — do not refactor unrelated code.
4. Run relevant build/test commands before finishing and report exact results.
