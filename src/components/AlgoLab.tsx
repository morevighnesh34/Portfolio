import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  StepForward,
  RotateCcw,
  Copy,
  Check,
  ArrowUpRight,
  Shuffle,
} from 'lucide-react';
import { SOLVED_ALGO_ENTRIES, type LcAlgoId } from '../data/leetcodeSolutions';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

const SPEEDS: Array<{ label: string; ms: number }> = [
  { label: 'SLOW', ms: 680 },
  { label: 'NORM', ms: 380 },
  { label: 'FAST', ms: 160 },
];

interface VizProps {
  speedMs: number;
  onActiveLine: (line: number | null) => void;
}

// ---------- 1. LC #42 Trapping Rain Water (HARD) ----------
const TRAP_PRESETS: Array<{ label: string; arr: number[] }> = [
  { label: 'CLASSIC', arr: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
  { label: 'VALLEY', arr: [4, 2, 0, 3, 2, 5, 1, 2, 3, 0, 2, 4] },
  { label: 'TWIN', arr: [3, 0, 2, 0, 4, 1, 0, 3, 0, 2, 0, 3] },
];

function TrappingWaterViz({ speedMs, onActiveLine }: VizProps) {
  const [heights, setHeights] = useState<number[]>(TRAP_PRESETS[0].arr);
  const [l, setL] = useState(0);
  const [r, setR] = useState(TRAP_PRESETS[0].arr.length - 1);
  const [lMax, setLMax] = useState(0);
  const [rMax, setRMax] = useState(0);
  const [waterMap, setWaterMap] = useState<number[]>(() => Array(TRAP_PRESETS[0].arr.length).fill(0));
  const [totalWater, setTotalWater] = useState(0);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState('Click any bar to raise/cycle height (0–5), then RUN or STEP.');

  const done = l >= r;

  const reset = (arr = heights) => {
    setRunning(false);
    setHeights(arr);
    setL(0);
    setR(arr.length - 1);
    setLMax(0);
    setRMax(0);
    setWaterMap(Array(arr.length).fill(0));
    setTotalWater(0);
    onActiveLine(1);
    setLog(`Loaded ${arr.length} walls — pointers l=0, r=${arr.length - 1}.`);
  };

  const stepOnce = useCallback(() => {
    if (l >= r) {
      setRunning(false);
      onActiveLine(13);
      setLog(`DONE: total trapped rainwater = ${totalWater} units`);
      playTick('confirm');
      return;
    }

    if (heights[l] <= heights[r]) {
      const nextLMax = Math.max(lMax, heights[l]);
      const add = nextLMax - heights[l];
      setLMax(nextLMax);
      setWaterMap((prev) => {
        const next = [...prev];
        next[l] = add;
        return next;
      });
      setTotalWater((w) => w + add);
      onActiveLine(7);
      setLog(`h[l=${l}]=${heights[l]} <= h[r=${r}]=${heights[r]} → lMax=${nextLMax}, +${add} water, l++`);
      const nextL = l + 1;
      setL(nextL);
      if (nextL >= r) {
        setRunning(false);
        playTick('confirm');
      } else {
        playTick(add > 0 ? 'confirm' : 'tap');
      }
    } else {
      const nextRMax = Math.max(rMax, heights[r]);
      const add = nextRMax - heights[r];
      setRMax(nextRMax);
      setWaterMap((prev) => {
        const next = [...prev];
        next[r] = add;
        return next;
      });
      setTotalWater((w) => w + add);
      onActiveLine(10);
      setLog(`h[r=${r}]=${heights[r]} < h[l=${l}]=${heights[l]} → rMax=${nextRMax}, +${add} water, r--`);
      const nextR = r - 1;
      setR(nextR);
      if (l >= nextR) {
        setRunning(false);
        playTick('confirm');
      } else {
        playTick(add > 0 ? 'confirm' : 'tap');
      }
    }
  }, [heights, l, lMax, onActiveLine, r, rMax, totalWater]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, speedMs);
    return () => window.clearTimeout(id);
  }, [running, done, speedMs, stepOnce]);

  const cycleBar = (idx: number) => {
    if (running) return;
    playTick('tap');
    const next = [...heights];
    next[idx] = (next[idx] + 1) % 6;
    reset(next);
  };

  const maxH = Math.max(5, ...heights);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px]">
        <div className="flex flex-wrap gap-1.5">
          {TRAP_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                playTick('switch');
                reset(p.arr);
              }}
              className="border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              playTick('switch');
              reset(Array.from({ length: 12 }, () => Math.floor(Math.random() * 5)));
            }}
            className="inline-flex items-center gap-1 border border-[var(--line)] bg-[var(--bg)] px-2 py-0.5 text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
          >
            <Shuffle className="h-2.5 w-2.5" />
            RAND
          </button>
        </div>
        <span className="text-[var(--ink-muted)]">
          lMax=<strong className="text-[var(--ink)]">{lMax}</strong> · rMax=
          <strong className="text-[var(--ink)]">{rMax}</strong> · WATER=
          <strong className="text-[#38bdf8]">{totalWater}</strong>
        </span>
      </div>

      {/* Interactive Elevation Grid */}
      <div
        className="grid items-end gap-1 border border-[var(--line)] bg-[var(--bg)] px-2.5 pb-2 pt-4"
        style={{ gridTemplateColumns: `repeat(${heights.length}, minmax(0, 1fr))` }}
      >
        {heights.map((h, i) => {
          const w = waterMap[i] ?? 0;
          const isL = i === l && !done;
          const isR = i === r && !done;
          return (
            <button
              key={i}
              type="button"
              onClick={() => cycleBar(i)}
              title={`Index ${i}: height ${h}, trapped ${w}. Click to adjust height.`}
              className="group flex flex-col items-center justify-end cursor-pointer"
            >
              <span className="mb-1 font-mono-tech text-[9px] font-bold text-[var(--accent)]">
                {isL ? 'L' : isR ? 'R' : w > 0 ? `+${w}` : ''}
              </span>
              <div className="flex w-full flex-col-reverse gap-[2px]">
                {Array.from({ length: maxH }).map((__, level) => {
                  const isWall = level < h;
                  const isWater = !isWall && level < h + w;
                  return (
                    <span
                      key={level}
                      className={`h-4 w-full border transition-colors ${
                        isWall
                          ? isL || isR
                            ? 'border-[var(--accent)] bg-[var(--accent)]'
                            : 'border-[var(--line-strong)] bg-[var(--ink-secondary)]/80 group-hover:bg-[var(--ink)]'
                          : isWater
                            ? 'border-[#38bdf8] bg-[#38bdf8]/45'
                            : 'border-transparent bg-transparent'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="mt-1 font-mono-tech text-[9px] text-[var(--ink-faint)]">{h}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) reset(heights);
            setRunning((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-white cursor-pointer"
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'PAUSE' : done ? 'REPLAY' : 'RUN'}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={done || running}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('tap');
            reset(heights);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {log}
      </p>
    </div>
  );
}

// ---------- 2. LC #1541 Balance Parentheses (MEDIUM, VERIFIED AC) ----------
const PAREN_PRESETS = ['(()))', '))())(', '())', '(()))(()))'];

function BalanceParensViz({ speedMs, onActiveLine }: VizProps) {
  const [input, setInput] = useState(PAREN_PRESETS[0]);
  const [idx, setIdx] = useState(-1);
  const [need, setNeed] = useState(0);
  const [insertions, setInsertions] = useState(0);
  const [log, setLog] = useState('Type any custom string of "(" and ")" or pick a preset.');
  const [running, setRunning] = useState(false);

  const done = idx >= input.length - 1 && idx !== -1;

  const reset = (nextStr = input) => {
    const clean = nextStr.replace(/[^()]/g, '').slice(0, 14) || '()';
    setRunning(false);
    setInput(clean);
    setIdx(-1);
    setNeed(0);
    setInsertions(0);
    onActiveLine(1);
    setLog(`Loaded "${clean}" — ready to scan left to right.`);
  };

  const stepOnce = useCallback(() => {
    const nextIdx = idx + 1;
    if (nextIdx >= input.length) {
      setRunning(false);
      onActiveLine(16);
      setLog(`DONE: ins (${insertions}) + leftover need (${need}) = ${insertions + need}`);
      playTick('confirm');
      return;
    }
    const ch = input[nextIdx];
    let nextNeed = need;
    let nextIns = insertions;
    let note = '';
    let line = 4;

    if (ch === '(') {
      if (nextNeed % 2 === 1) {
        nextIns++;
        nextNeed--;
        line = 6;
        note = `odd need → insert ')', then '(' adds +2`;
      } else {
        line = 8;
        note = `'(' opens pair → need += 2`;
      }
      nextNeed += 2;
    } else {
      nextNeed--;
      if (nextNeed < 0) {
        nextIns++;
        nextNeed = 1;
        line = 12;
        note = `unmatched ')' → insert '(', still need 1 ')'`;
      } else {
        line = 10;
        note = `matched ')' → need -= 1`;
      }
    }

    onActiveLine(line);
    setIdx(nextIdx);
    setNeed(nextNeed);
    setInsertions(nextIns);
    if (nextIdx >= input.length - 1) {
      setRunning(false);
      setLog(`[i=${nextIdx}] '${ch}' · ${note} → DONE: ${nextIns + nextNeed}`);
      playTick('confirm');
    } else {
      setLog(`[i=${nextIdx}] '${ch}' · ${note}`);
      playTick('tap');
    }
  }, [idx, input, insertions, need, onActiveLine]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, speedMs);
    return () => window.clearTimeout(id);
  }, [running, done, speedMs, stepOnce]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
        <input
          type="text"
          value={input}
          onChange={(e) => reset(e.target.value)}
          maxLength={14}
          className="w-36 border border-[var(--line-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
          aria-label="Custom parentheses input string"
          placeholder="(()))"
        />
        {PAREN_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              playTick('switch');
              reset(p);
            }}
            className={`border px-2 py-1 cursor-pointer ${
              input === p
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] p-4">
        {input.split('').map((ch, i) => {
          const isCur = i === idx;
          const isPast = i < idx;
          return (
            <div key={`${i}-${ch}`} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-9 w-9 items-center justify-center border font-mono-tech text-sm font-bold transition-colors ${
                  isCur
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                    : isPast
                      ? 'border-[var(--ok)]/60 bg-[var(--ok-soft)] text-[var(--ok)]'
                      : 'border-[var(--line-strong)] bg-[var(--bg-elev)] text-[var(--ink)]'
                }`}
              >
                {ch}
              </span>
              <span className="font-mono-tech text-[9px] text-[var(--ink-faint)]">
                {isCur ? '▲' : i}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono-tech text-[11px]">
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">NEED ")"</span>
          <strong className="text-base text-[var(--warn)]">{need}</strong>
        </div>
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">INSERTIONS</span>
          <strong className="text-base text-[var(--accent)]">{insertions}</strong>
        </div>
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">RESULT</span>
          <strong className="text-base text-[var(--ok)]">{insertions + need}</strong>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) reset(input);
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-white cursor-pointer"
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'PAUSE' : done ? 'REPLAY' : 'RUN'}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={done || running}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('tap');
            reset(input);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {log}
      </p>
    </div>
  );
}

// ---------- 3. LC #322 Coin Change DP Table (MEDIUM) ----------
const COIN_SETS: Array<{ label: string; coins: number[]; amt: number }> = [
  { label: '[1,2,5]→11', coins: [1, 2, 5], amt: 11 },
  { label: '[1,3,4]→6', coins: [1, 3, 4], amt: 6 },
  { label: '[2,5,10]→12', coins: [2, 5, 10], amt: 12 },
];

function CoinChangeViz({ speedMs, onActiveLine }: VizProps) {
  const [setIdx, setSetIdx] = useState(0);
  const activeSet = COIN_SETS[setIdx];
  const INF = activeSet.amt + 1;

  const [dp, setDp] = useState<number[]>(() => [0, ...Array(activeSet.amt).fill(INF)]);
  const [curA, setCurA] = useState(1);
  const [fromIdx, setFromIdx] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState('Watch bottom-up DP build dp[0..amt] one amount at a time.');

  const done = curA > activeSet.amt;

  const reset = (nextIdx = setIdx) => {
    const s = COIN_SETS[nextIdx];
    const inf = s.amt + 1;
    setRunning(false);
    setSetIdx(nextIdx);
    setDp([0, ...Array(s.amt).fill(inf)]);
    setCurA(1);
    setFromIdx(null);
    onActiveLine(3);
    setLog(`Initialized dp[0]=0, rest=INF for coins=[${s.coins.join(',')}] target=${s.amt}.`);
  };

  const stepOnce = useCallback(() => {
    if (curA > activeSet.amt) {
      setRunning(false);
      onActiveLine(12);
      playTick('confirm');
      return;
    }
    let best = INF;
    let bestPrev: number | null = null;
    let bestCoin = 0;

    for (const c of activeSet.coins) {
      if (c <= curA && dp[curA - c] + 1 < best) {
        best = dp[curA - c] + 1;
        bestPrev = curA - c;
        bestCoin = c;
      }
    }

    setDp((prev) => {
      const next = [...prev];
      next[curA] = best;
      return next;
    });
    setFromIdx(bestPrev);
    onActiveLine(8);
    if (best > activeSet.amt) {
      setLog(`dp[${curA}] = INF (unreachable with [${activeSet.coins.join(',')}])`);
      playTick('alert');
    } else {
      setLog(`dp[${curA}] = 1 + dp[${bestPrev}] (coin ${bestCoin}) = ${best}`);
      playTick('tap');
    }
    const nextA = curA + 1;
    setCurA(nextA);
    if (nextA > activeSet.amt) {
      setRunning(false);
      onActiveLine(12);
      playTick('confirm');
    }
  }, [INF, activeSet.amt, activeSet.coins, curA, dp, onActiveLine]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, speedMs);
    return () => window.clearTimeout(id);
  }, [running, done, speedMs, stepOnce]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px]">
        <div className="flex flex-wrap gap-1.5">
          {COIN_SETS.map((s, idx) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                playTick('switch');
                reset(idx);
              }}
              className={`border px-2 py-0.5 cursor-pointer ${
                idx === setIdx
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="text-[var(--ok)]">
          ANS: <strong>{done ? (dp[activeSet.amt] > activeSet.amt ? -1 : dp[activeSet.amt]) : '…'}</strong>
        </span>
      </div>

      {/* DP Array Grid */}
      <div className="grid grid-cols-4 gap-1.5 border border-[var(--line)] bg-[var(--bg)] p-3 font-mono-tech sm:grid-cols-6 md:grid-cols-7">
        {dp.map((val, a) => {
          const isTarget = a === curA - 1 && curA > 1;
          const isSource = a === fromIdx;
          const isComputed = a < curA;
          const display = val > activeSet.amt ? '∞' : String(val);
          return (
            <div
              key={a}
              className={`border px-2 py-2 text-center transition-colors ${
                isTarget
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : isSource
                    ? 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]'
                    : isComputed
                      ? 'border-[var(--ok)]/60 bg-[var(--ok-soft)] text-[var(--ok)]'
                      : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-faint)]'
              }`}
            >
              <span className="block text-[9px] opacity-75">dp[{a}]</span>
              <span className="text-sm font-bold">{display}</span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) reset(setIdx);
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-white cursor-pointer"
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'PAUSE' : done ? 'REPLAY' : 'RUN'}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={done || running}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('tap');
            reset(setIdx);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {log}
      </p>
    </div>
  );
}

// ---------- 4. LC #441 Arranging Coins (EASY, VERIFIED AC) ----------
function ArrangingCoinsViz({ speedMs, onActiveLine }: VizProps) {
  const [n, setN] = useState(14);
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(14);
  const [mid, setMid] = useState<number | null>(null);
  const [ans, setAns] = useState(0);
  const [done, setDone] = useState(false);
  const [log, setLog] = useState('Drag the fader to change n, then RUN binary search.');
  const [running, setRunning] = useState(false);

  const reset = (nextN = n) => {
    setRunning(false);
    setN(nextN);
    setLo(1);
    setHi(nextN);
    setMid(null);
    setAns(0);
    setDone(false);
    onActiveLine(1);
    setLog(`Target n=${nextN} coins · searching k in [1, ${nextN}]`);
  };

  const stepOnce = useCallback(() => {
    if (done) return;
    if (lo > hi) {
      setDone(true);
      setRunning(false);
      onActiveLine(13);
      setLog(`FOUND: ${ans} complete rows (${(ans * (ans + 1)) / 2} used, ${n - (ans * (ans + 1)) / 2} left)`);
      playTick('confirm');
      return;
    }
    const m = Math.floor((lo + hi) / 2);
    const need = (m * (m + 1)) / 2;
    setMid(m);
    if (need <= n) {
      setAns(m);
      setLo(m + 1);
      onActiveLine(7);
      setLog(`mid=${m} → ${m}·${m + 1}/2 = ${need} <= ${n} ✓ (ans=${m}, lo=${m + 1})`);
      playTick('tap');
    } else {
      setHi(m - 1);
      onActiveLine(10);
      setLog(`mid=${m} → ${m}·${m + 1}/2 = ${need} > ${n} ✗ (hi=${m - 1})`);
      playTick('tap');
    }
  }, [ans, done, hi, lo, n, onActiveLine]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, speedMs);
    return () => window.clearTimeout(id);
  }, [running, done, speedMs, stepOnce]);

  const maxRows = Math.floor((Math.sqrt(1 + 8 * n) - 1) / 2) + 1;
  let used = 0;

  return (
    <div className="space-y-4">
      <div className="space-y-2 font-mono-tech text-[10px]">
        <div className="flex items-center justify-between text-[var(--ink-muted)]">
          <span>COINS (n = <strong className="text-[var(--accent)]">{n}</strong>)</span>
          <span>
            lo={lo} · hi={hi} · mid={mid ?? '—'} · ans=<strong className="text-[var(--ok)]">{ans}</strong>
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={28}
          value={n}
          onChange={(e) => reset(Number(e.target.value))}
          className="fader-input"
          aria-label="Number of coins n"
        />
      </div>

      <div className="space-y-1.5 border border-[var(--line)] bg-[var(--bg)] p-4 font-mono-tech text-[11px]">
        {Array.from({ length: Math.min(maxRows, 7) }).map((_, rIdx) => {
          const rowLen = rIdx + 1;
          const rowStart = used;
          used += rowLen;
          const filledInRow = Math.max(0, Math.min(rowLen, n - rowStart));
          const isComplete = filledInRow === rowLen;
          const isMidRow = mid === rowLen;
          return (
            <div key={rowLen} className="flex items-center gap-2">
              <span
                className={`w-10 text-[10px] ${
                  isMidRow ? 'font-bold text-[var(--accent)]' : 'text-[var(--ink-faint)]'
                }`}
              >
                R{rowLen}{isMidRow ? '◄' : ''}
              </span>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: rowLen }).map((__, cIdx) => {
                  const hasCoin = cIdx < filledInRow;
                  return (
                    <span
                      key={cIdx}
                      className={`flex h-4 w-4 items-center justify-center border text-[9px] ${
                        hasCoin
                          ? isComplete
                            ? 'border-[var(--ok)] bg-[var(--ok)]/20 text-[var(--ok)]'
                            : 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]'
                          : 'border-dashed border-[var(--line-strong)] text-[var(--ink-faint)]'
                      }`}
                    >
                      {hasCoin ? '●' : '·'}
                    </span>
                  );
                })}
              </div>
              <span className="ml-auto text-[9px] text-[var(--ink-faint)]">
                {isComplete ? 'FULL' : `${filledInRow}/${rowLen}`}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) reset(n);
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-white cursor-pointer"
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'PAUSE' : done ? 'REPLAY' : 'RUN'}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={done || running}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('tap');
            reset(n);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {log}
      </p>
    </div>
  );
}

export function AlgoLab() {
  const [selectedId, setSelectedId] = useState<LcAlgoId>('lc42');
  const [speedIdx, setSpeedIdx] = useState(1);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const entry = SOLVED_ALGO_ENTRIES.find((e) => e.id === selectedId) ?? SOLVED_ALGO_ENTRIES[0];
  const speedMs = SPEEDS[speedIdx].ms;

  const copyCode = () => {
    playTick('confirm');
    navigator.clipboard?.writeText(entry.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <motion.div
      id="algo-lab"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.38, delay: 0.08 }}
      className="mt-6"
    >
      <DraftingCell
        crosshairs
        label="ALGO_LAB // HARD · MEDIUM · EASY WALKTHROUGHS"
        labelRight="LIVE CODE-SYNC VISUALIZER"
        className="console-scanlines bg-[var(--bg)]"
      >
        <div className="p-5 sm:p-6">
          {/* Header + 4 Problem Tabs */}
          <div className="mb-5 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-4 lg:flex-row lg:items-end">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                Interactive Algorithm Lab
              </h3>
              <p className="mt-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                Hard, Medium &amp; Easy patterns matching solved LeetCode stats — edit inputs,
                step through code line-by-line.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Algorithm walkthroughs">
              {SOLVED_ALGO_ENTRIES.map((item) => {
                const active = item.id === entry.id;
                const diffColor =
                  item.difficulty === 'Hard'
                    ? 'text-[var(--bad)]'
                    : item.difficulty === 'Medium'
                      ? 'text-[var(--warn)]'
                      : 'text-[var(--ok)]';
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playTick('switch');
                      setSelectedId(item.id);
                      setActiveLine(null);
                      setCopied(false);
                    }}
                    className={`relative border px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg-elev)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="algolab-active-tab"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 bg-[var(--accent)]"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <span>#{item.lcNumber}</span>
                      <span className={active ? 'text-white/90' : diffColor}>
                        {item.difficulty[0]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="space-y-5"
            >
              {/* Meta + Speed control */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                    <span className="font-bold text-[var(--accent)]">LC #{entry.lcNumber}</span>
                    <span
                      className={`border px-1.5 py-0.5 uppercase ${
                        entry.difficulty === 'Hard'
                          ? 'border-[var(--bad)] text-[var(--bad)]'
                          : entry.difficulty === 'Medium'
                            ? 'border-[var(--warn)] text-[var(--warn)]'
                            : 'border-[var(--ok)] text-[var(--ok)]'
                      }`}
                    >
                      {entry.difficulty}
                    </span>
                    <span
                      className={`border px-1.5 py-0.5 ${
                        entry.verifiedAc
                          ? 'border-[var(--ok)]/60 bg-[var(--ok-soft)] text-[var(--ok)]'
                          : 'border-[var(--line-strong)] bg-[var(--bg-elev)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {entry.badgeLabel}
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {entry.complexity.time} / {entry.complexity.space}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-lg font-semibold text-[var(--ink)]">
                    {entry.title}
                  </h4>
                  <p className="mt-1 max-w-[70ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {entry.idea}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <div className="flex border border-[var(--line)] bg-[var(--bg-elev)] font-mono-tech text-[9px]">
                    {SPEEDS.map((s, idx) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => {
                          playTick('tap');
                          setSpeedIdx(idx);
                        }}
                        className={`px-2 py-1 uppercase cursor-pointer ${
                          speedIdx === idx
                            ? 'bg-[var(--accent)] text-white font-bold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <a
                    href={`https://leetcode.com/problems/${entry.slug}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1 font-mono-tech text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    LC <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              </div>

              {/* Synced Code Panel (left) + Live Graph Panel (right) */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="flex flex-col border border-[var(--line)] bg-[var(--bg-elev)] lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-[var(--line)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ink-faint)]">
                    <span>REFERENCE SOLUTION (C++)</span>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--ok)]" />
                          <span className="text-[var(--ok)]">COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          COPY
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="flex-1 overflow-x-auto py-2 font-mono-tech text-[11px] leading-[1.6]">
                    {entry.code.split('\n').map((line, i) => {
                      const isActive = activeLine === i;
                      return (
                        <div
                          key={i}
                          className={`flex px-3 transition-colors ${
                            isActive
                              ? 'border-l-2 border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--ink)]'
                              : 'border-l-2 border-transparent text-[var(--ink-secondary)]'
                          }`}
                        >
                          <span className="mr-3 w-4 shrink-0 select-none text-right text-[var(--ink-faint)]">
                            {i + 1}
                          </span>
                          <code className="whitespace-pre">{line}</code>
                        </div>
                      );
                    })}
                  </pre>
                  <div className="border-t border-[var(--line)] px-3 py-2 font-mono-tech text-[9px] text-[var(--ink-faint)]">
                    LeetCode keeps raw submission code private behind login — drop your own code in{' '}
                    <span className="text-[var(--ink-muted)]">src/data/leetcodeSolutions.ts</span>.
                  </div>
                </div>

                <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-4 lg:col-span-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span>INTERACTIVE EXECUTION GRAPH</span>
                    <span className="text-[var(--accent)]">{entry.tags.join(' · ')}</span>
                  </div>
                  {entry.id === 'lc42' && (
                    <TrappingWaterViz speedMs={speedMs} onActiveLine={setActiveLine} />
                  )}
                  {entry.id === 'lc1541' && (
                    <BalanceParensViz speedMs={speedMs} onActiveLine={setActiveLine} />
                  )}
                  {entry.id === 'lc322' && (
                    <CoinChangeViz speedMs={speedMs} onActiveLine={setActiveLine} />
                  )}
                  {entry.id === 'lc441' && (
                    <ArrangingCoinsViz speedMs={speedMs} onActiveLine={setActiveLine} />
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </DraftingCell>
    </motion.div>
  );
}
