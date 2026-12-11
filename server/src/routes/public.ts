import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

export const publicRouter = Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many enquiries submitted. Please wait a few minutes and try again.',
});

publicRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MiztahRanking Enterprises API' });
});

publicRouter.get('/site-content', async (_req, res, next) => {
  try {
    const items = await prisma.siteContent.findMany({ orderBy: { key: 'asc' } });
    const map: Record<string, { title: string; body: string }> = {};
    for (const item of items) {
      map[item.key] = { title: item.title, body: item.body };
    }
    res.json({ map, items });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/businesses', async (_req, res, next) => {
  try {
    const items = await prisma.businessDivision.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        services: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/services', async (_req, res, next) => {
  try {
    const items = await prisma.service.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        division: {
          select: { id: true, name: true, sector: true, status: true },
        },
      },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/projects', async (_req, res, next) => {
  try {
    const items = await prisma.project.findMany({
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/news', async (_req, res, next) => {
  try {
    const items = await prisma.newsPost.findMany({
      where: { published: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/news/:slug', async (req, res, next) => {
  try {
    const item = await prisma.newsPost.findFirst({
      where: { slug: req.params.slug, published: true },
    });
    if (!item) {
      return res.status(404).json({ message: 'Article not found' });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/opportunities', async (_req, res, next) => {
  try {
    const items = await prisma.opportunity.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().max(40).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  subject: z.string().trim().min(2, 'Please enter a subject').max(180),
  message: z.string().trim().min(10, 'Please write at least 10 characters').max(4000),
});

publicRouter.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Please check the form fields',
      });
    }
    const inquiry = await prisma.contactInquiry.create({
      data: parsed.data,
    });
    return res.status(201).json({
      message: 'Thank you. Your enquiry has been received by MiztahRanking Enterprises Limited.',
      id: inquiry.id,
    });
  } catch (err) {
    return next(err);
  }
});
