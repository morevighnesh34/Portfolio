import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Shuffle, StepForward, RotateCcw } from 'lucide-react';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

type LabMode = 'bsearch' | 'bfs' | 'quicksort';

// ---------- 1. Binary Search ----------
const BS_ARRAY = [4, 9, 13, 18, 22, 27, 31, 36, 42, 49, 55, 61, 68, 74, 83, 91];

function BinarySearchPanel() {
  const [target, setTarget] = useState(55);
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(BS_ARRAY.length - 1);
  const [mid, setMid] = useState<number | null>(null);
  const [foundIdx, setFoundIdx] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [steps, setSteps] = useState<string[]>([`INIT: lo=0, hi=${BS_ARRAY.length - 1}, target=${target}`]);
  const [running, setRunning] = useState(false);

  const reset = useCallback((nextTarget = target) => {
    setRunning(false);
    setTarget(nextTarget);
    setLo(0);
    setHi(BS_ARRAY.length - 1);
    setMid(null);
    setFoundIdx(null);
    setDone(false);
    setSteps([`INIT: lo=0, hi=${BS_ARRAY.length - 1}, target=${nextTarget}`]);
  }, [target]);

  const stepOnce = useCallback(() => {
    if (done) return;
    if (lo > hi) {
      setDone(true);
      setRunning(false);
      setSteps((s) => [...s.slice(-4), `MISS: ${target} not in array`]);
      playTick('alert');
      return;
    }
    const m = (lo + hi) >> 1;
    setMid(m);
    const val = BS_ARRAY[m];
    if (val === target) {
      setFoundIdx(m);
      setDone(true);
      setRunning(false);
      setSteps((s) => [...s.slice(-4), `mid=${m} (val=${val}) == ${target} → FOUND in O(log n)`]);
      playTick('confirm');
    } else if (val < target) {
      setLo(m + 1);
      setSteps((s) => [...s.slice(-4), `mid=${m} (val=${val}) < ${target} → lo=${m + 1}`]);
      playTick('tap');
    } else {
      setHi(m - 1);
      setSteps((s) => [...s.slice(-4), `mid=${m} (val=${val}) > ${target} → hi=${m - 1}`]);
      playTick('tap');
    }
  }, [done, hi, lo, target]);

  useEffect(() => {
    if (!running || done) return;
    const id = window.setTimeout(stepOnce, 520);
    return () => window.clearTimeout(id);
  }, [running, done, stepOnce]);

  const maxVal = BS_ARRAY[BS_ARRAY.length - 1];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>CLICK ANY BAR TO SET TARGET · CURRENT: <strong className="text-[var(--accent)]">{target}</strong></span>
        <span>
          lo={lo} · hi={hi} · mid={mid ?? '—'} ·{' '}
          <strong className={foundIdx !== null ? 'text-[var(--ok)]' : 'text-[var(--ink)]'}>
            {foundIdx !== null ? `FOUND @ [${foundIdx}]` : done ? 'NOT FOUND' : 'READY'}
          </strong>
        </span>
      </div>

      {/* Bar Array */}
      <div
        className="grid h-44 items-end gap-1 border border-[var(--line)] bg-[var(--bg-elev)] px-2 pb-2 pt-4 sm:gap-1.5 sm:px-3"
        style={{ gridTemplateColumns: `repeat(${BS_ARRAY.length}, minmax(0, 1fr))` }}
      >
        {BS_ARRAY.map((val, idx) => {
          const inRange = idx >= lo && idx <= hi;
          const isMid = idx === mid;
          const isFound = idx === foundIdx;
          const isTarget = val === target;
          const pct = Math.max(16, (val / maxVal) * 100);
          return (
            <button
              key={val}
              type="button"
              onClick={() => {
                playTick('switch');
                reset(val);
              }}
              className="group flex h-full flex-col items-center justify-end gap-1 cursor-pointer"
              title={`Set target = ${val} (index ${idx})`}
            >
              <span className="font-mono-tech text-[8px] text-[var(--ink-faint)] sm:text-[9px]">
                {isFound ? '★' : isMid ? '▼' : isTarget ? '·' : ''}
              </span>
              <span
                style={{ height: `${pct}%` }}
                className={`w-full border transition-all duration-200 ${
                  isFound
                    ? 'border-[var(--ok)] bg-[var(--ok)]'
                    : isMid
                      ? 'border-[var(--accent)] bg-[var(--accent)]'
                      : isTarget && inRange
                        ? 'border-[var(--warn)] bg-[var(--warn)]/75'
                        : inRange
                          ? 'border-[var(--line-strong)] bg-[var(--ink-secondary)]/85 group-hover:bg-[var(--accent)]'
                          : 'border-[var(--line)] bg-[var(--line)]/45 opacity-35'
                }`}
              />
              <span className="hidden font-mono-tech text-[9px] text-[var(--ink-faint)] sm:inline">
                {val}
              </span>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            playTick('confirm');
            if (done) reset(target);
            setRunning((r) => !r);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.1em] text-white cursor-pointer"
        >
          {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {running ? 'PAUSE' : done ? 'REPLAY' : 'RUN'}
        </button>
        <button
          type="button"
          onClick={stepOnce}
          disabled={done || running}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer"
        >
          <StepForward className="h-3 w-3" />
          STEP
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('switch');
            const pick = BS_ARRAY[Math.floor(Math.random() * BS_ARRAY.length)];
            reset(pick);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
        >
          <Shuffle className="h-3 w-3" />
          RANDOM TARGET
        </button>
        <button
          type="button"
          onClick={() => {
            playTick('tap');
            reset(target);
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          RESET
        </button>
      </div>

      {/* Trace Log */}
      <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-3 font-mono-tech text-[10px] leading-[1.6] text-[var(--ink-secondary)]">
        {steps.map((line, i) => (
          <div key={`${i}-${line}`} className={i === steps.length - 1 ? 'text-[var(--ok)]' : 'text-[var(--ink-muted)]'}>
            &gt; {line}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- 2. BFS Shortest-Path Grid ----------
const ROWS = 9;
const COLS = 20;
const START_KEY = '4,1';
const END_KEY = '4,18';

function defaultWalls(): Set<string> {
  return new Set([
    '1,6', '2,6', '3,6', '4,6', '5,6', '6,6',
    '2,10', '3,10', '4,10', '5,10', '6,10', '7,10',
    '1,14', '2,14', '3,14', '4,14', '5,14',
  ]);
}

function BfsMazePanel() {
  const [walls, setWalls] = useState<Set<string>>(() => defaultWalls());
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [path, setPath] = useState<Set<string>>(new Set());
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Click cells to toggle walls, then run BFS shortest-path.');
  const timerRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const toggleWall = (r: number, c: number) => {
    const key = `${r},${c}`;
    if (key === START_KEY || key === END_KEY || running) return;
    playTick('tap');
    setVisited(new Set());
    setPath(new Set());
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const runBfs = () => {
    clearTimers();
    setVisited(new Set());
    setPath(new Set());
    setRunning(true);
    playTick('confirm');

    const queue: string[] = [START_KEY];
    const seen = new Set<string>([START_KEY]);
    const parent = new Map<string, string>();
    const order: string[] = [];
    let found = false;

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur !== START_KEY && cur !== END_KEY) order.push(cur);
      if (cur === END_KEY) {
        found = true;
        break;
      }
      const [r, c] = cur.split(',').map(Number);
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        const nk = `${nr},${nc}`;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        if (seen.has(nk) || walls.has(nk)) continue;
        seen.add(nk);
        parent.set(nk, cur);
        queue.push(nk);
      }
    }

    const shortest: string[] = [];
    if (found) {
      let node = parent.get(END_KEY);
      while (node && node !== START_KEY) {
        shortest.push(node);
        node = parent.get(node);
      }
      shortest.reverse();
    }

    const visAccum = new Set<string>();
    const chunk = 3;
    let delay = 0;

    for (let i = 0; i < order.length; i += chunk) {
      const slice = order.slice(i, i + chunk);
      delay += 22;
      const t = window.setTimeout(() => {
        slice.forEach((k) => visAccum.add(k));
        setVisited(new Set(visAccum));
      }, delay);
      timerRef.current.push(t);
    }

    const finalT = window.setTimeout(() => {
      if (found) {
        setPath(new Set(shortest));
        setStatus(`REACHED E · visited ${order.length} nodes · shortest path ${shortest.length + 1} steps`);
        playTick('confirm');
      } else {
        setStatus(`BLOCKED · visited ${order.length} nodes · no valid path to E`);
        playTick('alert');
      }
      setRunning(false);
    }, delay + 60);
    timerRef.current.push(finalT);
  };

  const randomMaze = () => {
    clearTimers();
    setRunning(false);
    setVisited(new Set());
    setPath(new Set());
    playTick('switch');
    const next = new Set<string>();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const key = `${r},${c}`;
        if (key === START_KEY || key === END_KEY) continue;
        if (Math.random() < 0.28) next.add(key);
      }
    }
    setWalls(next);
    setStatus('Random obstacle field generated — hit RUN BFS.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>S=START · E=EXIT · █=WALL · ·=VISITED · *=SHORTEST</span>
        <span className="text-[var(--ink)]">{status}</span>
      </div>

      <div className="overflow-x-auto border border-[var(--line)] bg-[var(--bg-elev)] p-2">
        <div
          className="grid gap-[2px]"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(16px, 1fr))` }}
        >
          {Array.from({ length: ROWS * COLS }).map((_, i) => {
            const r = Math.floor(i / COLS);
            const c = i % COLS;
            const key = `${r},${c}`;
            const isStart = key === START_KEY;
            const isEnd = key === END_KEY;
            const isWall = walls.has(key);
            const isPath = path.has(key);
            const isVis = visited.has(key);

            let glyph = '';
            let cls = 'bg-[var(--bg)] text-[var(--ink-faint)] hover:border-[var(--accent)]';
            if (isStart) {
              glyph = 'S';
              cls = 'bg-[var(--ok)] text-black font-bold';
            } else if (isEnd) {
              glyph = 'E';
              cls = 'bg-[var(--accent)] text-white font-bold';
            } else if (isWall) {
              glyph = '█';
              cls = 'bg-[var(--line-strong)] text-[var(--ink-muted)]';
            } else if (isPath) {
              glyph = '*';
              cls = 'bg-[var(--ok-soft)] text-[var(--ok)] font-bold border-[var(--ok)]';
            } else if (isVis) {
              glyph = '·';
              cls = 'bg-[var(--accent-soft)] text-[var(--accent)]';
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => toggleWall(r, c)}
                className={`flex aspect-square items-center justify-center border border-[var(--line)] font-mono-tech text-[10px] transition-colors cursor-pointer ${cls}`}
                aria-label={`Grid cell ${r},${c}`}
              >
                {glyph}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={runBfs}
          disabled={running}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-50 cursor-pointer"
        >
          <Play className="h-3 w-3" />
          RUN BFS
        </button>
        <button
          type="button"
          onClick={randomMaze}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
        >
          <Shuffle className="h-3 w-3" />
          RANDOMIZE
        </button>
        <button
          type="button"
          onClick={() => {
            clearTimers();
            setRunning(false);
            setWalls(defaultWalls());
            setVisited(new Set());
            setPath(new Set());
            setStatus('Default maze restored.');
            playTick('tap');
          }}
          className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          DEFAULT
        </button>
      </div>
    </div>
  );
}

// ---------- 3. Quicksort Trace ----------
interface SortSnap {
  arr: number[];
  pivot: number;
  compare: number[];
  sorted: number[];
  comps: number;
  swaps: number;
}

function makeArray(): number[] {
  return Array.from({ length: 18 }, () => Math.floor(Math.random() * 82) + 12);
}

function buildQuickSortFrames(input: number[]): SortSnap[] {
  const a = [...input];
  const frames: SortSnap[] = [];
  const sortedSet = new Set<number>();
  let comps = 0;
  let swaps = 0;

  const snap = (pivot: number, compare: number[]) => {
    frames.push({
      arr: [...a],
      pivot,
      compare,
      sorted: [...sortedSet],
      comps,
      swaps,
    });
  };

  const partition = (lo: number, hi: number) => {
    const pv = a[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      comps++;
      snap(hi, [i, j]);
      if (a[j] < pv) {
        [a[i], a[j]] = [a[j], a[i]];
        swaps++;
        snap(hi, [i, j]);
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]];
    swaps++;
    sortedSet.add(i);
    snap(i, []);
    return i;
  };

  const qs = (lo: number, hi: number) => {
    if (lo > hi) return;
    if (lo === hi) {
      sortedSet.add(lo);
      snap(-1, []);
      return;
    }
    const p = partition(lo, hi);
    qs(lo, p - 1);
    qs(p + 1, hi);
  };

  qs(0, a.length - 1);
  return frames;
}

function QuickSortPanel() {
  const [baseArr, setBaseArr] = useState<number[]>(() => [48, 22, 87, 15, 63, 39, 91, 29, 54, 72, 18, 68, 34, 81, 25, 59, 44, 76]);
  const [frame, setFrame] = useState<SortSnap>({
    arr: [48, 22, 87, 15, 63, 39, 91, 29, 54, 72, 18, 68, 34, 81, 25, 59, 44, 76],
    pivot: -1,
    compare: [],
    sorted: [],
    comps: 0,
    swaps: 0,
  });
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const stop = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setRunning(false);
  };

  const shuffle = () => {
    stop();
    playTick('switch');
    const next = makeArray();
    setBaseArr(next);
    setFrame({ arr: next, pivot: -1, compare: [], sorted: [], comps: 0, swaps: 0 });
  };

  const runSort = () => {
    stop();
    playTick('confirm');
    const snaps = buildQuickSortFrames(baseArr);
    setRunning(true);
    let idx = 0;

    const advance = () => {
      if (idx >= snaps.length) {
        setRunning(false);
        playTick('confirm');
        return;
      }
      setFrame(snaps[idx]);
      idx++;
      timerRef.current = window.setTimeout(advance, 55);
    };
    advance();
  };

  const maxV = Math.max(...frame.arr, 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] text-[var(--ink-muted)]">
        <span>LOMUTO PARTITION · PIVOT=VERMILION · COMPARE=AMBER · SORTED=GREEN</span>
        <span>
          COMPS: <strong className="text-[var(--ink)]">{frame.comps}</strong> · SWAPS:{' '}
          <strong className="text-[var(--ink)]">{frame.swaps}</strong>
        </span>
      </div>

      <div
        className="grid h-44 items-end gap-1 border border-[var(--line)] bg-[var(--bg-elev)] px-2 pb-2 pt-4 sm:gap-1.5 sm:px-3"
        style={{ gridTemplateColumns: `repeat(${frame.arr.length}, minmax(0, 1fr))` }}
      >
        {frame.arr.map((val, idx) => {
          const isSorted = frame.sorted.includes(idx);
          const isPivot = frame.pivot === idx;
          const isCmp = frame.compare.includes(idx);
          return (
            <div key={idx} className="flex h-full flex-col items-center justify-end gap-1">
              <span
                style={{ height: `${Math.max(12, (val / maxV) * 100)}%` }}
                className={`w-full border transition-all duration-75 ${
                  isPivot
                    ? 'border-[var(--accent)] bg-[var(--accent)]'
                    : isCmp
                      ? 'border-[var(--warn)] bg-[var(--warn)]'
                      : isSorted
                        ? 'border-[var(--ok)] bg-[var(--ok)]'
                        : 'border-[var(--line-strong)] bg-[var(--ink-secondary)]/75'
                }`}
              />
              <span className="hidden font-mono-tech text-[8px] text-[var(--ink-faint)] sm:inline">
                {val}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={runSort}
          disabled={running}
          className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.1em] text-white disabled:opacity-50 cursor-pointer"
        >
          <Play className="h-3 w-3" />
          {running ? 'SORTING…' : 'RUN QUICKSORT'}
        </button>
        <button
          type="button"
          onClick={shuffle}
          className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono-tech text-[10px] uppercase text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
        >
          <Shuffle className="h-3 w-3" />
          SHUFFLE
        </button>
      </div>
    </div>
  );
}

export function AlgoLab() {
  const [mode, setMode] = useState<LabMode>('bsearch');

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
        label="ALGO_LAB // INTERACTIVE COMPLEXITY SANDBOX"
        labelRight="ZERO LIBRARIES · PURE TS"
        className="console-scanlines bg-[var(--bg)]"
      >
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 border-b border-[var(--line)] pb-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                Live Algorithm Console
              </h3>
              <p className="mt-0.5 font-mono-tech text-[11px] text-[var(--ink-muted)]">
                Step through binary search, shortest-path BFS, and Lomuto quicksort directly on
                the grid.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Algorithm sandbox mode">
              {(
                [
                  { id: 'bsearch', label: 'BINARY_SEARCH' },
                  { id: 'bfs', label: 'BFS_MAZE' },
                  { id: 'quicksort', label: 'QUICKSORT' },
                ] as Array<{ id: LabMode; label: string }>
              ).map((tab) => {
                const active = tab.id === mode;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      playTick('switch');
                      setMode(tab.id);
                    }}
                    className={`relative border px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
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
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {mode === 'bsearch' && <BinarySearchPanel />}
              {mode === 'bfs' && <BfsMazePanel />}
              {mode === 'quicksort' && <QuickSortPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </DraftingCell>
    </motion.div>
  );
}
