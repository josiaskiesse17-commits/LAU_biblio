import { useState, useEffect } from 'react';
import { studentsList, studentCreate, studentUpdate, Student } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function StudentList() {
  const { t } = useTranslation();
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    university_id: '',
    full_name: '',
    faculty: '',
    programme: '',
    year: '',
    contact_phone: '',
    contact_email: '',
    is_active: true,
  });

  useEffect(() => {
    loadStudents();
  }, []);

  async function loadStudents() {
    try {
      const res = await studentsList();
      setStudents(res.students);
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.university_id || !form.full_name) {
      setError(t('studentList.errorSelectCopyStudent'));
      return;
    }
    try {
      await studentCreate({
        university_id: form.university_id,
        full_name: form.full_name,
        faculty: form.faculty || null,
        programme: form.programme || null,
        year: form.year ? Number(form.year) : null,
        contact_phone: form.contact_phone || null,
        contact_email: form.contact_email || null,
        is_active: form.is_active,
      });
      setForm({
        university_id: '',
        full_name: '',
        faculty: '',
        programme: '',
        year: '',
        contact_phone: '',
        contact_email: '',
        is_active: true,
      });
      setAdding(false);
      await loadStudents();
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleUpdate(id: number, updates: Partial<Student>) {
    try {
      await studentUpdate(id, updates);
      await loadStudents();
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('studentList.title')}</h1>
        <p className="page-sub">{t('studentList.subtitle')}</p>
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
      {!adding && (
        <button
          className="btn-primary"
          onClick={() => setAdding(true)}
          style={{ marginBottom: 16 }}
        >
          {t('studentList.addStudent')}
        </button>
      )}
      {adding && (
        <form
          onSubmit={handleAdd}
          className="form-panel"
          style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.universityId')} *
              </label>
              <input
                value={form.university_id}
                onChange={(e) => setForm({ ...form, university_id: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.fullName')} *
              </label>
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.faculty')}
              </label>
              <input
                value={form.faculty}
                onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.programme')}
              </label>
              <input
                value={form.programme}
                onChange={(e) => setForm({ ...form, programme: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.year')}
              </label>
              <input
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.active')}
              </label>
              <select
                value={form.is_active ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}
                style={{ width: '100%' }}
              >
                <option value="true">{t('common.yes')}</option>
                <option value="false">{t('common.no')}</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.contactPhone')}
              </label>
              <input
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('studentList.contactEmail')}
              </label>
              <input
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            {t('studentList.createStudent')}
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAdding(false)}
            style={{ background: '#e4e9f0', color: '#1c2430', marginLeft: 8 }}
          >
            {t('common.cancel')}
          </button>
        </form>
      )}
      <table className="table">
        <thead>
          <tr>
            <th>{t('studentList.table.universityId')}</th>
            <th>{t('studentList.table.fullName')}</th>
            <th>{t('studentList.table.faculty')}</th>
            <th>{t('studentList.table.programme')}</th>
            <th>{t('studentList.table.year')}</th>
            <th>{t('studentList.table.active')}</th>
            <th>{t('studentList.table.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.university_id}</td>
              <td>{s.full_name}</td>
              <td>{s.faculty ?? t('common.na')}</td>
              <td>{s.programme ?? t('common.na')}</td>
              <td>{s.year ?? t('common.na')}</td>
              <td>{s.is_active ? t('common.yes') : t('common.no')}</td>
              <td>
                <button
                  className="btn-primary"
                  onClick={() => handleUpdate(s.id, { is_active: !s.is_active })}
                  style={{ fontSize: 12, padding: '4px 10px' }}
                >
                  {s.is_active ? t('studentList.deactivate') : t('studentList.activate')}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
