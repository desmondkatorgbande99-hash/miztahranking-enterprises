import { Router, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  getJwtSecret,
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

export const adminRouter = Router();

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

function parseBody<T>(
  schema: z.ZodSchema<T>,
  body: unknown,
  res: Response,
): T | null {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    res.status(400).json({
      message: parsed.error.issues[0]?.message || 'Please check the submitted fields',
    });
    return null;
  }
  return parsed.data;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

async function ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
  const cleanBase = slugify(base) || `post-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;
  while (true) {
    const existing = await prisma.newsPost.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${cleanBase}-${counter++}`;
  }
}

function isNotFoundError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: string }).code === 'P2025'
  );
}

adminRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const data = parseBody(
      z.object({
        email: z.string().trim().email('Please enter a valid email'),
        password: z.string().min(6, 'Please enter your password'),
      }),
      req.body,
      res,
    );
    if (!data) return;

    const user = await prisma.adminUser.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: '8h',
    });

    return res.json({
      token,
      admin: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    return next(err);
  }
});

adminRouter.use(requireAuth);

adminRouter.get('/me', async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.adminUser.findUnique({
      where: { id: req.admin!.sub },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    if (!user) return res.status(404).json({ message: 'Administrator not found' });
    return res.json(user);
  } catch (err) {
    return next(err);
  }
});

adminRouter.post(
  '/change-password',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(
        z.object({
          currentPassword: z.string().min(1, 'Current password is required'),
          newPassword: z
            .string()
            .min(8, 'New password must be at least 8 characters'),
        }),
        req.body,
        res,
      );
      if (!data) return;

      const user = await prisma.adminUser.findUnique({
        where: { id: req.admin!.sub },
      });
      if (!user || !(await bcrypt.compare(data.currentPassword, user.passwordHash))) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      const passwordHash = await bcrypt.hash(data.newPassword, 12);
      await prisma.adminUser.update({
        where: { id: user.id },
        data: { passwordHash },
      });
      return res.json({ message: 'Password updated successfully' });
    } catch (err) {
      return next(err);
    }
  },
);

adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const [
      businesses,
      services,
      projects,
      news,
      publishedNews,
      opportunities,
      inquiries,
      newInquiries,
      recentInquiries,
    ] = await Promise.all([
      prisma.businessDivision.count(),
      prisma.service.count(),
      prisma.project.count(),
      prisma.newsPost.count(),
      prisma.newsPost.count({ where: { published: true } }),
      prisma.opportunity.count(),
      prisma.contactInquiry.count(),
      prisma.contactInquiry.count({ where: { status: 'NEW' } }),
      prisma.contactInquiry.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    res.json({
      counts: {
        businesses,
        services,
        projects,
        news,
        publishedNews,
        opportunities,
        inquiries,
        newInquiries,
      },
      recentInquiries,
    });
  } catch (err) {
    next(err);
  }
});

