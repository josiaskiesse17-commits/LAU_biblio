import express from 'express';
import { staffRepository } from '../repositories/staffRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/staff', requireAuth, requireRole('admin'), async (_req, res) => {
  try {
    const staff = await staffRepository.findAll();
    res.json({ staff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load staff' });
  }
});

router.post('/staff', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const fields = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
      role?: 'admin' | 'manager' | 'librarian';
    };
    if (!fields.username || !fields.password || !fields.fullName || !fields.role) {
      res.status(400).json({ error: 'username, password, fullName, and role are required' });
      return;
    }
    if (fields.password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }
    const staff = await staffRepository.create(
      fields.username,
      fields.password,
      fields.fullName,
      fields.role,
    );
    res.status(201).json({ staff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create staff' });
  }
});

router.patch('/staff/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { staffId } = req as { staffId?: number };
    if (id === staffId) {
      res.status(400).json({ error: 'Cannot deactivate your own account' });
      return;
    }
    const staff = await staffRepository.update(id, req.body);
    if (!staff) {
      res.status(404).json({ error: 'Staff not found' });
      return;
    }
    res.json({ staff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update staff' });
  }
});

router.patch('/staff/:id/password', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { password } = req.body as { password?: string };
    if (!password || password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }
    const ok = await staffRepository.setPassword(id, password);
    if (!ok) {
      res.status(404).json({ error: 'Staff not found' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to set password' });
  }
});

export default router;
