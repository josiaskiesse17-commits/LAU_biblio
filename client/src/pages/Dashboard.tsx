import { useState, useEffect } from 'react';
import { dashboardData } from '../lib/api';
import { DashboardCounts, RecentActivity } from '../lib/api';
import { useTranslation } from '../context/LanguageContext';

export default function Dashboard() {
  const { t } = useTranslation();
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
        setError(err.message || t('errors.serverError'));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function statCard(labelKey: string, value: number, hintKey?: string) {
    return (
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius)',
          padding: 20,
        }}
      >
        <div
          style={{
            fontSize: 12,
            color: 'var(--color-text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.4px',
            fontWeight: 700,
            marginBottom: 8,
          }}
        >
          {t(labelKey)}
        </div>
        <div style={{ fontSize: 32, fontWeight: 700 }}>{value}</div>
        {hintKey && (
          <div
            style={{
              fontSize: 12,
              color: 'var(--color-text-muted)',
              marginTop: 6,
            }}
          >
            {t(hintKey)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{t('dashboard.title')}</h1>
        <p className="page-sub">{t('dashboard.subtitle')}</p>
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
        <p>{t('common.loading')}</p>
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
            {statCard('dashboard.titles', counts.titles)}
            {statCard('dashboard.availableCopies', counts.availableCopies)}
            {statCard('dashboard.activeLoans', counts.activeLoans)}
            {statCard(
              'dashboard.overdueLoans',
              counts.overdueLoans,
              counts.overdueLoans > 0
                ? 'dashboard.overdueHintAttention'
                : 'dashboard.overdueHintClear',
            )}
            {statCard('dashboard.todaysVisits', counts.todaysVisits)}
          </div>

          <section>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
              {t('dashboard.recentActivity')}
            </h2>
            <table className="table">
              <thead>
                <tr>
                  <th>{t('dashboard.table.time')}</th>
                  <th>{t('dashboard.table.staff')}</th>
                  <th>{t('dashboard.table.action')}</th>
                  <th>{t('dashboard.table.target')}</th>
                  <th>{t('dashboard.table.detail')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}
                    >
                      {t('dashboard.noRecentActivity')}
                    </td>
                  </tr>
                ) : (
                  recent.map((a) => (
                    <tr key={a.id}>
                      <td>{new Date(a.occurred_at).toLocaleString()}</td>
                      <td>{a.staff_username ?? t('common.system')}</td>
                      <td>{a.action.replace(/_/g, ' ')}</td>
                      <td>{a.target ?? t('common.na')}</td>
                      <td>{a.detail ?? t('common.na')}</td>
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
