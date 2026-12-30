import { Router, type Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  getJwtSecret,
  requireAuth,
  requireSuperAdmin,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import { sendAdminInquiryReply } from '../services/inquiryAutomation.js';
import { invalidateAiCache } from '../services/aiEngine.js';
import { ensureStoreCatalog } from '../services/storeSeed.js';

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
      message:
        parsed.error.issues[0]?.message || 'Please check the submitted fields',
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

async function ensureUniquePostSlug(
  base: string,
  excludeId?: string,
): Promise<string> {
  const cleanBase = slugify(base) || `post-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;
  while (true) {
    const existing = await prisma.newsPost.findUnique({
      where: { slug: candidate },
    });
    if (!existing || existing.id === excludeId) return candidate;
    candidate = `${cleanBase}-${counter++}`;
  }
}

async function ensureUniqueDivisionSlug(
  base: string,
  excludeId?: string,
): Promise<string> {
  const cleanBase = slugify(base) || `division-${Date.now()}`;
  let candidate = cleanBase;
  let counter = 2;
  while (true) {
    const existing = await prisma.businessDivision.findUnique({
      where: { slug: candidate },
    });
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

function getScopeFilter(req: AuthenticatedRequest): { divisionId?: string } {
  if (req.admin?.role === 'DIVISION_MANAGER') {
    return { divisionId: req.admin.divisionId || '__unassigned__' };
  }
  return {};
}

function resolveWriteDivisionId(
  req: AuthenticatedRequest,
  requested?: string | null,
): string | null {
  if (req.admin?.role === 'DIVISION_MANAGER') {
    return req.admin.divisionId;
  }
  return requested || null;
}

function canAccessRecord(
  req: AuthenticatedRequest,
  recordDivisionId: string | null,
): boolean {
  if (req.admin?.role === 'SUPER_ADMIN') return true;
  return Boolean(req.admin?.divisionId && recordDivisionId === req.admin.divisionId);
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
      include: { division: { select: { id: true, name: true, slug: true } } },
    });
    if (!user || !(await bcrypt.compare(data.password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }

    const token = jwt.sign({ sub: user.id, email: user.email }, getJwtSecret(), {
      expiresIn: '8h',
    });

    return res.json({
      token,
      admin: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        divisionId: user.divisionId,
        division: user.division,
      },
    });
  } catch (err) {
    return next(err);
  }
});

adminRouter.use(requireAuth);

adminRouter.get('/me', async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.adminUser.findUnique({
      where: { id: req.admin!.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        divisionId: true,
        division: { select: { id: true, name: true, slug: true } },
        createdAt: true,
      },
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
        where: { id: req.admin!.id },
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

adminRouter.get('/overview', async (req: AuthenticatedRequest, res, next) => {
  try {
    const scope = getScopeFilter(req);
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
      req.admin?.role === 'DIVISION_MANAGER'
        ? prisma.businessDivision.count({
            where: { id: req.admin.divisionId || '__none__' },
          })
        : prisma.businessDivision.count(),
      prisma.service.count({ where: scope }),
      prisma.project.count({ where: scope }),
      prisma.newsPost.count({ where: scope }),
      prisma.newsPost.count({ where: { ...scope, published: true } }),
      prisma.opportunity.count({ where: scope }),
      prisma.contactInquiry.count({ where: scope }),
      prisma.contactInquiry.count({ where: { ...scope, status: 'NEW' } }),
      prisma.contactInquiry.findMany({
        where: scope,
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { division: { select: { id: true, name: true, slug: true } } },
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

// --- Business Divisions (read all for dropdowns; mutations Super Admin only) ---
const divisionSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(100).optional().default(''),
  sector: z.string().trim().min(2).max(120),
  tagline: z.string().trim().max(180).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  websiteUrl: z
    .string()
    .trim()
    .max(300)
    .refine(
      (val) => !val || /^https?:\/\/.+/i.test(val),
      'Website URL must start with http:// or https://',
    )
    .optional()
    .default(''),
  status: z
    .enum(['ACTIVE', 'AVAILABLE', 'PLANNED', 'IN_DEVELOPMENT'])
    .optional()
    .default('ACTIVE')
    .transform(() => 'ACTIVE' as const),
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

adminRouter.post('/businesses', requireSuperAdmin, async (req, res, next) => {
  try {
    const data = parseBody(divisionSchema, req.body, res);
    if (!data) return;
    const slug = await ensureUniqueDivisionSlug(data.slug || data.name);
    res.status(201).json(
      await prisma.businessDivision.create({
        data: { ...data, slug },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/businesses/:id', requireSuperAdmin, async (req, res, next) => {
  try {
    const data = parseBody(divisionSchema, req.body, res);
    if (!data) return;
    const id = String(req.params.id);
    const slug = await ensureUniqueDivisionSlug(data.slug || data.name, id);
    res.json(
      await prisma.businessDivision.update({
        where: { id },
        data: { ...data, slug },
      }),
    );
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Business division not found' });
    }
    return next(err);
  }
});

adminRouter.delete(
  '/businesses/:id',
  requireSuperAdmin,
  async (req, res, next) => {
    try {
      await prisma.businessDivision.delete({
        where: { id: String(req.params.id) },
      });
      res.status(204).send();
    } catch (err) {
      if (isNotFoundError(err)) {
        return res.status(404).json({ message: 'Business division not found' });
      }
      return next(err);
    }
  },
);

// --- Services ---
const serviceSchema = z.object({
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(10).max(2000),
  status: z
    .enum(['ACTIVE', 'AVAILABLE', 'PLANNED', 'IN_DEVELOPMENT'])
    .optional()
    .default('ACTIVE')
    .transform(() => 'ACTIVE' as const),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  divisionId: z.string().trim().optional().nullable(),
});

adminRouter.get('/services', async (req: AuthenticatedRequest, res, next) => {
  try {
    res.json(
      await prisma.service.findMany({
        where: getScopeFilter(req),
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/services', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(serviceSchema, req.body, res);
    if (!data) return;
    res.status(201).json(
      await prisma.service.create({
        data: {
          ...data,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/services/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(serviceSchema, req.body, res);
    if (!data) return;
    const id = String(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Service not found' });
    if (!canAccessRecord(req, existing.divisionId)) {
      return res.status(403).json({ message: 'Not permitted for this division' });
    }

    res.json(
      await prisma.service.update({
        where: { id },
        data: {
          ...data,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    return next(err);
  }
});

adminRouter.delete(
  '/services/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.service.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ message: 'Service not found' });
      if (!canAccessRecord(req, existing.divisionId)) {
        return res.status(403).json({ message: 'Not permitted for this division' });
      }
      await prisma.service.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
);

// --- Projects ---
const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  sector: z.string().trim().min(2).max(100).default('Digital Technology'),
  location: z.string().trim().min(2).max(100).default('Nigeria'),
  year: z.string().trim().min(2).max(20).default('2026'),
  description: z.string().trim().min(10).max(3000),
  status: z
    .enum(['ACTIVE', 'COMPLETED', 'ONGOING', 'PLANNED', 'IN_DEVELOPMENT'])
    .optional()
    .default('ACTIVE')
    .transform(() => 'ACTIVE' as const),
  featured: z.boolean().default(false),
  divisionId: z.string().trim().optional().nullable(),
});

adminRouter.get('/projects', async (req: AuthenticatedRequest, res, next) => {
  try {
    res.json(
      await prisma.project.findMany({
        where: getScopeFilter(req),
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/projects', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(projectSchema, req.body, res);
    if (!data) return;
    res.status(201).json(
      await prisma.project.create({
        data: {
          ...data,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/projects/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(projectSchema, req.body, res);
    if (!data) return;
    const id = String(req.params.id);
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'Project not found' });
    if (!canAccessRecord(req, existing.divisionId)) {
      return res.status(403).json({ message: 'Not permitted for this division' });
    }

    res.json(
      await prisma.project.update({
        where: { id },
        data: {
          ...data,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    return next(err);
  }
});

adminRouter.delete(
  '/projects/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.project.findUnique({ where: { id } });
      if (!existing) return res.status(404).json({ message: 'Project not found' });
      if (!canAccessRecord(req, existing.divisionId)) {
        return res.status(403).json({ message: 'Not permitted for this division' });
      }
      await prisma.project.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
);

// --- News & Updates ---
const newsSchema = z.object({
  title: z.string().trim().min(3).max(180),
  slug: z.string().trim().max(100).optional().default(''),
  category: z.string().trim().min(2).max(80).default('Announcement'),
  excerpt: z.string().trim().min(10).max(600),
  body: z.string().trim().min(15).max(10000),
  published: z.boolean().default(false),
  divisionId: z.string().trim().optional().nullable(),
});

adminRouter.get('/news', async (req: AuthenticatedRequest, res, next) => {
  try {
    res.json(
      await prisma.newsPost.findMany({
        where: getScopeFilter(req),
        orderBy: { createdAt: 'desc' },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/news', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(newsSchema, req.body, res);
    if (!data) return;
    const slug = await ensureUniquePostSlug(data.slug || data.title);
    res.status(201).json(
      await prisma.newsPost.create({
        data: {
          ...data,
          slug,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.put('/news/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(newsSchema, req.body, res);
    if (!data) return;
    const id = String(req.params.id);
    const existing = await prisma.newsPost.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'News post not found' });
    if (!canAccessRecord(req, existing.divisionId)) {
      return res.status(403).json({ message: 'Not permitted for this division' });
    }

    const slug = await ensureUniquePostSlug(data.slug || data.title, id);
    res.json(
      await prisma.newsPost.update({
        where: { id },
        data: {
          ...data,
          slug,
          divisionId: resolveWriteDivisionId(req, data.divisionId),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      }),
    );
  } catch (err) {
    return next(err);
  }
});

adminRouter.delete('/news/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.newsPost.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ message: 'News post not found' });
    if (!canAccessRecord(req, existing.divisionId)) {
      return res.status(403).json({ message: 'Not permitted for this division' });
    }
    await prisma.newsPost.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

// --- Opportunities ---
const opportunitySchema = z.object({
  title: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(100).default('Partnership'),
  summary: z.string().trim().min(10).max(800),
  details: z.string().trim().min(10).max(4000),
  status: z
    .enum(['ACTIVE', 'OPEN', 'OPEN_FOR_BOOKING', 'UPCOMING', 'CLOSED'])
    .optional()
    .default('ACTIVE')
    .transform(() => 'ACTIVE' as const),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  divisionId: z.string().trim().optional().nullable(),
});

adminRouter.get(
  '/opportunities',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      res.json(
        await prisma.opportunity.findMany({
          where: getScopeFilter(req),
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
          include: {
            division: { select: { id: true, name: true, slug: true } },
          },
        }),
      );
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.post(
  '/opportunities',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(opportunitySchema, req.body, res);
      if (!data) return;
      res.status(201).json(
        await prisma.opportunity.create({
          data: {
            ...data,
            divisionId: resolveWriteDivisionId(req, data.divisionId),
          },
          include: {
            division: { select: { id: true, name: true, slug: true } },
          },
        }),
      );
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.put(
  '/opportunities/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(opportunitySchema, req.body, res);
      if (!data) return;
      const id = String(req.params.id);
      const existing = await prisma.opportunity.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Opportunity not found' });
      }
      if (!canAccessRecord(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Not permitted for this division' });
      }

      res.json(
        await prisma.opportunity.update({
          where: { id },
          data: {
            ...data,
            divisionId: resolveWriteDivisionId(req, data.divisionId),
          },
          include: {
            division: { select: { id: true, name: true, slug: true } },
          },
        }),
      );
    } catch (err) {
      return next(err);
    }
  },
);

adminRouter.delete(
  '/opportunities/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.opportunity.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Opportunity not found' });
      }
      if (!canAccessRecord(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Not permitted for this division' });
      }
      await prisma.opportunity.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
);

// --- Site Content (Super Admin only) ---
adminRouter.get(
  '/site-content',
  requireSuperAdmin,
  async (_req, res, next) => {
    try {
      res.json(await prisma.siteContent.findMany({ orderBy: { key: 'asc' } }));
    } catch (err) {
      next(err);
    }
  },
);

adminRouter.put(
  '/site-content/:key',
  requireSuperAdmin,
  async (req, res, next) => {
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
  },
);

// --- Contact Inquiries ---
adminRouter.get('/inquiries', async (req: AuthenticatedRequest, res, next) => {
  try {
    res.json(
      await prisma.contactInquiry.findMany({
        where: getScopeFilter(req),
        orderBy: { createdAt: 'desc' },
        include: {
          division: { select: { id: true, name: true, slug: true } },
          replies: { orderBy: { createdAt: 'asc' } },
        },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.patch(
  '/inquiries/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(
        z.object({ status: z.enum(['NEW', 'IN_PROGRESS', 'RESOLVED']) }),
        req.body,
        res,
      );
      if (!data) return;
      const id = String(req.params.id);
      const existing = await prisma.contactInquiry.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Inquiry not found' });
      }
      if (!canAccessRecord(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Not permitted for this division' });
      }

      res.json(
        await prisma.contactInquiry.update({
          where: { id },
          data: { status: data.status },
          include: {
            division: { select: { id: true, name: true, slug: true } },
            replies: { orderBy: { createdAt: 'asc' } },
          },
        }),
      );
    } catch (err) {
      return next(err);
    }
  },
);

adminRouter.post(
  '/inquiries/:id/reply',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(
        z.object({
          subject: z.string().trim().max(220).optional(),
          body: z
            .string()
            .trim()
            .min(3, 'Please write a reply message (at least 3 characters)')
            .max(6000),
          status: z.enum(['NEW', 'IN_PROGRESS', 'RESOLVED']).optional(),
        }),
        req.body,
        res,
      );
      if (!data) return;

      const id = String(req.params.id);
      const existing = await prisma.contactInquiry.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Inquiry not found' });
      }
      if (!canAccessRecord(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Not permitted for this division' });
      }

      const result = await sendAdminInquiryReply({
        inquiryId: existing.id,
        adminName: req.admin?.name || 'MiztahRanking Desk',
        subject: data.subject,
        body: data.body,
        nextStatus: data.status || 'RESOLVED',
      });

      return res.status(201).json(result);
    } catch (err) {
      return next(err);
    }
  },
);

adminRouter.delete(
  '/inquiries/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = String(req.params.id);
      const existing = await prisma.contactInquiry.findUnique({ where: { id } });
      if (!existing) {
        return res.status(404).json({ message: 'Inquiry not found' });
      }
      if (!canAccessRecord(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Not permitted for this division' });
      }
      await prisma.contactInquiry.delete({ where: { id } });
      res.status(204).send();
    } catch (err) {
      return next(err);
    }
  },
);

// --- Admin User Management (Super Admin only) ---
const createAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['SUPER_ADMIN', 'DIVISION_MANAGER']).default('DIVISION_MANAGER'),
  divisionId: z.string().trim().optional().nullable(),
});

const updateAdminUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.enum(['SUPER_ADMIN', 'DIVISION_MANAGER']),
  divisionId: z.string().trim().optional().nullable(),
  password: z.string().min(8).optional().or(z.literal('')),
});

adminRouter.get('/users', requireSuperAdmin, async (_req, res, next) => {
  try {
    res.json(
      await prisma.adminUser.findMany({
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          divisionId: true,
          division: { select: { id: true, name: true, slug: true } },
          createdAt: true,
        },
      }),
    );
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/users', requireSuperAdmin, async (req, res, next) => {
  try {
    const data = parseBody(createAdminUserSchema, req.body, res);
    if (!data) return;

    if (data.role === 'DIVISION_MANAGER' && !data.divisionId) {
      return res.status(400).json({
        message: 'Please select a business division for a Division Manager.',
      });
    }

    const email = data.email.toLowerCase();
    const exists = await prisma.adminUser.findUnique({ where: { email } });
    if (exists) {
      return res.status(409).json({
        message: 'An administrator with that email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const created = await prisma.adminUser.create({
      data: {
        name: data.name,
        email,
        passwordHash,
        role: data.role,
        divisionId: data.role === 'DIVISION_MANAGER' ? data.divisionId : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        divisionId: true,
        division: { select: { id: true, name: true, slug: true } },
        createdAt: true,
      },
    });
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

adminRouter.put(
  '/users/:id',
  requireSuperAdmin,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const data = parseBody(updateAdminUserSchema, req.body, res);
      if (!data) return;
      const id = String(req.params.id);

      if (data.role === 'DIVISION_MANAGER' && !data.divisionId) {
        return res.status(400).json({
          message: 'Please select a business division for a Division Manager.',
        });
      }

      if (id === req.admin!.id && data.role !== 'SUPER_ADMIN') {
        return res.status(400).json({
          message: 'You cannot demote your own active Super Admin account.',
        });
      }

      const updateData: {
        name: string;
        role: string;
        divisionId: string | null;
        passwordHash?: string;
      } = {
        name: data.name,
        role: data.role,
        divisionId:
          data.role === 'DIVISION_MANAGER' ? data.divisionId || null : null,
      };

      if (data.password) {
        updateData.passwordHash = await bcrypt.hash(data.password, 12);
      }

      const updated = await prisma.adminUser.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          divisionId: true,
          division: { select: { id: true, name: true, slug: true } },
          createdAt: true,
        },
      });
      return res.json(updated);
    } catch (err) {
      if (isNotFoundError(err)) {
        return res.status(404).json({ message: 'Administrator not found' });
      }
      return next(err);
    }
  },
);

adminRouter.delete(
  '/users/:id',
  requireSuperAdmin,
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const id = String(req.params.id);
      if (id === req.admin!.id) {
        return res
          .status(400)
          .json({ message: 'You cannot delete your own active account.' });
      }
      await prisma.adminUser.delete({ where: { id } });
      return res.status(204).send();
    } catch (err) {
      if (isNotFoundError(err)) {
        return res.status(404).json({ message: 'Administrator not found' });
      }
      return next(err);
    }
  },
);

// --- Digital Tech Hub Hardware & Electronics Store ---
const techProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().max(160).optional(),
  category: z.enum([
    'PHONES',
    'LAPTOPS',
    'PHONE_ACCESSORIES',
    'ELECTRONIC_APPLIANCES',
  ]),
  brand: z.string().trim().min(1).max(80),
  modelNumber: z.string().trim().max(80).optional().default(''),
  condition: z.string().trim().max(80).optional().default('Brand New'),
  specsSummary: z.string().trim().max(300).optional().default(''),
  description: z.string().trim().min(5).max(3000),
  imageUrl: z.string().trim().max(500).optional().default(''),
  priceNgn: z.number().int().positive().nullable().optional(),
  showPrice: z.boolean().optional().default(false),
  stockStatus: z
    .enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'PRE_ORDER'])
    .optional()
    .default('IN_STOCK'),
  warranty: z.string().trim().max(160).optional().default(''),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

function slugifyProduct(val: string): string {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 120);
}

function canManageTechStore(req: AuthenticatedRequest, techHubDivisionId: string | null) {
  if (req.admin?.role === 'SUPER_ADMIN') return true;
  return Boolean(req.admin?.divisionId && techHubDivisionId && req.admin.divisionId === techHubDivisionId);
}

adminRouter.get('/store/products', async (req: AuthenticatedRequest, res, next) => {
  try {
    await ensureStoreCatalog();
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const items = await prisma.techProduct.findMany({
      orderBy: [{ category: 'asc' }, { brand: 'asc' }, { sortOrder: 'asc' }],
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

adminRouter.post('/store/products', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const data = parseBody(techProductSchema, req.body, res);
    if (!data) return;

    const baseSlug = slugifyProduct(data.slug || `${data.brand}-${data.name}`);
    const existingSlug = await prisma.techProduct.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.techProduct.create({
      data: {
        name: data.name,
        slug,
        category: data.category,
        brand: data.brand,
        modelNumber: data.modelNumber,
        condition: data.condition,
        specsSummary: data.specsSummary,
        description: data.description,
        imageUrl: data.imageUrl,
        priceNgn: data.priceNgn ?? null,
        showPrice: Boolean(data.showPrice && data.priceNgn && data.priceNgn > 0),
        stockStatus: data.stockStatus,
        warranty: data.warranty,
        featured: data.featured,
        active: data.active,
        sortOrder: data.sortOrder,
        divisionId: techHub?.id ?? null,
      },
    });
    invalidateAiCache();
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

adminRouter.put('/store/products/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const data = parseBody(techProductSchema.partial(), req.body, res);
    if (!data) return;

    const id = String(req.params.id);
    const existing = await prisma.techProduct.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const nextPrice = data.priceNgn !== undefined ? data.priceNgn : existing.priceNgn;
    const nextShow =
      data.showPrice !== undefined
        ? Boolean(data.showPrice && nextPrice && nextPrice > 0)
        : Boolean(existing.showPrice && nextPrice && nextPrice > 0);

    const updated = await prisma.techProduct.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.brand !== undefined ? { brand: data.brand } : {}),
        ...(data.modelNumber !== undefined ? { modelNumber: data.modelNumber } : {}),
        ...(data.condition !== undefined ? { condition: data.condition } : {}),
        ...(data.specsSummary !== undefined ? { specsSummary: data.specsSummary } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        ...(data.priceNgn !== undefined ? { priceNgn: data.priceNgn } : {}),
        showPrice: nextShow,
        ...(data.stockStatus !== undefined ? { stockStatus: data.stockStatus } : {}),
        ...(data.warranty !== undefined ? { warranty: data.warranty } : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.active !== undefined ? { active: data.active } : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
      },
    });
    invalidateAiCache();
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

adminRouter.patch('/store/products/:id/price', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const data = parseBody(
      z.object({
        priceNgn: z.number().int().nonnegative().nullable(),
        showPrice: z.boolean(),
        stockStatus: z
          .enum(['IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK', 'PRE_ORDER'])
          .optional(),
      }),
      req.body,
      res,
    );
    if (!data) return;

    const cleanPrice = data.priceNgn && data.priceNgn > 0 ? data.priceNgn : null;
    const updated = await prisma.techProduct.update({
      where: { id: String(req.params.id) },
      data: {
        priceNgn: cleanPrice,
        showPrice: Boolean(data.showPrice && cleanPrice),
        ...(data.stockStatus ? { stockStatus: data.stockStatus } : {}),
      },
    });
    invalidateAiCache();
    return res.json(updated);
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return next(err);
  }
});

adminRouter.delete('/store/products/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    await prisma.techProduct.delete({ where: { id: String(req.params.id) } });
    invalidateAiCache();
    return res.status(204).send();
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return next(err);
  }
});

adminRouter.get('/store/orders', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const orders = await prisma.storeOrder.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return res.json(orders);
  } catch (err) {
    return next(err);
  }
});

adminRouter.patch('/store/orders/:id', async (req: AuthenticatedRequest, res, next) => {
  try {
    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });
    if (!canManageTechStore(req, techHub?.id ?? null)) {
      return res.status(403).json({ message: 'Tech Hub store access restricted' });
    }
    const data = parseBody(
      z.object({
        orderStatus: z.enum(['NEW', 'PROCESSING', 'COMPLETED', 'CANCELLED']),
      }),
      req.body,
      res,
    );
    if (!data) return;

    const updated = await prisma.storeOrder.update({
      where: { id: String(req.params.id) },
      data: { orderStatus: data.orderStatus },
    });
    return res.json(updated);
  } catch (err) {
    if (isNotFoundError(err)) {
      return res.status(404).json({ message: 'Order not found' });
    }
    return next(err);
  }
});
