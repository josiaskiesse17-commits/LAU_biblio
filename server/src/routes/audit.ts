import express from 'express';
import { auditRepository } from '../repositories/auditRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/audit', requireAuth, requireRole('admin', 'manager'), async (_req, res) => {
  try {
    const events = await auditRepository.findAll();
    res.json({ events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load audit events' });
  }
});

export default router;
