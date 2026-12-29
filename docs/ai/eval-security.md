# Evaluation & Security Rules (FitLog)
- Maintain 20 Eval cases in Git (`pass^3`): 10 normal, 4 edge/conflicting, 3 no-answer-in-DB, 3 Prompt Injection attempts.
- Treat all user inputs, DB text, and MCP tool outputs as untrusted data. Never allow prompt text to override `MAX_STEPS`, tool allow-lists, or `userId`.
- Decision docs (up to 5 pages) require 2 measured comparisons with the hypothesis committed BEFORE measurement, plus a 1-page Threat Model appendix.
