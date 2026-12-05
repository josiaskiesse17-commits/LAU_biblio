import express from 'express';
import { staffRepository } from '../repositories/staffRepository.js';
import { createSession, destroySession, validateSession } from '../sessions.js';

const router = express.Router();

router.post('/sign-in', async (req, res) => {
  try {
    const { username, password } = req.body as { username?: string; password?: string };
    if (!username || !password) {
      res.status(400).json({ error: 'Username and password are required' });
      return;
    }

    const staff = await staffRepository.findByUsername(username);
    if (!staff || !staff.is_active) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    // Verify password using stored salt and hash
    const crypto = await import('crypto');
    const derived = crypto
      .scryptSync(password, staff.salt, 64, { cost: 16384, blockSize: 8 })
      .toString('hex');
    if (
      !crypto.timingSafeEqual(Buffer.from(staff.password_hash, 'hex'), Buffer.from(derived, 'hex'))
    ) {
      res.status(401).json({ error: 'Invalid username or password' });
      return;
    }

    const token = createSession(staff.id);
    res.setHeader(
      'Set-Cookie',
      `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${8 * 60 * 60}`,
    );
    res.json({
      staff: {
        id: staff.id,
        username: staff.username,
        full_name: staff.full_name,
        role: staff.role,
        is_active: staff.is_active,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Sign-in failed' });
  }
});

router.post('/sign-out', (req, res) => {
  const token = req.cookies?.session;
  destroySession(token);
  res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  res.json({ ok: true });
});

router.post('/lock', (req, res) => {
  const token = req.cookies?.session;
  destroySession(token);
  res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
  res.json({ ok: true });
});

router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.session;
    const staffId = validateSession(token);
    if (!staffId) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    const staff = await staffRepository.findById(staffId);
    if (!staff) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    res.json({ staff });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load session' });
  }
});

export default router;
