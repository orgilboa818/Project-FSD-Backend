# ReAct Agents & MCP Boundary Rules (FitLog)
- **Primary Agent (Workout Planner):** ReAct loop with `MAX_STEPS = 8`, duplicate tool+args blocking in code, and recovery rules in System Prompt (broaden query on 0 results; transparent fallback to model knowledge constrained to approved exercises if still empty).
- **Standalone MCP Server (3 tools ONLY):**
  1. `search_workouts(query, equipment?, difficulty?)`
  2. `list_exercises(muscleGroup?, equipment?, difficulty?)` (supports body-region taxonomy)
  3. `validate_workout_plan(exercises, maxDurationMin, availableEquipment)` (deterministic check of duration, equipment, DB `exerciseId`, and muscle group order/dependencies; returns exact errors for self-correction)
- **Internal Write Tool (Human-in-the-loop):** `save_workout(plan)` stays in the internal Backend (NOT in MCP), runs ONLY after explicit user confirmation in UI, and reads `userId` strictly from JWT.
- **Secondary Agent (Alternatives Agent):** Triggered on conflicting constraints, missing equipment, or validation failure. Minimal privilege: read-only `list_exercises` only (NO DB write access).
- **Tracing:** Emit `traceId`, step index, tool/args, latency, tokens, and estimated cost on every run.
