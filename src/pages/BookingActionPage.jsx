import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Loader2,
  XCircle,
} from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { navigate } from '../lib/router';

export default function BookingActionPage() {
  const token =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('token') || ''
      : '';

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!token) {
      setErrorMsg('Missing booking action token.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/booking-action?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setErrorMsg(data.error || 'This action link is invalid or expired.');
        } else {
          setPreview(data);
        }
      } catch {
        if (!cancelled) setErrorMsg('Unable to reach the booking server.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleExecuteAction = async () => {
    setProcessing(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/booking-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not process booking action.');
        return;
      }
      setResult(data);
    } catch {
      setErrorMsg('Network error while updating booking status.');
    } finally {
      setProcessing(false);
    }
  };

  const booking = result?.booking || preview?.booking;
  const intendedIsConfirm = preview?.intendedAction === 'Confirmed';

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100">
      <header className="border-b border-white/[0.08] bg-[#0d0d10]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </a>

          <span className="text-xs font-semibold text-zinc-200">{PROFILE.name} · Scheduler</span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-2xl border border-white/[0.1] bg-[#121216] p-6 sm:p-8">
          {loading ? (
            <div className="flex items-center gap-3 py-8 text-sm text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>Verifying secure action link...</span>
            </div>
          ) : errorMsg && !booking ? (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/admin');
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-100 hover:bg-zinc-800"
              >
                Open Admin Dashboard
              </a>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Meeting Request Action
                </p>
                <h1 className="mt-1 text-2xl font-bold text-zinc-50">
                  {result
                    ? `Booking ${result.decision}`
                    : intendedIsConfirm
                      ? 'Confirm Meeting Request'
                      : 'Reject Meeting Request'}
                </h1>
              </div>

              {booking && (
                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-4 text-xs sm:text-sm">
                  <p>
                    <span className="text-zinc-400">Reference:</span>{' '}
                    <span className="font-mono font-semibold text-zinc-100">{booking.reference_code}</span>
                  </p>
                  <p>
                    <span className="text-zinc-400">Visitor:</span>{' '}
                    <span className="font-medium text-zinc-100">{booking.visitor_name}</span> ({booking.visitor_email})
                  </p>
                  <p>
                    <span className="text-zinc-400">Purpose:</span>{' '}
                    <span className="text-zinc-200">{booking.meeting_purpose}</span>
                  </p>
                  <p>
                    <span className="text-zinc-400">Schedule:</span>{' '}
                    <span className="text-zinc-100">
                      {booking.meeting_date} · {booking.meeting_time} (IST)
                    </span>
                  </p>
                  <p>
                    <span className="text-zinc-400">Current Status:</span>{' '}
                    <span className="font-semibold text-zinc-100">{booking.booking_status}</span>
                  </p>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {result ? (
                <div className="space-y-4">
                  <div
                    className={`flex items-start gap-3 rounded-xl border p-4 text-xs sm:text-sm ${
                      result.decision === 'Confirmed'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
                        : 'border-zinc-700 bg-zinc-900 text-zinc-200'
                    }`}
                  >
                    {result.decision === 'Confirmed' ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-zinc-400" aria-hidden="true" />
                    )}
                    <span>{result.message}</span>
                  </div>

                  {result.gcalUrl && (
                    <a
                      href={result.gcalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-white"
                    >
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      <span>Add to Google Calendar</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : preview?.canProcess ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleExecuteAction}
                    className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
                      intendedIsConfirm
                        ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                        : 'bg-rose-500 text-white hover:bg-rose-400'
                    }`}
                  >
                    {processing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Updating...</span>
                      </>
                    ) : intendedIsConfirm ? (
                      <span>Confirm This Meeting</span>
                    ) : (
                      <span>Reject This Meeting</span>
                    )}
                  </button>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  This request has already been processed ({booking?.booking_status}). No further action is required.
                </p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
