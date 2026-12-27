import { useState } from 'react';
import { Volume2, RotateCcw, Plus } from 'lucide-react';
import { playTick } from '../../utils/sound';

const MODES = [
  { id: 'az', label: 'A–Z (v3)', sample: 'H', alt: 'E / L / O' },
  { id: 'num', label: '0–9 (v1)', sample: '7', alt: '1–5 fallback' },
  { id: 'jz', label: 'Dynamic J/Z', sample: 'J', alt: 'motion buffer' },
  { id: 'word', label: 'Word Mode', sample: 'HELLO', alt: 'hands+face+pose' },
] as const;

export function HandSignSim() {
  const [confidence, setConfidence] = useState(0.88);
  const [modeIdx, setModeIdx] = useState(0);
  const [sentence, setSentence] = useState<string[]>(['NAMASTE']);
  const [lastEvent, setLastEvent] = useState('Awaiting commit…');

  const mode = MODES[modeIdx];

  const state =
    confidence >= 0.8
      ? { label: 'CONFIRMED', color: 'var(--ok)', bg: 'var(--ok-soft)', canCommit: true, note: 'Safe to append to sentence buffer.' }
      : confidence >= 0.55
        ? { label: 'TENTATIVE', color: 'var(--warn)', bg: 'var(--warn-soft)', canCommit: false, note: 'Hold steady — below auto-confirm gate.' }
        : confidence >= 0.3
          ? { label: 'UNCERTAIN', color: 'var(--accent)', bg: 'var(--accent-soft)', canCommit: false, note: 'Ambiguous landmarks; flagged in log.' }
          : { label: 'UNKNOWN', color: 'var(--bad)', bg: 'var(--bad-soft)', canCommit: false, note: 'Rejected — zero hallucinated output.' };

  const filled = Math.round(confidence * 20);
  const bar = `${'█'.repeat(filled)}${'░'.repeat(20 - filled)}`;

  const commitSign = () => {
    if (!state.canCommit) {
      playTick('alert');
      setLastEvent(`BLOCKED: "${mode.sample}" rejected at ${(confidence * 100).toFixed(0)}% (${state.label})`);
      return;
    }
    playTick('confirm');
    setSentence((prev) => [...prev.slice(-6), mode.sample]);
    setLastEvent(`COMMITTED: "${mode.sample}" via ${mode.label} (${(confidence * 100).toFixed(0)}%)`);
  };

  const speakSentence = () => {
    playTick('tap');
    const text = sentence.join(' ');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
      setLastEvent(`TTS_SPEAK: "${text}"`);
    } else {
      setLastEvent(`TTS_FALLBACK: "${text}"`);
    }
  };

  return (
    <div className="console-scanlines space-y-4 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span>SIM: HANDSIGN_CONFIDENCE_GATE</span>
        <span style={{ color: state.color }}>● {state.label}</span>
      </div>

      {/* Mode selector */}
      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              playTick('switch');
              setModeIdx(i);
            }}
            className={`border px-2.5 py-1 text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
              i === modeIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* ASCII pipeline schematic */}
      <pre className="overflow-x-auto border border-[var(--line)] bg-[var(--bg)] p-3 text-[10px] leading-[1.55] text-[var(--ink-secondary)] sm:text-[11px]">
{`[WEBCAM/LAN] ──► [MediaPipe 21-pt] ──► [${mode.label.padEnd(11)}]
                                              │
  TOKEN: "${mode.sample}" (${mode.alt})           ▼
  SCORE: [${bar}] ${(confidence * 100).toFixed(0).padStart(3)}%
  GATE : `}
        <span style={{ color: state.color, fontWeight: 700 }}>{state.label}</span>
        {`  →  ${state.note}`}
      </pre>

      {/* Industrial confidence fader */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.1em] text-[var(--ink-muted)]">
          <span>DRAG MODEL CONFIDENCE</span>
          <div className="flex gap-1.5">
            {[0.18, 0.42, 0.68, 0.93].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  playTick('tap');
                  setConfidence(preset);
                }}
                className="border border-[var(--line)] px-1.5 py-0.5 text-[9px] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
              >
                {preset.toFixed(2)}
              </button>
            ))}
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={confidence}
          onChange={(e) => setConfidence(parseFloat(e.target.value))}
          className="fader-input"
          aria-label="Simulated HandSign model confidence score"
        />
      </div>

      {/* Sentence buffer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-[var(--line)] bg-[var(--bg)] p-2.5">
        <div className="min-w-0 flex-1">
          <span className="text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            SENTENCE BUFFER:
          </span>
          <p className="mt-0.5 truncate text-xs font-semibold text-[var(--ink)]">
            {sentence.length ? sentence.join(' ') : '(empty)'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={commitSign}
            className="inline-flex items-center gap-1 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-2.5 py-1 text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <Plus className="h-3 w-3" />
            COMMIT
          </button>
          <button
            type="button"
            onClick={speakSentence}
            className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-1 text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            title="Speak sentence via browser TTS"
          >
            <Volume2 className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => {
              playTick('tap');
              setSentence([]);
              setLastEvent('BUFFER_CLEARED');
            }}
            className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-1 text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            title="Clear sentence buffer"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <p className="text-[10px] text-[var(--ink-faint)]">&gt; {lastEvent}</p>
    </div>
  );
}
