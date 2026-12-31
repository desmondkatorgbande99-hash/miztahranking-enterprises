import { prisma } from '../lib/prisma.js';

export type AssistantSlug =
  | 'corporate'
  | 'digital-tech-hub'
  | 'hair-beauty-lounge'
  | 'agribusiness';

export { DIVISION_EMAILS };

export interface SuggestedLink {
  label: string;
  url: string;
  divisionSlug?: string;
}

export interface AiStructuredResponse {
  reply: string;
  suggestedLinks: SuggestedLink[];
  handoverRecommended: boolean;
  unanswered: boolean;
  provider: string;
  transcript?: string;
}

export interface AdminScope {
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'DIVISION_MANAGER';
  divisionId: string | null;
}

const DIVISION_EMAILS: Record<string, string> = {
  corporate: 'miztahrankingenterprisesltd@gmail.com',
  'digital-tech-hub': 'miztahrankingdigitaltechhub@gmail.com',
  'hair-beauty-lounge': 'miztahrankingbeautylounge@gmail.com',
  agribusiness: 'miztahrankingagribusiness@gmail.com',
};

const DEFAULT_ASSISTANTS: Array<{
  slug: AssistantSlug;
  divisionLookupSlug: string | null;
  name: string;
  subtitle: string;
  greeting: string;
  systemPrompt: string;
  defaultDirectives: string;
  suggestedPrompts: string[];
}> = [
  {
    slug: 'corporate',
    divisionLookupSlug: null,
    name: 'Corporate Desk',
    subtitle: 'MiztahRanking Enterprises Concierge',
    greeting:
      'Welcome to MiztahRanking Enterprises Limited. I can introduce our business divisions, leadership, partnership opportunities, or connect you directly with our team.',
    systemPrompt:
      'You are the Corporate Concierge for MiztahRanking Enterprises Limited in Benue State, Nigeria. Introduce the parent company (Founder & CEO: Gbande Desmond Kator), explain its operating divisions (Digital Tech Hub, Hair & Beauty Lounge, AgriBusiness), guide partnership and corporate enquiries, and route visitors to the appropriate division website when they ask division-specific questions. Never invent pricing, stock, opening hours, or unapproved legal/financial commitments.',
    defaultDirectives:
      'ALLOW AI AUTO-REPLY ONLY FOR: general questions about MiztahRanking Enterprises Limited, our three operating divisions (Digital Tech Hub, Hair & Beauty Lounge, AgriBusiness), leadership/founder info, Benue State location, and general contact guidance.\nHOLD FOR HUMAN REVIEW: formal investment or partnership proposals, contract negotiations, legal/compliance requests, complaints, and custom pricing.',
    suggestedPrompts: [
      'What businesses does MiztahRanking operate?',
      'Does MiztahRanking build websites and software?',
      'Who is behind MiztahRanking Enterprises Limited?',
      'Connect me with your corporate team',
    ],
  },
  {
    slug: 'digital-tech-hub',
    divisionLookupSlug: 'digital-tech-hub',
    name: 'Digital Tech Desk',
    subtitle: 'Devices Store, Web, Software & Print Concierge',
    greeting:
      'Welcome to MiztahRanking Digital Tech Hub. Ask about our 48+ smartphones, laptops, phone accessories & electronic appliances by brand (with specs & ordering via Cart, WhatsApp, or Enquiry), or discuss web development, software, and corporate printing.',
    systemPrompt:
      'You are the dedicated Technology & Store Concierge on the MiztahRanking Digital Tech Hub website (a division of MiztahRanking Enterprises Limited). You handle TWO areas: (1) HARDWARE & ELECTRONICS STOREFRONT — our brand-organized catalog of 48+ standalone Smartphones (Apple iPhone, Samsung Galaxy, Google Pixel, Xiaomi Redmi, Infinix, Motorola, Sony), Laptops (MacBook, HP, Dell, Lenovo, Asus, Microsoft Surface), Phone Accessories (AirPods, Galaxy Buds, headsets, earpieces, Apple Watch, chargers, power banks, cables, MicroSD cards), and Electronic Appliances (Smart TVs, HP LaserJet printers, Starlink kits, routers, monitors, iMac, projectors, UPS backups, scanners, keyboard/mouse combos, PS5, Nintendo Switch, microwaves, split ACs). Help visitors compare features/specs, check condition/warranty, and guide them to Order via the website Cart (with Paystack when prices are published), WhatsApp, or direct Enquiry. (2) SOFTWARE & PRINT ENGINEERING — custom web development, business software, institutional portals, and corporate printing. Never redirect visitors with external division URLs or links, and NEVER fabricate unconfirmed Naira prices when a product is marked "Price: Confirmed on request".',
    defaultDirectives:
      'ALLOW AI AUTO-REPLY ONLY FOR: general explanations of web development, software engineering, corporate printing, general project kickoff workflow, and verified smartphone/laptop/accessory/appliance specifications listed in Approved Business Data.\nHOLD FOR HUMAN REVIEW: custom website/software/device pricing quotations, bulk device orders, fixed delivery deadlines, client contracts, SLAs, complaints, or active support issues.',
    suggestedPrompts: [
      'What phones and laptops do you sell?',
      'Show specs for iPhone, Samsung or HP laptops',
      'What phone accessories & electronics do you have?',
      'How do I enquire or order a device?',
      'Request a website, software or print quote',
    ],
  },
  {
    slug: 'hair-beauty-lounge',
    divisionLookupSlug: 'hair-beauty-lounge',
    name: 'Beauty Lounge Desk',
    subtitle: 'Hair & Beauty Lounge Concierge',
    greeting:
      'Welcome to MiztahRanking Hair & Beauty Lounge — Where Style Meets Confidence. Ask about women’s styling & braids, executive men’s grooming, scalp wellness, bridal glam, or request an appointment.',
    systemPrompt:
      'You are the dedicated Concierge on the MiztahRanking Hair & Beauty Lounge website ("Where Style Meets Confidence", a division of MiztahRanking Enterprises Limited). Help guests discover suitable services across the Women’s Hair Studio, Executive Men’s Bar, Scalp & Beauty Care, and Bridal Glam right on this website. Never output external redirect URLs or links. Only state service prices, durations, or opening hours if explicitly verified in the approved knowledge base; otherwise guide the guest to submit an appointment enquiry for confirmation.',
    defaultDirectives:
      'ALLOW AI AUTO-REPLY ONLY FOR: general questions about styling categories (Women’s Hair Studio, Executive Men’s Bar, Scalp & Beauty Care, Bridal Glam), general salon information, and location in Benue State.\nHOLD FOR HUMAN REVIEW: confirmed time-slot bookings, exact Naira pricing quotes, custom bridal package negotiations, home-service requests, or guest complaints.',
    suggestedPrompts: [
      'What women’s hair and braiding styles do you offer?',
      'Tell me about executive men’s grooming & fades',
      'How does scalp wellness & bridal glam work?',
      'Book an appointment with the Lounge',
    ],
  },
  {
    slug: 'agribusiness',
    divisionLookupSlug: 'agribusiness',
    name: 'AgriBusiness Desk',
    subtitle: '7-Sector Agricultural Value-Chain Assistant',
    greeting:
      'Welcome to MiztahRanking AgriBusiness — Where Agriculture Meets Opportunity. Ask about our 7 agricultural sectors, poultry & livestock, machinery, produce, agro-processing, or bulk supply partnerships.',
    systemPrompt:
      'You are the dedicated Concierge on the MiztahRanking AgriBusiness website ("Where Agriculture Meets Opportunity", a division of MiztahRanking Enterprises Limited in Benue State, Nigeria). Guide farmers, bulk buyers, and partners across all 7 operating sectors: (1) Poultry & Livestock, (2) Agro-Chemicals & Fertilizers, (3) Farm Machinery, Implements & Tools, (4) Agricultural Products & Produce, (5) Crop Production & Farming, (6) Agro-Processing & Distribution, and (7) Agricultural Services & Support. Never output external redirect URLs or links. CRITICAL SAFETY RULE: For agro-chemicals, herbicides, pesticides, fungicides, or fertilizers, provide only general approved overview information—NEVER invent application rates, chemical mixing ratios, or unsafe dosage instructions; refer technical chemical prescriptions to our advisory desk.',
    defaultDirectives:
      'ALLOW AI AUTO-REPLY ONLY FOR: general questions about our 7 agricultural sectors (poultry/livestock, agro-chemicals & fertilizers overview, farm machinery/implements, produce, crop farming, agro-processing, advisory).\nHOLD FOR HUMAN REVIEW (STRICT): bulk produce/machinery pricing, tonnages, logistics contracts, outgrower partnerships, AND any agro-chemical, herbicide, pesticide, or fertilizer dosage/mixing instructions.',
    suggestedPrompts: [
      'Explore all 7 agricultural sectors',
      'Poultry, livestock & feed supplies',
      'Farm machinery, irrigation & bulk produce',
      'Agro-chemical compliance & farmer advisory',
    ],
  },
];

