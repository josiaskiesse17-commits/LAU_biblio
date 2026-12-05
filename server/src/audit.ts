import initSqlJs from 'sql.js';

type SqlJs = Awaited<ReturnType<typeof initSqlJs>>;

/** Writes an audit event. `d` must be an open sql.js Database (same connection/transaction). */
export function audit(
  d: InstanceType<SqlJs['Database']>,
  staffId: number | null,
  action: string,
  target: string | null,
  detail: string | null,
): void {
  const stmt = d.prepare(
    'INSERT INTO audit_events (staff_id, action, target, detail) VALUES (?, ?, ?, ?)',
  );
  stmt.bind([staffId ?? null, action, target ?? null, detail ?? null]);
  stmt.run();
  stmt.free();
}
