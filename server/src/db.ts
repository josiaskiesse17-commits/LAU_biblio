import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import initSqlJs from 'sql.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'lau_biblio.db');
const MIGRATIONS_DIR = path.resolve(__dirname, 'migrations');

type SqlJs = Awaited<ReturnType<typeof initSqlJs>>;

let sql: SqlJs | null = null;
let db: InstanceType<SqlJs['Database']> | null = null;

/** Returns the open database, initializing it on first use. */
export async function getDb(): Promise<InstanceType<SqlJs['Database']>> {
  if (!db) {
    await setupDb();
  }
  return db!;
}

/** Saves the in-memory database to the local SQLite file. */
export function saveDb(): void {
  if (!db) return;
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

/** Replaces the in-memory database with one from a buffer and saves to file.
 *  Used for backup restore. Validates that the buffer is a SQLite database. */
export function replaceDb(buffer: Buffer): void {
  if (!sql) {
    throw new Error('Database not initialized');
  }
  const { Database } = sql;
  // Validate SQLite header: "SQLite format 3\000"
  const header = buffer.subarray(0, 16);
  const expected = Buffer.from('SQLite format 3\x00');
  if (!header.equals(expected)) {
    throw new Error('Invalid SQLite database file');
  }
  const newDb = new Database(buffer);
  newDb.exec('PRAGMA foreign_keys = ON;');
  // Quick validation: ensure key tables exist
  const tableStmt = newDb.prepare("SELECT name FROM sqlite_master WHERE type='table'");
  const tableNames: string[] = [];
  while (tableStmt.step()) {
    const row = tableStmt.get() as unknown as unknown[];
    tableNames.push(String(row[0]));
  }
  tableStmt.free();
  const required = ['staff', 'titles', 'copies', 'loans', 'students', 'visits', 'settings'];
  const missing = required.filter((t) => !tableNames.includes(t));
  if (missing.length > 0) {
    throw new Error(`Backup is missing required tables: ${missing.join(', ')}`);
  }
  db?.close();
  db = newDb;
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

/** Closes the database connection. */
export function closeDb(): void {
  try {
    db?.close();
  } catch {
    /* noop */
  }
  db = null;
  sql = null;
}

/** Runs a parameterized SELECT and returns rows as arrays of column values. */
export function select(
  d: InstanceType<SqlJs['Database']>,
  sql: string,
  params: unknown[] = [],
): unknown[][] {
  const stmt = d.prepare(sql);
  if (params.length) {
    stmt.bind(params);
  }
  const rows: unknown[][] = [];
  while (stmt.step()) {
    rows.push(stmt.get() as unknown as unknown[]);
  }
  stmt.free();
  return rows;
}

/** Runs a parameterized statement (INSERT/UPDATE/DELETE) and returns its last insert row id. */
export function run(
  d: InstanceType<SqlJs['Database']>,
  sql: string,
  params: unknown[] = [],
): number {
  const stmt = d.prepare(sql);
  if (params.length) {
    stmt.bind(params);
  }
  stmt.run();
  stmt.free();
  return Number(select(d, 'SELECT last_insert_rowid()')[0][0] ?? 0);
}

/** Opens/creates the local SQLite file, runs pending migrations, and persists. */
export async function setupDb(): Promise<void> {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  sql = await initSqlJs({
    locateFile: (file: string) =>
      path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', file),
  });

  const { Database } = sql;
  const existing = fs.existsSync(DB_PATH);
  db = new Database(existing ? fs.readFileSync(DB_PATH) : undefined);

  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))",
  );

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => /^\d+_.*\.sql$/.test(f))
    .sort();

  const applied = new Set(
    select(db, 'SELECT version FROM schema_migrations').map((row) => Number(row[0])),
  );

  for (const file of files) {
    const version = Number(file.split('_', 1)[0]);
    if (applied.has(version)) {
      continue;
    }
    const sqlText = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    db.exec(sqlText);
    const insert = db.prepare('INSERT INTO schema_migrations (version) VALUES (?)');
    insert.bind(version);
    insert.run();
    insert.free();
  }

  saveDb();
}

