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
} from 'lucide-react';
import { SOLVED_ALGO_ENTRIES, type LcAlgoId } from '../data/leetcodeSolutions';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

// ---------- 1. LC #1541 Visualizer ----------
const PAREN_PRESETS = ['(()))', '))())(', '())', '(()))(()))'];

function BalanceParensViz() {
  const [input, setInput] = useState(PAREN_PRESETS[0]);
  const [idx, setIdx] = useState(-1);
  const [need, setNeed] = useState(0);
  const [insertions, setInsertions] = useState(0);
  const [log, setLog] = useState('Press RUN or STEP to trace greedy ")" pairing.');
  const [running, setRunning] = useState(false);

  const done = idx >= input.length - 1 && idx !== -1;

  const reset = (nextStr = input) => {
    setRunning(false);
    setInput(nextStr);
    setIdx(-1);
    setNeed(0);
    setInsertions(0);
    setLog(`Loaded "${nextStr}" — ready to scan left to right.`);
  };

  const stepOnce = useCallback(() => {
    const nextIdx = idx + 1;
    if (nextIdx >= input.length) {
      setRunning(false);
      playTick('confirm');
      setLog(`DONE: insertions (${insertions}) + leftover need (${need}) = ${insertions + need}`);
      return;
    }
    const ch = input[nextIdx];
    let nextNeed = need;
    let nextIns = insertions;
    let note = '';

    if (ch === '(') {
      if (nextNeed % 2 === 1) {
        nextIns++;
        nextNeed--;
        note = `odd need → insert ')', then '(' adds +2`;
      } else {
        note = `'(' opens pair → need += 2`;
      }
      nextNeed += 2;
    } else {
      nextNeed--;
      if (nextNeed < 0) {
        nextIns++;
        nextNeed = 1;
        note = `unmatched ')' → insert '(', still need 1 ')'`;
      } else {
        note = `matched ')' → need -= 1`;
      }
    }

    setIdx(nextIdx);
    setNeed(nextNeed);
    setInsertions(nextIns);
    if (nextIdx >= input.length - 1) {
      setRunning(false);
      setLog(
        `[i=${nextIdx}] '${ch}' · ${note} → DONE: ${nextIns} + ${nextNeed} = ${nextIns + nextNeed}`
      );
      playTick('confirm');
    } else {
      setLog(`[i=${nextIdx}] '${ch}' · ${note} · ins=${nextIns}, need=${nextNeed}`);
      playTick('tap');
    }
  }, [idx, input, insertions, need]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, 480);
    return () => window.clearTimeout(id);
  }, [running, done, stepOnce]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px]">
        <div className="flex flex-wrap gap-1.5">
          {PAREN_PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                playTick('switch');
                reset(p);
              }}
              className={`border px-2 py-0.5 transition-colors cursor-pointer ${
                input === p
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)]'
              }`}
            >
              "{p}"
            </button>
          ))}
        </div>
        <span className="text-[var(--ink-muted)]">
          ANS: <strong className="text-[var(--ok)]">{insertions + (done ? need : 0)}</strong>
        </span>
      </div>

      {/* Character Tape */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] p-4">
        {input.split('').map((ch, i) => {
          const isCur = i === idx;
          const isPast = i < idx;
          return (
            <div key={`${i}-${ch}`} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-10 w-10 items-center justify-center border font-mono-tech text-base font-bold transition-colors ${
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

      {/* Live Registers */}
      <div className="grid grid-cols-3 gap-2 font-mono-tech text-[11px]">
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2.5 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">PENDING ")" NEED</span>
          <strong className="text-lg text-[var(--warn)]">{need}</strong>
        </div>
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2.5 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">INSERTIONS</span>
          <strong className="text-lg text-[var(--accent)]">{insertions}</strong>
        </div>
        <div className="border border-[var(--line)] bg-[var(--bg)] p-2.5 text-center">
          <span className="block text-[9px] text-[var(--ink-faint)]">TOTAL COST</span>
          <strong className="text-lg text-[var(--ok)]">{insertions + need}</strong>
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

// ---------- 2. LC #111 Binary Tree BFS Visualizer ----------
const TREE_ORDER = [
  { id: '3', depth: 1, queue: '[9, 20]', note: 'Pop 3 (has children) → enqueue 9, 20', leaf: false },
  { id: '9', depth: 2, queue: '[20]', note: 'Pop 9 (no left, no right) → FIRST LEAF! Return depth 2', leaf: true },
];

function MinDepthTreeViz() {
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);

  const cur = step >= 0 ? TREE_ORDER[step] : null;
  const done = step >= TREE_ORDER.length - 1;

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(() => {
      const next = step + 1;
      setStep(next);
      if (next >= TREE_ORDER.length - 1) {
        setRunning(false);
        playTick('confirm');
      } else {
        playTick('tap');
      }
    }, 750);
    return () => window.clearTimeout(id);
  }, [running, step, done]);

  const nodeStyle = (id: string) => {
    if (cur?.id === id && cur.leaf) return 'border-[var(--ok)] bg-[var(--ok)] text-black font-bold';
    if (cur?.id === id) return 'border-[var(--accent)] bg-[var(--accent)] text-white font-bold';
    if (id === '3' && step >= 1) return 'border-[var(--ok)]/60 bg-[var(--ok-soft)] text-[var(--ok)]';
    if ((id === '9' || id === '20') && step >= 0)
      return 'border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]';
    return 'border-[var(--line-strong)] bg-[var(--bg-elev)] text-[var(--ink-secondary)]';
  };

  return (
    <div className="space-y-4">
      {/* Crisp Tree Topology Diagram */}
      <div className="border border-[var(--line)] bg-[var(--bg)] p-4 font-mono-tech text-xs">
        <div className="mb-2 flex items-center justify-between text-[10px] text-[var(--ink-faint)]">
          <span>TREE: [3, 9, 20, null, null, 15, 7]</span>
          <span>QUEUE: {cur ? cur.queue : '[3]'}</span>
        </div>

        <div className="mx-auto flex max-w-[300px] flex-col items-center gap-3 py-2">
          {/* Level 1 */}
          <div className="flex items-center gap-2">
            <span className={`flex h-9 w-9 items-center justify-center border ${nodeStyle('3')}`}>
              3
            </span>
            <span className="text-[9px] text-[var(--ink-faint)]">D=1</span>
          </div>
          <span className="text-[10px] text-[var(--line-strong)]">╱ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ╲</span>

          {/* Level 2 */}
          <div className="flex w-full items-center justify-around">
            <div className="flex flex-col items-center gap-1">
              <span className={`flex h-9 w-9 items-center justify-center border ${nodeStyle('9')}`}>
                9
              </span>
              <span className="text-[9px] text-[var(--ok)]">{step >= 1 ? '★ LEAF D=2' : 'D=2'}</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className={`flex h-9 w-9 items-center justify-center border ${nodeStyle('20')}`}>
                20
              </span>
              <span className="text-[9px] text-[var(--ink-faint)]">skipped</span>
            </div>
          </div>

          <span className="ml-24 text-[10px] text-[var(--line-strong)]">╱ &nbsp;&nbsp; ╲</span>

          {/* Level 3 (never visited because BFS exits early!) */}
          <div className="ml-24 flex items-center gap-6 opacity-45">
            <span className={`flex h-8 w-8 items-center justify-center border text-[11px] ${nodeStyle('15')}`}>
              15
            </span>
            <span className={`flex h-8 w-8 items-center justify-center border text-[11px] ${nodeStyle('7')}`}>
              7
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) setStep(-1);
            setRunning(true);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase text-white cursor-pointer"
        >
          <Play className="h-3 w-3" />
          {done ? 'REPLAY BFS' : 'RUN BFS'}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!done) {
              setStep((s) => s + 1);
              playTick('tap');
            }
          }}
          disabled={done}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setStep(-1);
            playTick('tap');
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {cur ? cur.note : 'BFS stops at the shallowest leaf — nodes 15 & 7 never even need visiting.'}
      </p>
    </div>
  );
}

