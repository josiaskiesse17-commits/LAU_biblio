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

type ReportTab = 'inventory' | 'circulation' | 'overdue' | 'visits';

function formatDate(date: string | null): string {
  if (!date) {
    return '—';
  }
  return new Date(date).toLocaleString();
}

function formatDateOnly(date: string | null): string {
  if (!date) {
    return '—';
  }
  return new Date(date).toLocaleDateString();
}

export default function ReportsPage() {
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

  const TABS: { key: ReportTab; label: string }[] = [
    { key: 'inventory', label: 'Inventory by Title' },
    { key: 'circulation', label: 'Circulation' },
    { key: 'overdue', label: 'Overdue Loans' },
    { key: 'visits', label: 'Visits' },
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
      setError(err.message || 'Failed to load report');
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
        url = `/api/reports/inventory/export`;
      } else if (tab === 'circulation') {
        url = `/api/reports/circulation/export`;
      } else if (tab === 'overdue') {
        url = `/api/reports/overdue/export`;
      } else {
        url = `/api/reports/visits/export`;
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
      setSuccess('Export downloaded');
    } catch (err: any) {
      setError(err.message || 'Export failed');
    }
  }

  async function handleBackup() {
    setError('');
    setSuccess('');
    try {
      await backupExport();
      setSuccess('Backup downloaded');
    } catch (err: any) {
      setError(err.message || 'Backup failed');
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Reports</h1>
        <p className="page-sub">Filter by date and export any report as CSV.</p>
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
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`btn-primary ${tab === t.key ? '' : ''}`}
            onClick={() => setTab(t.key)}
            style={{
              background: tab === t.key ? 'var(--color-accent)' : '#fff',
              color: tab === t.key ? '#fff' : 'var(--color-text)',
              border: tab === t.key ? 'none' : '1px solid var(--color-border)',
            }}
          >
            {t.label}
          </button>
        ))}
        <button
          className="btn-primary"
          onClick={handleExport}
          disabled={loading}
          style={{ marginLeft: 'auto' }}
        >
          {loading ? 'Exporting…' : 'Export CSV'}
        </button>
        <button
          className="btn-primary"
          onClick={handleBackup}
          disabled={loading}
          style={{ marginLeft: 8 }}
        >
          {loading ? 'Backing up…' : 'Download Backup'}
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
                background: '#fff',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: '#5b6470',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Total Titles
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{inventory.length}</div>
            </div>
            <div
              style={{
                padding: 12,
                background: '#fff',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: '#5b6470',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Total Copies
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.total_copies, 0)}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                background: '#fff',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: '#5b6470',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                Available
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.available, 0)}
              </div>
            </div>
            <div
              style={{
                padding: 12,
                background: '#fff',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius)',
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: '#5b6470',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                On Loan
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>
                {inventory.reduce((sum, r) => sum + r.on_loan, 0)}
              </div>
            </div>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Authors</th>
                <th>Subject</th>
                <th>Total</th>
                <th>Available</th>
                <th>On Loan</th>
                <th>In Use</th>
                <th>Lost</th>
                <th>Withdrawn</th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No inventory records.
                  </td>
                </tr>
              ) : (
                inventory.map((r) => (
                  <tr key={r.title}>
                    <td>{r.title}</td>
                    <td>{r.authors}</td>
                    <td>{r.subject ?? '—'}</td>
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
                <th>Loan ID</th>
                <th>Accession</th>
                <th>Title</th>
                <th>Student</th>
                <th>Checked Out</th>
                <th>Due Date</th>
                <th>Returned</th>
                <th>Status</th>
                <th>Renewals</th>
              </tr>
            </thead>
            <tbody>
              {circulation.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No circulation records.
                  </td>
                </tr>
              ) : (
                circulation.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.accession_number}</td>
                    <td>{r.title}</td>
                    <td>{r.student_name}</td>
                    <td>{formatDateOnly(r.checked_out_at)}</td>
                    <td>{formatDateOnly(r.due_date)}</td>
                    <td>{formatDateOnly(r.returned_at)}</td>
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
                <th>Loan ID</th>
                <th>Accession</th>
                <th>Title</th>
                <th>Student</th>
                <th>Checked Out</th>
                <th>Due Date</th>
                <th>Renewals</th>
              </tr>
            </thead>
            <tbody>
              {overdue.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#5b6470' }}>
                    No overdue loans.
                  </td>
                </tr>
              ) : (
                overdue.map((r) => (
                  <tr key={r.id} style={{ background: '#fbeaea' }}>
                    <td>{r.id}</td>
                    <td>{r.accession_number}</td>
                    <td>{r.title}</td>
                    <td>{r.student_name}</td>
                    <td>{formatDateOnly(r.checked_out_at)}</td>
                    <td>{formatDateOnly(r.due_date)}</td>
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
            <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Visits by Purpose</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Purpose</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {visitsByPurpose.length === 0 ? (
                  <tr>
                    <td colSpan={2} style={{ textAlign: 'center', color: '#5b6470' }}>
                      No visit records.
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
                  <th>Visit ID</th>
                  <th>Checked In</th>
                  <th>Checked Out</th>
                  <th>Purpose</th>
                  <th>Student</th>
                  <th>Staff</th>
                </tr>
              </thead>
              <tbody>
                {visits.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: '#5b6470' }}>
                      No visit records.
                    </td>
                  </tr>
                ) : (
                  visits.map((v) => (
                    <tr key={v.id}>
                      <td>{v.id}</td>
                      <td>{formatDate(v.checked_in_at)}</td>
                      <td>{formatDate(v.checked_out_at)}</td>
                      <td>{v.purpose.replace(/_/g, ' ')}</td>
                      <td>{v.student_name ?? '—'}</td>
                      <td>{v.staff_name ?? '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>
        </>
      )}

      <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: '#5b6470' }}>From:</label>
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          style={{ fontSize: 13, padding: '6px 10px' }}
        />
        <label style={{ fontSize: 13, fontWeight: 600, color: '#5b6470', marginLeft: 16 }}>
          To:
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
