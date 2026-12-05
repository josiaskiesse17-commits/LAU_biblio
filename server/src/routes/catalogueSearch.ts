import express from 'express';
import { getDb, select } from '../db.js';
import { loadAuth, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/catalogue/search', requireAuth, async (req, res) => {
  try {
    const q = (req.query.q as string) ?? '';
    const term = `%${q}%`;
    const d = await getDb();

    if (!q) {
      // Return all titles with copies
      const titles = select(
        d,
        `SELECT t.id, t.title, t.authors, t.isbn, t.subject, t.publisher, t.publication_year, t.language, t.notes, t.created_at
         FROM titles t ORDER BY t.title`,
      );
      const results = titles.map((t) => {
        const copies = select(
          d,
          `SELECT id, title_id, accession_number, status, condition, shelf_location, created_at
           FROM copies WHERE title_id = ? ORDER BY accession_number`,
          [Number(t[0])],
        );
        return {
          id: Number(t[0]),
          title: t[1] as string,
          authors: t[2] as string,
          isbn: (t[3] as string) ?? null,
          subject: (t[4] as string) ?? null,
          publisher: (t[5] as string) ?? null,
          publication_year: (t[6] as number) ?? null,
          language: (t[7] as string) ?? null,
          notes: (t[8] as string) ?? null,
          created_at: t[9] as string,
          copies: copies.map((c) => ({
            id: Number(c[0]),
            title_id: Number(c[1]),
            accession_number: c[2] as string,
            status: c[3] as string,
            condition: (c[4] as string) ?? null,
            shelf_location: (c[5] as string) ?? null,
            created_at: c[6] as string,
          })),
        };
      });
      res.json({ results, query: q });
      return;
    }

    const rows = select(
      d,
      `SELECT DISTINCT t.id, t.title, t.authors, t.isbn, t.subject, t.publisher, t.publication_year, t.language, t.notes, t.created_at
       FROM titles t
       LEFT JOIN copies c ON c.title_id = t.id
       WHERE t.title LIKE ? OR t.authors LIKE ? OR t.isbn LIKE ? OR t.subject LIKE ?
          OR c.accession_number LIKE ? OR c.shelf_location LIKE ?
       ORDER BY t.title`,
      [term, term, term, term, term, term],
    );

    const results = rows.map((t) => {
      const copies = select(
        d,
        `SELECT id, title_id, accession_number, status, condition, shelf_location, created_at
         FROM copies WHERE title_id = ? ORDER BY accession_number`,
        [Number(t[0])],
      );
      return {
        id: Number(t[0]),
        title: t[1] as string,
        authors: t[2] as string,
        isbn: (t[3] as string) ?? null,
        subject: (t[4] as string) ?? null,
        publisher: (t[5] as string) ?? null,
        publication_year: (t[6] as number) ?? null,
        language: (t[7] as string) ?? null,
        notes: (t[8] as string) ?? null,
        created_at: t[9] as string,
        copies: copies.map((c) => ({
          id: Number(c[0]),
          title_id: Number(c[1]),
          accession_number: c[2] as string,
          status: c[3] as string,
          condition: (c[4] as string) ?? null,
          shelf_location: (c[5] as string) ?? null,
          created_at: c[6] as string,
        })),
      };
    });

    res.json({ results, query: q });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Search failed' });
  }
});

export default router;
