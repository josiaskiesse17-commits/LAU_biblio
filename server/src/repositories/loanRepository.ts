import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';
import { settingsRepository } from './settingsRepository.js';

export interface Loan {
  id: number;
  copy_id: number;
  accession_number: string | null;
  title: string | null;
  student_id: number;
  university_id: string | null;
  student_name: string | null;
  staff_id: number | null;
  staff_name: string | null;
  checked_out_at: string;
  due_date: string;
  returned_at: string | null;
  status: 'active' | 'returned' | 'overdue' | 'renewed';
  renewal_count: number;
}

export interface LoanEvent {
  id: number;
  loan_id: number;
  event: string;
  occurred_at: string;
  staff_id: number | null;
  staff_username: string | null;
  note: string | null;
}

function toLoan(row: unknown[]): Loan {
  return {
    id: Number(row[0]),
    copy_id: Number(row[1]),
    accession_number: (row[2] as string) ?? null,
    title: (row[3] as string) ?? null,
    student_id: Number(row[4]),
    university_id: (row[5] as string) ?? null,
    student_name: (row[6] as string) ?? null,
    staff_id: (row[7] as number) ?? null,
    staff_name: (row[8] as string) ?? null,
    checked_out_at: row[9] as string,
    due_date: row[10] as string,
    returned_at: (row[11] as string) ?? null,
    status: row[12] as Loan['status'],
    renewal_count: Number(row[13]),
  };
}

