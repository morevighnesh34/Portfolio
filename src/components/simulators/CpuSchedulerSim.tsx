import { useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { playTick } from '../../utils/sound';

type AlgoKind = 'fcfs' | 'priority' | 'rr';

interface SimProcess {
  id: number;
  name: string;
  arrival: number;
  burst: number;
  priority: number;
}

interface Segment {
  label: string;
  start: number;
  end: number;
}

interface RowResult {
  id: number;
  name: string;
  start: number;
  burst: number;
  completion: number;
  waiting: number;
  turnaround: number;
}

// Exact default dataset from CPUScheduler.java -> loadSampleProcesses()
const SAMPLE_PROCESSES: SimProcess[] = [
  { id: 1, name: 'Editor', arrival: 0, burst: 5, priority: 2 },
  { id: 2, name: 'Browser', arrival: 1, burst: 3, priority: 1 },
  { id: 3, name: 'Compiler', arrival: 2, burst: 8, priority: 4 },
  { id: 4, name: 'Music', arrival: 3, burst: 6, priority: 3 },
  { id: 5, name: 'Terminal', arrival: 4, burst: 2, priority: 1 },
];

const PID_COLORS: Record<string, string> = {
  P1: '#3b82f6',
  P2: '#10b981',
  P3: '#f59e0b',
  P4: '#a855f7',
  P5: '#ec4899',
  IDLE: '#52525b',
};

function runSchedule(algo: AlgoKind, quantum: number) {
  const timeline: Segment[] = [];
  const results: RowResult[] = [];

  if (algo === 'fcfs') {
    const sorted = [...SAMPLE_PROCESSES].sort((a, b) => a.arrival - b.arrival || a.id - b.id);
    let time = 0;
    for (const p of sorted) {
      if (p.arrival > time) {
        timeline.push({ label: 'IDLE', start: time, end: p.arrival });
        time = p.arrival;
      }
      const start = time;
      time += p.burst;
      const turnaround = time - p.arrival;
      timeline.push({ label: `P${p.id}`, start, end: time });
      results.push({
        id: p.id,
        name: p.name,
        start,
        burst: p.burst,
        completion: time,
        turnaround,
        waiting: turnaround - p.burst,
      });
    }
  } else if (algo === 'priority') {
    const pending = [...SAMPLE_PROCESSES];
    const ready: SimProcess[] = [];
    let time = 0;
    while (results.length < SAMPLE_PROCESSES.length) {
      for (let i = pending.length - 1; i >= 0; i--) {
        if (pending[i].arrival <= time) {
          ready.push(pending[i]);
          pending.splice(i, 1);
        }
      }
      if (ready.length === 0) {
        const next = Math.min(...pending.map((p) => p.arrival));
        timeline.push({ label: 'IDLE', start: time, end: next });
        time = next;
        continue;
      }
      ready.sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.id - b.id);
      const p = ready.shift()!;
      const start = time;
      time += p.burst;
      const turnaround = time - p.arrival;
      timeline.push({ label: `P${p.id}`, start, end: time });
      results.push({
        id: p.id,
        name: p.name,
        start,
        burst: p.burst,
        completion: time,
        turnaround,
        waiting: turnaround - p.burst,
      });
    }
  } else {
    const sorted = [...SAMPLE_PROCESSES].sort((a, b) => a.arrival - b.arrival || a.id - b.id);
    const n = sorted.length;
    const rem = sorted.map((p) => p.burst);
    const firstStart = new Array<number>(n).fill(-1);
    const comp = new Array<number>(n).fill(0);
    const queue: number[] = [];
    let idx = 0;
    let time = 0;
    let finished = 0;

    while (finished < n) {
      while (idx < n && sorted[idx].arrival <= time) queue.push(idx++);
      if (queue.length === 0) {
        const next = sorted[idx].arrival;
        timeline.push({ label: 'IDLE', start: time, end: next });
        time = next;
        continue;
      }
      const i = queue.shift()!;
      const p = sorted[i];
      const run = Math.min(quantum, rem[i]);
      const start = time;
      if (firstStart[i] === -1) firstStart[i] = start;
      time += run;
      rem[i] -= run;
      timeline.push({ label: `P${p.id}`, start, end: time });
      while (idx < n && sorted[idx].arrival <= time) queue.push(idx++);
      if (rem[i] > 0) queue.push(i);
      else {
        comp[i] = time;
        finished++;
      }
    }

    for (let i = 0; i < n; i++) {
      const p = sorted[i];
      const turnaround = comp[i] - p.arrival;
      results.push({
        id: p.id,
        name: p.name,
        start: firstStart[i],
        burst: p.burst,
        completion: comp[i],
        turnaround,
        waiting: turnaround - p.burst,
      });
    }
  }

  const totalSpan = timeline.length ? timeline[timeline.length - 1].end - timeline[0].start : 0;
  const busy = results.reduce((acc, r) => acc + r.burst, 0);
  const avgWait = results.reduce((acc, r) => acc + r.waiting, 0) / results.length;
  const avgTurn = results.reduce((acc, r) => acc + r.turnaround, 0) / results.length;
  const utilization = totalSpan > 0 ? (busy * 100) / totalSpan : 0;

  return { timeline, results, totalSpan, avgWait, avgTurn, utilization };
}

