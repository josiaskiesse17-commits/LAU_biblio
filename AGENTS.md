# AGENTS.md

## Project authority

- Read plan.md before changing the product. It is the source of truth for scope, behavior, roles, architecture, and visual direction.
- Read backlog.md and complete its steps in order, one at a time. Keep the backlog to a few meaningful, checkable steps.
- If implementation notes or backlog items conflict with plan.md, follow plan.md and update the conflicting material.
- Do not invent university-specific policies. Keep demo defaults editable and label them as illustrative until library staff confirm real rules.

## Working rules

- Build the first version as a React/TypeScript web app with a Node.js/Express API and local SQLite database.
- Core workflows must work offline after setup; do not add cloud dependencies to the MVP.
- Keep UI, API routes, domain rules, and database access separated.
- Enforce all role permissions in the backend API. Hiding a control in the UI is not sufficient authorization.
- Never store plaintext passwords or ship a shared default password. Create the initial admin through first-run setup.
- Preserve borrowing, reading, visit, and audit history. Use database transactions for multi-step state changes.
- Use fictional sample data only. Do not use real student information in the demo.
- Keep the API usable by a future Flutter client.
- Make focused changes for the current backlog step. Avoid unrelated refactors and dependencies.
- Do not add features outside plan.md without updating the plan first.
- Keep staff workflows keyboard-friendly and errors understandable.
- Do not claim a feature works unless it has been implemented and verified.

## Completion checks

Before marking a backlog step complete:
- Format changed files.
- Run relevant automated checks and confirm the app starts.
- Check permissions and offline behavior for affected workflows.
- Update backlog.md with completed items and remaining limitations.
- Report what changed, what was checked, and what remains.