// --- Business Divisions ---
const divisionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  sector: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(180).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  status: z.enum(['ACTIVE', 'PLANNED']).default('PLANNED'),
  iconKey: z
    .enum(['code', 'scissors', 'sprout', 'building', 'briefcase', 'globe'])
    .default('building'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

adminRouter.get('/businesses', async (_req, res, next) => {
  try {
    res.json(
      await prisma.businessDivision.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/businesses', async (req, res, next) => {
  try {
    const data = parseBody(divisionSchema, req.body, res);
    if (!data) return;
    res.status(201).json(await prisma.businessDivision.create({ data }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/businesses/:id', async (req, res, next) => {
  try {
    const data = parseBody(divisionSchema, req.body, res);
    if (!data) return;
    res.json(
      await prisma.businessDivision.update({
        where: { id: String(req.params.id) },
        data,
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Business division not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/businesses/:id', async (req, res, next) => {
  try {
    await prisma.businessDivision.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Business division not found' });
    }
    return next(err);
  }
});

// --- Services ---
const serviceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(2000),
  status: z.enum(['AVAILABLE', 'PLANNED']).default('AVAILABLE'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  divisionId: z.string().trim().optional().nullable(),
});

adminRouter.get('/services', async (_req, res, next) => {
  try {
    res.json(
      await prisma.service.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: { division: { select: { id: true, name: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/services', async (req, res, next) => {
  try {
    const data = parseBody(serviceSchema, req.body, res);
    if (!data) return;
    res.status(201).json(
      await prisma.service.create({
        data: { ...data, divisionId: data.divisionId || null },
        include: { division: { select: { id: true, name: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/services/:id', async (req, res, next) => {
  try {
    const data = parseBody(serviceSchema, req.body, res);
    if (!data) return;
    res.json(
      await prisma.service.update({
        where: { id: String(req.params.id) },
        data: { ...data, divisionId: data.divisionId || null },
        include: { division: { select: { id: true, name: true } } },
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/services/:id', async (req, res, next) => {
  try {
    await prisma.service.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Service not found' });
    }
    return next(err);
  }
});

// --- Projects ---
const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  sector: z.string().trim().min(2).max(100).default('Digital Technology'),
  location: z.string().trim().min(2).max(100).default('Nigeria'),
  year: z.string().trim().min(2).max(20).default('2026'),
  description: z.string().trim().min(10).max(3000),
  status: z.enum(['COMPLETED', 'ONGOING', 'PLANNED']).default('ONGOING'),
  featured: z.boolean().default(false),
});

adminRouter.get('/projects', async (_req, res, next) => {
  try {
    res.json(
      await prisma.project.findMany({
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/projects', async (req, res, next) => {
  try {
    const data = parseBody(projectSchema, req.body, res);
    if (!data) return;
    res.status(201).json(await prisma.project.create({ data }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/projects/:id', async (req, res, next) => {
  try {
    const data = parseBody(projectSchema, req.body, res);
    if (!data) return;
    res.json(
      await prisma.project.update({
        where: { id: String(req.params.id) },
        data,
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Project not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/projects/:id', async (req, res, next) => {
  try {
    await prisma.project.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Project not found' });
    }
    return next(err);
  }
});

// --- News & Updates ---
const newsSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(100).optional().default(''),
  category: z.string().trim().min(2).max(80).default('Announcement'),
  excerpt: z.string().trim().min(10).max(600),
  body: z.string().trim().min(15).max(10000),
  published: z.boolean().default(false),
});

adminRouter.get('/news', async (_req, res, next) => {
  try {
    res.json(await prisma.newsPost.findMany({ orderBy: { createdAt: 'desc' } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/news', async (req, res, next) => {
  try {
    const data = parseBody(newsSchema, req.body, res);
    if (!data) return;
    const slug = await ensureUniqueSlug(data.slug || data.title);
    res.status(201).json(
      await prisma.newsPost.create({
        data: { ...data, slug },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/news/:id', async (req, res, next) => {
  try {
    const data = parseBody(newsSchema, req.body, res);
    if (!data) return;
    const id = String(req.params.id);
    const slug = await ensureUniqueSlug(data.slug || data.title, id);
    res.json(
      await prisma.newsPost.update({
        where: { id },
        data: { ...data, slug },
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'News post not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/news/:id', async (req, res, next) => {
  try {
    await prisma.newsPost.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'News post not found' });
    }
    return next(err);
  }
});

// --- Opportunities ---
const opportunitySchema = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(100).default('Partnership'),
  summary: z.string().trim().min(10).max(800),
  details: z.string().trim().min(10).max(4000),
  status: z.enum(['OPEN', 'UPCOMING', 'CLOSED']).default('OPEN'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

adminRouter.get('/opportunities', async (_req, res, next) => {
  try {
    res.json(
      await prisma.opportunity.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/opportunities', async (req, res, next) => {
  try {
    const data = parseBody(opportunitySchema, req.body, res);
    if (!data) return;
    res.status(201).json(await prisma.opportunity.create({ data }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/opportunities/:id', async (req, res, next) => {
  try {
    const data = parseBody(opportunitySchema, req.body, res);
    if (!data) return;
    res.json(
      await prisma.opportunity.update({
        where: { id: String(req.params.id) },
        data,
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/opportunities/:id', async (req, res, next) => {
  try {
    await prisma.opportunity.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Opportunity not found' });
    }
    return next(err);
  }
});

// --- Site Content ---
adminRouter.get('/site-content', async (_req, res, next) => {
  try {
    res.json(await prisma.siteContent.findMany({ orderBy: { key: 'asc' } }));
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/site-content/:key', async (req, res, next) => {
  try {
    const data = parseBody(
      z.object({
        title: z.string().trim().min(2).max(140),
        body: z.string().trim().min(2).max(5000),
      }),
      req.body,
      res,
    );
    if (!data) return;

    const key = String(req.params.key);
    res.json(
      await prisma.siteContent.upsert({
        where: { key },
        update: data,
        create: { key, ...data },
      }),
    );
  } catch (err) {
    next(err);
  }
});

// --- Contact Inquiries ---
adminRouter.get('/inquiries', async (_req, res, next) => {
  try {
    res.json(
      await prisma.contactInquiry.findMany({ orderBy: { createdAt: 'desc' } }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/inquiries/:id', async (req, res, next) => {
  try {
    const data = parseBody(
      z.object({ status: z.enum(['NEW', 'IN_PROGRESS', 'RESOLVED']) }),
      req.body,
      res,
    );
    if (!data) return;

    res.json(
      await prisma.contactInquiry.update({
        where: { id: String(req.params.id) },
        data: { status: data.status },
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/inquiries/:id', async (req, res, next) => {
  try {
    await prisma.contactInquiry.delete({ where: { id: String(req.params.id) } });
    res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    return next(err);
  }
});
