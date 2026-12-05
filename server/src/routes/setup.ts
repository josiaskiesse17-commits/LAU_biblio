import express from 'express';
import { staffRepository } from '../repositories/staffRepository.js';
import { createSession, validateSession } from '../sessions.js';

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

/** Reset a staff member's password. Only allowed when no session is active,
 *  so a locked-out admin can recover access without deleting library data.
 *  Never reveals stored password hashes. */
router.post('/setup/reset-password', async (req, res) => {
  try {
    // Reject if a session is already active
    const cookies = parseCookies(req.headers.cookie);
    const token = cookies.session;
    if (token) {
      const staffId = validateSession(token);
      if (staffId) {
        res.status(403).json({ error: 'Cannot reset password while signed in' });
        return;
      }
    }

    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };

    if (!username || !password) {
      res.status(400).json({ error: 'username and password are required' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters' });
      return;
    }

    const staff = await staffRepository.findByUsername(username);
    if (!staff) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }
    if (!staff.is_active) {
      res.status(403).json({ error: 'Staff account is not active' });
      return;
    }

    const ok = await staffRepository.setPassword(staff.id, password);
    if (!ok) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }

    res.json({ ok: true, message: `Password reset for ${staff.username}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Password reset failed' });
  }
});

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) {
    return cookies;
  }
  for (const part of cookieHeader.split(';')) {
    const [key, ...valueParts] = part.trim().split('=');
    if (key) {
      cookies[key] = valueParts.join('=');
    }
  }
  return cookies;
}
