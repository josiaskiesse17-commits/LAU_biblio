import express from 'express';
import { studentRepository } from '../repositories/studentRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/students', requireAuth, async (_req, res) => {
  try {
    const students = await studentRepository.findAll();
    res.json({ students });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load students' });
  }
});

router.post(
  '/students',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const fields = req.body as {
        university_id?: string;
        full_name?: string;
        faculty?: string | null;
        programme?: string | null;
        year?: number | null;
        contact_phone?: string | null;
        contact_email?: string | null;
        is_active?: boolean;
      };
      if (!fields.university_id || !fields.full_name) {
        res.status(400).json({ error: 'university_id and full_name are required' });
        return;
      }
      const id = await studentRepository.create({
        university_id: fields.university_id,
        full_name: fields.full_name,
        faculty: fields.faculty ?? null,
        programme: fields.programme ?? null,
        year: fields.year ?? null,
        contact_phone: fields.contact_phone ?? null,
        contact_email: fields.contact_email ?? null,
        is_active: fields.is_active ?? true,
      });
      res.status(201).json({ id });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to create student' });
    }
  },
);

router.patch(
  '/students/:id',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const id = Number(req.params.id);
      const ok = await studentRepository.update(id, req.body);
      if (!ok) {
        res.status(404).json({ error: 'Student not found or nothing to update' });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to update student' });
    }
  },
);

export default router;
