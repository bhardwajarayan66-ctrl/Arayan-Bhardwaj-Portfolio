import { Download, Eye, GraduationCap, MapPin, UserCheck } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { ABOUT_FOCUS_AREAS, ABOUT_PARAGRAPHS, PROFILE } from '../data/portfolioData';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-white/[0.07] bg-[#0d0d10] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="About Me"
            title="Bridging Data, Code, and Business Decisions"
            subtitle="Computer Science Engineering undergraduate focused on analytics, interactive visualization, and applied technology."
            icon={UserCheck}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Bio + Academic Context */}
          <Reveal className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-white/[0.08] bg-[#131317] p-6 sm:p-8">
              <div className="space-y-4 text-base leading-relaxed text-zinc-300">
                {ABOUT_PARAGRAPHS.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-6 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <GraduationCap className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                    <span>Education</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-zinc-100">
                    B.Tech Computer Science Engineering
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    BIT Mesra, Jaipur Campus · Expected May 2028
                  </p>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    <MapPin className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                    <span>Based In</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-zinc-100">
                    {PROFILE.fullLocation}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Available for remote &amp; on-site opportunities
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-6">
                <a
                  href={PROFILE.cvPath}
                  download={PROFILE.cvDownloadName}
                  className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download My CV</span>
                </a>
                <a
                  href={PROFILE.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/[0.24] hover:bg-zinc-800"
                >
                  <Eye className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  <span>View My CV</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Right Focus Areas */}
          <Reveal delay={90} className="space-y-4 lg:col-span-5">
            {ABOUT_FOCUS_AREAS.map((item) => (
              <div
                key={item.index}
                className="group rounded-xl border border-white/[0.08] bg-[#131317] p-5 transition-all duration-200 hover:border-white/[0.16] hover:bg-[#16161b]"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.1] bg-zinc-900 text-xs font-semibold text-zinc-300 transition-colors group-hover:border-white/[0.2] group-hover:text-white">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-100">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
