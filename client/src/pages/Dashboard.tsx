import { useState, useEffect } from 'react';
import { dashboardData } from '../lib/api';
import { DashboardCounts, RecentActivity } from '../lib/api';

export default function Dashboard() {
  const [counts, setCounts] = useState<DashboardCounts>({
    titles: 0,
    availableCopies: 0,
    activeLoans: 0,
    overdueLoans: 0,
    todaysVisits: 0,
  });
  const [recent, setRecent] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await dashboardData();
        setCounts(res.counts);
        setRecent(res.recent);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function statCard(label: string, value: number, hint?: string) {
    return (
      <div
        style={{
          background: '#fff',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          padding: 20,
        }}
      >
        <div
          style={{
            fontSize: 12,
            color: '#5b6470',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            fontWeight: 700,
            marginBottom: 8,
          }}
        >
          {label}
        </div>
        <div style={{ fontSize: 32, fontWeight: 700 }}>{value}</div>
        {hint && (
          <div
            style={{
              fontSize: 12,
              color: '#5b6470',
              marginTop: 6,
            }}
          >
            {hint}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Current library status at a glance.</p>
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

      {loading ? (
        <p>Loading…</p>
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 16,
              marginBottom: 32,
            }}
          >
            {statCard('Titles', counts.titles)}
            {statCard('Available Copies', counts.availableCopies)}
            {statCard('Active Loans', counts.activeLoans)}
            {statCard(
              'Overdue Loans',
              counts.overdueLoans,
              counts.overdueLoans > 0 ? 'Needs attention' : 'All clear',
            )}
            {statCard("Today's Visits", counts.todaysVisits)}
          </div>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Recent Activity</h2>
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
                {recent.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: '#5b6470' }}>
                      No recent activity.
                    </td>
                  </tr>
                ) : (
                  recent.map((a) => (
                    <tr key={a.id}>
                      <td>{new Date(a.occurred_at).toLocaleString()}</td>
                      <td>{a.staff_username ?? 'System'}</td>
                      <td>{a.action.replace(/_/g, ' ')}</td>
                      <td>{a.target ?? '—'}</td>
                      <td>{a.detail ?? '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
