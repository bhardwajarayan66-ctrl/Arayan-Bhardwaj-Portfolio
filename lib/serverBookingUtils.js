import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import {
  BOOKING_TIME_SLOTS,
  BOOKING_TIMEZONE,
  escapeHtml,
  formatReadableDate,
} from './bookingConfig.js';

export const OWNER_NAME = 'Arayan Bhardwaj';
export const DEFAULT_OWNER_EMAIL = 'bhardwajarayan66@gmail.com';
export const ADMIN_COOKIE_NAME = 'ab_admin_session';

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function getSiteUrl(req) {
  if (process.env.SITE_URL && /^https?:\/\//i.test(process.env.SITE_URL)) {
    return process.env.SITE_URL.replace(/\/$/, '');
  }
  const proto = req?.headers?.['x-forwarded-proto'] || 'http';
  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host || 'localhost:5173';
  return `${proto}://${host}`;
}

export function generateReferenceCode(bookingDate) {
  const compactDate = String(bookingDate || '').replace(/-/g, '') || '00000000';
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `AB-${compactDate}-${rand}`;
}

function getActionSecret() {
  return process.env.BOOKING_ACTION_SECRET || '';
}

function getAdminSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.BOOKING_ACTION_SECRET || '';
}

export function createBookingActionToken(bookingId, action, ttlDays = 7) {
  const secret = getActionSecret();
  if (!secret) return null;
  const payload = {
    bookingId,
    action,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyBookingActionToken(token) {
  const secret = getActionSecret();
  if (!secret) {
    return { valid: false, error: 'Server BOOKING_ACTION_SECRET is not configured.' };
  }
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, error: 'Invalid booking action token.' };
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) {
    return { valid: false, error: 'Malformed booking action token.' };
  }
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, error: 'Invalid or tampered action signature.' };
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.bookingId || !['confirm', 'reject'].includes(payload.action)) {
      return { valid: false, error: 'Invalid token payload.' };
    }
    if (!payload.exp || Date.now() > payload.exp) {
      return { valid: false, error: 'This action link has expired. Please manage the booking from the Admin Dashboard.' };
    }
    return { valid: true, payload };
  } catch {
    return { valid: false, error: 'Could not decode action token.' };
  }
}

export function parseCookies(req) {
  const header = req?.headers?.cookie || '';
  const result = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

export function createAdminSessionCookieValue(ttlHours = 24) {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  const payload = {
    role: 'admin',
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminSession(req) {
  const secret = getAdminSessionSecret();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!secret || !adminPassword) {
    return { authenticated: false, configured: false };
  }
  const cookies = parseCookies(req);
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token || !token.includes('.')) {
    return { authenticated: false, configured: true };
  }
  const [encoded, sig] = token.split('.');
  const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { authenticated: false, configured: true };
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (payload.role !== 'admin' || !payload.exp || Date.now() > payload.exp) {
      return { authenticated: false, configured: true };
    }
    return { authenticated: true, configured: true };
  } catch {
    return { authenticated: false, configured: true };
  }
}

