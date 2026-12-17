import express, { Router, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import {
  ensureAiDefaults,
  getAiEngineStatus,
  invalidateAiCache,
  runAdminCopilot,
  streamJarvisSpeech,
  synthesizeJarvisSpeech,
} from '../services/aiEngine.js';
import {
  getEmailEngineStatus,
  sendTransactionalEmail,
  textToBrandedHtml,
  DIVISION_INBOX_MAP,
} from '../services/mailer.js';

export const adminAiRouter = Router();
adminAiRouter.use(express.json({ limit: '8mb' }));
adminAiRouter.use(requireAuth);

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

function canManageAssistant(
  req: AuthenticatedRequest,
  assistantDivisionId: string | null,
): boolean {
  if (req.admin?.role === 'SUPER_ADMIN') return true;
  return Boolean(
    req.admin?.divisionId && assistantDivisionId === req.admin.divisionId,
  );
}

adminAiRouter.get('/overview', async (req: AuthenticatedRequest, res, next) => {
  try {
    await ensureAiDefaults();
    const isSuper = req.admin?.role === 'SUPER_ADMIN';
    const divId = req.admin?.divisionId || '__unassigned__';
    const scopeWhere = isSuper ? {} : { divisionId: divId };

    const [assistants, totalConversations, totalHandovers, unansweredCount, knowledgeCount] =
      await Promise.all([
        prisma.aiAssistantConfig.findMany({
          where: isSuper ? undefined : { divisionId: divId },
          orderBy: { createdAt: 'asc' },
          include: { division: { select: { id: true, name: true, slug: true } } },
        }),
        prisma.aiConversation.count({
          where: { ...scopeWhere, channel: { not: 'admin_copilot' } },
        }),
        prisma.aiConversation.count({ where: { ...scopeWhere, handedOver: true } }),
        prisma.aiMessage.count({
          where: {
            unanswered: true,
            conversation: isSuper ? undefined : { divisionId: divId },
          },
        }),
        prisma.aiKnowledgeDoc.count({ where: scopeWhere }),
      ]);

    const engine = getAiEngineStatus();
    const email = getEmailEngineStatus();

    return res.json({
      engine,
      email,
      counts: {
        activeAssistants: assistants.filter((a) => a.enabled).length,
        totalAssistants: assistants.length,
        totalConversations,
        totalHandovers,
        unansweredCount,
        knowledgeCount,
      },
      assistants: assistants.map((a) => ({
        ...a,
        suggestedPrompts: (() => {
          try {
            return JSON.parse(a.suggestedPrompts);
          } catch {
            return [];
          }
        })(),
      })),
    });
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.put(
  '/assistants/:slug',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const existing = await prisma.aiAssistantConfig.findUnique({
        where: { slug: String(req.params.slug) },
      });
      if (!existing) {
        return res.status(404).json({ message: 'Assistant not found' });
      }
      if (!canManageAssistant(req, existing.divisionId)) {
        return res
          .status(403)
          .json({ message: 'Access denied for this division assistant' });
      }

      const data = parseBody(
        z.object({
          name: z.string().trim().min(2).max(80).optional(),
          subtitle: z.string().trim().max(120).optional(),
          enabled: z.boolean().optional(),
          voiceEnabled: z.boolean().optional(),
          autoReplyEnabled: z.boolean().optional(),
          autoReplyDirectives: z.string().trim().max(4000).optional(),
          greeting: z.string().trim().min(5).max(1000).optional(),
          systemPrompt: z.string().trim().min(10).max(4000).optional(),
          suggestedPrompts: z.array(z.string().trim().min(2).max(120)).max(6).optional(),
        }),
        req.body,
        res,
      );
      if (!data) return;

      const updated = await prisma.aiAssistantConfig.update({
        where: { slug: existing.slug },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
          ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
          ...(data.voiceEnabled !== undefined
            ? { voiceEnabled: data.voiceEnabled }
            : {}),
          ...(data.autoReplyEnabled !== undefined
            ? { autoReplyEnabled: data.autoReplyEnabled }
            : {}),
          ...(data.autoReplyDirectives !== undefined
            ? { autoReplyDirectives: data.autoReplyDirectives }
            : {}),
          ...(data.greeting !== undefined ? { greeting: data.greeting } : {}),
          ...(data.systemPrompt !== undefined
            ? { systemPrompt: data.systemPrompt }
            : {}),
          ...(data.suggestedPrompts !== undefined
            ? { suggestedPrompts: JSON.stringify(data.suggestedPrompts) }
            : {}),
        },
        include: { division: { select: { id: true, name: true, slug: true } } },
      });

      invalidateAiCache();
      return res.json(updated);
    } catch (err) {
      return next(err);
    }
  },
);

adminAiRouter.get('/knowledge', async (req: AuthenticatedRequest, res, next) => {
  try {
    const isSuper = req.admin?.role === 'SUPER_ADMIN';
    const items = await prisma.aiKnowledgeDoc.findMany({
      where: isSuper
        ? undefined
        : { divisionId: req.admin?.divisionId || '__unassigned__' },
      orderBy: { updatedAt: 'desc' },
      include: { division: { select: { id: true, name: true, slug: true } } },
    });
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.post('/knowledge', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(
      z.object({
        title: z.string().trim().min(2).max(160),
        category: z.enum(['FAQ', 'POLICY', 'CATALOG', 'SAFETY']).default('FAQ'),
        content: z.string().trim().min(5).max(5000),
        keywords: z.string().trim().max(300).optional().default(''),
        assistantSlug: z
          .enum([
            'corporate',
            'digital-tech-hub',
            'hair-beauty-lounge',
            'agribusiness',
            'global',
          ])
          .default('corporate'),
        active: z.boolean().optional().default(true),
      }),
      req.body,
      res,
    );
    if (!data) return;

    let divisionId: string | null = null;
    if (req.admin?.role === 'DIVISION_MANAGER') {
      divisionId = req.admin.divisionId;
      const ownAssistant = await prisma.aiAssistantConfig.findFirst({
        where: { divisionId: divisionId || '__none__' },
        select: { slug: true },
      });
      if (ownAssistant && data.assistantSlug !== ownAssistant.slug) {
        return res
          .status(403)
          .json({ message: 'You can only add knowledge to your own division assistant.' });
      }
    } else if (data.assistantSlug !== 'corporate' && data.assistantSlug !== 'global') {
      const div = await prisma.businessDivision.findUnique({
        where: { slug: data.assistantSlug },
        select: { id: true },
      });
      divisionId = div?.id ?? null;
    }

    const created = await prisma.aiKnowledgeDoc.create({
      data: {
        ...data,
        divisionId,
      },
      include: { division: { select: { id: true, name: true, slug: true } } },
    });
    invalidateAiCache();
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.delete(
  '/knowledge/:id',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const existing = await prisma.aiKnowledgeDoc.findUnique({
        where: { id: String(req.params.id) },
      });
      if (!existing) {
        return res.status(404).json({ message: 'Knowledge item not found' });
      }
      if (!canManageAssistant(req, existing.divisionId)) {
        return res.status(403).json({ message: 'Access denied' });
      }
      await prisma.aiKnowledgeDoc.delete({ where: { id: existing.id } });
      invalidateAiCache();
      return res.status(204).end();
    } catch (err) {
      return next(err);
    }
  },
);

adminAiRouter.get(
  '/conversations',
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const isSuper = req.admin?.role === 'SUPER_ADMIN';
      const items = await prisma.aiConversation.findMany({
        where: {
          channel: { not: 'admin_copilot' },
          ...(isSuper
            ? {}
            : { divisionId: req.admin?.divisionId || '__unassigned__' }),
        },
        orderBy: { updatedAt: 'desc' },
        take: 40,
        include: {
          division: { select: { id: true, name: true, slug: true } },
          messages: {
            orderBy: { createdAt: 'asc' },
          },
        },
      });
      return res.json(items);
    } catch (err) {
      return next(err);
    }
  },
);

adminAiRouter.post('/copilot', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(
      z.object({
        prompt: z.string().trim().max(2000).optional(),
        audioBase64: z.string().max(9_000_000).optional(),
        mimeType: z.string().trim().max(80).optional(),
      }),
      req.body,
      res,
    );
    if (!data) return;
    if (!data.prompt && !data.audioBase64) {
      return res
        .status(400)
        .json({ message: 'Enter a prompt or record a voice command' });
    }

    const result = await runAdminCopilot({
      admin: {
        id: req.admin!.id,
        name: req.admin!.name,
        email: req.admin!.email,
        role: req.admin!.role,
        divisionId: req.admin!.divisionId,
      },
      prompt: data.prompt,
      audio: data.audioBase64
        ? {
            base64: data.audioBase64,
            mimeType: data.mimeType || 'audio/webm',
          }
        : undefined,
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.post('/tts', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(
      z.object({ text: z.string().trim().min(1).max(1600) }),
      req.body,
      res,
    );
    if (!data) return;
    const audio = await synthesizeJarvisSpeech(data.text);
    return res.json(audio);
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.post('/tts-stream', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(
      z.object({ text: z.string().trim().min(1).max(1600) }),
      req.body,
      res,
    );
    if (!data) return;
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.flushHeaders?.();

    const ok = await streamJarvisSpeech(data.text, (pcm, sampleRate) => {
      res.write(`${JSON.stringify({ pcm, sampleRate })}\n`);
    });
    if (!ok) {
      res.write(`${JSON.stringify({ fallback: true })}\n`);
    }
    return res.end();
  } catch (err) {
    return next(err);
  }
});

adminAiRouter.post('/test-email', async (req: AuthenticatedRequest, res, next) => {
  try {
    const data = parseBody(
      z.object({
        to: z.string().trim().email().optional(),
      }),
      req.body || {},
      res,
    );
    if (!data) return;

    const targetEmail = data.to || DIVISION_INBOX_MAP.corporate.email;
    const status = getEmailEngineStatus();
    const result = await sendTransactionalEmail({
      to: targetEmail,
      replyTo: targetEmail,
      subject: 'MiztahRanking Live Email Alert Verification',
      text: `Hello Founder,\n\nThis is a live test alert from your MiztahRanking Admin Portal confirming that email notifications and customer replies are working via ${status.provider}.\n\nSent at: ${new Date().toISOString()}`,
      html: textToBrandedHtml({
        title: 'Live Email Alert Verified',
        subtitle: `Transport: ${status.provider.toUpperCase()}`,
        body: `Hello Founder,\n\nThis live test confirms that MiztahRanking phone alerts and customer enquiry replies are working through ${status.provider}.\n\nRecipient: ${targetEmail}\nSender: ${status.senderEmail}`,
        footerNote: 'MiztahRanking Enterprises Limited · Notification Test',
      }),
    });

    return res.json({
      recipient: targetEmail,
      senderEmail: status.senderEmail,
      ...result,
    });
  } catch (err) {
    return next(err);
  }
});
