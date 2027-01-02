# FitLog System Plan — Updated Summary for the Project Partner

This document updates and aligns the new requirements and architecture for FitLog (a two-student project), following the transition from a social full-stack project to an end-to-end AI engineering system.

## 1. Product Scope and Strategic Pivot

Instead of building a complete social network (a "mini-Hevy"), we are moving to a focused, AI-powered intelligent workout planner, with the primary emphasis on engineering decisions, evaluation (Eval), security, MCP, and observability.

**Out of scope:** A social feed with paginated scrolling, likes, a separate comments screen, uploading images to disk, Google/Facebook OAuth, and the A2A protocol (required only for groups of 3–4 students).

**Minimal UI (two main screens):** Visual design is not assessed, so a simple, clean interface is sufficient:

1. **My Workouts + Exercise Library:** View saved workouts and the existing exercise library in the database.
2. **AI Workout Planner:** A form for entering a request and constraints, a display of the agent's execution steps (trace), and an "Approve and Save" button (human-in-the-loop).

## 2. Data Model, Indexing, and RAG (MongoDB + Mongoose)

- **Exercise collection:** An approved library of 30–50 exercises loaded through a one-time seed, including `muscleGroup`, `equipment`, and `difficulty`.
- **Workout collection:** Structured workouts linked by `exerciseId`, including `sets`, `reps`/`durationSec`, `restPeriodSec`, metadata, `sourceText`, `embedding`, and `isPublished`.
- **Document-level indexing:** Do not split documents into chunks, so the exercise list remains connected to the workout metadata (difficulty, equipment, and total duration).
- **Deterministic enrichment of `sourceText` during indexing:** Whenever a workout is created, updated, or seeded, the indexed text (prefixed with `search_document:`) is built using a fixed template containing the title, description, exercise names, muscle groups, and a fixed taxonomy mapping specific muscles to general body areas (for example, quadriceps → "legs, lower body"). No unnecessary LLM calls during indexing.

### Retrieval and Search (`nomic-embed-text`)

- At search time, condense the user's request into a short search phrase (prefixed with `search_query:`), while keeping hard constraints (equipment and difficulty) as separate filters.
- **Pre-filtering + in-memory cosine similarity:** First filter in MongoDB by hard constraints, then calculate cosine similarity in Node.js with a minimum similarity threshold (`MIN_SIMILARITY_SCORE`) and a top-K of 3–5 results. No reranking at this stage, to save time and tokens.

## 3. Agent Architecture, Tools, and MCP Boundaries

To implement a genuine agent loop rather than a rigid workflow, the primary agent operates in a ReAct loop (Reason → Act → Observe), with a hard step limit enforced in code (`MAX_STEPS = 8`) and prevention of repeated calls to the same tool with identical arguments. The system prompt defines recovery rules: broaden the query when zero results are returned, and transparently fall back to model knowledge and the exercise library if no match is found.

### Primary Agent — Workout Planner (ReAct Agent)

Uses three tools through an independent, authenticated MCP server:

1. `search_workouts(query, equipment?, difficulty?)` — retrieves base workouts using RAG.
2. `list_exercises(muscleGroup?, equipment?, difficulty?)` — retrieves approved exercises, including support for body-area mapping.
3. `validate_workout_plan(exercises, maxDurationMin, availableEquipment)` — a deterministic validation tool that checks total duration, equipment, the existence of `exerciseId` in the database, and dependencies/order between muscle groups. It returns precise errors so the agent can correct itself.

**Internal write tool requiring user approval:** `save_workout(plan)` remains in the internal backend. It is triggered only after explicit user approval in the UI and obtains the `userId` from the JWT in code only (never from the model).

### Secondary Agent — Alternatives Agent

Activated when constraints conflict, equipment is unavailable, or validation fails. It operates in a loop with minimal permissions (read-only access to `list_exercises`, no database write access) to find suitable alternative exercises.

### External MCP Verification

The MCP server must also work with an external client (for example, MCP Inspector). The submission must include the output of `tools/list` and `tools/call` in Git, including the commands used.

## 4. Infrastructure, Production, Security, and Evaluation

**Stack and models:** Node.js + Express + TypeScript (strict mode), Swagger documentation, and Jest + Supertest tests (with a mocked model). Use Ollama (`qwen2.5`, `nomic-embed-text`) behind a unified LLM provider interface that allows switching to a cloud model through `.env` alone.

**Production and monitoring:** Deployment to the college's VM, a health check for each service, searchable logs, rate limiting / token budget, and one trace per request that spans all services and shows `traceId`, steps, timing, tokens, and cost.

### Security

- User authentication and authentication with the MCP server.
- User identity (`userId`) and permissions are determined only in code.
- Protection against prompt injection (from documents, tools, or agents).
- A one-page threat model (appendix to the engineering decisions document): three relevant threats, a defense for each, and a test proving the defense works.

### Engineering Decisions Document (Up to 5 Pages)

An architecture diagram and five decisions (autonomy, information retrieval/RAG, system/MCP boundaries, model selection, and deployment), including alternatives considered, the trade-offs of each choice, and what would cause us to change it.

### Evaluation Dataset

- 20 cases stored in Git and runnable with a single command: 10 normal cases, 4 edge or conflicting cases, 3 cases with no answer in the database, and 3 prompt-injection attempts.
- Run each case three times and report success rate, consistency (`pass^3`), retrieval quality, time, and cost.
- Two of the five decisions in the engineering decisions document must be supported by a measured comparison between two implemented alternatives: a hypothesis recorded in a commit before measurement, a results table, one interesting failure with its trace, and a conclusion.

**Submission deliverables and video:** A clear README, a video of up to five minutes showing a complete scenario and its trace, and MCP Inspector output in the repository.

## 5. Division of Work (Two Independent Tracks)

After finalizing the shared TypeScript contracts and stubs on the first day:

| Area | Developer A | Developer B |
| --- | --- | --- |
| Primary responsibility | Data, RAG, and MCP server | ReAct agents, tracing, and security |
| Main deliverables | Exercise and Workout schemas, seed, indexing and semantic search (`nomic-embed-text`), authenticated MCP server and MCP Inspector output | ReAct loops (planner and alternatives agent), `save_workout` tool with user approval, tracing and rate limiting, and prompt-injection protection |
