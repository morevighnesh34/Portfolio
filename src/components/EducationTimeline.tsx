import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Award, GraduationCap, ArrowRight } from 'lucide-react';
import { EDUCATION, STACK_MATRIX } from '../data/profile';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

export function EducationTimeline() {
  // Default focus on active MCA (last stop)
  const [selectedIdx, setSelectedIdx] = useState(EDUCATION.length - 1);
  const selected = EDUCATION[selectedIdx];
  const progressPct = (selectedIdx / Math.max(1, EDUCATION.length - 1)) * 100;

  return (
    <section
      id="timeline"
      className="border-b border-[var(--line)] bg-[var(--bg)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              [ 03 ] // EDUCATION &amp; TECHNICAL STACK
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              Academic{' '}
              <span className="font-serif-accent font-normal italic text-[var(--ink-secondary)]">
                foundation.
              </span>
            </h2>
          </div>
          <p className="max-w-[46ch] font-mono-tech text-xs leading-relaxed text-[var(--ink-muted)]">
            Interactive education route from 2021 to 2028 — click any milestone node along the path
            to inspect details.
          </p>
        </motion.div>

        {/* Interactive Horizontal Education Path Schematic */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.38 }}
          className="mb-6"
        >
          <DraftingCell
            crosshairs
            label="EDUCATION_PATH // 2021 ──► 2028"
            labelRight={`${selectedIdx + 1} / ${EDUCATION.length} SELECTED`}
            className="bg-[var(--bg-elev)]/40"
          >
            <div className="overflow-x-auto px-5 py-7 sm:px-8">
              <div className="relative min-w-[680px]">
                {/* Base Rail Track */}
                <div
                  className="absolute left-[10%] right-[10%] top-[22px] h-[2px] bg-[var(--line-strong)]"
                  aria-hidden="true"
                />
                {/* Animated Progress Fill Rail */}
                <motion.div
                  className="absolute left-[10%] top-[22px] h-[2px] bg-[var(--accent)]"
                  animate={{ width: `${progressPct * 0.8}%` }}
                  transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                  aria-hidden="true"
                />

                {/* 5 Interactive Stops */}
                <div className="relative z-10 grid grid-cols-5 gap-2">
                  {EDUCATION.map((step, idx) => {
                    const active = idx === selectedIdx;
                    const reached = idx <= selectedIdx;
                    const isMilestone = step.status === 'MILESTONE';
                    const isCurrent = step.status === 'ACTIVE';
                    return (
                      <button
                        key={step.code}
                        type="button"
                        onClick={() => {
                          playTick('switch');
                          setSelectedIdx(idx);
                        }}
                        className="group flex flex-col items-center text-center focus:outline-none cursor-pointer"
                        aria-current={active ? 'step' : undefined}
                      >
                        <div
                          className={`relative flex h-11 w-11 items-center justify-center border-2 bg-[var(--bg)] font-mono-tech text-[11px] font-bold transition-all ${
                            active
                              ? 'scale-110 border-[var(--accent)] text-[var(--accent)]'
                              : reached
                                ? 'border-[var(--ok)] text-[var(--ok)]'
                                : 'border-[var(--line-strong)] text-[var(--ink-muted)] group-hover:border-[var(--ink)]'
                          } ${isMilestone ? 'rotate-45' : 'rounded-full'}`}
                        >
                          <span className={isMilestone ? '-rotate-45' : ''}>
                            {isMilestone ? '★' : String(idx + 1).padStart(2, '0')}
                          </span>
                          {isCurrent && (
                            <span
                              className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[var(--accent)] animate-signal"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <span
                          className={`mt-3 font-mono-tech text-[10px] uppercase tracking-[0.12em] ${
                            active ? 'text-[var(--accent)] font-semibold' : 'text-[var(--ink-faint)]'
                          }`}
                        >
                          {step.period}
                        </span>
                        <span
                          className={`mt-1 font-display text-sm font-semibold ${
                            active ? 'text-[var(--ink)]' : 'text-[var(--ink-secondary)]'
                          }`}
                        >
                          {step.shortTitle}
                        </span>
                        <span className="mt-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)]">
                          {step.shortStop}
                        </span>
                        {idx < EDUCATION.length - 1 && (
                          <ArrowRight
                            className="sr-only"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </DraftingCell>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Selected Detail Card + Compact Full List */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.code}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
              >
                <DraftingCell
                  label={`${selected.code} // ${selected.period}`}
                  labelRight={selected.status}
                  className="bg-[var(--bg-elev)]/60"
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <div className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--accent)]">
                          {selected.status === 'MILESTONE' ? (
                            <Award className="h-3.5 w-3.5" />
                          ) : (
                            <GraduationCap className="h-3.5 w-3.5" />
                          )}
                          <span>{selected.yearNote}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-2xl font-bold text-[var(--ink)]">
                          {selected.degree}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                          {selected.institution}
                        </p>
                        <p className="mt-1 flex items-center gap-1 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                          <MapPin className="h-3 w-3 text-[var(--accent)]" />
                          {selected.campus}
                        </p>
                      </div>

                      <div className="shrink-0 border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-left font-mono-tech sm:text-right">
                        <span className="block text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                          {selected.metricLabel}
                        </span>
                        <span
                          className={`mt-0.5 block text-sm font-bold ${
                            selected.metricLabel === 'CGPA' || selected.metricLabel === 'SCORE'
                              ? 'text-[var(--ok)]'
                              : 'text-[var(--accent)]'
                          }`}
                        >
                          {selected.metricValue}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {selected.details.map((d) => (
                        <li key={d} className="flex gap-2">
                          <span className="font-mono-tech text-[var(--accent)]">├</span>
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </DraftingCell>
              </motion.div>
            </AnimatePresence>

            {/* Full Compact Vertical Step Index */}
            <div className="border border-[var(--line)] bg-[var(--bg)]">
              <div className="border-b border-[var(--line)] px-4 py-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                FULL JOURNEY SUMMARY (2021 — 2028)
              </div>
              <div className="divide-y divide-[var(--line)]">
                {EDUCATION.map((step, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <button
                      key={step.code}
                      type="button"
                      onClick={() => {
                        playTick('tap');
                        setSelectedIdx(idx);
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-mono-tech text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elev)]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={`h-2 w-2 shrink-0 ${
                            step.status === 'ACTIVE'
                              ? 'bg-[var(--accent)]'
                              : step.status === 'MILESTONE'
                                ? 'bg-[var(--warn)]'
                                : 'bg-[var(--ok)]'
                          }`}
                        />
                        <span className="w-[82px] shrink-0 text-[10px] text-[var(--ink-faint)]">
                          {step.period}
                        </span>
                        <span className="truncate font-medium text-[var(--ink)]">
                          {step.shortTitle} · {step.institution}
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] text-[var(--accent)]">
                        {step.shortStop}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Stack Matrix */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.38, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <DraftingCell
              crosshairs
              label="CAPABILITY_MATRIX // VERIFIED STACK"
              labelRight="NO FAKE %"
              className="h-full bg-[var(--bg)]"
            >
              <div className="divide-y divide-[var(--line)]">
                {STACK_MATRIX.map((group) => (
                  <div key={group.domain} className="p-4 sm:p-5">
                    <p className="mb-2.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                      {group.domain}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-secondary)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </DraftingCell>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
