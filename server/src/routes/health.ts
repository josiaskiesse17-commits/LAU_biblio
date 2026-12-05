import express from 'express';
import { getDb } from '../db.js';

const router = express.Router();

router.get('/health', async (_req, res) => {
  const d = await getDb();
  const stmt = d.prepare('SELECT 1 AS ok');
  stmt.step();
  const row = stmt.get() as unknown[];
  stmt.free();
  res.json({ ok: row ? Number(row[0]) === 1 : false, database: 'sqlite' });
});

export default router;