/** Seeds fictional illustrative data when the database is empty. All data is fictional. */
export async function seedDb(): Promise<void> {
  const d = await getDb();
  const count = Number(select(d, 'SELECT COUNT(*) FROM settings')[0][0] ?? 0);
  if (count > 0) {
    return;
  }

  const settingSql =
    'INSERT INTO settings (key, value, note) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, note = excluded.note';
  const setting = (key: string, value: string, note: string) => {
    run(d, settingSql, [key, value, note]);
  };

  d.exec('BEGIN');
  try {
    // Configurable library rules — demo defaults, illustrative only.
    setting(
      'loan_period_days',
      '14',
      'Demo default: 14-day loan period. Illustrative until library staff confirm real rules.',
    );
    setting('max_active_loans', '3', 'Demo default: maximum 3 active loans per student.');
    setting('max_renewals', '1', 'Demo default: one renewal if the item is not reserved.');
    setting('overdue_fine_enabled', '0', 'Demo default: no automatic fine.');

    // Fictional titles and copies (sample data only, not real library records).
    const titleSql =
      'INSERT INTO titles (title, authors, isbn, subject, publisher, publication_year, language, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    const copySql =
      'INSERT INTO copies (title_id, accession_number, status, condition, shelf_location) VALUES (?, ?, ?, ?, ?)';
    const acqSql =
      'INSERT INTO acquisitions (title_id, source, acquisition_date, supplier_donor, cost) VALUES (?, ?, ?, ?, ?)';
    const studentSql =
      'INSERT INTO students (university_id, full_name, faculty, programme, year, contact_phone, contact_email, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';

    const t1 = run(d, titleSql, [
      'Introduction to University Research',
      'Dr. Aria Morgan',
      '978-1-23456-789-0',
      'Study Skills',
      'Academic Press',
      2022,
      'English',
      'Fictional sample title.',
    ]);
    run(d, copySql, [t1, 'ACC-2023-0001', 'available', 'good', 'A-12']);
    run(d, copySql, [t1, 'ACC-2023-0002', 'available', 'good', 'A-12']);
    run(d, acqSql, [t1, 'purchase', '2023-02-10', 'Library Supplies Co', 45]);

    const t2 = run(d, titleSql, [
      'The Coastal Engineers Handbook',
      'R. Tanaka, L. Okafor',
      '978-0-98765-432-1',
      'Engineering',
      'Tech Books',
      2021,
      'English',
      'Fictional sample title.',
    ]);
    run(d, copySql, [t2, 'ACC-2023-0104', 'available', 'good', 'E-03']);
    run(d, acqSql, [t2, 'donation', '2023-05-01', 'Engineering Department', null]);

    const t3 = run(d, titleSql, [
      'Fictional Biology Field Guide',
      'S. Bellweather',
      null,
      'Biology',
      'Field Press',
      2024,
      'English',
      'Fictional sample title.',
    ]);
    run(d, copySql, [t3, 'ACC-2024-0021', 'available', 'good', 'B-07']);
    run(d, copySql, [t3, 'ACC-2024-0022', 'lost', 'poor', 'B-07']);
    run(d, acqSql, [t3, 'purchase', '2024-01-15', 'Library Supplies Co', 32.5]);

    run(d, studentSql, [
      'S001',
      'Jordan Reyes',
      'Science',
      'Biology',
      2,
      '555-0101',
      'j.reyes@example.invalid',
      1,
    ]);
    run(d, studentSql, [
      'S002',
      'Casey Morgan',
      'Engineering',
      'Civil Engineering',
      3,
      '555-0102',
      'c.morgan@example.invalid',
      1,
    ]);
    run(d, studentSql, ['S003', 'Robin Vale', 'Arts', 'History', 1, null, null, 0]);

    d.exec('COMMIT');
  } catch (err) {
    d.exec('ROLLBACK');
    throw err;
  }

  saveDb();
}
