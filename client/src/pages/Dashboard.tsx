import { useState, useEffect } from 'react';
import { titlesList, copiesList, studentsList, acquisitionsList } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [counts, setCounts] = useState<{
    titles: number;
    copies: number;
    students: number;
    acquisitions: number;
  }>({ titles: 0, copies: 0, students: 0, acquisitions: 0 });
  const [loading, setLoading] = useState(true);
  const { staff } = useAuth();

  useEffect(() => {
    async function loadCounts() {
      try {
        const [t, c, s, a] = await Promise.all([
          titlesList()
            .then((r) => r.titles.length)
            .catch(() => 0),
          copiesList()
            .then((r) => r.copies.length)
            .catch(() => 0),
          studentsList()
            .then((r) => r.students.length)
            .catch(() => 0),
          acquisitionsList()
            .then((r) => r.acquisitions.length)
            .catch(() => 0),
        ]);
        setCounts({ titles: t, copies: c, students: s, acquisitions: a });
      } finally {
        setLoading(false);
      }
    }
    loadCounts();
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">
          Signed in as {staff?.full_name} ({staff?.role}).
        </p>
      </div>
      {loading ? (
        <p>Loading…</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
            marginBottom: 32,
          }}
        >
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
              }}
            >
              Titles
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>{counts.titles}</div>
          </div>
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
              }}
            >
              Copies
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>{counts.copies}</div>
          </div>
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
              }}
            >
              Students
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>{counts.students}</div>
          </div>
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
              }}
            >
              Acquisitions
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, marginTop: 8 }}>{counts.acquisitions}</div>
          </div>
        </div>
      )}
      <p>
        Welcome to the LAU Library management prototype. Use the navigation menu to browse the
        catalogue, manage acquisitions, maintain student records, and access settings.
      </p>
    </div>
  );
}
