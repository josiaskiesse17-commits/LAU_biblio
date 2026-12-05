import { getDb, select } from '../db.js';

export interface InventoryRow {
  title: string;
  authors: string;
  subject: string | null;
  total_copies: number;
  available: number;
  on_loan: number;
  in_library_use: number;
  lost: number;
  withdrawn: number;
}

export interface CirculationRow {
  id: number;
  accession_number: string;
  title: string;
  student_name: string;
  university_id: string | null;
  checked_out_at: string;
  due_date: string;
  returned_at: string | null;
  status: string;
  renewal_count: number;
}

export interface OverdueRow extends CirculationRow {}

export interface VisitsRow {
  id: number;
  checked_in_at: string;
  checked_out_at: string | null;
  purpose: string;
  student_name: string | null;
  university_id: string | null;
  staff_name: string | null;
}

export const reportRepository = {
  async inventory(startDate?: string, endDate?: string): Promise<InventoryRow[]> {
    const d = await getDb();
    const params: unknown[] = [];
    let where = '';

    if (startDate && endDate) {
      where = `WHERE a.acquisition_date BETWEEN ? AND ?`;
      params.push(startDate, endDate);
    } else if (startDate) {
      where = 'WHERE a.acquisition_date >= ?';
      params.push(startDate);
    } else if (endDate) {
      where = 'WHERE a.acquisition_date <= ?';
      params.push(endDate);
    }

    return select(
      d,
      `SELECT t.title, t.authors, t.subject,
              COUNT(c.id) AS total_copies,
              SUM(CASE WHEN c.status = 'available' THEN 1 ELSE 0 END) AS available,
              SUM(CASE WHEN c.status = 'on_loan' THEN 1 ELSE 0 END) AS on_loan,
              SUM(CASE WHEN c.status = 'in_library_use' THEN 1 ELSE 0 END) AS in_library_use,
              SUM(CASE WHEN c.status = 'lost' THEN 1 ELSE 0 END) AS lost,
              SUM(CASE WHEN c.status = 'withdrawn' THEN 1 ELSE 0 END) AS withdrawn
       FROM titles t
       LEFT JOIN copies c ON c.title_id = t.id
       LEFT JOIN acquisitions a ON a.title_id = t.id
       ${where}
       GROUP BY t.id
       ORDER BY t.title`,
      params,
    ).map((row) => ({
      title: row[0] as string,
      authors: row[1] as string,
      subject: (row[2] as string) ?? null,
      total_copies: Number(row[3]),
      available: Number(row[4]),
      on_loan: Number(row[5]),
      in_library_use: Number(row[6]),
      lost: Number(row[7]),
      withdrawn: Number(row[8]),
    }));
  },

  async circulation(startDate?: string, endDate?: string): Promise<CirculationRow[]> {
    const d = await getDb();
    const params: unknown[] = [];
    let where = "l.status IN ('active', 'returned', 'overdue', 'renewed')";

    if (startDate && endDate) {
      where += ` AND l.checked_out_at BETWEEN ? AND ?`;
      params.push(startDate, endDate);
    } else if (startDate) {
      where += ' AND l.checked_out_at >= ?';
      params.push(startDate);
    } else if (endDate) {
      where += ' AND l.checked_out_at <= ?';
      params.push(endDate);
    }

    return select(
      d,
      `SELECT l.id, c.accession_number, t.title, s.full_name, s.university_id,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       WHERE ${where}
       ORDER BY l.checked_out_at DESC`,
      params,
    ).map((row) => ({
      id: Number(row[0]),
      accession_number: row[1] as string,
      title: row[2] as string,
      student_name: row[3] as string,
      university_id: (row[4] as string) ?? null,
      checked_out_at: row[5] as string,
      due_date: row[6] as string,
      returned_at: (row[7] as string) ?? null,
      status: row[8] as string,
      renewal_count: Number(row[9]),
    }));
  },

  async overdue(): Promise<OverdueRow[]> {
    const d = await getDb();
    const now = new Date().toISOString();
    return select(
      d,
      `SELECT l.id, c.accession_number, t.title, s.full_name, s.university_id,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       WHERE l.status = 'active' AND l.due_date < ?
       ORDER BY l.due_date ASC`,
      [now],
    ).map((row) => ({
      id: Number(row[0]),
      accession_number: row[1] as string,
      title: row[2] as string,
      student_name: row[3] as string,
      university_id: (row[4] as string) ?? null,
      checked_out_at: row[5] as string,
      due_date: row[6] as string,
      returned_at: (row[7] as string) ?? null,
      status: row[8] as string,
      renewal_count: Number(row[9]),
    }));
  },

  async visits(startDate?: string, endDate?: string): Promise<VisitsRow[]> {
    const d = await getDb();
    const params: unknown[] = [];
    let where = '';

    if (startDate && endDate) {
      where = 'WHERE v.checked_in_at BETWEEN ? AND ?';
      params.push(startDate, endDate);
    } else if (startDate) {
      where = 'WHERE v.checked_in_at >= ?';
      params.push(startDate);
    } else if (endDate) {
      where = 'WHERE v.checked_in_at <= ?';
      params.push(endDate);
    }

    return select(
      d,
      `SELECT v.id, v.checked_in_at, v.checked_out_at, v.purpose,
              s.full_name, s.university_id, st.full_name
       FROM visits v
       LEFT JOIN students s ON v.student_id = s.id
       LEFT JOIN staff st ON v.staff_id = st.id
       ${where}
       ORDER BY v.checked_in_at DESC`,
      params,
    ).map((row) => ({
      id: Number(row[0]),
      checked_in_at: row[1] as string,
      checked_out_at: (row[2] as string) ?? null,
      purpose: row[3] as string,
      student_name: (row[4] as string) ?? null,
      university_id: (row[5] as string) ?? null,
      staff_name: (row[6] as string) ?? null,
    }));
  },

  async visitsByPurpose(): Promise<Array<{ purpose: string; count: number }>> {
    const d = await getDb();
    return select(
      d,
      `SELECT purpose, COUNT(*) AS count
       FROM visits
       GROUP BY purpose
       ORDER BY count DESC`,
    ).map((row) => ({
      purpose: row[0] as string,
      count: Number(row[1]),
    }));
  },
};
