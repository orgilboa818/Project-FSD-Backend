---
description: Read-only Code Review of git diff against FitLog architecture, MCP boundaries, RAG, and security rules.
---
Review the diff without making edits:
- Strict TypeScript (no `any`, no `.js`).
- MCP boundary (`save_workout` stays internal, `userId` from JWT only, Alternatives Agent read-only).
- RAG (no chunking, no LLM on indexing, deterministic taxonomy, `search_document:` / `search_query:`).
- ReAct safety (`MAX_STEPS = 8`, duplicate call blocking, Prompt Injection defense, Tracing).
- Swagger & Jest tests (mocked LLM).
Report blockers first, then minor suggestions.
