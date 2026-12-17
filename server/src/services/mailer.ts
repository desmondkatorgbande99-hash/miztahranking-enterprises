import nodemailer from 'nodemailer';

export interface EmailSendInput {
  to: string;
  cc?: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  fromName?: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider: string;
  error?: string;
}

export const DIVISION_INBOX_MAP: Record<string, { label: string; email: string }> = {
  corporate: {
    label: 'MiztahRanking Enterprises Limited',
    email: 'miztahrankingenterprisesltd@gmail.com',
  },
  'digital-tech-hub': {
    label: 'MiztahRanking Digital Tech Hub',
    email: 'miztahrankingdigitaltechhub@gmail.com',
  },
  'hair-beauty-lounge': {
    label: 'MiztahRanking Hair & Beauty Lounge',
    email: 'miztahrankingbeautylounge@gmail.com',
  },
  agribusiness: {
    label: 'MiztahRanking AgriBusiness',
    email: 'miztahrankingagribusiness@gmail.com',
  },
};

export function resolveDivisionInbox(divisionSlug?: string | null) {
  if (divisionSlug && DIVISION_INBOX_MAP[divisionSlug]) {
    return DIVISION_INBOX_MAP[divisionSlug];
  }
  return DIVISION_INBOX_MAP.corporate;
}

export function getEmailEngineStatus() {
  const brevoKey = process.env.BREVO_API_KEY?.trim() || '';
  const resendKey = process.env.RESEND_API_KEY?.trim() || '';
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const senderEmail =
    process.env.EMAIL_FROM?.trim() ||
    smtpUser ||
    DIVISION_INBOX_MAP.corporate.email;

  if (brevoKey) {
    return { configured: true, provider: 'brevo', senderEmail };
  }
  if (resendKey) {
    return { configured: true, provider: 'resend', senderEmail };
  }
  if (smtpUser && smtpPass) {
    return { configured: true, provider: 'gmail-smtp', senderEmail };
  }
  return { configured: false, provider: 'none', senderEmail };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function textToBrandedHtml(params: {
  title: string;
  subtitle: string;
  body: string;
  footerNote: string;
}): string {
  const paragraphs = params.body
    .split('\n')
    .map((line) =>
      line.trim() ? `<p style="margin:0 0 12px;line-height:1.65;">${escapeHtml(line)}</p>` : '',
    )
    .join('');

  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;background:#eef2f6;padding:24px;color:#0b1426;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #d8e0ea;border-top:4px solid #3df5a6;border-radius:6px;overflow:hidden;">
      <div style="background:#0b1426;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#3df5a6;font-weight:700;">${escapeHtml(params.subtitle)}</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;color:#ffffff;">${escapeHtml(params.title)}</h2>
      </div>
      <div style="padding:24px;font-size:14px;color:#1f2e45;">
        ${paragraphs}
      </div>
      <div style="background:#f8fafc;padding:14px 24px;font-size:12px;color:#526378;border-top:1px solid #e2e8f0;">
        ${escapeHtml(params.footerNote)}
      </div>
    </div>
  </div>`;
}

export async function sendTransactionalEmail(
  input: EmailSendInput,
): Promise<EmailSendResult> {
  const status = getEmailEngineStatus();
  const fromName = input.fromName || 'MiztahRanking Enterprises';

  if (!status.configured) {
    return {
      sent: false,
      provider: 'none',
      error:
        'Email delivery key not configured (add BREVO_API_KEY, RESEND_API_KEY, or SMTP_USER + SMTP_PASS in server environment).',
    };
  }

  const ccEmail =
    input.cc?.trim() &&
    input.cc.trim().toLowerCase() !== input.to.trim().toLowerCase()
      ? input.cc.trim()
      : '';

  // 1) Brevo Transactional HTTPS API (works reliably on Render Free Tier)
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  if (brevoKey) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': brevoKey,
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          sender: { name: fromName, email: status.senderEmail },
          to: [{ email: input.to }],
          ...(ccEmail ? { cc: [{ email: ccEmail }] } : {}),
          ...(input.replyTo ? { replyTo: { email: input.replyTo } } : {}),
          subject: input.subject,
          textContent: input.text,
          ...(input.html ? { htmlContent: input.html } : {}),
        }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        return {
          sent: false,
          provider: 'brevo',
          error: `Brevo HTTP ${res.status}: ${msg.slice(0, 180)}`,
        };
      }
      return { sent: true, provider: 'brevo' };
    } catch (err) {
      return {
        sent: false,
        provider: 'brevo',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // 2) Resend HTTPS API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          from: `${fromName} <${status.senderEmail}>`,
          to: [input.to],
          ...(ccEmail ? { cc: [ccEmail] } : {}),
          ...(input.replyTo ? { reply_to: input.replyTo } : {}),
          subject: input.subject,
          text: input.text,
          ...(input.html ? { html: input.html } : {}),
        }),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        return {
          sent: false,
          provider: 'resend',
          error: `Resend HTTP ${res.status}: ${msg.slice(0, 180)}`,
        };
      }
      return { sent: true, provider: 'resend' };
    } catch (err) {
      return {
        sent: false,
        provider: 'resend',
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }

  // 3) SMTP (Gmail App Password / Custom SMTP)
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 10000,
    });
    await transporter.sendMail({
      from: `"${fromName}" <${status.senderEmail}>`,
      to: input.to,
      ...(ccEmail ? { cc: ccEmail } : {}),
      replyTo: input.replyTo,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
    return { sent: true, provider: 'gmail-smtp' };
  } catch (err) {
    return {
      sent: false,
      provider: 'gmail-smtp',
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
