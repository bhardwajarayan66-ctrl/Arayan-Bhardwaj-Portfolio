import { ArrowUpRight, CheckCircle2, FolderGit2, Github } from 'lucide-react';
import SectionHeader from '../components/SectionHeader';
import Reveal from '../components/Reveal';
import ProjectIllustration from '../components/ProjectIllustration';
import { PROJECTS } from '../data/portfolioData';

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      className="border-b border-white/[0.07] bg-[#0d0d10] py-20 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeader
            eyebrow="Projects"
            title="Selected Analytics &amp; Engineering Work"
            subtitle="Full-stack dashboards, financial indicator simulators, and applied computer vision research."
            icon={FolderGit2}
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PROJECTS.map((project, idx) => {
            const isPlanning = project.status !== 'Completed';
            return (
              <Reveal key={project.id} delay={idx * 80} className="flex">
                <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121216] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-[#15151a]">
                  {/* Top Meta Bar */}
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#16161b] px-5 py-3.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {project.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        isPlanning
                          ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300'
                          : 'border border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Illustration */}
                  <ProjectIllustration type={project.illustration} />

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-lg font-bold tracking-tight text-zinc-100">
                      {project.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                      {project.description}
                    </p>

                    {/* Key Features */}
                    <ul className="mt-5 space-y-1.5 border-t border-white/[0.06] pt-4 text-xs text-zinc-300">
                      {project.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Technology Tags */}
                    <div className="mt-5 flex flex-wrap gap-1.5 pt-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.08] bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0f0f13] px-6 py-4">
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:border-white/[0.25] hover:bg-zinc-800"
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{project.hasDedicatedRepo ? 'View GitHub' : 'GitHub Profile'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    </a>

                    {isPlanning && (
                      <span className="text-[11px] font-medium text-amber-300/90">
                        Research &amp; Planning
                      </span>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
