import crypto from 'crypto';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

type Session = { staffId: number; expiresAt: number };

const sessions = new Map<string, Session>();

/** Creates a session for a staff member and returns the token. */
export function createSession(staffId: number): string {
  const token = cryptoRandomToken();
  sessions.set(token, { staffId, expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

/** Validates a session token and returns the staff id, or null if invalid/expired. */
export function validateSession(token: string | undefined): number | null {
  if (!token) {
    return null;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session.staffId;
}

/** Destroys a session. */
export function destroySession(token: string | undefined): void {
  if (token) {
    sessions.delete(token);
  }
}

/** Removes all expired sessions. */
export function purgeExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expiresAt < now) {
      sessions.delete(token);
    }
  }
}

function cryptoRandomToken(): string {
  const buf = crypto.randomBytes(32);
  return buf.toString('hex');
}

setInterval(purgeExpiredSessions, 15 * 60 * 1000);