export function CpuSchedulerSim() {
  const [algo, setAlgo] = useState<AlgoKind>('rr');
  const [quantum, setQuantum] = useState(2);
  const [stepLimit, setStepLimit] = useState<number | null>(null);

  const sim = useMemo(() => runSchedule(algo, quantum), [algo, quantum]);
  const visibleSegments =
    stepLimit === null ? sim.timeline : sim.timeline.slice(0, Math.max(1, stepLimit));

  const switchAlgo = (next: AlgoKind) => {
    playTick('switch');
    setAlgo(next);
    setStepLimit(null);
  };

  return (
    <div className="console-scanlines space-y-4 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span>SIM: CPU_SCHEDULER_GANTT</span>
        <span className="text-[var(--ok)]">
          ● CPU {sim.utilization.toFixed(1)}% · AVG WAIT {sim.avgWait.toFixed(2)}
        </span>
      </div>

      {/* Algorithm tabs & quantum controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'fcfs', label: 'FCFS (ArrayDeque)' },
              { id: 'priority', label: 'Priority (Min-Heap)' },
              { id: 'rr', label: 'Round Robin (CircularQueue)' },
            ] as Array<{ id: AlgoKind; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => switchAlgo(item.id)}
              className={`border px-2.5 py-1 text-[10px] transition-colors cursor-pointer ${
                algo === item.id
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {algo === 'rr' && (
          <div className="flex items-center gap-1 text-[10px]">
            <span className="text-[var(--ink-faint)]">Q=</span>
            {[1, 2, 3, 4].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  playTick('tap');
                  setQuantum(q);
                  setStepLimit(null);
                }}
                className={`border px-2 py-0.5 cursor-pointer ${
                  quantum === q
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Proportional Gantt Timeline */}
      <div className="border border-[var(--line)] bg-[var(--bg)] p-3">
        <div className="mb-2 flex items-center justify-between text-[10px] text-[var(--ink-faint)]">
          <span>
            GANTT TIMELINE ({visibleSegments.length}/{sim.timeline.length} SLICES)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTick('confirm');
                setStepLimit((prev) =>
                  prev === null ? 1 : prev >= sim.timeline.length ? null : prev + 1
                );
              }}
              className="inline-flex items-center gap-1 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-2 py-0.5 text-[9px] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <Play className="h-2.5 w-2.5" />
              {stepLimit === null ? 'STEP' : stepLimit >= sim.timeline.length ? 'ALL' : 'NEXT'}
            </button>
            {stepLimit !== null && (
              <button
                type="button"
                onClick={() => {
                  playTick('switch');
                  setStepLimit(null);
                }}
                className="inline-flex items-center gap-1 border border-[var(--line)] px-2 py-0.5 text-[9px] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                ALL
              </button>
            )}
          </div>
        </div>

        <div className="flex h-8 w-full overflow-hidden border border-[var(--line-strong)] bg-[var(--bg-elev)]">
          {visibleSegments.map((seg, i) => {
            const widthPct = ((seg.end - seg.start) / Math.max(1, sim.totalSpan)) * 100;
            const bg = PID_COLORS[seg.label] ?? '#64748b';
            return (
              <div
                key={`${seg.label}-${seg.start}-${i}`}
                style={{ width: `${widthPct}%`, backgroundColor: bg }}
                title={`${seg.label}: ${seg.start} → ${seg.end}`}
                className="flex items-center justify-center border-r border-black/30 text-[10px] font-bold text-white last:border-r-0"
              >
                {seg.end - seg.start >= 2 || visibleSegments.length <= 8 ? seg.label : ''}
              </div>
            );
          })}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[var(--ink-faint)]">
          <span>t = 0</span>
          <span>
            AVG TAT: <strong className="text-[var(--ink)]">{sim.avgTurn.toFixed(2)}</strong> · AVG
            WAIT: <strong className="text-[var(--ink)]">{sim.avgWait.toFixed(2)}</strong>
          </span>
          <span>t = {visibleSegments[visibleSegments.length - 1]?.end ?? 0}</span>
        </div>
      </div>

      {/* Process Results Table */}
      <div className="overflow-x-auto border border-[var(--line)] bg-[var(--bg)] p-2.5 text-[10px]">
        <div className="grid grid-cols-6 gap-2 border-b border-[var(--line)] pb-1 text-[9px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
          <span>PROC</span>
          <span>START</span>
          <span>BURST</span>
          <span>DONE</span>
          <span>WAIT</span>
          <span>TAT</span>
        </div>
        <div className="divide-y divide-[var(--line)]/50">
          {sim.results.map((r) => (
            <div key={r.id} className="grid grid-cols-6 gap-2 py-1 text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink)]">
                P{r.id} {r.name}
              </span>
              <span>{r.start}</span>
              <span>{r.burst}</span>
              <span>{r.completion}</span>
              <span className="text-[var(--accent)]">{r.waiting}</span>
              <span className="text-[var(--ok)]">{r.turnaround}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
