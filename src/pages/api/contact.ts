import type { APIRoute } from 'astro';
import { getMissingGraphEnv, isGraphMailerReady, sendContactMail } from '../../lib/graphMailer';

const ENQUIRY_LABELS: Record<string, string> = {
  general: 'General enquiry',
  'product-support': 'Product support',
  billing: 'Billing or subscriptions',
  'feature-request': 'Feature request',
  'bug-report': 'Bug report',
  partnership: 'Partnership opportunity',
};

const RECAPTCHA_MIN_SCORE = 0.5;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      case "'":
        return '&#39;';
      default:
        return char;
    }
  });

const sendJSON = (status: number, payload: Record<string, unknown>) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const POST: APIRoute = async ({ request }) => {
  const accept = request.headers.get('accept') ?? '';
  const wantsJSON = accept.includes('application/json');

  if (!isGraphMailerReady()) {
    const message = 'Email service temporarily unavailable.';
    console.warn(`[contact] Missing Graph environment variables: ${getMissingGraphEnv().join(', ')}`);
    return wantsJSON
      ? sendJSON(503, { ok: false, message })
      : redirectResponse(request, '?error=unavailable');
  }

  try {
    const data = await request.formData();
    const fullName = String(data.get('fullName') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const company = String(data.get('company') ?? '').trim();
    const enquiryType = String(data.get('enquiryType') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    const recaptchaToken = String(data.get('recaptchaToken') ?? '').trim();

    if (!fullName || !email || !enquiryType || !message) {
      const errs = [];
      if (!fullName) errs.push('fullName');
      if (!email) errs.push('email');
      if (!enquiryType) errs.push('enquiryType');
      if (!message) errs.push('message');
      const msg = `Missing required fields: ${errs.join(', ')}`;
      return wantsJSON ? sendJSON(400, { ok: false, message: msg }) : redirectResponse(request, '?error=missing');
    }

    const recaptchaSecret = import.meta.env.RECAPTCHA_SECRET_KEY;
    if (!recaptchaSecret) {
      console.warn('[contact] Missing RECAPTCHA_SECRET_KEY environment variable.');
      const message = 'Email service temporarily unavailable.';
      return wantsJSON ? sendJSON(503, { ok: false, message }) : redirectResponse(request, '?error=unavailable');
    }

    if (!recaptchaToken) {
      return wantsJSON
        ? sendJSON(400, { ok: false, message: 'reCAPTCHA verification failed.' })
        : redirectResponse(request, '?error=bot');
    }

    const recaptchaOutcome = await verifyRecaptcha({
      secret: recaptchaSecret,
      token: recaptchaToken,
      remoteIp: getClientIp(request),
    });

    if (!recaptchaOutcome.success || (recaptchaOutcome.action && recaptchaOutcome.action !== 'contact')) {
      console.warn('[contact] reCAPTCHA rejected submission', recaptchaOutcome);
      return wantsJSON
        ? sendJSON(400, { ok: false, message: 'reCAPTCHA verification failed.' })
        : redirectResponse(request, '?error=bot');
    }

    if (typeof recaptchaOutcome.score === 'number' && recaptchaOutcome.score < RECAPTCHA_MIN_SCORE) {
      console.warn('[contact] reCAPTCHA score too low', recaptchaOutcome);
      return wantsJSON
        ? sendJSON(400, { ok: false, message: 'reCAPTCHA verification failed.' })
        : redirectResponse(request, '?error=bot');
    }

    const label = ENQUIRY_LABELS[enquiryType] ?? enquiryType;
    const toAddress = import.meta.env.MS_NOTIFY_TO ?? import.meta.env.MS_SENDER_UPN!;
    const subjectName = (fullName || email).replace(/[\r\n]+/g, ' ').trim() || email;

    const plainBody = [
      `Name: ${fullName}`,
      `Email: ${email}`,
      company ? `Company: ${company}` : undefined,
      `Enquiry: ${label}`,
      '',
      message,
    ]
      .filter(Boolean)
      .join('\n');

    const htmlBody = `
      <strong>Name:</strong> ${escapeHtml(fullName)}<br/>
      <strong>Email:</strong> ${escapeHtml(email)}<br/>
      ${company ? `<strong>Company:</strong> ${escapeHtml(company)}<br/>` : ''}
      <strong>Enquiry:</strong> ${escapeHtml(label)}<br/><br/>
      <pre style="font-family: inherit; white-space: pre-wrap;">${escapeHtml(message)}</pre>
    `;

    const replyToName = fullName || undefined;

    await sendContactMail({
      subject: `Trackly contact form submission from ${subjectName}`,
      text: plainBody,
      html: htmlBody,
      to: {
        address: toAddress,
      },
      cc: [
        {
          address: email,
          name: replyToName,
        },
      ],
      replyTo: {
        address: email,
        name: replyToName,
      },
    });

    return wantsJSON ? sendJSON(200, { ok: true }) : redirectResponse(request, '?sent=1');
  } catch (error) {
    console.error('[contact] Failed to send enquiry', error);
    return wantsJSON
      ? sendJSON(500, { ok: false, message: 'Failed to send message.' })
      : redirectResponse(request, '?error=failed');
  }
};

const redirectResponse = (request: Request, suffix: string) =>
  Response.redirect(new URL(`/contact${suffix}`, request.url).toString(), 303);

const getClientIp = (request: Request) => {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const [first] = forwarded.split(',');
    if (first) {
      return first.trim();
    }
  }
  return request.headers.get('x-real-ip') ?? undefined;
};

interface RecaptchaVerificationResult {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

const verifyRecaptcha = async ({
  secret,
  token,
  remoteIp,
}: {
  secret: string;
  token: string;
  remoteIp?: string;
}): Promise<RecaptchaVerificationResult> => {
  const params = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp) {
    params.append('remoteip', remoteIp);
  }

  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  if (!response.ok) {
    throw new Error(`reCAPTCHA verification failed with status ${response.status}`);
  }

  return (await response.json()) as RecaptchaVerificationResult;
};
