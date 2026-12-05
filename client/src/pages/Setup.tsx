import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function Setup() {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { setup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await setup(username, password, fullName);
      navigate('/');
    } catch (err: any) {
      setError(err.message || t('setup.setupFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="page-header">
          <h1 className="page-title">{t('setup.title')}</h1>
          <p className="page-sub">{t('setup.subtitle')}</p>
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
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label
              htmlFor="username"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              {t('setup.username')}
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('setup.usernamePlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label
              htmlFor="fullName"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              {t('setup.fullName')}
            </label>
            <input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t('setup.fullNamePlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              {t('setup.password')}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('setup.passwordPlaceholder')}
              required
              style={{ width: '100%' }}
            />
            <p style={{ margin: 0, fontSize: 12, color: 'var(--color-text-muted)' }}>
              {t('setup.passwordNote')}
            </p>
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? t('setup.creatingAccount') : t('setup.createAdminAccount')}
          </button>
        </form>
      </div>
    </div>
  );
}
