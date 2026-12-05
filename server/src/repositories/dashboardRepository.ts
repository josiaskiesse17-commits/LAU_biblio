import { getDb, select } from '../db.js';

export interface DashboardCounts {
  titles: number;
  availableCopies: number;
  activeLoans: number;
  overdueLoans: number;
  todaysVisits: number;
}

export interface RecentActivity {
  id: number;
  occurred_at: string;
  action: string;
  target: string | null;
  staff_username: string | null;
  detail: string | null;
}

export const dashboardRepository = {
  async counts(): Promise<DashboardCounts> {
    const d = await getDb();
    const today = new Date().toISOString().split('T')[0];

    const titles = Number(select(d, 'SELECT COUNT(*) FROM titles')[0][0] ?? 0);
    const availableCopies = Number(
      select(d, "SELECT COUNT(*) FROM copies WHERE status = 'available'")[0][0] ?? 0,
    );
    const activeLoans = Number(
      select(d, "SELECT COUNT(*) FROM loans WHERE status = 'active'")[0][0] ?? 0,
    );
    const overdueLoans = Number(
      select(d, "SELECT COUNT(*) FROM loans WHERE status = 'active' AND due_date < ?", [
        new Date().toISOString(),
      ])[0][0] ?? 0,
    );
    const todaysVisits = Number(
      select(d, 'SELECT COUNT(*) FROM visits WHERE date(checked_in_at) = ?', [today])[0][0] ?? 0,
    );

    return { titles, availableCopies, activeLoans, overdueLoans, todaysVisits };
  },

  async recentActivity(limit = 20): Promise<RecentActivity[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT ae.id, ae.occurred_at, ae.action, ae.target, s.username, ae.detail
       FROM audit_events ae
       LEFT JOIN staff s ON ae.staff_id = s.id
       ORDER BY ae.occurred_at DESC
       LIMIT ?`,
      [limit],
    ).map((row) => ({
      id: Number(row[0]),
      occurred_at: row[1] as string,
      action: row[2] as string,
      target: (row[3] as string) ?? null,
      staff_username: (row[4] as string) ?? null,
      detail: (row[5] as string) ?? null,
    }));
  },
};
