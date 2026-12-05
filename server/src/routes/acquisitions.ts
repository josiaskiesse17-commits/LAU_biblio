import express from 'express';
import { acquisitionRepository } from '../repositories/acquisitionRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/acquisitions', requireAuth, async (_req, res) => {
  try {
    const acquisitions = await acquisitionRepository.findAll();
    res.json({ acquisitions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load acquisitions' });
  }
});

router.post(
  '/acquisitions',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const fields = req.body as {
        title_id?: number;
        source?: 'purchase' | 'donation' | 'transfer' | 'replacement';
        acquisition_date?: string;
        supplier_donor?: string | null;
        cost?: number | null;
      };
      if (!fields.title_id || !fields.source || !fields.acquisition_date) {
        res.status(400).json({ error: 'title_id, source, and acquisition_date are required' });
        return;
      }
      const id = await acquisitionRepository.create({
        title_id: fields.title_id,
        source: fields.source,
        acquisition_date: fields.acquisition_date,
        supplier_donor: fields.supplier_donor ?? null,
        cost: fields.cost ?? null,
        recorded_by: staffId ?? 0,
      });
      res.status(201).json({ id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create acquisition' });
    }
  },
);

export default router;
