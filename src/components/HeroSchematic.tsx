import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowDownRight, Terminal, Copy, Check, ArrowUpRight } from 'lucide-react';
import { PROFILE, PROJECTS, LEETCODE_STATS, CODEFORCES_STATS, GITHUB_STATS, type ProjectId } from '../data/profile';
import { DraftingCell } from './AsciiFrame';
import { PixelAvatar } from './PixelAvatar';
import { playTick } from '../utils/sound';
import type { GitHubSyncData } from '../hooks/useGitHubSync';

type ConsoleView = 'topology' | 'transit' | 'lab';
type LabMode = 'hand' | 'traffic' | 'pulse';

interface HeroSchematicProps {
  theme: 'dark' | 'light';
  ghSync: GitHubSyncData;
  onSelectProject: (id: ProjectId) => void;
  onCopy: (value: string, label: string) => void;
  onOpenConsole: () => void;
}

// Accurate MediaPipe 21-landmark hand bone topology
const HAND_BONES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // index
  [0, 9], [9, 10], [10, 11], [11, 12],  // middle
  [0, 13], [13, 14], [14, 15], [15, 16],// ring
  [0, 17], [17, 18], [18, 19], [19, 20],// pinky
  [5, 9], [9, 13], [13, 17],            // palm knuckles
];

const FINGERTIPS = new Set([4, 8, 12, 16, 20]);

interface HandPose {
  label: string;
  meaning: string;
  confidence: number;
  pts: Array<[number, number]>;
}

const HAND_POSES: HandPose[] = [
  {
    label: 'OPEN',
    meaning: 'HELLO / 5',
    confidence: 0.96,
    pts: [
      [50, 86],
      [38, 80], [29, 71], [22, 62], [17, 52],
      [41, 60], [38, 44], [36, 30], [35, 18],
      [49, 58], [49, 40], [49, 25], [49, 12],
      [57, 60], [59, 43], [61, 29], [63, 17],
      [65, 64], [70, 50], [74, 38], [78, 28],
    ],
  },
  {
    label: 'V_SIGN',
    meaning: 'VICTORY / 2',
    confidence: 0.93,
    pts: [
      [50, 86],
      [39, 80], [33, 71], [41, 64], [48, 61],
      [42, 60], [38, 44], [34, 29], [30, 16],
      [50, 58], [53, 42], [56, 27], [60, 14],
      [58, 61], [59, 55], [56, 62], [54, 68],
      [65, 65], [66, 59], [63, 66], [60, 71],
    ],
  },
  {
    label: 'POINT',
    meaning: 'INDEX / 1',
    confidence: 0.91,
    pts: [
      [50, 86],
      [39, 80], [34, 71], [41, 64], [47, 62],
      [42, 60], [41, 43], [41, 28], [41, 13],
      [50, 59], [51, 53], [49, 61], [48, 68],
      [58, 61], [58, 56], [56, 63], [54, 69],
      [65, 65], [65, 60], [63, 66], [61, 71],
    ],
  },
  {
    label: 'OK',
    meaning: 'CONFIRMED',
    confidence: 0.94,
    pts: [
      [50, 86],
      [38, 79], [30, 69], [28, 56], [35, 48],
      [41, 60], [36, 49], [34, 42], [36, 47],
      [49, 58], [51, 41], [53, 27], [55, 14],
      [57, 60], [61, 44], [64, 31], [67, 19],
      [65, 64], [71, 51], [76, 40], [80, 30],
    ],
  },
];

