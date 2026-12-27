import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, Terminal, Copy, Check, ArrowUpRight } from 'lucide-react';
import { PROFILE, PROJECTS, LEETCODE_STATS, CODEFORCES_STATS, type ProjectId } from '../data/profile';
import { DraftingCell } from './AsciiFrame';
import { PixelAvatar } from './PixelAvatar';
import { playTick } from '../utils/sound';
import type { GitHubSyncData } from '../hooks/useGitHubSync';

type ConsoleView = 'topology' | 'transit' | 'signal';
type SignalMode = 'wave' | 'torus' | 'radar';

interface HeroSchematicProps {
  theme: 'dark' | 'light';
  ghSync: GitHubSyncData;
  onSelectProject: (id: ProjectId) => void;
  onCopy: (value: string, label: string) => void;
  onOpenConsole: () => void;
}

const ASCII_RAMP = ' .:-=+*#%@';

// 1) Interactive perspective ripple terrain
function renderWaveTerrain(t: number, px: number, py: number): string {
  const width = 50;
  const height = 19;
  const grid: string[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ' ')
  );

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x - width / 2) / 9.5;
      const ny = (y - height / 2) / 4.2;
      const dx = nx - px * 1.4;
      const dy = ny - py * 0.9;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const wave =
        Math.sin(dist * 2.5 - t * 2.4) * Math.exp(-dist * 0.16) +
        0.35 * Math.cos(nx * 1.6 + t * 1.1) * Math.sin(ny * 1.9 - t * 0.8);
      const norm = Math.max(0, Math.min(1, (wave + 1.05) / 2.1));
      const idx = Math.floor(norm * (ASCII_RAMP.length - 1));
      grid[y][x] = norm < 0.14 ? ' ' : ASCII_RAMP[idx];
    }
  }
  return grid.map((r) => r.join('')).join('\n');
}

// 2) Classic spinning ASCII Torus (Lambertian shading)
function renderTorus(A: number, B: number): string {
  const width = 50;
  const height = 19;
  const output: string[] = Array(width * height).fill(' ');
  const zbuf: number[] = Array(width * height).fill(0);
  const chars = '.,-~:;=!*#$@';

  const cosA = Math.cos(A);
  const sinA = Math.sin(A);
  const cosB = Math.cos(B);
  const sinB = Math.sin(B);

  for (let theta = 0; theta < 6.283; theta += 0.1) {
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);
    for (let phi = 0; phi < 6.283; phi += 0.045) {
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);
      const circleX = cosT + 2;
      const circleY = sinT;
      const x = circleX * (cosB * cosP + sinA * sinB * sinP) - circleY * cosA * sinB;
      const y = circleX * (sinB * cosP - sinA * cosB * sinP) + circleY * cosA * cosB;
      const z = 5.1 + cosA * circleX * sinP + circleY * sinA;
      const ooz = 1 / z;
      const xp = Math.floor(width / 2 + 23 * ooz * x);
      const yp = Math.floor(height / 2 - 11.5 * ooz * y);
      const lum =
        cosP * cosT * sinB -
        cosA * cosT * sinP -
        sinA * sinT +
        cosB * (cosA * sinT - cosT * sinA * sinP);
      if (xp >= 0 && xp < width && yp >= 0 && yp < height) {
        const pos = xp + yp * width;
        if (ooz > zbuf[pos]) {
          zbuf[pos] = ooz;
          const li = Math.max(0, Math.min(chars.length - 1, Math.floor(lum * 8)));
          output[pos] = chars[li];
        }
      }
    }
  }

  const lines: string[] = [];
  for (let y = 0; y < height; y++) {
    lines.push(output.slice(y * width, (y + 1) * width).join(''));
  }
  return lines.join('\n');
}

// 3) Mumbai Orbital / Scope Radar with real repo blips
const RADAR_BLIPS = [
  { label: 'HS', rx: 0.45, ry: -0.35 },
  { label: 'RP', rx: -0.52, ry: -0.25 },
  { label: 'RL', rx: 0.36, ry: 0.42 },
  { label: 'QB', rx: -0.32, ry: 0.38 },
];

