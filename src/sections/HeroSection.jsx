import { ArrowRight, Calendar, Download, Eye, Github, Mail, MapPin, User } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { navigate } from '../lib/router';

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative border-b border-white/[0.07] bg-[#09090b] pt-14 pb-20 md:pt-24 md:pb-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column */}
          <div className="animate-fade-up lg:col-span-7">
            {/* Location & Availability Pill */}
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              <span>Open to Analytics &amp; Development Opportunities</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              {PROFILE.headline}
            </h1>

            <p className="mt-4 text-lg font-medium text-zinc-300 sm:text-xl">
              {PROFILE.role}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              {PROFILE.intro}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="/book"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/book');
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-all duration-150 hover:bg-white hover:shadow-[0_0_24px_rgba(255,255,255,0.14)] active:scale-[0.98]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Schedule a Meeting</span>
              </a>

              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.14] bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-100 transition-all duration-150 hover:border-white/[0.28] hover:bg-zinc-800"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4 text-zinc-300" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.cvPath}
                download={PROFILE.cvDownloadName}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-zinc-900/70 px-4 py-2.5 text-sm font-medium text-zinc-200 transition-all duration-150 hover:border-white/[0.24] hover:bg-zinc-800"
              >
                <Download className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                <span>Download My CV</span>
              </a>

              <a
                href={PROFILE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-transparent px-4 py-2.5 text-sm font-medium text-zinc-300 transition-colors duration-150 hover:border-white/[0.2] hover:bg-white/[0.04] hover:text-white"
              >
                <Eye className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                <span>View My CV</span>
              </a>
            </div>

            {/* Social & Location Row */}
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/[0.07] pt-6 text-sm text-zinc-400">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>

              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-zinc-900/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.2] hover:text-white"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{PROFILE.email}</span>
              </a>

              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                <span>{PROFILE.location}</span>
              </span>
            </div>
          </div>

          {/* Right Column — Clean Portrait Placeholder */}
          <div className="animate-fade-up flex justify-center lg:col-span-5 lg:justify-end">
            <div className="group relative w-full max-w-[320px]">
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#121216] p-3 shadow-2xl transition-colors duration-200 group-hover:border-white/[0.18]">
                <div className="relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/[0.14] bg-[#0c0c0f]">
                  {/* Subtle architectural grid lines */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                    }}
                  />

                  <div className="relative z-10 flex flex-col items-center px-6 text-center">
                    <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-white/[0.14] bg-zinc-900 text-zinc-300 transition-transform duration-300 group-hover:scale-105">
                      <User className="h-9 w-9 text-zinc-400" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold tracking-tight text-zinc-200">
                      {PROFILE.name}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Portrait Placeholder
                    </p>
                    <span className="mt-3 rounded-full border border-white/[0.08] bg-zinc-900/90 px-3 py-1 text-[11px] text-zinc-400">
                      Upload photo to <code className="text-zinc-300">src/assets/</code>
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.06] bg-zinc-900/80 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-zinc-200">BIT Mesra, Jaipur</span>
                  <span className="text-zinc-400">CSE · 2028</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
