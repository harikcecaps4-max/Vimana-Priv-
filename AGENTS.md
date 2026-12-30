# Instructions for coding assistants

Read README.md, AI_CONTEXT.md, docs/PROGRESS.md and the relevant design documents. Inspect existing files. If instructions conflict, explain the conflict and ask for clarification.

- Keep answers short and token-efficient. Work one task at a time. No timelines or deadlines.
- Estimate cost before heavy work and confirm it is worth doing.
- Plan substantial changes before editing. Stay within the requested scope.
- Name the model for each task: `Gemini 3.8 Flash`, `Gemini 4 Argon`, `Claude Sonnet 5.5` or `Claude Opus 5.5`.
- Preserve existing conventions and unrelated work. Ask before overwriting existing files, changing the stack or adding dependencies.
- Database is Neon Postgres. You have no database access; never ask for credentials. Keep secrets and personal/medical data out of Git and examples.
- Enforce salted password hashes, document file hashes (`sha256`), database constraints and asset management rules (operators, aircraft, documents).
- Do not invent facts or results. Mark unknowns `Open`.
- Do not force-push or perform destructive operations.
- Run relevant checks when available. Report changed files, results and anything untested.
- Propose updates to decisions and progress when the work changes them.

Project-specific checks: Open (no code, lint, test or build commands configured yet).
