import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';
import { adminAiRouter } from './routes/adminAi.js';
import { storeRouter } from './routes/store.js';
import { ensureStoreCatalog } from './services/storeSeed.js';
import { getJwtSecret } from './middleware/auth.js';
import { ensureAiDefaults } from './services/aiEngine.js';
import { prisma } from './lib/prisma.js';

getJwtSecret();

const app = express();
const PORT = Number(process.env.PORT || 5550);
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const allowedOrigins = CLIENT_URL.split(',')
  .map((u) => u.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.trim().replace(/\/+$/, '');
      if (allowedOrigins.includes(cleanOrigin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  }),
);
app.use('/api/ai', aiRouter);
app.use('/api/admin/ai', adminAiRouter);
app.use(express.json({ limit: '1mb' }));

app.use('/api', publicRouter);
app.use('/api/store', storeRouter);
app.use('/api/admin', adminRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'Endpoint not found' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({ message: 'An internal server error occurred' });
});

app.listen(PORT, () => {
  console.log(`MiztahRanking API running on http://localhost:${PORT}`);
  void Promise.all([
    prisma.businessDivision.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.service.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.project.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    prisma.opportunity.updateMany({
      where: { status: { not: 'ACTIVE' } },
      data: { status: 'ACTIVE' },
    }),
    ensureStoreCatalog(),
    ensureAiDefaults(true),
  ]).catch((err) => console.error('Boot maintenance warning:', err));
});
