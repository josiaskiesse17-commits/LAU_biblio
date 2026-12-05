import express from 'express';
import { getDb, replaceDb, saveDb } from '../db.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

/** Export the current SQLite database as a downloadable .db file. Admin only. */
router.get('/backup/export', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const d = await getDb();
    const buffer = Buffer.from(d.export());
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    res.setHeader('Content-Type', 'application/x-sqlite3');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="lau_biblio_backup_${timestamp}.db"`,
    );
    res.setHeader('Content-Length', buffer.length);
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export backup' });
  }
});

/** Restore the database from an uploaded .db file.
 *  Validates the file is a SQLite database with required tables before replacing.
 *  Admin only. */
router.post(
  '/backup/restore',
  requireAuth,
  requireRole('admin'),
  express.raw({ type: '*/*', limit: '50mb' }),
  async (req, res) => {
    try {
      if (!req.body || !Buffer.isBuffer(req.body)) {
        res.status(400).json({ error: 'No backup file provided' });
        return;
      }

      // Validate before replacing
      replaceDb(req.body);
      saveDb();

      res.json({ ok: true, message: 'Database restored successfully' });
    } catch (err: any) {
      console.error(err);
      res.status(400).json({ error: err.message || 'Failed to restore backup' });
    }
  },
);

export default router;