// ---------- 3. LC #441 Arranging Coins Visualizer ----------
const COIN_PRESETS = [5, 8, 12, 18, 25];

function ArrangingCoinsViz() {
  const [n, setN] = useState(12);
  const [lo, setLo] = useState(1);
  const [hi, setHi] = useState(12);
  const [mid, setMid] = useState<number | null>(null);
  const [ans, setAns] = useState(0);
  const [done, setDone] = useState(false);
  const [log, setLog] = useState('Click STEP or RUN to binary-search full staircase rows.');
  const [running, setRunning] = useState(false);

  const reset = (nextN = n) => {
    setRunning(false);
    setN(nextN);
    setLo(1);
    setHi(nextN);
    setMid(null);
    setAns(0);
    setDone(false);
    setLog(`Target n=${nextN} coins · searching k in [1, ${nextN}]`);
  };

  const stepOnce = useCallback(() => {
    if (done) return;
    if (lo > hi) {
      setDone(true);
      setRunning(false);
      setLog(`FOUND: ${ans} complete rows (${(ans * (ans + 1)) / 2} used, ${n - (ans * (ans + 1)) / 2} left over)`);
      playTick('confirm');
      return;
    }
    const m = Math.floor((lo + hi) / 2);
    const need = (m * (m + 1)) / 2;
    setMid(m);
    if (need <= n) {
      setAns(m);
      setLo(m + 1);
      setLog(`mid=${m} → ${m}·${m + 1}/2 = ${need} <= ${n} ✓ (ans=${m}, lo=${m + 1})`);
      playTick('tap');
    } else {
      setHi(m - 1);
      setLog(`mid=${m} → ${m}·${m + 1}/2 = ${need} > ${n} ✗ (hi=${m - 1})`);
      playTick('tap');
    }
  }, [ans, done, hi, lo, n]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, 520);
    return () => window.clearTimeout(id);
  }, [running, done, stepOnce]);

  const maxRows = Math.floor((Math.sqrt(1 + 8 * n) - 1) / 2) + 1;
  let used = 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px]">
        <div className="flex flex-wrap gap-1.5">
          {COIN_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                playTick('switch');
                reset(preset);
              }}
              className={`border px-2 py-0.5 cursor-pointer ${
                n === preset
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)]'
              }`}
            >
              n={preset}
            </button>
          ))}
        </div>
        <span className="text-[var(--ink-muted)]">
          lo={lo} · hi={hi} · mid={mid ?? '—'} · ans=<strong className="text-[var(--ok)]">{ans}</strong>
        </span>
      </div>

      {/* Coin Staircase */}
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
              <div className="flex gap-1.5">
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

