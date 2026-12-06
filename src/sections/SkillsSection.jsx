import { BarChart3, CheckCircle2, Code2, Cpu, LineChart, PenTool } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { SKILL_CATEGORIES } from '../data/portfolioData';

const CATEGORY_ICONS = {
  programming: Code2,
  analytics: LineChart,
  visualization: BarChart3,
  writing: PenTool,
};

export default function SkillsSection() {
  return (
    <section
      id="skills"
      className="border-b border-white/[0.07] bg-[#09090b] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Skills"
            title="Technical &amp; Analytical Capabilities"
            subtitle="Core programming languages, analytics workflows, visualization tools, and communication disciplines."
            icon={Cpu}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SKILL_CATEGORIES.map((category, idx) => {
            const Icon = CATEGORY_ICONS[category.id] || Code2;
            return (
              <Reveal key={category.id} delay={idx * 70} className="flex">
                <div className="flex w-full flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-6 transition-all duration-200 hover:border-white/[0.16] hover:bg-[#15151a]">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-zinc-900 text-zinc-200">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-semibold text-zinc-100">
                        {category.title}
                      </h3>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {category.description}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {category.skills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0b0b0e] px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.18]"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-zinc-500"
                          />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-[11px] text-zinc-500">
                    <span>{category.skills.length} tools &amp; methods</span>
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                      Active stack
                    </span>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
