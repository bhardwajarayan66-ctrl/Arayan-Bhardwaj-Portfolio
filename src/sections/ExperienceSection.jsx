import { Briefcase, Calendar, Sparkles } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { EXPERIENCES, VIRTUAL_EXPERIENCES } from '../data/portfolioData';

function ExperienceTimeline({ items, delayOffset = 0 }) {
  return (
    <div className="space-y-6 border-l border-white/[0.12] pl-6 sm:ml-2 sm:pl-8">
      {items.map((exp, idx) => (
        <Reveal key={`${exp.role}-${exp.organization}`} delay={delayOffset + idx * 80}>
          <article className="group relative rounded-2xl border border-white/[0.08] bg-[#121216] p-6 transition-all duration-200 hover:border-white/[0.16] hover:bg-[#15151a] sm:p-7">
            {/* Timeline node */}
            <span
              aria-hidden="true"
              className="absolute top-7 -left-[31px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-zinc-200 bg-[#09090b] transition-transform duration-200 group-hover:scale-125 sm:-left-[39px]"
            />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-lg font-semibold text-zinc-100">
                    {exp.role}
                  </h3>
                  <span className="rounded-full border border-white/[0.1] bg-zinc-900 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                    {exp.type}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-zinc-300">
                  {exp.organization}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0b0b0e] px-3 py-1 text-xs text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>{exp.period}</span>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 border-t border-white/[0.06] pt-4 text-sm text-zinc-400">
              {exp.highlights.map((point, pIdx) => (
                <li key={pIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-500"
                  />
                  <span className="leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      className="border-b border-white/[0.07] bg-[#09090b] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Experience"
            title="Practical Roles &amp; Virtual Simulations"
            subtitle="Hands-on experience in campaign copywriting, scriptwriting, audience analysis, and industry data analytics simulations."
            icon={Briefcase}
          />
        </Reveal>

        <div className="mt-12">
          <ExperienceTimeline items={EXPERIENCES} />
        </div>

        <Reveal delay={160} className="mt-14">
          <div className="mb-6 flex items-center gap-2.5 text-sm font-semibold tracking-tight text-zinc-200">
            <Sparkles className="h-4 w-4 text-zinc-400" aria-hidden="true" />
            <span>Virtual Experience</span>
          </div>
          <ExperienceTimeline items={VIRTUAL_EXPERIENCES} delayOffset={180} />
        </Reveal>
      </div>
    </section>
  );
}
