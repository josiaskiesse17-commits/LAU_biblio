import { useState, useEffect } from 'react';
import {
  loansActive,
  loansOverdue,
  loanCheckout,
  loanRenew,
  loanReturn,
  Loan,
  copiesList,
  studentsList,
  readingSessionsActive,
  readingSessionStart,
  readingSessionReturn,
  ReadingSession,
} from '../lib/api';

export default function CirculationPage() {
  const [activeLoans, setActiveLoans] = useState<Loan[]>([]);
  const [overdueLoans, setOverdueLoans] = useState<Loan[]>([]);
  const [readingSessions, setReadingSessions] = useState<ReadingSession[]>([]);
  const [copies, setCopies] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Checkout form state
  const [checkoutCopyId, setCheckoutCopyId] = useState<number | null>(null);
  const [checkoutStudentId, setCheckoutStudentId] = useState<number | null>(null);
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);

  // Reading session form state
  const [readingCopyId, setReadingCopyId] = useState<number | null>(null);
  const [readingStudentId, setReadingStudentId] = useState<number | null>(null);
  const [readingSubmitting, setReadingSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [active, overdue, sessions, copyRes, studentRes] = await Promise.all([
        loansActive().then((r) => r.loans),
        loansOverdue().then((r) => r.loans),
        readingSessionsActive().then((r) => r.sessions),
        copiesList().then((r) => r.copies),
        studentsList().then((r) => r.students),
      ]);
      setActiveLoans(active);
      setOverdueLoans(overdue);
      setReadingSessions(sessions);
      setCopies(copyRes);
      setStudents(studentRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load circulation data');
    } finally {
      setLoading(false);
    }
  }

  async function refresh() {
    await loadData();
    setSuccess('');
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!checkoutCopyId || !checkoutStudentId) {
      setError('Please select a copy and a student');
      return;
    }
    setCheckoutSubmitting(true);
    try {
      await loanCheckout({ copy_id: checkoutCopyId, student_id: checkoutStudentId });
      setCheckoutCopyId(null);
      setCheckoutStudentId(null);
      setSuccess('Book checked out successfully');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to check out book');
    } finally {
      setCheckoutSubmitting(false);
    }
  }

  async function handleRenew(id: number) {
    setError('');
    try {
      await loanRenew(id);
      setSuccess('Loan renewed');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to renew loan');
    }
  }

  async function handleReturn(id: number) {
    setError('');
    try {
      await loanReturn(id);
      setSuccess('Book returned');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to return book');
    }
  }

  async function handleReadingStart(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!readingCopyId) {
      setError('Please select a copy');
      return;
    }
    setReadingSubmitting(true);
    try {
      await readingSessionStart({ copy_id: readingCopyId, student_id: readingStudentId });
      setReadingCopyId(null);
      setReadingStudentId(null);
      setSuccess('Reading session started');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to start reading session');
    } finally {
      setReadingSubmitting(false);
    }
  }

  async function handleReadingReturn(id: number) {
    setError('');
    try {
      await readingSessionReturn(id);
      setSuccess('Copy returned to shelf');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to return copy to shelf');
    }
  }

  const availableCopies = copies.filter((c) => c.status === 'available');
  const activeStudents = students.filter((s) => s.is_active);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Circulation</h1>
        <p className="page-sub">
          Check out, renew, return books, and record on-site reading sessions.
        </p>
      </div>

      {error && (
        <div
          className="status"
          style={{
            background: '#fbeaea',
            color: '#b33a3a',
            borderColor: '#e3a5a5',
            marginBottom: 16,
          }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="status"
          style={{
            background: '#e8f5ec',
            color: '#2f7d4f',
            borderColor: '#a7d7bd',
            marginBottom: 16,
          }}
        >
          {success}
        </div>
      )}

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Active Loans</h2>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Copy</th>
                <th>Title</th>
                <th>Student</th>
                <th>Due Date</th>
                <th>Renewals</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No active loans.
                  </td>
                </tr>
              ) : (
                activeLoans.map((l) => (
                  <tr key={l.id}>
                    <td>{l.accession_number}</td>
                    <td>{l.title}</td>
                    <td>{l.student_name}</td>
                    <td>{new Date(l.due_date).toLocaleDateString()}</td>
                    <td>{l.renewal_count}</td>
                    <td>
                      <button
                        className="btn-primary"
                        onClick={() => handleRenew(l.id)}
                        disabled={checkoutSubmitting}
                        style={{ fontSize: 12, padding: '4px 10px' }}
                      >
                        Renew
                      </button>
                      <button
                        className="btn-primary"
                        onClick={() => handleReturn(l.id)}
                        style={{
                          background: '#b33a3a',
                          color: '#fff',
                          fontSize: 12,
                          padding: '4px 10px',
                          marginLeft: 6,
                        }}
                      >
                        Return
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Overdue Loans</h2>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Copy</th>
                <th>Title</th>
                <th>Student</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {overdueLoans.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No overdue loans.
                  </td>
                </tr>
              ) : (
                overdueLoans.map((l) => (
                  <tr key={l.id} style={{ background: '#fbeaea' }}>
                    <td>{l.accession_number}</td>
                    <td>{l.title}</td>
                    <td>{l.student_name}</td>
                    <td>{new Date(l.due_date).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn-primary"
                        onClick={() => handleReturn(l.id)}
                        style={{
                          background: '#b33a3a',
                          color: '#fff',
                          fontSize: 12,
                          padding: '4px 10px',
                        }}
                      >
                        Return
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Check Out</h2>
        <form
          onSubmit={handleCheckout}
          className="form-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Copy *
            </label>
            <select
              value={checkoutCopyId ?? ''}
              onChange={(e) => setCheckoutCopyId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">Select available copy</option>
              {availableCopies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.accession_number}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Student *
            </label>
            <select
              value={checkoutStudentId ?? ''}
              onChange={(e) => setCheckoutStudentId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">Select active student</option>
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={checkoutSubmitting}>
            {checkoutSubmitting ? 'Checking out…' : 'Check Out'}
          </button>
        </form>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>On-Site Reading</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Copy</th>
              <th>Title</th>
              <th>Student</th>
              <th>Started At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {readingSessions.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#5b6470' }}>
                  No active reading sessions.
                </td>
              </tr>
            ) : (
              readingSessions.map((s) => (
                <tr key={s.id}>
                  <td>{s.accession_number}</td>
                  <td>{s.title}</td>
                  <td>{s.student_name ?? '—'}</td>
                  <td>{new Date(s.started_at).toLocaleString()}</td>
                  <td>
                    <button
                      className="btn-primary"
                      onClick={() => handleReadingReturn(s.id)}
                      style={{
                        background: '#b33a3a',
                        color: '#fff',
                        fontSize: 12,
                        padding: '4px 10px',
                      }}
                    >
                      Return to Shelf
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <form
          onSubmit={handleReadingStart}
          className="form-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
            marginTop: 16,
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Copy *
            </label>
            <select
              value={readingCopyId ?? ''}
              onChange={(e) => setReadingCopyId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">Select available copy</option>
              {availableCopies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.accession_number}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Student (optional)
            </label>
            <select
              value={readingStudentId ?? ''}
              onChange={(e) => setReadingStudentId(e.target.value ? Number(e.target.value) : null)}
              style={{ width: '100%' }}
            >
              <option value="">No student</option>
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={readingSubmitting}>
            {readingSubmitting ? 'Starting…' : 'Start Reading Session'}
          </button>
        </form>
      </section>
    </div>
  );
}
