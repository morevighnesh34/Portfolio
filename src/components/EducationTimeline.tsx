import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { EDUCATION, STACK_MATRIX } from '../data/profile';
import { DraftingCell } from './AsciiFrame';

export function EducationTimeline() {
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
              [ 03 ] // ACADEMIC ROUTE &amp; TECHNICAL STACK
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              Vile Parle{' '}
              <span className="font-mono-tech text-2xl font-normal text-[var(--accent)] sm:text-4xl">
                ══►
              </span>{' '}
              Dadar.
            </h2>
          </div>
          <p className="max-w-[44ch] font-mono-tech text-xs leading-relaxed text-[var(--ink-muted)]">
            Two stops on the Mumbai Western Line — grounded in computer science fundamentals and
            applied engineering projects.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Mumbai Route Timeline */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative space-y-4 pl-7 sm:pl-9">
              {/* Vertical rail line */}
              <div
                className="absolute bottom-6 left-[9px] top-6 w-[2px] bg-[var(--line-strong)] sm:left-[11px]"
                aria-hidden="true"
              />

              {EDUCATION.map((edu, idx) => (
                <motion.div
                  key={edu.code}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.38, delay: idx * 0.08 }}
                  className="relative"
                >
                  {/* Station node dot */}
                  <span
                    className={`absolute -left-[25px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 bg-[var(--bg)] sm:-left-[30px] ${
                      edu.status === 'ACTIVE'
                        ? 'border-[var(--accent)]'
                        : 'border-[var(--ok)]'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        edu.status === 'ACTIVE' ? 'bg-[var(--accent)] animate-signal' : 'bg-[var(--ok)]'
                      }`}
                    />
                  </span>

                  <DraftingCell
                    label={`${edu.code} // ${edu.period}`}
                    labelRight={edu.status}
                    className="bg-[var(--bg-elev)]/50"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                            {edu.degree}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-[var(--ink-secondary)]">
                            {edu.institution}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-2 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-[var(--accent)]" />
                              {edu.campus}
                            </span>
                            <span className="text-[var(--ink-faint)]">·</span>
                            <span>{edu.yearNote}</span>
                          </p>
                        </div>

                        <div className="shrink-0 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2 text-left font-mono-tech sm:text-right">
                          <span className="block text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                            {edu.metricLabel}
                          </span>
                          <span
                            className={`mt-0.5 block text-sm font-bold ${
                              edu.metricLabel === 'CGPA' ? 'text-[var(--ok)]' : 'text-[var(--accent)]'
                            }`}
                          >
                            {edu.metricValue}
                          </span>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-2 border-t border-[var(--line)] pt-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {edu.details.map((d) => (
                          <li key={d} className="flex gap-2">
                            <span className="font-mono-tech text-[var(--accent)]">├</span>
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </DraftingCell>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Stack Matrix (Zero fake skill percentages!) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.38, delay: 0.1 }}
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