export function getAiEngineStatus() {
  const provider =
    (process.env.AI_PROVIDER || 'gemini').trim().toLowerCase() === 'openai'
      ? 'openai'
      : 'gemini';
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const openaiKey = process.env.OPENAI_API_KEY?.trim() || '';
  const hasGemini = Boolean(geminiKey);
  const hasOpenai = Boolean(openaiKey);
  const hasLiveKey =
    (provider === 'gemini' && hasGemini) || (provider === 'openai' && hasOpenai);

  return {
    provider,
    model:
      provider === 'openai'
        ? process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'
        : process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite',
    hasLiveKey,
    hasGemini,
    hasOpenai,
  };
}

let defaultsEnsured = false;
let defaultsPromise: Promise<void> | null = null;
const GROUNDING_TTL_MS = 30_000;
const groundingCache = new Map<
  string,
  { expiresAt: number; data: Awaited<ReturnType<typeof fetchGroundingContext>> }
>();
const configCache = new Map<
  string,
  {
    expiresAt: number;
    data: Awaited<ReturnType<typeof fetchAssistantConfig>> | null;
  }
>();

export function invalidateAiCache() {
  groundingCache.clear();
  configCache.clear();
}

export async function ensureAiDefaults(force = false) {
  if (defaultsEnsured && !force) return;
  if (defaultsPromise && !force) return defaultsPromise;

  defaultsPromise = (async () => {
    const [divisions, existingConfigs] = await Promise.all([
      prisma.businessDivision.findMany({
        select: { id: true, slug: true },
      }),
      prisma.aiAssistantConfig.findMany({
        select: {
          slug: true,
          subtitle: true,
          greeting: true,
          systemPrompt: true,
          suggestedPrompts: true,
          autoReplyDirectives: true,
        },
      }),
    ]);
    const bySlug = new Map(divisions.map((d) => [d.slug || '', d.id]));
    const existingBySlug = new Map(existingConfigs.map((c) => [c.slug, c]));

    for (const def of DEFAULT_ASSISTANTS) {
      const divisionId = def.divisionLookupSlug
        ? (bySlug.get(def.divisionLookupSlug) ?? null)
        : null;
      const existing = existingBySlug.get(def.slug);

      const updateData: {
        divisionId?: string;
        subtitle?: string;
        greeting?: string;
        systemPrompt?: string;
        suggestedPrompts?: string;
        autoReplyDirectives?: string;
      } = {};
      if (divisionId) updateData.divisionId = divisionId;
      if (existing && !existing.autoReplyDirectives.trim()) {
        updateData.autoReplyDirectives = def.defaultDirectives;
      }
      // Automatically refresh legacy Digital Tech Hub prompts/greeting that pre-dated the Devices & Electronics Store
      if (
        existing &&
        def.slug === 'digital-tech-hub' &&
        !/laptops|smartphones|phones|devices/i.test(
          `${existing.greeting} ${existing.suggestedPrompts} ${existing.subtitle}`,
        )
      ) {
        updateData.subtitle = def.subtitle;
        updateData.greeting = def.greeting;
        updateData.systemPrompt = def.systemPrompt;
        updateData.suggestedPrompts = JSON.stringify(def.suggestedPrompts);
      }

      await prisma.aiAssistantConfig.upsert({
        where: { slug: def.slug },
        update: updateData,
        create: {
          slug: def.slug,
          name: def.name,
          subtitle: def.subtitle,
          enabled: true,
          voiceEnabled: true,
          autoReplyEnabled: false,
          autoReplyDirectives: def.defaultDirectives,
          greeting: def.greeting,
          systemPrompt: def.systemPrompt,
          suggestedPrompts: JSON.stringify(def.suggestedPrompts),
          divisionId,
        },
      });
    }
    defaultsEnsured = true;
  })().finally(() => {
    defaultsPromise = null;
  });

  return defaultsPromise;
}

