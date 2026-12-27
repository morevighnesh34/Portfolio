import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, Terminal, Copy, Check, ArrowUpRight } from 'lucide-react';
import { PROFILE, PROJECTS, LEETCODE_STATS, CODEFORCES_STATS, type ProjectId } from '../data/profile';
import { DraftingCell } from './AsciiFrame';
import { PixelAvatar } from './PixelAvatar';
import { playTick } from '../utils/sound';
import type { GitHubSyncData } from '../hooks/useGitHubSync';

type ConsoleView = 'topology' | 'transit' | 'mesh';

interface HeroSchematicProps {
  theme: 'dark' | 'light';
  ghSync: GitHubSyncData;
  onSelectProject: (id: ProjectId) => void;
  onCopy: (value: string, label: string) => void;
  onOpenConsole: () => void;
}

const ASCII_RAMP = ' .:-=+*#%@';

const MESH_VERTICES: Array<[number, number, number]> = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  [0, 1.38, 0], [0, -1.38, 0], [1.38, 0, 0], [-1.38, 0, 0], [0, 0, 1.38], [0, 0, -1.38],
];

const MESH_EDGES: Array<[number, number, boolean]> = [
  [0, 1, false], [1, 2, false], [2, 3, false], [3, 0, false],
  [4, 5, false], [5, 6, false], [6, 7, false], [7, 4, false],
  [0, 4, false], [1, 5, false], [2, 6, false], [3, 7, false],
  [8, 10, true], [8, 11, true], [8, 12, true], [8, 13, true],
  [9, 10, true], [9, 11, true], [9, 12, true], [9, 13, true],
  [10, 12, true], [12, 11, true], [11, 13, true], [13, 10, true],
];

function renderAsciiMesh(ay: number, ax: number): string {
  const width = 52;
  const height = 22;
  const grid: string[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ' ')
  );
  const zbuf: number[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => -999)
  );

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x % 12 === 0 && y % 5 === 0) grid[y][x] = '+';
    }
  }

  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);

  const projected = MESH_VERTICES.map((v) => {
    const x1 = v[0] * cosY - v[2] * sinY;
    const z1 = v[0] * sinY + v[2] * cosY;
    const y2 = v[1] * cosX - z1 * sinX;
    const z2 = v[1] * sinX + z1 * cosX;
    const depth = z2 + 4.2;
    const scale = 2.65 / depth;
    return {
      x: width / 2 + x1 * scale * 14.5,
      y: height / 2 - y2 * scale * 7.2,
      z: z2,
    };
  });

  for (const [aIdx, bIdx, isCore] of MESH_EDGES) {
    const a = projected[aIdx];
    const b = projected[bIdx];
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Math.round(a.x + (b.x - a.x) * t);
      const y = Math.round(a.y + (b.y - a.y) * t);
      const z = a.z + (b.z - a.z) * t;
      if (x >= 0 && x < width && y >= 0 && y < height && z > zbuf[y][x]) {
        zbuf[y][x] = z;
        const norm = Math.max(0, Math.min(1, (z + 1.6) / 3.2));
        const rampIdx = Math.min(
          ASCII_RAMP.length - 1,
          Math.max(1, Math.floor(norm * (ASCII_RAMP.length - 1)))
        );
        grid[y][x] = isCore ? ASCII_RAMP[rampIdx] : norm > 0.55 ? '·' : '.';
      }
    }
  }

  projected.forEach((p, idx) => {
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    if (x >= 0 && x < width && y >= 0 && y < height) {
      grid[y][x] = idx >= 8 ? '@' : '#';
    }
  });

  return grid.map((row) => row.join('')).join('\n');
}

