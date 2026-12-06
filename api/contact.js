import { escapeHtml, isValidEmail } from '../lib/bookingConfig.js';
import { getResendConfig, sendResendEmail } from '../lib/serverBookingUtils.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const subject = String(body.subject || '').trim();
  const message = String(body.message || '').trim();

  if (!name || name.length < 2) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!subject || subject.length < 2) {
    return res.status(400).json({ error: 'Please enter a subject.' });
  }
  if (!message || message.length < 10) {
    return res.status(400).json({ error: 'Please enter a message (at least 10 characters).' });
  }

  const { resend, ownerEmail, fromEmail } = getResendConfig();
  if (!resend) {
    return res.status(503).json({
      error:
        'Contact email service is not configured yet. Please set RESEND_API_KEY in your server environment or email bhardwajarayan66@gmail.com directly.',
    });
  }

  const result = await sendResendEmail(
    resend,
    {
      from: fromEmail,
      to: [ownerEmail],
      replyTo: email,
      subject: `[Portfolio Contact] ${subject} — ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#18181b;max-width:560px;">
          <h2 style="margin:0 0 12px;">New Contact Message</h2>
          <p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
          <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
          <p style="margin:12px 0 4px;"><strong>Message:</strong></p>
          <p style="background:#f4f4f5;padding:12px;border-radius:8px;white-space:pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
    },
    'portfolio-contact'
  );

  if (!result.ok) {
    return res.status(502).json({
      error: 'Unable to send your message right now. Please try emailing directly.',
    });
  }

  return res.status(200).json({
    message: 'Your message has been sent successfully. Thank you for reaching out!',
  });
}