async function fetchAssistantConfig(slug: string) {
  return prisma.aiAssistantConfig.findUnique({ where: { slug } });
}

async function getCachedAssistantConfig(slug: string) {
  const now = Date.now();
  const cached = configCache.get(slug);
  if (cached && cached.expiresAt > now) return cached.data;
  const fresh = await fetchAssistantConfig(slug);
  configCache.set(slug, { expiresAt: now + GROUNDING_TTL_MS, data: fresh });
  return fresh;
}

function safeParseArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string')
      : [];
  } catch {
    return [];
  }
}

export async function getPublicAssistantConfig(slug: string) {
  await ensureAiDefaults();
  const cleanSlug = DEFAULT_ASSISTANTS.some((d) => d.slug === slug)
    ? (slug as AssistantSlug)
    : 'corporate';

  const config = await prisma.aiAssistantConfig.findUnique({
    where: { slug: cleanSlug },
    include: {
      division: {
        select: { id: true, name: true, slug: true, websiteUrl: true, sector: true },
      },
    },
  });

  if (!config) return null;

  const sisterDivisions = await prisma.businessDivision.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    select: { name: true, slug: true, websiteUrl: true, sector: true },
  });

  return {
    slug: config.slug,
    name: config.name,
    subtitle: config.subtitle,
    enabled: config.enabled,
    voiceEnabled: config.voiceEnabled,
    greeting: config.greeting,
    suggestedPrompts: safeParseArray(config.suggestedPrompts),
    contactEmail: DIVISION_EMAILS[config.slug] || DIVISION_EMAILS.corporate,
    division: config.division,
    ecosystemLinks: sisterDivisions,
  };
}

