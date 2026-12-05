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
import { useTranslation } from '../context/LanguageContext';

export default function CirculationPage() {
  const { t } = useTranslation();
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
      setError(err.message || t('circulation.errorLoad'));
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
      setError(t('circulation.errorSelectCopyStudent'));
      return;
    }
    setCheckoutSubmitting(true);
    try {
      await loanCheckout({ copy_id: checkoutCopyId, student_id: checkoutStudentId });
      setCheckoutCopyId(null);
      setCheckoutStudentId(null);
      setSuccess(t('circulation.successCheckout'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('circulation.errorCheckout'));
    } finally {
      setCheckoutSubmitting(false);
    }
  }

  async function handleRenew(id: number) {
    setError('');
    try {
      await loanRenew(id);
      setSuccess(t('circulation.successRenew'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('circulation.errorRenew'));
    }
  }

  async function handleReturn(id: number) {
    setError('');
    try {
      await loanReturn(id);
      setSuccess(t('circulation.successReturn'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('circulation.errorReturn'));
    }
  }

  async function handleReadingStart(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!readingCopyId) {
      setError(t('circulation.errorSelectCopy'));
      return;
    }
    setReadingSubmitting(true);
    try {
      await readingSessionStart({ copy_id: readingCopyId, student_id: readingStudentId });
      setReadingCopyId(null);
      setReadingStudentId(null);
      setSuccess(t('circulation.successReadingStart'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('circulation.errorReadingStart'));
    } finally {
      setReadingSubmitting(false);
    }
  }

  async function handleReadingReturn(id: number) {
    setError('');
    try {
      await readingSessionReturn(id);
      setSuccess(t('circulation.successReadingReturn'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('circulation.errorReadingReturn'));
    }
  }

  const availableCopies = copies.filter((c) => c.status === 'available');
  const activeStudents = students.filter((s) => s.is_active);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('circulation.pageTitle')}</h1>
        <p className="page-sub">{t('circulation.subtitle')}</p>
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
          {t('circulation.activeLoans')}
        </h2>
        {loading ? (
          <p>{t('common.loading')}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t('circulation.copy')}</th>
                <th>{t('circulation.title')}</th>
                <th>{t('circulation.student')}</th>
                <th>{t('circulation.dueDate')}</th>
                <th>{t('circulation.renewals')}</th>
                <th>{t('circulation.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {activeLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('circulation.noActiveLoans')}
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
                        {t('circulation.renew')}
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
                        {t('circulation.return')}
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          {t('circulation.overdueLoans')}
        </h2>
        {loading ? (
          <p>{t('common.loading')}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t('circulation.copy')}</th>
                <th>{t('circulation.title')}</th>
                <th>{t('circulation.student')}</th>
                <th>{t('circulation.dueDate')}</th>
                <th>{t('circulation.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {overdueLoans.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('circulation.noOverdueLoans')}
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
                        {t('circulation.return')}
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          {t('circulation.checkOut')}
        </h2>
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
              {t('circulation.copy')} *
            </label>
            <select
              value={checkoutCopyId ?? ''}
              onChange={(e) => setCheckoutCopyId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">{t('circulation.selectCopy')}</option>
              {availableCopies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.accession_number}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('circulation.student')} *
            </label>
            <select
              value={checkoutStudentId ?? ''}
              onChange={(e) => setCheckoutStudentId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">{t('circulation.selectStudent')}</option>
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={checkoutSubmitting}>
            {checkoutSubmitting ? t('circulation.checkingOut') : t('circulation.checkOutBtn')}
          </button>
        </form>
      </section>

      <section style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          {t('circulation.onSiteReading')}
        </h2>
        <table className="table">
          <thead>
            <tr>
              <th>{t('circulation.copy')}</th>
              <th>{t('circulation.title')}</th>
              <th>{t('circulation.student')}</th>
              <th>{t('circulation.checkedOut')}</th>
              <th>{t('circulation.actions')}</th>
            </tr>
          </thead>
          <tbody>
            {readingSessions.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                  {t('circulation.noReadingSessions')}
                </td>
              </tr>
            ) : (
              readingSessions.map((s) => (
                <tr key={s.id}>
                  <td>{s.accession_number}</td>
                  <td>{s.title}</td>
                  <td>{s.student_name ?? t('common.na')}</td>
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
                      {t('circulation.returnToShelf')}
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
              {t('circulation.copy')} *
            </label>
            <select
              value={readingCopyId ?? ''}
              onChange={(e) => setReadingCopyId(e.target.value ? Number(e.target.value) : null)}
              required
              style={{ width: '100%' }}
            >
              <option value="">{t('circulation.selectCopy')}</option>
              {availableCopies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.accession_number}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('circulation.studentOptional')}
            </label>
            <select
              value={readingStudentId ?? ''}
              onChange={(e) => setReadingStudentId(e.target.value ? Number(e.target.value) : null)}
              style={{ width: '100%' }}
            >
              <option value="">{t('circulation.studentNone')}</option>
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={readingSubmitting}>
            {readingSubmitting ? t('circulation.starting') : t('circulation.startReadingSession')}
          </button>
        </form>
      </section>
    </div>
  );
}
