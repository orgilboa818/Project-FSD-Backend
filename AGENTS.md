# AGENTS.md — FitLog Backend (`Project-FSD-Backend`)

## 1. Project Purpose & Scope
REST API & AI backend for **FitLog** — a minimal workout-sharing social platform (2-person student project).
- **Separated entities:** `Post` (social text/image + optional `workoutId` link), `Workout` (structured plan with `Exercise` ID references), `Exercise` (seeded exercise library + optional custom user exercises), `Comment`, `Like`.
- **No chat interface:** AI works via semantic search (RAG) and structured form/Modal actions (generate/adapt workout).
- **Anti-over-engineering rule:** Keep solutions minimal, modular, and strictly tied to the requested task. Do not add unrequested libraries or abstractions.

## 2. Tech Stack (STRICT)
- **Language:** TypeScript ONLY (`strict: true`). Never generate plain `.js` files. Avoid `any`.
- **Server & DB:** Node.js, Express, MongoDB + Mongoose (local MongoDB), Multer (local disk image uploads only).
- **AI / Local Models:** Ollama via an isolated provider interface (`qwen2.5` for agents/tool calling, `nomic-embed-text` for embeddings).
- **Validation, Testing & Docs:** Zod (for structured LLM output validation), Jest + Supertest (`.env.test`), Swagger/OpenAPI (`swagger-ui-express` + `swagger-jsdoc`).
- **Deployment:** College Linux server, `NODE_ENV=production`, PM2, HTTPS.

## 3. Folder Structure & Responsibilities
- `src/config/`: Async DB init, Swagger config, environment loading.
- `src/models/`:
  - `User.ts`, `Comment.ts`, `Like.ts` (unique compound index `[postId, userId]`).
  - `Exercise.ts`: `name` (unique), `muscleGroup`, `equipment[]`, `imagePath?` (local disk path), `isCustom?`, `createdBy?`.
  - `Workout.ts`: `title`, `authorId`, `equipment[]`, `difficulty`, `daysPerWeek`, `exercises: [{ exerciseId, sets, reps }]`, `embedding: number[]`, `embeddingModel`.
  - `Post.ts`: `title`, `content`, `imagePath?`, `authorId`, `workoutId?` (optional ref to `Workout`), `likesCount`, `commentsCount`.
- `src/controllers/`: Thin HTTP handlers only (parse request, call service, return response).
- `src/routes/`: Express routers with Swagger JSDoc annotations (`/api/auth`, `/api/posts`, `/api/workouts`, `/api/exercises`, `/api/comments`, `/api/ai`).
- `src/middlewares/`: JWT auth (`req.user`), Multer disk upload (`uploads/` and `uploads/exercises/`).
- `src/services/ai/`:
  - `llm.client.ts`: Isolated Ollama/LLM wrapper (swappable via `.env`).
  - `embedding.service.ts`: Vector generation (`search_document:` for indexing, `search_query:` for querying with `nomic-embed-text`) + in-memory Cosine Similarity.
  - `tools.ts`: Typed tool functions for agents (`searchWorkoutsByVector`, `listExercises`, `getWorkoutDetails`, `adaptWorkout`).
  - `communitySearch.agent.ts`: RAG search + citations, enforces `MIN_SIMILARITY_SCORE`.
  - `workoutAdapter.agent.ts`: Generates/adapts structured JSON workouts validated by Zod.
  - `orchestrator.ts`: Routes intent between agents.
- `src/scripts/`: One-time idempotent `seed.ts` (upsert) for exercises & sample workouts.
- `src/tests/`: Jest unit/integration tests and AI E2E evaluation tests.

## 4. Non-Negotiable Course & Domain Rules
- **Images:** Save uploaded and seeded images to local disk (`uploads/`) via Multer and `express.static('uploads')` — NEVER store images in MongoDB or cloud storage.
- **Auth:** Username/password + Google OAuth (`google-auth-library`) + JWT Access & Refresh token rotation + Logout.
- **RAG:** Local MongoDB does NOT support native vector search on Linux. Compute Cosine Similarity in Node.js memory over `Workout` records using a `MIN_SIMILARITY_SCORE` threshold.
- **Exercise ID Safety (No Hallucinations):** Pass existing DB exercises (`id`, `name`, `equipment`) to `workoutAdapter.agent.ts`. Validate all returned `exerciseId` values against MongoDB before saving. Never let the LLM invent exercise IDs or auto-create DB exercises.
- **Agent Safety & Limits:** Enforce `MAX_STEPS = 8` and repetition detection (prevent identical tool+args loops). Treat all LLM outputs and tool results as untrusted data.
- **Swagger & Tests:** Every new/modified route must update Swagger annotations and include Jest unit tests (mock LLM calls in unit tests). E2E AI tests must assert behavior/thresholds (not exact string equality).

## 5. Workflow & Token Optimization
1. **Plan first:** For multi-file tasks, inspect only relevant files and state a brief plan before editing.
2. **Skip ignored paths:** Never read `node_modules/`, `dist/`, `uploads/`, or lockfiles.
3. **Minimal diffs:** Edit only what is required for the current task.
4. **Verify before finishing:** Run `npm run build` / `npm test` when available and report exact failures or anything you could not run.

## 6. Commands
- Dev server: `npm run dev`
- Type check / Build: `npm run build`
- Tests: `npm test` (loads `.env.test`)
- Seed DB: `npm run seed`
