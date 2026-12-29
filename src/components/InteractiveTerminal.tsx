import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  PROFILE,
  PROJECTS,
  LEETCODE_STATS,
  CODEFORCES_STATS,
  EDUCATION,
  STACK_MATRIX,
  GITHUB_STATS,
  PLAIN_TEXT_RESUME,
  type ProjectId,
} from '../data/profile';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

interface InteractiveTerminalProps {
  onToggleTheme: () => void;
  onSelectProject: (id: ProjectId) => void;
  onCopy: (value: string, label: string) => void;
  focusTrigger: number;
}

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent' | 'ok' | 'err';
  text: string;
}

const COMMAND_LIST = [
  'help',
  'whoami',
  'ls',
  'cat handsign',
  'cat reelpilot',
  'cat ratelimiter',
  'cat querybee',
  'cat cpuscheduler',
  'edu',
  'dsa',
  'algo',
  'leetcode',
  'codeforces',
  'stack',
  'contact',
  'socials',
  'resume',
  'print',
  'theme',
  'biryani',
  'clear',
];

const QUICK_CHIPS = ['whoami', 'ls', 'dsa', 'cat handsign', 'edu', 'contact', 'biryani', 'theme'];

export function InteractiveTerminal({
  onToggleTheme,
  onSelectProject,
  onCopy,
  focusTrigger,
}: InteractiveTerminalProps) {
  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      kind: 'accent',
      text: 'VIGHNESH_OS v2026.12 — interactive portfolio shell (type "help" or press Tab)',
    },
    {
      id: 2,
      kind: 'out',
      text: 'Connected nodes: github/morevighnesh34 · leetcode/Vighnesh1234 · cf/iLikeBiryani',
    },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const nextIdRef = useRef(3);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusTrigger > 0) {
      inputRef.current?.focus();
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const append = (entries: Array<Omit<TermLine, 'id'>>) => {
    const start = nextIdRef.current;
    nextIdRef.current = start + entries.length;
    const created = entries.map((e, i) => ({ ...e, id: start + i }));
    setLines((prev) => [...prev.slice(-60), ...created]);
  };

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    playTick('tap');
    setHistory((h) => [raw.trim(), ...h.slice(0, 29)]);
    setHistIdx(-1);
    setInput('');

    if (cmd === 'clear' || cmd === 'cls') {
      setLines([]);
      return;
    }

    const header: Omit<TermLine, 'id'> = {
      kind: 'cmd',
      text: `vighnesh@mumbai:~$ ${raw.trim()}`,
    };

    if (cmd === 'help') {
      append([
        header,
        { kind: 'accent', text: 'AVAILABLE COMMANDS:' },
        { kind: 'out', text: '  whoami                 Profile summary & Mumbai coordinates' },
        { kind: 'out', text: '  ls                     List all 5 shipped GitHub repositories' },
        { kind: 'out', text: '  cat <repo>             handsign | reelpilot | ratelimiter | querybee | cpuscheduler' },
        { kind: 'out', text: '  edu                    Full path: Borivali → Bhayandar → Dahanukar → CET 96% → NMITD' },
        { kind: 'out', text: '  dsa / leetcode / cf    Verified competitive programming stats' },
        { kind: 'out', text: '  algo                   Jump to interactive Algorithm Lab' },
        { kind: 'out', text: '  stack                  Languages, frameworks & tooling matrix' },
        { kind: 'out', text: '  contact / socials      Phone, email, GitHub, LC, CF, Instagram' },
        { kind: 'out', text: '  resume / print         Copy plain-text dossier or print PDF' },
        { kind: 'out', text: '  theme                  Toggle Console Dark / Blueprint Paper' },
        { kind: 'out', text: '  biryani                ???' },
        { kind: 'out', text: '  clear                  Reset terminal buffer' },
      ]);
      return;
    }

    if (cmd === 'whoami') {
      append([
        header,
        { kind: 'ok', text: `${PROFILE.name} (@${PROFILE.handle})` },
        { kind: 'out', text: `Location : ${PROFILE.location} (${PROFILE.coords})` },
        { kind: 'out', text: `Status   : MCA 1st Year, Sem 1 · NMITD Dadar (Roll C26073)` },
        { kind: 'out', text: `Degree   : BSc IT · M. L. Dahanukar College, Vile Parle (8.8 CGPA)` },
        { kind: 'out', text: `GitHub   : ${GITHUB_STATS.totalContributions} contribs (${GITHUB_STATS.commits} commits, 5 shipped repos)` },
      ]);
      return;
    }

    if (cmd === 'ls' || cmd === 'projects') {
      append([
        header,
        { kind: 'accent', text: 'drwxr-xr-x  morevighnesh34/projects/' },
        ...PROJECTS.map((p) => ({
          kind: 'out' as const,
          text: `  [${p.index}] ${p.id.padEnd(13)} ${p.primaryLang.padEnd(20)} ★${p.stars}  ${p.tagline}`,
        })),
        { kind: 'out', text: 'Tip: run "cat handsign" or any project id to inspect & scroll there.' },
      ]);
      return;
    }

    if (cmd.startsWith('cat ')) {
      const target = cmd.replace('cat ', '').trim();
      const match = PROJECTS.find((p) => p.id === target || p.title.toLowerCase().includes(target));
      if (!match) {
        append([
          header,
          { kind: 'err', text: `cat: ${target}: no such project. Try: handsign, reelpilot, ratelimiter, querybee, cpuscheduler` },
        ]);
        return;
      }
      playTick('confirm');
      onSelectProject(match.id);
      append([
        header,
        { kind: 'ok', text: `Opened dossier: ${match.title} (${match.codeName})` },
        { kind: 'out', text: match.summary },
        { kind: 'out', text: `Stack: ${match.stack.join(' · ')}` },
        { kind: 'out', text: `Repo : ${match.repoUrl}` },
      ]);
      return;
    }

    if (cmd === 'edu' || cmd === 'education') {
      append([
        header,
        ...EDUCATION.flatMap((e) => [
          { kind: 'ok' as const, text: `${e.code} [${e.status}] ${e.degree} — ${e.metricValue}` },
          { kind: 'out' as const, text: `  ${e.institution}, ${e.campus} (${e.period})` },
        ]),
      ]);
      return;
    }

    if (cmd === 'dsa' || cmd === 'leetcode' || cmd === 'lc') {
      append([
        header,
        {
          kind: 'ok',
          text: `LEETCODE (${LEETCODE_STATS.username} / ${LEETCODE_STATS.displayName}): ${LEETCODE_STATS.solved.all} solved`,
        },
        {
          kind: 'out',
          text: `  Easy: ${LEETCODE_STATS.solved.easy}  |  Medium: ${LEETCODE_STATS.solved.medium}  |  Hard: ${LEETCODE_STATS.solved.hard}  |  Streak: ${LEETCODE_STATS.streak}d`,
        },
        { kind: 'out', text: `  Badge: ${LEETCODE_STATS.badge} · Primary: C++ (111)` },
        {
          kind: 'ok',
          text: `CODEFORCES (${CODEFORCES_STATS.handle}): ${CODEFORCES_STATS.accepted}/${CODEFORCES_STATS.totalSubmissions} AC (${CODEFORCES_STATS.compiler})`,
        },
      ]);
      return;
    }

    if (cmd === 'codeforces' || cmd === 'cf') {
      append([
        header,
        {
          kind: 'ok',
          text: `Codeforces @${CODEFORCES_STATS.handle} — ${CODEFORCES_STATS.accepted} unique AC / ${CODEFORCES_STATS.totalSubmissions} submissions`,
        },
        {
          kind: 'out',
          text: `Recent AC: ${CODEFORCES_STATS.problems.slice(0, 6).map((p) => `${p.id} ${p.name}`).join(' · ')}`,
        },
      ]);
      return;
    }

    if (cmd === 'stack') {
      append([
        header,
        ...STACK_MATRIX.map((s) => ({
          kind: 'out' as const,
          text: `${s.domain.padEnd(22)} → ${s.items.join(', ')}`,
        })),
      ]);
      return;
    }

    if (cmd === 'contact' || cmd === 'socials') {
      append([
        header,
        { kind: 'ok', text: `Phone     : ${PROFILE.phoneFormatted}` },
        { kind: 'ok', text: `Email     : ${PROFILE.email}` },
        { kind: 'out', text: `GitHub    : ${PROFILE.socials.github}` },
        { kind: 'out', text: `LeetCode  : ${PROFILE.socials.leetcode}` },
        { kind: 'out', text: `Codeforces: ${PROFILE.socials.codeforces}` },
        { kind: 'out', text: `Instagram : ${PROFILE.socials.instagram}` },
      ]);
      return;
    }

    if (cmd === 'resume' || cmd === 'cv') {
      onCopy(PLAIN_TEXT_RESUME, 'Plain-text resume copied');
      append([
        header,
        { kind: 'ok', text: 'Copied plain-text dossier to clipboard.' },
        ...PLAIN_TEXT_RESUME.split('\n').slice(0, 8).map((line) => ({ kind: 'out' as const, text: line })),
        { kind: 'out', text: '… (download full file in Section 05 CONTACT)' },
      ]);
      return;
    }

    if (cmd === 'algo' || cmd === 'lab' || cmd === 'maze') {
      document.getElementById('algo-lab')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      append([
        header,
        { kind: 'ok', text: 'Scrolled to Interactive Algorithm Lab (LC #42 Hard · #1541 Med · #322 Med · #441 Easy).' },
      ]);
      return;
    }

    if (cmd === 'print' || cmd === 'pdf') {
      append([header, { kind: 'ok', text: 'Opening browser print / Save as PDF dialog…' }]);
      window.setTimeout(() => window.print(), 200);
      return;
    }

    if (cmd === 'theme') {
      onToggleTheme();
      append([header, { kind: 'ok', text: 'Toggled display theme (Console Dark ↔ Blueprint Paper).' }]);
      return;
    }

    if (cmd === 'biryani' || cmd === 'ilikebiryani') {
      playTick('confirm');
      append([
        header,
        { kind: 'accent', text: '   ( ( (   STEAMING HANDI DETECTED   ) ) )' },
        { kind: 'out', text: '    \\_______________________________/' },
        { kind: 'ok', text: '  > handle "iLikeBiryani" verified on LeetCode & Codeforces.' },
        { kind: 'out', text: '  > Recommended complexity: O(1) appetite, O(n log n) digestion.' },
      ]);
      return;
    }

    append([
      header,
      { kind: 'err', text: `zsh: command not found: ${raw.trim()} — try "help"` },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(input);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const trimmed = input.trim().toLowerCase();
      if (!trimmed) return;
      const match = COMMAND_LIST.find((c) => c.startsWith(trimmed));
      if (match) setInput(match);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <section
      id="console"
      className="drafting-canvas border-b border-[var(--line)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="mb-8 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
              [ 04 ] // INTERACTIVE SHELL
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
              Query the{' '}
              <span className="font-serif-accent font-normal italic text-[var(--ink-secondary)]">
                dossier directly.
              </span>
            </h2>
          </div>
          <p className="font-mono-tech text-xs text-[var(--ink-muted)]">
            Supports <kbd className="border border-[var(--line-strong)] px-1.5 py-0.5 text-[10px]">TAB</kbd> autocomplete &amp; <kbd className="border border-[var(--line-strong)] px-1.5 py-0.5 text-[10px]">↑↓</kbd> history.
          </p>
        </motion.div>

        <DraftingCell
          crosshairs
          label="SHELL: ~/vighnesh"
          labelRight="INTERACTIVE TTY"
          className="console-scanlines bg-[var(--bg)]"
        >
          {/* Output scroll region */}
          <div
            ref={scrollRef}
            onClick={() => inputRef.current?.focus()}
            className="h-[300px] overflow-y-auto p-4 font-mono-tech text-[11px] leading-[1.65] sm:p-5 sm:text-xs"
          >
            {lines.map((line) => (
              <div
                key={line.id}
                className={`whitespace-pre-wrap break-words ${
                  line.kind === 'cmd'
                    ? 'mt-1.5 font-semibold text-[var(--ink)]'
                    : line.kind === 'accent'
                      ? 'text-[var(--accent)]'
                      : line.kind === 'ok'
                        ? 'text-[var(--ok)]'
                        : line.kind === 'err'
                          ? 'text-[var(--bad)]'
                          : 'text-[var(--ink-secondary)]'
                }`}
              >
                {line.text}
              </div>
            ))}
          </div>

          {/* Live Prompt Input */}
          <div className="flex items-center gap-2 border-t border-[var(--line)] bg-[var(--bg-elev)] px-4 py-3 font-mono-tech text-xs sm:px-5">
            <span className="shrink-0 font-semibold text-[var(--accent)]">
              vighnesh@mumbai:~$
            </span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='type "help" or "ls"...'
              spellCheck={false}
              autoComplete="off"
              className="w-full bg-transparent text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
              aria-label="Interactive portfolio terminal input"
            />
            <span className="animate-caret inline-block h-4 w-2 shrink-0 bg-[var(--accent)]" aria-hidden="true" />
          </div>

          {/* Quick command chips */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] bg-[var(--bg)] px-4 py-2.5 sm:px-5">
            <span className="mr-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
              QUICK:
            </span>
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => runCommand(chip)}
                className="border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>
        </DraftingCell>
      </div>
    </section>
  );
}
