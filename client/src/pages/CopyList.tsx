import { useState, useEffect } from 'react';
import { copiesList, copyCreate, copyUpdate, Title } from '../lib/api';
import { titlesList } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function CopyList() {
  const { t } = useTranslation();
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
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.title_id || !form.accession_number) {
      setError(t('copyList.errorSelectCopyStudent'));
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
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleUpdate(id: number, updates: any) {
    try {
      await copyUpdate(id, updates);
      await loadData();
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  const statuses = ['available', 'on_loan', 'in_library_use', 'lost', 'withdrawn'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('copyList.title')}</h1>
        <p className="page-sub">{t('copyList.subtitle')}</p>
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
          {t('copyList.addCopy')}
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
                {t('copyList.titleLabel')} *
              </label>
              <select
                value={form.title_id}
                onChange={(e) => setForm({ ...form, title_id: e.target.value })}
                required
                style={{ width: '100%' }}
              >
                <option value="">{t('copyList.titlePlaceholder')}</option>
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('copyList.accessionNumber')} *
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
                {t('copyList.status')}
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                style={{ width: '100%' }}
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {t(`copyList.statuses.${s}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('copyList.condition')}
              </label>
              <input
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                placeholder={t('copyList.conditionPlaceholder')}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('copyList.shelfLocation')}
              </label>
              <input
                value={form.shelf_location}
                onChange={(e) => setForm({ ...form, shelf_location: e.target.value })}
                placeholder={t('copyList.shelfPlaceholder')}
                style={{ width: '100%' }}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">
            {t('copyList.createCopy')}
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
            <th>{t('copyList.table.accessionNumber')}</th>
            <th>{t('copyList.table.title')}</th>
            <th>{t('copyList.table.status')}</th>
            <th>{t('copyList.table.condition')}</th>
            <th>{t('copyList.table.shelfLocation')}</th>
            <th>{t('copyList.table.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {copies.map((c) => {
            const title = titles.find((t) => t.id === c.title_id);
            return (
              <tr key={c.id}>
                <td>{c.accession_number}</td>
                <td>{title?.title ?? t('copyList.table.unknown')}</td>
                <td>{t(`copyList.statuses.${c.status}`)}</td>
                <td>{c.condition ?? t('common.na')}</td>
                <td>{c.shelf_location ?? t('common.na')}</td>
                <td>
                  {statuses.map((s) => (
                    <button
                      key={s}
                      className="btn-primary"
                      onClick={() => handleUpdate(c.id, { status: s })}
                      style={{ fontSize: 11, padding: '3px 8px', marginRight: 4 }}
                    >
                      {t(`copyList.statuses.${s}`)}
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
