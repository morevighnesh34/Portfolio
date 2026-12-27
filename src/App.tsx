import { useCallback, useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { ProjectId } from './data/profile';
import { TopHud } from './components/TopHud';
import { HeroSchematic } from './components/HeroSchematic';
import { LanguageStrip } from './components/LanguageStrip';
import { ProjectDossiers } from './components/ProjectDossiers';
import { DsaTelemetry } from './components/DsaTelemetry';
import { EducationTimeline } from './components/EducationTimeline';
import { InteractiveTerminal } from './components/InteractiveTerminal';
import { CommandPalette } from './components/CommandPalette';
import { ContactColophon } from './components/ContactColophon';
import { playTick, setSoundEnabled } from './utils/sound';
import { useGitHubSync } from './hooks/useGitHubSync';

const SECTION_IDS = ['systems', 'dsa', 'timeline', 'console', 'contact'];

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('vmore-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });
  const [soundOn, setSoundOn] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectId>('handsign');
  const [activeSection, setActiveSection] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [consoleFocusTick, setConsoleFocusTick] = useState(0);
  const ghSync = useGitHubSync();

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('vmore-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0c0c0b' : '#f2eee5');
    }
  }, [theme]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        playTick('switch');
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Track active section in viewport for HUD indicator
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < 260) {
        setActiveSection('');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const observers: IntersectionObserver[] = [];
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const obs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && window.scrollY >= 260) {
              setActiveSection(id);
            }
          }
        },
        { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    }
    return () => {
      window.removeEventListener('scroll', onScroll);
      observers.forEach((o) => o.disconnect());
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 2200);
  }, []);

  const handleCopy = useCallback(
    (value: string, label: string) => {
      playTick('confirm');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).catch(() => {});
      }
      showToast(label);
    },
    [showToast]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      playTick('switch');
      showToast(next === 'dark' ? 'Console Dark active' : 'Blueprint Paper active');
      return next;
    });
  }, [showToast]);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundEnabled(next);
      if (next) playTick('confirm');
      showToast(next ? 'Tactile clicks enabled' : 'Tactile clicks muted');
      return next;
    });
  }, [showToast]);

  const handleSelectProject = useCallback((id: ProjectId) => {
    setSelectedProject(id);
    const el = document.getElementById('systems');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenConsole = useCallback(() => {
    const el = document.getElementById('console');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setConsoleFocusTick((n) => n + 1);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)]">
        {/* Subtle tactile paper/CRT grain */}
        <div className="grain-overlay" aria-hidden="true" />

        <TopHud
          theme={theme}
          onToggleTheme={handleToggleTheme}
          soundOn={soundOn}
          onToggleSound={handleToggleSound}
          onOpenPalette={() => setPaletteOpen(true)}
          activeSection={activeSection}
        />

        <main>
          <HeroSchematic
            theme={theme}
            ghSync={ghSync}
            onSelectProject={handleSelectProject}
            onCopy={handleCopy}
            onOpenConsole={handleOpenConsole}
          />
          <LanguageStrip />
          <ProjectDossiers
            selectedId={selectedProject}
            onSelect={(id) => setSelectedProject(id)}
            liveRepos={ghSync.repos}
          />
          <DsaTelemetry />
          <EducationTimeline />
          <InteractiveTerminal
            onToggleTheme={handleToggleTheme}
            onSelectProject={handleSelectProject}
            onCopy={handleCopy}
            focusTrigger={consoleFocusTick}
          />
        </main>

        <ContactColophon onCopy={handleCopy} ghSync={ghSync} />

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          theme={theme}
          soundOn={soundOn}
          onToggleTheme={handleToggleTheme}
          onToggleSound={handleToggleSound}
          onSelectProject={handleSelectProject}
          onCopy={handleCopy}
          onOpenConsole={handleOpenConsole}
        />

        {/* Crisp corner status toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
              className="fixed bottom-5 right-5 z-50 flex items-center gap-2 border border-[var(--accent)] bg-[var(--bg)] px-4 py-2.5 font-mono-tech text-xs text-[var(--ink)]"
              role="status"
              aria-live="polite"
            >
              <Check className="h-3.5 w-3.5 text-[var(--ok)]" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
