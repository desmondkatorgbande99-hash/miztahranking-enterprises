import { randomInt } from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { createRateLimiter } from '../middleware/rateLimit.js';
import {
  generateInquiryReferenceCode,
  processInquiryAutomation,
} from '../services/inquiryAutomation.js';
import { ensureStoreCatalog } from '../services/storeSeed.js';

export const storeRouter = Router();

const orderLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many order submissions. Please wait a few minutes and try again.',
});

function generateOrderRef(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[randomInt(0, alphabet.length)];
  }
  return `MRO-${suffix}`;
}

function serializePublicProduct(p: {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  modelNumber: string;
  condition: string;
  specsSummary: string;
  description: string;
  imageUrl: string;
  priceNgn: number | null;
  showPrice: boolean;
  stockStatus: string;
  warranty: string;
  featured: boolean;
  sortOrder: number;
}) {
  const publicPrice =
    p.showPrice && typeof p.priceNgn === 'number' && p.priceNgn > 0
      ? p.priceNgn
      : null;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    brand: p.brand,
    modelNumber: p.modelNumber,
    condition: p.condition,
    specsSummary: p.specsSummary,
    description: p.description,
    imageUrl: p.imageUrl,
    priceNgn: publicPrice,
    showPrice: Boolean(publicPrice),
    stockStatus: p.stockStatus,
    warranty: p.warranty,
    featured: p.featured,
    sortOrder: p.sortOrder,
  };
}

storeRouter.get('/products', async (req, res, next) => {
  try {
    await ensureStoreCatalog();
    const category =
      typeof req.query.category === 'string'
        ? req.query.category.trim().toUpperCase()
        : '';
    const brand =
      typeof req.query.brand === 'string' ? req.query.brand.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const where: Record<string, unknown> = { active: true };
    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (brand && brand !== 'ALL') {
      where.brand = { equals: brand, mode: 'insensitive' };
    }
    if (q) {
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
        { specsSummary: { contains: q, mode: 'insensitive' } },
        { modelNumber: { contains: q, mode: 'insensitive' } },
      ];
    }

    const items = await prisma.techProduct.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    const paystackEnabled = Boolean(process.env.PAYSTACK_SECRET_KEY?.trim());
    return res.json({
      paystackEnabled,
      items: items.map(serializePublicProduct),
    });
  } catch (err) {
    return next(err);
  }
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name').max(120),
  customerEmail: z.string().trim().email('Please enter a valid email address').max(160),
  customerPhone: z.string().trim().min(6, 'Please enter a reachable phone / WhatsApp number').max(40),
  deliveryAddress: z.string().trim().max(300).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  paymentMode: z.enum(['ORDER_INQUIRY', 'PAYSTACK']).default('ORDER_INQUIRY'),
  callbackUrl: z.string().trim().max(400).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1, 'Your cart is empty')
    .max(30),
});

