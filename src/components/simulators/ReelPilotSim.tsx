import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic } from 'lucide-react';
import { playTick } from '../../utils/sound';

type BindState = 'CONNECTED' | 'CONNECTING' | 'DISCONNECTED' | 'DISABLED';

const REELS = [
  'REEL #01 · DSA Binary Search Notes',
  'REEL #02 · Mumbai Local Time-Lapse',
  'REEL #03 · Jetpack Compose Tips',
  'REEL #04 · Spring AOP Architecture',
  'REEL #05 · Late Night Biryani Review',
];

const STATE_META: Record<BindState, { color: string; desc: string }> = {
  CONNECTED: {
    color: 'var(--ok)',
    desc: 'Live AccessibilityService binding callback received.',
  },
  CONNECTING: {
    color: 'var(--warn)',
    desc: 'Permission enabled; waiting within 15s grace period.',
  },
  DISCONNECTED: {
    color: 'var(--accent)',
    desc: 'No live binding inside 15s; passive 5s health check active.',
  },
  DISABLED: {
    color: 'var(--bad)',
    desc: 'Component absent from Android enabled-service list.',
  },
};

export function ReelPilotSim() {
  const [bindState, setBindState] = useState<BindState>('CONNECTED');
  const [feedIdx, setFeedIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [direction, setDirection] = useState(1);
  const [lastCmd, setLastCmd] = useState('say("next reel") or tap command');

  const execCommand = (cmd: string) => {
    if (bindState !== 'CONNECTED') {
      playTick('alert');
      setLastCmd(`IGNORED "${cmd}" — service state is ${bindState}`);
      return;
    }
    playTick('confirm');
    if (cmd === 'next reel') {
      setDirection(1);
      setFeedIdx((i) => (i + 1) % REELS.length);
      setLastCmd('VOICE → dispatchGesture(SWIPE_UP) → next item');
    } else if (cmd === 'previous') {
      setDirection(-1);
      setFeedIdx((i) => (i - 1 + REELS.length) % REELS.length);
      setLastCmd('VOICE → dispatchGesture(SWIPE_DOWN) → previous item');
    } else if (cmd === 'pause scrolling') {
      setPaused((p) => !p);
      setLastCmd(!paused ? 'AUTO_SCROLL → PAUSED' : 'AUTO_SCROLL → RESUMED');
    } else if (cmd === 'back') {
      setLastCmd('VOICE → performGlobalAction(GLOBAL_ACTION_BACK)');
    }
  };

  const meta = STATE_META[bindState];

  return (
    <div className="console-scanlines space-y-4 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span>SIM: REELPILOT_A11Y_GATEWAY</span>
        <span style={{ color: meta.color }}>● {bindState}</span>
      </div>

      {/* State machine selector */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {(['DISABLED', 'CONNECTING', 'CONNECTED', 'DISCONNECTED'] as BindState[]).map((s) => {
          const active = s === bindState;
          return (
            <button
              key={s}
              type="button"
              onClick={() => {
                playTick('switch');
                setBindState(s);
                setLastCmd(`STATE_TRANSITION → ${s}`);
              }}
              className={`border px-2 py-1 text-[9px] uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)] font-semibold'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
        {/* ASCII Vertical Feed Frame */}
        <div className="relative overflow-hidden border border-[var(--line-strong)] bg-[var(--bg)] p-3 sm:col-span-6">
          <div className="mb-2 flex items-center justify-between text-[9px] text-[var(--ink-faint)]">
            <span>┌─ FEED_VIEWPORT</span>
            <span>{paused ? 'PAUSED' : 'TIMER_ON'} ─┐</span>
          </div>

          <div className="relative h-24 overflow-hidden border border-dashed border-[var(--line)] px-3 py-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={feedIdx}
                initial={{ y: direction > 0 ? 44 : -44, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: direction > 0 ? -44 : 44, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex h-full flex-col justify-between"
              >
                <span className="text-[9px] uppercase tracking-[0.12em] text-[var(--accent)]">
                  OVERLAY: {bindState === 'CONNECTED' ? 'ARMED' : 'LOCKED'}
                </span>
                <p className="text-xs font-semibold leading-snug text-[var(--ink)]">
                  {REELS[feedIdx]}
                </p>
                <span className="text-[9px] text-[var(--ink-faint)]">
                  [{feedIdx + 1}/{REELS.length}] · Instagram/YT/FB safe-list
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-2 text-center text-[9px] text-[var(--ink-faint)]">
            └──── NO RECORDINGS STORED ────┘
          </div>
        </div>

        {/* Voice Command Console */}
        <div className="flex flex-col justify-between gap-2 sm:col-span-6">
          <div className="border border-[var(--line)] bg-[var(--bg)] p-2.5 text-[10px] text-[var(--ink-muted)]">
            <span className="text-[var(--ink-faint)]">BIND_RULE: </span>
            {meta.desc}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {['next reel', 'previous', 'pause scrolling', 'back'].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => execCommand(cmd)}
                className="flex items-center justify-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-2 py-2 text-[10px] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
              >
                <Mic className="h-3 w-3 shrink-0" />
                <span className="truncate">"{cmd}"</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-[10px] text-[var(--ink-faint)]">&gt; {lastCmd}</p>
    </div>
  );
}
