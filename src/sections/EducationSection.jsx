import { Award, Download, Eye, FileText, GraduationCap, Languages, Trophy } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import { CERTIFICATIONS, EDUCATION, LANGUAGES, LEADERSHIP, PROFILE } from '../data/portfolioData';

export default function EducationSection() {
  return (
    <section
      id="education"
      className="border-b border-white/[0.07] bg-[#0d0d10] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Education &amp; Credentials"
            title="Academic Background, Certifications &amp; Leadership"
            subtitle="Formal computer science education, verified industry learning programs, and campus leadership experience."
            icon={GraduationCap}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Education & Languages Column */}
          <div className="space-y-6 lg:col-span-6">
            <Reveal>
              <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 sm:p-7">
                <div className="mb-6 flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
                  <GraduationCap className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Education</span>
                </div>

                <div className="space-y-5 border-l border-white/[0.12] pl-5">
                  {EDUCATION.map((edu) => (
                    <div key={edu.degree} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full border border-zinc-200 bg-[#121216]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-zinc-100">
                          {edu.degree}
                        </h3>
                        <span className="rounded border border-white/[0.08] bg-[#0b0b0e] px-2 py-0.5 text-[11px] text-zinc-400">
                          {edu.period}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{edu.institution}</p>
                      <p className="mt-1.5 text-xs font-medium text-zinc-300">
                        {edu.score}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 sm:p-7">
                <div className="mb-4 flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
                  <Languages className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Languages</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {LANGUAGES.map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0b0b0e] px-3.5 py-2 text-xs font-medium text-zinc-200"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-zinc-400"
                      />
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>

          {/* Certifications & Leadership Column */}
          <div className="space-y-6 lg:col-span-6">
            <Reveal delay={70}>
              <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 sm:p-7">
                <div className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
                  <Award className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Certifications</span>
                </div>
                <ul className="space-y-3.5">
                  {CERTIFICATIONS.map((cert) => (
                    <li
                      key={cert.title}
                      className="rounded-xl border border-white/[0.06] bg-[#0b0b0e] px-4 py-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-medium text-zinc-100">{cert.title}</p>
                        {cert.date && (
                          <span className="shrink-0 rounded border border-white/[0.08] bg-[#121216] px-2 py-0.5 text-[11px] text-zinc-400">
                            {cert.date}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400">{cert.issuer}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-6 sm:p-7">
                <div className="mb-5 flex items-center gap-2.5 text-sm font-semibold text-zinc-100">
                  <Trophy className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <span>Leadership &amp; Campus Involvement</span>
                </div>
                <ul className="space-y-3.5">
                  {LEADERSHIP.map((item) => (
                    <li
                      key={item.role}
                      className="rounded-xl border border-white/[0.06] bg-[#0b0b0e] px-4 py-3"
                    >
                      <p className="text-sm font-medium text-zinc-100">{item.role}</p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Phase 2: Dedicated CV View & Download Bar */}
        <Reveal delay={160} className="mt-8">
          <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/[0.09] bg-[#121216] p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-zinc-900 text-zinc-200">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-zinc-100">
                  Resume &amp; Curriculum Vitae (PDF)
                </h3>
                <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                  View the full original PDF document in a new tab or download <code className="text-zinc-300">Arayan_Bhardwaj_CV.pdf</code>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={PROFILE.cvPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/[0.24] hover:bg-zinc-800"
              >
                <Eye className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                <span>View My CV</span>
              </a>
              <a
                href={PROFILE.cvPath}
                download={PROFILE.cvDownloadName}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download My CV</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
