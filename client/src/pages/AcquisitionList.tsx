import { useState, useEffect } from 'react';
import { acquisitionsList, acquisitionCreate, titlesList, Title } from '../lib/api';

export default function AcquisitionList() {
  const [acquisitions, setAcquisitions] = useState<any[]>([]);
  const [titles, setTitles] = useState<Title[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    title_id: '',
    source: 'purchase' as const,
    acquisition_date: '',
    supplier_donor: '',
    cost: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [acqRes, titleRes] = await Promise.all([acquisitionsList(), titlesList()]);
      setAcquisitions(acqRes.acquisitions);
      setTitles(titleRes.titles);
    } catch (err: any) {
      setError(err.message || 'Failed to load acquisitions');
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title_id || !form.acquisition_date) {
      setError('Title and acquisition date are required');
      return;
    }
    try {
      await acquisitionCreate({
        title_id: Number(form.title_id),
        source: form.source,
        acquisition_date: form.acquisition_date,
        supplier_donor: form.supplier_donor || null,
        cost: form.cost ? Number(form.cost) : null,
      });
      setForm({
        title_id: '',
        source: 'purchase',
        acquisition_date: '',
        supplier_donor: '',
        cost: '',
      });
      setAdding(false);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to create acquisition');
    }
  }

  const sources = ['purchase', 'donation', 'transfer', 'replacement'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Acquisitions</h1>
        <p className="page-sub">Register purchases and donations for catalogue titles.</p>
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
          + Record acquisition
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
                Source *
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value as any })}
                required
                style={{ width: '100%' }}
              >
                {sources.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Acquisition date *
              </label>
              <input
                type="date"
                value={form.acquisition_date}
                onChange={(e) => setForm({ ...form, acquisition_date: e.target.value })}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Supplier / donor
              </label>
              <input
                value={form.supplier_donor}
                onChange={(e) => setForm({ ...form, supplier_donor: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Cost
              </label>
              <input
                type="number"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                placeholder="0.00"
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Record acquisition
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
            <th>Date</th>
            <th>Title</th>
            <th>Source</th>
            <th>Supplier / donor</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          {acquisitions.map((a) => (
            <tr key={a.id}>
              <td>{a.acquisition_date}</td>
              <td>{a.title ?? 'Unknown'}</td>
              <td>{a.source}</td>
              <td>{a.supplier_donor ?? '—'}</td>
              <td>{a.cost !== null ? a.cost.toFixed(2) : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
