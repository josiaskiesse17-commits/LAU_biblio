import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Setup() {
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
      setError(err.message || 'Setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="auth-card">
        <div className="page-header">
          <h1 className="page-title">First-run admin setup</h1>
          <p className="page-sub">
            Create the initial administrator account. This can only be done once, before any staff
            accounts exist.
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
              placeholder="e.g. admin"
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label
              htmlFor="fullName"
              style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 13 }}
            >
              Full name
            </label>
            <input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Library Administrator"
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
              placeholder="At least 8 characters"
              required
              style={{ width: '100%' }}
            />
            <p style={{ margin: 0, fontSize: 12, color: '#5b6470' }}>
              Password is stored as a salted hash. No default password is shipped.
            </p>
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create admin account'}
          </button>
        </form>
      </div>
    </div>
  );
}
