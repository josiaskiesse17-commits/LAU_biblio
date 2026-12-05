import express from 'express';
import { staffRepository } from '../repositories/staffRepository.js';
import { createSession } from '../sessions.js';

const router = express.Router();

/** First-run admin creation. Only allowed when no staff accounts exist yet. */
router.post('/setup', async (req, res) => {
  try {
    const already = await staffRepository.exists();
    if (already) {
      res.status(409).json({ error: 'Setup already completed' });
      return;
    }
    const { username, password, fullName } = req.body as {
      username?: string;
      password?: string;
      fullName?: string;
    };

    if (!username || !password || !fullName) {
      res.status(400).json({ error: 'username, password, and fullName are required' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }

    const staff = await staffRepository.create(username, password, fullName, 'admin');
    const token = createSession(staff.id);
    res.setHeader(
      'Set-Cookie',
      `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${8 * 60 * 60}`,
    );
    res.json({ staff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Setup failed' });
  }
});

export default router;

/** Setup status. Public — no auth required. Tells the client whether first-run
 *  setup has been completed (staff accounts exist). */
router.get('/setup/status', async (_req, res) => {
  try {
    const already = await staffRepository.exists();
    res.json({ setupRequired: !already });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to check setup status' });
  }
});
