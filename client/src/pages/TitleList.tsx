import { useState, useEffect } from 'react';
import { titlesList, titleCreate, Title } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function TitleList() {
  const { t } = useTranslation();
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
      setError(err.message || t('errors.serverError'));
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
      setError(err.message || t('errors.serverError'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('titleList.pageTitle')}</h1>
        <p className="page-sub">{t('titleList.subtitle')}</p>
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
          {t('titleList.addTitle')}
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
                {t('titleList.title')} *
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
                {t('titleList.authors')} *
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
                {t('titleList.isbn')}
              </label>
              <input
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('titleList.subject')}
              </label>
              <input
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('titleList.publisher')}
              </label>
              <input
                value={form.publisher}
                onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('titleList.year')}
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
              {t('titleList.language')}
            </label>
            <input
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('titleList.notes')}
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              style={{ width: '100%', height: 80 }}
            />
          </div>
          <button type="submit" className="btn-primary">
            {t('titleList.createTitle')}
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
            <th>{t('titleList.table.title')}</th>
            <th>{t('titleList.table.authors')}</th>
            <th>{t('titleList.table.isbn')}</th>
            <th>{t('titleList.table.subject')}</th>
            <th>{t('titleList.table.publisher')}</th>
            <th>{t('titleList.table.year')}</th>
            <th>{t('titleList.table.language')}</th>
            <th>{t('titleList.table.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {titles.map((title) => (
            <tr key={title.id}>
              <td>{title.title}</td>
              <td>{title.authors}</td>
              <td>{title.isbn ?? t('common.na')}</td>
              <td>{title.subject ?? t('common.na')}</td>
              <td>{title.publisher ?? t('common.na')}</td>
              <td>{title.publication_year ?? t('common.na')}</td>
              <td>{title.language ?? t('common.na')}</td>
              <td>{t('common.na')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
