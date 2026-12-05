import { useState, useEffect } from 'react';
import { studentsList, studentCreate, studentUpdate, Student } from '../lib/api';

export default function StudentList() {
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
      setError(err.message || 'Failed to load students');
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.university_id || !form.full_name) {
      setError('University ID and full name are required');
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
      setError(err.message || 'Failed to create student');
    }
  }

  async function handleUpdate(id: number, updates: Partial<Student>) {
    try {
      await studentUpdate(id, updates);
      await loadStudents();
    } catch (err: any) {
      setError(err.message || 'Failed to update student');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Students</h1>
        <p className="page-sub">Create and edit borrower records. University ID must be unique.</p>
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
          + Add student
        </button>
      )}
      {adding && (
        <form
          onSubmit={handleAdd}
          style={{
            maxWidth: 700,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                University ID *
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
                Full name *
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
                Faculty / department
              </label>
              <input
                value={form.faculty}
                onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Programme
              </label>
              <input
                value={form.programme}
                onChange={(e) => setForm({ ...form, programme: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Year
              </label>
              <input
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Active
              </label>
              <select
                value={form.is_active ? 'true' : 'false'}
                onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}
                style={{ width: '100%' }}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Contact phone
              </label>
              <input
                value={form.contact_phone}
                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Contact email
              </label>
              <input
                value={form.contact_email}
                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Create student
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAdding(false)}
            style={{ background: '#e4e9f0', color: '#1c2430', marginLeft: 8 }}
          >
            Cancel
          </button>
        </form>
      )}
      <table className="table">
        <thead>
          <tr>
            <th>University ID</th>
            <th>Full name</th>
            <th>Faculty</th>
            <th>Programme</th>
            <th>Year</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td>{s.university_id}</td>
              <td>{s.full_name}</td>
              <td>{s.faculty ?? '—'}</td>
              <td>{s.programme ?? '—'}</td>
              <td>{s.year ?? '—'}</td>
              <td>{s.is_active ? 'Yes' : 'No'}</td>
              <td>
                <button
                  className="btn-primary"
                  onClick={() => handleUpdate(s.id, { is_active: !s.is_active })}
                  style={{ fontSize: 12, padding: '4px 10px' }}
                >
                  {s.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
