import { randomInt } from 'crypto';
import { prisma } from '../lib/prisma.js';
import {
  buildGroundingContext,
  callConfiguredLlmJson,
  ensureAiDefaults,
  getAiEngineStatus,
  parseJsonObject,
} from './aiEngine.js';
import {
  DIVISION_INBOX_MAP,
  resolveDivisionInbox,
  sendTransactionalEmail,
  textToBrandedHtml,
  type EmailSendResult,
} from './mailer.js';

function toDeliveryStatus(res: EmailSendResult): 'SENT' | 'FAILED' | 'SAVED_ONLY' {
  if (res.sent) return 'SENT';
  if (res.provider === 'none') return 'SAVED_ONLY';
  return 'FAILED';
}

interface AutoEvalDecision {
  shouldAutoReply: boolean;
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  subject: string;
  replyBody: string;
}

export function generateInquiryReferenceCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[randomInt(0, alphabet.length)];
  }
  return `MR-${suffix}`;
}

function buildCompactGroundingText(
  assistantSlug: string,
  context: Awaited<ReturnType<typeof buildGroundingContext>>,
) {
  const contentMap = new Map(context.siteContent.map((s) => [s.key, s.body]));
  const phone = contentMap.get('contact_phone') || '+2348165291943';
  const address = contentMap.get('contact_address') || 'Benue State, Nigeria';
  const founder = contentMap.get('founder_name') || 'Gbande Desmond Kator';

  const divisions = context.divisions
    .map((d) => `- ${d.name} (${d.sector}): ${d.description}`)
    .join('\n');

  const services = context.services
    .filter(
      (s) =>
        assistantSlug === 'corporate' ||
        !s.division?.slug ||
        s.division.slug === assistantSlug,
    )
    .map((s) => `- ${s.title} (${s.category}): ${s.description}`)
    .join('\n');

  const projects = context.projects
    .filter(
      (p) =>
        assistantSlug === 'corporate' ||
        !p.division?.slug ||
        p.division.slug === assistantSlug,
    )
    .slice(0, 8)
    .map((p) => `- ${p.title} (${p.sector}, ${p.location}): ${p.description}`)
    .join('\n');

  const docs = context.docs
    .map((d) => `- [${d.category}] ${d.title}: ${d.content}`)
    .join('\n');

  return {
    phone,
    address,
    founder,
    text: `Parent Company: MiztahRanking Enterprises Limited
Founder & CEO: ${founder}
Phone: ${phone}
Location: ${address}

Operating Divisions:
${divisions || 'None listed'}

Services:
${services || 'None listed'}

Projects:
${projects || 'None listed'}

Approved Knowledge Base & FAQs:
${docs || 'None added yet'}`,
  };
}

function hasMandatoryHumanTrigger(assistantSlug: string, text: string): string | null {
  const q = text.toLowerCase();
  if (/\b(complaint|refund|lawsuit|legal|sue|fraud|scam|dispute|angry|damaged)\b/.test(q)) {
    return 'Customer complaint, dispute, or legal matter requires human attention.';
  }
  if (
    assistantSlug === 'agribusiness' &&
    /\b(dosage|dose|mix|mixing ratio|application rate|litres per hectare|ml per litre|herbicide|pesticide|fungicide|insecticide)\b/.test(
      q,
    )
  ) {
    return 'Agro-chemical/pesticide dosage or application request requires human agronomist review.';
  }
  return null;
}

