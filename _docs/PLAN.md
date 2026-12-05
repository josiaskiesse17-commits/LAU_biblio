# University Library Management App — MVP Plan

## Product goal

Build a usable web prototype of a university library system. It should demonstrate the full workflow: book intake and cataloguing, student records, borrowing and returns, on-site reading, and visitor check-in for studying or other purposes.

This first version is a demonstration prototype for feedback from the library. Use fictional sample records. Make library rules configurable and label initial values as demo defaults until staff confirm their policies.

## Technology and operation

- Frontend: React, TypeScript, and Vite.
- Backend: Node.js with Express and a REST API.
- Database: SQLite, stored locally on the Windows PC.
- Run the app locally in a browser on the same PC. Core workflows must work without internet after setup.
- Keep the backend API and business rules independent of the web screens. A later Flutter app should be able to use the same API.
- Do not require cloud services or online authentication for the MVP.
- Include local database backup/export and restore before using real library records.
- Phone support is a later phase; make the web interface usable at different window sizes, but prioritize desktop.
- Interface languages: English (default) and French, with a language switcher and saved preference.
- Themes: light and dark, with a theme switcher and saved preference.

## Roles and access

Every staff member has a separate username and password.

- **Admin:** full access, including staff accounts, roles, settings, data management, and all library workflows.
- **Manager:** all librarian capabilities plus reports and library-rule management. Cannot manage admin accounts or system-wide data controls.
- **Librarian:** day-to-day catalogue, student, circulation, and visitor workflows. Cannot manage staff roles or global settings.

Enforce permissions in the backend API, not only by hiding web controls. First-run setup must create the initial admin account. Never use a shared or hard-coded default password. Store password hashes only; never store plaintext passwords.

## Core workflows

### 1. Sign-in and staff accounts

- Sign in with username and password.
- Admin can create, edit, deactivate, and assign staff accounts.
- Show the signed-in user's name and role; provide lock and sign-out actions.
- Record important actions in a basic audit log: who did what and when.

### 2. Book intake and catalogue

- Record each acquisition as a purchase or donation; allow other sources such as transfer or replacement.
- Capture title, authors, ISBN when available, subject/category, publisher, publication year, language, and notes.
- Record acquisition date, source/type, supplier or donor when known, and optional purchase cost.
- A title can have multiple physical copies. Each copy needs its own unique accession/barcode number, status, and shelf location.
- Allow genuinely unavailable metadata to be left blank, while requiring enough information to identify each title and copy.
- Track copy condition and status: available, on loan, in-library use, lost, or withdrawn.

### 3. Catalogue search

- Search by title, author, ISBN, accession/barcode number, subject, and shelf location.
- Show title details and each copy's status and location.
- Include clear empty, no-results, loading, and validation states.

### 4. Students and borrowers

- Create and edit student records with university ID, full name, faculty/department, programme/year, optional contact details, and active/inactive status.
- University ID must be unique.
- Show a student's active loans and borrowing history.
- Collect only information needed for library operations.

### 5. Borrow, renew, return

- Find an active student and an available copy to start a loan.
- Show the due date before confirming checkout; record the staff member and timestamps.
- Renew eligible loans while keeping the renewal history.
- Return a copy and make it available again unless another status applies.
- Block checkout for inactive students, unavailable copies, or students over the configured loan limit; explain why.
- Make loan period, maximum active loans, and renewal rules configurable.
- **Demo defaults:** 14-day loan period, maximum 3 active loans per student, one renewal if the item is not reserved, no automatic fine. These are illustrative, not universal library rules.
- Show overdue loans clearly. Do not delete or overwrite circulation history.

### 6. On-site reading

- Record a copy used inside the library without creating an external loan.
- Optionally associate the reader with a student and record start and return-to-shelf times.
- While in use, the copy is unavailable for external checkout. When returned to the shelf, restore its eligible status.
- Keep on-site reading distinct from borrowing.

### 7. Visitor and study check-in

- Record visit time in, time out when known, and purpose: borrowing, on-site reading, studying, or other.
- Associate the visit with a student where appropriate; allow other visitors where library policy permits.
- Do not make visit logging a prerequisite for borrowing. Staff may record both through one flow.
- Keep check-in quick for the service desk. Seat reservations and occupancy sensors are outside this MVP.

### 8. Dashboard and reports

- Dashboard counts: titles, available copies, active loans, overdue loans, and today's visits.
- Recent activity for loans, returns, acquisitions, and visits.
- Reports: inventory by status/category, active and overdue loans, circulation over a selected period, and visits by purpose/day.
- Include date filters and CSV export.

## Screens and visual direction

Use a calm, practical service-desk design: light neutral background, deep navy or forest-green navigation, restrained accent color, high-contrast text, and clear status labels. Never communicate status with color alone. Favor readable typography, generous spacing, simple tables, and obvious primary actions. Avoid dense controls and decorative dashboards.

A light theme and a dark theme are both supported, with a theme switcher and saved preference. Text and controls must remain readable in both themes.

Interface languages: English (default) and French, with a language switcher and saved preference. All app interface text (forms, buttons, navigation, validation and error messages, status labels, reports, sign-in, setup) is translated. User-entered book and student data is not translated.

Main navigation:
- Dashboard
- Catalogue
- Acquisitions
- Students
- Circulation
- Visits
- Reports
- Settings

Only show sections the signed-in role can access. The top bar should show the current section, useful search, staff identity, lock, and sign-out. Use consistent page headers, inline validation, and confirmation for destructive actions. Checkout, return, and visitor check-in should be short and keyboard-friendly.

## Data and reliability

- Use relational SQLite tables for staff, titles, copies, acquisitions, students, loans, loan events, reading sessions, visits, settings, and audit events.
- Use stable IDs, foreign keys, uniqueness constraints, and database transactions for multi-step actions.
- Store timestamps consistently and display local time.
- Preserve circulation and visit history. Archive records rather than deleting records needed for history.
- Include fictional sample records covering purchases, donations, multiple copies, loans, overdue books, on-site reading, and study visits.
- Provide backup/export and restore with confirmation and clear error handling.
- Keep backend routes, validation, permissions, and business rules separate from React components.

## MVP acceptance criteria

- The app runs on Windows in a local browser and core workflows work without internet after setup.
- First-run admin creation and separate staff sign-ins work; backend role permissions are enforced.
- Staff can register purchases and donations, catalogue copies, search, add students, check out and return books, record on-site reading, and log study visits.
- Availability changes correctly across checkout, return, and on-site reading.
- Dashboard and reports reflect saved SQLite data; CSV export works.
- Authorized roles can change demo defaults.
- Sample records are fictional, and demo policies are not presented as confirmed university policy.
- The REST API is documented sufficiently for a future Flutter client to use.