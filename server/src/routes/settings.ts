import express from 'express';
import { settingsRepository } from '../repositories/settingsRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/settings', requireAuth, async (_req, res) => {
  try {
    const settings = await settingsRepository.findAll();
    res.json({ settings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load settings' });
  }
});

router.patch('/settings/:key', requireAuth, requireRole('admin', 'manager'), async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body as { value?: string };
    if (value === undefined) {
      res.status(400).json({ error: 'value is required' });
      return;
    }

    const { staffRole } = req as { staffRole?: string };
    const setting = await settingsRepository.find(key);
    if (!setting) {
      res.status(404).json({ error: 'Setting not found' });
      return;
    }

    // Managers can only change library-rule settings; system-wide settings are admin-only.
    if (staffRole === 'manager' && setting.scope !== 'library_rule') {
      res.status(403).json({ error: 'Only admin can change system-wide settings' });
      return;
    }

    await settingsRepository.upsert(key, value);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update setting' });
  }
});

export default router;
