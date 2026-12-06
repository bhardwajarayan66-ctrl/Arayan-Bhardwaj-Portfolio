import {
  BOOKING_TIMEZONE,
  BOOKING_TIME_SLOTS,
  getTodayIST,
  isValidDateString,
  isValidEmail,
} from '../lib/bookingConfig.js';
import {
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
      .select('time_slot, status')
      .eq('booking_date', date)
      .in('status', ['Pending', 'Confirmed']);

    if (error) {
      console.error('Supabase GET bookings error:', error);
      return res.status(500).json({ error: 'Failed to load slot availability.' });
    }

    return res.status(200).json({
      configured: true,
      timezone: BOOKING_TIMEZONE,
      date,
      slots: activeSlots,
      bookedSlots: (data || []).map((row) => row.time_slot),
      isBlockedDate: Boolean(matchedBlocked),
      blockedReason: matchedBlocked?.reason || null,
      blockedDates,
    });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const company = String(body.company || '').trim();
    const purpose = String(body.purpose || '').trim();
    const bookingDate = String(body.bookingDate || '').trim();
    const timeSlot = String(body.timeSlot || '').trim();
    const message = String(body.message || '').trim();

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!purpose) {
      return res.status(400).json({ error: 'Please select a purpose for the meeting.' });
    }
    if (!isValidDateString(bookingDate)) {
      return res.status(400).json({ error: 'Please choose a valid preferred date.' });
    }
    const todayIST = getTodayIST();
    if (bookingDate < todayIST) {
      return res.status(400).json({ error: 'Past dates cannot be booked. Please select today or a future date.' });
    }

    if (!supabase) {
      if (!BOOKING_TIME_SLOTS.includes(timeSlot)) {
        return res.status(400).json({ error: 'Please select a valid time slot.' });
      }
      return res.status(503).json({
        error:
          'Booking database is not configured yet. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your server environment.',
      });
    }

    // Verify selected date is not blocked
    const { data: blockedEntry, error: blockedErr } = await supabase
      .from('blocked_dates')
      .select('blocked_date, reason')
      .eq('blocked_date', bookingDate)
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
    if (!activeSlots.includes(timeSlot)) {
      return res.status(400).json({ error: 'Selected time slot is unavailable or disabled. Please pick an active slot.' });
    }

    // Server-side duplicate check before insert
    const { data: existing, error: checkError } = await supabase
      .from('bookings')
      .select('id')
      .eq('booking_date', bookingDate)
      .eq('time_slot', timeSlot)
      .in('status', ['Pending', 'Confirmed'])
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

    const referenceCode = generateReferenceCode(bookingDate);

    const { data: inserted, error: insertError } = await supabase
      .from('bookings')
      .insert({
        reference_code: referenceCode,
        full_name: fullName,
        email,
        phone: phone || null,
        company: company || null,
        purpose,
        booking_date: bookingDate,
        time_slot: timeSlot,
        timezone: BOOKING_TIMEZONE,
        message: message || null,
        status: 'Pending',
      })
      .select('id, reference_code, full_name, email, phone, company, purpose, booking_date, time_slot, timezone, message, status')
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
        status: inserted.status,
        booking_date: inserted.booking_date,
        time_slot: inserted.time_slot,
        timezone: inserted.timezone,
      },
      emailStatus: emailResult.status,
      message:
        'Your meeting request has been submitted successfully! It is currently pending confirmation.',
    });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
