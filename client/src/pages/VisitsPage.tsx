import { useState, useEffect } from 'react';
import {
  visitsList,
  visitsActive,
  visitCheckIn,
  visitCheckOut,
  Visit,
  studentsList,
} from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

function purposeLabel(purpose: string, t: (key: string) => string): string {
  const keyMap: Record<string, string> = {
    borrowing: 'visits.purposeBorrowing',
    on_site_reading: 'visits.purposeOnSiteReading',
    studying: 'visits.purposeStudying',
    other: 'visits.purposeOther',
  };
  return t(keyMap[purpose] ?? purpose);
}

export default function VisitsPage() {
  const { t } = useTranslation();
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
      setError(err.message || t('visits.errorLoad'));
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
    labelKey: string;
  }[] = [
    { value: 'borrowing', labelKey: 'visits.purposeBorrowing' },
    { value: 'on_site_reading', labelKey: 'visits.purposeOnSiteReading' },
    { value: 'studying', labelKey: 'visits.purposeStudying' },
    { value: 'other', labelKey: 'visits.purposeOther' },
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
      setSuccess(t('visits.successCheckIn'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('visits.errorCheckIn'));
    } finally {
      setCheckInSubmitting(false);
    }
  }

  async function handleCheckOut(id: number) {
    setError('');
    setSuccess('');
    try {
      await visitCheckOut(id);
      setSuccess(t('visits.successCheckOut'));
      await refresh();
    } catch (err: any) {
      setError(err.message || t('visits.errorCheckOut'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('visits.title')}</h1>
        <p className="page-sub">{t('visits.subtitle')}</p>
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
          {t('visits.activeVisits')}
        </h2>
        {loading ? (
          <p>{t('common.loading')}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t('visits.timeIn')}</th>
                <th>{t('visits.purpose')}</th>
                <th>{t('visits.student')}</th>
                <th>{t('visits.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {activeVisits.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('visits.noActiveVisits')}
                  </td>
                </tr>
              ) : (
                activeVisits.map((v) => (
                  <tr key={v.id}>
                    <td>{new Date(v.checked_in_at).toLocaleString()}</td>
                    <td>{purposeLabel(v.purpose, t)}</td>
                    <td>{v.student_name ?? t('common.na')}</td>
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
                        {t('visits.checkOut')}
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
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{t('visits.checkIn')}</h2>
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
              {t('visits.purpose')} *
            </label>
            <select
              value={checkInPurpose}
              onChange={(e) => setCheckInPurpose(e.target.value as any)}
              required
              style={{ width: '100%' }}
            >
              {purposes.map((p) => (
                <option key={p.value} value={p.value}>
                  {t(p.labelKey)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('visits.studentOptional')}
            </label>
            <select
              value={checkInStudentId ?? ''}
              onChange={(e) => setCheckInStudentId(e.target.value ? Number(e.target.value) : null)}
              style={{ width: '100%' }}
            >
              <option value="">{t('visits.studentNone')}</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.university_id} - {s.full_name}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={checkInSubmitting}>
            {checkInSubmitting ? t('visits.checkingIn') : t('visits.checkInBtn')}
          </button>
        </form>
      </section>

      <section>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
          {t('visits.visitHistory')}
        </h2>
        {allVisits.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>{t('visits.noVisitHistory')}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t('visits.timeIn')}</th>
                <th>{t('visits.timeOut')}</th>
                <th>{t('visits.purpose')}</th>
                <th>{t('visits.student')}</th>
              </tr>
            </thead>
            <tbody>
              {allVisits.map((v) => (
                <tr key={v.id}>
                  <td>{new Date(v.checked_in_at).toLocaleString()}</td>
                  <td>
                    {v.checked_out_at
                      ? new Date(v.checked_out_at).toLocaleString()
                      : t('common.na')}
                  </td>
                  <td>{purposeLabel(v.purpose, t)}</td>
                  <td>{v.student_name ?? t('common.na')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