function renderRadar(angle: number): string {
  const width = 50;
  const height = 19;
  const cx = width / 2;
  const cy = height / 2;
  const grid: string[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => ' ')
  );

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = (x - cx) / 2.2;
      const dy = y - cy;
      const r = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(r - 8.2) < 0.38 || Math.abs(r - 5.2) < 0.3 || Math.abs(r - 2.4) < 0.25) {
        grid[y][x] = '·';
      }
      if (r < 8.4) {
        const ptAngle = Math.atan2(dy, dx);
        let diff = angle - ptAngle;
        while (diff < 0) diff += Math.PI * 2;
        while (diff >= Math.PI * 2) diff -= Math.PI * 2;
        if (diff < 0.09) grid[y][x] = '#';
        else if (diff < 0.32) grid[y][x] = '+';
        else if (diff < 0.65) grid[y][x] = ':';
      }
    }
  }

  for (const b of RADAR_BLIPS) {
    const bx = Math.round(cx + b.rx * 16.5);
    const by = Math.round(cy + b.ry * 7.2);
    if (by >= 0 && by < height && bx >= 0 && bx + 2 < width) {
      grid[by][bx] = '@';
      grid[by][bx + 1] = b.label[0];
      grid[by][bx + 2] = b.label[1];
    }
  }

  grid[Math.floor(cy)][Math.floor(cx)] = '⊕';
  return grid.map((r) => r.join('')).join('\n');
}

