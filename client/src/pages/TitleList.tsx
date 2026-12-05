import { useState, useEffect } from 'react';
import { titlesList, titleCreate, Title } from '../lib/api';

export default function TitleList() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title: '',
    authors: '',
    isbn: '',
    subject: '',
    publisher: '',
    publication_year: '',
    language: '',
    notes: '',
  });

  useEffect(() => {
    loadTitles();
  }, []);

  async function loadTitles() {
    try {
      const res = await titlesList();
      setTitles(res.titles);
    } catch (err: any) {
      setError(err.message || 'Failed to load titles');
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title || !form.authors) {
      setError('Title and authors are required');
      return;
    }
    try {
      await titleCreate({
        title: form.title,
        authors: form.authors,
        isbn: form.isbn || null,
        subject: form.subject || null,
        publisher: form.publisher || null,
        publication_year: form.publication_year ? Number(form.publication_year) : null,
        language: form.language || null,
        notes: form.notes || null,
      });
      setForm({
        title: '',
        authors: '',
        isbn: '',
        subject: '',
        publisher: '',
        publication_year: '',
        language: '',
        notes: '',
      });
      setAdding(false);
      await loadTitles();
    } catch (err: any) {
      setError(err.message || 'Failed to create title');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Catalogue — Titles</h1>
        <p className="page-sub">
          Create and edit bibliographic titles. Copies are managed separately.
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
      {!adding && (
        <button
          className="btn-primary"
          onClick={() => setAdding(true)}
          style={{ marginBottom: 16 }}
        >
          + Add title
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
                Title *
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Authors *
              </label>
              <input
                value={form.authors}
                onChange={(e) => setForm({ ...form, authors: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                ISBN
              </label>
              <input
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Subject
              </label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Publisher
              </label>
              <input
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Year
              </label>
              <input
                value={form.publication_year}
                onChange={(e) => setForm({ ...form, publication_year: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Language
            </label>
            <input
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ width: '100%', height: 80 }}
            />
          </div>
          <button type="submit" className="btn-primary">
            Create title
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
            <th>Title</th>
            <th>Authors</th>
            <th>ISBN</th>
            <th>Subject</th>
            <th>Year</th>
            <th>Copies</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {titles.map((t) => (
            <tr key={t.id}>
              <td>{t.title}</td>
              <td>{t.authors}</td>
              <td>{t.isbn ?? '—'}</td>
              <td>{t.subject ?? '—'}</td>
              <td>{t.publication_year ?? '—'}</td>
              <td>{t.copies.length}</td>
              <td>
                {t.copies.map((c) => `${c.accession_number} (${c.status})`).join(', ') || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