// ---------- 4. LC #455 Assign Cookies Visualizer ----------
const GREED = [1, 2, 3, 5];
const COOKIES = [1, 1, 3, 4, 6];

function AssignCookiesViz() {
  const [child, setChild] = useState(0);
  const [cookie, setCookie] = useState(0);
  const [matched, setMatched] = useState<Array<[number, number]>>([]);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState('Sorted g=[1,2,3,5], s=[1,1,3,4,6] — match greedily.');

  const done = child >= GREED.length || cookie >= COOKIES.length;

  const reset = () => {
    setRunning(false);
    setChild(0);
    setCookie(0);
    setMatched([]);
    setLog('Sorted g=[1,2,3,5], s=[1,1,3,4,6] — match greedily.');
  };

  const stepOnce = useCallback(() => {
    if (child >= GREED.length || cookie >= COOKIES.length) {
      setRunning(false);
      return;
    }
    if (COOKIES[cookie] >= GREED[child]) {
      setMatched((m) => [...m, [child, cookie]]);
      setLog(`s[${cookie}]=${COOKIES[cookie]} >= g[${child}]=${GREED[child]} → MATCH! child++, cookie++`);
      const nc = child + 1;
      const nk = cookie + 1;
      setChild(nc);
      setCookie(nk);
      if (nc >= GREED.length || nk >= COOKIES.length) setRunning(false);
      playTick('confirm');
    } else {
      setLog(`s[${cookie}]=${COOKIES[cookie]} < g[${child}]=${GREED[child]} → too small, cookie++`);
      const nk = cookie + 1;
      setCookie(nk);
      if (nk >= COOKIES.length) setRunning(false);
      playTick('tap');
    }
  }, [child, cookie]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, 580);
    return () => window.clearTimeout(id);
  }, [running, done, stepOnce]);

  const matchedChildren = new Set(matched.map(([c]) => c));
  const matchedCookies = new Set(matched.map(([, k]) => k));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 border border-[var(--line)] bg-[var(--bg)] p-4 font-mono-tech text-[11px] sm:grid-cols-2">
        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            CHILDREN GREED (g)
          </span>
          <div className="space-y-1.5">
            {GREED.map((g, i) => {
              const isCur = !done && i === child;
              const isOk = matchedChildren.has(i);
              return (
                <div key={i} className="flex items-center gap-2">
                  <span className={`w-8 text-[10px] ${isCur ? 'text-[var(--accent)] font-bold' : 'text-[var(--ink-faint)]'}`}>
                    g[{i}]
                  </span>
                  <div className="h-5 flex-1 border border-[var(--line)] bg-[var(--bg-elev)]">
                    <div
                      style={{ width: `${(g / 6) * 100}%` }}
                      className={`flex h-full items-center justify-end pr-1.5 text-[10px] font-bold transition-colors ${
                        isOk
                          ? 'bg-[var(--ok)] text-black'
                          : isCur
                            ? 'bg-[var(--accent)] text-white'
                            : 'bg-[var(--line-strong)] text-[var(--ink)]'
                      }`}
                    >
                      {g}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
            COOKIE SIZES (s)
          </span>
          <div className="space-y-1.5">
            {COOKIES.map((s, j) => {
              const isCur = !done && j === cookie;
              const isOk = matchedCookies.has(j);
              const isSkip = !isOk && j < cookie;
              return (
                <div key={j} className="flex items-center gap-2">
                  <span className={`w-8 text-[10px] ${isCur ? 'text-[var(--accent)] font-bold' : 'text-[var(--ink-faint)]'}`}>
                    s[{j}]
                  </span>
                  <div className="h-5 flex-1 border border-[var(--line)] bg-[var(--bg-elev)]">
                    <div
                      style={{ width: `${(s / 6) * 100}%` }}
                      className={`flex h-full items-center justify-end pr-1.5 text-[10px] font-bold transition-colors ${
                        isOk
                          ? 'bg-[var(--ok)] text-black'
                          : isCur
                            ? 'bg-[var(--warn)] text-black'
                            : isSkip
                              ? 'bg-[var(--line)]/50 text-[var(--ink-faint)] opacity-45'
                              : 'bg-[var(--line-strong)] text-[var(--ink)]'
                      }`}
                    >
                      {s}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTick('confirm');
              if (done) reset();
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
              reset();
            }}
            className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            RESET
          </button>
        </div>

        <span className="font-mono-tech text-xs text-[var(--ok)]">
          CONTENT: <strong>{matched.length}</strong> / {GREED.length}
        </span>
      </div>

      <p className="border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono-tech text-[10px] text-[var(--ok)]">
        &gt; {log}
      </p>
    </div>
  );
}

export function AlgoLab() {
  const [selectedId, setSelectedId] = useState<LcAlgoId>('lc1541');
  const [copied, setCopied] = useState(false);

  const entry = SOLVED_ALGO_ENTRIES.find((e) => e.id === selectedId) ?? SOLVED_ALGO_ENTRIES[0];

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
        label="ALGO_LAB // SOLVED LEETCODE WALKTHROUGHS"
        labelRight="CODE + LIVE VISUALIZER"
        className="console-scanlines bg-[var(--bg)]"
      >
        <div className="p-5 sm:p-6">
          {/* Header + 4 Problem Tabs */}
          <div className="mb-5 flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-4 lg:flex-row lg:items-end">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                Selected Solved Problems
              </h3>
              <p className="mt-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                Four popular problems accepted on LeetCode (`Vighnesh1234`) — code first, then
                interactive state graph.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Solved LeetCode problems">
              {SOLVED_ALGO_ENTRIES.map((item) => {
                const active = item.id === entry.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playTick('switch');
                      setSelectedId(item.id);
                      setCopied(false);
                    }}
                    className={`relative border px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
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
                    <span className="relative z-10">LC #{item.lcNumber}</span>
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
              {/* Active Problem Meta Row */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[10px]">
                    <span className="text-[var(--accent)] font-bold">#{entry.lcNumber}</span>
                    <span
                      className={`border px-1.5 py-0.5 uppercase ${
                        entry.difficulty === 'Medium'
                          ? 'border-[var(--warn)] text-[var(--warn)]'
                          : 'border-[var(--ok)] text-[var(--ok)]'
                      }`}
                    >
                      {entry.difficulty}
                    </span>
                    <span className="text-[var(--ink-faint)]">AC {entry.solvedDate}</span>
                    <span className="text-[var(--ink-faint)]">·</span>
                    <span className="text-[var(--ink-muted)]">
                      Time {entry.complexity.time} / Space {entry.complexity.space}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-lg font-semibold text-[var(--ink)]">
                    {entry.title}
                  </h4>
                  <p className="mt-1 max-w-[70ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {entry.idea}
                  </p>
                </div>

                <a
                  href={`https://leetcode.com/problems/${entry.slug}/`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  LEETCODE <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>

              {/* Code first, then interactive graph */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Code Panel */}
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
                  <pre className="flex-1 overflow-x-auto p-3.5 font-mono-tech text-[11px] leading-[1.6] text-[var(--ink-secondary)]">
                    <code>{entry.code}</code>
                  </pre>
                  <div className="border-t border-[var(--line)] px-3 py-2 font-mono-tech text-[9px] text-[var(--ink-faint)]">
                    LeetCode hides raw submission code behind login — edit{' '}
                    <span className="text-[var(--ink-muted)]">src/data/leetcodeSolutions.ts</span>{' '}
                    to drop in your exact submission.
                  </div>
                </div>

                {/* Live Graph / Visualizer Panel */}
                <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-4 lg:col-span-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                    <span>INTERACTIVE EXECUTION GRAPH</span>
                    <span className="text-[var(--accent)]">{entry.tags.join(' · ')}</span>
                  </div>
                  {entry.id === 'lc1541' && <BalanceParensViz />}
                  {entry.id === 'lc111' && <MinDepthTreeViz />}
                  {entry.id === 'lc441' && <ArrangingCoinsViz />}
                  {entry.id === 'lc455' && <AssignCookiesViz />}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </DraftingCell>
    </motion.div>
  );
}
