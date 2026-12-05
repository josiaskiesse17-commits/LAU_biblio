import { useState, useEffect } from 'react';
import { auditList, AuditEvent } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function AuditLog() {
  const { t } = useTranslation();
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
      setError(err.message || t('auditLog.errorLoad'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('auditLog.title')}</h1>
        <p className="page-sub">{t('auditLog.subtitle')}</p>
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
            <th>{t('auditLog.table.time')}</th>
            <th>{t('auditLog.table.staff')}</th>
            <th>{t('auditLog.table.action')}</th>
            <th>{t('auditLog.table.target')}</th>
            <th>{t('auditLog.table.detail')}</th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                {t('auditLog.noEvents')}
              </td>
            </tr>
          ) : (
            events.map((e) => (
              <tr key={e.id}>
                <td>{e.occurred_at}</td>
                <td>{e.staff_username ?? t('common.system')}</td>
                <td>{e.action.replace(/_/g, ' ')}</td>
                <td>{e.target ?? t('common.na')}</td>
                <td>{e.detail ?? t('common.na')}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
