import express from 'express';
import cors from 'cors';
import { setupDb, seedDb, closeDb, saveDb } from './db.js';
import healthRouter from './routes/health.js';
import setupRouter from './routes/setup.js';
import authRouter from './routes/auth.js';
import catalogueRouter from './routes/catalogue.js';
import catalogueSearchRouter from './routes/catalogueSearch.js';
import acquisitionsRouter from './routes/acquisitions.js';
import staffRouter from './routes/staff.js';
import studentsRouter from './routes/students.js';
import settingsRouter from './routes/settings.js';
import auditRouter from './routes/audit.js';
import loansRouter from './routes/loans.js';
import readingSessionsRouter from './routes/readingSessions.js';
import visitsRouter from './routes/visits.js';
import dashboardRouter from './routes/dashboard.js';
import reportsRouter from './routes/reports.js';
import backupRouter from './routes/backup.js';
import { loadAuth } from './middleware/auth.js';

const PORT = Number(process.env.PORT ?? 3001);

async function main(): Promise<void> {
  await setupDb();
  await seedDb();

  const app = express();
  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
  app.use(express.json());
  app.use(loadAuth);

  // Public routes (no auth required)
  app.use('/api', healthRouter);
  app.use('/api', setupRouter);
  app.use('/api/auth', authRouter);

  // Authenticated routes
  app.use('/api', catalogueRouter);
  app.use('/api', catalogueSearchRouter);
  app.use('/api', acquisitionsRouter);
  app.use('/api', staffRouter);
  app.use('/api', studentsRouter);
  app.use('/api', settingsRouter);
  app.use('/api', auditRouter);
  app.use('/api', loansRouter);
  app.use('/api', readingSessionsRouter);
  app.use('/api', visitsRouter);
  app.use('/api', dashboardRouter);
  app.use('/api', reportsRouter);
  app.use('/api', backupRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });
  app.use(
    (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    },
  );

  const server = app.listen(PORT, () => {
    console.log(`LAU Library API listening on http://localhost:${PORT}`);
  });

  const shutdown = () => {
    server.close();
    saveDb();
    closeDb();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
