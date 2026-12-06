import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import BookingScheduler from '../components/BookingScheduler';
import ShareBookingLinkBar from '../components/ShareBookingLinkBar';
import Footer from '../components/Footer';
import { PROFILE } from '../data/portfolioData';
import { navigate } from '../lib/router';

export default function BookPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </a>

          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-xs font-bold text-zinc-950">
              {PROFILE.initials}.
            </span>
            <span className="text-sm font-semibold text-zinc-100">{PROFILE.name}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Public Meeting Scheduler · No Account Required</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            Schedule a Meeting with {PROFILE.name}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Interested in discussing data analytics opportunities, collaborations, or projects? Pick an open 30-minute IST slot below to send a meeting request.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 text-xs text-zinc-500">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{PROFILE.fullLocation} · Asia/Kolkata (IST)</span>
          </div>
        </div>

        <div className="mb-6">
          <ShareBookingLinkBar />
        </div>

        <BookingScheduler />
      </main>

      <Footer />
    </div>
  );
}