async function evaluateInquiryWithAi(params: {
  assistantSlug: string;
  divisionLabel: string;
  divisionEmail: string;
  autoReplyEnabled: boolean;
  directives: string;
  inquiry: {
    referenceCode: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    subject: string;
    message: string;
  };
  groundingText: string;
  phone: string;
}): Promise<AutoEvalDecision | null> {
  const aiStatus = getAiEngineStatus();
  if (!aiStatus.hasLiveKey) return null;

  const systemInstruction = `You are MiztahAI's Inquiry Triage & Auto-Responder Engine for ${params.divisionLabel} (a part of MiztahRanking Enterprises Limited, Benue State, Nigeria).

YOUR TASK:
1. Read the customer inquiry carefully.
2. Check whether "AI Auto-Reply Mode" is ENABLED (${params.autoReplyEnabled ? 'ENABLED' : 'DISABLED'}).
3. Check the Admin's Auto-Reply Directives below AND the mandatory safety rules.
4. Decide whether MiztahAI is authorized to send an immediate email response OR must hold the inquiry for Founder/Staff human review.
5. ALWAYS draft a helpful, courteous email response in "replyBody" (if held for human, this becomes the Founder's suggested reply draft inside the Admin Portal).

MANDATORY HARD SAFETY RULES (NEVER set shouldAutoReply=true if ANY apply):
- AI Auto-Reply Mode is DISABLED.
- The customer asks for custom Naira/USD price quotes, bulk tonnage pricing, binding timelines, contract terms, or investment/partnership commitments not explicitly stated in Approved Business Data.
- The customer requests a confirmed salon booking time slot or home-service scheduling commitment.
- For AgriBusiness: ANY question about herbicide/pesticide/fertilizer dosages, mixing ratios, spray calibration, or chemical safety instructions.
- Any complaint, billing dispute, refund request, legal question, or urgent escalation.
- Anything outside the Admin Auto-Reply Directives or missing from Approved Business Data.

ADMIN AUTO-REPLY DIRECTIVES FOR ${params.divisionLabel}:
${params.directives || 'Hold all enquiries for human review unless purely general informational questions covered by Approved Business Data.'}

APPROVED BUSINESS DATA:
${params.groundingText}

RETURN STRICT JSON ONLY (no markdown fences):
{
  "shouldAutoReply": true or false,
  "confidence": "HIGH" | "MEDIUM" | "LOW",
  "reason": "1 concise sentence explaining why this qualifies for auto-reply or must wait for human review",
  "subject": "Re: ${params.inquiry.subject}",
  "replyBody": "Clear, warm, professional email body (NO markdown symbols like ** or #, address customer by name, mention reference ${params.inquiry.referenceCode} if appropriate, sign off warmly as ${params.divisionLabel} Desk — Phone: ${params.phone} / Email: ${params.divisionEmail})."
}`;

  const userText = `Incoming Inquiry:
Reference: ${params.inquiry.referenceCode}
Name: ${params.inquiry.name}
Company: ${params.inquiry.company || 'Individual'}
Phone: ${params.inquiry.phone || 'Not provided'}
Subject: ${params.inquiry.subject}
Message:
${params.inquiry.message}`;

  try {
    const res = await callConfiguredLlmJson({
      systemInstruction,
      userText,
      maxOutputTokens: 700,
    });
    const parsed = parseJsonObject<Partial<AutoEvalDecision>>(res.rawText);
    if (!parsed || typeof parsed.replyBody !== 'string' || !parsed.replyBody.trim()) {
      return null;
    }

    const confidence =
      parsed.confidence === 'HIGH' || parsed.confidence === 'MEDIUM'
        ? parsed.confidence
        : 'LOW';

    return {
      shouldAutoReply: Boolean(parsed.shouldAutoReply),
      confidence,
      reason:
        typeof parsed.reason === 'string' && parsed.reason.trim()
          ? parsed.reason.trim()
          : 'Evaluated against division directives.',
      subject:
        typeof parsed.subject === 'string' && parsed.subject.trim()
          ? parsed.subject.trim()
          : `Re: ${params.inquiry.subject}`,
      replyBody: parsed.replyBody.trim(),
    };
  } catch (err) {
    console.error('AI inquiry evaluation error:', err);
    return null;
  }
}

