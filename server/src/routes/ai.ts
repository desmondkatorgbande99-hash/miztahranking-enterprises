import express, { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import {
  generatePublicAiResponse,
  generatePublicVoiceResponse,
  getPublicAssistantConfig,
  streamJarvisSpeech,
  synthesizeJarvisSpeech,
} from '../services/aiEngine.js';
import {
  generateInquiryReferenceCode,
  processInquiryAutomation,
} from '../services/inquiryAutomation.js';

export const aiRouter = Router();
aiRouter.use(express.json({ limit: '8mb' }));

const chatLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 35,
  message: 'Too many MiztahAI messages. Please wait a moment and try again.',
});

const handoverLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many handover requests submitted. Please try again shortly.',
});

aiRouter.get('/config/:slug', async (req, res, next) => {
  try {
    const config = await getPublicAssistantConfig(req.params.slug);
    if (!config) {
      return res.status(404).json({ message: 'Assistant configuration not found' });
    }
    return res.json(config);
  } catch (err) {
    return next(err);
  }
});

const chatSchema = z.object({
  assistantSlug: z
    .enum(['corporate', 'digital-tech-hub', 'hair-beauty-lounge', 'agribusiness'])
    .default('corporate'),
  conversationId: z.string().trim().max(80).optional(),
  sessionKey: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().min(1, 'Please enter a message').max(2000),
  viaVoice: z.boolean().optional().default(false),
});

aiRouter.post('/chat', chatLimiter, async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Invalid chat payload',
      });
    }

    const { assistantSlug, conversationId, sessionKey, message, viaVoice } =
      parsed.data;

    let convoId = conversationId;
    if (!convoId) {
      const config = await prisma.aiAssistantConfig.findUnique({
        where: { slug: assistantSlug },
        select: { divisionId: true },
      });
      const convo = await prisma.aiConversation.create({
        data: {
          assistantSlug,
          divisionId: config?.divisionId ?? null,
          sessionKey,
          channel: viaVoice ? 'voice' : 'web',
        },
      });
      convoId = convo.id;
    }

    const previousMessages = conversationId
      ? await prisma.aiMessage.findMany({
          where: { conversationId: convoId },
          orderBy: { createdAt: 'asc' },
          take: 8,
          select: { role: true, content: true },
        })
      : [];

    const aiRes = await generatePublicAiResponse({
      assistantSlug,
      history: previousMessages,
      message,
    });

    res.json({
      conversationId: convoId,
      reply: aiRes.reply,
      suggestedLinks: aiRes.suggestedLinks,
      handoverRecommended: aiRes.handoverRecommended,
      provider: aiRes.provider,
    });

    // Persist chat turn logs asynchronously after flushing response
    void prisma.aiMessage
      .createMany({
        data: [
          {
            conversationId: convoId,
            role: 'user',
            content: message,
            viaVoice,
          },
          {
            conversationId: convoId,
            role: 'assistant',
            content: aiRes.reply,
            unanswered: aiRes.unanswered,
            provider: aiRes.provider,
          },
        ],
      })
      .catch((err) => console.error('AI message log write failed:', err));
    return;
  } catch (err) {
    return next(err);
  }
});

const voiceSchema = z.object({
  assistantSlug: z
    .enum(['corporate', 'digital-tech-hub', 'hair-beauty-lounge', 'agribusiness'])
    .default('corporate'),
  conversationId: z.string().trim().max(80).optional(),
  sessionKey: z.string().trim().max(120).optional().default(''),
  audioBase64: z.string().min(16, 'Audio recording is empty').max(9_000_000),
  mimeType: z
    .string()
    .trim()
    .regex(/^audio\/[a-z0-9.+-]+/i, 'Unsupported audio format')
    .default('audio/webm'),
});

