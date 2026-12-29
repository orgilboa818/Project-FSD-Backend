---
description: Write Jest/Supertest unit tests and pass^3 AI Evaluation cases for FitLog Backend.
---
Read `docs/ai/api-tests.md` and `docs/ai/eval-security.md`.
Write sequential Jest + Supertest tests (`.env.test`, `--runInBand`) with mocked LLM calls for unit tests.
For Evals, assert behavior, Zod schema validity, DB `exerciseId` existence, and thresholds rather than exact string equality.