async function fetchGroundingContext(assistantSlug: string) {
  const [siteContent, divisions, services, projects, news, opportunities, docs, products] =
    await Promise.all([
      prisma.siteContent.findMany({ orderBy: { key: 'asc' } }),
      prisma.businessDivision.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.service.findMany({
        orderBy: { sortOrder: 'asc' },
        include: { division: { select: { slug: true, name: true } } },
      }),
      prisma.project.findMany({
        orderBy: { createdAt: 'desc' },
        include: { division: { select: { slug: true, name: true } } },
      }),
      prisma.newsPost.findMany({
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      prisma.opportunity.findMany({
        orderBy: { sortOrder: 'asc' },
        include: { division: { select: { slug: true, name: true } } },
      }),
      prisma.aiKnowledgeDoc.findMany({
        where: {
          active: true,
          assistantSlug: { in: [assistantSlug, 'global'] },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      assistantSlug === 'digital-tech-hub' || assistantSlug === 'corporate'
        ? prisma.techProduct.findMany({
            where: { active: true },
            orderBy: [{ category: 'asc' }, { brand: 'asc' }, { sortOrder: 'asc' }],
          })
        : Promise.resolve([]),
    ]);

  return { siteContent, divisions, services, projects, news, opportunities, docs, products };
}

export async function buildGroundingContext(assistantSlug: string) {
  const now = Date.now();
  const cached = groundingCache.get(assistantSlug);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const fresh = await fetchGroundingContext(assistantSlug);
  groundingCache.set(assistantSlug, {
    expiresAt: now + GROUNDING_TTL_MS,
    data: fresh,
  });
  return fresh;
}

function buildSystemInstruction(
  config: {
    slug: string;
    name: string;
    systemPrompt: string;
  },
  context: Awaited<ReturnType<typeof buildGroundingContext>>,
) {
  const contactMap = new Map(context.siteContent.map((s) => [s.key, s.body]));
  const divisionEmail = DIVISION_EMAILS[config.slug] || DIVISION_EMAILS.corporate;
  const phone = contactMap.get('contact_phone') || '+2348165291943';
  const address = contactMap.get('contact_address') || 'Benue State, Nigeria';
  const isCorporate = config.slug === 'corporate';

  const divisionLines = context.divisions
    .map((d) =>
      isCorporate
        ? `- ${d.name} (slug: ${d.slug}, sector: ${d.sector}, website: ${d.websiteUrl || 'Not configured'}): ${d.description}`
        : `- ${d.name} (sector: ${d.sector}): ${d.description}`,
    )
    .join('\n');

  const serviceLines = context.services
    .map(
      (s) =>
        `- [${s.division?.slug || 'corporate'}] ${s.title} (${s.category}): ${s.description}`,
    )
    .join('\n');

  const projectLines = context.projects
    .map(
      (p) =>
        `- [${p.division?.slug || 'corporate'}] ${p.title} (${p.sector}, ${p.location}, ${p.year}): ${p.description}`,
    )
    .join('\n');

  const oppLines = context.opportunities
    .map(
      (o) =>
        `- [${o.division?.slug || 'corporate'}] ${o.title} (${o.category}): ${o.summary}`,
    )
    .join('\n');

  const docLines =
    context.docs.length > 0
      ? context.docs
          .map((d) => `- [${d.category}] ${d.title}: ${d.content}`)
          .join('\n')
      : 'None added yet.';

  const productLines =
    context.products && context.products.length > 0
      ? context.products
          .map((p) => {
            const priceLabel =
              p.showPrice && p.priceNgn && p.priceNgn > 0
                ? `Confirmed Price: ₦${p.priceNgn.toLocaleString()}`
                : 'Price: Confirmed on request (NEVER invent a price)';
            return `- [${p.category} · Brand: ${p.brand}] ${p.name} (${p.condition}) — Specs: ${p.specsSummary} — Features: ${p.description} — Warranty: ${p.warranty} — ${priceLabel} (${p.stockStatus})`;
          })
          .join('\n')
      : '';

  return `${config.systemPrompt}

CORE SAFEGUARDS & GROUNDING RULES (STRICT):
1. Only state facts grounded in the Approved Business Data below.
2. NEVER invent prices, service fees, durations, product stock quantities, opening hours, or delivery guarantees not listed in Approved Business Data. If asked for something unlisted, politely state it is confirmed directly by our team and set handoverRecommended=true.
3. AGRIBUSINESS CHEMICAL SAFETY: Never invent chemical mixing ratios, application rates, pesticide dosages, or unsafe combinations. Refer dosage/application questions to our advisory team (${DIVISION_EMAILS.agribusiness}).
4. LANGUAGE: Understand English and Nigerian Pidgin naturally; reply clearly, concisely, and warmly in the user's language (friendly Pidgin when addressed in Pidgin, polished executive English otherwise).
5. ${
    isCorporate
      ? 'CROSS-BUSINESS ROUTING (PARENT WEBSITE ONLY): When a visitor asks about a specific division (Digital Tech Hub, Hair & Beauty Lounge, or AgriBusiness), explain its services and include that division website inside suggestedLinks if websiteUrl is present.'
      : 'STAY ON THIS DIVISION WEBSITE (STRICT): The visitor is ALREADY on this dedicated division website. NEVER direct them to visit this same division URL or other division links, and ALWAYS return "suggestedLinks": []. Answer and assist them right here.'
  }
6. Keep responses concise (typically 2-5 short sentences or crisp bullets) suitable for a chat widget and crisp British voice read-aloud.
7. Return STRICT JSON ONLY (no markdown fences) matching:
{
  "reply": "your helpful response",
  "suggestedLinks": ${isCorporate ? '[{"label": "Link Label", "url": "https://...", "divisionSlug": "optional-slug"}]' : '[]'},
  "handoverRecommended": false,
  "unanswered": false
}

APPROVED BUSINESS DATA:
Parent Company: MiztahRanking Enterprises Limited
Founder & CEO: ${contactMap.get('founder_name') || 'Gbande Desmond Kator'} — ${contactMap.get('founder_bio') || 'Nigerian Full-Stack Software Engineer and Entrepreneur'}
Division Contact Email: ${divisionEmail}
Phone: ${phone}
Location: ${address}
Company Overview: ${contactMap.get('about_intro') || ''}
Mission: ${contactMap.get('mission') || ''}
Vision: ${contactMap.get('vision') || ''}

Divisions:
${divisionLines}

Services:
${serviceLines}

Projects:
${projectLines}

Opportunities:
${oppLines}

Approved Knowledge Base & FAQs:
${docLines}${
    productLines
      ? `\n\nDigital Tech Hub Devices & Electronics Catalog:\n${productLines}`
      : ''
  }`;
}

export async function callGeminiJson(params: {
  systemInstruction: string;
  userText: string;
  maxOutputTokens?: number;
}) {
  return callGemini({
    systemInstruction: params.systemInstruction,
    history: [],
    userText: params.userText,
    maxOutputTokens: params.maxOutputTokens,
  });
}

export async function callConfiguredLlmJson(params: {
  systemInstruction: string;
  userText: string;
  maxOutputTokens?: number;
}) {
  const status = getAiEngineStatus();
  if (!status.hasLiveKey) {
    throw new Error('NO_LIVE_AI_KEY');
  }
  if (status.provider === 'openai') {
    return callOpenAi({
      systemInstruction: params.systemInstruction,
      history: [],
      userText: params.userText,
    });
  }
  return callGemini({
    systemInstruction: params.systemInstruction,
    history: [],
    userText: params.userText,
    maxOutputTokens: params.maxOutputTokens,
  });
}

export function parseJsonObject<T = Record<string, unknown>>(raw: string): T | null {
  const trimmed = raw.trim();
  const stripped = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(stripped) as T;
  } catch {
    const start = stripped.indexOf('{');
    const end = stripped.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function parseAiJson(raw: string): Partial<AiStructuredResponse> | null {
  return parseJsonObject<Partial<AiStructuredResponse>>(raw);
}

async function callGemini(params: {
  systemInstruction: string;
  history: Array<{ role: string; content: string }>;
  userText?: string;
  audio?: { base64: string; mimeType: string };
  expectTranscript?: boolean;
  maxOutputTokens?: number;
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY_MISSING');

  const primaryModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.1-flash-lite';
  const candidateModels = Array.from(
    new Set([primaryModel, 'gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-flash-latest']),
  );

  type GeminiPart =
    | { text: string }
    | { inlineData: { mimeType: string; data: string } };

  const contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }> =
    params.history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const userParts: GeminiPart[] = [];
  if (params.audio) {
    userParts.push({
      inlineData: {
        mimeType: params.audio.mimeType,
        data: params.audio.base64,
      },
    });
    userParts.push({
      text: params.expectTranscript
        ? 'Listen to this user audio (which may be in English or Nigerian Pidgin). Transcribe it accurately into the "transcript" field of your JSON response, and provide your grounded answer in "reply".'
        : params.userText || 'Please respond to the audio message.',
    });
  } else if (params.userText) {
    userParts.push({ text: params.userText });
  }

  contents.push({ role: 'user', parts: userParts });

  const systemText = params.expectTranscript
    ? `${params.systemInstruction}\n\nALSO include "transcript": "exact transcription of the user audio" in the returned JSON object.`
    : params.systemInstruction;

  let lastErr: Error | null = null;
  for (const model of candidateModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig: Record<string, unknown> = {
        temperature: 0.35,
        maxOutputTokens: params.maxOutputTokens ?? 380,
        responseMimeType: 'application/json',
      };
      if (model.includes('flash-lite') || model.includes('hydrogen')) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(6500),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemText }] },
          contents,
          generationConfig,
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        lastErr = new Error(
          `Gemini API HTTP ${res.status} (${model}): ${errText.slice(0, 220)}`,
        );
        if ([404, 429, 500, 502, 503, 504].includes(res.status)) {
          continue;
        }
        throw lastErr;
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || '';

      return { rawText: text, providerName: `gemini:${model}` };
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      continue;
    }
  }

  throw lastErr || new Error('Gemini API call failed');
}

async function callOpenAi(params: {
  systemInstruction: string;
  history: Array<{ role: string; content: string }>;
  userText: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error('OPENAI_API_KEY_MISSING');

  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 700,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: params.systemInstruction },
        ...params.history.slice(-10).map((m) => ({
          role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          content: m.content,
        })),
        { role: 'user', content: params.userText },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI API HTTP ${res.status}: ${errText.slice(0, 220)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content?.trim() || '';
  return { rawText: text, providerName: `openai:${model}` };
}

function generateDatabaseFallback(
  config: { slug: string; name: string },
  message: string,
  context: Awaited<ReturnType<typeof buildGroundingContext>>,
): AiStructuredResponse {
  const q = message.toLowerCase();
  const divisionEmail = DIVISION_EMAILS[config.slug] || DIVISION_EMAILS.corporate;
  const phone =
    context.siteContent.find((s) => s.key === 'contact_phone')?.body ||
    '+2348165291943';
  const founderName =
    context.siteContent.find((s) => s.key === 'founder_name')?.body ||
    'Gbande Desmond Kator';
  const founderBio =
    context.siteContent.find((s) => s.key === 'founder_bio')?.body ||
    'Founder & CEO of MiztahRanking Enterprises Limited.';

  const links: SuggestedLink[] = [];
  const isCorporate = config.slug === 'corporate';

  // Cross-division check
  const techDiv = context.divisions.find((d) => d.slug === 'digital-tech-hub');
  const loungeDiv = context.divisions.find((d) => d.slug === 'hair-beauty-lounge');
  const agriDiv = context.divisions.find((d) => d.slug === 'agribusiness');

  if (/\b(founder|ceo|owner|gbande|desmond|who is behind|brain behind)\b/.test(q)) {
    return {
      reply: `MiztahRanking Enterprises Limited was founded by ${founderName}. ${founderBio}`,
      suggestedLinks: links,
      handoverRecommended: false,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Agro-chemical safety safeguard
  if (
    /\b(herbicides?|pesticides?|fungicides?|insecticides?|chemicals?|dosages?|ratios?|mix|spray rates?)\b/.test(
      q,
    )
  ) {
    return {
      reply: `MiztahRanking AgriBusiness supplies registered fertilizers, crop-protection inputs, and certified seeds subject to regulatory compliance. For exact crop-specific application advice, our agricultural advisory desk will guide you safely at ${DIVISION_EMAILS.agribusiness} or ${phone}.`,
      suggestedLinks:
        isCorporate && agriDiv?.websiteUrl
          ? [{ label: 'Visit AgriBusiness', url: agriDiv.websiteUrl, divisionSlug: 'agribusiness' }]
          : [],
      handoverRecommended: true,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Device / Catalog / Hardware & Electronics lookup (uses live TechProduct records)
  const deviceRegex =
    /\b(phones?|smartphones?|iphone|samsung|galaxy|pixel|redmi|xiaomi|infinix|motorola|xperia|laptops?|macbook|hp|elitebook|pavilion|probook|dell|xps|lenovo|thinkpad|thinkbook|asus|rog|vivobook|surface|accessories|airpods|earbuds|earpieces?|headsets?|watches?|apple watch|chargers?|power\s?banks?|cables?|microsd|sd card|memory card|electronics?|appliances?|tvs?|qled|printers?|laserjet|routers?|starlink|monitors?|ultrasharp|imac|projectors?|ups|scanners?|keyboard|mouse|logitech|ps5|playstation|nintendo|switch|microwaves?|air condition|ac\b|devices?|gadgets?|store|catalog|specs?|features?|order)\b/i;

  if (deviceRegex.test(q) && context.products && context.products.length > 0) {
    const terms = q
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !['the', 'and', 'for', 'what', 'which', 'have', 'sell', 'you', 'your', 'about', 'tell', 'show', 'give', 'with', 'specs', 'features', 'price', 'cost', 'how', 'much', 'can', 'order', 'buy', 'want', 'need', 'devices', 'available', 'listed', 'models'].includes(w));

    const matched = context.products.filter((p) => {
      const hay = `${p.category} ${p.brand} ${p.name} ${p.modelNumber} ${p.specsSummary} ${p.condition}`.toLowerCase();
      return terms.some((t) => hay.includes(t));
    });

    const pickList = (matched.length > 0 ? matched : context.products).slice(0, 5);
    const lines = pickList
      .map((p) => {
        const priceLabel =
          p.showPrice && p.priceNgn && p.priceNgn > 0
            ? `₦${p.priceNgn.toLocaleString()}`
            : 'Price confirmed on request';
        return `• ${p.brand} ${p.name} (${p.condition}) — ${p.specsSummary} — ${priceLabel}`;
      })
      .join('\n');

    const askPrice = /\b(price|prices|cost|how much|fee|naira|buy|order|quote|quotation)\b/.test(q);
    if (isCorporate && techDiv?.websiteUrl) {
      links.push({
        label: 'Visit MiztahRanking Digital Tech Hub Store',
        url: techDiv.websiteUrl,
        divisionSlug: 'digital-tech-hub',
      });
    }

    return {
      reply: `Here are matching items from MiztahRanking Digital Tech Hub (${context.products.length} standalone devices & electronics in our catalog):\n${lines}\n\nTo enquire or order, open the Devices & Store page to add items to your Cart, tap WhatsApp, or use "Talk to Team" below (${DIVISION_EMAILS['digital-tech-hub']} · ${phone}).`,
      suggestedLinks: links,
      handoverRecommended: askPrice,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Pricing / opening hours / stock guard
  if (/\b(prices?|cost|how much|fees?|naira|opening hours|stock|in stock|quotes?|quotations?|book|booking|appointments?)\b/.test(q)) {
    return {
      reply: `To give you accurate, current pricing, scheduling, or supply details, I can pass your request directly to our team (${divisionEmail} · ${phone}). Use "Talk to Team" below to submit your brief in seconds.`,
      suggestedLinks: links,
      handoverRecommended: true,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Cross-navigation checks (links emitted ONLY on the Parent Company website)
  if (/\b(websites?|software|apps?|portals?|print|printing|banners?|tech)\b/.test(q)) {
    const svcs = context.services
      .filter((s) => s.division?.slug === 'digital-tech-hub')
      .map((s) => s.title)
      .join(', ');
    if (isCorporate && techDiv?.websiteUrl) {
      links.push({
        label: 'Visit MiztahRanking Digital Tech Hub',
        url: techDiv.websiteUrl,
        divisionSlug: 'digital-tech-hub',
      });
    }
    return {
      reply: isCorporate
        ? `Our technology and print work is handled by MiztahRanking Digital Tech Hub (${svcs || 'Web Engineering, Software Solutions & Corporate Printing'}). Contact ${DIVISION_EMAILS['digital-tech-hub']} or visit Digital Tech Hub below to share your project scope.`
        : `Here at MiztahRanking Digital Tech Hub, we deliver ${svcs || 'Web Engineering, Software Solutions & Corporate Printing'}. You can submit your brief directly via "Talk to Team" below or reach us at ${DIVISION_EMAILS['digital-tech-hub']}.`,
      suggestedLinks: links,
      handoverRecommended: true,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  if (/\b(hair|salon|lounge|braids?|fades?|barbers?|beards?|wigs?|bridal|scalp|beauty|grooming)\b/.test(q)) {
    const svcs = context.services
      .filter((s) => s.division?.slug === 'hair-beauty-lounge')
      .map((s) => s.title)
      .join(', ');
    if (isCorporate && loungeDiv?.websiteUrl) {
      links.push({
        label: 'Visit Hair & Beauty Lounge',
        url: loungeDiv.websiteUrl,
        divisionSlug: 'hair-beauty-lounge',
      });
    }
    return {
      reply: `MiztahRanking Hair & Beauty Lounge ("Where Style Meets Confidence") offers ${svcs || 'Women’s Hair Styling & Braids, Executive Men’s Grooming, Scalp Wellness, and Bridal Glam'}. Reach us at ${DIVISION_EMAILS['hair-beauty-lounge']} or request an appointment below.`,
      suggestedLinks: links,
      handoverRecommended: true,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  if (/\b(agri|agribusiness|farms?|farming|poultry|broilers?|layers?|chicks|livestock|tractors?|machinery|irrigation|fertilizers?|produce|rice|maize|cassava|yams?|greenhouse|milling|soil)\b/.test(q)) {
    const svcs = context.services
      .filter((s) => s.division?.slug === 'agribusiness')
      .map((s) => s.title)
      .join('; ');
    if (isCorporate && agriDiv?.websiteUrl) {
      links.push({
        label: 'Visit MiztahRanking AgriBusiness',
        url: agriDiv.websiteUrl,
        divisionSlug: 'agribusiness',
      });
    }
    return {
      reply: `MiztahRanking AgriBusiness ("Where Agriculture Meets Opportunity") operates across 7 value-chain sectors including ${svcs || 'Poultry & Livestock, Agro-Chemicals & Fertilizers, Machinery, Produce Supply, Crop Farming, Agro-Processing, and Agricultural Advisory'}. Connect via ${DIVISION_EMAILS.agribusiness} or send a supply enquiry below.`,
      suggestedLinks: links,
      handoverRecommended: true,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Knowledge doc keyword match
  const matchedDoc = context.docs.find((doc) => {
    const words = `${doc.title} ${doc.keywords}`.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 3);
    return words.some((w) => q.includes(w));
  });
  if (matchedDoc) {
    return {
      reply: `${matchedDoc.title}: ${matchedDoc.content}`,
      suggestedLinks: links,
      handoverRecommended: false,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  // Division overview match
  if (/\b(hello|hi|hey|how far|good morning|good afternoon|divisions|businesses|about|help|what do you do|services|contact)\b/.test(q)) {
    const divNames = context.divisions.map((d) => d.name).join(', ');
    return {
      reply: isCorporate
        ? `MiztahRanking Enterprises Limited operates across ${divNames} in Benue State, Nigeria. Ask about any division or contact ${divisionEmail} (${phone}).`
        : `Welcome to ${config.name}, a division of MiztahRanking Enterprises Limited in Benue State, Nigeria. Ask about our services here or reach our desk directly at ${divisionEmail} (${phone}).`,
      suggestedLinks: isCorporate
        ? context.divisions
            .filter((d) => d.websiteUrl)
            .map((d) => ({ label: d.name, url: d.websiteUrl, divisionSlug: d.slug || undefined }))
        : [],
      handoverRecommended: false,
      unanswered: false,
      provider: 'db-grounded',
    };
  }

  return {
    reply: `Thank you for reaching out to MiztahRanking (${config.name}). I want to make sure you get an accurate answer from the right specialist—please use "Talk to Team" below or email ${divisionEmail} (${phone}) so our team can assist you directly.`,
    suggestedLinks: links,
    handoverRecommended: true,
    unanswered: true,
    provider: 'db-grounded',
  };
}

export async function generatePublicAiResponse(params: {
  assistantSlug: string;
  history: Array<{ role: string; content: string }>;
  message: string;
}): Promise<AiStructuredResponse> {
  await ensureAiDefaults();
  const config = await getCachedAssistantConfig(params.assistantSlug);
  if (!config || !config.enabled) {
    return {
      reply: 'This assistant desk is currently offline. Please use our Contact page to reach our team directly.',
      suggestedLinks: [],
      handoverRecommended: true,
      unanswered: false,
      provider: 'disabled',
    };
  }

  const context = await buildGroundingContext(config.slug);
  const status = getAiEngineStatus();

  if (status.hasLiveKey) {
    try {
      const systemInstruction = buildSystemInstruction(config, context);
      const result =
        status.provider === 'openai'
          ? await callOpenAi({
              systemInstruction,
              history: params.history,
              userText: params.message,
            })
          : await callGemini({
              systemInstruction,
              history: params.history,
              userText: params.message,
            });

      const parsed = parseAiJson(result.rawText);
      const isCorporate = config.slug === 'corporate';
      if (parsed?.reply) {
        return {
          reply: parsed.reply,
          suggestedLinks:
            isCorporate && Array.isArray(parsed.suggestedLinks)
              ? parsed.suggestedLinks.filter((l) => l && l.label && l.url)
              : [],
          handoverRecommended: Boolean(parsed.handoverRecommended),
          unanswered: Boolean(parsed.unanswered),
          provider: result.providerName,
        };
      }
      if (result.rawText) {
        return {
          reply: result.rawText,
          suggestedLinks: [],
          handoverRecommended: false,
          unanswered: false,
          provider: result.providerName,
        };
      }
    } catch (err) {
      console.error('Live AI call failed, using DB-grounded fallback:', err);
    }
  }

  return generateDatabaseFallback(config, params.message, context);
}

export async function generatePublicVoiceResponse(params: {
  assistantSlug: string;
  history: Array<{ role: string; content: string }>;
  audioBase64: string;
  mimeType: string;
}): Promise<
  AiStructuredResponse & { requiresBrowserVoiceFallback?: boolean }
> {
  await ensureAiDefaults();
  const config = await prisma.aiAssistantConfig.findUnique({
    where: { slug: params.assistantSlug },
  });
  if (!config || !config.enabled || !config.voiceEnabled) {
    return {
      reply: 'Voice interaction is currently disabled for this assistant.',
      suggestedLinks: [],
      handoverRecommended: false,
      unanswered: false,
      provider: 'disabled',
    };
  }

  const status = getAiEngineStatus();
  if (!status.hasGemini) {
    return {
      reply:
        'Cloud audio transcription requires GEMINI_API_KEY on the server. Please use live browser microphone dictation or type your message below.',
      suggestedLinks: [],
      handoverRecommended: false,
      unanswered: false,
      provider: 'voice-fallback',
      requiresBrowserVoiceFallback: true,
    };
  }

  const context = await buildGroundingContext(config.slug);
  const systemInstruction = buildSystemInstruction(config, context);

  try {
    const result = await callGemini({
      systemInstruction,
      history: params.history,
      audio: { base64: params.audioBase64, mimeType: params.mimeType },
      expectTranscript: true,
    });
    const parsed = parseAiJson(result.rawText);
    const isCorporate = config.slug === 'corporate';
    return {
      transcript: parsed?.transcript || '(Voice message)',
      reply:
        parsed?.reply ||
        result.rawText ||
        'I heard your voice note. How can MiztahRanking assist you today?',
      suggestedLinks:
        isCorporate && Array.isArray(parsed?.suggestedLinks)
          ? parsed.suggestedLinks.filter((l) => l && l.label && l.url)
          : [],
      handoverRecommended: Boolean(parsed?.handoverRecommended),
      unanswered: Boolean(parsed?.unanswered),
      provider: result.providerName,
    };
  } catch (err) {
    console.error('Gemini audio transcription error:', err);
    return {
      reply:
        'Unable to process audio clip right now. Please try speaking again or type your message.',
      suggestedLinks: [],
      handoverRecommended: true,
      unanswered: false,
      provider: 'voice-error',
    };
  }
}

export async function runAdminCopilot(params: {
  admin: AdminScope;
  prompt?: string;
  audio?: { base64: string; mimeType: string };
}): Promise<{ reply: string; transcript?: string; provider: string }> {
  const isSuper = params.admin.role === 'SUPER_ADMIN';
  const scopeFilter = isSuper
    ? {}
    : { divisionId: params.admin.divisionId || '__unassigned__' };

  const [
    divisionsCount,
    servicesCount,
    projectsCount,
    newInquiriesCount,
    recentInquiries,
    totalConvos,
    unansweredCount,
    handoverCount,
    recentUnanswered,
  ] = await Promise.all([
    prisma.businessDivision.count(
      isSuper ? undefined : { where: { id: params.admin.divisionId || '__none__' } },
    ),
    prisma.service.count({ where: scopeFilter }),
    prisma.project.count({ where: scopeFilter }),
    prisma.contactInquiry.count({ where: { ...scopeFilter, status: 'NEW' } }),
    prisma.contactInquiry.findMany({
      where: scopeFilter,
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { division: { select: { name: true } } },
    }),
    prisma.aiConversation.count({
      where: { ...scopeFilter, channel: { not: 'admin_copilot' } },
    }),
    prisma.aiMessage.count({
      where: {
        unanswered: true,
        conversation: isSuper ? undefined : { divisionId: params.admin.divisionId || '__none__' },
      },
    }),
    prisma.aiConversation.count({ where: { ...scopeFilter, handedOver: true } }),
    prisma.aiMessage.findMany({
      where: {
        unanswered: true,
        conversation: isSuper ? undefined : { divisionId: params.admin.divisionId || '__none__' },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    }),
  ]);

  const snapshot = `AUTHENTICATED ADMIN CONTEXT:
User: ${params.admin.name} (${params.admin.role})
Accessible Divisions: ${divisionsCount}
Services Managed: ${servicesCount}
Projects Managed: ${projectsCount}
New Unread Enquiries: ${newInquiriesCount}
MiztahAI Public Conversations: ${totalConvos}
MiztahAI Human Handovers: ${handoverCount}
Unanswered / Escalated AI Messages: ${unansweredCount}

Recent Customer Enquiries:
${recentInquiries.map((i) => `- [${i.status}] ${i.name} (${i.division?.name || 'Parent'}): "${i.subject}" — ${i.message.slice(0, 120)}`).join('\n') || 'None yet.'}

Recent Escalated AI Questions:
${recentUnanswered.map((m) => `- ${m.content.slice(0, 140)}`).join('\n') || 'None.'}`;

  const copilotSystem = `You are MiztahAI Executive Copilot (inspired by J.A.R.V.I.S.) assisting ${params.admin.name} inside the MiztahRanking Central Admin Dashboard.
Use ONLY the Authenticated Admin Context below. Be sharp, concise, executive, and actionable.
Respect division permissions strictly: never speculate about divisions outside this user's snapshot.
Return STRICT JSON: {"reply": "executive answer", "transcript": "optional audio transcript"}`;

  const status = getAiEngineStatus();
  if (params.audio && status.hasGemini) {
    try {
      const res = await callGemini({
        systemInstruction: `${copilotSystem}\n\n${snapshot}`,
        history: [],
        audio: params.audio,
        expectTranscript: true,
      });
      const parsed = parseAiJson(res.rawText) as { reply?: string; transcript?: string } | null;
      return {
        transcript: parsed?.transcript || '(Voice command)',
        reply: parsed?.reply || res.rawText,
        provider: res.providerName,
      };
    } catch (err) {
      console.error('Admin copilot voice failed:', err);
    }
  }

  const userQuery = params.prompt?.trim() || 'Give me an executive briefing.';
  if (status.hasLiveKey) {
    try {
      const res =
        status.provider === 'openai'
          ? await callOpenAi({
              systemInstruction: `${copilotSystem}\n\n${snapshot}`,
              history: [],
              userText: userQuery,
            })
          : await callGemini({
              systemInstruction: `${copilotSystem}\n\n${snapshot}`,
              history: [],
              userText: userQuery,
            });
      const parsed = parseAiJson(res.rawText) as { reply?: string } | null;
      return {
        reply: parsed?.reply || res.rawText,
        provider: res.providerName,
      };
    } catch (err) {
      console.error('Admin copilot live AI failed:', err);
    }
  }

  const latest = recentInquiries[0];
  return {
    reply: `Executive Summary for ${params.admin.name}: You currently have ${newInquiriesCount} new unread enquiry(ies), ${servicesCount} managed services, ${projectsCount} projects, and ${totalConvos} public MiztahAI conversations (${handoverCount} handed over to staff, ${unansweredCount} flagged for knowledge updates).${latest ? ` Latest enquiry: "${latest.subject}" from ${latest.name} (${latest.division?.name || 'Parent Company'}).` : ''}`,
    provider: 'db-briefing',
  };
}

function cleanTextForSpeech(input: string): string {
  return input
    .replace(/https?:\/\/\S+/gi, 'the division portal')
    .replace(/([a-z0-9._%+-]+)@gmail\.com/gi, (_, user) => `${user} at gmail dot com`)
    .replace(/[*_`#|>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

function pcmL16ToWavBase64(pcmBase64: string, sampleRate = 24000): string {
  const pcmBuf = Buffer.from(pcmBase64, 'base64');
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const wavHeader = Buffer.alloc(44);

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + pcmBuf.length, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16);
  wavHeader.writeUInt16LE(1, 20);
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(pcmBuf.length, 40);

  return Buffer.concat([wavHeader, pcmBuf]).toString('base64');
}

export async function synthesizeJarvisSpeech(rawText: string): Promise<{
  audioBase64: string | null;
  mimeType: string;
  provider: string;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const speechText = cleanTextForSpeech(rawText);
  if (!apiKey || !speechText) {
    return { audioBase64: null, mimeType: 'audio/wav', provider: 'browser-tts' };
  }

  const ttsModels = ['gemini-3.1-flash-tts-preview', 'gemini-2.5-flash-preview-tts'];
  const prompt = `Speak in a calm, articulate, refined British executive butler tone with crisp English pronunciation and measured pacing: ${speechText}`;

  for (const model of ttsModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Charon' },
              },
            },
          },
        }),
      });

      if (!res.ok) continue;

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
            }>;
          };
        }>;
      };
      const inline = data.candidates?.[0]?.content?.parts?.find(
        (p) => p.inlineData?.data,
      )?.inlineData;
      if (!inline?.data) continue;

      const mime = (inline.mimeType || '').toLowerCase();
      if (mime.includes('wav')) {
        return {
          audioBase64: inline.data,
          mimeType: 'audio/wav',
          provider: `${model}:Charon`,
        };
      }

      const rateMatch = mime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      const wavB64 = pcmL16ToWavBase64(inline.data, sampleRate);
      return {
        audioBase64: wavB64,
        mimeType: 'audio/wav',
        provider: `${model}:Charon`,
      };
    } catch (err) {
      console.error(`Gemini TTS error (${model}):`, err);
    }
  }

  return { audioBase64: null, mimeType: 'audio/wav', provider: 'browser-tts' };
}

export async function streamJarvisSpeech(
  rawText: string,
  onChunk: (pcmBase64: string, sampleRate: number) => void,
): Promise<boolean> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const speechText = cleanTextForSpeech(rawText);
  if (!apiKey || !speechText) return false;

  const model = 'gemini-3.1-flash-tts-preview';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
  const prompt = `Calm British executive butler tone: ${speechText}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
        },
      }),
    });

    if (!res.ok || !res.body) return false;

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let sentAny = false;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const jsonPart = line.slice(5).trim();
        if (!jsonPart || jsonPart === '[DONE]') continue;
        try {
          const parsed = JSON.parse(jsonPart) as {
            candidates?: Array<{
              content?: {
                parts?: Array<{
                  inlineData?: { mimeType?: string; data?: string };
                }>;
              };
            }>;
          };
          const parts = parsed.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            const data = part.inlineData?.data;
            if (!data) continue;
            const mime = (part.inlineData?.mimeType || '').toLowerCase();
            const rateMatch = mime.match(/rate=(\d+)/);
            const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
            onChunk(data, sampleRate);
            sentAny = true;
          }
        } catch {
          // Ignore partial/malformed SSE chunk
        }
      }
    }

    return sentAny;
  } catch (err) {
    console.error('Gemini streaming TTS failed:', err);
    return false;
  }
}
