import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Terminal,
  Copy,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  ArrowUpRight,
  FolderGit2,
  Compass,
} from 'lucide-react';
import { PROFILE, PROJECTS, type ProjectId } from '../data/profile';
import { playTick } from '../utils/sound';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  soundOn: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onSelectProject: (id: ProjectId) => void;
  onCopy: (value: string, label: string) => void;
  onOpenConsole: () => void;
}

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: typeof Search;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  theme,
  soundOn,
  onToggleTheme,
  onToggleSound,
  onSelectProject,
  onCopy,
  onOpenConsole,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const nav = [
      { id: 'sec-systems', label: 'Jump to Systems & Simulators', hint: '01', target: 'systems' },
      { id: 'sec-dsa', label: 'Jump to DSA & Competitive Stats', hint: '02', target: 'dsa' },
      { id: 'sec-algo', label: 'Open Interactive Algorithm Lab (#42 H / #1541 M / #322 M / #441 E)', hint: 'LAB', target: 'algo-lab' },
      { id: 'sec-timeline', label: 'Jump to Education Route & Stack', hint: '03', target: 'timeline' },
      { id: 'sec-contact', label: 'Jump to Contact & Repo Links', hint: '05', target: 'contact' },
    ].map((item) => ({
      id: item.id,
      group: 'NAVIGATE',
      label: item.label,
      hint: item.hint,
      icon: Compass,
      run: () => {
        document.getElementById(item.target)?.scrollIntoView({ behavior: 'smooth' });
      },
    }));

    const projs: PaletteAction[] = PROJECTS.map((p) => ({
      id: `proj-${p.id}`,
      group: 'SYSTEMS',
      label: `Inspect ${p.title}`,
      hint: p.primaryLang,
      icon: FolderGit2,
      run: () => onSelectProject(p.id),
    }));

    const utils: PaletteAction[] = [
      {
        id: 'act-shell',
        group: 'ACTIONS',
        label: 'Focus Interactive Terminal Shell',
        hint: '04',
        icon: Terminal,
        run: onOpenConsole,
      },
      {
        id: 'act-print',
        group: 'ACTIONS',
        label: 'Print / Save Resume as PDF',
        hint: 'PDF',
        icon: Copy,
        run: () => window.print(),
      },
      {
        id: 'act-theme',
        group: 'ACTIONS',
        label: `Switch to ${theme === 'dark' ? 'Blueprint Paper Light' : 'Console Dark'}`,
        hint: 'THEME',
        icon: theme === 'dark' ? Sun : Moon,
        run: onToggleTheme,
      },
      {
        id: 'act-sound',
        group: 'ACTIONS',
        label: soundOn ? 'Mute Tactile UI Clicks' : 'Enable Tactile UI Clicks',
        hint: 'AUDIO',
        icon: soundOn ? VolumeX : Volume2,
        run: onToggleSound,
      },
      {
        id: 'copy-phone',
        group: 'CONTACT',
        label: `Copy Phone (${PROFILE.phoneFormatted})`,
        hint: 'COPY',
        icon: Copy,
        run: () => onCopy(PROFILE.phoneFormatted, 'Phone copied'),
      },
      {
        id: 'copy-email',
        group: 'CONTACT',
        label: `Copy Email (${PROFILE.email})`,
        hint: 'COPY',
        icon: Copy,
        run: () => onCopy(PROFILE.email, 'Email copied'),
      },
      {
        id: 'ext-gh',
        group: 'EXTERNAL',
        label: `Open GitHub (@${PROFILE.handles.github})`,
        hint: 'EXT',
        icon: ArrowUpRight,
        run: () => window.open(PROFILE.socials.github, '_blank', 'noreferrer'),
      },
      {
        id: 'ext-lc',
        group: 'EXTERNAL',
        label: `Open LeetCode (${PROFILE.handles.leetcode})`,
        hint: 'EXT',
        icon: ArrowUpRight,
        run: () => window.open(PROFILE.socials.leetcode, '_blank', 'noreferrer'),
      },
      {
        id: 'ext-cf',
        group: 'EXTERNAL',
        label: `Open Codeforces (${PROFILE.handles.codeforces})`,
        hint: 'EXT',
        icon: ArrowUpRight,
        run: () => window.open(PROFILE.socials.codeforces, '_blank', 'noreferrer'),
      },
    ];

    return [...nav, ...projs, ...utils];
  }, [theme, soundOn, onSelectProject, onOpenConsole, onToggleTheme, onToggleSound, onCopy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const closePalette = () => {
    setQuery('');
    setCursor(0);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => Math.min(filtered.length - 1, c + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === 'Enter' && filtered[cursor]) {
      playTick('confirm');
      filtered[cursor].run();
      closePalette();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={closePalette}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="w-full max-w-[560px] border border-[var(--line-strong)] bg-[var(--bg)]"
            style={{ boxShadow: 'var(--shadow-modal)' }}
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--accent)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCursor(0);
                }}
                placeholder="Type a command, project, or action..."
                className="w-full bg-transparent font-mono-tech text-xs text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
              />
              <button
                type="button"
                onClick={closePalette}
                className="border border-[var(--line)] px-1.5 py-0.5 font-mono-tech text-[9px] text-[var(--ink-faint)] cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[340px] divide-y divide-[var(--line)]/60 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center font-mono-tech text-xs text-[var(--ink-faint)]">
                  No matching commands for "{query}".
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === cursor;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setCursor(idx)}
                      onClick={() => {
                        playTick('confirm');
                        item.run();
                        closePalette();
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left font-mono-tech text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elev)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            active ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      <span className="shrink-0 text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                        {item.hint}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--bg-elev)] px-4 py-2 font-mono-tech text-[10px] text-[var(--ink-faint)]">
              <span>↑↓ navigate · ↵ execute</span>
              <span>V.MORE // CMD</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
