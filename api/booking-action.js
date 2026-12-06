import {
  buildGoogleCalendarUrl,
  getSupabaseAdmin,
  sendBookingDecisionEmails,
  verifyBookingActionToken,
} from '../lib/serverBookingUtils.js';

export default async function handler(req, res) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return res.status(503).json({
      error: 'Supabase server credentials are not configured on the server.',
    });
  }

  if (req.method === 'GET') {
    const token = req.query?.token;
    const verification = verifyBookingActionToken(token);
    if (!verification.valid) {
      return res.status(400).json({ error: verification.error });
    }

    const { bookingId, action } = verification.payload;
    const { data: booking, error } = await supabase
      .from('bookings')
      .select(
        'id, reference_code, visitor_name, visitor_email, visitor_phone, company, meeting_purpose, meeting_date, meeting_time, timezone, meeting_link, booking_status'
      )
      .eq('id', bookingId)
      .maybeSingle();

    if (error) {
      console.error('GET booking-action error:', error);
      return res.status(500).json({ error: 'Failed to retrieve booking record.' });
    }
    if (!booking) {
      return res.status(404).json({ error: 'Booking record not found.' });
    }

    return res.status(200).json({
      intendedAction: action === 'confirm' ? 'Confirmed' : 'Rejected',
      booking,
      canProcess: booking.booking_status === 'Pending',
      gcalUrl:
        booking.booking_status === 'Confirmed'
          ? booking.meeting_link || buildGoogleCalendarUrl(booking)
          : null,
    });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const token = body.token;
    const verification = verifyBookingActionToken(token);
    if (!verification.valid) {
      return res.status(400).json({ error: verification.error });
    }

    const { bookingId, action } = verification.payload;
    const targetStatus = action === 'confirm' ? 'Confirmed' : 'Rejected';

    const { data: booking, error: fetchError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .maybeSingle();

    if (fetchError) {
      console.error('POST booking-action fetch error:', fetchError);
      return res.status(500).json({ error: 'Failed to retrieve booking.' });
    }
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    if (booking.booking_status !== 'Pending') {
      return res.status(409).json({
        error: `This meeting request has already been marked as ${booking.booking_status}.`,
        booking,
        gcalUrl:
          booking.booking_status === 'Confirmed'
            ? booking.meeting_link || buildGoogleCalendarUrl(booking)
            : null,
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from('bookings')
      .update({
        booking_status: targetStatus,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .eq('booking_status', 'Pending')
      .select('*')
      .single();

    if (updateError || !updated) {
      console.error('POST booking-action update error:', updateError);
      return res.status(500).json({ error: 'Failed to update booking status.' });
    }

    const emailResult = await sendBookingDecisionEmails({
      booking: updated,
      decision: targetStatus,
      supabase,
    });

    return res.status(200).json({
      booking: updated,
      decision: targetStatus,
      emailStatus: emailResult.status,
      gcalUrl:
        emailResult.gcalUrl ||
        (targetStatus === 'Confirmed'
          ? updated.meeting_link || buildGoogleCalendarUrl(updated)
          : null),
      message:
        targetStatus === 'Confirmed'
          ? 'Meeting confirmed and confirmation emails have been dispatched.'
          : 'Meeting request rejected and visitor notification sent.',
    });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