export const loanRepository = {
  async findAll(): Promise<Loan[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT l.id, l.copy_id, c.accession_number, t.title, l.student_id,
              s.university_id, s.full_name, l.staff_id, st.full_name,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       LEFT JOIN staff st ON l.staff_id = st.id
       ORDER BY l.checked_out_at DESC`,
    ).map(toLoan);
  },

  async findActive(): Promise<Loan[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT l.id, l.copy_id, c.accession_number, t.title, l.student_id,
              s.university_id, s.full_name, l.staff_id, st.full_name,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       LEFT JOIN staff st ON l.staff_id = st.id
       WHERE l.status = 'active'
       ORDER BY l.due_date ASC`,
    ).map(toLoan);
  },

  async findOverdue(): Promise<Loan[]> {
    const d = await getDb();
    const now = new Date().toISOString();
    return select(
      d,
      `SELECT l.id, l.copy_id, c.accession_number, t.title, l.student_id,
              s.university_id, s.full_name, l.staff_id, st.full_name,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       LEFT JOIN staff st ON l.staff_id = st.id
       WHERE l.status = 'active' AND l.due_date < ?
       ORDER BY l.due_date ASC`,
      [now],
    ).map(toLoan);
  },

  async findById(id: number): Promise<Loan | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      `SELECT l.id, l.copy_id, c.accession_number, t.title, l.student_id,
              s.university_id, s.full_name, l.staff_id, st.full_name,
              l.checked_out_at, l.due_date, l.returned_at, l.status, l.renewal_count
       FROM loans l
       JOIN copies c ON l.copy_id = c.id
       JOIN titles t ON c.title_id = t.id
       JOIN students s ON l.student_id = s.id
       LEFT JOIN staff st ON l.staff_id = st.id
       WHERE l.id = ?`,
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toLoan(rows[0]);
  },

  async checkout(fields: {
    copy_id: number;
    student_id: number;
    staff_id: number;
    loan_period_days: number;
    due_date: string;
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
        throw new Error('Copy is not available for checkout');
      }

      // Verify student is active
      const studentRows = select(d, 'SELECT is_active FROM students WHERE id = ?', [
        fields.student_id,
      ]);
      if (studentRows.length === 0 || Number(studentRows[0][0]) !== 1) {
        d.exec('ROLLBACK');
        throw new Error('Student is not active');
      }

      // Check active loan count against max
      const maxLoansSetting = await settingsRepository.find('max_active_loans');
      const maxActiveLoans = maxLoansSetting ? Number(maxLoansSetting.value) : 3;
      const activeLoans = select(
        d,
        'SELECT COUNT(*) FROM loans WHERE student_id = ? AND status = ?',
        [fields.student_id, 'active'],
      );
      if (Number(activeLoans[0][0]) >= maxActiveLoans) {
        d.exec('ROLLBACK');
        throw new Error('Student has reached the maximum active loan limit');
      }

      const id = run(
        d,
        `INSERT INTO loans (copy_id, student_id, staff_id, checked_out_at, due_date, status, renewal_count)
         VALUES (?, ?, ?, ?, ?, 'active', 0)`,
        [
          fields.copy_id,
          fields.student_id,
          fields.staff_id,
          new Date().toISOString(),
          fields.due_date,
        ],
      );

      run(d, 'UPDATE copies SET status = ? WHERE id = ?', ['on_loan', fields.copy_id]);

      run(
        d,
        `INSERT INTO loan_events (loan_id, event, occurred_at, staff_id, note)
         VALUES (?, 'checked_out', ?, ?, ?)`,
        [id, new Date().toISOString(), fields.staff_id, 'Checkout'],
      );

      audit(
        d,
        fields.staff_id,
        'checkout',
        `loan:${id}`,
        `Checked out copy ${fields.copy_id} to student ${fields.student_id}`,
      );

      d.exec('COMMIT');
      return id;
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },

  async renew(loanId: number, staffId: number): Promise<void> {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      const loanRows = select(d, 'SELECT id, status, renewal_count FROM loans WHERE id = ?', [
        loanId,
      ]);
      if (loanRows.length === 0) {
        d.exec('ROLLBACK');
        throw new Error('Loan not found');
      }
      if (loanRows[0][1] !== 'active') {
        d.exec('ROLLBACK');
        throw new Error('Only active loans can be renewed');
      }

      const maxRenewalsSetting = await settingsRepository.find('max_renewals');
      const maxRenewals = maxRenewalsSetting ? Number(maxRenewalsSetting.value) : 1;
      if (Number(loanRows[0][2]) >= maxRenewals) {
        d.exec('ROLLBACK');
        throw new Error('Loan has reached the maximum renewal limit');
      }

      const loanPeriodSetting = await settingsRepository.find('loan_period_days');
      const loanPeriodDays = loanPeriodSetting ? Number(loanPeriodSetting.value) : 14;

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + loanPeriodDays);

      run(
        d,
        `UPDATE loans SET due_date = ?, renewal_count = renewal_count + 1, status = 'renewed'
         WHERE id = ?`,
        [dueDate.toISOString(), loanId],
      );

      run(
        d,
        `INSERT INTO loan_events (loan_id, event, occurred_at, staff_id, note)
         VALUES (?, 'renewed', ?, ?, ?)`,
        [loanId, new Date().toISOString(), staffId, 'Renewal'],
      );

      audit(d, staffId, 'renew_loan', `loan:${loanId}`, 'Renewed loan');

      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },

  async returnLoan(loanId: number, staffId: number): Promise<void> {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      const loanRows = select(d, 'SELECT id, copy_id, status FROM loans WHERE id = ?', [loanId]);
      if (loanRows.length === 0) {
        d.exec('ROLLBACK');
        throw new Error('Loan not found');
      }
      if (
        loanRows[0][2] !== 'active' &&
        loanRows[0][2] !== 'overdue' &&
        loanRows[0][2] !== 'renewed'
      ) {
        d.exec('ROLLBACK');
        throw new Error('Only active, overdue, or renewed loans can be returned');
      }

      const copyId = Number(loanRows[0][1]);

      run(d, `UPDATE loans SET returned_at = ?, status = 'returned' WHERE id = ?`, [
        new Date().toISOString(),
        loanId,
      ]);

      // Restore copy to available unless it's lost or withdrawn
      const copyRows = select(d, 'SELECT status FROM copies WHERE id = ?', [copyId]);
      if (copyRows.length > 0) {
        const currentStatus = copyRows[0][0] as string;
        if (currentStatus === 'on_loan') {
          run(d, 'UPDATE copies SET status = ? WHERE id = ?', ['available', copyId]);
        }
      }

      run(
        d,
        `INSERT INTO loan_events (loan_id, event, occurred_at, staff_id, note)
         VALUES (?, 'returned', ?, ?, ?)`,
        [loanId, new Date().toISOString(), staffId, 'Return'],
      );

      audit(d, staffId, 'return_loan', `loan:${loanId}`, 'Returned loan');

      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },

  async findLoanEvents(loanId: number): Promise<LoanEvent[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT le.id, le.loan_id, le.event, le.occurred_at, le.staff_id, s.username, le.note
       FROM loan_events le
       LEFT JOIN staff s ON le.staff_id = s.id
       WHERE le.loan_id = ?
       ORDER BY le.occurred_at ASC`,
      [loanId],
    ).map((row) => ({
      id: Number(row[0]),
      loan_id: Number(row[1]),
      event: row[2] as string,
      occurred_at: row[3] as string,
      staff_id: (row[4] as number) ?? null,
      staff_username: (row[5] as string) ?? null,
      note: (row[6] as string) ?? null,
    }));
  },
};
