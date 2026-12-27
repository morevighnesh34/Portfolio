import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, RefreshCw, Flame, Trophy, CheckCircle2 } from 'lucide-react';
import { LEETCODE_STATS, CODEFORCES_STATS, PROFILE } from '../data/profile';
import snapshot from '../data/live-snapshot.json';
import { DraftingCell } from './AsciiFrame';
import { AlgoLab } from './AlgoLab';
import { playTick } from '../utils/sound';

type TagFilter = 'all' | 'fundamental' | 'intermediate' | 'advanced';

export function DsaTelemetry() {
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [cfTagFilter, setCfTagFilter] = useState<string>('all');
  const [hoveredDay, setHoveredDay] = useState<{ date: string; count: number } | null>(null);
  const liveLc = snapshot.leetcode;
  const lcSolvedAll = liveLc?.all ?? LEETCODE_STATS.solved.all;
  const lcEasy = liveLc?.easy ?? LEETCODE_STATS.solved.easy;
  const lcEasySub = liveLc?.easySub ?? LEETCODE_STATS.solved.easySub;
  const lcMed = liveLc?.medium ?? LEETCODE_STATS.solved.medium;
  const lcMedSub = liveLc?.mediumSub ?? LEETCODE_STATS.solved.mediumSub;
  const lcHard = liveLc?.hard ?? LEETCODE_STATS.solved.hard;
  const lcHardSub = liveLc?.hardSub ?? LEETCODE_STATS.solved.hardSub;
  const lcSubs = liveLc?.acSubmissions ?? LEETCODE_STATS.solved.acSubmissions;
  const lcStreak = liveLc?.streak ?? LEETCODE_STATS.streak;
  const lcActiveDays = liveLc?.totalActiveDays ?? LEETCODE_STATS.totalActiveDays;
  const lcCalendar = liveLc?.calendar?.length ? liveLc.calendar : LEETCODE_STATS.calendar;
  const lcRecentAc = liveLc?.recentAc?.length ? liveLc.recentAc : LEETCODE_STATS.recentAc;

  const liveCf = snapshot.codeforces;
  const cfProblems = liveCf?.problems?.length ? liveCf.problems : CODEFORCES_STATS.problems;

  const [cfSyncState, setCfSyncState] = useState<{
    loading: boolean;
    status: string | null;
    accepted: number;
    total: number;
  }>({
    loading: false,
    status: null,
    accepted: liveCf?.accepted ?? CODEFORCES_STATS.accepted,
    total: liveCf?.totalSubmissions ?? CODEFORCES_STATS.totalSubmissions,
  });

  // Build continuous window covering the latest activity calendar range
  const heatmapDays = useMemo(() => {
    const map = new Map(lcCalendar.map((d) => [d.date, d.count]));
    const out: Array<{ date: string; count: number }> = [];
    const firstDate = lcCalendar[0]?.date ?? '2026-08-06';
    const lastDate = lcCalendar[lcCalendar.length - 1]?.date ?? '2026-10-09';
    const start = new Date(`${firstDate}T00:00:00Z`);
    const end = new Date(`${lastDate}T00:00:00Z`);
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const iso = d.toISOString().slice(0, 10);
      out.push({ date: iso, count: map.get(iso) ?? 0 });
    }
    return out;
  }, [lcCalendar]);

  const visibleTags = useMemo(() => {
    if (tagFilter === 'all') {
      return [
        ...LEETCODE_STATS.tags.fundamental,
        ...LEETCODE_STATS.tags.intermediate,
        ...LEETCODE_STATS.tags.advanced,
      ]
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
    }
    return [...LEETCODE_STATS.tags[tagFilter]].sort((a, b) => b.count - a.count);
  }, [tagFilter]);

  const maxTagCount = Math.max(1, ...visibleTags.map((t) => t.count));

  const cfTagCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of cfProblems) {
      for (const tag of p.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [cfProblems]);

  const filteredCfProblems = useMemo(() => {
    if (cfTagFilter === 'all') return cfProblems;
    return cfProblems.filter((p) => p.tags.includes(cfTagFilter));
  }, [cfTagFilter, cfProblems]);

  const syncCodeforces = async () => {
    playTick('switch');
    setCfSyncState((s) => ({ ...s, loading: true, status: 'Querying Codeforces API…' }));
    try {
      const res = await fetch(
        `https://codeforces.com/api/user.status?handle=${CODEFORCES_STATS.handle}&from=1&count=200`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        status: string;
        result: Array<{ verdict?: string; problem: { contestId: number; index: string } }>;
      };
      if (json.status !== 'OK') throw new Error('API non-OK');
      const uniqueOk = new Set<string>();
      for (const sub of json.result) {
        if (sub.verdict === 'OK') {
          uniqueOk.add(`${sub.problem.contestId}${sub.problem.index}`);
        }
      }
      playTick('confirm');
      setCfSyncState({
        loading: false,
        status: `Synced live (${uniqueOk.size} AC)`,
        accepted: uniqueOk.size,
        total: json.result.length,
      });
    } catch {
      playTick('alert');
      setCfSyncState((s) => ({
        ...s,
        loading: false,
        status: 'Offline/CORS — showing verified snapshot',
      }));
    }
  };

  const cellColor = (count: number) => {
    if (count === 0) return 'var(--bg-panel)';
    if (count <= 2) return 'rgba(56, 217, 117, 0.28)';
    if (count <= 5) return 'rgba(56, 217, 117, 0.52)';
    if (count <= 9) return 'rgba(56, 217, 117, 0.78)';
    return 'var(--ok)';
  };

  const acRate = ((cfSyncState.accepted / Math.max(1, cfSyncState.total)) * 100).toFixed(1);

  return (
    <section id="dsa" className="drafting-canvas border-b border-[var(--line)] py-16 sm:py-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="mb-10 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              [ 02 ] // DSA &amp; COMPETITIVE TELEMETRY
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              Algorithms in{' '}
              <span className="font-serif-accent font-normal italic text-[var(--ink-secondary)]">
                C++20, measured honestly.
              </span>
            </h2>
          </div>
          <p className="max-w-[46ch] font-mono-tech text-xs leading-relaxed text-[var(--ink-muted)]">
            Verified directly against LeetCode GraphQL ({LEETCODE_STATS.username}) and Codeforces
            REST API ({CODEFORCES_STATS.handle}) — snapshot dated {PROFILE.snapshotDate}.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LeetCode Console Dossier */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.38 }}
            className="lg:col-span-7"
          >
            <DraftingCell
              crosshairs
              label={`LEETCODE // ${LEETCODE_STATS.username}`}
              labelRight={`ALIAS: ${LEETCODE_STATS.displayName}`}
              className="h-full bg-[var(--bg)]"
            >
              <div className="space-y-6 p-5 sm:p-6">
                {/* Summary KPI row */}
                <div className="grid grid-cols-2 gap-px border border-[var(--line)] bg-[var(--line)] sm:grid-cols-4">
                  <div className="bg-[var(--bg-elev)] p-3.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                      SOLVED
                    </span>
                    <p className="mt-1 font-mono-tech text-2xl font-bold text-[var(--ink)]">
                      {lcSolvedAll}
                    </p>
                    <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      {lcSubs} AC subs
                    </span>
                  </div>

                  <div className="bg-[var(--bg-elev)] p-3.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                      STREAK
                    </span>
                    <p className="mt-1 flex items-center gap-1.5 font-mono-tech text-2xl font-bold text-[var(--accent)]">
                      <Flame className="h-4 w-4" />
                      {lcStreak}d
                    </p>
                    <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      {lcActiveDays} active days
                    </span>
                  </div>

                  <div className="bg-[var(--bg-elev)] p-3.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                      PRIMARY
                    </span>
                    <p className="mt-1 font-mono-tech text-2xl font-bold text-[var(--ink)]">
                      C++
                    </p>
                    <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      111 · Java 4 · JS 1
                    </span>
                  </div>

                  <div className="bg-[var(--bg-elev)] p-3.5">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                      BADGE
                    </span>
                    <p className="mt-1 flex items-center gap-1 font-mono-tech text-sm font-bold text-[var(--warn)]">
                      <Trophy className="h-3.5 w-3.5 shrink-0" />
                      50 DAYS
                    </p>
                    <span className="font-mono-tech text-[10px] text-[var(--ink-muted)]">
                      2026 Season
                    </span>
                  </div>
                </div>

                {/* Difficulty Split Bar */}
                <div className="space-y-2.5 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span>DIFFICULTY BREAKDOWN</span>
                    <a
                      href={PROFILE.socials.leetcode}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                    >
                      PROFILE <ArrowUpRight className="h-3 w-3" />
                    </a>
                  </div>

                  {[
                    { label: 'EASY', count: lcEasy, subs: lcEasySub, color: 'var(--ok)' },
                    { label: 'MEDIUM', count: lcMed, subs: lcMedSub, color: 'var(--warn)' },
                    { label: 'HARD', count: lcHard, subs: lcHardSub, color: 'var(--bad)' },
                  ].map((row) => {
                    const pct = (row.count / Math.max(1, lcSolvedAll)) * 100;
                    const blocks = Math.max(1, Math.round((pct / 100) * 24));
                    return (
                      <div key={row.label} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-3 text-[10px] font-semibold" style={{ color: row.color }}>
                          {row.label}
                        </span>
                        <span className="col-span-6 truncate text-[11px] tracking-tight" style={{ color: row.color }}>
                          {'█'.repeat(blocks)}
                          <span className="text-[var(--line-strong)]">{'░'.repeat(24 - blocks)}</span>
                        </span>
                        <span className="col-span-3 text-right text-[10px] text-[var(--ink)]">
                          {row.count} <span className="text-[var(--ink-faint)]">({pct.toFixed(0)}%)</span>
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Real 58-day Submission Calendar Heatmap */}
                <div className="space-y-2 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span>REAL ACTIVITY WINDOW (2026-08-06 → 10-09)</span>
                    <span className="text-[var(--ok)]">
                      {hoveredDay
                        ? `${hoveredDay.date}: ${hoveredDay.count} SUBS`
                        : 'PEAK: 16 SUBS (AUG 18)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1 pt-1">
                    {heatmapDays.map((day) => (
                      <button
                        key={day.date}
                        type="button"
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        onFocus={() => setHoveredDay(day)}
                        style={{ backgroundColor: cellColor(day.count) }}
                        className="aspect-square w-full border border-[var(--line)] transition-transform hover:scale-125 hover:border-[var(--accent)] cursor-pointer"
                        aria-label={`${day.date}: ${day.count} submissions`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[9px] text-[var(--ink-faint)]">
                    <span>58 / 65 active days in run</span>
                    <span className="flex items-center gap-1">
                      LESS
                      {[0, 1, 4, 7, 12].map((lvl) => (
                        <span
                          key={lvl}
                          className="inline-block h-2.5 w-2.5 border border-[var(--line)]"
                          style={{ backgroundColor: cellColor(lvl) }}
                        />
                      ))}
                      MORE
                    </span>
                  </div>
                </div>

                {/* Filterable Topic Bars */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                      TOPIC COVERAGE
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {(['all', 'fundamental', 'intermediate', 'advanced'] as TagFilter[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => {
                            playTick('switch');
                            setTagFilter(f);
                          }}
                          className={`border px-2 py-0.5 font-mono-tech text-[9px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                            tagFilter === f
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {visibleTags.map((tag) => {
                      const pct = (tag.count / maxTagCount) * 100;
                      return (
                        <div
                          key={tag.name}
                          className="flex items-center justify-between gap-3 border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-2 font-mono-tech text-[10px]"
                        >
                          <span className="truncate text-[var(--ink-secondary)]">{tag.name}</span>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="block h-1.5 w-16 bg-[var(--bg)]">
                              <span
                                className="block h-full bg-[var(--accent)]"
                                style={{ width: `${Math.max(8, pct)}%` }}
                              />
                            </span>
                            <span className="w-5 text-right font-semibold text-[var(--ink)]">
                              {tag.count}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Accepted Submissions */}
                <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-3 font-mono-tech text-[10px]">
                  <div className="mb-2 border-b border-[var(--line)] pb-1 text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                    RECENT ACCEPTED SUBMISSIONS
                  </div>
                  <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {lcRecentAc.slice(0, 6).map((ac) => (
                      <a
                        key={ac.slug}
                        href={`https://leetcode.com/problems/${ac.slug}/`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 px-1.5 py-1 text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--ink)]"
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--ok)]" />
                          <span className="truncate">{ac.title}</span>
                        </span>
                        <span className="shrink-0 text-[9px] text-[var(--ink-faint)]">
                          {ac.date.slice(5)}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </DraftingCell>
          </motion.div>

          {/* Codeforces Console Dossier */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.38, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <DraftingCell
              crosshairs
              label={`CODEFORCES // ${CODEFORCES_STATS.handle}`}
              labelRight={CODEFORCES_STATS.compiler.split(' ')[0]}
              className="flex h-full flex-col bg-[var(--bg)]"
            >
              <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
                {/* Summary KPIs + Live Sync */}
                <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono-tech text-3xl font-bold text-[var(--ink)]">
                        {cfSyncState.accepted}
                      </span>
                      <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
                        / {cfSyncState.total} subs ({acRate}% AC)
                      </span>
                    </div>
                    <p className="mt-1 font-mono-tech text-[10px] text-[var(--ink-faint)]">
                      {cfSyncState.status ?? `Compiler: ${CODEFORCES_STATS.compiler} · 800-rated foundation`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={syncCodeforces}
                    disabled={cfSyncState.loading}
                    className="inline-flex shrink-0 items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3 w-3 ${cfSyncState.loading ? 'animate-spin' : ''}`} />
                    SYNC
                  </button>
                </div>

                {/* ASCII Accuracy Meter */}
                <pre className="border border-[var(--line)] bg-[var(--bg-elev)] p-3 font-mono-tech text-[10px] leading-[1.6] text-[var(--ink-secondary)]">
{`JUDGE_VERDICT_SUMMARY (@${CODEFORCES_STATS.handle})
──────────────────────────────────────────
OK            [${'█'.repeat(16)}░]  ${CODEFORCES_STATS.accepted}  (${acRate}%)
WRONG_ANSWER  [█░░░░░░░░░░░░░░░░]   ${CODEFORCES_STATS.wrongAnswers}  ( 5.9%)`}
                </pre>

                {/* Filterable CF Tags */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span>FILTER BY TAG</span>
                    <button
                      type="button"
                      onClick={() => setCfTagFilter('all')}
                      className="text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      SHOW ALL ({cfProblems.length})
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {cfTagCounts.map(([tag, count]) => {
                      const active = cfTagFilter === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            playTick('tap');
                            setCfTagFilter(active ? 'all' : tag);
                          }}
                          className={`border px-2 py-0.5 font-mono-tech text-[10px] transition-colors cursor-pointer ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                              : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {tag} <span className="opacity-70">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Real Accepted Problems Log */}
                <div className="flex-1 overflow-hidden border border-[var(--line)] bg-[var(--bg-elev)]">
                  <div className="grid grid-cols-12 border-b border-[var(--line)] px-3 py-1.5 font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span className="col-span-3">ID</span>
                    <span className="col-span-6">PROBLEM</span>
                    <span className="col-span-3 text-right">RATE</span>
                  </div>
                  <div className="max-h-[268px] divide-y divide-[var(--line)] overflow-y-auto">
                    {filteredCfProblems.map((prob) => (
                      <a
                        key={prob.id}
                        href={`https://codeforces.com/problemset/problem/${prob.contestId}/${prob.index}`}
                        target="_blank"
                        rel="noreferrer"
                        className="grid grid-cols-12 items-center px-3 py-2 font-mono-tech text-[11px] transition-colors hover:bg-[var(--bg-hover)]"
                      >
                        <span className="col-span-3 font-semibold text-[var(--ok)]">
                          {prob.id}
                        </span>
                        <span className="col-span-7 truncate text-[var(--ink-secondary)]">
                          {prob.name}
                        </span>
                        <span className="col-span-2 text-right text-[10px] text-[var(--ink-faint)]">
                          {prob.rating}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>

                <a
                  href={PROFILE.socials.codeforces}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playTick('tap')}
                  className="inline-flex items-center justify-between border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  <span>OPEN CODEFORCES/@{CODEFORCES_STATS.handle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </DraftingCell>
          </motion.div>
        </div>

        {/* Interactive Algorithm Sandbox */}
        <AlgoLab />
      </div>
    </section>
  );
}
