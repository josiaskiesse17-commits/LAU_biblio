import express from 'express';
import { readingSessionRepository } from '../repositories/readingSessionRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/reading-sessions', requireAuth, async (_req, res) => {
  try {
    const sessions = await readingSessionRepository.findAll();
    res.json({ sessions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load reading sessions' });
  }
});

router.get('/reading-sessions/active', requireAuth, async (_req, res) => {
  try {
    const sessions = await readingSessionRepository.findActive();
    res.json({ sessions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load active reading sessions' });
  }
});

router.post(
  '/reading-sessions',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const fields = req.body as {
        copy_id?: number;
        student_id?: number | null;
        started_at?: string;
      };
      if (!fields.copy_id) {
        res.status(400).json({ error: 'copy_id is required' });
        return;
      }

      const id = await readingSessionRepository.start({
        copy_id: fields.copy_id,
        student_id: fields.student_id ?? null,
        staff_id: staffId ?? 0,
        started_at: fields.started_at ?? new Date().toISOString(),
      });

      res.status(201).json({ id });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to start reading session';
      if (message === 'Copy is not available for on-site reading') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

router.post(
  '/reading-sessions/:id/return',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const id = Number(req.params.id);
      await readingSessionRepository.end(id, staffId ?? 0);
      res.json({ ok: true });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to end reading session';
      if (message === 'Reading session not found') {
        res.status(404).json({ error: message });
        return;
      }
      if (message === 'Only active reading sessions can be ended') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

export default router;
