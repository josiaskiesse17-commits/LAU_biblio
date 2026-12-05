# Backlog

Work top to bottom, one step at a time. Keep the backlog to a few meaningful steps. Mark a step complete only after implementation, formatting, relevant checks, and a successful app run.

## 1. Build the local web foundation (complete)
- [x] Set up React, TypeScript, Vite, Node.js, and Express.
- [x] Create the desktop-first navigation shell and visual theme from plan.md.
- [x] Add SQLite setup, migrations, repository boundaries, and fictional seed data.
- [x] Run the web app and API locally on Windows without relying on internet during use.

Verified: `npm run setup` installs both sides; `npm run dev:server` (API on :3001) and `npm run dev:client` (Vite on :5173) start successfully; `/api/health` returns ok; migrations run and fictional seed data loads into `server/data/lau_biblio.db`; production builds (`npm run build` in client and server) succeed.

## 2. Add accounts, roles, and catalogue data (complete)
- [x] Implement first-run admin setup, password hashing, sign-in, lock, and sign-out.
- [x] Enforce Admin, Manager, and Librarian permissions in API routes.
- [x] Add data models and screens for titles, copies, acquisitions, students, settings, and audit events.
- [x] Support purchase and donation intake, multiple copies, and catalogue search.

Verified: `npm run setup` installs both sides; `npm run dev:server` (API on :3001) and `npm run dev:client` (Vite on :5173) start successfully; first-run setup creates admin via `POST /api/setup` (409 if already done); `crypto.scrypt` salted hashes, no plaintext passwords, no default accounts; sign-in/sign-out/lock via httpOnly session cookies; role enforcement on all API routes (admin/manager/librarian); titles, copies, acquisitions, students, settings, audit screens and REST routes; catalogue search by title/author/ISBN/subject/accession/shelf; purchase and donation acquisition sources; multiple copies per title. Migration 002 adds `salt` column to staff; existing database preserved (seedDb is no-op when settings exist). Production builds succeed for both client and server.

## 3. Implement circulation and visits (complete)
- [x] Add checkout, due dates, renewals, returns, overdue status, and configurable demo rules.
- [x] Add on-site reading with correct copy availability changes.
- [x] Add visit check-in/out for borrowing, reading, studying, and other purposes.
- [x] Preserve history and make multi-step updates transactional.

Verified: `npm run setup` installs both sides; `npm run dev:server` (API on :3001) and `npm run dev:client` (Vite on :5173) start successfully; migration 003 adds `scope` column to settings; `crypto.scrypt` salted hashes from step 2 preserved; role enforcement: admin/manager/librarian can check out, renew, return, start/end reading sessions, check in/out visits; librarian cannot update settings (403); manager can update library-rule settings only; admin can update all settings; checkout blocks on unavailable copies, inactive students, and loan limits; returns restore copy availability; overdue loans identified by due date; reading sessions set copy to in_library_use and restore to available on return; visit check-in/out with optional student association; all operations use database transactions; 34/34 API end-to-end tests pass; production builds succeed for both client and server.

## 4. Add dashboard, reports, and data safety (complete)
- [x] Add dashboard counts and recent activity.
- [x] Add inventory, circulation, overdue, and visit reports with filters and CSV export.
- [x] Add local backup/export and restore with confirmation and clear error handling.

Verified: `npm run setup` installs both sides; `npm run dev:server` (API on :3001) and `npm run dev:client` (Vite on :5173) start successfully; dashboard shows titles, available copies, active loans, overdue loans, today's visits, and recent activity from `/api/dashboard`; reports (inventory, circulation, overdue, visits, visits-by-purpose) with date filters at `/api/reports/*`; CSV export for all reports with proper text escaping; backup export at `/api/backup/export` and restore at `/api/backup/restore` (admin only); restore validates SQLite header and required tables before replacing the database; invalid files rejected with 400; librarian cannot access reports (403) or backup (403); manager can access reports but not backup; 30/30 API end-to-end tests pass; production builds succeed for both client and server.

## 5. Prepare the demo and Flutter handoff (in progress)
- [x] Fix first-run setup flow: /setup renders when no staff exists; redirects to /sign-in with clear message when setup already done; loading indicator instead of blank page during auth check; visible errors instead of blank screen.
- [x] Public /api/setup/status endpoint separates setup status from authentication.
- [x] Safe admin password reset: POST /api/setup/reset-password works only when no session is active, resets any staff password with salted crypto.scrypt hash, validates min 8 chars, never reveals hashes, does not delete library data. Reset form added to sign-in page.
- [ ] Polish remaining loading, empty, validation, success, and error states.
- [ ] Confirm fictional seed data and editable demo rules.
- [ ] Document Windows setup, local run instructions, demo walkthrough, and REST API.
- [ ] Build and verify the web prototype; note how a later Flutter client can use the API.

Verified: `npm run setup` installs both sides; `npm run dev:server` (API on :3001) and `npm run dev:client` (Vite on :5173) start successfully; all API end-to-end tests pass across health, sign-in/sign-out, dashboard, catalogue, acquisitions, students, circulation, visits, reports, settings, staff, audit, backup, and password reset routes with correct role enforcement (admin/manager/librarian); production builds succeed for both client and server.

Setup flow fix: `GET /api/setup/status` (public, no auth) returns `{ setupRequired: boolean }`; App.tsx redirects unauthenticated users to /setup when no staff exists, and to /sign-in?setup=done when setup is already complete; AuthContext calls setup status and authMe separately instead of parsing fragile error messages; SignIn shows "Setup is already complete" banner when redirected from /setup; loading indicator replaces blank page during auth state check.

Password reset: `POST /api/setup/reset-password` (public, no session allowed) resets a staff member's password using salted crypto.scrypt hashing; rejects with 403 if a session is active, 400 for short/missing password, 404 for unknown user; response never contains password hashes or salts; library data untouched. Reset form on sign-in page for locked-out admin recovery.