import express from 'express';
import { loanRepository } from '../repositories/loanRepository.js';
import { settingsRepository } from '../repositories/settingsRepository.js';
import { loadAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(loadAuth);

router.get('/loans', requireAuth, async (_req, res) => {
  try {
    const loans = await loanRepository.findAll();
    res.json({ loans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load loans' });
  }
});

router.get('/loans/active', requireAuth, async (_req, res) => {
  try {
    const loans = await loanRepository.findActive();
    res.json({ loans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load active loans' });
  }
});

router.get('/loans/overdue', requireAuth, async (_req, res) => {
  try {
    const loans = await loanRepository.findOverdue();
    res.json({ loans });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load overdue loans' });
  }
});

router.get('/loans/:id', requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const loan = await loanRepository.findById(id);
    if (!loan) {
      res.status(404).json({ error: 'Loan not found' });
      return;
    }
    const events = await loanRepository.findLoanEvents(id);
    res.json({ loan, events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load loan' });
  }
});

router.post(
  '/loans/checkout',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const fields = req.body as {
        copy_id?: number;
        student_id?: number;
        loan_period_days?: number;
      };
      if (!fields.copy_id || !fields.student_id) {
        res.status(400).json({ error: 'copy_id and student_id are required' });
        return;
      }

      const loanPeriodSetting = await settingsRepository.find('loan_period_days');
      const loanPeriodDays =
        fields.loan_period_days ?? (loanPeriodSetting ? Number(loanPeriodSetting.value) : 14);

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + loanPeriodDays);

      const id = await loanRepository.checkout({
        copy_id: fields.copy_id,
        student_id: fields.student_id,
        staff_id: staffId ?? 0,
        loan_period_days: loanPeriodDays,
        due_date: dueDate.toISOString(),
      });

      res.status(201).json({ id });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to check out loan';
      if (message === 'Copy is not available for checkout') {
        res.status(409).json({ error: message });
        return;
      }
      if (message === 'Student is not active') {
        res.status(409).json({ error: message });
        return;
      }
      if (message === 'Student has reached the maximum active loan limit') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

router.post(
  '/loans/:id/renew',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const id = Number(req.params.id);
      await loanRepository.renew(id, staffId ?? 0);
      res.json({ ok: true });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to renew loan';
      if (message === 'Loan not found') {
        res.status(404).json({ error: message });
        return;
      }
      if (message === 'Only active loans can be renewed') {
        res.status(409).json({ error: message });
        return;
      }
      if (message === 'Loan has reached the maximum renewal limit') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

router.post(
  '/loans/:id/return',
  requireAuth,
  requireRole('admin', 'manager', 'librarian'),
  async (req, res) => {
    try {
      const { staffId } = req as { staffId?: number };
      const id = Number(req.params.id);
      await loanRepository.returnLoan(id, staffId ?? 0);
      res.json({ ok: true });
    } catch (err: any) {
      console.error(err);
      const message = err.message || 'Failed to return loan';
      if (message === 'Loan not found') {
        res.status(404).json({ error: message });
        return;
      }
      if (message === 'Only active, overdue, or renewed loans can be returned') {
        res.status(409).json({ error: message });
        return;
      }
      res.status(500).json({ error: message });
    }
  },
);

export default router;
