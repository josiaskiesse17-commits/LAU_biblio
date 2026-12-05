import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { authResetPassword } from '../lib/api';

export default function SignIn() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetUsername, setResetUsername] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetError, setResetError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');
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
      setError(err.message || 'Sign-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    setResetSubmitting(true);
    try {
      await authResetPassword(resetUsername, resetPassword);
      setResetSuccess(`Password reset for ${resetUsername}`);
      setResetUsername('');
      setResetPassword('');
    } catch (err: any) {
      setResetError(err.message || 'Password reset failed');
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="page-header">
          <h1 className="page-title">Sign in</h1>
          <p className="page-sub">Enter your staff username and password.</p>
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
            Setup is already complete. Sign in with your administrator account.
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
              Username
            </label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              style={{ width: '100%' }}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
          <h2
            style={{
              fontSize: 14,
              fontWeight: 700,
              marginBottom: 8,
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              color: '#5b6470',
            }}
          >
            Reset admin password
          </h2>
          <p style={{ fontSize: 12, color: '#5b6470', marginBottom: 12 }}>
            Only works when no one is signed in. Does not delete any library data.
          </p>
          {resetError && (
            <div
              className="status"
              style={{
                background: '#fbeaea',
                color: '#b33a3a',
                borderColor: '#e3a5a5',
                marginBottom: 12,
              }}
            >
              {resetError}
            </div>
          )}
          {resetSuccess && (
            <div
              className="status"
              style={{
                background: '#e8f5ec',
                color: '#2f7d4f',
                borderColor: '#a7d7bd',
                marginBottom: 12,
              }}
            >
              {resetSuccess}
            </div>
          )}
          <form
            onSubmit={handleResetSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div>
              <label
                htmlFor="reset-username"
                style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
              >
                Username
              </label>
              <input
                id="reset-username"
                value={resetUsername}
                onChange={(e) => setResetUsername(e.target.value)}
                placeholder="Username"
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label
                htmlFor="reset-password"
                style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
              >
                New password (min 8 chars)
              </label>
              <input
                id="reset-password"
                type="password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="New password"
                required
                style={{ width: '100%' }}
              />
            </div>
            <button type="submit" className="btn-primary" disabled={resetSubmitting}>
              {resetSubmitting ? 'Resetting…' : 'Reset password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
