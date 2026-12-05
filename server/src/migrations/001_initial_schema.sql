-- Schema migration 001: initial foundation tables.
-- All tables use stable integer IDs, foreign keys, and uniqueness constraints.
-- Timestamps are stored as ISO-8601 UTC text and displayed as local time by clients.

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS staff (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'librarian')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Configurable library rules. Values are demo defaults and are illustrative only
-- until library staff confirm real policies. Never a shared default password here.
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  note TEXT
);

CREATE TABLE IF NOT EXISTS titles (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  authors TEXT NOT NULL,
  isbn TEXT,
  subject TEXT,
  publisher TEXT,
  publication_year INTEGER,
  language TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS copies (
  id INTEGER PRIMARY KEY,
  title_id INTEGER NOT NULL REFERENCES titles (id),
  accession_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('available', 'on_loan', 'in_library_use', 'lost', 'withdrawn')) DEFAULT 'available',
  condition TEXT,
  shelf_location TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS acquisitions (
  id INTEGER PRIMARY KEY,
  title_id INTEGER NOT NULL REFERENCES titles (id),
  source TEXT NOT NULL CHECK (source IN ('purchase', 'donation', 'transfer', 'replacement')),
  acquisition_date TEXT NOT NULL,
  supplier_donor TEXT,
  cost REAL,
  recorded_by INTEGER REFERENCES staff (id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY,
  university_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  faculty TEXT,
  programme TEXT,
  year INTEGER,
  contact_phone TEXT,
  contact_email TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS loans (
  id INTEGER PRIMARY KEY,
  copy_id INTEGER NOT NULL REFERENCES copies (id),
  student_id INTEGER NOT NULL REFERENCES students (id),
  staff_id INTEGER REFERENCES staff (id),
  checked_out_at TEXT NOT NULL,
  due_date TEXT NOT NULL,
  returned_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'returned', 'overdue', 'renewed')) DEFAULT 'active',
  renewal_count INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS loan_events (
  id INTEGER PRIMARY KEY,
  loan_id INTEGER NOT NULL REFERENCES loans (id),
  event TEXT NOT NULL,
  occurred_at TEXT NOT NULL DEFAULT (datetime('now')),
  staff_id INTEGER REFERENCES staff (id),
  note TEXT
);

CREATE TABLE IF NOT EXISTS reading_sessions (
  id INTEGER PRIMARY KEY,
  copy_id INTEGER NOT NULL REFERENCES copies (id),
  student_id INTEGER REFERENCES students (id),
  staff_id INTEGER REFERENCES staff (id),
  started_at TEXT NOT NULL,
  returned_to_shelf_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'completed')) DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY,
  checked_in_at TEXT NOT NULL,
  checked_out_at TEXT,
  purpose TEXT NOT NULL CHECK (purpose IN ('borrowing', 'on_site_reading', 'studying', 'other')),
  student_id INTEGER REFERENCES students (id),
  staff_id INTEGER REFERENCES staff (id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id INTEGER PRIMARY KEY,
  staff_id INTEGER REFERENCES staff (id),
  action TEXT NOT NULL,
  target TEXT,
  occurred_at TEXT NOT NULL DEFAULT (datetime('now')),
  detail TEXT
);

CREATE INDEX IF NOT EXISTS idx_copies_title ON copies (title_id);
CREATE INDEX IF NOT EXISTS idx_copies_accession ON copies (accession_number);
CREATE INDEX IF NOT EXISTS idx_loans_copy ON loans (copy_id);
CREATE INDEX IF NOT EXISTS idx_loans_student ON loans (student_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans (status);
CREATE INDEX IF NOT EXISTS idx_visits_student ON visits (student_id);
CREATE INDEX IF NOT EXISTS idx_audit_events_staff ON audit_events (staff_id);
