---
name: ai-agent-guard
description: Enforce RAG, Ollama, Zod validation, and agent safety rules when working on FitLog AI services.
---

Apply these rules whenever editing `src/services/ai/` or AI routes:
1. **Embeddings (`nomic-embed-text`):** Always prefix documents with `search_document:` and queries with `search_query:`.
2. **Local Vector Search:** Compute Cosine Similarity in Node.js memory with a `MIN_SIMILARITY_SCORE` threshold (local MongoDB has no native vector search).
3. **Structured Output & Anti-Hallucination:**
   - Validate all LLM JSON outputs with Zod before returning or saving.
   - For `WorkoutAdapterAgent`, pass existing DB exercises (`id`, `name`, `equipment`) and verify every returned `exerciseId` exists in MongoDB. Never let the LLM invent IDs.
4. **Loop Safety:** Enforce `MAX_STEPS = 8` and repetition detection (block identical tool + args calls).
5. **Testing:** Mock LLM calls in unit tests. In E2E AI evaluation tests, assert structure/thresholds rather than exact string equality.