export function timingSafeEqualStrings(a, b) {
  const aBuf = Buffer.from(String(a ?? ''), 'utf8');
  const bBuf = Buffer.from(String(b ?? ''), 'utf8');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

// Parse "10:00 AM – 10:30 AM" (IST) into UTC start & end Date objects
function parseSlotToUtcDates(bookingDate, timeSlot) {
  const parts = String(timeSlot || '').split(/\s*[–-]\s*/);
  if (parts.length !== 2) return null;

  const parseTimePart = (timeStr) => {
    const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return { hours, minutes };
  };

  const startT = parseTimePart(parts[0]);
  const endT = parseTimePart(parts[1]);
  if (!startT || !endT) return null;

  const [year, month, day] = bookingDate.split('-').map(Number);
  // IST is UTC+5:30 (330 minutes)
  const startUtcMs = Date.UTC(year, month - 1, day, startT.hours, startT.minutes) - 330 * 60 * 1000;
  const endUtcMs = Date.UTC(year, month - 1, day, endT.hours, endT.minutes) - 330 * 60 * 1000;
  return {
    start: new Date(startUtcMs),
    end: new Date(endUtcMs),
  };
}

function toCompactUtcString(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export function buildGoogleCalendarUrl(booking) {
  const mDate = booking.meeting_date || booking.booking_date;
  const mTime = booking.meeting_time || booking.time_slot;
  const vName = booking.visitor_name || booking.full_name;
  const mPurpose = booking.meeting_purpose || booking.purpose;
  const mMessage = booking.additional_message ?? booking.message;

  const parsed = parseSlotToUtcDates(mDate, mTime);
  const title = `Meeting: ${vName} & ${OWNER_NAME}`;
  const details = [
    `Booking Reference: ${booking.reference_code}`,
    `Purpose: ${mPurpose}`,
    booking.company ? `Organization: ${booking.company}` : null,
    `Scheduled Time: ${mDate} | ${mTime} (IST)`,
    mMessage ? `Notes: ${mMessage}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    details,
    ctz: BOOKING_TIMEZONE,
  });

  if (parsed) {
    params.set('dates', `${toCompactUtcString(parsed.start)}/${toCompactUtcString(parsed.end)}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsInvitation(booking, ownerEmail) {
  const mDate = booking.meeting_date || booking.booking_date;
  const mTime = booking.meeting_time || booking.time_slot;
  const vName = booking.visitor_name || booking.full_name;
  const vEmail = booking.visitor_email || booking.email;
  const mPurpose = booking.meeting_purpose || booking.purpose;

  const parsed = parseSlotToUtcDates(mDate, mTime);
  if (!parsed) return null;

  const dtStamp = toCompactUtcString(new Date());
  const dtStart = toCompactUtcString(parsed.start);
  const dtEnd = toCompactUtcString(parsed.end);
  const uid = `${booking.reference_code}@arayanbhardwaj.portfolio`;
  const summary = `Meeting with ${OWNER_NAME} (${mPurpose})`;
  const description = `Booking Reference: ${booking.reference_code}\\nPurpose: ${mPurpose}\\nTimezone: IST (Asia/Kolkata)`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Arayan Bhardwaj Portfolio//Meeting Scheduler//EN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `ORGANIZER;CN=${OWNER_NAME}:mailto:${ownerEmail}`,
    `ATTENDEE;CN=${vName}:mailto:${vEmail}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export async function getActiveTimeSlots(supabase) {
  if (!supabase) return BOOKING_TIME_SLOTS;
  const { data, error } = await supabase
    .from('time_slots')
    .select('label, is_active, sort_order')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error || !data || data.length === 0) {
    return BOOKING_TIME_SLOTS;
  }
  return data.filter((s) => s.is_active).map((s) => s.label);
}

export function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const ownerEmail =
    process.env.NOTIFICATION_EMAIL || process.env.OWNER_EMAIL || DEFAULT_OWNER_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Arayan Bhardwaj <onboarding@resend.dev>';
  return {
    resend: apiKey ? new Resend(apiKey) : null,
    ownerEmail,
    fromEmail,
  };
}

export async function sendResendEmail(
  resend,
  payload,
  contextLabel,
  { supabase = null, bookingId = null } = {}
) {
  // Prevent duplicate email notifications when bookingId + contextLabel already succeeded
  if (supabase && bookingId) {
    try {
      const { data: alreadySent } = await supabase
        .from('email_logs')
        .select('id, provider_message_id')
        .eq('booking_id', bookingId)
        .eq('email_type', contextLabel)
        .eq('status', 'sent')
        .maybeSingle();

      if (alreadySent) {
        console.info('[resend-email-deduped]', {
          context: contextLabel,
          bookingId,
          existingLogId: alreadySent.id,
        });
        return {
          ok: true,
          deduplicated: true,
          id: alreadySent.provider_message_id || null,
        };
      }
    } catch (dedupErr) {
      // Do not block sending if email_logs table hasn't been migrated yet
      console.warn('[email-logs-check-skipped]', dedupErr?.message || dedupErr);
    }
  }

  let result;
  try {
    const { data, error } = await resend.emails.send(payload);
    if (error) {
      console.error('[resend-email-error]', {
        context: contextLabel,
        to: payload.to,
        name: error.name,
        message: error.message,
        statusCode: error.statusCode,
      });
      result = {
        ok: false,
        error: error.message || 'Resend rejected the email request.',
      };
    } else {
      console.info('[resend-email-sent]', {
        context: contextLabel,
        id: data?.id || null,
        to: payload.to,
      });
      result = {
        ok: true,
        id: data?.id || null,
      };
    }
  } catch (err) {
    console.error('[resend-email-exception]', {
      context: contextLabel,
      to: payload.to,
      message: err?.message || String(err),
    });
    result = {
      ok: false,
      error: err?.message || 'Unexpected error while sending email via Resend.',
    };
  }

  if (supabase && bookingId) {
    try {
      await supabase.from('email_logs').insert({
        booking_id: bookingId,
        email_type: contextLabel,
        recipient: Array.isArray(payload.to) ? payload.to.join(', ') : String(payload.to || ''),
        subject: payload.subject || '',
        provider_message_id: result.ok ? result.id : null,
        status: result.ok ? 'sent' : 'failed',
        error_message: result.ok ? null : result.error,
      });
    } catch (logErr) {
      console.warn('[email-logs-insert-skipped]', logErr?.message || logErr);
    }
  }

  return result;
}

export async function sendBookingCreationEmails({ booking, siteUrl, supabase = null }) {
  const { resend, ownerEmail, fromEmail } = getResendConfig();
  if (!resend) {
    return { status: 'skipped_unconfigured', reason: 'RESEND_API_KEY not configured' };
  }

  const vName = booking.visitor_name || booking.full_name;
  const vEmail = booking.visitor_email || booking.email;
  const vPhone = booking.visitor_phone ?? booking.phone;
  const mDate = booking.meeting_date || booking.booking_date;
  const mTime = booking.meeting_time || booking.time_slot;
  const mPurpose = booking.meeting_purpose || booking.purpose;
  const mMessage = booking.additional_message ?? booking.message;
  const bStatus = booking.booking_status || booking.status || 'Pending';

  const confirmToken = createBookingActionToken(booking.id, 'confirm');
  const rejectToken = createBookingActionToken(booking.id, 'reject');

  const confirmUrl = confirmToken
    ? `${siteUrl}/booking-action?token=${encodeURIComponent(confirmToken)}`
    : `${siteUrl}/admin`;
  const rejectUrl = rejectToken
    ? `${siteUrl}/booking-action?token=${encodeURIComponent(rejectToken)}`
    : `${siteUrl}/admin`;

  const gcalPreviewUrl = booking.meeting_link || buildGoogleCalendarUrl(booking);
  const readableDate = formatReadableDate(mDate);
  const safeName = escapeHtml(vName);
  const safeEmail = escapeHtml(vEmail);
  const safePhone = escapeHtml(vPhone || 'Not provided');
  const safeCompany = escapeHtml(booking.company || 'Not provided');
  const safePurpose = escapeHtml(mPurpose);
  const safeDate = escapeHtml(`${readableDate} (${mDate})`);
  const safeSlot = escapeHtml(mTime);
  const safeMsg = escapeHtml(mMessage || 'No additional message provided.');
  const safeRef = escapeHtml(booking.reference_code);

  const ownerText = [
    `New Meeting Booked – Portfolio Website (${vName})`,
    '',
    `Booking Reference: ${booking.reference_code}`,
    `Booking Confirmation Status: ${bStatus} Approval`,
    `Visitor Name: ${vName}`,
    `Email Address: ${vEmail}`,
    `Phone Number: ${vPhone || 'Not provided'}`,
    `Company: ${booking.company || 'Not provided'}`,
    `Meeting Purpose: ${mPurpose}`,
    `Meeting Date: ${mDate}`,
    `Selected Time Slot: ${mTime} (IST)`,
    `Additional Message: ${mMessage || 'None'}`,
    `Meeting / Calendar Link: ${gcalPreviewUrl}`,
    '',
    `CONFIRM: ${confirmUrl}`,
    `REJECT: ${rejectUrl}`,
  ].join('\n');

  const visitorText = [
    `Hello ${vName},`,
    '',
    'Thank you for scheduling a meeting with Arayan Bhardwaj.',
    'Your meeting request has been received successfully.',
    '',
    `Requested Date: ${mDate}`,
    `Requested Time: ${mTime}`,
    'Timezone: IST (Asia/Kolkata)',
    `Meeting Purpose: ${mPurpose}`,
    `Booking Reference: ${booking.reference_code}`,
    '',
    'Your booking is currently pending confirmation.',
    'You will receive another email once the meeting is confirmed.',
    `To reschedule or cancel, reply to this email or contact ${ownerEmail}.`,
    '',
    'Regards,',
    'Arayan Bhardwaj',
  ].join('\n');

  const [ownerResult, visitorResult] = await Promise.all([
    sendResendEmail(
      resend,
      {
        from: fromEmail,
        to: [ownerEmail],
        replyTo: vEmail,
        subject: 'New Meeting Booked – Portfolio Website',
        text: ownerText,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6;color:#18181b;max-width:600px;">
            <h2 style="margin:0 0 8px;">New Meeting Booked – Portfolio Website</h2>
            <p style="margin:0 0 16px;color:#52525b;">Reference: <strong>${safeRef}</strong> · Status: <strong>${escapeHtml(bStatus)} Approval</strong></p>
            <table style="width:100%;border-collapse:collapse;background:#f4f4f5;border-radius:8px;padding:12px;">
              <tr><td style="padding:6px 12px;color:#52525b;width:170px;"><strong>Full Name</strong></td><td style="padding:6px 12px;">${safeName}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Email Address</strong></td><td style="padding:6px 12px;">${safeEmail}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Phone Number</strong></td><td style="padding:6px 12px;">${safePhone}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Company</strong></td><td style="padding:6px 12px;">${safeCompany}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Meeting Purpose</strong></td><td style="padding:6px 12px;">${safePurpose}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Meeting Date</strong></td><td style="padding:6px 12px;">${safeDate}</td></tr>
              <tr><td style="padding:6px 12px;color:#52525b;"><strong>Selected Time Slot</strong></td><td style="padding:6px 12px;">${safeSlot} (IST)</td></tr>
            </table>
            <p style="margin:16px 0 4px;"><strong>Additional Message:</strong></p>
            <p style="margin:0 0 16px;padding:12px;border:1px solid #e4e4e7;border-radius:8px;">${safeMsg}</p>
            <p style="margin:0 0 20px;font-size:13px;"><a href="${gcalPreviewUrl}">Preview / Add Slot to Google Calendar</a></p>
            <div style="margin:24px 0;">
              <a href="${confirmUrl}" style="display:inline-block;background:#10b981;color:#ffffff;text-decoration:none;font-weight:600;padding:11px 20px;border-radius:8px;margin-right:10px;">CONFIRM REQUEST</a>
              <a href="${rejectUrl}" style="display:inline-block;background:#ef4444;color:#ffffff;text-decoration:none;font-weight:600;padding:11px 20px;border-radius:8px;">REJECT REQUEST</a>
            </div>
            <p style="font-size:12px;color:#71717a;">These action links are protected with a signed, expiring token (valid for 7 days).</p>
          </div>
        `,
      },
      'booking-created-owner',
      { supabase, bookingId: booking.id }
    ),
    sendResendEmail(
      resend,
      {
        from: fromEmail,
        to: [vEmail],
        replyTo: ownerEmail,
        subject: 'Your Meeting Request Has Been Received – Arayan Bhardwaj',
        text: visitorText,
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.65;color:#18181b;max-width:580px;">
            <p>Hello ${safeName},</p>
            <p>Thank you for scheduling a meeting with Arayan Bhardwaj.<br/>Your meeting request has been received successfully.</p>
            <div style="background:#f4f4f5;padding:14px 16px;border-radius:8px;margin:16px 0;">
              <p style="margin:4px 0;"><strong>Booking Reference:</strong> ${safeRef}</p>
              <p style="margin:4px 0;"><strong>Requested Date:</strong> ${safeDate}</p>
              <p style="margin:4px 0;"><strong>Requested Time:</strong> ${safeSlot}</p>
              <p style="margin:4px 0;"><strong>Timezone:</strong> IST (Asia/Kolkata)</p>
              <p style="margin:4px 0;"><strong>Purpose:</strong> ${safePurpose}</p>
            </div>
            <p>Your booking is currently <strong>pending confirmation</strong>.<br/>You will receive another email once the meeting is confirmed.</p>
            <p style="font-size:13px;color:#52525b;">Need to reschedule or cancel? Reply to this email or contact <a href="mailto:${escapeHtml(ownerEmail)}">${escapeHtml(ownerEmail)}</a>.</p>
            <p style="margin-top:20px;">Regards,<br/><strong>Arayan Bhardwaj</strong></p>
          </div>
        `,
      },
      'booking-created-visitor',
      { supabase, bookingId: booking.id }
    ),
  ]);

  const status =
    ownerResult.ok && visitorResult.ok
      ? 'sent'
      : ownerResult.ok || visitorResult.ok
        ? 'partial'
        : 'failed';

  return {
    status,
    ownerEmail: ownerResult,
    visitorEmail: visitorResult,
  };
}

export async function sendBookingDecisionEmails({ booking, decision, supabase = null }) {
  const { resend, ownerEmail, fromEmail } = getResendConfig();
  if (!resend) {
    console.warn('[resend-email-skipped]', {
      context: `booking-decision-${decision.toLowerCase()}`,
      reference: booking.reference_code,
      reason: 'RESEND_API_KEY not configured',
    });
    return { status: 'skipped_unconfigured', reason: 'RESEND_API_KEY not configured' };
  }

  const vName = booking.visitor_name || booking.full_name;
  const vEmail = booking.visitor_email || booking.email;
  const mDate = booking.meeting_date || booking.booking_date;
  const mTime = booking.meeting_time || booking.time_slot;
  const mPurpose = booking.meeting_purpose || booking.purpose;

  const readableDate = formatReadableDate(mDate);
  const safeName = escapeHtml(vName);
  const safeRef = escapeHtml(booking.reference_code);
  const safeDate = escapeHtml(`${readableDate} (${mDate})`);
  const safeSlot = escapeHtml(mTime);
  const safePurpose = escapeHtml(mPurpose);

  if (decision === 'Confirmed') {
    const gcalUrl = booking.meeting_link || buildGoogleCalendarUrl(booking);
    const icsContent = buildIcsInvitation(booking, ownerEmail);
    const attachments = icsContent
      ? [{ filename: `meeting-${booking.reference_code}.ics`, content: Buffer.from(icsContent, 'utf8') }]
      : [];

    const [visitorResult, ownerResult] = await Promise.all([
      sendResendEmail(
        resend,
        {
          from: fromEmail,
          to: [vEmail],
          replyTo: ownerEmail,
          subject: 'Your Meeting Has Been Confirmed – Arayan Bhardwaj',
          attachments,
          text: [
            `Hello ${vName},`,
            '',
            'Thank you for scheduling time to connect! Your meeting with Arayan Bhardwaj has been confirmed.',
            '',
            `Booking Reference: ${booking.reference_code}`,
            `Date: ${mDate}`,
            `Time: ${mTime}`,
            'Timezone: IST (Asia/Kolkata)',
            `Purpose: ${mPurpose}`,
            '',
            `Meeting / Calendar Link: ${gcalUrl}`,
            '',
            `Need to reschedule or cancel? Contact ${ownerEmail} with reference ${booking.reference_code}.`,
            '',
            'Regards,',
            'Arayan Bhardwaj',
          ].join('\n'),
          html: `
            <div style="font-family:Arial,sans-serif;line-height:1.65;color:#18181b;max-width:580px;">
              <h2 style="margin:0 0 10px;color:#059669;">Your Meeting Has Been Confirmed</h2>
              <p>Hello ${safeName},</p>
              <p>Thank you for scheduling time to connect! Your meeting with Arayan Bhardwaj has been <strong>confirmed</strong>.</p>
              <div style="background:#f4f4f5;padding:14px 16px;border-radius:8px;margin:16px 0;">
                <p style="margin:4px 0;"><strong>Booking Reference:</strong> ${safeRef}</p>
                <p style="margin:4px 0;"><strong>Date:</strong> ${safeDate}</p>
                <p style="margin:4px 0;"><strong>Time:</strong> ${safeSlot}</p>
                <p style="margin:4px 0;"><strong>Timezone:</strong> IST (Asia/Kolkata)</p>
                <p style="margin:4px 0;"><strong>Purpose:</strong> ${safePurpose}</p>
              </div>
              <p style="margin:20px 0;">
                <a href="${gcalUrl}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:8px;">Add to Google Calendar</a>
              </p>
              <p style="font-size:13px;color:#52525b;">A calendar invitation (.ics) is attached. Need to reschedule or cancel? Contact <a href="mailto:${escapeHtml(ownerEmail)}">${escapeHtml(ownerEmail)}</a> with reference <strong>${safeRef}</strong>.</p>
              <p style="margin-top:20px;">Regards,<br/><strong>Arayan Bhardwaj</strong></p>
            </div>
          `,
        },
        'booking-confirmed-visitor',
        { supabase, bookingId: booking.id }
      ),
      sendResendEmail(
        resend,
        {
          from: fromEmail,
          to: [ownerEmail],
          subject: `Meeting Confirmed: ${vName} (${mDate} · ${mTime})`,
          attachments,
          html: `
            <div style="font-family:Arial,sans-serif;line-height:1.6;color:#18181b;max-width:560px;">
              <h2 style="margin:0 0 10px;">Booking Confirmed</h2>
              <p>The meeting request <strong>${safeRef}</strong> with <strong>${safeName}</strong> (${escapeHtml(vEmail)}) has been marked <strong>Confirmed</strong>.</p>
              <p><strong>Date &amp; Time:</strong> ${safeDate} · ${safeSlot} (IST)</p>
              <p><a href="${gcalUrl}">Add to Google Calendar</a></p>
            </div>
          `,
        },
        'booking-confirmed-owner',
        { supabase, bookingId: booking.id }
      ),
    ]);

    const status =
      ownerResult.ok && visitorResult.ok
        ? 'sent'
        : ownerResult.ok || visitorResult.ok
          ? 'partial'
          : 'failed';

    return { status, gcalUrl, ownerEmail: ownerResult, visitorEmail: visitorResult };
  }

  if (decision === 'Rejected' || decision === 'Cancelled') {
    const isCancelled = decision === 'Cancelled';
    const visitorResult = await sendResendEmail(
      resend,
      {
        from: fromEmail,
        to: [vEmail],
        replyTo: ownerEmail,
        subject: isCancelled
          ? `Meeting Cancelled – Arayan Bhardwaj (${mDate})`
          : 'Update on Your Meeting Request – Arayan Bhardwaj',
        text: [
          `Hello ${vName},`,
          '',
          isCancelled
            ? `Your scheduled meeting (${booking.reference_code}) for ${mDate} at ${mTime} IST has been cancelled.`
            : `Thank you for your interest in scheduling a meeting (${booking.reference_code}). Unfortunately, I am unable to accommodate the requested slot (${mDate} at ${mTime} IST).`,
          '',
          `Feel free to pick another available slot or reach out via email at ${ownerEmail}.`,
          '',
          'Regards,',
          'Arayan Bhardwaj',
        ].join('\n'),
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.65;color:#18181b;max-width:580px;">
            <p>Hello ${safeName},</p>
            <p>${
              isCancelled
                ? `Please note that your meeting (Reference: <strong>${safeRef}</strong>) scheduled for <strong>${safeDate}</strong> at <strong>${safeSlot} IST</strong> has been cancelled.`
                : `Thank you for reaching out. Unfortunately, I am unable to confirm your requested meeting slot (<strong>${safeDate}</strong> at <strong>${safeSlot} IST</strong>, Reference: <strong>${safeRef}</strong>).`
            }</p>
            <p>You are welcome to submit a new request for another available slot or email me directly at <a href="mailto:${escapeHtml(ownerEmail)}">${escapeHtml(ownerEmail)}</a>.</p>
            <p style="margin-top:20px;">Regards,<br/><strong>Arayan Bhardwaj</strong></p>
          </div>
        `,
      },
      `booking-${decision.toLowerCase()}-visitor`,
      { supabase, bookingId: booking.id }
    );

    return {
      status: visitorResult.ok ? 'sent' : 'failed',
      visitorEmail: visitorResult,
    };
  }

  return { status: 'skipped' };
}
