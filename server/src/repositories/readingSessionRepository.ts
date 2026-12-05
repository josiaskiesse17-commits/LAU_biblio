import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';

export interface ReadingSession {
  id: number;
  copy_id: number;
  accession_number: string | null;
  title: string | null;
  student_id: number | null;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
  started_at: string;
  returned_to_shelf_at: string | null;
  status: 'active' | 'completed';
}

function toReadingSession(row: unknown[]): ReadingSession {
  return {
    id: Number(row[0]),
    copy_id: Number(row[1]),
    accession_number: (row[2] as string) ?? null,
    title: (row[3] as string) ?? null,
    student_id: (row[4] as number) ?? null,
    university_id: (row[5] as string) ?? null,
    student_name: (row[6] as string) ?? null,
    staff_id: (row[7] as number) ?? null,
    staff_name: (row[8] as string) ?? null,
    started_at: row[9] as string,
    returned_to_shelf_at: (row[10] as string) ?? null,
    status: row[11] as ReadingSession['status'],
  };
}

export const readingSessionRepository = {
  async findAll(): Promise<ReadingSession[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT rs.id, rs.copy_id, c.accession_number, t.title, rs.student_id,
              s.university_id, s.full_name, rs.staff_id, st.full_name,
              rs.started_at, rs.returned_to_shelf_at, rs.status
       FROM reading_sessions rs
       JOIN copies c ON rs.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       LEFT JOIN students s ON rs.student_id = s.id
       LEFT JOIN staff st ON rs.staff_id = st.id
       ORDER BY rs.started_at DESC`,
    ).map(toReadingSession);
  },

  async findActive(): Promise<ReadingSession[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT rs.id, rs.copy_id, c.accession_number, t.title, rs.student_id,
              s.university_id, s.full_name, rs.staff_id, st.full_name,
              rs.started_at, rs.returned_to_shelf_at, rs.status
       FROM reading_sessions rs
       JOIN copies c ON rs.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       LEFT JOIN students s ON rs.student_id = s.id
       LEFT JOIN staff st ON rs.staff_id = st.id
       WHERE rs.status = 'active'
       ORDER BY rs.started_at ASC`,
    ).map(toReadingSession);
  },

  async findById(id: number): Promise<ReadingSession | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      `SELECT rs.id, rs.copy_id, c.accession_number, t.title, rs.student_id,
              s.university_id, s.full_name, rs.staff_id, st.full_name,
              rs.started_at, rs.returned_to_shelf_at, rs.status
       FROM reading_sessions rs
       JOIN copies c ON rs.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       LEFT JOIN students s ON rs.student_id = s.id
       LEFT JOIN staff st ON rs.staff_id = st.id
       WHERE rs.id = ?`,
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toReadingSession(rows[0]);
  },

  async start(fields: {
    copy_id: number;
    student_id?: number | null;
    staff_id: number;
    started_at: string;
  }): Promise<number> {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      // Verify copy is available
      const copyRows = select(d, 'SELECT status FROM copies WHERE id = ?', [fields.copy_id]);
      if (copyRows.length === 0) {
        d.exec('ROLLBACK');
        throw new Error('Copy not found');
      }
      if (copyRows[0][0] !== 'available') {
        d.exec('ROLLBACK');
        throw new Error('Copy is not available for on-site reading');
      }

      const id = run(
        d,
        `INSERT INTO reading_sessions (copy_id, student_id, staff_id, started_at, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [fields.copy_id, fields.student_id ?? null, fields.staff_id, fields.started_at],
      );

      run(d, 'UPDATE copies SET status = ? WHERE id = ?', ['in_library_use', fields.copy_id]);

      audit(
        d,
        fields.staff_id,
        'start_reading_session',
        `reading_session:${id}`,
        `Started on-site reading for copy ${fields.copy_id}`,
      );

      d.exec('COMMIT');
      return id;
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },

  async end(sessionId: number, staffId: number): Promise<void> {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      const sessionRows = select(
        d,
        'SELECT id, copy_id, status FROM reading_sessions WHERE id = ?',
        [sessionId],
      );
      if (sessionRows.length === 0) {
        d.exec('ROLLBACK');
        throw new Error('Reading session not found');
      }
      if (sessionRows[0][2] !== 'active') {
        d.exec('ROLLBACK');
        throw new Error('Only active reading sessions can be ended');
      }

      const copyId = Number(sessionRows[0][1]);

      run(
        d,
        `UPDATE reading_sessions SET status = 'completed', returned_to_shelf_at = ? WHERE id = ?`,
        [new Date().toISOString(), sessionId],
      );

      // Restore copy to available
      run(d, 'UPDATE copies SET status = ? WHERE id = ?', ['available', copyId]);

      audit(
        d,
        staffId,
        'end_reading_session',
        `reading_session:${sessionId}`,
        'Ended on-site reading session',
      );

      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },
};
