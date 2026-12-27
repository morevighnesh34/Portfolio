import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { Command, Sun, Moon, Volume2, VolumeX, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { playTick } from '../utils/sound';

interface TopHudProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  onOpenPalette: () => void;
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'systems', code: '01', label: 'SYSTEMS' },
  { id: 'dsa', code: '02', label: 'DSA' },
  { id: 'timeline', code: '03', label: 'ROUTE' },
  { id: 'console', code: '04', label: 'CONSOLE' },
  { id: 'contact', code: '05', label: 'CONTACT' },
];

export function TopHud({
  theme,
  onToggleTheme,
  soundOn,
  onToggleSound,
  onOpenPalette,
  activeSection,
}: TopHudProps) {
  const [istTime, setIstTime] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('MUMBAI IST');
      }
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const jumpTo = (id: string) => {
    playTick('switch');
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand identity */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              playTick('tap');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 font-mono-tech text-xs font-semibold tracking-[0.14em] text-[var(--ink)] transition-colors hover:text-[var(--accent)] cursor-pointer"
            aria-label="Scroll to top"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center border border-[var(--accent)] text-[10px] font-bold text-[var(--accent)]">
              V
            </span>
            <span>{PROFILE.shortName}</span>
          </button>

          <span className="hidden h-3.5 w-px bg-[var(--line-strong)] sm:inline-block" />

          <span className="hidden items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)] lg:inline-flex">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--ok)] animate-signal" />
            <span>BOM · {istTime}</span>
          </span>
        </div>

        {/* Center: Section navigation (desktop) */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className={`relative px-3 py-1.5 font-mono-tech text-[11px] tracking-[0.1em] transition-colors cursor-pointer ${
                  isActive ? 'text-[var(--ink)]' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="mr-1.5 text-[var(--accent)] opacity-80">{item.code}</span>
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="hud-active-underline"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-x-3 -bottom-[11px] h-[2px] bg-[var(--accent)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playTick('switch');
              onOpenPalette();
            }}
            className="hidden items-center gap-2 border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 font-mono-tech text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)] sm:inline-flex cursor-pointer"
            title="Open Command Palette (Ctrl+K)"
          >
            <Command className="h-3 w-3" />
            <span>CTRL+K</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            className={`inline-flex h-7 w-7 items-center justify-center border transition-colors cursor-pointer ${
              soundOn
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
            }`}
            title={soundOn ? 'Mute tactile UI clicks' : 'Enable tactile UI clicks'}
            aria-label={soundOn ? 'Mute tactile UI clicks' : 'Enable tactile UI clicks'}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-7 w-7 items-center justify-center border border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
            title={theme === 'dark' ? 'Switch to Blueprint Paper light theme' : 'Switch to Console Dark theme'}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              playTick('tap');
              setMenuOpen((o) => !o);
            }}
            className="inline-flex h-7 w-7 items-center justify-center border border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink)] md:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked hairline progress meter */}
      <motion.div
        style={{ scaleX }}
        className="h-[2px] origin-left bg-[var(--accent)]"
        aria-hidden="true"
      />

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden border-t border-[var(--line)] bg-[var(--bg)] md:hidden"
          >
            <div className="flex flex-col divide-y divide-[var(--line)] px-4">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpTo(item.id)}
                  className="flex items-center justify-between py-3 font-mono-tech text-xs tracking-[0.12em] text-[var(--ink)]"
                >
                  <span>
                    <span className="mr-2 text-[var(--accent)]">{item.code}</span>
                    {item.label}
                  </span>
                  <span className="text-[var(--ink-faint)]">→</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenPalette();
                }}
                className="flex items-center justify-between py-3 font-mono-tech text-xs tracking-[0.12em] text-[var(--ink-muted)]"
              >
                <span className="flex items-center gap-2">
                  <Command className="h-3.5 w-3.5" />
                  COMMAND PALETTE
                </span>
                <span className="text-[var(--ink-faint)]">CTRL+K</span>
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
