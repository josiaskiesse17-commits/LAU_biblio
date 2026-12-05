import { NextFunction, Request, Response } from 'express';
import { getDb, select } from '../db.js';
import { validateSession } from '../sessions.js';

export type Role = 'admin' | 'manager' | 'librarian';

const ROLE_RANK: Record<Role, number> = { admin: 3, manager: 2, librarian: 1 };

export interface AuthRequest extends Omit<Request, 'cookies'> {
  cookies?: Record<string, string>;
  staffId?: number;
  staffRole?: Role;
  staffUsername?: string;
  staffFullName?: string;
}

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

/** Middleware: parses the session cookie, loads staff, attaches to req. Does not block unauthenticated access. */
export function loadAuth(req: AuthRequest, _res: Response, next: NextFunction): void {
  req.cookies = parseCookies(req.headers.cookie);
  const staffId = validateSession(req.cookies.session);
  if (!staffId) {
    next();
    return;
  }
  (async () => {
    try {
      const d = await getDb();
      const rows = select(
        d,
        'SELECT id, username, role, full_name, is_active FROM staff WHERE id = ?',
        [staffId],
      );
      if (rows.length === 0 || Number(rows[0][4]) !== 1) {
        next();
        return;
      }
      req.staffId = Number(rows[0][0]);
      req.staffUsername = rows[0][1] as string;
      req.staffRole = rows[0][2] as string as Role;
      req.staffFullName = rows[0][3] as string;
    } catch {
      // Ignore DB errors during auth loading; routes handle unauthenticated state.
    }
    next();
  })();
}

/** Responds 401 if no authenticated staff. */
export function requireAuth(req: AuthRequest, res: Response, next: NextFunction): void {
  if (!req.staffId) {
    res.status(401).json({ error: 'Not signed in' });
    return;
  }
  next();
}

/** Ensures the caller has at least one of the allowed roles. Requires requireAuth first. */
export function requireRole(...allowed: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.staffId || !req.staffRole) {
      res.status(401).json({ error: 'Not signed in' });
      return;
    }
    const rank = ROLE_RANK[req.staffRole] ?? 0;
    if (!allowed.some((r) => (ROLE_RANK[r] ?? 0) <= rank)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    next();
  };
}
