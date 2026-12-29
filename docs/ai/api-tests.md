# API, Swagger & Testing Rules (FitLog)
- Update Swagger JSDoc annotations for every new or modified Express route.
- Use Jest + Supertest with `.env.test` and `--runInBand`; mock LLM/Ollama calls in unit tests.
- Ensure async MongoDB initialization finishes before Supertest requests run.
- Include Health Check endpoint and Rate Limit / token budget middleware on AI routes.
