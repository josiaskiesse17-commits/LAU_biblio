import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';

export interface Acquisition {
  id: number;
  title_id: number;
  title: string | null;
  source: 'purchase' | 'donation' | 'transfer' | 'replacement';
  acquisition_date: string;
  supplier_donor: string | null;
  cost: number | null;
  recorded_by: number | null;
  recorded_by_name: string | null;
  created_at: string;
}

function toAcquisition(row: unknown[]): Acquisition {
  return {
    id: Number(row[0]),
    title_id: Number(row[1]),
    title: (row[2] as string) ?? null,
    source: row[3] as Acquisition['source'],
    acquisition_date: row[4] as string,
    supplier_donor: (row[5] as string) ?? null,
    cost: (row[6] as number) ?? null,
    recorded_by: (row[7] as number) ?? null,
    recorded_by_name: (row[8] as string) ?? null,
    created_at: row[9] as string,
  };
}

export const acquisitionRepository = {
  async findAll(): Promise<Acquisition[]> {
    const d = await getDb();
    return select(
      d,
      `SELECT a.id, a.title_id, t.title, a.source, a.acquisition_date, a.supplier_donor,
              a.cost, a.recorded_by, s.full_name, a.created_at
       FROM acquisitions a
       LEFT JOIN titles t ON a.title_id = t.id
       LEFT JOIN staff s ON a.recorded_by = s.id
       ORDER BY a.created_at DESC`,
    ).map(toAcquisition);
  },

  async create(fields: {
    title_id: number;
    source: Acquisition['source'];
    acquisition_date: string;
    supplier_donor?: string | null;
    cost?: number | null;
    recorded_by: number;
  }): Promise<number> {
    const d = await getDb();
    d.exec('BEGIN');
    try {
      const id = run(
        d,
        `INSERT INTO acquisitions (title_id, source, acquisition_date, supplier_donor, cost, recorded_by)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          fields.title_id,
          fields.source,
          fields.acquisition_date,
          fields.supplier_donor ?? null,
          fields.cost ?? null,
          fields.recorded_by,
        ],
      );
      audit(
        d,
        fields.recorded_by,
        'create_acquisition',
        `acquisition:${id}`,
        `Recorded ${fields.source} acquisition for title ${fields.title_id}`,
      );
      d.exec('COMMIT');
      return id;
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  },
};
