import { getDb, run, select } from '../db.js';

export interface Title {
  id: number;
  title: string;
  authors: string;
  isbn: string | null;
  subject: string | null;
  publisher: string | null;
  publication_year: number | null;
  language: string | null;
  notes: string | null;
  created_at: string;
}

export interface TitleWithCopies extends Title {
  copies: Copy[];
}

export interface Copy {
  id: number;
  title_id: number;
  accession_number: string;
  status: 'available' | 'on_loan' | 'in_library_use' | 'lost' | 'withdrawn';
  condition: string | null;
  shelf_location: string | null;
  created_at: string;
}

function toTitle(row: unknown[]): Title {
  return {
    id: Number(row[0]),
    title: row[1] as string,
    authors: row[2] as string,
    isbn: (row[3] as string) ?? null,
    subject: (row[4] as string) ?? null,
    publisher: (row[5] as string) ?? null,
    publication_year: (row[6] as number) ?? null,
    language: (row[7] as string) ?? null,
    notes: (row[8] as string) ?? null,
    created_at: row[9] as string,
  };
}

function toCopy(row: unknown[]): Copy {
  return {
    id: Number(row[0]),
    title_id: Number(row[1]),
    accession_number: row[2] as string,
    status: row[3] as Copy['status'],
    condition: (row[4] as string) ?? null,
    shelf_location: (row[5] as string) ?? null,
    created_at: row[6] as string,
  };
}

export const titleRepository = {
  async findAll(): Promise<Title[]> {
    const d = await getDb();
    return select(
      d,
      'SELECT id, title, authors, isbn, subject, publisher, publication_year, language, notes, created_at FROM titles ORDER BY title',
    ).map(toTitle);
  },

  async findById(id: number): Promise<TitleWithCopies | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, title, authors, isbn, subject, publisher, publication_year, language, notes, created_at FROM titles WHERE id = ?',
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    const title = toTitle(rows[0]);
    const copyRows = select(
      d,
      'SELECT id, title_id, accession_number, status, condition, shelf_location, created_at FROM copies WHERE title_id = ? ORDER BY accession_number',
      [id],
    );
    return { ...title, copies: copyRows.map(toCopy) };
  },

  async create(fields: {
    title: string;
    authors: string;
    isbn?: string | null;
    subject?: string | null;
    publisher?: string | null;
    publication_year?: number | null;
    language?: string | null;
    notes?: string | null;
  }): Promise<number> {
    const d = await getDb();
    return run(
      d,
      `INSERT INTO titles (title, authors, isbn, subject, publisher, publication_year, language, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fields.title,
        fields.authors,
        fields.isbn ?? null,
        fields.subject ?? null,
        fields.publisher ?? null,
        fields.publication_year ?? null,
        fields.language ?? null,
        fields.notes ?? null,
      ],
    );
  },

  async update(
    id: number,
    fields: Partial<{
      title: string;
      authors: string;
      isbn: string | null;
      subject: string | null;
      publisher: string | null;
      publication_year: number | null;
      language: string | null;
      notes: string | null;
    }>,
  ): Promise<boolean> {
    const d = await getDb();
    const updates: string[] = [];
    const params: unknown[] = [];
    if (fields.title !== undefined) {
      updates.push('title = ?');
      params.push(fields.title);
    }
    if (fields.authors !== undefined) {
      updates.push('authors = ?');
      params.push(fields.authors);
    }
    if (fields.isbn !== undefined) {
      updates.push('isbn = ?');
      params.push(fields.isbn);
    }
    if (fields.subject !== undefined) {
      updates.push('subject = ?');
      params.push(fields.subject);
    }
    if (fields.publisher !== undefined) {
      updates.push('publisher = ?');
      params.push(fields.publisher);
    }
    if (fields.publication_year !== undefined) {
      updates.push('publication_year = ?');
      params.push(fields.publication_year);
    }
    if (fields.language !== undefined) {
      updates.push('language = ?');
      params.push(fields.language);
    }
    if (fields.notes !== undefined) {
      updates.push('notes = ?');
      params.push(fields.notes);
    }
    if (updates.length === 0) {
      return false;
    }
    params.push(id);
    run(d, `UPDATE titles SET ${updates.join(', ')} WHERE id = ?`, params);
    return true;
  },
};

export const copyRepository = {
  async findAll(): Promise<Copy[]> {
    const d = await getDb();
    return select(
      d,
      'SELECT c.id, c.title_id, c.accession_number, c.status, c.condition, c.shelf_location, c.created_at FROM copies c ORDER BY c.accession_number',
    ).map(toCopy);
  },

  async findById(id: number): Promise<Copy | undefined> {
    const d = await getDb();
    const rows = select(
      d,
      'SELECT id, title_id, accession_number, status, condition, shelf_location, created_at FROM copies WHERE id = ?',
      [id],
    );
    if (rows.length === 0) {
      return undefined;
    }
    return toCopy(rows[0]);
  },

  async create(fields: {
    title_id: number;
    accession_number: string;
    status?: Copy['status'];
    condition?: string | null;
    shelf_location?: string | null;
  }): Promise<number> {
    const d = await getDb();
    return run(
      d,
      `INSERT INTO copies (title_id, accession_number, status, condition, shelf_location)
       VALUES (?, ?, ?, ?, ?)`,
      [
        fields.title_id,
        fields.accession_number,
        fields.status ?? 'available',
        fields.condition ?? null,
        fields.shelf_location ?? null,
      ],
    );
  },

  async update(
    id: number,
    fields: Partial<{
      accession_number: string;
      status: Copy['status'];
      condition: string | null;
      shelf_location: string | null;
    }>,
  ): Promise<boolean> {
    const d = await getDb();
    const updates: string[] = [];
    const params: unknown[] = [];
    if (fields.accession_number !== undefined) {
      updates.push('accession_number = ?');
      params.push(fields.accession_number);
    }
    if (fields.status !== undefined) {
      updates.push('status = ?');
      params.push(fields.status);
    }
    if (fields.condition !== undefined) {
      updates.push('condition = ?');
      params.push(fields.condition);
    }
    if (fields.shelf_location !== undefined) {
      updates.push('shelf_location = ?');
      params.push(fields.shelf_location);
    }
    if (updates.length === 0) {
      return false;
    }
    params.push(id);
    run(d, `UPDATE copies SET ${updates.join(', ')} WHERE id = ?`, params);
    return true;
  },
};
