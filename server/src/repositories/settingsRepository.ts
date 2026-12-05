import { getDb, run, select } from '../db.js';

export interface Setting {
  key: string;
  value: string;
  note: string | null;
  scope: string;
}

export const settingsRepository = {
  async findAll() {
    const d = await getDb();
    return select(d, 'SELECT key, value, note, scope FROM settings ORDER BY key').map((row) => ({
      key: row[0] as string,
      value: row[1] as string,
      note: (row[2] as string | null) ?? null,
      scope: (row[3] as string) ?? 'library_rule',
    }));
  },

  async find(key: string) {
    const d = await getDb();
    const rows = select(d, 'SELECT key, value, note, scope FROM settings WHERE key = ?', [key]);
    if (rows.length === 0) {
      return undefined;
    }
    const row = rows[0];
    return {
      key: row[0] as string,
      value: row[1] as string,
      note: (row[2] as string | null) ?? null,
      scope: (row[3] as string) ?? 'library_rule',
    };
  },

  async upsert(key: string, value: string, note?: string) {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      run(
        d,
        'INSERT INTO settings (key, value, note) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, note = excluded.note',
        [key, value, note ?? null],
      );
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },
};