function AsciiMeshViewport() {
  const [frame, setFrame] = useState(() => renderAsciiMesh(0.65, 0.42));
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let angleY = 0.65;
    let angleX = 0.42;
    let rafId = 0;
    let lastTime = 0;

    const tick = (time: number) => {
      if (time - lastTime >= 36) {
        lastTime = time;
        const p = pointerRef.current;
        if (p.active) {
          angleY += (p.x * 1.4 - angleY) * 0.06 + 0.008;
          angleX += (p.y * 0.9 - angleX) * 0.06;
        } else {
          angleY += 0.024;
          angleX = 0.36 + Math.sin(time * 0.0007) * 0.18;
        }
        setFrame(renderAsciiMesh(angleY, angleX));
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="flex h-full min-h-[296px] flex-col justify-between p-4 select-none"
    >
      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>OBJ: DUAL_OCTA_CUBE.WIRE</span>
        <span>MOVE POINTER TO ORBIT</span>
      </div>
      <pre className="my-auto overflow-hidden text-center font-mono-tech text-[10px] leading-[1.18] text-[var(--ink-secondary)] sm:text-[11px]">
        {frame}
      </pre>
      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>VERTICES: 14 · EDGES: 24</span>
        <span className="text-[var(--accent)]">NO WEBGL · PURE ASCII</span>
      </div>
    </div>
  );
}

function TopologyViewport({ onSelectProject }: { onSelectProject: (id: ProjectId) => void }) {
  const [tick, setTick] = useState(0);
  const [focused, setFocused] = useState<ProjectId>('handsign');

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % 4), 700);
    return () => window.clearInterval(id);
  }, []);

  const arrow = (offset: number) => {
    const idx = (tick + offset) % 4;
    const chars = ['─', '─', '─', '─'];
    chars[idx] = '►';
    return chars.join('');
  };

  const active = PROJECTS.find((p) => p.id === focused) ?? PROJECTS[0];

  const nodes: Array<{ id: ProjectId; code: string; name: string; runtime: string; tag: string }> = [
    { id: 'handsign', code: '01', name: 'HandSign', runtime: 'PY·MP·TS', tag: 'ISL CV' },
    { id: 'reelpilot', code: '02', name: 'ReelPilot', runtime: 'KT·A11Y', tag: 'ANDROID' },
    { id: 'ratelimiter', code: '03', name: 'RateLimit', runtime: 'JAVA·AOP', tag: 'BACKEND' },
    { id: 'querybee', code: '04', name: 'QueryBee', runtime: 'JS·DFLOW', tag: 'WEB BOT' },
  ];

  return (
    <div className="flex min-h-[296px] flex-col justify-between p-4">
      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>GRAPH: SYSTEMS_TOPOLOGY.MAP</span>
        <span className="text-[var(--ok)]">● 4/4 ONLINE</span>
      </div>

      {/* Interactive ASCII Topology Matrix */}
      <div className="my-4 space-y-2.5 font-mono-tech text-[11px] sm:text-xs">
        <div className="flex items-center justify-between border border-dashed border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 text-[10px] text-[var(--ink-muted)]">
          <span>[ CORE: @morevighnesh34 ]</span>
          <span className="text-[var(--accent)]">PY · JAVA · KT · TS · C++</span>
        </div>

        <div className="space-y-2 pl-2 sm:pl-4">
          {nodes.map((node, i) => {
            const isSelected = focused === node.id;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => setFocused(node.id)}
                onFocus={() => setFocused(node.id)}
                onClick={() => {
                  playTick('confirm');
                  onSelectProject(node.id);
                }}
                className={`group flex w-full items-center gap-2 border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                    : 'border-[var(--line)] bg-[var(--bg-elev)]/60 text-[var(--ink-secondary)] hover:border-[var(--line-strong)]'
                }`}
              >
                <span className="shrink-0 text-[var(--ink-faint)]">
                  {i === nodes.length - 1 ? '└' : '├'}
                  <span className={isSelected ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'}>
                    {arrow(i)}
                  </span>
                </span>
                <span className="text-[var(--accent)]">[{node.code}]</span>
                <span className="font-semibold text-[var(--ink)]">{node.name}</span>
                <span className="hidden text-[10px] text-[var(--ink-faint)] sm:inline">
                  {'·'.repeat(Math.max(2, 12 - node.name.length))}
                </span>
                <span className="ml-auto shrink-0 text-[10px] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  {node.runtime}
                </span>
                <ArrowUpRight className="h-3 w-3 shrink-0 text-[var(--accent)] opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Live node readout */}
      <div className="border-t border-[var(--line)] pt-2.5 font-mono-tech text-[11px]">
        <div className="flex items-center justify-between text-[var(--ink-muted)]">
          <span>
            INSPECT: <strong className="text-[var(--ink)]">{active.codeName}</strong>
          </span>
          <span className="text-[var(--accent)]">CLICK TO OPEN DOSSIER</span>
        </div>
        <p className="mt-1 truncate text-[10px] text-[var(--ink-faint)]">{active.tagline}</p>
      </div>
    </div>
  );
}

function MumbaiTransitViewport() {
  const [pulse, setPulse] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setPulse((p) => (p + 1) % 6), 550);
    return () => window.clearInterval(id);
  }, []);

  const line = (offset: number) => {
    const segs = Array.from({ length: 6 }, (_, i) => (i === (pulse + offset) % 6 ? '►' : '═'));
    return segs.join('');
  };

  return (
    <div className="flex min-h-[296px] flex-col justify-between p-4 font-mono-tech">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>CORRIDOR: WESTERN_LINE // MUMBAI</span>
        <span className="text-[var(--accent)]">19.07° N</span>
      </div>

      <div className="my-auto space-y-4 py-3 text-[11px]">
        <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--ink)]">● VILE PARLE (STN-01)</span>
            <span className="border border-[var(--ok)] px-1.5 py-0.5 text-[9px] text-[var(--ok)]">
              8.8 CGPA
            </span>
          </div>
          <p className="mt-1 text-[10px] text-[var(--ink-muted)]">
            BSc IT · M. L. Dahanukar College (Autonomous)
          </p>
          <p className="mt-0.5 text-[10px] text-[var(--ink-faint)]">
            Shipped: QueryBee Campus Chatbot Widget
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 text-xs tracking-[0.2em] text-[var(--accent)]">
          <span>{line(0)}</span>
          <span className="text-[10px] tracking-[0.1em] text-[var(--ink-faint)]">MCA JUMP</span>
          <span>{line(2)}</span>
        </div>

        <div className="border border-[var(--accent)] bg-[var(--accent-soft)] p-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--ink)]">◉ DADAR (STN-02)</span>
            <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[9px] font-bold text-white">
              ACTIVE
            </span>
          </div>
          <p className="mt-1 text-[10px] text-[var(--ink)]">
            MCA 1st Year · NMITD · Roll C26073
          </p>
          <p className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
            Building: HandSign · ReelPilot · API-Rate-Limiter
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>DSA: LC {LEETCODE_STATS.solved.all} · CF {CODEFORCES_STATS.accepted}</span>
        <span className="text-[var(--ok)]">STREAK {LEETCODE_STATS.streak}D</span>
      </div>
    </div>
  );
}

