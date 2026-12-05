import { audit } from '../audit.js';
import { getDb, run, select } from '../db.js';

export interface Student {
  id: number;
  university_id: string;
  full_name: string;
  faculty: string | null;
  programme: string | null;
  year: number | null;
  contact_phone: string | null;
  contact_email: string | null;
  is_active: boolean;
  created_at: string;
}

function toStudent(row: unknown[]): Student {
  return {
    id: Number(row[0]),
    university_id: row[1] as string,
    full_name: row[2] as string,
    faculty: (row[3] as string) ?? null,
    programme: (row[4] as string) ?? null,
    year: (row[5] as number) ?? null,
    contact_phone: (row[6] as string) ?? null,
    contact_email: (row[7] as string) ?? null,
    is_active: Number(row[8]) === 1,
    created_at: row[9] as string,
  };
}

export const studentRepository = {
  async findAll(): Promise<Student[]> {
    const d = await getDb();
    return select(
      d,
      'SELECT id, university_id, full_name, faculty, programme, year, contact_phone, contact_email, is_active, created_at FROM students ORDER BY full_name',
    ).map(toStudent);
  },

  async findById(id: number): Promise<Student | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, university_id, full_name, faculty, programme, year, contact_phone, contact_email, is_active, created_at FROM students WHERE id = ?',
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toStudent(rows[0]);
  },

  async findByUniversityId(universityId: string): Promise<Student | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, university_id, full_name, faculty, programme, year, contact_phone, contact_email, is_active, created_at FROM students WHERE university_id = ?',
      [universityId],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toStudent(rows[0]);
  },

  async create(fields: {
    university_id: string;
    full_name: string;
    faculty?: string | null;
    programme?: string | null;
    year?: number | null;
    contact_phone?: string | null;
    contact_email?: string | null;
    is_active?: boolean;
  }): Promise<number> {
    const d = await getDb();
    return run(
      d,
      `INSERT INTO students (university_id, full_name, faculty, programme, year, contact_phone, contact_email, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fields.university_id,
        fields.full_name,
        fields.faculty ?? null,
        fields.programme ?? null,
        fields.year ?? null,
        fields.contact_phone ?? null,
        fields.contact_email ?? null,
        (fields.is_active ?? true) ? 1 : 0,
      ],
    );
  },

  async update(
    id: number,
    fields: Partial<{
      university_id: string;
      full_name: string;
      faculty: string | null;
      programme: string | null;
      year: number | null;
      contact_phone: string | null;
      contact_email: string | null;
      is_active: boolean;
    }>,
  ): Promise<boolean> {
    const d = await getDb();
    const existing = await this.findById(id);
    if (!existing) {
      return false;
    }

    const updates: string[] = [];
    const params: unknown[] = [];
    if (fields.university_id !== undefined) {
      updates.push('university_id = ?');
      params.push(fields.university_id);
    }
    if (fields.full_name !== undefined) {
      updates.push('full_name = ?');
      params.push(fields.full_name);
    }
    if (fields.faculty !== undefined) {
      updates.push('faculty = ?');
      params.push(fields.faculty);
    }
    if (fields.programme !== undefined) {
      updates.push('programme = ?');
      params.push(fields.programme);
    }
    if (fields.year !== undefined) {
      updates.push('year = ?');
      params.push(fields.year);
    }
    if (fields.contact_phone !== undefined) {
      updates.push('contact_phone = ?');
      params.push(fields.contact_phone);
    }
    if (fields.contact_email !== undefined) {
      updates.push('contact_email = ?');
      params.push(fields.contact_email);
    }
    if (fields.is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(fields.is_active ? 1 : 0);
    }
    if (updates.length === 0) {
      return false;
    }
    params.push(id);
    run(d, `UPDATE students SET ${updates.join(', ')} WHERE id = ?`, params);

    audit(
      d,
      null,
      'update_student',
      `student:${id}`,
      `Updated student ${existing.university_id} (${existing.full_name})`,
    );
    return true;
  },
};
