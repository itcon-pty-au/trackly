import type { APIRoute } from 'astro';
import {
  getMissingGraphEnv,
  isGraphMailerReady,
  sendContactMail,
} from '../../lib/graphMailer';

const ENQUIRY_LABELS: Record<string, string> = {
  general: 'General enquiry',
  'product-support': 'Product support',
  billing: 'Billing or subscriptions',
  'feature-request': 'Feature request',
  'bug-report': 'Bug report',
  partnership: 'Partnership opportunity',
};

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

    if (!fullName || !email || !enquiryType || !message) {
      const errs = [];
      if (!fullName) errs.push('fullName');
      if (!email) errs.push('email');
      if (!enquiryType) errs.push('enquiryType');
      if (!message) errs.push('message');
      const msg = `Missing required fields: ${errs.join(', ')}`;
      return wantsJSON ? sendJSON(400, { ok: false, message: msg }) : redirectResponse(request, '?error=missing');
    }

    const label = ENQUIRY_LABELS[enquiryType] ?? enquiryType;
    const toAddress = import.meta.env.MS_NOTIFY_TO ?? import.meta.env.MS_SENDER_UPN!;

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
      subject: `New Trackly contact: ${label}`,
      text: plainBody,
      html: htmlBody,
      to: {
        address: toAddress,
      },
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
