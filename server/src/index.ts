import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';
import { adminAiRouter } from './routes/adminAi.js';
import { getJwtSecret } from './middleware/auth.js';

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

app.use(
  cors({
    origin: CLIENT_URL.split(',').map((u) => u.trim()),
  }),
);
app.use('/api/ai', aiRouter);
app.use('/api/admin/ai', adminAiRouter);
app.use(express.json({ limit: '1mb' }));

app.use('/api', publicRouter);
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
});
