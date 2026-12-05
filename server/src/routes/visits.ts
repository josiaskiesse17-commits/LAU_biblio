import express from 'express';
import { visitRepository } from '../repositories/visitRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/visits', requireAuth, async (_req, res) => {
  try {
    const visits = await visitRepository.findAll();
    res.json({ visits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load visits' });
  }
});

router.get('/visits/active', requireAuth, async (_req, res) => {
  try {
    const visits = await visitRepository.findActive();
    res.json({ visits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load active visits' });
  }
});

router.post(
  '/visits',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const fields = req.body as {
        purpose?: 'borrowing' | 'on_site_reading' | 'studying' | 'other';
        student_id?: number | null;
        checked_in_at?: string;
      };
      if (!fields.purpose) {
        res.status(400).json({ error: 'purpose is required' });
        return;
      }

      const id = await visitRepository.checkIn({
        purpose: fields.purpose,
        student_id: fields.student_id ?? null,
        staff_id: staffId ?? 0,
        checked_in_at: fields.checked_in_at ?? new Date().toISOString(),
      });

      res.status(201).json({ id });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message || 'Failed to check in visit' });
    }
  },
);

router.post(
  '/visits/:id/check-out',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const id = Number(req.params.id);
      await visitRepository.checkOut(id, staffId ?? 0);
      res.json({ ok: true });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to check out visit';
      if (message === 'Visit not found') {
        res.status(404).json({ error: message });
        return;
      }
      if (message === 'Visit already checked out') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

export default router;