aiRouter.post('/voice', chatLimiter, async (req, res, next) => {
  try {
    const parsed = voiceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Invalid voice payload',
      });
    }

    const { assistantSlug, conversationId, sessionKey, audioBase64, mimeType } =
      parsed.data;

    const config = await prisma.aiAssistantConfig.findUnique({
      where: { slug: assistantSlug },
      select: { divisionId: true },
    });

    let convo = conversationId
      ? await prisma.aiConversation.findUnique({ where: { id: conversationId } })
      : null;

    if (!convo) {
      convo = await prisma.aiConversation.create({
        data: {
          assistantSlug,
          divisionId: config?.divisionId ?? null,
          sessionKey,
          channel: 'voice',
        },
      });
    }

    const previousMessages = await prisma.aiMessage.findMany({
      where: { conversationId: convo.id },
      orderBy: { createdAt: 'asc' },
      take: 10,
      select: { role: true, content: true },
    });

    const aiRes = await generatePublicVoiceResponse({
      assistantSlug,
      history: previousMessages,
      audioBase64,
      mimeType,
    });

    if (aiRes.requiresBrowserVoiceFallback) {
      return res.json({
        conversationId: convo.id,
        requiresBrowserVoiceFallback: true,
        reply: aiRes.reply,
        suggestedLinks: [],
        handoverRecommended: false,
        provider: aiRes.provider,
      });
    }

    await prisma.aiMessage.create({
      data: {
        conversationId: convo.id,
        role: 'user',
        content: aiRes.transcript || '(Voice message)',
        viaVoice: true,
      },
    });

    await prisma.aiMessage.create({
      data: {
        conversationId: convo.id,
        role: 'assistant',
        content: aiRes.reply,
        unanswered: aiRes.unanswered,
        provider: aiRes.provider,
      },
    });

    return res.json({
      conversationId: convo.id,
      transcript: aiRes.transcript,
      reply: aiRes.reply,
      suggestedLinks: aiRes.suggestedLinks,
      handoverRecommended: aiRes.handoverRecommended,
      provider: aiRes.provider,
    });
  } catch (err) {
    return next(err);
  }
});

const handoverSchema = z.object({
  assistantSlug: z
    .enum(['corporate', 'digital-tech-hub', 'hair-beauty-lounge', 'agribusiness'])
    .default('corporate'),
  conversationId: z.string().trim().max(80).optional(),
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email').max(160),
  phone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(2, 'Please enter a short subject').max(180),
  summary: z.string().trim().min(5, 'Please provide a brief note').max(4000),
});

aiRouter.post('/handover', handoverLimiter, async (req, res, next) => {
  try {
    const parsed = handoverSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Please check your details',
      });
    }

    const { assistantSlug, conversationId, name, email, phone, subject, summary } =
      parsed.data;

    const config = await prisma.aiAssistantConfig.findUnique({
      where: { slug: assistantSlug },
      select: { divisionId: true, name: true },
    });

    const referenceCode = generateInquiryReferenceCode();

    const inquiry = await prisma.contactInquiry.create({
      data: {
        referenceCode,
        name,
        email,
        phone,
        company: 'Via MiztahAI Concierge',
        subject: `[MiztahAI · ${config?.name || assistantSlug}] ${subject}`,
        message: summary,
        divisionId: config?.divisionId ?? null,
      },
    });

    if (conversationId) {
      await prisma.aiConversation
        .update({
          where: { id: conversationId },
          data: {
            visitorName: name,
            visitorEmail: email,
            handedOver: true,
            inquiryId: inquiry.id,
          },
        })
        .catch(() => {});
    }

    void processInquiryAutomation(inquiry.id);

    return res.status(201).json({
      inquiryId: inquiry.id,
      referenceCode: inquiry.referenceCode,
      message:
        `Your request has been logged (Ref: ${inquiry.referenceCode}) and our team has been alerted.`,
    });
  } catch (err) {
    return next(err);
  }
});

const ttsSchema = z.object({
  text: z.string().trim().min(1).max(1600),
});

aiRouter.post('/tts', chatLimiter, async (req, res, next) => {
  try {
    const parsed = ttsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Text is required for speech' });
    }
    const audio = await synthesizeJarvisSpeech(parsed.data.text);
    return res.json(audio);
  } catch (err) {
    return next(err);
  }
});

aiRouter.post('/tts-stream', chatLimiter, async (req, res, next) => {
  try {
    const parsed = ttsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Text is required for speech' });
    }
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.flushHeaders?.();

    const ok = await streamJarvisSpeech(parsed.data.text, (pcm, sampleRate) => {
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
