import { hashPassword } from '../auth.js';
import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';

export type StaffRole = 'admin' | 'manager' | 'librarian';

export interface Staff {
  id: number;
  username: string;
  password_hash: string;
  salt: string;
  full_name: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

export interface StaffPublic {
  id: number;
  username: string;
  full_name: string;
  role: StaffRole;
  is_active: boolean;
  created_at: string;
}

function toStaff(row: unknown[]): Staff {
  return {
    id: Number(row[0]),
    username: row[1] as string,
    password_hash: row[2] as string,
    salt: row[3] as string,
    full_name: row[4] as string,
    role: row[5] as StaffRole,
    is_active: Number(row[6]) === 1,
    created_at: row[7] as string,
  };
}

export const staffRepository = {
  async findAll(): Promise<StaffPublic[]> {
    const d = await getDb();
    return select(
      d,
      'SELECT id, username, full_name, role, is_active, created_at FROM staff ORDER BY username',
    ).map((row) => ({
      id: Number(row[0]),
      username: row[1] as string,
      full_name: row[2] as string,
      role: row[3] as StaffRole,
      is_active: Number(row[4]) === 1,
      created_at: row[5] as string,
    }));
  },

  async findById(id: number): Promise<StaffPublic | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, username, full_name, role, is_active, created_at FROM staff WHERE id = ?',
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    const row = rows[0];
    return {
      id: Number(row[0]),
      username: row[1] as string,
      full_name: row[2] as string,
      role: row[3] as StaffRole,
      is_active: Number(row[4]) === 1,
      created_at: row[5] as string,
    };
  },

  async findByUsername(username: string): Promise<Staff | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, username, password_hash, salt, full_name, role, is_active, created_at FROM staff WHERE username = ?',
      [username],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toStaff(rows[0]);
  },

  async exists(): Promise<boolean> {
    const d = await getDb();
    return Number(select(d, 'SELECT COUNT(*) FROM staff')[0][0] ?? 0) > 0;
  },

  async create(
    username: string,
    password: string,
    fullName: string,
    role: StaffRole,
  ): Promise<StaffPublic> {
    const d = await getDb();
    const { hash, salt } = hashPassword(password);
    d.exec('BEGIN');
    try {
      const id = run(
        d,
        'INSERT INTO staff (username, password_hash, salt, full_name, role, is_active) VALUES (?, ?, ?, ?, ?, 1)',
        [username, hash, salt, fullName, role],
      );
      audit(d, id, 'create_staff', `staff:${id}`, `Created staff account ${username} (${role})`);
      d.exec('COMMIT');
      return {
        id,
        username,
        full_name: fullName,
        role,
        is_active: true,
        created_at: new Date().toISOString(),
      };
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },

  async update(
    id: number,
    fields: { fullName?: string; role?: StaffRole; isActive?: boolean },
  ): Promise<StaffPublic | undefined> {
    const d = await getDb();
    const existing = await this.findById(id);
    if (!existing) {
      return undefined;
    }

    const updates: string[] = [];
    const params: unknown[] = [];
    if (fields.fullName !== undefined) {
      updates.push('full_name = ?');
      params.push(fields.fullName);
    }
    if (fields.role !== undefined) {
      updates.push('role = ?');
      params.push(fields.role);
    }
    if (fields.isActive !== undefined) {
      updates.push('is_active = ?');
      params.push(fields.isActive ? 1 : 0);
    }
    if (updates.length === 0) {
      return existing;
    }
    params.push(id);

    d.exec('BEGIN');
    try {
      run(d, `UPDATE staff SET ${updates.join(', ')} WHERE id = ?`, params);
      audit(d, id, 'update_staff', `staff:${id}`, `Updated staff account ${existing.username}`);
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
    return this.findById(id);
  },

  async setPassword(id: number, password: string): Promise<boolean> {
    const d = await getDb();
    const existing = await this.findById(id);
    if (!existing) {
      return false;
    }
    const { hash, salt } = hashPassword(password);
    d.exec('BEGIN');
    try {
      run(d, 'UPDATE staff SET password_hash = ?, salt = ? WHERE id = ?', [hash, salt, id]);
      audit(d, id, 'update_staff', `staff:${id}`, `Reset password for ${existing.username}`);
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
    return true;
  },
};
