import { useState } from 'react';
import { motion } from 'framer-motion';
import snapshot from '../data/live-snapshot.json';
import { AGGREGATE_LANGUAGES, GITHUB_STATS } from '../data/profile';
import { playTick } from '../utils/sound';

const formatKB = (bytes: number) => {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
  return `${(bytes / 1_000).toFixed(1)} KB`;
};

export function LanguageStrip() {
  const languages =
    snapshot.aggregateLanguages?.length > 0 ? snapshot.aggregateLanguages : AGGREGATE_LANGUAGES;
  const contrib = snapshot.contributions?.recentDays?.length
    ? snapshot.contributions
    : {
        total: GITHUB_STATS.totalContributions,
        commits: GITHUB_STATS.commits,
        prs: GITHUB_STATS.pullRequests,
        activeDays: GITHUB_STATS.activeDays,
        recentDays: GITHUB_STATS.recentDays,
      };
  const repoCount = snapshot.repos?.length || GITHUB_STATS.shippedProjects;

  const totalBytes = languages.reduce((sum, l) => sum + l.bytes, 0);
  const [hoveredLang, setHoveredLang] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);

  const maxDayCount = Math.max(1, ...contrib.recentDays.map((d) => d.count));

  return (
    <section className="border-b border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-[var(--line)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Real Byte Distribution across public GitHub repos */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="px-4 py-6 sm:px-6 lg:col-span-7 lg:px-8"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            <span>SOURCE FOOTPRINT // {repoCount} PUBLIC REPOS</span>
            <span className="text-[var(--ink)]">TOTAL {formatKB(totalBytes)}</span>
          </div>

          {/* Stacked architectural bar */}
          <div className="flex h-4 w-full overflow-hidden border border-[var(--line-strong)] bg-[var(--bg-elev)]">
            {languages.map((lang) => {
              const pct = (lang.bytes / totalBytes) * 100;
              const isDim = hoveredLang !== null && hoveredLang !== lang.name;
              return (
                <button
                  key={lang.name}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredLang(lang.name);
                    playTick('tap');
                  }}
                  onMouseLeave={() => setHoveredLang(null)}
                  style={{ width: `${Math.max(pct, 1.2)}%`, backgroundColor: lang.color }}
                  className={`h-full transition-opacity duration-150 cursor-pointer ${
                    isDim ? 'opacity-25' : 'opacity-90 hover:opacity-100'
                  }`}
                  title={`${lang.name}: ${pct.toFixed(1)}% (${formatKB(lang.bytes)})`}
                  aria-label={`${lang.name} ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 font-mono-tech text-[11px]">
            {languages.map((lang) => {
              const pct = ((lang.bytes / totalBytes) * 100).toFixed(1);
              const active = hoveredLang === lang.name;
              return (
                <button
                  key={lang.name}
                  type="button"
                  onMouseEnter={() => setHoveredLang(lang.name)}
                  onMouseLeave={() => setHoveredLang(null)}
                  className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span
                    className="inline-block h-2 w-2 shrink-0"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span>{lang.name}</span>
                  <span className="text-[var(--ink-faint)]">{pct}%</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Real Active GitHub Commit Pulse */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="px-4 py-6 sm:px-6 lg:col-span-5 lg:px-8"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
            <span>GITHUB COMMIT CADENCE</span>
            <span className="text-[var(--ok)]">
              {hoveredDay
                ? `${hoveredDay.date}: ${hoveredDay.count}`
                : `${contrib.total} TOTAL · ${contrib.activeDays} ACTIVE DAYS`}
            </span>
          </div>

          <div className="flex h-12 items-end gap-[3px] border border-[var(--line)] bg-[var(--bg-elev)] p-2">
            {contrib.recentDays.map((day) => {
              const hPct = Math.max(14, (day.count / maxDayCount) * 100);
              const isSelected = hoveredDay?.date === day.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredDay(day);
                    playTick('tap');
                  }}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="group flex h-full flex-1 items-end cursor-pointer"
                  aria-label={`${day.date}: ${day.count} contributions`}
                >
                  <span
                    style={{ height: `${hPct}%` }}
                    className={`w-full transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[var(--accent)]'
                        : day.count >= 12
                          ? 'bg-[var(--ok)]'
                          : 'bg-[var(--ink-faint)] group-hover:bg-[var(--accent)]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between font-mono-tech text-[10px] text-[var(--ink-faint)]">
            <span>{contrib.recentDays[0]?.date ?? '2025-12-28'}</span>
            <span>{contrib.commits} commits · {contrib.prs} PR · auto-synced</span>
            <span>{contrib.recentDays[contrib.recentDays.length - 1]?.date ?? '2026-12-27'}</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