storeRouter.post('/orders', orderLimiter, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Please check your order details',
      });
    }

    const {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      notes,
      paymentMode,
      callbackUrl,
      items,
    } = parsed.data;

    const productIds = Array.from(new Set(items.map((i) => i.productId)));
    const dbProducts = await prisma.techProduct.findMany({
      where: { id: { in: productIds }, active: true },
    });
    const byId = new Map(dbProducts.map((p) => [p.id, p]));

    const resolvedItems: Array<{
      productId: string;
      name: string;
      brand: string;
      category: string;
      quantity: number;
      unitPriceNgn: number | null;
    }> = [];

    let allPriced = true;
    let totalAmountNgn = 0;

    for (const reqItem of items) {
      const prod = byId.get(reqItem.productId);
      if (!prod) {
        return res.status(400).json({
          message: 'One of the selected items is no longer available.',
        });
      }
      const unitPrice =
        prod.showPrice && typeof prod.priceNgn === 'number' && prod.priceNgn > 0
          ? prod.priceNgn
          : null;
      if (unitPrice === null) {
        allPriced = false;
      } else {
        totalAmountNgn += unitPrice * reqItem.quantity;
      }
      resolvedItems.push({
        productId: prod.id,
        name: prod.name,
        brand: prod.brand,
        category: prod.category,
        quantity: reqItem.quantity,
        unitPriceNgn: unitPrice,
      });
    }

    const techHub = await prisma.businessDivision.findUnique({
      where: { slug: 'digital-tech-hub' },
      select: { id: true },
    });

    const orderReference = generateOrderRef();
    const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
    const canInitializePaystack =
      paymentMode === 'PAYSTACK' &&
      Boolean(paystackKey) &&
      allPriced &&
      totalAmountNgn > 0;

    let authorizationUrl: string | null = null;
    let finalOrderType = 'ORDER_INQUIRY';
    let finalPaymentStatus = 'QUOTE_REQUESTED';
    let paystackRef = '';

    if (canInitializePaystack) {
      const psRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          email: customerEmail,
          amount: totalAmountNgn * 100,
          reference: orderReference,
          ...(callbackUrl ? { callback_url: callbackUrl } : {}),
          metadata: {
            orderReference,
            customerName,
            customerPhone,
            items: resolvedItems.map((i) => `${i.quantity}x ${i.brand} ${i.name}`),
          },
        }),
      });

      const psJson = (await psRes.json().catch(() => ({}))) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; reference?: string };
      };

      if (!psRes.ok || !psJson.status || !psJson.data?.authorization_url) {
        return res.status(502).json({
          message:
            psJson.message ||
            'Unable to initialize Paystack checkout right now. Please try Order Enquiry or WhatsApp.',
        });
      }

      authorizationUrl = psJson.data.authorization_url;
      paystackRef = psJson.data.reference || orderReference;
      finalOrderType = 'PAYSTACK_CHECKOUT';
      finalPaymentStatus = 'PENDING_PAYMENT';
    }

    const order = await prisma.storeOrder.create({
      data: {
        orderReference,
        customerName,
        customerEmail,
        customerPhone,
        deliveryAddress,
        notes,
        itemsJson: JSON.stringify(resolvedItems),
        totalAmountNgn,
        orderType: finalOrderType,
        paymentStatus: finalPaymentStatus,
        paystackRef,
        orderStatus: 'NEW',
        divisionId: techHub?.id ?? null,
      },
    });

    const lines = resolvedItems
      .map(
        (i) =>
          `- ${i.quantity}x [${i.brand}] ${i.name}${i.unitPriceNgn ? ` (₦${i.unitPriceNgn.toLocaleString()} each)` : ' (Price confirmation requested)'}`,
      )
      .join('\n');

    const inquiry = await prisma.contactInquiry.create({
      data: {
        referenceCode: generateInquiryReferenceCode(),
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
        company: 'Digital Tech Hub Storefront',
        subject:
          finalOrderType === 'PAYSTACK_CHECKOUT'
            ? `[Store Paystack Order · ${orderReference}] ${resolvedItems.length} item(s)`
            : `[Store Order / Quote · ${orderReference}] ${resolvedItems.length} item(s)`,
        message: `Store Order Reference: ${orderReference}\nCheckout Mode: ${finalOrderType}\nDelivery Location: ${deliveryAddress || 'Not specified'}\nConfirmed Total: ${totalAmountNgn > 0 ? `₦${totalAmountNgn.toLocaleString()}` : 'Pending price confirmation'}\n\nItems:\n${lines}${notes ? `\n\nCustomer Notes:\n${notes}` : ''}`,
        divisionId: techHub?.id ?? null,
      },
    });

    void processInquiryAutomation(inquiry.id);

    return res.status(201).json({
      order: {
        id: order.id,
        orderReference: order.orderReference,
        totalAmountNgn: order.totalAmountNgn,
        orderType: order.orderType,
        paymentStatus: order.paymentStatus,
      },
      authorizationUrl,
      paystackEnabled: Boolean(paystackKey),
      message: authorizationUrl
        ? `Order ${orderReference} created — redirecting to Paystack secure checkout.`
        : `Order request ${orderReference} logged! Confirmation and pricing feedback will be sent to ${customerEmail}.`,
    });
  } catch (err) {
    return next(err);
  }
});

storeRouter.get('/orders/verify/:reference', async (req, res, next) => {
  try {
    const reference = String(req.params.reference || '').trim();
    if (!reference) {
      return res.status(400).json({ message: 'Reference is required' });
    }

    const order = await prisma.storeOrder.findUnique({
      where: { orderReference: reference },
    });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const paystackKey = process.env.PAYSTACK_SECRET_KEY?.trim() || '';
    if (paystackKey && order.paymentStatus !== 'PAID') {
      const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${paystackKey}` },
          signal: AbortSignal.timeout(10000),
        },
      );
      const vJson = (await verifyRes.json().catch(() => ({}))) as {
        status?: boolean;
        data?: { status?: string; amount?: number };
      };
      if (verifyRes.ok && vJson.status && vJson.data?.status === 'success') {
        const updated = await prisma.storeOrder.update({
          where: { id: order.id },
          data: { paymentStatus: 'PAID', orderStatus: 'PROCESSING' },
        });
        return res.json(updated);
      }
    }

    return res.json(order);
  } catch (err) {
    return next(err);
  }
});
