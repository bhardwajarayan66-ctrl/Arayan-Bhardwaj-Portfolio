import {
  BOOKING_TIMEZONE,
  BOOKING_TIME_SLOTS,
  getTodayIST,
  isSlotPassedTodayIST,
  isValidDateString,
  isValidEmail,
} from '../lib/bookingConfig.js';
import {
  buildGoogleCalendarUrl,
  generateReferenceCode,
  getActiveTimeSlots,
  getSiteUrl,
  getSupabaseAdmin,
  sendBookingCreationEmails,
} from '../lib/serverBookingUtils.js';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();

  if (req.method === 'GET') {
    const date = req.query?.date;
    if (date && !isValidDateString(date)) {
      return res.status(400).json({ error: 'Invalid date format. Expected YYYY-MM-DD.' });
    }

    if (!supabase) {
      return res.status(200).json({
        configured: false,
        timezone: BOOKING_TIMEZONE,
        date: date || null,
        slots: BOOKING_TIME_SLOTS,
        bookedSlots: [],
        isBlockedDate: false,
        blockedReason: null,
        blockedDates: [],
      });
    }

    const activeSlots = await getActiveTimeSlots(supabase);

    const { data: blockedRows } = await supabase
      .from('blocked_dates')
      .select('blocked_date, reason')
      .gte('blocked_date', getTodayIST())
      .order('blocked_date', { ascending: true });

    const blockedDates = blockedRows || [];
    const matchedBlocked = date ? blockedDates.find((b) => b.blocked_date === date) : null;

    if (!date) {
      return res.status(200).json({
        configured: true,
        timezone: BOOKING_TIMEZONE,
        date: null,
        slots: activeSlots,
        bookedSlots: [],
        isBlockedDate: false,
        blockedReason: null,
        blockedDates,
      });
    }

    const { data, error } = await supabase
      .from('bookings')
      .select('meeting_time, booking_status')
      .eq('meeting_date', date)
      .in('booking_status', ['Pending', 'Confirmed']);

    if (error) {
      console.error('Supabase GET bookings error:', error);
      return res.status(500).json({ error: 'Failed to load slot availability from Supabase.' });
    }

    return res.status(200).json({
      configured: true,
      timezone: BOOKING_TIMEZONE,
      date,
      slots: activeSlots,
      bookedSlots: (data || []).map((row) => row.meeting_time),
      isBlockedDate: Boolean(matchedBlocked),
      blockedReason: matchedBlocked?.reason || null,
      blockedDates,
    });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    // Honeypot spam trap (bots often auto-fill hidden fields)
    if (body.website && String(body.website).trim().length > 0) {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const visitorName = String(body.fullName || body.visitorName || '').trim();
    const visitorEmail = String(body.email || body.visitorEmail || '').trim();
    const visitorPhone = String(body.phone || body.visitorPhone || '').trim();
    const company = String(body.company || '').trim();
    const meetingPurpose = String(body.purpose || body.meetingPurpose || '').trim();
    const meetingDate = String(body.bookingDate || body.meetingDate || '').trim();
    const meetingTime = String(body.timeSlot || body.meetingTime || '').trim();
    const additionalMessage = String(body.message || body.additionalMessage || '').trim();

    if (!visitorName || visitorName.length < 2 || visitorName.length > 120) {
      return res.status(400).json({ error: 'Please enter a valid full name (2–120 characters).' });
    }
    if (!isValidEmail(visitorEmail) || visitorEmail.length > 180) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (visitorPhone && visitorPhone.length > 30) {
      return res.status(400).json({ error: 'Phone number is too long.' });
    }
    if (!meetingPurpose || meetingPurpose.length > 160) {
      return res.status(400).json({ error: 'Please select a purpose for the meeting.' });
    }
    if (!isValidDateString(meetingDate)) {
      return res.status(400).json({ error: 'Please choose a valid preferred date.' });
    }
    const todayIST = getTodayIST();
    if (meetingDate < todayIST) {
      return res.status(400).json({ error: 'Past dates cannot be booked. Please select today or a future date.' });
    }
    if (isSlotPassedTodayIST(meetingTime, meetingDate)) {
      return res.status(400).json({
        error: 'This time slot has already passed for today (IST). Please choose a later slot or a future date.',
      });
    }
    if (additionalMessage.length > 2000) {
      return res.status(400).json({ error: 'Additional message must be under 2000 characters.' });
    }

    if (!supabase) {
      if (!BOOKING_TIME_SLOTS.includes(meetingTime)) {
        return res.status(400).json({ error: 'Please select a valid time slot.' });
      }
      return res.status(503).json({
        error:
          'Supabase server credentials are missing. Please configure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment.',
      });
    }

    // Verify selected date is not blocked
    const { data: blockedEntry, error: blockedErr } = await supabase
      .from('blocked_dates')
      .select('blocked_date, reason')
      .eq('blocked_date', meetingDate)
      .maybeSingle();

    if (blockedErr) {
      console.error('Supabase blocked_dates check error:', blockedErr);
      return res.status(500).json({ error: 'Unable to check date availability right now.' });
    }
    if (blockedEntry) {
      return res.status(409).json({
        error: blockedEntry.reason
          ? `This date is unavailable (${blockedEntry.reason}). Please select another date.`
          : 'This date is blocked and unavailable for meetings. Please select another date.',
      });
    }

    // Verify selected time slot is active
    const activeSlots = await getActiveTimeSlots(supabase);
    if (!activeSlots.includes(meetingTime)) {
      return res.status(400).json({ error: 'Selected time slot is unavailable or disabled. Please pick an active slot.' });
    }

    // Server-side duplicate check before insert
    const { data: existing, error: checkError } = await supabase
      .from('bookings')
      .select('id')
      .eq('meeting_date', meetingDate)
      .eq('meeting_time', meetingTime)
      .in('booking_status', ['Pending', 'Confirmed'])
      .maybeSingle();

    if (checkError) {
      console.error('Supabase slot check error:', checkError);
      return res.status(500).json({ error: 'Unable to verify slot availability right now.' });
    }
    if (existing) {
      return res.status(409).json({
        error: 'This time slot has already been reserved. Please choose another available slot.',
      });
    }

    const referenceCode = generateReferenceCode(meetingDate);
    const meetingLink = buildGoogleCalendarUrl({
      reference_code: referenceCode,
      visitor_name: visitorName,
      company: company || null,
      meeting_purpose: meetingPurpose,
      meeting_date: meetingDate,
      meeting_time: meetingTime,
      additional_message: additionalMessage || null,
    });

    const { data: inserted, error: insertError } = await supabase
      .from('bookings')
      .insert({
        reference_code: referenceCode,
        visitor_name: visitorName,
        visitor_email: visitorEmail,
        visitor_phone: visitorPhone || null,
        company: company || null,
        meeting_date: meetingDate,
        meeting_time: meetingTime,
        timezone: BOOKING_TIMEZONE,
        meeting_purpose: meetingPurpose,
        additional_message: additionalMessage || null,
        meeting_link: meetingLink,
        booking_status: 'Pending',
      })
      .select(
        'id, reference_code, visitor_name, visitor_email, visitor_phone, company, meeting_date, meeting_time, timezone, meeting_purpose, additional_message, meeting_link, booking_status, created_at'
      )
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return res.status(409).json({
          error: 'This time slot was just reserved by another visitor. Please choose a different slot.',
        });
      }
      console.error('Supabase insert error:', insertError);
      return res.status(500).json({ error: 'Failed to save your meeting request. Please try again.' });
    }

    const emailResult = await sendBookingCreationEmails({
      booking: inserted,
      siteUrl: getSiteUrl(req),
      supabase,
    });

    return res.status(201).json({
      booking: {
        id: inserted.id,
        reference_code: inserted.reference_code,
        booking_status: inserted.booking_status,
        meeting_date: inserted.meeting_date,
        meeting_time: inserted.meeting_time,
        timezone: inserted.timezone,
        meeting_link: inserted.meeting_link,
      },
      emailStatus: emailResult.status,
      message:
        'Your meeting request has been submitted successfully! It is currently pending confirmation.',
    });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
