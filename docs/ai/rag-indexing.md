# RAG & Indexing Rules (FitLog)
- **Data Model:** `Exercise` (seeded 30–50 approved exercises: `muscleGroup`, `equipment`, `difficulty`) and `Workout` (references `exerciseId`, sets/reps/times, metadata, `embedding`).
- **Document-level indexing (NO chunking):** Embed the entire workout document together.
- **Deterministic `sourceText`:** On create/update/seed, compose `search_document:` from a fixed template (title, description, exercise names, muscle groups, and fixed muscle-to-body-region Taxonomy, e.g., `quadriceps -> legs, lower body`). NO LLM calls during indexing.
- **Retrieval (`nomic-embed-text`):** Summarize user request into a short `search_query:` string; keep hard constraints (`equipment`, `difficulty`) as MongoDB pre-filters.
- Compute Cosine Similarity in Node.js memory after pre-filtering with `MIN_SIMILARITY_SCORE` and Top-K 3–5 (NO reranking).
