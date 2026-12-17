import { Router, type Request } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import {
  generateInquiryReferenceCode,
  processInquiryAutomation,
} from '../services/inquiryAutomation.js';

export const publicRouter = Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message:
    'Too many enquiries submitted. Please wait a few minutes and try again.',
});

const statusLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many status checks. Please wait a few minutes and try again.',
});

async function resolveDivisionId(req: Request): Promise<string | null | undefined> {
  const slug =
    typeof req.query.division === 'string' ? req.query.division.trim() : '';
  if (!slug) return undefined;
  const division = await prisma.businessDivision.findUnique({
    where: { slug },
    select: { id: true },
  });
  return division?.id ?? null;
}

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

publicRouter.get('/businesses/:slug', async (req, res, next) => {
  try {
    const item = await prisma.businessDivision.findUnique({
      where: { slug: req.params.slug },
      include: {
        services: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });
    if (!item) {
      return res.status(404).json({ message: 'Business division not found' });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/services', async (req, res, next) => {
  try {
    const divisionId = await resolveDivisionId(req);
    if (divisionId === null) return res.json([]);

    const items = await prisma.service.findMany({
      where: divisionId ? { divisionId } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: {
        division: {
          select: { id: true, name: true, slug: true, sector: true, status: true },
        },
      },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/projects', async (req, res, next) => {
  try {
    const divisionId = await resolveDivisionId(req);
    if (divisionId === null) return res.json([]);

    const items = await prisma.project.findMany({
      where: divisionId ? { divisionId } : undefined,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
      include: {
        division: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/news', async (req, res, next) => {
  try {
    const divisionId = await resolveDivisionId(req);
    if (divisionId === null) return res.json([]);

    const items = await prisma.newsPost.findMany({
      where: {
        published: true,
        ...(divisionId ? { divisionId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        division: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/news/:slug', async (req, res, next) => {
  try {
    const item = await prisma.newsPost.findFirst({
      where: { slug: req.params.slug, published: true },
      include: {
        division: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
    if (!item) {
      return res.status(404).json({ message: 'Article not found' });
    }
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

publicRouter.get('/opportunities', async (req, res, next) => {
  try {
    const divisionId = await resolveDivisionId(req);
    if (divisionId === null) return res.json([]);

    const items = await prisma.opportunity.findMany({
      where: divisionId ? { divisionId } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: {
        division: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(120),
  email: z.string().trim().email('Please enter a valid email address').max(160),
  phone: z.string().trim().max(40).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  subject: z.string().trim().min(2, 'Please enter a subject').max(180),
  message: z
    .string()
    .trim()
    .min(10, 'Please write at least 10 characters')
    .max(4000),
  divisionSlug: z.string().trim().max(80).optional(),
  divisionId: z.string().trim().max(80).optional(),
});

publicRouter.post('/contact', contactLimiter, async (req, res, next) => {
  try {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message:
          parsed.error.issues[0]?.message || 'Please check the form fields',
      });
    }

    let resolvedDivisionId: string | null = parsed.data.divisionId || null;
    if (!resolvedDivisionId && parsed.data.divisionSlug) {
      const div = await prisma.businessDivision.findUnique({
        where: { slug: parsed.data.divisionSlug },
        select: { id: true },
      });
      resolvedDivisionId = div?.id ?? null;
    }

    const referenceCode = generateInquiryReferenceCode();

    const inquiry = await prisma.contactInquiry.create({
      data: {
        referenceCode,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        company: parsed.data.company,
        subject: parsed.data.subject,
        message: parsed.data.message,
        divisionId: resolvedDivisionId,
      },
    });

    void processInquiryAutomation(inquiry.id);

    return res.status(201).json({
      message:
        'Thank you. Your enquiry has been received by MiztahRanking Enterprises Limited.',
      id: inquiry.id,
      referenceCode: inquiry.referenceCode,
    });
  } catch (err) {
    return next(err);
  }
});

const statusCheckSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(4, 'Please enter your reference code (e.g. MR-XXXXXX)')
    .max(30),
  email: z.string().trim().email('Please enter the email used for the enquiry'),
});

publicRouter.post('/contact/status', statusLimiter, async (req, res, next) => {
  try {
    const parsed = statusCheckSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Please check your lookup fields',
      });
    }

    const ref = parsed.data.referenceCode.toUpperCase();
    const inquiry = await prisma.contactInquiry.findFirst({
      where: {
        referenceCode: { equals: ref, mode: 'insensitive' },
        email: { equals: parsed.data.email, mode: 'insensitive' },
      },
      include: {
        division: { select: { name: true, slug: true } },
        replies: {
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            senderType: true,
            senderName: true,
            subject: true,
            body: true,
            createdAt: true,
          },
        },
      },
    });

    if (!inquiry) {
      return res.status(404).json({
        message:
          'No enquiry matched that reference code and email address. Please verify both and try again.',
      });
    }

    return res.json({
      referenceCode: inquiry.referenceCode,
      name: inquiry.name,
      subject: inquiry.subject,
      status: inquiry.status,
      aiHandled: inquiry.aiHandled,
      createdAt: inquiry.createdAt,
      division: inquiry.division,
      replies: inquiry.replies,
    });
  } catch (err) {
    return next(err);
  }
});
