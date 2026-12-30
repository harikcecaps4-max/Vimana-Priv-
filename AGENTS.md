# Instructions for coding assistants

VimanaOne: compare and request private jet, helicopter and
air ambulance flights in India. Student project, sample data.

## Read first
README.md, AI_CONTEXT.md, docs/PROGRESS.md, then the relevant
docs. docs/REQUIREMENTS.md is the source of truth.
If instructions conflict, ask.

## Working rules
- One task at a time. No timelines or deadlines.
- Short, token-efficient answers.
- Before heavy work, estimate cost and check it is worth it.
- Plan substantial changes first and stay within scope.
- Ask before changing the stack or adding dependencies.
- Preserve unrelated work.
- Do not invent facts or results. Mark unknowns Open.

## Data and security
- Database is Neon Postgres.
- Salted password hashes, document file hashes and database
  constraints.
- Include asset management.
- Validate input and permissions on the server.
- Never ask for database credentials; the owner shares files.
- No secrets or personal data in code or commits.
- No force-push or destructive operations.

## Reporting
List changed files, checks run and anything untested.
Update DECISIONS.md and PROGRESS.md when needed.

Project-specific checks: Open (no code, lint, test or build commands configured yet).
