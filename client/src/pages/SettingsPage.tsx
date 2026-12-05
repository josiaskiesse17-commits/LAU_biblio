import { useState, useEffect } from 'react';
import { settingsList, settingUpdate, Setting, backupExport, backupRestore } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';

export default function SettingsPage() {
  const { t } = useTranslation();
  const { staff } = useAuth();
  const [settings, setSettings] = useState<Setting[]>([]);
  const [error, setError] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);

  const canManage = staff?.role === 'admin' || staff?.role === 'manager';
  const isAdmin = staff?.role === 'admin';

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      const res = await settingsList();
      setSettings(res.settings);
    } catch (err: any) {
      setError(err.message || t('settings.failedLoadSettings'));
    }
  }

  async function handleUpdate(key: string) {
    if (!canManage) {
      setError(t('settings.onlyAdminChangeSettings'));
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
      setError(err.message || t('settings.failedUpdateSetting'));
    }
  }

  async function handleBackup() {
    if (!isAdmin) {
      setError(t('settings.onlyAdminBackup'));
      return;
    }
    setError('');
    setBackupLoading(true);
    try {
      await backupExport();
    } catch (err: any) {
      setError(err.message || t('settings.backupFailed'));
    } finally {
      setBackupLoading(false);
    }
  }

  async function handleRestore() {
    if (!isAdmin) {
      setError(t('settings.onlyAdminRestore'));
      return;
    }
    if (!restoreFile) {
      setError(t('settings.selectFile'));
      return;
    }
    setRestoreConfirm(false);
    setError('');
    setRestoreLoading(true);
    try {
      await backupRestore(restoreFile);
      setRestoreFile(null);
      await loadSettings();
    } catch (err: any) {
      setError(err.message || t('settings.restoreFailed'));
    } finally {
      setRestoreLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('settings.title')}</h1>
        <p className="page-sub">{t('settings.subtitle')}</p>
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
          {t('settings.noPermission')}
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
            <th>{t('settings.table.key')}</th>
            <th>{t('settings.table.value')}</th>
            <th>{t('settings.table.note')}</th>
            <th>{t('settings.table.actions')}</th>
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
              <td>{s.note ?? t('common.na')}</td>
              <td>
                {canManage ? (
                  editingKey === s.key ? (
                    <button
                      className="btn-primary"
                      onClick={() => handleUpdate(s.key)}
                      style={{ fontSize: 11, padding: '3px 8px' }}
                    >
                      {t('settings.save')}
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
                      {t('settings.edit')}
                    </button>
                  )
                ) : (
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                    {t('common.na')}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isAdmin && (
        <section style={{ marginTop: 40 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
            {t('settings.backupRestore')}
          </h2>
          <p className="page-sub" style={{ marginBottom: 16 }}>
            {t('settings.backupRestoreDesc')}
          </p>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
            <button className="btn-primary" onClick={handleBackup} disabled={backupLoading}>
              {backupLoading ? t('reports.exporting') : t('settings.downloadBackup')}
            </button>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: 'var(--color-text-muted)',
              }}
            >
              {t('settings.restoreFromFile')}
              <input
                type="file"
                accept=".db"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setRestoreFile(f);
                  setRestoreConfirm(!!f);
                }}
                disabled={restoreLoading}
              />
            </label>
            {restoreFile && (
              <>
                <span style={{ fontSize: 12, color: '#b33a3a' }}>
                  {t('settings.restoreWarning')}
                </span>
                <button
                  className="btn-primary"
                  onClick={handleRestore}
                  disabled={restoreLoading || !restoreConfirm}
                  style={{
                    background: '#b33a3a',
                    color: '#fff',
                    marginLeft: 12,
                  }}
                >
                  {restoreLoading ? t('settings.restoring') : t('settings.confirmRestore')}
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
