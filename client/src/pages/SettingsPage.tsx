import { useState, useEffect } from 'react';
import { settingsList, settingUpdate, Setting } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function SettingsPage() {
  const { staff } = useAuth();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [error, setError] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});

  const canManage = staff?.role === 'admin' || staff?.role === 'manager';

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const res = await settingsList();
      setSettings(res.settings);
    } catch (err: any) {
      setError(err.message || 'Failed to load settings');
    }
  }

  async function handleUpdate(key: string) {
    if (!canManage) {
      setError('Only admin or manager can change settings');
      return;
    }
    const value = editValues[key];
    if (value === undefined) {
      return;
    }
    try {
      await settingUpdate(key, value);
      setEditingKey(null);
      await loadSettings();
    } catch (err: any) {
      setError(err.message || 'Failed to update setting');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-sub">
          Configurable library rules. Values are demo defaults and are illustrative until staff
          confirm real policies.
        </p>
      </div>
      {!canManage && (
        <div
          className="status"
          style={{
            background: '#eef2fb',
            color: '#2a5a8c',
            borderColor: '#bcd2ee',
            marginBottom: 16,
          }}
        >
          You do not have permission to change settings (admin or manager required).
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
      <table className="table">
        <thead>
          <tr>
            <th>Key</th>
            <th>Value</th>
            <th>Note</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {settings.map((s) => (
            <tr key={s.key}>
              <td>{s.key}</td>
              <td>
                {editingKey === s.key ? (
                  <input
                    value={editValues[s.key] ?? s.value}
                    onChange={(e) => setEditValues({ ...editValues, [s.key]: e.target.value })}
                    style={{ width: 140 }}
                  />
                ) : (
                  s.value
                )}
              </td>
              <td>{s.note ?? '—'}</td>
              <td>
                {canManage ? (
                  editingKey === s.key ? (
                    <button
                      className="btn-primary"
                      onClick={() => handleUpdate(s.key)}
                      style={{ fontSize: 11, padding: '3px 8px' }}
                    >
                      Save
                    </button>
                  ) : (
                    <button
                      className="btn-primary"
                      onClick={() => {
                        setEditingKey(s.key);
                        setEditValues({ ...editValues, [s.key]: s.value });
                      }}
                      style={{ fontSize: 11, padding: '3px 8px' }}
                    >
                      Edit
                    </button>
                  )
                ) : (
                  <span style={{ fontSize: 11, color: '#5b6470' }}>—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
