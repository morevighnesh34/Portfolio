import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Star, Globe } from 'lucide-react';
import { GithubMark } from './BrandIcons';
import { PROJECTS, type ProjectId } from '../data/profile';
import type { LiveRepo } from '../hooks/useGitHubSync';
import { DraftingCell } from './AsciiFrame';
import { HandSignSim } from './simulators/HandSignSim';
import { ReelPilotSim } from './simulators/ReelPilotSim';
import { RateLimiterSim } from './simulators/RateLimiterSim';
import { QueryBeeSim } from './simulators/QueryBeeSim';
import { CpuSchedulerSim } from './simulators/CpuSchedulerSim';
import { playTick } from '../utils/sound';

interface ProjectDossiersProps {
  selectedId: ProjectId;
  onSelect: (id: ProjectId) => void;
  liveRepos: LiveRepo[];
}

const formatKB = (bytes: number) =>
  bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(2)} MB` : `${(bytes / 1_000).toFixed(1)} KB`;

export function ProjectDossiers({ selectedId, onSelect, liveRepos }: ProjectDossiersProps) {
  const featuredNames = new Set(PROJECTS.map((p) => p.repoUrl.split('/').pop()?.toLowerCase()));
  const liveByName = new Map(liveRepos.map((r) => [r.name.toLowerCase(), r]));
  const extraRepos = liveRepos.filter((r) => !featuredNames.has(r.name.toLowerCase()));

  const baseActive = PROJECTS.find((p) => p.id === selectedId) ?? PROJECTS[0];
  const liveMatch = liveByName.get(baseActive.repoUrl.split('/').pop()?.toLowerCase() ?? '');
  const active = liveMatch
    ? {
        ...baseActive,
        stars: liveMatch.stars,
        liveUrl: liveMatch.homepage || baseActive.liveUrl,
        languages: liveMatch.languages.length ? liveMatch.languages : baseActive.languages,
      }
    : baseActive;
  const activeLangTotal = active.languages.reduce((acc, l) => acc + l.bytes, 0);

  return (
    <section
      id="systems"
      className="border-b border-[var(--line)] bg-[var(--bg)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              [ 01 ] // SELECTED SYSTEMS &amp; INTERACTIVE SCHEMATICS
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              Shipped work,{' '}
              <span className="font-serif-accent font-normal italic text-[var(--ink-secondary)]">
                inspectable live.
              </span>
            </h2>
          </div>
          <p className="max-w-[44ch] font-mono-tech text-xs leading-relaxed text-[var(--ink-muted)]">
            Every module below pulls directly from public GitHub repositories with a working
            console simulation of its core engineering mechanism.
          </p>
        </motion.div>

        {/* Industrial Rack Selector + Active Dossier */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail: Rack Directory */}
          <div className="flex flex-col border border-[var(--line)] bg-[var(--bg-elev)]/40 lg:col-span-4">
            <div className="border-b border-[var(--line)] px-4 py-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
              INDEX: /github/morevighnesh34/
            </div>

            <div className="divide-y divide-[var(--line)]" role="tablist" aria-label="Projects">
              {PROJECTS.map((project) => {
                const isActive = project.id === active.id;
                const liveStars =
                  liveByName.get(project.repoUrl.split('/').pop()?.toLowerCase() ?? '')?.stars ??
                  project.stars;
                return (
                  <button
                    key={project.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      playTick('switch');
                      onSelect(project.id);
                    }}
                    className={`relative w-full p-4 text-left transition-colors cursor-pointer sm:p-5 ${
                      isActive
                        ? 'bg-[var(--bg-panel)]'
                        : 'hover:bg-[var(--bg-hover)]/60'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="project-rack-indicator"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-y-0 left-0 w-[3px] bg-[var(--accent)]"
                      />
                    )}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                          {project.index} // {project.codeName}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-semibold text-[var(--ink)]">
                          {project.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                          {project.tagline}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono-tech text-[10px] text-[var(--ink-faint)]">
                        {project.year}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--ink-faint)]">
                      <span>{project.primaryLang}</span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-[var(--warn)]" />
                        {liveStars}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Viewport: Expanded Engineering Dossier + Live Simulator */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <DraftingCell
                  crosshairs
                  label={`${active.index} // ${active.category}`}
                  labelRight={`REPO: ${active.title}`}
                  className="bg-[var(--bg)]"
                >
                  <div className="space-y-6 p-5 sm:p-7">
                    {/* Title + links */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-start">
                      <div>
                        <h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--ink)] sm:text-3xl">
                          {active.title}
                        </h3>
                        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {active.summary}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap gap-2">
                        <a
                          href={active.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => playTick('tap')}
                          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <GithubMark className="h-3.5 w-3.5" />
                          <span>SOURCE</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                        {active.liveUrl && (
                          <a
                            href={active.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => playTick('tap')}
                            className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-white transition-opacity hover:opacity-90"
                          >
                            <Globe className="h-3.5 w-3.5" />
                            <span>LIVE</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Interactive Console Simulation */}
                    <div>
                      {active.id === 'handsign' && <HandSignSim />}
                      {active.id === 'reelpilot' && <ReelPilotSim />}
                      {active.id === 'ratelimiter' && <RateLimiterSim />}
                      {active.id === 'querybee' && <QueryBeeSim />}
                      {active.id === 'cpuscheduler' && <CpuSchedulerSim />}
                    </div>

                    {/* Spec Grid */}
                    <div className="grid grid-cols-1 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
                      {active.specs.map((spec) => (
                        <div key={spec.label} className="bg-[var(--bg-elev)] p-3 font-mono-tech">
                          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                            {spec.label}
                          </span>
                          <p className="mt-1 text-xs text-[var(--ink)]">{spec.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Engineering Highlights + Repo Language Bar */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                      <div className="space-y-2 md:col-span-7">
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                          IMPLEMENTATION NOTES
                        </p>
                        <ul className="space-y-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
                          {active.highlights.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span className="font-mono-tech text-[var(--accent)]">└</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-3 md:col-span-5">
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                          STACK &amp; REPO BYTES
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {active.stack.map((tech) => (
                            <span
                              key={tech}
                              className="border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--ink-secondary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="pt-1">
                          <div className="flex h-2 w-full overflow-hidden border border-[var(--line)] bg-[var(--bg-elev)]">
                            {active.languages.map((l) => (
                              <span
                                key={l.name}
                                style={{
                                  width: `${Math.max((l.bytes / activeLangTotal) * 100, 1.5)}%`,
                                  backgroundColor: l.color,
                                }}
                                title={`${l.name}: ${formatKB(l.bytes)}`}
                              />
                            ))}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono-tech text-[10px] text-[var(--ink-muted)]">
                            {active.languages.map((l) => (
                              <span key={l.name} className="inline-flex items-center gap-1">
                                <span
                                  className="inline-block h-1.5 w-1.5"
                                  style={{ backgroundColor: l.color }}
                                />
                                {l.name}{' '}
                                <span className="text-[var(--ink-faint)]">
                                  {((l.bytes / activeLangTotal) * 100).toFixed(0)}%
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </DraftingCell>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Auto-discovered additional GitHub repositories */}
        {extraRepos.length > 0 && (
          <div className="mt-6 border border-[var(--line)] bg-[var(--bg-elev)]/40">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
              <span>AUTO-SYNCED FROM GITHUB // ADDITIONAL REPOS</span>
              <span className="text-[var(--ok)]">● LIVE DISCOVERY ({extraRepos.length})</span>
            </div>
            <div className="grid grid-cols-1 divide-y divide-[var(--line)] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
              {extraRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playTick('tap')}
                  className="group flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[var(--bg-panel)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                        {repo.name}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--ink-faint)] group-hover:text-[var(--accent)]" />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-muted)]">
                      {repo.description || 'Public GitHub repository — synced automatically.'}
                    </p>
                  </div>
                  <div className="flex items-center justify-between font-mono-tech text-[10px] text-[var(--ink-faint)]">
                    <span>{repo.primaryLang}</span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-[var(--warn)]" />
                      {repo.stars}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