function HandSkeletonPane() {
  const [poseIdx, setPoseIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const pose = HAND_POSES[poseIdx];

  return (
    <div
      className="flex h-full flex-col justify-between gap-2"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setTilt({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 6,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 5,
        });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 font-mono-tech text-[9px]">
        <div className="flex gap-1">
          {HAND_POSES.map((p, i) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                playTick('switch');
                setPoseIdx(i);
              }}
              className={`border px-1.5 py-0.5 uppercase cursor-pointer ${
                i === poseIdx
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white font-bold'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-faint)] hover:text-[var(--ink)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-[var(--ok)]">● {(pose.confidence * 100).toFixed(0)}%</span>
      </div>

      <div className="relative mx-auto flex w-full max-w-[240px] flex-1 items-center justify-center py-1">
        <svg
          viewBox="0 0 100 100"
          className="h-[192px] w-[192px] overflow-visible"
          style={{
            transform: `translate(${tilt.x}px, ${tilt.y}px)`,
            transition: 'transform 160ms ease-out',
          }}
          role="img"
          aria-label={`MediaPipe 21-point hand landmark skeleton showing ${pose.meaning}`}
        >
          {/* Faint drafting reticle */}
          <line x1="8" y1="50" x2="92" y2="50" stroke="var(--line)" strokeDasharray="2 3" strokeWidth="0.6" />
          <line x1="50" y1="8" x2="50" y2="92" stroke="var(--line)" strokeDasharray="2 3" strokeWidth="0.6" />
          <rect x="10" y="6" width="80" height="86" fill="none" stroke="var(--line)" strokeWidth="0.6" />

          {/* Bones */}
          {HAND_BONES.map(([a, b]) => (
            <motion.line
              key={`${a}-${b}`}
              animate={{
                x1: pose.pts[a][0],
                y1: pose.pts[a][1],
                x2: pose.pts[b][0],
                y2: pose.pts[b][1],
              }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              stroke="var(--ink-secondary)"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          ))}

          {/* Landmarks 0..20 */}
          {pose.pts.map((pt, i) => {
            const isTip = FINGERTIPS.has(i);
            const isWrist = i === 0;
            return (
              <motion.circle
                key={i}
                animate={{ cx: pt[0], cy: pt[1] }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                r={isTip ? 2.6 : isWrist ? 2.8 : 1.7}
                fill={isTip ? 'var(--accent)' : isWrist ? 'var(--ok)' : 'var(--ink)'}
                stroke="var(--bg)"
                strokeWidth="0.6"
              />
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>HANDSIGN · 21-PT MEDIAPIPE</span>
        <span className="text-[var(--ok)]">CONFIRMED: {pose.meaning}</span>
      </div>
    </div>
  );
}

function TrafficScopePane() {
  const [bars, setBars] = useState<Array<{ h: number; blocked: boolean }>>(() => [
    { h: 28, blocked: false }, { h: 42, blocked: false }, { h: 35, blocked: false },
    { h: 55, blocked: false }, { h: 72, blocked: false }, { h: 94, blocked: true },
    { h: 98, blocked: true }, { h: 48, blocked: false }, { h: 36, blocked: false },
    { h: 64, blocked: false }, { h: 52, blocked: false }, { h: 40, blocked: false },
    { h: 31, blocked: false }, { h: 46, blocked: false }, { h: 58, blocked: false },
    { h: 38, blocked: false },
  ]);
  const [bursting, setBursting] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBars((prev) => {
        const isBlock = bursting > 0;
        const nextBar = isBlock
          ? { h: 90 + Math.floor(Math.random() * 10), blocked: true }
          : { h: 24 + Math.floor(Math.random() * 48), blocked: false };
        return [...prev.slice(1), nextBar];
      });
      if (bursting > 0) setBursting((b) => b - 1);
    }, 460);
    return () => window.clearInterval(id);
  }, [bursting]);

  const blockedCount = bars.filter((b) => b.blocked).length;

  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="flex items-center justify-between font-mono-tech text-[9px]">
        <span className="text-[var(--ink-faint)]">SPRING AOP · /api/otp</span>
        <button
          type="button"
          onClick={() => {
            playTick('alert');
            setBursting(4);
          }}
          className="border border-[var(--accent)] bg-[var(--accent-soft)] px-2 py-0.5 uppercase text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white cursor-pointer"
        >
          TRIGGER 429 BURST
        </button>
      </div>

      <div className="relative my-auto flex h-[176px] items-end gap-[4px] border border-[var(--line)] bg-[var(--bg)] p-3">
        {/* Threshold line */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[24%] border-t border-dashed border-[var(--bad)]/70"
          aria-hidden="true"
        >
          <span className="absolute right-2 -top-3 font-mono-tech text-[8px] text-[var(--bad)]">
            LIMIT
          </span>
        </div>

        {bars.map((b, i) => (
          <div
            key={i}
            style={{ height: `${b.h}%` }}
            className={`flex-1 transition-all duration-200 ${
              b.blocked ? 'bg-[var(--bad)]' : 'bg-[var(--ok)]/80'
            }`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>RATE-LIMITER · SLIDING WINDOW</span>
        <span className={blockedCount > 0 ? 'text-[var(--bad)]' : 'text-[var(--ok)]'}>
          {blockedCount}× 429 IN WINDOW
        </span>
      </div>
    </div>
  );
}

function ActivityPulsePane() {
  const days = GITHUB_STATS.recentDays.slice(-14);
  const maxGh = Math.max(1, ...days.map((d) => d.count));
  const lcSlice = LEETCODE_STATS.calendar.slice(-14);
  const maxLc = Math.max(1, ...lcSlice.map((d) => d.count));

  return (
    <div className="flex h-full flex-col justify-between gap-3 py-1">
      <div className="space-y-1.5">
        <div className="flex justify-between font-mono-tech text-[9px] uppercase text-[var(--ink-faint)]">
          <span>GITHUB COMMITS (LAST 14 ACTIVE)</span>
          <span className="text-[var(--ok)]">{GITHUB_STATS.commits} COMMITS</span>
        </div>
        <div className="flex h-[68px] items-end gap-[3px] border border-[var(--line)] bg-[var(--bg)] p-2">
          {days.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.count}`}
              style={{ height: `${Math.max(14, (d.count / maxGh) * 100)}%` }}
              className="flex-1 bg-[var(--ok)]/80"
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between font-mono-tech text-[9px] uppercase text-[var(--ink-faint)]">
          <span>LEETCODE RUN (LAST 14 ACTIVE)</span>
          <span className="text-[var(--accent)]">{LEETCODE_STATS.solved.all} SOLVED</span>
        </div>
        <div className="flex h-[68px] items-end gap-[3px] border border-[var(--line)] bg-[var(--bg)] p-2">
          {lcSlice.map((d) => (
            <div
              key={d.date}
              title={`${d.date}: ${d.count} subs`}
              style={{ height: `${Math.max(14, (d.count / maxLc) * 100)}%` }}
              className="flex-1 bg-[var(--accent)]/85"
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>VERIFIED TELEMETRY</span>
        <span className="text-[var(--ok)]">CF {CODEFORCES_STATS.accepted}/{CODEFORCES_STATS.totalSubmissions} AC</span>
      </div>
    </div>
  );
}

function LiveLabViewport() {
  const [subMode, setSubMode] = useState<LabMode>('hand');

  return (
    <div className="flex h-full min-h-[296px] flex-col justify-between gap-2.5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.12em]">
        <div className="flex gap-1">
          {(
            [
              { id: 'hand', label: 'HAND_21PT' },
              { id: 'traffic', label: 'TRAFFIC' },
              { id: 'pulse', label: 'PULSE' },
            ] as Array<{ id: LabMode; label: string }>
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                playTick('switch');
                setSubMode(m.id);
              }}
              className={`border px-2 py-0.5 text-[9px] uppercase cursor-pointer ${
                subMode === m.id
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-bold'
                  : 'border-[var(--line)] text-[var(--ink-faint)] hover:text-[var(--ink)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="text-[var(--ink-faint)]">LIVE</span>
      </div>

      <div className="flex-1">
        {subMode === 'hand' && <HandSkeletonPane />}
        {subMode === 'traffic' && <TrafficScopePane />}
        {subMode === 'pulse' && <ActivityPulsePane />}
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
    { id: 'cpuscheduler', code: '05', name: 'Scheduler', runtime: 'JAVA·DSA' },
  ];

  return (
    <div className="flex min-h-[296px] flex-col justify-between p-4">
      <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
        <span>GRAPH: SYSTEMS_TOPOLOGY.MAP</span>
        <span className="text-[var(--ok)]">● 5/5 ONLINE</span>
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
                      { id: 'lab', label: 'LIVE_LAB' },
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
                  {view === 'lab' && (
                    <motion.div
                      key="lab"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.16 }}
                      className="h-full"
                    >
                      <LiveLabViewport />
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
                'CPU-SCHEDULER · FCFS / RR / PQ',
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
