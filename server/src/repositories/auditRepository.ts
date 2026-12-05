import { getDb, select } from '../db.js';

export interface AuditEvent {
  id: number;
  staff_id: number | null;
  staff_username: string | null;
  action: string;
  target: string | null;
  occurred_at: string;
  detail: string | null;
}

export const auditRepository = {
  async findAll(limit = 100): Promise<AuditEvent[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT ae.id, ae.staff_id, s.username, ae.action, ae.target, ae.occurred_at, ae.detail
       FROM audit_events ae
       LEFT JOIN staff s ON ae.staff_id = s.id
       ORDER BY ae.occurred_at DESC
       LIMIT ?`,
      [limit],
    ).map((row) => ({
      id: Number(row[0]),
      staff_id: (row[1] as number) ?? null,
      staff_username: (row[2] as string) ?? null,
      action: row[3] as string,
      target: (row[4] as string) ?? null,
      occurred_at: row[5] as string,
      detail: (row[6] as string) ?? null,
    }));
  },
};