export async function processInquiryAutomation(inquiryId: string): Promise<void> {
  try {
    await ensureAiDefaults();

    const inquiry = await prisma.contactInquiry.findUnique({
      where: { id: inquiryId },
      include: {
        division: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!inquiry) return;

    const assistantSlug =
      inquiry.division?.slug === 'digital-tech-hub' ||
      inquiry.division?.slug === 'hair-beauty-lounge' ||
      inquiry.division?.slug === 'agribusiness'
        ? inquiry.division.slug
        : 'corporate';

    const divisionInbox = resolveDivisionInbox(assistantSlug);
    const refCode = inquiry.referenceCode || inquiry.id.slice(0, 8).toUpperCase();

    const [assistantConfig, grounding] = await Promise.all([
      prisma.aiAssistantConfig.findUnique({ where: { slug: assistantSlug } }),
      buildGroundingContext(assistantSlug),
    ]);

    const compact = buildCompactGroundingText(assistantSlug, grounding);
    const mandatoryReason = hasMandatoryHumanTrigger(
      assistantSlug,
      `${inquiry.subject}\n${inquiry.message}`,
    );

    const evalResult = await evaluateInquiryWithAi({
      assistantSlug,
      divisionLabel: divisionInbox.label,
      divisionEmail: divisionInbox.email,
      autoReplyEnabled: Boolean(assistantConfig?.autoReplyEnabled),
      directives: assistantConfig?.autoReplyDirectives || '',
      inquiry: {
        referenceCode: refCode,
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        company: inquiry.company,
        subject: inquiry.subject,
        message: inquiry.message,
      },
      groundingText: compact.text,
      phone: compact.phone,
    });

    const canAutoSend =
      Boolean(assistantConfig?.autoReplyEnabled) &&
      !mandatoryReason &&
      evalResult !== null &&
      evalResult.shouldAutoReply &&
      evalResult.confidence === 'HIGH';

    if (canAutoSend && evalResult) {
      const autoReplySubject = `${evalResult.subject} [${refCode}]`;
      const autoReplyText = `${evalResult.replyBody}\n\n---\nNote: This immediate reply was prepared by MiztahAI on behalf of ${divisionInbox.label} based on verified company directives (Ref: ${refCode}). Reply directly to this email or call ${compact.phone} if you would like a human specialist to follow up.`;

      const customerMail = await sendTransactionalEmail({
        to: inquiry.email,
        replyTo: divisionInbox.email,
        subject: autoReplySubject,
        text: autoReplyText,
        html: textToBrandedHtml({
          title: divisionInbox.label,
          subtitle: `Official AI-Assisted Response · Reference ${refCode}`,
          body: autoReplyText,
          footerNote: `${divisionInbox.label} · ${compact.address} · ${divisionInbox.email} · ${compact.phone}`,
        }),
      });

      const customerDeliveryStatus = toDeliveryStatus(customerMail);

      await Promise.all([
        prisma.inquiryReply.create({
          data: {
            inquiryId: inquiry.id,
            senderType: 'AI_AUTO',
            senderName: 'MiztahAI Auto-Responder',
            subject: autoReplySubject,
            body: autoReplyText,
            deliveryStatus: customerDeliveryStatus,
            deliveryError: customerMail.error || '',
          },
        }),
        prisma.contactInquiry.update({
          where: { id: inquiry.id },
          data: {
            aiHandled: true,
            aiNote: `Auto-replied (${customerDeliveryStatus}): ${evalResult.reason}`,
            aiDraftReply: evalResult.replyBody,
            status: 'IN_PROGRESS',
          },
        }),
      ]);

      const alertBody = `Hello Founder,

A new inquiry was submitted on ${divisionInbox.label} and MiztahAI sent an automatic reply under your active directives.

Reference: ${refCode}
From: ${inquiry.name} (${inquiry.email})
Phone: ${inquiry.phone || 'Not provided'}
Company: ${inquiry.company || 'Not provided'}
Subject: ${inquiry.subject}

CUSTOMER MESSAGE:
${inquiry.message}

AI EVALUATION:
${evalResult.reason}

EMAIL DELIVERY TO CUSTOMER: ${customerDeliveryStatus}${customerMail.error ? ` (${customerMail.error})` : ''}

REPLY SENT BY MIZTAHAI:
${evalResult.replyBody}

You can review this conversation or send a personal follow-up anytime in your Admin Portal -> Inquiries.`;

      const alertMail = await sendTransactionalEmail({
        to: divisionInbox.email,
        cc: DIVISION_INBOX_MAP.corporate.email,
        replyTo: inquiry.email,
        subject: `[AI Auto-Replied · ${refCode}] ${divisionInbox.label}: ${inquiry.subject}`,
        text: alertBody,
        html: textToBrandedHtml({
          title: `Phone Alert · AI Auto-Replied (${refCode})`,
          subtitle: `${divisionInbox.label} (${divisionInbox.email})`,
          body: alertBody,
          footerNote: 'MiztahRanking Enterprise Alert Desk · Reply directly to reach the customer or manage inside /admin.',
        }),
      });
      if (!alertMail.sent && alertMail.error) {
        await prisma.contactInquiry.update({
          where: { id: inquiry.id },
          data: {
            aiNote: `Auto-replied (${customerDeliveryStatus}): ${evalResult.reason} · Phone Alert Note: ${alertMail.error}`,
          },
        });
      }
      return;
    }

    // Held for Human Review (auto-reply disabled, safety trigger hit, or outside directives)
    const holdReason =
      mandatoryReason ||
      (!assistantConfig?.autoReplyEnabled
        ? 'AI Auto-Reply is currently turned off for this division; held for personal response.'
        : evalResult?.reason || 'Held for Founder/Staff personal response.');

    const suggestedDraft = evalResult?.replyBody || '';

    // Customer receipt confirmation
    const receiptBody = `Dear ${inquiry.name},

Thank you for contacting ${divisionInbox.label} (MiztahRanking Enterprises Limited).

We have received your enquiry and assigned it reference ${refCode}. Our team has been notified and will reply directly to this email address shortly.

YOUR REFERENCE NUMBER: ${refCode}
SUBJECT: ${inquiry.subject}

Please keep this reference number for follow-up, or reach our desk directly by phone at ${compact.phone}.

Warm regards,
${divisionInbox.label}
Phone: ${compact.phone}
Email: ${divisionInbox.email}
${compact.address}`;

    const receiptMail = await sendTransactionalEmail({
      to: inquiry.email,
      replyTo: divisionInbox.email,
      subject: `Enquiry Received [${refCode}] — ${divisionInbox.label}`,
      text: receiptBody,
      html: textToBrandedHtml({
        title: `Enquiry Received · ${refCode}`,
        subtitle: divisionInbox.label,
        body: receiptBody,
        footerNote: `${divisionInbox.label} · MiztahRanking Enterprises Limited · ${compact.address}`,
      }),
    });

    // Phone Alert to Division Gmail Inbox (+ Parent HQ Copy)
    const founderAlertBody = `Hello Founder,

You have a NEW customer inquiry waiting for your reply on ${divisionInbox.label}.

Reference: ${refCode}
From: ${inquiry.name}
Email: ${inquiry.email}
Phone: ${inquiry.phone || 'Not provided'}
Company: ${inquiry.company || 'Not provided'}
Subject: ${inquiry.subject}

CUSTOMER MESSAGE:
${inquiry.message}

STATUS NOTE:
${holdReason}
${
  suggestedDraft
    ? `\nSUGGESTED AI DRAFT (ready in /admin -> Inquiries):\n${suggestedDraft}\n`
    : ''
}
HOW TO REPLY:
1. Open your Admin Portal (/admin -> Inquiries) to edit & send an official tracked reply, OR
2. Hit Reply directly on this email to email ${inquiry.email}.`;

    const alertMail = await sendTransactionalEmail({
      to: divisionInbox.email,
      cc: DIVISION_INBOX_MAP.corporate.email,
      replyTo: inquiry.email,
      subject: `[Action Needed · ${refCode}] New ${divisionInbox.label} Enquiry: ${inquiry.subject}`,
      text: founderAlertBody,
      html: textToBrandedHtml({
        title: `New Enquiry Alert · ${refCode}`,
        subtitle: `${divisionInbox.label} (${divisionInbox.email})`,
        body: founderAlertBody,
        footerNote: 'MiztahRanking Enterprise Alert Desk · Reply directly to email the customer or send from /admin.',
      }),
    });

    const alertStatusText = alertMail.sent
      ? `Phone Alert: SENT (${alertMail.provider} -> ${divisionInbox.email}${divisionInbox.email !== DIVISION_INBOX_MAP.corporate.email ? ` + CC ${DIVISION_INBOX_MAP.corporate.email}` : ''})`
      : `Phone Alert: NOT SENT (${alertMail.error || 'No email transport'})`;
    const receiptStatusText = receiptMail.sent
      ? `Customer Receipt: SENT (${receiptMail.provider})`
      : `Customer Receipt: NOT SENT`;

    await prisma.contactInquiry.update({
      where: { id: inquiry.id },
      data: {
        aiHandled: false,
        aiNote: `${holdReason} · ${alertStatusText} · ${receiptStatusText}`,
        aiDraftReply: suggestedDraft,
      },
    });
  } catch (err) {
    console.error('processInquiryAutomation failed:', err);
  }
}

export async function sendAdminInquiryReply(params: {
  inquiryId: string;
  adminName: string;
  subject?: string;
  body: string;
  nextStatus?: 'NEW' | 'IN_PROGRESS' | 'RESOLVED';
}) {
  const inquiry = await prisma.contactInquiry.findUnique({
    where: { id: params.inquiryId },
    include: {
      division: { select: { id: true, name: true, slug: true } },
    },
  });
  if (!inquiry) {
    throw new Error('INQUIRY_NOT_FOUND');
  }

  const assistantSlug =
    inquiry.division?.slug === 'digital-tech-hub' ||
    inquiry.division?.slug === 'hair-beauty-lounge' ||
    inquiry.division?.slug === 'agribusiness'
      ? inquiry.division.slug
      : 'corporate';

  const divisionInbox = resolveDivisionInbox(assistantSlug);
  const refCode = inquiry.referenceCode || inquiry.id.slice(0, 8).toUpperCase();
  const finalSubject =
    params.subject?.trim() || `Re: ${inquiry.subject} [${refCode}]`;

  const phoneSite = await prisma.siteContent.findUnique({
    where: { key: 'contact_phone' },
  });
  const phone = phoneSite?.body || '+2348165291943';

  const mailResult = await sendTransactionalEmail({
    to: inquiry.email,
    replyTo: divisionInbox.email,
    subject: finalSubject,
    text: `${params.body.trim()}\n\n---\n${divisionInbox.label} · MiztahRanking Enterprises Limited\nReference: ${refCode} · Phone: ${phone} · Email: ${divisionInbox.email}`,
    html: textToBrandedHtml({
      title: divisionInbox.label,
      subtitle: `Official Response · Reference ${refCode}`,
      body: params.body.trim(),
      footerNote: `${divisionInbox.label} · Reference ${refCode} · ${divisionInbox.email} · ${phone}`,
    }),
  });

  const deliveryStatus = toDeliveryStatus(mailResult);
  const targetStatus = params.nextStatus || 'RESOLVED';

  const [reply] = await Promise.all([
    prisma.inquiryReply.create({
      data: {
        inquiryId: inquiry.id,
        senderType: 'ADMIN',
        senderName: params.adminName || 'MiztahRanking Desk',
        subject: finalSubject,
        body: params.body.trim(),
        deliveryStatus,
        deliveryError: mailResult.error || '',
      },
    }),
    prisma.contactInquiry.update({
      where: { id: inquiry.id },
      data: { status: targetStatus },
    }),
  ]);

  const updatedInquiry = await prisma.contactInquiry.findUnique({
    where: { id: inquiry.id },
    include: {
      division: { select: { id: true, name: true, slug: true } },
      replies: { orderBy: { createdAt: 'asc' } },
    },
  });

  return {
    reply,
    inquiry: updatedInquiry,
    mailResult: { ...mailResult, status: deliveryStatus },
  };
}
