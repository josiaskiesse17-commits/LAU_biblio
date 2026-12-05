import express from 'express';
import { reportRepository } from '../repositories/reportRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

function csvEscape(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function csvBody(rows: unknown[][]): string {
  return rows.map((row) => row.map((v) => csvEscape(v)).join(',')).join('\n');
}

function sendCsv(res: express.Response, filename: string, headers: string[], rows: string) {
  const csv = [headers.join(','), rows].filter(Boolean).join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}

router.get('/reports/inventory', requireAuth, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { start, end } = req.query as { start?: string; end?: string };
    const data = await reportRepository.inventory(start, end);
    res.json({ inventory: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load inventory report' });
  }
});

router.get(
  '/reports/inventory/export',
  requireAuth,
  requireRole('admin', 'manager'),
  async (req, res) => {
    try {
      const { start, end } = req.query as { start?: string; end?: string };
      const data = await reportRepository.inventory(start, end);
      const headers = [
        'Title',
        'Authors',
        'Subject',
        'Total Copies',
        'Available',
        'On Loan',
        'In Library Use',
        'Lost',
        'Withdrawn',
      ];
      const rows = data.map((r) => [
        r.title,
        r.authors,
        r.subject ?? '',
        r.total_copies,
        r.available,
        r.on_loan,
        r.in_library_use,
        r.lost,
        r.withdrawn,
      ]);
      sendCsv(res, 'inventory_report.csv', headers, csvBody(rows as unknown[][]));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to export inventory report' });
    }
  },
);

router.get(
  '/reports/circulation',
  requireAuth,
  requireRole('admin', 'manager'),
  async (req, res) => {
    try {
      const { start, end } = req.query as { start?: string; end?: string };
      const data = await reportRepository.circulation(start, end);
      res.json({ circulation: data });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to load circulation report' });
    }
  },
);

router.get(
  '/reports/circulation/export',
  requireAuth,
  requireRole('admin', 'manager'),
  async (req, res) => {
    try {
      const { start, end } = req.query as { start?: string; end?: string };
      const data = await reportRepository.circulation(start, end);
      const headers = [
        'Loan ID',
        'Accession Number',
        'Title',
        'Student Name',
        'University ID',
        'Checked Out At',
        'Due Date',
        'Returned At',
        'Status',
        'Renewal Count',
      ];
      const rows = data.map((r) => [
        r.id,
        r.accession_number,
        r.title,
        r.student_name,
        r.university_id ?? '',
        r.checked_out_at,
        r.due_date,
        r.returned_at ?? '',
        r.status,
        r.renewal_count,
      ]);
      sendCsv(res, 'circulation_report.csv', headers, csvBody(rows as unknown[][]));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to export circulation report' });
    }
  },
);

router.get('/reports/overdue', requireAuth, requireRole('admin', 'manager'), async (_req, res) => {
  try {
    const data = await reportRepository.overdue();
    res.json({ overdue: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load overdue report' });
  }
});

router.get(
  '/reports/overdue/export',
  requireAuth,
  requireRole('admin', 'manager'),
  async (_req, res) => {
    try {
      const data = await reportRepository.overdue();
      const headers = [
        'Loan ID',
        'Accession Number',
        'Title',
        'Student Name',
        'University ID',
        'Checked Out At',
        'Due Date',
        'Returned At',
        'Status',
        'Renewal Count',
      ];
      const rows = data.map((r) => [
        r.id,
        r.accession_number,
        r.title,
        r.student_name,
        r.university_id ?? '',
        r.checked_out_at,
        r.due_date,
        r.returned_at ?? '',
        r.status,
        r.renewal_count,
      ]);
      sendCsv(res, 'overdue_report.csv', headers, csvBody(rows as unknown[][]));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to export overdue report' });
    }
  },
);

router.get('/reports/visits', requireAuth, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { start, end } = req.query as { start?: string; end?: string };
    const data = await reportRepository.visits(start, end);
    res.json({ visits: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load visits report' });
  }
});

router.get(
  '/reports/visits/export',
  requireAuth,
  requireRole('admin', 'manager'),
  async (req, res) => {
    try {
      const { start, end } = req.query as { start?: string; end?: string };
      const data = await reportRepository.visits(start, end);
      const headers = [
        'Visit ID',
        'Checked In At',
        'Checked Out At',
        'Purpose',
        'Student Name',
        'University ID',
        'Staff Name',
      ];
      const rows = data.map((r) => [
        r.id,
        r.checked_in_at,
        r.checked_out_at ?? '',
        r.purpose,
        r.student_name ?? '',
        r.university_id ?? '',
        r.staff_name ?? '',
      ]);
      sendCsv(res, 'visits_report.csv', headers, csvBody(rows as unknown[][]));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to export visits report' });
    }
  },
);

router.get(
  '/reports/visits-by-purpose',
  requireAuth,
  requireRole('admin', 'manager'),
  async (_req, res) => {
    try {
      const data = await reportRepository.visitsByPurpose();
      res.json({ visitsByPurpose: data });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to load visits by purpose report' });
    }
  },
);

export default router;
