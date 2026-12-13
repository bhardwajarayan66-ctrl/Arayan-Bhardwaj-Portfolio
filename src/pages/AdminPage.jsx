import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarX,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { navigate } from '../lib/router';

const STATUS_BADGE_CLASSES = {
  Pending: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Confirmed: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Rejected: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  Cancelled: 'border-zinc-700 bg-zinc-800/70 text-zinc-400',
};

const FILTER_TABS = ['All', 'Pending', 'Upcoming', 'Confirmed', 'Rejected', 'Cancelled'];

export default function AdminPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  const [todayIST, setTodayIST] = useState('');
  const [bookings, setBookings] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [blockedDates, setBlockedDates] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [filterTab, setFilterTab] = useState('All');

  const [newSlotLabel, setNewSlotLabel] = useState('');
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [newBlockedReason, setNewBlockedReason] = useState('');
  const [busyId, setBusyId] = useState('');

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin-auth');
      const data = await res.json();
      setAuthConfigured(data.configured !== false);
      setAuthenticated(Boolean(data.authenticated));
    } catch {
      setAuthenticated(false);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const fetchDashboardData = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin-bookings');
      const data = await res.json();
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        setDataError(data.error || 'Failed to load admin dashboard data.');
        return;
      }
      setTodayIST(data.todayIST || '');
      setBookings(data.bookings || []);
      setTimeSlots(data.timeSlots || []);
      setBlockedDates(data.blockedDates || []);
      setEmailLogs(data.emailLogs || []);
    } catch {
      setDataError('Unable to reach admin API.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (authenticated) {
      fetchDashboardData();
    }
  }, [authenticated, fetchDashboardData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || 'Login failed.');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setLoginError('Network error while logging in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin-auth', { method: 'DELETE' });
    setAuthenticated(false);
    setBookings([]);
  };

  const handleBookingStatus = async (bookingId, status) => {
    setBusyId(bookingId);
    setActionNotice('');
    setDataError('');
    try {
      const res = await fetch('/api/admin-bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDataError(data.error || 'Could not update booking status.');
        return;
      }
      setActionNotice(data.message || `Booking updated to ${status}.`);
      await fetchDashboardData();
    } catch {
      setDataError('Network error updating booking.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleSlot = async (slot) => {
    setBusyId(slot.id);
    setDataError('');
    try {
      const res = await fetch('/api/admin-bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resource: 'time_slot',
          id: slot.id,
          isActive: !slot.is_active,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setDataError(data.error || 'Failed to toggle time slot.');
        return;
      }
      await fetchDashboardData();
    } finally {
      setBusyId('');
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlotLabel.trim()) return;
    setDataError('');
    const res = await fetch('/api/admin-bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource: 'time_slot', label: newSlotLabel.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDataError(data.error || 'Could not add time slot.');
      return;
    }
    setNewSlotLabel('');
    await fetchDashboardData();
  };

  const handleDeleteSlot = async (id) => {
    setBusyId(id);
    await fetch(`/api/admin-bookings?resource=time_slot&id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await fetchDashboardData();
    setBusyId('');
  };

  const handleBlockDate = async (e) => {
    e.preventDefault();
    if (!newBlockedDate) return;
    setDataError('');
    const res = await fetch('/api/admin-bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        resource: 'blocked_date',
        blockedDate: newBlockedDate,
        reason: newBlockedReason.trim(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setDataError(data.error || 'Could not block date.');
      return;
    }
    setNewBlockedDate('');
    setNewBlockedReason('');
    await fetchDashboardData();
  };

  const handleUnblockDate = async (id) => {
    setBusyId(id);
    await fetch(`/api/admin-bookings?resource=blocked_date&id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await fetchDashboardData();
    setBusyId('');
  };

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.booking_status === 'Pending').length;
    const confirmed = bookings.filter((b) => b.booking_status === 'Confirmed').length;
    const upcoming = bookings.filter(
      (b) => b.booking_status === 'Confirmed' && (!todayIST || b.meeting_date >= todayIST)
    ).length;
    const activeSlots = timeSlots.filter((s) => s.is_active).length;
    return { pending, confirmed, upcoming, activeSlots };
  }, [bookings, timeSlots, todayIST]);

  const filteredBookings = useMemo(() => {
    if (filterTab === 'All') return bookings;
    if (filterTab === 'Upcoming') {
      return bookings.filter(
        (b) => b.booking_status === 'Confirmed' && (!todayIST || b.meeting_date >= todayIST)
      );
    }
    return bookings.filter((b) => b.booking_status === filterTab);
  }, [bookings, filterTab, todayIST]);

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#0d0d10]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Portfolio</span>
            </a>
            <span className="text-sm font-semibold text-zinc-100">
              {PROFILE.name} · Booking Admin
            </span>
          </div>

          {authenticated && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={fetchDashboardData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        {!authChecked ? (
          <div className="flex items-center gap-2 py-16 text-sm text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Checking admin session...</span>
          </div>
        ) : !authenticated ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/[0.1] bg-[#121216] p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-zinc-900 text-zinc-200">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-lg font-bold text-zinc-100">Admin Dashboard Login</h1>
                <p className="text-xs text-zinc-400">Protected booking &amp; schedule controls</p>
              </div>
            </div>

            {!authConfigured && (
              <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                Server env vars <code className="text-amber-100">ADMIN_PASSWORD</code> and{' '}
                <code className="text-amber-100">ADMIN_SESSION_SECRET</code> are not configured yet.
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-zinc-300">
                  Admin Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-2 w-full rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3.5 py-2.5 text-sm text-zinc-100 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              {loginError && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-white disabled:opacity-60"
              >
                {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                <span>Sign In</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#121216] p-4">
                <p className="text-xs text-zinc-400">Pending Requests</p>
                <p className="mt-1 text-2xl font-bold text-amber-300">{stats.pending}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#121216] p-4">
                <p className="text-xs text-zinc-400">Upcoming Confirmed</p>
                <p className="mt-1 text-2xl font-bold text-emerald-300">{stats.upcoming}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#121216] p-4">
                <p className="text-xs text-zinc-400">Total Confirmed</p>
                <p className="mt-1 text-2xl font-bold text-zinc-100">{stats.confirmed}</p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#121216] p-4">
                <p className="text-xs text-zinc-400">Active Time Slots</p>
                <p className="mt-1 text-2xl font-bold text-zinc-100">{stats.activeSlots}</p>
              </div>
            </div>

            {dataError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{dataError}</span>
              </div>
            )}

            {actionNotice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{actionNotice}</span>
              </div>
            )}

            {/* Bookings Section */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
                <h2 className="text-lg font-semibold text-zinc-100">Meeting Requests</h2>
                <div className="flex flex-wrap gap-1.5">
                  {FILTER_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilterTab(tab)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        filterTab === tab
                          ? 'bg-zinc-100 text-zinc-950'
                          : 'border border-white/[0.08] bg-[#0b0b0e] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {loadingData ? (
                <div className="flex items-center gap-2 py-8 text-xs text-zinc-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Loading meeting requests...</span>
                </div>
              ) : filteredBookings.length === 0 ? (
                <p className="py-8 text-center text-sm text-zinc-500">
                  No bookings match the selected filter ({filterTab}).
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {filteredBookings.map((booking) => (
                    <article
                      key={booking.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-base font-semibold text-zinc-100">
                              {booking.visitor_name}
                            </h3>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                STATUS_BADGE_CLASSES[booking.booking_status] || STATUS_BADGE_CLASSES.Pending
                              }`}
                            >
                              {booking.booking_status}
                            </span>
                            <span className="font-mono text-[11px] text-zinc-500">
                              {booking.reference_code}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-zinc-400">
                            {booking.visitor_email}
                            {booking.visitor_phone ? ` · ${booking.visitor_phone}` : ''}
                            {booking.company ? ` · ${booking.company}` : ''} · {booking.meeting_purpose}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                          <span>
                            {booking.meeting_date} · {booking.meeting_time} (IST)
                          </span>
                        </div>
                      </div>

                      {booking.additional_message && (
                        <p className="mt-3 rounded-lg border border-white/[0.06] bg-zinc-900/50 p-3 text-xs leading-relaxed text-zinc-300">
                          {booking.additional_message}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        {booking.booking_status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === booking.id}
                              onClick={() => handleBookingStatus(booking.id, 'Confirmed')}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Confirm</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === booking.id}
                              onClick={() => handleBookingStatus(booking.id, 'Rejected')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Reject</span>
                            </button>
                          </>
                        )}

                        {booking.booking_status === 'Confirmed' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === booking.id}
                              onClick={() => handleBookingStatus(booking.id, 'Cancelled')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white disabled:opacity-50"
                            >
                              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Cancel Booking</span>
                            </button>
                            {booking.gcalUrl && (
                              <a
                                href={booking.gcalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-zinc-200 hover:text-white"
                              >
                                <span>Google Calendar</span>
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Availability Management Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Time Slots Manager */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6">
                <div className="flex items-center gap-2 text-base font-semibold text-zinc-100">
                  <Clock className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Manage Available Time Slots (IST)</span>
                </div>

                <form onSubmit={handleAddSlot} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newSlotLabel}
                    onChange={(e) => setNewSlotLabel(e.target.value)}
                    placeholder="e.g. 6:00 PM – 6:30 PM"
                    className="flex-1 rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-white"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Slot</span>
                  </button>
                </form>

                <ul className="mt-4 space-y-2">
                  {timeSlots.map((slot) => (
                    <li
                      key={slot.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-3.5 py-2.5 text-xs"
                    >
                      <span className={slot.is_active ? 'font-medium text-zinc-100' : 'text-zinc-500 line-through'}>
                        {slot.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === slot.id}
                          onClick={() => handleToggleSlot(slot)}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                            slot.is_active
                              ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                              : 'border border-white/[0.1] bg-zinc-900 text-zinc-400'
                          }`}
                        >
                          {slot.is_active ? 'Enabled' : 'Disabled'}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === slot.id}
                          onClick={() => handleDeleteSlot(slot.id)}
                          aria-label={`Delete ${slot.label}`}
                          className="rounded-md border border-white/[0.08] p-1 text-zinc-500 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Blocked Dates Manager */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6">
                <div className="flex items-center gap-2 text-base font-semibold text-zinc-100">
                  <CalendarX className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Block Specific Dates</span>
                </div>

                <form onSubmit={handleBlockDate} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                  <input
                    type="date"
                    required
                    min={todayIST || undefined}
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3 py-2 text-xs text-zinc-100 focus:border-zinc-400 focus:outline-none sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={newBlockedReason}
                    onChange={(e) => setNewBlockedReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="rounded-lg border border-white/[0.1] bg-[#0b0b0e] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-400 focus:outline-none sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-zinc-100 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-white sm:col-span-1"
                  >
                    <span>Block</span>
                  </button>
                </form>

                {blockedDates.length === 0 ? (
                  <p className="mt-5 text-xs text-zinc-500">No dates are currently blocked.</p>
                ) : (
                  <ul className="mt-4 space-y-2">
                    {blockedDates.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-zinc-100">{item.blocked_date}</span>
                          {item.reason && (
                            <span className="ml-2 text-zinc-400">· {item.reason}</span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleUnblockDate(item.id)}
                          className="rounded-md border border-white/[0.1] bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:text-white"
                        >
                          Unblock
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Email Delivery Logs */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2 text-base font-semibold text-zinc-100">
                  <Mail className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Recent Email Delivery Logs</span>
                </div>
                <span className="text-xs text-zinc-500">{emailLogs.length} recent records</span>
              </div>

              {emailLogs.length === 0 ? (
                <p className="mt-4 text-xs text-zinc-500">
                  No email delivery logs recorded yet.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {emailLogs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0b0b0e] px-4 py-3 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              log.status === 'sent'
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                            }`}
                          >
                            {log.status}
                          </span>
                          <span className="font-medium text-zinc-200">{log.email_type}</span>
                          <span className="text-zinc-400">→ {log.recipient}</span>
                        </div>
                        <p className="mt-1 truncate text-zinc-400">{log.subject}</p>
                        {log.error_message && (
                          <p className="mt-1 text-rose-300">{log.error_message}</p>
                        )}
                      </div>
                      <div className="shrink-0 text-right text-[11px] text-zinc-500">
                        {log.provider_message_id && (
                          <p className="font-mono text-zinc-400">{log.provider_message_id}</p>
                        )}
                        <p>{new Date(log.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
