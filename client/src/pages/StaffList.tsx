import { useState, useEffect } from 'react';
import { staffList, staffCreate, staffUpdate, staffSetPassword, StaffListItem } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function StaffList() {
  const { t } = useTranslation();
  const [staff, setStaff] = useState<StaffListItem[]>([]);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'manager' | 'librarian'>('librarian');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editField, setEditField] = useState<{
    fullName?: string;
    role?: string;
    isActive?: boolean;
  }>({});

  useEffect(() => {
    loadStaff();
  }, []);

  async function loadStaff() {
    try {
      const res = await staffList();
      setStaff(res.staff);
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await staffCreate({
        username: newUsername,
        password: newPassword,
        fullName: newFullName,
        role: newRole,
      });
      setNewUsername('');
      setNewPassword('');
      setNewFullName('');
      setAdding(false);
      await loadStaff();
    } catch (err: any) {
      setError(err.message || t('staffList.table.actions'));
    }
  }

  async function handleSave(id: number) {
    const fields = { ...editField };
    try {
      await staffUpdate(id, fields);
      setEditingId(null);
      setEditField({});
      await loadStaff();
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  async function handleSetPassword(id: number, password: string) {
    try {
      await staffSetPassword(id, password);
      await loadStaff();
    } catch (err: any) {
      setError(err.message || t('errors.serverError'));
    }
  }

  const roles = ['admin', 'manager', 'librarian'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('staffList.title')}</h1>
        <p className="page-sub">{t('staffList.subtitle')}</p>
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
          {t('staffList.addStaff')}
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
                {t('nav.username')}
              </label>
              <input
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder={t('staffList.usernamePlaceholder')}
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                {t('nav.role')}
              </label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as any)}
                style={{ width: '100%' }}
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('staffList.fullName')}
            </label>
            <input
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder={t('staffList.fullNamePlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              {t('staffList.password')}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t('staffList.passwordPlaceholder')}
              required
              style={{ width: '100%' }}
            />
          </div>
          <button type="submit" className="btn-primary">
            {t('staffList.createAccount')}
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
            <th>{t('staffList.table.username')}</th>
            <th>{t('staffList.table.fullName')}</th>
            <th>{t('staffList.table.role')}</th>
            <th>{t('staffList.table.active')}</th>
            <th>{t('staffList.table.actions')}</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((s) => (
            <tr key={s.id}>
              <td>{s.username}</td>
              <td>{s.full_name}</td>
              <td>{s.role}</td>
              <td>{s.is_active ? t('common.yes') : t('common.no')}</td>
              <td>
                {editingId === s.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input
                      value={editField.fullName ?? s.full_name}
                      onChange={(e) => setEditField({ ...editField, fullName: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                    <select
                      value={editField.role ?? s.role}
                      onChange={(e) => setEditField({ ...editField, role: e.target.value as any })}
                      style={{ fontSize: 12 }}
                    >
                      {roles.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="checkbox"
                        checked={editField.isActive ?? s.is_active}
                        onChange={(e) => setEditField({ ...editField, isActive: e.target.checked })}
                      />
                      {t('staffList.table.active')}
                    </label>
                    <button
                      className="btn-primary"
                      onClick={() => handleSave(s.id)}
                      style={{ fontSize: 12, padding: '4px 10px' }}
                    >
                      {t('common.save')}
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        setEditingId(null);
                        setEditField({});
                      }}
                      style={{
                        background: '#e4e9f0',
                        color: '#1c2430',
                        fontSize: 12,
                        padding: '4px 10px',
                      }}
                    >
                      {t('common.cancel')}
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        setEditingId(s.id);
                        setEditField({});
                      }}
                      style={{ fontSize: 12, padding: '4px 10px', marginRight: 6 }}
                    >
                      {t('staffList.edit')}
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        const p = window.prompt(t('staffList.passwordPrompt'));
                        if (p) handleSetPassword(s.id, p);
                      }}
                      style={{ fontSize: 12, padding: '4px 10px' }}
                    >
                      {t('staffList.setPassword')}
                    </button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
