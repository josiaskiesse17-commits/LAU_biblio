import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../context/LanguageContext';

export default function SignIn() {
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const setupAlreadyDone = new URLSearchParams(search).get('setup') === 'done';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signIn(username, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || t('errors.notSignedIn'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="page-header">
          <h1 className="page-title">{t('signIn.title')}</h1>
          <p className="page-sub">{t('signIn.subtitle')}</p>
        </div>
        {setupAlreadyDone && (
          <div
            className="status"
            style={{
              background: '#eef2fb',
              color: '#2a5a8c',
              borderColor: '#bcd2ee',
              marginBottom: 16,
            }}
          >
            {t('signIn.setupDone')}
          </div>
        )}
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
              {t('nav.username')}
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('signIn.usernamePlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              {t('nav.password')}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('signIn.passwordPlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? t('signIn.signingIn') : t('signIn.signIn')}
          </button>
        </form>
      </div>
    </div>
  );
}