function SignalLabViewport() {
  const [subMode, setSubMode] = useState<SignalMode>('wave');
  const [frame, setFrame] = useState(() => renderWaveTerrain(0, 0, 0));
  const pointerRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let t = 0;
    let rafId = 0;
    let lastTime = 0;

    const tick = (time: number) => {
      if (time - lastTime >= 42) {
        lastTime = time;
        t += 0.055;
        if (subMode === 'wave') {
          setFrame(renderWaveTerrain(t, pointerRef.current.x, pointerRef.current.y));
        } else if (subMode === 'torus') {
          setFrame(renderTorus(t * 1.15, t * 0.72));
        } else {
          setFrame(renderRadar((t * 1.45) % (Math.PI * 2)));
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [subMode]);

  return (
    <div
      ref={containerRef}
      onMouseMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="flex h-full min-h-[296px] flex-col justify-between p-4 select-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.12em]">
        <div className="flex gap-1">
          {(['wave', 'torus', 'radar'] as SignalMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                playTick('switch');
                setSubMode(m);
              }}
              className={`border px-2 py-0.5 text-[9px] uppercase cursor-pointer ${
                subMode === m
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold'
                  : 'border-[var(--line)] text-[var(--ink-faint)] hover:text-[var(--ink)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <span className="text-[var(--ink-faint)]">
          {subMode === 'wave' ? 'MOVE POINTER' : subMode === 'torus' ? 'DONUT.ASCII' : '19.07° N SCOPE'}
        </span>
      </div>

      <pre className="my-auto overflow-hidden text-center font-mono-tech text-[9.5px] leading-[1.18] text-[var(--ink-secondary)] sm:text-[10.5px]">
        {frame}
      </pre>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>
          {subMode === 'wave'
            ? 'RIPPLE INTERFERENCE FIELD'
            : subMode === 'torus'
              ? 'LAMBERTIAN 3D TORUS'
              : 'BLIPS: HS · RP · RL · QB'}
        </span>
        <span className="text-[var(--accent)]">PURE ASCII</span>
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

  const nodes: Array<{ id: ProjectId; code: string; name: string; runtime: string }> = [
    { id: 'handsign', code: '01', name: 'HandSign', runtime: 'PY·MP·TS' },
    { id: 'reelpilot', code: '02', name: 'ReelPilot', runtime: 'KT·A11Y' },
    { id: 'ratelimiter', code: '03', name: 'RateLimit', runtime: 'JAVA·AOP' },
    { id: 'querybee', code: '04', name: 'QueryBee', runtime: 'JS·DFLOW' },
  ];

  return (
    <div className="flex min-h-[296px] flex-col justify-between p-4">
      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>GRAPH: SYSTEMS_TOPOLOGY.MAP</span>
        <span className="text-[var(--ok)]">● 4/4 ONLINE</span>
      </div>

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
  return (
    <div className="flex min-h-[296px] flex-col justify-between p-4 font-mono-tech">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>PATH: 2021 ──► 2028</span>
        <span className="text-[var(--accent)]">5 MILESTONES</span>
      </div>

      <div className="my-auto space-y-2 py-2 text-[10px]">
        {[
          { yr: '2021', title: '10th SSC · St. Francis, Borivali', tag: 'DONE', active: false },
          { yr: '21–23', title: '12th Science · Abhinav, Bhayandar', tag: 'DONE', active: false },
          { yr: '23–26', title: 'BSc IT · Dahanukar, Vile Parle', tag: '8.8 CGPA', active: false },
          { yr: '2026', title: 'MAH-MCA-CET Entrance', tag: '96 %tile', active: false },
          { yr: '26–28', title: 'MCA · NMITD, Dadar', tag: 'PURSUING', active: true },
        ].map((stop) => (
          <div
            key={stop.title}
            className={`flex items-center justify-between gap-2 border px-2.5 py-1.5 ${
              stop.active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-secondary)]'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className={`shrink-0 ${stop.active ? 'text-[var(--accent)]' : 'text-[var(--ok)]'}`}>
                {stop.active ? '◉' : '●'}
              </span>
              <span className="shrink-0 text-[var(--ink-faint)]">{stop.yr}</span>
              <span className="truncate">{stop.title}</span>
            </span>
            <span
              className={`shrink-0 text-[9px] font-bold ${
                stop.active ? 'text-[var(--accent)]' : 'text-[var(--ok)]'
              }`}
            >
              {stop.tag}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>DSA: LC {LEETCODE_STATS.solved.all} · CF {CODEFORCES_STATS.accepted}</span>
        <span className="text-[var(--ok)]">STREAK {LEETCODE_STATS.streak}D</span>
      </div>
    </div>
  );
}

// 17 scripts featuring 10 Indian languages/scripts + 7 global scripts
const NAME_SCRIPTS = [
  { code: 'EN', label: 'English', line1: 'VIGHNESH', line2: 'MORE', rtl: false, indic: false },
  { code: 'MR', label: 'Marathi / Hindi', line1: 'विघ्नेश', line2: 'मोरे', rtl: false, indic: true },
  { code: 'GU', label: 'Gujarati', line1: 'વિઘ્નેશ', line2: 'મોરે', rtl: false, indic: true },
  { code: 'BN', label: 'Bengali', line1: 'বিঘ্নেশ', line2: 'মোরে', rtl: false, indic: true },
  { code: 'TA', label: 'Tamil', line1: 'விக்னேஷ்', line2: 'மோரே', rtl: false, indic: true },
  { code: 'TE', label: 'Telugu', line1: 'విఘ్నేశ్', line2: 'మోరే', rtl: false, indic: true },
  { code: 'KN', label: 'Kannada', line1: 'ವಿಘ್ನೇಶ್', line2: 'ಮೋರೆ', rtl: false, indic: true },
  { code: 'ML', label: 'Malayalam', line1: 'വിഘ്നേഷ്', line2: 'മോരെ', rtl: false, indic: true },
  { code: 'PA', label: 'Punjabi', line1: 'ਵਿਘਨੇਸ਼', line2: 'ਮੋਰੇ', rtl: false, indic: true },
  { code: 'OR', label: 'Odia', line1: 'ବିଘ୍ନେଶ', line2: 'ମୋରେ', rtl: false, indic: true },
  { code: 'UR', label: 'Urdu', line1: 'وگنیش', line2: 'مورے', rtl: true, indic: false },
  { code: 'JA', label: 'Japanese', line1: 'ヴィグネッシュ', line2: 'モレ', rtl: false, indic: false },
  { code: 'KO', label: 'Korean', line1: '비그네쉬', line2: '모레', rtl: false, indic: false },
  { code: 'AR', label: 'Arabic', line1: 'فيغنيش', line2: 'موري', rtl: true, indic: false },
  { code: 'RU', label: 'Russian', line1: 'ВИГНЕШ', line2: 'МОРЕ', rtl: false, indic: false },
  { code: 'EL', label: 'Greek', line1: 'ΒΙΓΚΝΕΣ', line2: 'ΜΟΡΕ', rtl: false, indic: false },
  { code: 'ZH', label: 'Mandarin', line1: '维格内什', line2: '莫雷', rtl: false, indic: false },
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
          {/* Left column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.05 }}
                className="mb-4 font-mono-tech text-xs uppercase tracking-[0.16em] text-[var(--accent)]"
              >
                MCA (2026–28) · NMITD &nbsp;/&nbsp; BSc IT 8.8 CGPA · CET 96 %tile
              </motion.p>

              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      playTick('switch');
                      setLangIdx((i) => (i + 1) % NAME_SCRIPTS.length);
                    }}
                    title="Click to cycle Indian & global scripts"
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
                        className={`font-display font-bold leading-[0.98] tracking-[-0.038em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] ${
                          currentName.code === 'EN'
                            ? 'text-[clamp(2.9rem,6.2vw,5.4rem)]'
                            : 'text-[clamp(2.2rem,4.7vw,4.1rem)]'
                        }`}
                        style={{
                          fontFamily:
                            currentName.code === 'MR'
                              ? '"Noto Sans Devanagari", "Space Grotesk", sans-serif'
                              : currentName.indic
                                ? '"Nirmala UI", "Noto Sans Devanagari", "Space Grotesk", sans-serif'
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
                    className="mt-2.5 inline-flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)] transition-colors hover:text-[var(--ink)] cursor-pointer"
                  >
                    <span className="border border-[var(--line-strong)] px-1.5 py-0.5 text-[9px] text-[var(--accent)]">
                      {currentName.code}
                    </span>
                    <span className="text-[var(--ink-muted)]">Vighnesh More</span>
                    <span>·</span>
                    <span>{currentName.label}</span>
                    <span>({langIdx + 1}/{NAME_SCRIPTS.length})</span>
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

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.26 }}
              className="mt-10 grid grid-cols-2 border border-[var(--line)] bg-[var(--bg)] sm:grid-cols-4"
            >
              {[
                { label: 'PUBLIC REPOS', value: String(ghSync.repos.length).padStart(2, '0'), sub: `${ghSync.totalStars} ★ on GitHub` },
                { label: 'LEETCODE AC', value: `${LEETCODE_STATS.solved.all}`, sub: `${LEETCODE_STATS.streak}d streak` },
                { label: 'MCA CET', value: '96%', sub: 'percentile · 2026' },
                { label: 'BSC IT CGPA', value: '8.8', sub: 'Dahanukar, 2023–26' },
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
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--bg)] px-3 py-2">
                <div className="flex items-center gap-1" role="tablist" aria-label="Console view mode">
                  {(
                    [
                      { id: 'topology', label: 'TOPOLOGY' },
                      { id: 'transit', label: 'EDU_PATH' },
                      { id: 'signal', label: 'SIGNAL_FX' },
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
                  {view === 'signal' && (
                    <motion.div
                      key="signal"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.16 }}
                      className="h-full"
                    >
                      <SignalLabViewport />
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
                'MCA CET 96 %TILE · NMITD 2026–28',
                'DAHANUKAR 2023–26 · 8.8 CGPA',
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
