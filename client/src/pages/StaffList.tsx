import { useState, useEffect } from 'react';
import { staffList, staffCreate, staffUpdate, staffSetPassword, StaffListItem } from '../lib/api';

export default function StaffList() {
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
      setError(err.message || 'Failed to load staff');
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
      setError(err.message || 'Failed to create staff');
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
      setError(err.message || 'Failed to update staff');
    }
  }

  async function handleSetPassword(id: number, password: string) {
    try {
      await staffSetPassword(id, password);
      await loadStaff();
    } catch (err: any) {
      setError(err.message || 'Failed to set password');
    }
  }

  const roles = ['admin', 'manager', 'librarian'] as const;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Staff accounts</h1>
        <p className="page-sub">Admin can create, edit, and deactivate staff accounts.</p>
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
          + Add staff member
        </button>
      )}
      {adding && (
        <form
          onSubmit={handleAdd}
          style={{
            maxWidth: 420,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Username
              </label>
              <input
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username"
                required
                style={{ width: '100%' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
                Role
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
              Full name
            </label>
            <input
              value={newFullName}
              onChange={(e) => setNewFullName(e.target.value)}
              placeholder="Full name"
              required
              style={{ width: '100%' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 }}>
              Password (min 8 chars)
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password"
              required
              style={{ width: '100%' }}
            />
          </div>
          <button type="submit" className="btn-primary">
            Create account
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setAdding(false)}
            style={{ background: '#e4e9f0', color: '#1c2430', marginLeft: 8 }}
          >
            Cancel
          </button>
        </form>
      )}
      <table className="table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Full name</th>
            <th>Role</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((s) => (
            <tr key={s.id}>
              <td>{s.username}</td>
              <td>{s.full_name}</td>
              <td>{s.role}</td>
              <td>{s.is_active ? 'Yes' : 'No'}</td>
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
                      Active
                    </label>
                    <button
                      className="btn-primary"
                      onClick={() => handleSave(s.id)}
                      style={{ fontSize: 12, padding: '4px 10px' }}
                    >
                      Save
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
                      Cancel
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
                      Edit
                    </button>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        const p = window.prompt('New password (min 8 chars):');
                        if (p) handleSetPassword(s.id, p);
                      }}
                      style={{ fontSize: 12, padding: '4px 10px' }}
                    >
                      Set password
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
