# CLAUDE.md

## Project instructions

- Start by reading AGENTS.md, plan.md, and backlog.md.
- plan.md is the product source of truth. backlog.md is the short ordered implementation checklist. Keep them aligned.
- Work on the next unfinished backlog step only. Do not expand scope or make unrelated refactors.
- If instructions conflict, follow this order: direct user request, AGENTS.md, plan.md, then backlog.md.

## Product constraints

- The first version is a React/TypeScript web app with a Node.js/Express REST API and local SQLite database.
- Core workflows must work offline after setup, without cloud services.
- Keep domain logic independent of React screens and persistence details.
- Enforce Admin, Manager, and Librarian permissions in the API layer.
- Store password hashes only; create the first admin during first-run setup; never include a default shared password.
- Preserve circulation and visit history, use transactional database updates, and seed fictional demo records only.
- Treat loan periods, renewal limits, and borrowing limits as editable demo defaults, not universal library standards.
- Keep the API suitable for a future Flutter client.
- Follow the workflows and visual direction in plan.md.

## Agent workflow

- Inspect the existing project before editing and preserve conventions that do not conflict with the plan.
- Implement the selected backlog step in small, reviewable changes.
- Format changed code and run relevant checks before claiming completion.
- Update the backlog only after the corresponding work is complete and checked.
- In the final response, summarize changes, checks, and remaining work without overstating verification.