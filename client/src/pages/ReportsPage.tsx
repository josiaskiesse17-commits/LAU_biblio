import { useState, useEffect } from 'react';
import {
  reportsInventory,
  reportsCirculation,
  reportsOverdue,
  reportsVisits,
  reportsVisitsByPurpose,
  backupExport,
  InventoryRow,
  CirculationRow,
  VisitsRow,
  VisitsByPurpose,
} from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

type ReportTab = 'inventory' | 'circulation' | 'overdue' | 'visits';

function formatDate(date: string | null, t: (key: string) => string): string {
  if (!date) {
    return t('common.na');
  }
  return new Date(date).toLocaleString();
}

function formatDateOnly(date: string | null, t: (key: string) => string): string {
  if (!date) {
    return t('common.na');
  }
  return new Date(date).toLocaleDateString();
}

export default function ReportsPage() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<ReportTab>('inventory');
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [circulation, setCirculation] = useState<CirculationRow[]>([]);
  const [overdue, setOverdue] = useState<CirculationRow[]>([]);
  const [visits, setVisits] = useState<VisitsRow[]>([]);
  const [visitsByPurpose, setVisitsByPurpose] = useState<VisitsByPurpose[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const TABS: { key: ReportTab; labelKey: string }[] = [
    { key: 'inventory', labelKey: 'reports.tabs.inventory' },
    { key: 'circulation', labelKey: 'reports.tabs.circulation' },
    { key: 'overdue', labelKey: 'reports.tabs.overdue' },
    { key: 'visits', labelKey: 'reports.tabs.visits' },
  ];

  useEffect(() => {
    loadAll();
  }, [tab, startDate, endDate]);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      if (tab === 'inventory') {
        const res = await reportsInventory(startDate || undefined, endDate || undefined);
        setInventory(res.inventory);
      } else if (tab === 'circulation') {
        const res = await reportsCirculation(startDate || undefined, endDate || undefined);
        setCirculation(res.circulation);
      } else if (tab === 'overdue') {
        const res = await reportsOverdue();
        setOverdue(res.overdue);
      } else if (tab === 'visits') {
        const [visitsRes, purposeRes] = await Promise.all([
          reportsVisits(startDate || undefined, endDate || undefined),
          reportsVisitsByPurpose(),
        ]);
        setVisits(visitsRes.visits);
        setVisitsByPurpose(purposeRes.visitsByPurpose);
      }
    } catch (err: any) {
      setError(err.message || t('reports.errorLoad'));
    } finally {
      setLoading(false);
    }
  }

  async function handleExport() {
    setError('');
    setSuccess('');
    try {
      let url: string;
      if (tab === 'inventory') {
        url = '/api/reports/inventory/export';
      } else if (tab === 'circulation') {
        url = '/api/reports/circulation/export';
      } else if (tab === 'overdue') {
        url = '/api/reports/overdue/export';
      } else {
        url = '/api/reports/visits/export';
      }
      const qs = new URLSearchParams();
      if (startDate) qs.set('start', startDate);
      if (endDate) qs.set('end', endDate);
      if (qs.toString()) {
        url += '?' + qs.toString();
      }
      const res = await fetch(url);
      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        throw new Error(detail || `Export failed (${res.status})`);
      }
      const blob = await res.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${tab}_report.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);
      setSuccess(t('reports.successExport'));
    } catch (err: any) {
      setError(err.message || t('reports.errorExport'));
    }
  }

  async function handleBackup() {
    setError('');
    setSuccess('');
    try {
      await backupExport();
      setSuccess(t('reports.successBackup'));
    } catch (err: any) {
      setError(err.message || t('reports.errorExport'));
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('reports.title')}</h1>
        <p className="page-sub">{t('reports.subtitle')}</p>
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
      {success && (
        <div
          className="status"
          style={{
            background: '#e8f5ec',
            color: '#2f7d4f',
            borderColor: '#a7d7bd',
            marginBottom: 16,
          }}
        >
          {success}
        </div>
      )}

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {TABS.map((tabItem) => (
          <button
            key={tabItem.key}
            className={`btn-primary ${tab === tabItem.key ? '' : ''}`}
            onClick={() => setTab(tabItem.key)}
            style={{
              background: tab === tabItem.key ? 'var(--color-accent)' : '#fff',
              color: tab === tabItem.key ? '#fff' : 'var(--color-text)',
              border: tab === tabItem.key ? 'none' : '1px solid var(--color-border)',
            }}
          >
            {t(tabItem.labelKey)}
          </button>
        ))}
        <button
          className="btn-primary"
          onClick={handleExport}
          disabled={loading}
          style={{ marginLeft: 'auto' }}
        >
          {loading ? t('reports.exporting') : t('reports.exportCsv')}
        </button>
        <button
          className="btn-primary"
          onClick={handleBackup}
          disabled={loading}
          style={{ marginLeft: 8 }}
        >
          {loading ? t('reports.backingUp') : t('reports.downloadBackup')}
        </button>
      </div>

      {tab === 'inventory' && (
        <section>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                padding: 12,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {t('reports.stats.totalTitles')}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{inventory.length}</div>
            </div>
            <div
              style={{
                padding: 12,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {t('reports.stats.totalCopies')}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.total_copies, 0)}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {t('reports.stats.available')}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.available, 0)}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {t('reports.stats.onLoan')}
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.on_loan, 0)}
              </div>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>{t('reports.table.inventory.title')}</th>
                <th>{t('reports.table.inventory.authors')}</th>
                <th>{t('reports.table.inventory.subject')}</th>
                <th>{t('reports.table.inventory.total')}</th>
                <th>{t('reports.table.inventory.available')}</th>
                <th>{t('reports.table.inventory.onLoan')}</th>
                <th>{t('reports.table.inventory.inUse')}</th>
                <th>{t('reports.table.inventory.lost')}</th>
                <th>{t('reports.table.inventory.withdrawn')}</th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('reports.noInventoryRecords')}
                  </td>
                </tr>
              ) : (
                inventory.map((r) => (
                  <tr key={r.title}>
                    <td>{r.title}</td>
                    <td>{r.authors}</td>
                    <td>{r.subject ?? t('common.na')}</td>
                    <td>{r.total_copies}</td>
                    <td>{r.available}</td>
                    <td>{r.on_loan}</td>
                    <td>{r.in_library_use}</td>
                    <td>{r.lost}</td>
                    <td>{r.withdrawn}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'circulation' && (
        <section>
          <table className="table">
            <thead>
              <tr>
                <th>{t('reports.table.circulation.loanId')}</th>
                <th>{t('reports.table.circulation.accession')}</th>
                <th>{t('reports.table.circulation.title')}</th>
                <th>{t('reports.table.circulation.student')}</th>
                <th>{t('reports.table.circulation.checkedOut')}</th>
                <th>{t('reports.table.circulation.dueDate')}</th>
                <th>{t('reports.table.circulation.returned')}</th>
                <th>{t('reports.table.circulation.status')}</th>
                <th>{t('reports.table.circulation.renewals')}</th>
              </tr>
            </thead>
            <tbody>
              {circulation.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('reports.noCirculationRecords')}
                  </td>
                </tr>
              ) : (
                circulation.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.accession_number}</td>
                    <td>{r.title}</td>
                    <td>{r.student_name}</td>
                    <td>{formatDateOnly(r.checked_out_at, t)}</td>
                    <td>{formatDateOnly(r.due_date, t)}</td>
                    <td>{formatDateOnly(r.returned_at, t)}</td>
                    <td>{r.status.replace(/_/g, ' ')}</td>
                    <td>{r.renewal_count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'overdue' && (
        <section>
          <table className="table">
            <thead>
              <tr>
                <th>{t('reports.table.overdue.loanId')}</th>
                <th>{t('reports.table.overdue.accession')}</th>
                <th>{t('reports.table.overdue.title')}</th>
                <th>{t('reports.table.overdue.student')}</th>
                <th>{t('reports.table.overdue.checkedOut')}</th>
                <th>{t('reports.table.overdue.dueDate')}</th>
                <th>{t('reports.table.overdue.renewals')}</th>
              </tr>
            </thead>
            <tbody>
              {overdue.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    {t('reports.noOverdueLoans')}
                  </td>
                </tr>
              ) : (
                overdue.map((r) => (
                  <tr key={r.id} style={{ background: '#fbeaea' }}>
                    <td>{r.id}</td>
                    <td>{r.accession_number}</td>
                    <td>{r.title}</td>
                    <td>{r.student_name}</td>
                    <td>{formatDateOnly(r.checked_out_at, t)}</td>
                    <td>{formatDateOnly(r.due_date, t)}</td>
                    <td>{r.renewal_count}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'visits' && (
        <>
          <section style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
              {t('reports.visitsByPurpose')}
            </h2>
            <table className="table">
              <thead>
                <tr>
                  <th>{t('reports.table.visitsByPurpose.purpose')}</th>
                  <th>{t('reports.table.visitsByPurpose.count')}</th>
                </tr>
              </thead>
              <tbody>
                {visitsByPurpose.length === 0 ? (
                  <tr>
                    <td
                      colSpan={2}
                      style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}
                    >
                      {t('reports.noVisitRecords')}
                    </td>
                  </tr>
                ) : (
                  visitsByPurpose.map((v) => (
                    <tr key={v.purpose}>
                      <td>{v.purpose.replace(/_/g, ' ')}</td>
                      <td>{v.count}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>

          <section>
            <table className="table">
              <thead>
                <tr>
                  <th>{t('reports.table.visits.visitId')}</th>
                  <th>{t('reports.table.visits.checkedIn')}</th>
                  <th>{t('reports.table.visits.checkedOut')}</th>
                  <th>{t('reports.table.visits.purpose')}</th>
                  <th>{t('reports.table.visits.student')}</th>
                  <th>{t('reports.table.visits.staff')}</th>
                </tr>
              </thead>
              <tbody>
                {visits.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}
                    >
                      {t('reports.noVisitRecords')}
                    </td>
                  </tr>
                ) : (
                  visits.map((v) => (
                    <tr key={v.id}>
                      <td>{v.id}</td>
                      <td>{formatDate(v.checked_in_at, t)}</td>
                      <td>{formatDate(v.checked_out_at, t)}</td>
                      <td>{v.purpose.replace(/_/g, ' ')}</td>
                      <td>{v.student_name ?? t('common.na')}</td>
                      <td>{v.staff_name ?? t('common.na')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>
        </>
      )}

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-muted)' }}>
          {t('reports.from')}
        </label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          style={{ fontSize: 13, padding: '6px 10px' }}
        />
        <label
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--color-text-muted)',
            marginLeft: 16,
          }}
        >
          {t('reports.to')}
        </label>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          style={{ fontSize: 13, padding: '6px 10px' }}
        />
      </div>
    </div>
  );
}
