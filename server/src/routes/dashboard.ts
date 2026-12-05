import express from 'express';
import { dashboardRepository } from '../repositories/dashboardRepository.js';
import { loadAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/dashboard', requireAuth, async (_req, res) => {
  try {
    const counts = await dashboardRepository.counts();
    const recent = await dashboardRepository.recentActivity();
    res.json({ counts, recent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

export default router;
