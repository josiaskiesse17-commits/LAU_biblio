import express from 'express';
import { titleRepository, copyRepository } from '../repositories/catalogueRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/titles', requireAuth, async (_req, res) => {
  try {
    const titles = await titleRepository.findAll();
    res.json({ titles });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load titles' });
  }
});

router.get('/titles/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const title = await titleRepository.findById(id);
    if (!title) {
      res.status(404).json({ error: 'Title not found' });
      return;
    }
    res.json({ title });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load title' });
  }
});

router.post(
  '/titles',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const fields = req.body as {
        title?: string;
        authors?: string;
        isbn?: string | null;
        subject?: string | null;
        publisher?: string | null;
        publication_year?: number | null;
        language?: string | null;
        notes?: string | null;
      };
      if (!fields.title || !fields.authors) {
        res.status(400).json({ error: 'Title and authors are required' });
        return;
      }
      const id = await titleRepository.create({
        title: fields.title!,
        authors: fields.authors!,
        isbn: fields.isbn ?? null,
        subject: fields.subject ?? null,
        publisher: fields.publisher ?? null,
        publication_year: fields.publication_year ?? null,
        language: fields.language ?? null,
        notes: fields.notes ?? null,
      });
      res.status(201).json({ id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create title' });
    }
  },
);

router.patch(
  '/titles/:id',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const ok = await titleRepository.update(id, req.body);
      if (!ok) {
        res.status(404).json({ error: 'Title not found or nothing to update' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update title' });
    }
  },
);

router.get('/copies', requireAuth, async (_req, res) => {
  try {
    const copies = await copyRepository.findAll();
    res.json({ copies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load copies' });
  }
});

router.post(
  '/copies',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const fields = req.body as {
        title_id?: number;
        accession_number?: string;
        status?: 'available' | 'on_loan' | 'in_library_use' | 'lost' | 'withdrawn';
        condition?: string | null;
        shelf_location?: string | null;
      };
      if (!fields.title_id || !fields.accession_number) {
        res.status(400).json({ error: 'title_id and accession_number are required' });
        return;
      }
      const id = await copyRepository.create({
        title_id: fields.title_id!,
        accession_number: fields.accession_number!,
        status: fields.status,
        condition: fields.condition ?? null,
        shelf_location: fields.shelf_location ?? null,
      });
      res.status(201).json({ id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create copy' });
    }
  },
);

router.patch(
  '/copies/:id',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const ok = await copyRepository.update(id, req.body);
      if (!ok) {
        res.status(404).json({ error: 'Copy not found or nothing to update' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update copy' });
    }
  },
);

export default router;
