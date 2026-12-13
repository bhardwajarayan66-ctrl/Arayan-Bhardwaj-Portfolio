import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarX,
  CheckCircle2,
  Clock,
  Globe,
  Info,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import { MEETING_PURPOSES, TIME_SLOTS } from '../data/portfolioData';
import { getTodayIST, isSlotPassedTodayIST, isValidEmail } from '../../lib/bookingConfig';

export default function BookingScheduler() {
  const todayIST = getTodayIST();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [purpose, setPurpose] = useState(MEETING_PURPOSES[0]);
  const [bookingDate, setBookingDate] = useState(todayIST);
  const [timeSlot, setTimeSlot] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot spam trap

  const [slots, setSlots] = useState(TIME_SLOTS);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [isBlockedDate, setIsBlockedDate] = useState(false);
  const [blockedReason, setBlockedReason] = useState('');
  const [backendConfigured, setBackendConfigured] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  const fetchAvailability = useCallback(async (targetDate) => {
    if (!targetDate) return;
    setLoadingSlots(true);
    try {
      const response = await fetch(`/api/bookings?date=${encodeURIComponent(targetDate)}`);
      const data = await response.json();
      if (response.ok) {
        if (Array.isArray(data.slots)) {
          setSlots(data.slots);
        }
        setBookedSlots(Array.isArray(data.bookedSlots) ? data.bookedSlots : []);
        setIsBlockedDate(Boolean(data.isBlockedDate));
        setBlockedReason(data.blockedReason || '');
        setBackendConfigured(data.configured !== false);
      }
    } catch {
      setBackendConfigured(false);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailability(bookingDate);
  }, [bookingDate, fetchAvailability]);

  const handleDateChange = (e) => {
    const nextDate = e.target.value;
    setBookingDate(nextDate);
    setTimeSlot('');
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!purpose.trim()) {
      setErrorMsg('Please select a meeting purpose.');
      return;
    }
    if (!bookingDate || bookingDate < getTodayIST()) {
      setErrorMsg('Past dates are not allowed. Please select today or a future date.');
      return;
    }
    if (isBlockedDate) {
      setErrorMsg(
        blockedReason
          ? `This date is unavailable (${blockedReason}). Please choose another date.`
          : 'This date is blocked and unavailable for meetings. Please choose another date.'
      );
      return;
    }
    if (!timeSlot) {
      setErrorMsg('Please select an available time slot.');
      return;
    }
    if (isSlotPassedTodayIST(timeSlot, bookingDate)) {
      setErrorMsg('This time slot has already passed for today (IST). Please choose a later slot or a future date.');
      return;
    }
    if (bookedSlots.includes(timeSlot)) {
      setErrorMsg('That time slot is already reserved. Please choose another available slot.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          purpose: purpose.trim(),
          bookingDate,
          timeSlot,
          message: message.trim(),
          website,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data.error || 'Could not submit your booking request. Please try again.');
        if (response.status === 409) {
          fetchAvailability(bookingDate);
        }
        return;
      }

      setSuccessData({
        referenceCode: data.booking?.reference_code || 'Pending Ref',
        status: data.booking?.booking_status || 'Pending',
        bookingDate: data.booking?.meeting_date || bookingDate,
        timeSlot: data.booking?.meeting_time || timeSlot,
        emailStatus: data.emailStatus,
      });

      setTimeSlot('');
      setMessage('');
      fetchAvailability(bookingDate);
    } catch {
      setErrorMsg('Network error while submitting your meeting request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#121216] shadow-2xl">
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#16161b] px-6 py-4">
        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>30-Minute 1:1 Meeting Request</span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-300">
          <Globe className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          <span>Timezone: Asia/Kolkata (IST)</span>
        </div>
      </div>

      {!backendConfigured && (
        <div className="flex items-start gap-3 border-b border-amber-500/20 bg-amber-500/10 px-6 py-3.5 text-xs text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>
            Database/email environment variables are not configured in this environment yet. Set{' '}
            <code className="text-amber-100">SUPABASE_URL</code>,{' '}
            <code className="text-amber-100">SUPABASE_SERVICE_ROLE_KEY</code>,{' '}
            <code className="text-amber-100">RESEND_API_KEY</code>, and{' '}
            <code className="text-amber-100">BOOKING_ACTION_SECRET</code> on the server to enable live persistence and emails.
          </span>
        </div>
      )}

      {successData ? (
        <div className="p-6 sm:p-10">
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-8">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
              <div className="flex-1">
                <h3 className="text-lg font-bold text-emerald-100">
                  Your meeting request has been submitted successfully!
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/85 sm:text-sm">
                  An acknowledgement email has been triggered if email delivery is configured. Your slot is reserved while awaiting confirmation from Arayan Bhardwaj.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.1] bg-[#0b0b0e] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Booking Reference
                    </p>
                    <p className="mt-1 font-mono text-sm font-semibold text-zinc-100">
                      {successData.referenceCode}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.1] bg-[#0b0b0e] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Status
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300">
                      <span className="h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />
                      {successData.status} Confirmation
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.1] bg-[#0b0b0e] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Selected Date
                    </p>
                    <p className="mt-1 text-sm font-semibold text-zinc-100">
                      {successData.bookingDate}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/[0.1] bg-[#0b0b0e] p-3.5">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                      Selected Time
                    </p>
                    <p className="mt-1 text-sm font-semibold text-zinc-100">
                      {successData.timeSlot} (IST)
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSuccessData(null)}
                    className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Schedule Another Meeting</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8">
          {/* Honeypot field hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="booking-website">Website</label>
            <input
              id="booking-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Full Name */}
            <div>
              <label htmlFor="booking-name" className="block text-xs font-medium text-zinc-300">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="booking-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="booking-email" className="block text-xs font-medium text-zinc-300">
                Email Address <span className="text-rose-400">*</span>
              </label>
              <input
                id="booking-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. priya@company.com"
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="booking-phone" className="block text-xs font-medium text-zinc-300">
                Phone Number <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="booking-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>

            {/* Company / Organization */}
            <div>
              <label htmlFor="booking-company" className="block text-xs font-medium text-zinc-300">
                Company / Organization <span className="text-zinc-500">(optional)</span>
              </label>
              <input
                id="booking-company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Acme Analytics"
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>

            {/* Purpose */}
            <div className="md:col-span-2">
              <label htmlFor="booking-purpose" className="block text-xs font-medium text-zinc-300">
                Meeting Purpose <span className="text-rose-400">*</span>
              </label>
              <select
                id="booking-purpose"
                required
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none sm:max-w-md"
              >
                {MEETING_PURPOSES.map((item) => (
                  <option key={item} value={item} className="bg-zinc-900 text-zinc-100">
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Preferred Date */}
            <div className="md:col-span-2">
              <label htmlFor="booking-date" className="block text-xs font-medium text-zinc-300">
                Preferred Date <span className="text-rose-400">*</span>
              </label>
              <input
                id="booking-date"
                type="date"
                required
                min={todayIST}
                value={bookingDate}
                onChange={handleDateChange}
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none sm:max-w-xs"
              />
            </div>

            {/* Preferred Time Slot Grid */}
            <div className="md:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-xs font-medium text-zinc-300">
                  Preferred Time Slot (IST) <span className="text-rose-400">*</span>
                </span>
                <div className="flex items-center gap-4 text-[11px] text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-zinc-600" aria-hidden="true" />
                    Reserved
                  </span>
                </div>
              </div>

              {loadingSlots ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-4 py-5 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Checking slot availability for {bookingDate}...</span>
                </div>
              ) : isBlockedDate ? (
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-4 text-xs text-rose-200">
                  <CalendarX className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>
                    {blockedReason
                      ? `${bookingDate} is unavailable (${blockedReason}). Please choose another date.`
                      : `${bookingDate} has been blocked and is unavailable for meetings. Please choose another date.`}
                  </span>
                </div>
              ) : slots.length === 0 ? (
                <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#0b0b0e] px-4 py-4 text-xs text-zinc-400">
                  No active time slots are currently available. Please check back later or send an email.
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {slots.map((slot) => {
                    const isReserved = bookedSlots.includes(slot);
                    const isPassed = isSlotPassedTodayIST(slot, bookingDate);
                    const isUnavailable = isReserved || isPassed;
                    const isSelected = timeSlot === slot && !isUnavailable;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isUnavailable}
                        onClick={() => {
                          setTimeSlot(slot);
                          setErrorMsg('');
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition-all ${
                          isUnavailable
                            ? 'cursor-not-allowed border-white/[0.05] bg-[#0b0b0e]/50 text-zinc-600'
                            : isSelected
                              ? 'border-zinc-100 bg-zinc-100 text-zinc-950 shadow-sm'
                              : 'border-white/[0.1] bg-[#0b0b0e] text-zinc-200 hover:border-white/[0.24] hover:bg-zinc-900'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Clock
                            className={`h-3.5 w-3.5 ${
                              isUnavailable
                                ? 'text-zinc-600'
                                : isSelected
                                  ? 'text-zinc-900'
                                  : 'text-zinc-400'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{slot}</span>
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            isUnavailable
                              ? 'bg-zinc-800/80 text-zinc-500'
                              : isSelected
                                ? 'bg-zinc-900 text-zinc-100'
                                : 'bg-emerald-500/10 text-emerald-300'
                          }`}
                        >
                          {isReserved ? 'Reserved' : isPassed ? 'Passed' : isSelected ? 'Selected' : 'Open'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Additional Message */}
            <div className="md:col-span-2">
              <label htmlFor="booking-message" className="block text-xs font-medium text-zinc-300">
                Additional Message <span className="text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="booking-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share context about the role, project, or topics you'd like to cover..."
                className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-5">
            <p className="text-xs text-zinc-500">
              Requests start as <span className="text-zinc-300">Pending</span> until reviewed and confirmed.
            </p>

            <button
              type="submit"
              disabled={submitting || isBlockedDate}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Meeting Request</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
