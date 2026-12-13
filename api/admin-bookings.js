import { getTodayIST, isValidDateString } from '../lib/bookingConfig.js';
import {
  buildGoogleCalendarUrl,
  getSupabaseAdmin,
  sendBookingDecisionEmails,
  verifyAdminSession,
} from '../lib/serverBookingUtils.js';

export default async function handler(req, res) {
  const session = verifyAdminSession(req);
  if (!session.configured) {
    return res.status(503).json({
      error: 'Admin authentication is not configured on the server.',
    });
  }
  if (!session.authenticated) {
    return res.status(401).json({ error: 'Unauthorized. Please log in as admin.' });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return res.status(503).json({ error: 'Supabase server credentials are not configured.' });
  }

  if (req.method === 'GET') {
    const [bookingsRes, slotsRes, blockedRes, logsRes] = await Promise.all([
      supabase
        .from('bookings')
        .select('*')
        .order('meeting_date', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase
        .from('time_slots')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('blocked_dates')
        .select('*')
        .order('blocked_date', { ascending: true }),
      supabase
        .from('email_logs')
        .select('id, booking_id, email_type, recipient, subject, provider_message_id, status, error_message, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);

    if (bookingsRes.error) {
      console.error('Admin GET bookings error:', bookingsRes.error);
      return res.status(500).json({ error: 'Failed to load bookings.' });
    }

    const bookings = (bookingsRes.data || []).map((b) => ({
      ...b,
      gcalUrl:
        b.booking_status === 'Confirmed'
          ? b.meeting_link || buildGoogleCalendarUrl(b)
          : null,
    }));

    return res.status(200).json({
      todayIST: getTodayIST(),
      bookings,
      timeSlots: slotsRes.data || [],
      blockedDates: blockedRes.data || [],
      emailLogs: logsRes.data || [],
    });
  }

  if (req.method === 'PATCH') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (body.resource === 'time_slot') {
      const { id, isActive } = body;
      if (!id || typeof isActive !== 'boolean') {
        return res.status(400).json({ error: 'Invalid time slot update payload.' });
      }
      const { data, error } = await supabase
        .from('time_slots')
        .update({ is_active: isActive })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        return res.status(500).json({ error: 'Failed to update time slot.' });
      }
      return res.status(200).json({ timeSlot: data });
    }

    const { bookingId, status } = body;
    if (!bookingId || !['Confirmed', 'Rejected', 'Cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status update request.' });
    }

    const { data: current, error: fetchError } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', bookingId)
      .maybeSingle();

    if (fetchError || !current) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    if (current.booking_status === status) {
      return res.status(200).json({
        booking: current,
        emailStatus: 'unchanged',
        message: `Booking is already ${status}.`,
      });
    }

    if (status === 'Confirmed' && current.booking_status !== 'Pending') {
      return res.status(409).json({
        error: `Only Pending bookings can be confirmed (current status: ${current.booking_status}).`,
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from('bookings')
      .update({
        booking_status: status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bookingId)
      .select('*')
      .single();

    if (updateError) {
      console.error('Admin PATCH booking error:', updateError);
      return res.status(500).json({ error: 'Failed to update booking status.' });
    }

    const emailResult = await sendBookingDecisionEmails({
      booking: updated,
      decision: status,
      supabase,
    });

    return res.status(200).json({
      booking: {
        ...updated,
        gcalUrl:
          status === 'Confirmed'
            ? updated.meeting_link || buildGoogleCalendarUrl(updated)
            : null,
      },
      emailStatus: emailResult.status,
      message: `Booking ${updated.reference_code} marked as ${status}.`,
    });
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (body.resource === 'time_slot') {
      const label = String(body.label || '').trim();
      if (!label || label.length < 5) {
        return res.status(400).json({ error: 'Please provide a valid time slot label (e.g. 6:00 PM – 6:30 PM).' });
      }
      const { data: existingSlots } = await supabase
        .from('time_slots')
        .select('sort_order')
        .order('sort_order', { ascending: false })
        .limit(1);

      const nextOrder = (existingSlots?.[0]?.sort_order || 0) + 1;
      const { data, error } = await supabase
        .from('time_slots')
        .insert({ label, sort_order: nextOrder, is_active: true })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') {
          return res.status(409).json({ error: 'That time slot already exists.' });
        }
        return res.status(500).json({ error: 'Failed to add time slot.' });
      }
      return res.status(201).json({ timeSlot: data });
    }

    if (body.resource === 'blocked_date') {
      const blockedDate = String(body.blockedDate || '').trim();
      const reason = String(body.reason || '').trim();
      if (!isValidDateString(blockedDate)) {
        return res.status(400).json({ error: 'Please provide a valid date (YYYY-MM-DD).' });
      }
      const { data, error } = await supabase
        .from('blocked_dates')
        .insert({ blocked_date: blockedDate, reason: reason || null })
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') {
          return res.status(409).json({ error: 'This date is already blocked.' });
        }
        return res.status(500).json({ error: 'Failed to block date.' });
      }
      return res.status(201).json({ blockedDate: data });
    }

    return res.status(400).json({ error: 'Unsupported resource type.' });
  }

  if (req.method === 'DELETE') {
    const resource = req.query?.resource;
    const id = req.query?.id;
    if (!id || !['time_slot', 'blocked_date'].includes(resource)) {
      return res.status(400).json({ error: 'Missing resource or id parameter.' });
    }

    const table = resource === 'time_slot' ? 'time_slots' : 'blocked_dates';
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) {
      return res.status(500).json({ error: `Failed to delete ${resource}.` });
    }
    return res.status(200).json({ deleted: true, id });
  }

  res.setHeader('Allow', 'GET, PATCH, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