const NAME_SCRIPTS = [
  { code: 'EN', label: 'English', line1: 'VIGHNESH', line2: 'MORE', rtl: false },
  { code: 'MR', label: 'Marathi / Devanagari', line1: 'विघ्नेश', line2: 'मोरे', rtl: false },
  { code: 'JA', label: 'Japanese', line1: 'ヴィグネッシュ', line2: 'モレ', rtl: false },
  { code: 'KO', label: 'Korean', line1: '비그네쉬', line2: '모레', rtl: false },
  { code: 'AR', label: 'Arabic', line1: 'فيغنيش', line2: 'موري', rtl: true },
  { code: 'RU', label: 'Russian', line1: 'ВИГНЕШ', line2: 'МОРЕ', rtl: false },
  { code: 'EL', label: 'Greek', line1: 'ΒΙΓΚΝΕΣ', line2: 'ΜΟΡΕ', rtl: false },
  { code: 'TA', label: 'Tamil', line1: 'விக்னேஷ்', line2: 'மோரே', rtl: false },
  { code: 'ZH', label: 'Mandarin', line1: '维格内什', line2: '莫雷', rtl: false },
] as const;

export function HeroSchematic({
  theme,
  ghSync,
  onSelectProject,
  onCopy,
  onOpenConsole,
}: HeroSchematicProps) {
  const [view, setView] = useState<ConsoleView>('topology');
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [langIdx, setLangIdx] = useState(0);

  const syncedDate = ghSync.syncedAt.slice(0, 10);
  const currentName = NAME_SCRIPTS[langIdx];

  const handleCopyPhone = () => {
    onCopy(PROFILE.phoneFormatted, 'Phone number copied');
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 1800);
  };

  return (
    <section
      id="top"
      className="drafting-canvas relative border-b border-[var(--line)] pt-12"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {/* Top schematic index line */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
          className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]"
        >
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 bg-[var(--accent)]" />
            <span>ENG_DOSSIER // {PROFILE.handle}</span>
          </span>
          <span className="flex flex-wrap items-center gap-4 text-[var(--ink-faint)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  ghSync.status === 'live' ? 'bg-[var(--ok)] animate-signal' : 'bg-[var(--accent)]'
                }`}
              />
              {ghSync.status === 'live' ? 'GH LIVE' : `SYNC ${syncedDate}`}
            </span>
            <span>{PROFILE.coords}</span>
          </span>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Sharp editorial typography */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="mb-4 font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent)]"
              >
                MCA Y1 · NMITD DADAR &nbsp;/&nbsp; BSc IT 8.8 CGPA · DAHANUKAR
              </motion.p>

              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      playTick('switch');
                      setLangIdx((i) => (i + 1) % NAME_SCRIPTS.length);
                    }}
                    title="Click to switch name language/script"
                    className="group block text-left focus:outline-none cursor-pointer"
                  >
                    <AnimatePresence mode="wait">
                      <motion.h1
                        key={currentName.code}
                        dir={currentName.rtl ? 'rtl' : 'ltr'}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                        className={`font-display font-bold leading-[0.96] tracking-[-0.04em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] ${
                          currentName.code === 'EN'
                            ? 'text-[clamp(2.9rem,6.2vw,5.4rem)]'
                            : 'text-[clamp(2.3rem,4.9vw,4.35rem)]'
                        }`}
                        style={{
                          fontFamily:
                            currentName.code === 'MR'
                              ? '"Noto Sans Devanagari", "Space Grotesk", sans-serif'
                              : undefined,
                        }}
                      >
                        {currentName.line1}
                        <br />
                        {currentName.line2}
                        <span className="ml-2 inline-block align-baseline text-[var(--accent)]">
                          .
                        </span>
                      </motion.h1>
                    </AnimatePresence>
                  </button>

                  {/* Persistent small English reference label */}
                  <button
                    type="button"
                    onClick={() => {
                      playTick('switch');
                      setLangIdx((i) => (i + 1) % NAME_SCRIPTS.length);
                    }}
                    className="mt-2.5 inline-flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)] transition-colors hover:text-[var(--ink)] cursor-pointer"
                  >
                    <span className="border border-[var(--line-strong)] px-1.5 py-0.5 text-[9px] text-[var(--accent)]">
                      {currentName.code}
                    </span>
                    <span className="text-[var(--ink-muted)]">Vighnesh More</span>
                    <span>·</span>
                    <span>CLICK NAME ({langIdx + 1}/{NAME_SCRIPTS.length})</span>
                  </button>
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.42, delay: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <PixelAvatar
                    src={ghSync.avatarUrl}
                    theme={theme}
                    isLive={ghSync.status === 'live'}
                  />
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, delay: 0.14 }}
                className="mt-6 max-w-[54ch] text-lg leading-[1.45] text-[var(--ink-secondary)] sm:text-xl"
              >
                Turning ideas into{' '}
                <span className="font-serif-accent text-[1.28em] italic text-[var(--ink)]">
                  working software
                </span>{' '}
                — from sign-language vision models and Android overlays to API guards and campus
                tools. Always learning, shipping, and breaking hard problems down.
              </motion.p>

              {/* Inline quick actions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <a
                  href="#systems"
                  onClick={() => playTick('confirm')}
                  className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.12em] text-white transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <span>01 · INSPECT SYSTEMS</span>
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    playTick('switch');
                    onOpenConsole();
                  }}
                  className="inline-flex items-center gap-2 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-5 py-2.5 font-mono-tech text-xs uppercase tracking-[0.12em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>OPEN SHELL</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-2 border border-[var(--line)] bg-transparent px-4 py-2.5 font-mono-tech text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {copiedPhone ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[var(--ok)]" />
                      <span className="text-[var(--ok)]">COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{PROFILE.phone}</span>
                    </>
                  )}
                </button>
              </motion.div>
            </div>

            {/* Bottom Key Telemetry Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.26 }}
              className="mt-10 grid grid-cols-2 border border-[var(--line)] bg-[var(--bg)] sm:grid-cols-4"
            >
              {[
                { label: 'PUBLIC REPOS', value: String(ghSync.repos.length).padStart(2, '0'), sub: `${ghSync.totalStars} ★ on GitHub` },
                { label: 'LEETCODE AC', value: `${LEETCODE_STATS.solved.all}`, sub: `${LEETCODE_STATS.streak}d streak` },
                { label: 'CODEFORCES', value: `${CODEFORCES_STATS.accepted}/${CODEFORCES_STATS.totalSubmissions}`, sub: 'iLikeBiryani' },
                { label: 'BSC IT CGPA', value: '8.8', sub: 'Dahanukar, Vile Parle' },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`p-3.5 sm:p-4 ${
                    idx !== 0 ? 'border-l border-[var(--line)]' : ''
                  } ${idx >= 2 ? 'border-t border-[var(--line)] sm:border-t-0' : ''}`}
                >
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-mono-tech text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[26px]">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 font-mono-tech text-[10px] text-[var(--ink-muted)]">
                    {stat.sub}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right column: Interactive ASCII Console Frame */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.2, 0.8, 0.2, 1] }}
            className="lg:col-span-5"
          >
            <DraftingCell
              crosshairs
              className="console-scanlines flex h-full flex-col bg-[var(--bg-elev)]/60"
            >
              {/* Console Header + Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--bg)] px-3 py-2">
                <div className="flex items-center gap-1" role="tablist" aria-label="Console view mode">
                  {(
                    [
                      { id: 'topology', label: 'TOPOLOGY' },
                      { id: 'transit', label: 'MUMBAI_LINE' },
                      { id: 'mesh', label: 'ASCII_3D' },
                    ] as Array<{ id: ConsoleView; label: string }>
                  ).map((tab) => {
                    const active = view === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          playTick('switch');
                          setView(tab.id);
                        }}
                        className={`relative px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                          active ? 'text-white' : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-console-tab"
                            transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                            className="absolute inset-0 bg-[var(--accent)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono-tech text-[10px] text-[var(--ink-faint)]">
                  TTY0 · 80x24
                </span>
              </div>

              <div className="relative flex-1 overflow-hidden">
                <AnimatePresence mode="wait">
                  {view === 'topology' && (
                    <motion.div
                      key="topology"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.16 }}
                      className="h-full"
                    >
                      <TopologyViewport onSelectProject={onSelectProject} />
                    </motion.div>
                  )}
                  {view === 'transit' && (
                    <motion.div
                      key="transit"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.16 }}
                      className="h-full"
                    >
                      <MumbaiTransitViewport />
                    </motion.div>
                  )}
                  {view === 'mesh' && (
                    <motion.div
                      key="mesh"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.16 }}
                      className="h-full"
                    >
                      <AsciiMeshViewport />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </DraftingCell>
          </motion.div>
        </div>
      </div>

      {/* Subtle technical marquee rail */}
      <div className="overflow-hidden border-t border-[var(--line)] bg-[var(--bg-elev)] py-2">
        <div className="animate-rail flex w-max items-center gap-8 whitespace-nowrap font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
          {Array.from({ length: 2 }).map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-8">
              {[
                'HANDSIGN · ISL CV STUDIO',
                'REELPILOT · ANDROID A11Y',
                'API-RATE-LIMITER · SPRING AOP',
                'QUERYBEE · DIALOGFLOW EDGE',
                'LEETCODE · 116 SOLVED · 51D STREAK',
                'CODEFORCES · iLikeBiryani · 16/17 AC',
                'NMITD DADAR · MCA Y1',
                'DAHANUKAR VILE PARLE · 8.8 CGPA',
              ].map((item) => (
                <span key={`${loopIdx}-${item}`} className="flex items-center gap-8">
                  <span>{item}</span>
                  <span className="text-[var(--accent)]">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
