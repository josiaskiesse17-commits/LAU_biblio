import { useState, useEffect } from 'react';
import { acquisitionsList, acquisitionCreate, titlesList, Title } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function AcquisitionList() {
  const { t } = useTranslation();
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
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title_id || !form.acquisition_date) {
      setError(t('acquisitions.errorSelectCopyStudent'));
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
      setError(err.message || t('errors.serverError'));
    }
  }

  const sources = ['purchase', 'donation', 'transfer', 'replacement'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('acquisitions.title')}</h1>
        <p className="page-sub">{t('acquisitions.subtitle')}</p>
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
          {t('acquisitions.addAcquisition')}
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
                {t('acquisitions.titleLabel')} *
              </label>
              <select
                value={form.title_id}
                onChange={(e) => setForm({ ...form, title_id: e.target.value })}
                required
                style={{ width: '100%' }}
              >
                <option value="">{t('acquisitions.titlePlaceholder')}</option>
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('acquisitions.source')} *
              </label>
              <select
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value as any })}
                required
                style={{ width: '100%' }}
              >
                {sources.map((s) => (
                  <option key={s} value={s}>
                    {t(`acquisitions.sources.${s}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('acquisitions.acquisitionDate')} *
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
                {t('acquisitions.supplierDonor')}
              </label>
              <input
                value={form.supplier_donor}
                onChange={(e) => setForm({ ...form, supplier_donor: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('acquisitions.cost')}
              </label>
              <input
                type="number"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                placeholder={t('acquisitions.costPlaceholder')}
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            {t('acquisitions.recordAcquisition')}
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
            <th>{t('acquisitions.table.date')}</th>
            <th>{t('acquisitions.table.title')}</th>
            <th>{t('acquisitions.table.source')}</th>
            <th>{t('acquisitions.table.supplierDonor')}</th>
            <th>{t('acquisitions.table.cost')}</th>
          </tr>
        </thead>
        <tbody>
          {acquisitions.map((a) => (
            <tr key={a.id}>
              <td>{a.acquisition_date}</td>
              <td>{a.title ?? t('copyList.table.unknown')}</td>
              <td>{t(`acquisitions.sources.${a.source}`)}</td>
              <td>{a.supplier_donor ?? t('common.na')}</td>
              <td>{a.cost !== null ? a.cost.toFixed(2) : t('common.na')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
