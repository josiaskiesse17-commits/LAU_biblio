import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';

export interface Visit {
  id: number;
  checked_in_at: string;
  checked_out_at: string | null;
  purpose: 'borrowing' | 'on_site_reading' | 'studying' | 'other';
  student_id: number | null;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
}

function toVisit(row: unknown[]): Visit {
  return {
    id: Number(row[0]),
    checked_in_at: row[1] as string,
    checked_out_at: (row[2] as string) ?? null,
    purpose: row[3] as Visit['purpose'],
    student_id: (row[4] as number) ?? null,
    university_id: (row[5] as string) ?? null,
    student_name: (row[6] as string) ?? null,
    staff_id: (row[7] as number) ?? null,
    staff_name: (row[8] as string) ?? null,
  };
}

export const visitRepository = {
  async findAll(): Promise<Visit[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT v.id, v.checked_in_at, v.checked_out_at, v.purpose, v.student_id,
              s.university_id, s.full_name, v.staff_id, st.full_name
       FROM visits v
       LEFT JOIN students s ON v.student_id = s.id
       LEFT JOIN staff st ON v.staff_id = st.id
       ORDER BY v.checked_in_at DESC`,
    ).map(toVisit);
  },

  async findActive(): Promise<Visit[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT v.id, v.checked_in_at, v.checked_out_at, v.purpose, v.student_id,
              s.university_id, s.full_name, v.staff_id, st.full_name
       FROM visits v
       LEFT JOIN students s ON v.student_id = s.id
       LEFT JOIN staff st ON v.staff_id = st.id
       WHERE v.checked_out_at IS NULL
       ORDER BY v.checked_in_at ASC`,
    ).map(toVisit);
  },

  async findById(id: number): Promise<Visit | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      `SELECT v.id, v.checked_in_at, v.checked_out_at, v.purpose, v.student_id,
              s.university_id, s.full_name, v.staff_id, st.full_name
       FROM visits v
       LEFT JOIN students s ON v.student_id = s.id
       LEFT JOIN staff st ON v.staff_id = st.id
       WHERE v.id = ?`,
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toVisit(rows[0]);
  },

  async checkIn(fields: {
    purpose: Visit['purpose'];
    student_id?: number | null;
    staff_id: number;
    checked_in_at: string;
  }): Promise<number> {
    const d = await getDb();
    const id = run(
      d,
      `INSERT INTO visits (checked_in_at, purpose, student_id, staff_id)
       VALUES (?, ?, ?, ?)`,
      [fields.checked_in_at, fields.purpose, fields.student_id ?? null, fields.staff_id],
    );

    audit(
      d,
      fields.staff_id,
      'check_in_visit',
      `visit:${id}`,
      `Recorded visit check-in (${fields.purpose})`,
    );

    return id;
  },

  async checkOut(visitId: number, staffId: number): Promise<void> {
    const d = await getDb();
    const visitRows = select(d, 'SELECT id, checked_out_at FROM visits WHERE id = ?', [visitId]);
    if (visitRows.length === 0) {
      throw new Error('Visit not found');
    }
    if (visitRows[0][1] !== null) {
      throw new Error('Visit already checked out');
    }

    run(d, 'UPDATE visits SET checked_out_at = ? WHERE id = ?', [
      new Date().toISOString(),
      visitId,
    ]);

    audit(d, staffId, 'check_out_visit', `visit:${visitId}`, 'Recorded visit check-out');
  },
};
