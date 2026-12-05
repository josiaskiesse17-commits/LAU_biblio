import { useState, useEffect } from 'react';
import { copiesList, copyCreate, copyUpdate, Title } from '../lib/api';
import { titlesList } from '../lib/api';

export default function CopyList() {
  const [copies, setCopies] = useState<any[]>([]);
  const [titles, setTitles] = useState<Title[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title_id: '',
    accession_number: '',
    status: 'available' as const,
    condition: '',
    shelf_location: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [copyRes, titleRes] = await Promise.all([copiesList(), titlesList()]);
      setCopies(copyRes.copies);
      setTitles(titleRes.titles);
    } catch (err: any) {
      setError(err.message || 'Failed to load copies');
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title_id || !form.accession_number) {
      setError('Title and accession number are required');
      return;
    }
    try {
      await copyCreate({
        title_id: Number(form.title_id),
        accession_number: form.accession_number,
        status: form.status,
        condition: form.condition || null,
        shelf_location: form.shelf_location || null,
      });
      setForm({
        title_id: '',
        accession_number: '',
        status: 'available',
        condition: '',
        shelf_location: '',
      });
      setAdding(false);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create copy');
    }
  }

  async function handleUpdate(id: number, updates: any) {
    try {
      await copyUpdate(id, updates);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update copy');
    }
  }

  const statuses = ['available', 'on_loan', 'in_library_use', 'lost', 'withdrawn'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Copies</h1>
        <p className="page-sub">Each physical copy needs a unique accession/barcode number.</p>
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
          + Add copy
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
              <select
                value={form.title_id}
                onChange={(e) => setForm({ ...form, title_id: e.target.value })}
                required
                style={{ width: '100%' }}
              >
                <option value="">Select title</option>
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Accession/barcode *
              </label>
              <input
                value={form.accession_number}
                onChange={(e) => setForm({ ...form, accession_number: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                style={{ width: '100%' }}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Condition
              </label>
              <input
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                placeholder="e.g. good"
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Shelf location
              </label>
              <input
                value={form.shelf_location}
                onChange={(e) => setForm({ ...form, shelf_location: e.target.value })}
                placeholder="e.g. A-12"
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Create copy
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
            <th>Accession number</th>
            <th>Title</th>
            <th>Status</th>
            <th>Condition</th>
            <th>Shelf location</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {copies.map((c) => {
            const title = titles.find((t) => t.id === c.title_id);
            return (
              <tr key={c.id}>
                <td>{c.accession_number}</td>
                <td>{title?.title ?? 'Unknown'}</td>
                <td>{c.status.replace(/_/g, ' ')}</td>
                <td>{c.condition ?? '—'}</td>
                <td>{c.shelf_location ?? '—'}</td>
                <td>
                  {['available', 'on_loan', 'in_library_use', 'lost', 'withdrawn'].map((s) => (
                    <button
                      key={s}
                      className="btn-primary"
                      onClick={() => handleUpdate(c.id, { status: s })}
                      style={{ fontSize: 11, padding: '3px 8px', marginRight: 4 }}
                    >
                      {s.replace(/_/g, ' ')}
                    </button>
                  ))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
