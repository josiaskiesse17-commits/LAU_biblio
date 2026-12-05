import { useState, useEffect } from 'react';
import { auditList, AuditEvent } from '../lib/api';

export default function AuditLog() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAudit();
  }, []);

  async function loadAudit() {
    try {
      const res = await auditList();
      setEvents(res.events);
    } catch (err: any) {
      setError(err.message || 'Failed to load audit events');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Audit log</h1>
        <p className="page-sub">Records who did what and when.</p>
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
      <table className="table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Staff</th>
            <th>Action</th>
            <th>Target</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: '#5b6470' }}>
                No audit events recorded yet.
              </td>
            </tr>
          ) : (
            events.map((e) => (
              <tr key={e.id}>
                <td>{e.occurred_at}</td>
                <td>{e.staff_username ?? 'System'}</td>
                <td>{e.action}</td>
                <td>{e.target ?? '—'}</td>
                <td>{e.detail ?? '—'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
