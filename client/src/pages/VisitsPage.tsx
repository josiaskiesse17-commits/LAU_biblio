import { useState, useEffect } from 'react';
import {
  visitsList,
  visitsActive,
  visitCheckIn,
  visitCheckOut,
  Visit,
  studentsList,
} from '../lib/api';

function purposeLabel(purpose: string): string {
  return purpose.replace(/_/g, ' ');
}

export default function VisitsPage() {
  const [activeVisits, setActiveVisits] = useState<Visit[]>([]);
  const [allVisits, setAllVisits] = useState<Visit[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Check-in form state
  const [checkInPurpose, setCheckInPurpose] = useState<
    'borrowing' | 'on_site_reading' | 'studying' | 'other'
  >('borrowing');
  const [checkInStudentId, setCheckInStudentId] = useState<number | null>(null);
  const [checkInSubmitting, setCheckInSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      const [active, all, studentRes] = await Promise.all([
        visitsActive().then((r) => r.visits),
        visitsList().then((r) => r.visits),
        studentsList().then((r) => r.students),
      ]);
      setActiveVisits(active);
      setAllVisits(all);
      setStudents(studentRes);
    } catch (err: any) {
      setError(err.message || 'Failed to load visits');
    } finally {
      setLoading(false);
    }
  }

  async function refresh() {
    await loadData();
    setSuccess('');
  }

  const purposes: {
    value: 'borrowing' | 'on_site_reading' | 'studying' | 'other';
    label: string;
  }[] = [
    { value: 'borrowing', label: 'Borrowing' },
    { value: 'on_site_reading', label: 'On-Site Reading' },
    { value: 'studying', label: 'Studying' },
    { value: 'other', label: 'Other' },
  ];

  async function handleCheckIn(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCheckInSubmitting(true);
    try {
      await visitCheckIn({
        purpose: checkInPurpose,
        student_id: checkInStudentId,
      });
      setSuccess('Visit checked in');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to check in visit');
    } finally {
      setCheckInSubmitting(false);
    }
  }

  async function handleCheckOut(id: number) {
    setError('');
    setSuccess('');
    try {
      await visitCheckOut(id);
      setSuccess('Visit checked out');
      await refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to check out visit');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Visits</h1>
        <p className="page-sub">Record visitor check-ins and check-outs.</p>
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          Active Visits (Checked In)
        </h2>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Time In</th>
                <th>Purpose</th>
                <th>Student</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeVisits.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No active visits.
                  </td>
                </tr>
              ) : (
                activeVisits.map((v) => (
                  <tr key={v.id}>
                    <td>{new Date(v.checked_in_at).toLocaleString()}</td>
                    <td>{purposeLabel(v.purpose)}</td>
                    <td>{v.student_name ?? '—'}</td>
                    <td>
                      <button
                        className="btn-primary"
                        onClick={() => handleCheckOut(v.id)}
                        style={{
                          background: '#2a6f7f',
                          color: '#fff',
                          fontSize: 12,
                          padding: '4px 10px',
                        }}
                      >
                        Check Out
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Check In</h2>
        <form
          onSubmit={handleCheckIn}
          className="form-panel"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Purpose *
            </label>
            <select
              value={checkInPurpose}
              onChange={(e) => setCheckInPurpose(e.target.value as any)}
              required
              style={{ width: '100%' }}
            >
              {purposes.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Student (optional)
            </label>
            <select
              value={checkInStudentId ?? ''}
              onChange={(e) => setCheckInStudentId(e.target.value ? Number(e.target.value) : null)}
              style={{ width: '100%' }}
            >
              <option value="">No student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={checkInSubmitting}>
            {checkInSubmitting ? 'Checking in…' : 'Check In'}
          </button>
        </form>
      </section>

      <section>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Visit History</h2>
        {allVisits.length === 0 ? (
          <p style={{ color: '#5b6470' }}>No visit history.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Time In</th>
                <th>Time Out</th>
                <th>Purpose</th>
                <th>Student</th>
              </tr>
            </thead>
            <tbody>
              {allVisits.map((v) => (
                <tr key={v.id}>
                  <td>{new Date(v.checked_in_at).toLocaleString()}</td>
                  <td>{v.checked_out_at ? new Date(v.checked_out_at).toLocaleString() : '—'}</td>
                  <td>{purposeLabel(v.purpose)}</td>
                  <td>{v.student_name ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
